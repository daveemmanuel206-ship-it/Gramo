// ══════════════════════════════════════════════════════════════
// AVIS : favoris et « J'aime » sur les plats
//   • Favori (cœur sur la photo) : ta liste perso, rubrique « Mes favoris » du menu.
//   • J'aime (pouce sur la fiche du plat) : le total montre l'appréciation des clients.
// Il faut un compte (comme pour commander). Avec Supabase (supabase/avis.sql installé),
// tout est enregistré en ligne et les totaux sont ceux de tous les clients ;
// sinon tout reste dans le téléphone.
// Prévient le reste du site avec l'événement « avis:maj » (detail = id du plat).
// ══════════════════════════════════════════════════════════════
const AVIS = (function() {
    const CLE = 'gramoAvis';
    let etat = lire();
    let compteurs = {};        // id du plat → total de J'aime (tous les clients)
    let enLigne = false;       // les totaux viennent du serveur

    function lire() {
        try {
            const s = JSON.parse(localStorage.getItem(CLE)) || {};
            return { favoris: Array.isArray(s.favoris) ? s.favoris : [], aime: Array.isArray(s.aime) ? s.aime : [] };
        } catch (e) { return { favoris: [], aime: [] }; }
    }
    function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* pas de sauvegarde */ } }
    function prevenir(id) { document.dispatchEvent(new CustomEvent('avis:maj', { detail: id })); }

    function estFavori(id) { return etat.favoris.includes(id); }
    function aime(id) { return etat.aime.includes(id); }
    function nbAime(id) { return enLigne ? (compteurs[id] || 0) : (aime(id) ? 1 : 0); }
    function favoris() { return etat.favoris.slice(); }

    // 1234 → « 1,2 k »
    function format(n) {
        return n >= 1000 ? (Math.round(n / 100) / 10).toLocaleString('fr-FR') + ' k' : String(n);
    }

    function connecte() { return typeof SERVEUR !== 'undefined' && SERVEUR.actif && SERVEUR.connecte(); }

    async function basculer(type, id, raison) {
        if (typeof exigerCompte === 'function' && !exigerCompte(raison)) return;
        const liste = etat[type];
        const ajout = !liste.includes(id);
        // On affiche tout de suite (on annule si le serveur refuse)
        if (ajout) liste.push(id); else liste.splice(liste.indexOf(id), 1);
        if (type === 'aime' && enLigne) compteurs[id] = Math.max(0, (compteurs[id] || 0) + (ajout ? 1 : -1));
        sauver();
        prevenir(id);
        if (navigator.vibrate) navigator.vibrate(12);
        if (!connecte()) return;
        const table = type === 'aime' ? 'aime' : 'favoris';
        const r = ajout
            ? await SERVEUR.client.from(table).upsert({ user_id: SERVEUR.utilisateur.id, plat_id: id }, { onConflict: 'user_id,plat_id', ignoreDuplicates: true })
            : await SERVEUR.client.from(table).delete().eq('user_id', SERVEUR.utilisateur.id).eq('plat_id', id);
        if (r.error && !/schema cache|does not exist/i.test(r.error.message || '')) {
            // Refus du serveur : on remet comme avant
            if (ajout) liste.splice(liste.indexOf(id), 1); else liste.push(id);
            if (type === 'aime' && enLigne) compteurs[id] = Math.max(0, (compteurs[id] || 0) + (ajout ? -1 : 1));
            sauver();
            prevenir(id);
            showToast('Pas enregistré : ' + SERVEUR.messageErreur(r.error));
        }
    }

    // Récupère les totaux (tout le monde) et, si on est connecté, ses propres favoris et J'aime
    async function synchroniser() {
        if (typeof SERVEUR === 'undefined' || !SERVEUR.actif) return;
        await SERVEUR.pret;
        const c = await SERVEUR.client.rpc('compteurs_aime');
        if (!c.error) {
            enLigne = true;
            compteurs = {};
            (c.data || []).forEach(function(l) { compteurs[l.plat_id] = Number(l.total); });
        }
        if (connecte()) {
            const moi = SERVEUR.utilisateur.id;
            const f = await SERVEUR.client.from('favoris').select('plat_id').eq('user_id', moi);
            const a = await SERVEUR.client.from('aime').select('plat_id').eq('user_id', moi);
            if (!f.error && !a.error) {
                // Ce qui a été choisi sur ce téléphone avant la connexion est envoyé au serveur
                const enLigneF = f.data.map(function(x) { return x.plat_id; });
                const enLigneA = a.data.map(function(x) { return x.plat_id; });
                const aEnvoyerF = etat.favoris.filter(function(id) { return !enLigneF.includes(id); });
                const aEnvoyerA = etat.aime.filter(function(id) { return !enLigneA.includes(id); });
                if (aEnvoyerF.length) await SERVEUR.client.from('favoris').upsert(aEnvoyerF.map(function(id) { return { user_id: moi, plat_id: id }; }), { onConflict: 'user_id,plat_id', ignoreDuplicates: true });
                if (aEnvoyerA.length) {
                    await SERVEUR.client.from('aime').upsert(aEnvoyerA.map(function(id) { return { user_id: moi, plat_id: id }; }), { onConflict: 'user_id,plat_id', ignoreDuplicates: true });
                    aEnvoyerA.forEach(function(id) { compteurs[id] = (compteurs[id] || 0) + 1; });
                }
                etat = { favoris: enLigneF.concat(aEnvoyerF), aime: enLigneA.concat(aEnvoyerA) };
                sauver();
            }
        }
        prevenir(null);   // null = tout redessiner
    }

    // Au chargement, puis à chaque passage sur le menu (pour suivre les J'aime des autres et la connexion)
    setTimeout(synchroniser, 1200);
    document.addEventListener('ecran:affiche', function(e) { if (e.detail === 'menu') synchroniser(); });

    return {
        estFavori: estFavori, aime: aime, nbAime: nbAime, favoris: favoris, format: format,
        basculerFavori: function(id) { return basculer('favoris', id, 'Crée ton compte pour garder tes plats préférés.'); },
        basculerAime: function(id) { return basculer('aime', id, 'Crée ton compte pour dire que tu aimes ce plat.'); },
    };
})();
