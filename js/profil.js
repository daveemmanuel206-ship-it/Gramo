// ÉCRAN PROFIL : suivi de commande, chiffres, recommander, plats préférés, récompenses,
// informations personnelles et paramètres.
// (Le niveau, l'XP et la liste des commandes sont dessinés par joueur.js.)

const CLE_INFOS = 'gramo-infos';
const CLE_REGLAGES = 'gramo-reglages';

function lireJSON(cle, defaut) { try { return JSON.parse(localStorage.getItem(cle)) || defaut; } catch (e) { return defaut; } }
function ecrireJSON(cle, val) { try { localStorage.setItem(cle, JSON.stringify(val)); } catch (e) {} }

// Date d'arrivée dans GRAMO (notée à la première visite)
let membreDepuis = lireJSON('gramo-membre-depuis', null);
if (!membreDepuis) { membreDepuis = new Date().toISOString(); ecrireJSON('gramo-membre-depuis', membreDepuis); }

// Retrouver l'id d'un plat à partir de son nom (anciennes commandes)
function idDuPlat(nom) {
    const p = TOUS.find(function(x) { return x.nom === nom; });
    return p ? p.id : null;
}

// ── Suivi de la commande en cours ───────────────────────────────
// Sans serveur, on SIMULE l'avancement à partir de l'heure de commande.
const ETAPES_SUIVI = {
    livraison: [['Reçue', 0], ['En cuisine', 1], ['En route 🛵', 9], ['Livrée', 20]],
    emporter:  [['Reçue', 0], ['En cuisine', 1], ['Prête à récupérer', 10], ['Récupérée', 20]],
    surplace:  [['Reçue', 0], ['En cuisine', 1], ['Servie à table', 10], ['Bon appétit !', 20]],
};

function renderSuivi() {
    const zone = document.getElementById('profilSuivi');
    const cmd = joueur.historique[0];
    const minutes = cmd ? (Date.now() - new Date(cmd.date)) / 60000 : Infinity;
    if (!cmd || minutes > 45) { zone.hidden = true; return; }

    const etapes = ETAPES_SUIVI[cmd.mode] || ETAPES_SUIVI.emporter;
    let actuelle = 0;
    etapes.forEach(function(e, i) { if (minutes >= e[1]) actuelle = i; });
    const fini = actuelle === etapes.length - 1;
    const reste = fini ? 0 : Math.max(1, Math.round(etapes[etapes.length - 1][1] - minutes));

    zone.hidden = false;
    zone.innerHTML = '<div class="suivi-titre"><h3>' + (fini ? '✅ Commande terminée' : '⏳ Commande en cours') + '</h3>' +
        '<span>' + (cmd.reference || '') + '</span></div>' +
        '<ol class="suivi-etapes">' + etapes.map(function(e, i) {
            return '<li class="' + (i < actuelle ? 'faite' : i === actuelle ? 'en-cours' : '') + '"><span></span>' + e[0] + '</li>';
        }).join('') + '</ol>' +
        '<p class="suivi-info">' + (fini ? 'Merci pour ta commande !' : 'Encore environ ' + reste + ' min') + '</p>';
}

// ── Plats préférés (les plus commandés) ─────────────────────────
function renderFavoris() {
    const compte = {};
    joueur.historique.forEach(function(cmd) { cmd.plats.forEach(function(n) { compte[n] = (compte[n] || 0) + 1; }); });
    const top = Object.keys(compte).sort(function(a, b) { return compte[b] - compte[a]; })
        .map(function(n) { return { nom: n, fois: compte[n], id: idDuPlat(n) }; })
        .filter(function(x) { return x.id; }).slice(0, 3);
    const el = document.getElementById('profilFavoris');
    if (!top.length) { el.innerHTML = '<li class="vide">Commande quelques plats pour voir tes favoris ici.</li>'; return; }
    el.innerHTML = top.map(function(f) {
        const plat = trouverPlat(f.id);
        return '<li><div class="plat-img">' + htmlImage(plat) + '</div><span><b>' + plat.nom + '</b><small>Commandé ' + f.fois + ' fois · ' + formatPrix(prixFinal(plat)) + '</small></span>' +
            '<button type="button" class="favori-ajouter" data-ajouter="' + f.id + '" aria-label="Ajouter ' + plat.nom + ' au panier">+</button></li>';
    }).join('');
}

// ── Récompenses ─────────────────────────────────────────────────
function renderRecompenses() {
    const p = getPalier(joueur.kermones);
    const lignes = [];
    lignes.push('<li><span>🏅 Palier</span><b>' + p.actuel.nom + (p.suivant ? ' → ' + p.suivant.nom + ' dans ' + (p.suivant.min - joueur.kermones) + ' K' : ' (maximum)') + '</b></li>');
    lignes.push('<li><span>🎁 Repas offerts</span><b>' + joueur.repasOfferts + '</b></li>');
    lignes.push('<li><span>🍽️ Tampons</span><b>' + joueur.tampons + ' / ' + TAMPONS_MAX + '</b></li>');
    const coupons = (typeof roue !== 'undefined' && roue.coupons) || [];
    lignes.push('<li><span>🎟️ Coupons</span><b>' + (coupons.length ? coupons.map(function(c) { return c.nom; }).join(', ') : 'aucun') + '</b></li>');
    document.getElementById('profilRecompenses').innerHTML = lignes.join('') +
        '<li class="actions"><button type="button" class="btn-ghost" data-aller="defis">🎡 Gagner plus à la roue</button></li>';
}

// ── Informations personnelles ───────────────────────────────────
const formInfos = document.getElementById('profilInfos');
function remplirInfos() {
    const infos = lireJSON(CLE_INFOS, {});
    formInfos.pseudo.value = lirePseudo() || '';
    formInfos.telephone.value = infos.telephone || '';
    formInfos.quartier.value = infos.quartier || '';
    formInfos.adresse.value = infos.adresse || '';
}
formInfos.addEventListener('submit', async function(e) {
    e.preventDefault();   // on reste sur la page (pas d'envoi de formulaire classique)
    const pseudo = formInfos.pseudo.value.trim();
    const tel = formInfos.telephone.value.replace(/\D/g, '');
    if (pseudo && pseudo.length < 2) { showToast('Le pseudo doit faire au moins 2 caractères.'); return; }
    if (tel && !/^(01|05|07)\d{8}$/.test(tel)) { showToast('Numéro invalide : 10 chiffres commençant par 01, 05 ou 07.'); return; }
    const change = pseudo && pseudo !== lirePseudo();

    // En ligne : on enregistre d'abord sur le serveur, qui refuse un pseudo déjà pris
    if (SERVEUR.connecte()) {
        if (change && !(await SERVEUR.pseudoDisponible(pseudo))) {
            showToast('⚠️ Ce pseudo est déjà utilisé : choisis-en un autre.');
            formInfos.pseudo.focus();
            return;
        }
        const err = await SERVEUR.majProfil({ pseudo: pseudo || lirePseudo(), telephone: tel, quartier: formInfos.quartier.value.trim(), adresse: formInfos.adresse.value.trim() });
        if (err) { showToast('⚠️ ' + SERVEUR.messageErreur(err)); return; }
    }

    ecrireJSON(CLE_INFOS, { telephone: tel, quartier: formInfos.quartier.value.trim(), adresse: formInfos.adresse.value.trim() });
    if (change) {
        try { localStorage.setItem('gramoUsername', pseudo); } catch (err) {}
        applyUserProfile(pseudo);
    }
    showToast('✅ Informations enregistrées');
});

// ── Paramètres ──────────────────────────────────────────────────
let reglages = Object.assign({ notifications: true, animations: true }, lireJSON(CLE_REGLAGES, {}));
function interrupteur(id, label, actif, aide) {
    return '<label class="reglage"><span><b>' + label + '</b>' + (aide ? '<small>' + aide + '</small>' : '') + '</span>' +
        '<input type="checkbox" role="switch" data-reglage="' + id + '"' + (actif ? ' checked' : '') + '><i aria-hidden="true"></i></label>';
}
function renderReglages() {
    const son = typeof roue !== 'undefined' ? roue.son : true;
    document.getElementById('profilReglages').innerHTML =
        interrupteur('son', 'Sons des jeux', son, 'Roue des défis, chrono') +
        interrupteur('notifications', 'Notifications de commande', reglages.notifications, 'Prévenir quand ta commande est prête') +
        interrupteur('animations', 'Animations', reglages.animations, 'Fond animé et effets') +
        // Ambiance « Maquis la nuit » (js/effets.js) : automatique après 19 h, ou forcée
        '<label class="reglage"><span><b>Ambiance</b><small>Mode « Maquis la nuit » avec néons</small></span>' +
            '<select data-ambiance>' +
                ['auto', 'jour', 'nuit'].map(function(v) {
                    const noms = { auto: '🌗 Auto (nuit à 19 h)', jour: '☀️ Toujours jour', nuit: '🌃 Toujours nuit' };
                    const choix = (typeof AMBIANCE !== 'undefined' ? AMBIANCE.lire() : 'auto') === v;
                    return '<option value="' + v + '"' + (choix ? ' selected' : '') + '>' + noms[v] + '</option>';
                }).join('') +
            '</select></label>' +
        '<button type="button" class="btn-ghost reglage-danger" data-action="reinitialiser">🔄 Réinitialiser mes données</button>';
    document.body.classList.toggle('sans-animations', !reglages.animations);
}
document.getElementById('profilReglages').addEventListener('change', function(e) {
    if (e.target.matches('[data-ambiance]')) { if (typeof AMBIANCE !== 'undefined') AMBIANCE.choisir(e.target.value); return; }
    const r = e.target.dataset.reglage;
    if (!r) return;
    if (r === 'son') { roue.son = e.target.checked; sauverRoue(); if (typeof majRoue === 'function') majRoue(); }
    else { reglages[r] = e.target.checked; ecrireJSON(CLE_REGLAGES, reglages); }
    renderReglages();
});

// ── Tous les clics de l'écran Profil ───────────────────────────
document.getElementById('profil').addEventListener('click', function(e) {
    const reco = e.target.closest('[data-recommander]');
    if (reco) {
        const cmd = joueur.historique[Number(reco.dataset.recommander)];
        const ids = cmd.ids || cmd.plats.reduce(function(t, n) { const id = idDuPlat(n); if (id) t[id] = (t[id] || 0) + 1; return t; }, {});
        let ajoutes = 0;
        Object.keys(ids).forEach(function(id) { if (trouverPlat(id)) { changerQuantite(id, ids[id]); ajoutes += ids[id]; } });
        showToast(ajoutes ? '🛒 ' + ajoutes + ' article(s) ajouté(s) au panier' : 'Ces plats ne sont plus au menu.');
        if (ajoutes) allerA('panier');
        return;
    }
    const ajout = e.target.closest('[data-ajouter]');
    if (ajout) {
        changerQuantite(ajout.dataset.ajouter, 1);
        showToast('🛒 ' + trouverPlat(ajout.dataset.ajouter).nom + ' ajouté au panier');
        return;
    }
    const aller = e.target.closest('[data-aller]');
    if (aller) return allerA(aller.dataset.aller);
    if (e.target.closest('[data-action="reinitialiser"]')) {
        if (!confirm('Revenir à l’écran de création de compte ? Ton pseudo et ton avatar seront remis à zéro. Tes Kermones, commandes et paramètres restent sur cet appareil.')) return;
        localStorage.removeItem('gramoUsername');
        localStorage.removeItem('gramoAvatarPerso');
        location.hash = '#/accueil';
        location.reload();
    }
});

// ── Mise à jour générale ────────────────────────────────────────
function renderProfil() {
    ecrire('profilOfferts', joueur.repasOfferts);
    ecrire('profilSerie', typeof roue !== 'undefined' ? roue.serie : 0);
    ecrire('profilMembre', 'Membre depuis le ' + new Date(membreDepuis).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }));
    document.getElementById('editAvatarBtn').textContent = estInscrit() ? '✏️ Modifier mon avatar' : '✨ Créer mon compte';
    renderSuivi();
    renderFavoris();
    renderRecompenses();
}

let minuteurSuivi = null;
document.addEventListener('joueur:maj', function() { if (ecranActuel === 'profil') renderProfil(); });
document.addEventListener('ecran:affiche', function(e) {
    clearInterval(minuteurSuivi);
    if (e.detail !== 'profil') return;
    renderProfil();
    remplirInfos();
    renderReglages();
    minuteurSuivi = setInterval(renderSuivi, 30000);   // le suivi avance tout seul
});
renderReglages();
if (ecranActuel === 'profil') { renderProfil(); remplirInfos(); }
document.addEventListener('serveur:profil', remplirInfos);   // profil reçu du serveur
