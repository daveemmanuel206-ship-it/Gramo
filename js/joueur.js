// JOUEUR : la progression du joueur (Kermones, paliers, tampons, repas)
// Sauvegardée dans le navigateur pour être retrouvée à la prochaine visite.

const JOUEUR_CLE = 'gramoJoueur';
const TAMPONS_MAX = 10;   // 10 repas = 1 offert
const XP_MAX = 1000;      // haut de la barre de progression

// Les paliers du Dream Loop, du plus petit au plus grand
const paliers = [
    { nom: 'Bronze', min: 0 },
    { nom: 'Argent', min: 300 },
    { nom: 'Or', min: 700 }
];

let pseudoActuel = 'Koffi';   // mis à jour par applyUserProfile (avatars.js)
let joueur = chargerJoueur();

// Lit la progression sauvegardée, ou crée un joueur tout neuf
function chargerJoueur() {
    const vide = { kermones: 0, commandes: 0, repas: 0, tampons: 0, repasOfferts: 0, historique: [] };
    try {
        const sauvegarde = JSON.parse(localStorage.getItem(JOUEUR_CLE));
        const j = Object.assign(vide, sauvegarde);
        // Nombre TOTAL de commandes (l'historique, lui, ne garde que les 20 dernières)
        if (typeof j.commandes !== 'number') j.commandes = j.historique.length;
        return j;
    } catch (e) {
        return vide;   // stockage illisible ou bloqué : on repart de zéro
    }
}

function sauverJoueur() {
    try {
        localStorage.setItem(JOUEUR_CLE, JSON.stringify(joueur));
    } catch (e) {
        // Navigation privée ou stockage plein : la partie continue sans sauvegarde
    }
}

// Renvoie le palier atteint et le suivant (null si le joueur est au maximum)
function getPalier(kermones) {
    let actuel = paliers[0];
    let suivant = null;
    paliers.forEach(function(p, i) {
        if (kermones >= p.min) {
            actuel = p;
            suivant = paliers[i + 1] || null;
        }
    });
    return { actuel: actuel, suivant: suivant };
}

// Nouveau palier : on prévient le reste de l'app (js/effets.js affiche l'écran « NIVEAU SUPÉRIEUR ! »)
function annoncerPalier(avant, apres) {
    if (apres === avant) return;
    document.dispatchEvent(new CustomEvent('joueur:palier', { detail: { palier: apres, avant: avant } }));
}

const HISTORIQUE_MAX = 20;   // on garde les 20 dernières commandes

// Une commande validée fait progresser le joueur.
// commande = { plats: ['Alloco Signature', ...], total: 4000, kermones: 33 }
// Renvoie ce qui s'est passé, pour que le menu puisse l'annoncer.
function ajouterCommande(commande) {
    const palierAvant = getPalier(joueur.kermones).actuel.nom;
    const nbPlats = commande.plats.length;

    joueur.kermones += commande.kermones;
    joueur.commandes = (joueur.commandes || 0) + 1;
    joueur.repas += nbPlats;
    // En ligne, les tampons sont comptés par la base quand la commande est livrée
    const tamponsEnLigne = typeof SERVEUR !== 'undefined' && SERVEUR.recompensesEnLigne;
    if (!tamponsEnLigne) joueur.tampons += nbPlats;

    // La plus récente en premier ; au-delà de 20, les plus anciennes sont oubliées
    joueur.historique.unshift({
        date: new Date().toISOString(),
        plats: commande.plats,
        total: commande.total,
        kermones: commande.kermones,
        reference: commande.reference || null,
        mode: commande.mode || 'emporter',
        moyen: commande.moyen || null,
        ids: commande.ids || null,
        numero: commande.numero || null,              // numéro dans la base : sert au vrai suivi
        statut: commande.numero ? 'recue' : null
    });
    joueur.historique = joueur.historique.slice(0, HISTORIQUE_MAX);

    let offerts = 0;
    while (joueur.tampons >= TAMPONS_MAX) {   // carte pleine : un repas offert
        joueur.tampons -= TAMPONS_MAX;
        joueur.repasOfferts += 1;
        offerts += 1;
    }

    sauverJoueur();
    renderJoueur();

    const palierApres = getPalier(joueur.kermones).actuel.nom;
    annoncerPalier(palierAvant, palierApres);
    return {
        nouveauPalier: palierApres !== palierAvant ? palierApres : null,
        repasOfferts: offerts
    };
}

// Kermones gagnées hors commande (ex : défi réussi sur la roue)
function ajouterKermones(nombre) {
    const palierAvant = getPalier(joueur.kermones).actuel.nom;
    joueur.kermones += nombre;
    sauverJoueur();
    renderJoueur();
    const palierApres = getPalier(joueur.kermones).actuel.nom;
    annoncerPalier(palierAvant, palierApres);
    return { nouveauPalier: palierApres !== palierAvant ? palierApres : null };
}

// Repas offert gagné ailleurs qu'avec la carte de tampons (ex : jackpot de la roue)
function ajouterRepasOffert() {
    joueur.repasOfferts += 1;
    sauverJoueur();
    renderJoueur();
}

// Petit raccourci pour écrire dans un élément s'il existe
function ecrire(id, texte) {
    const el = document.getElementById(id);
    if (el) el.textContent = texte;
}

// Met à jour tout l'affichage à partir de l'objet joueur
function renderJoueur() {
    const palier = getPalier(joueur.kermones);
    const pourcentage = Math.min(100, (joueur.kermones / XP_MAX) * 100) + '%';
    const xpTexte = Math.min(joueur.kermones, XP_MAX) + ' / ' + XP_MAX + ' XP';

    // Accueil
    ecrire('heroAvatarName', pseudoActuel + ' — Niveau ' + palier.actuel.nom);
    ecrire('heroXpLabel', xpTexte);
    const heroFill = document.getElementById('heroXpFill');
    if (heroFill) heroFill.style.width = pourcentage;

    // Fidélité
    ecrire('pointsNum', joueur.kermones);
    ecrire('palierPill', '🏅 Palier ' + palier.actuel.nom);
    const reste = TAMPONS_MAX - joueur.tampons;
    ecrire('stampNote', joueur.tampons + '/' + TAMPONS_MAX + ' tampons — encore ' + reste + ' repas !');
    const stampsEl = document.getElementById('stamps');
    if (stampsEl) {
        let html = '';
        for (let i = 0; i < TAMPONS_MAX; i++) {
            const plein = i < joueur.tampons;
            html += '<div class="stamp' + (plein ? ' filled' : '') + '">' + (plein ? '✓' : '') + '</div>';
        }
        stampsEl.innerHTML = html;
    }

    // Profil
    ecrire('profilLevel', '⭐ Niveau ' + palier.actuel.nom +
        (palier.suivant ? ' — ' + palier.suivant.nom + ' à ' + palier.suivant.min + ' Kermones' : ' — palier maximum !'));
    ecrire('profilXpLabel', xpTexte);
    const profilFill = document.getElementById('profilXpFill');
    if (profilFill) profilFill.style.width = pourcentage;
    ecrire('profilRepas', joueur.repas);
    ecrire('profilPoints', joueur.kermones);
    renderHistorique();

    // Prévient les autres parties du site (ex. le classement) que la progression a changé
    document.dispatchEvent(new CustomEvent('joueur:maj'));
}

// Liste des dernières commandes dans le profil
const HISTORIQUE_RESUME = 5;     // nombre de commandes affichées avant "Voir tout"
let historiqueComplet = false;   // true quand le joueur a cliqué sur "Voir tout"

function renderHistorique() {
    const liste = document.getElementById('historiqueListe');
    const bouton = document.getElementById('historiqueToggle');
    if (!liste) return;

    if (joueur.historique.length === 0) {
        liste.innerHTML = '<li class="historique-vide">Aucune commande pour l’instant. Va voir le menu !</li>';
        if (bouton) bouton.hidden = true;
        return;
    }

    const aAfficher = historiqueComplet ? joueur.historique : joueur.historique.slice(0, HISTORIQUE_RESUME);
    if (bouton) {
        bouton.hidden = joueur.historique.length <= HISTORIQUE_RESUME;
        bouton.textContent = historiqueComplet ? 'Voir moins' : 'Voir tout (' + joueur.historique.length + ')';
    }

    const icones = { livraison: '🛵', emporter: '🥡', surplace: '🍽️' };
    liste.innerHTML = aAfficher.map(function(cmd, i) {
        const date = new Date(cmd.date).toLocaleString('fr-FR', {
            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
        });
        // "2 × Alloco, 1 × Bissap" plutôt que "Alloco, Alloco, Bissap"
        const compte = {};
        cmd.plats.forEach(function(n) { compte[n] = (compte[n] || 0) + 1; });
        const resume = Object.keys(compte).map(function(n) { return (compte[n] > 1 ? compte[n] + ' × ' : '') + n; }).join(', ');
        return '<li class="historique-ligne">' +
            '<div><span class="historique-date">' + (icones[cmd.mode] || '🧾') + ' ' + date + (cmd.reference ? ' · ' + cmd.reference : '') + '</span>' +
            '<span class="historique-plats">' + resume + '</span>' +
            '<button type="button" class="historique-recommander" data-recommander="' + i + '">↻ Recommander</button></div>' +
            '<div class="historique-montants"><strong>' + cmd.total.toLocaleString('fr-FR') + ' F</strong>' +
            '<span>+' + cmd.kermones + ' K</span>' + (cmd.moyen ? '<small>' + cmd.moyen + '</small>' : '') + '</div>' +
        '</li>';
    }).join('');
}

const historiqueToggle = document.getElementById('historiqueToggle');
if (historiqueToggle) {
    historiqueToggle.addEventListener('click', function() {
        historiqueComplet = !historiqueComplet;   // on inverse : résumé <-> tout
        renderHistorique();
    });
}

renderJoueur();
