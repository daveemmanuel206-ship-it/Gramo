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
// Avec le serveur : le VRAI statut, celui que la cuisine et le livreur font avancer.
// Sans serveur (js/config.js vide) : on simule à partir de l'heure de commande.
const SUIVI = {
    livraison: [['recue', 'Reçue', 0], ['en_cuisine', 'En cuisine', 1], ['prete', 'Prête', 7], ['en_route', 'En route 🛵', 9], ['livree', 'Livrée', 20]],
    emporter:  [['recue', 'Reçue', 0], ['en_cuisine', 'En cuisine', 1], ['prete', 'Prête à récupérer', 10], ['livree', 'Récupérée', 20]],
    surplace:  [['recue', 'Reçue', 0], ['en_cuisine', 'En cuisine', 1], ['prete', 'Servie à table', 10], ['livree', 'Bon appétit !', 20]],
};
const INFOS_SUIVI = {
    recue: 'La cuisine a reçu ta commande.',
    en_cuisine: 'On prépare ta commande 🔥',
    prete: 'Ta commande est prête !',
    en_route: 'Ton livreur est en route 🛵',
    livree: 'Merci pour ta commande !',
    annulee: 'Cette commande a été annulée par la cuisine.',
};
function commandeFinie(cmd) { return cmd.statut === 'livree' || cmd.statut === 'annulee'; }

function renderSuivi() {
    const zone = document.getElementById('profilSuivi');
    const cmd = joueur.historique[0];
    const minutes = cmd ? (Date.now() - new Date(cmd.date)) / 60000 : Infinity;
    const reel = !!(cmd && cmd.numero);
    // Une commande terminée s'efface après 45 min ; une commande en cours reste affichée (12 h au plus)
    const limite = reel && !commandeFinie(cmd) ? 720 : 45;
    if (!cmd || minutes > limite || (!reel && SERVEUR.actif)) { zone.hidden = true; return; }

    const etapes = SUIVI[cmd.mode] || SUIVI.emporter;
    let actuelle = 0;
    etapes.forEach(function(e, i) { if (reel ? e[0] === cmd.statut : minutes >= e[2]) actuelle = i; });
    const annulee = cmd.statut === 'annulee';
    const statut = annulee ? 'annulee' : etapes[actuelle][0];
    const fini = annulee || actuelle === etapes.length - 1;

    zone.hidden = false;
    zone.innerHTML = '<div class="suivi-titre"><h3>' + (annulee ? '❌ Commande annulée' : fini ? '✅ Commande terminée' : '⏳ Commande en cours') + '</h3>' +
        '<span>' + (reel ? 'n° ' + cmd.numero + ' · ' : '') + (cmd.reference || '') + '</span></div>' +
        (annulee ? '' : '<ol class="suivi-etapes" style="grid-template-columns:repeat(' + etapes.length + ',1fr)">' + etapes.map(function(e, i) {
            return '<li class="' + (i < actuelle || fini ? 'faite' : i === actuelle ? 'en-cours' : '') + '"><span></span>' + e[1] + '</li>';
        }).join('') + '</ol>') +
        '<p class="suivi-info">' + INFOS_SUIVI[statut] + '</p>';
}

// Demande à la base où en sont les commandes pas encore terminées
async function actualiserSuivi() {
    const enCours = joueur.historique.filter(function(c) { return c.numero && !commandeFinie(c); });
    if (!enCours.length || !SERVEUR.actif || !SERVEUR.connecte()) return;
    const r = await SERVEUR.client.from('commandes').select('id, statut').in('id', enCours.map(function(c) { return c.numero; }));
    if (r.error) return;   // hors ligne : on garde le dernier statut connu
    let livree = false, change = false;
    r.data.forEach(function(ligne) {
        // On relit l'historique : il a pu changer pendant la demande
        const cmd = joueur.historique.find(function(c) { return c.numero === ligne.id; });
        if (!cmd || cmd.statut === ligne.statut) return;
        cmd.statut = ligne.statut;
        change = true;
        if (ligne.statut === 'livree') livree = true;
        if (reglages.notifications && ligne.statut !== 'recue') showToast('🔔 Commande n° ' + ligne.id + ' : ' + INFOS_SUIVI[ligne.statut]);
    });
    if (!change) return;
    sauverJoueur();
    renderSuivi();
    if (livree) SERVEUR.chargerRecompenses();   // les tampons de la carte arrivent à la livraison
}

// Temps réel : la base prévient dès que la cuisine ou le livreur change le statut
let canalSuivi = null, canalClient = null;
document.addEventListener('serveur:profil', function() {
    actualiserSuivi();
    if (canalClient === SERVEUR.utilisateur.id) return;
    if (canalSuivi) SERVEUR.client.removeChannel(canalSuivi);
    canalClient = SERVEUR.utilisateur.id;
    canalSuivi = SERVEUR.client.channel('mes-commandes')
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'commandes', filter: 'client_id=eq.' + canalClient }, actualiserSuivi)
        .subscribe();
});
document.addEventListener('visibilitychange', function() { if (!document.hidden) actualiserSuivi(); });   // retour dans l'appli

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
    const coupons = (typeof roue !== 'undefined' && roue.coupons) || [];
    lignes.push('<li><span>🎟️ Coupons</span><b>' + (coupons.length ? coupons.map(function(c) { return c.nom; }).join(', ') : 'aucun') + '</b></li>');
    // Carte de fidélité : un rond par repas, le dernier est le cadeau
    let tampons = '';
    for (let i = 1; i <= TAMPONS_MAX; i++) {
        tampons += '<i class="' + (i <= joueur.tampons ? 'plein' : '') + (i === TAMPONS_MAX ? ' cadeau' : '') + '">' + (i === TAMPONS_MAX ? '🎁' : i <= joueur.tampons ? '✓' : i) + '</i>';
    }
    const reste = TAMPONS_MAX - joueur.tampons;
    document.getElementById('profilRecompenses').innerHTML =
        '<li class="carte-tampons"><b>Encore ' + reste + ' repas et le suivant est offert</b><div role="img" aria-label="' + joueur.tampons + ' tampons sur ' + TAMPONS_MAX + '">' + tampons + '</div></li>' +
        lignes.join('') +
        '<li class="actions"><button type="button" class="btn-ghost" data-aller="defis">🎡 Gagner plus à la roue</button></li>';
}

// ── Badges : gagnés avec la vraie progression du joueur ─────────
function renderBadges() {
    const differents = new Set(joueur.historique.flatMap(function(cmd) { return cmd.plats; })).size;
    const serie = typeof roue !== 'undefined' ? roue.serie : 0;
    const favoris = typeof AVIS !== 'undefined' ? AVIS.favoris().length : 0;
    // [icône, nom, où tu en es, combien il faut]
    const badges = [
        ['🍽️', '1er repas', joueur.repas, 1],
        ['❤️', '3 favoris', favoris, 3],
        ['🌍', '5 plats goûtés', differents, 5],
        ['🎡', 'Série de 3 j', serie, 3],
        ['🔥', '10 repas', joueur.repas, 10],
        ['🥈', 'Palier Argent', joueur.kermones, paliers[1].min],
        ['🥇', 'Palier Or', joueur.kermones, paliers[2].min],
        ['👑', '50 repas', joueur.repas, 50],
    ];
    document.getElementById('badgesGrid').innerHTML = badges.map(function(b) {
        const gagne = b[2] >= b[3];
        return '<div class="badge-item' + (gagne ? '' : ' locked') + '" style="--part:' + Math.min(100, Math.round(b[2] / b[3] * 100)) + '%">' +
            '<span aria-hidden="true">' + b[0] + '</span><b>' + b[1] + '</b><small>' + (gagne ? 'Gagné' : b[2] + ' / ' + b[3]) + '</small></div>';
    }).join('');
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
    if (pseudo.includes('@')) { showToast('Pas d’email comme pseudo : les autres joueurs le verraient.'); return; }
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
        // Mode Noël (js/noel.js) : seulement pendant les fêtes
        (typeof NOEL !== 'undefined' && NOEL.saison() ? interrupteur('noel', '🎄 Mode Noël', NOEL.actif(), 'Neige, guirlande, sapins et cadeaux (l’appli redémarre)') : '') +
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
    if (r === 'noel') { if (!NOEL.basculer()) renderReglages(); return; }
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
    renderBadges();
    // La carte de membre prend la couleur du palier : bronze, argent ou or
    document.querySelector('.profil-entete').dataset.palier = getPalier(joueur.kermones).actuel.nom.toLowerCase();
}

let minuteurSuivi = null;
document.addEventListener('joueur:maj', function() { if (ecranActuel === 'profil') renderProfil(); });
document.addEventListener('ecran:affiche', function(e) {
    clearInterval(minuteurSuivi);
    if (e.detail !== 'profil') return;
    renderProfil();
    remplirInfos();
    renderReglages();
    actualiserSuivi();
    minuteurSuivi = setInterval(function() { renderSuivi(); actualiserSuivi(); }, 30000);   // secours si le temps réel est coupé
});
renderReglages();
if (ecranActuel === 'profil') { renderProfil(); remplirInfos(); }
document.addEventListener('serveur:profil', remplirInfos);   // profil reçu du serveur
