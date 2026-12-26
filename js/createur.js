// CRÉATEUR D'AVATAR : l'éditeur à onglets (le dessin est fait par js/avatar/*),
// la création de compte, et les boutons "Rejoindre" du site.

// ══════════════════════════════
// SAUVEGARDE
// ══════════════════════════════
function chargerAvatar() {
    let brut = null;
    try { brut = JSON.parse(localStorage.getItem('gramoAvatarPerso')); } catch (e) { brut = null; }
    // AV.migrer transforme aussi un avatar de l'ancienne version en version 2
    const av = AV.migrer(brut || {});
    // Pas encore de geste enregistré : on en tire un VRAIMENT au hasard, pour que chaque joueur ait le sien
    if (!brut || !brut.geste) {
        av.geste = AV.gesteHasard();
        if (brut) { try { localStorage.setItem('gramoAvatarPerso', JSON.stringify(av)); } catch (e) { /* stockage bloqué */ } }
    }
    return av;
}

// Lecture / écriture protégées : si le stockage est bloqué (navigation privée stricte),
// le site continue de fonctionner au lieu de planter.
function lirePseudo() {
    try { return localStorage.getItem('gramoUsername'); } catch (e) { return null; }
}

function estInscrit() {
    return !!lirePseudo();
}

let avatarPerso = chargerAvatar();   // l'avatar enregistré du joueur
let brouillon = null;                // l'avatar en cours de modification
const historique = new Historique(60);
let ongletActif = 'corps';
let cadrage = 'entier';
// Animation de l'aperçu : désactivée si l'utilisateur a demandé moins d'animations à son système
let anime = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

// Cadre (zoom) de chaque miniature : on montre la zone du corps concernée
const VUES = {
    coiffure: '25 -2 150 175', visage: '38 30 124 108', oreilles: '38 30 124 108', nez: '78 72 44 40',
    yeux: '66 68 68 38', pupilles: '66 68 68 38', cils: '66 68 68 38', sourcils: '64 58 72 40', fard: '66 68 68 38',
    bouche: '78 96 44 34', levres: '78 96 44 34', rougeLevres: '78 96 44 34', barbe: '45 70 110 110',
    details: '38 30 124 108', tatouages: '0 0 200 360',
    tenue: '30 110 140 175', motifHaut: '30 110 140 175', motifBas: '40 200 120 140', tablier: '30 120 140 190', bas: '40 200 120 140', chaussures: '54 288 92 44',
    lunettes: '50 60 100 50', tete: '20 -15 160 120', couAcc: '50 120 100 110', sac: '20 110 160 200',
    bijoux: '30 60 140 200', equipement: '20 110 160 230', expression: '35 25 130 125',
};

// ══════════════════════════════
// L'ÉDITEUR
// ══════════════════════════════
const onboarding = document.getElementById('onboarding');
const usernameInput = document.getElementById('usernameInput');
const createAccountBtn = document.getElementById('createAccountBtn');
const onboardingErreur = document.getElementById('onboardingErreur');

// ── Les champs du compte : email + mot de passe (vérifiés par Supabase, voir js/serveur.js) ──
function renderAuthChamps() {
    document.getElementById('authChamps').innerHTML =
        '<label class="cx-champ"><span>Email</span><input type="email" class="onboarding-champ" id="emailInput" placeholder="toi@exemple.com" autocomplete="email"></label>' +
        '<label class="cx-champ"><span>Mot de passe</span><input type="password" class="onboarding-champ" id="passwordInput" placeholder="6 caractères minimum">' +
        '<button type="button" class="cx-voir" aria-pressed="false">Voir</button></label>';
}
document.getElementById('authChamps').addEventListener('click', function(e) {
    const b = e.target.closest('.cx-voir');
    if (!b) return;
    e.preventDefault();   // le bouton est dans le <label> : sans ça, le clic retournerait dans le champ
    const mdp = document.getElementById('passwordInput'), montrer = mdp.type === 'password';
    mdp.type = montrer ? 'text' : 'password';
    b.textContent = montrer ? 'Cacher' : 'Voir';
    b.setAttribute('aria-pressed', montrer);
});
renderAuthChamps();

// mode : 'creer' (nouveau), 'connexion' (déjà inscrit) ou 'code' (on attend le code reçu par email)
function choisirMode(mode) {
    onboarding.dataset.mode = mode;
    document.querySelectorAll('#cxModes button').forEach(function(b) { b.setAttribute('aria-pressed', b.dataset.cx === mode); });
    createAccountBtn.style.display = mode === 'creer' ? '' : 'none';
    onboardingErreur.textContent = '';
    if (mode === 'code') return;
    const nouveau = mode === 'creer';
    document.getElementById('onboardingTitre').textContent = nouveau ? 'Bienvenue sur GRAMO' : 'Content de te revoir';
    document.getElementById('onboardingIntro').textContent = nouveau ? 'Crée ton compte, puis compose ton avatar.' : 'Retrouve tes Kermones et tes commandes.';
    const mdp = document.getElementById('passwordInput');
    if (mdp) mdp.autocomplete = nouveau ? 'new-password' : 'current-password';
}
document.getElementById('cxModes').addEventListener('click', function(e) {
    const b = e.target.closest('[data-cx]');
    if (b) choisirMode(b.dataset.cx);
});
// La touche « Entrée » du clavier valide, comme dans les autres applis
onboarding.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT' || onboarding.dataset.etape !== 'compte') return;
    const b = { creer: createAccountBtn, connexion: document.getElementById('connexionBtn'), code: document.getElementById('validerCodeBtn') }[onboarding.dataset.mode];
    if (b && !b.disabled) b.click();
});

const optionsEl = document.getElementById('avatarOptions');
const ongletsEl = document.getElementById('avOnglets');
const previewEl = document.getElementById('avatarPreview');
const undoBtn = document.getElementById('avUndo');
const redoBtn = document.getElementById('avRedo');
const cadrageBtn = document.getElementById('avCadrage');
const animeBtn = document.getElementById('avAnime');

function copie(objet) { return JSON.parse(JSON.stringify(objet)); }

// Met à jour uniquement l'aperçu (rapide : utilisé pendant le glissement du sélecteur de couleur)
function renderApercu() {
    previewEl.innerHTML = dessinerAvatar(brouillon, { cadrage: cadrage, anime: anime });
    animeBtn.textContent = anime ? '⏸' : '▶';
    animeBtn.title = anime ? 'Arrêter l’animation' : 'Animer l’avatar';
    previewEl.classList.toggle('portrait', cadrage === 'portrait');
    undoBtn.disabled = historique.passe.length === 0;
    redoBtn.disabled = historique.futur.length === 0;
    cadrageBtn.textContent = cadrage === 'entier' ? '👤' : '🧍';
    cadrageBtn.title = cadrage === 'entier' ? 'Voir le portrait' : 'Voir le corps entier';
}

// Miniature : l'avatar actuel AVEC ce choix appliqué, zoomé sur la zone concernée
function vignette(g, ch) {
    const essai = copie(brouillon);
    let options = { miniature: true, vue: VUES[g.cle] || '0 0 200 360' };
    if (g.type === 'preset') {
        Object.assign(essai, copie(AV.TENUES[ch.id]));
        delete essai.nom;
    } else if (g.type === 'multi') {
        if (!essai[g.cle].includes(ch.id)) essai[g.cle].push(ch.id);
    } else {
        essai[g.cle] = ch.id;
    }
    if (g.cle === 'decor') options = { cadrage: 'portrait' };
    if (g.cle === 'geste') options.geste = 'fige';   // la vignette montre le moment fort du geste
    essai.miroir = false;
    // On retire ce qui cache la zone montrée (ex. : une afro cache la forme du visage et les oreilles)
    if (['visage', 'oreilles', 'nez'].includes(g.cle)) { essai.coiffure = 'ras'; essai.tete = 'aucun'; essai.lunettes = 'aucune'; }
    if (['yeux', 'pupilles', 'cils', 'sourcils', 'fard'].includes(g.cle)) essai.lunettes = 'aucune';
    if (g.cle === 'lunettes' || g.cle === 'tete') essai.expression = 'aucune';
    return '<span class="vignette-img" aria-hidden="true">' + dessinerAvatar(essai, options) + '</span>';
}

function htmlCurseur(g) {
    const v = brouillon[g.cle];
    const defaut = AVATAR_DEFAUT[g.cle];
    return '<div class="createur-groupe curseur"><label class="createur-label" for="cur-' + g.cle + '">' + g.label + '</label>' +
        '<div class="curseur-ligne"><input type="range" id="cur-' + g.cle + '" data-cle="' + g.cle + '" min="' + g.min + '" max="' + g.max + '" step="' + g.pas + '" value="' + v + '">' +
        '<button type="button" class="curseur-reset" data-reset="' + g.cle + '" title="Valeur normale"' + (v === defaut ? ' disabled' : '') + '>↺</button></div></div>';
}

function htmlGroupe(g) {
    if (g.type === 'curseur') return htmlCurseur(g);
    const valeur = brouillon[g.cle];
    let boutons = '';

    if (g.type === 'couleur') {
        boutons = g.choix.map(function(ch) {
            const actif = valeur === ch.id ? ' actif' : '';
            const special = ch.id.charAt(0) !== '#';   // 'auto', 'aucune'…
            return '<button type="button" class="pastille' + actif + (special ? ' speciale' : '') + '" data-cle="' + g.cle + '" data-valeur="' + ch.id + '"' +
                (special ? '' : ' style="background:' + ch.id + '"') + ' title="' + ch.nom + '" aria-label="' + g.label + ' : ' + ch.nom + '">' + (special ? '∅' : '') + '</button>';
        }).join('');
        if (g.perso) {
            const perso = /^#[0-9a-fA-F]{6}$/.test(valeur) && !g.choix.some(function(ch) { return ch.id === valeur; });
            boutons += '<label class="pastille perso' + (perso ? ' actif' : '') + '" title="Couleur personnalisée">' +
                '<input type="color" data-cle="' + g.cle + '" value="' + (/^#[0-9a-fA-F]{6}$/.test(valeur) ? valeur : '#888888') + '" aria-label="' + g.label + ' : couleur personnalisée"></label>';
        }
    } else if (g.type === 'multi') {
        boutons = g.choix.map(function(ch) {
            const actif = valeur.includes(ch.id) ? ' actif' : '';
            return '<button type="button" class="vignette' + actif + '" data-cle="' + g.cle + '" data-multi="1" data-valeur="' + ch.id + '" aria-pressed="' + !!actif + '">' + vignette(g, ch) + '<span class="vignette-nom">' + ch.nom + '</span></button>';
        }).join('');
    } else if (g.type === 'preset') {
        boutons = g.choix.map(function(ch) {
            const t = AV.TENUES[ch.id];
            const actif = brouillon.tenue === t.tenue && brouillon.bas === t.bas && brouillon.tete === t.tete && brouillon.couleurTenue === t.couleurTenue ? ' actif' : '';
            return '<button type="button" class="vignette grande' + actif + '" data-preset="' + ch.id + '">' + vignette(g, ch) + '<span class="vignette-nom">' + ch.nom + '</span></button>';
        }).join('');
    } else {
        boutons = g.choix.map(function(ch) {
            const actif = valeur === ch.id ? ' actif' : '';
            return '<button type="button" class="vignette' + actif + (g.cle === 'pose' || g.cle === 'geste' ? ' grande' : '') + '" data-cle="' + g.cle + '" data-valeur="' + ch.id + '" aria-pressed="' + !!actif + '">' + vignette(g, ch) + '<span class="vignette-nom">' + ch.nom + '</span></button>';
        }).join('');
    }
    return '<div class="createur-groupe"><span class="createur-label">' + g.label + '</span><div class="createur-choix">' + boutons + '</div></div>';
}

function renderEditeur() {
    renderApercu();
    ongletsEl.innerHTML = AV.onglets.map(function(o) {
        return '<button type="button" class="onglet' + (o.id === ongletActif ? ' actif' : '') + '" data-onglet="' + o.id + '" role="tab" aria-selected="' + (o.id === ongletActif) + '">' +
            '<span aria-hidden="true">' + o.icone + '</span> ' + o.label + '</button>';
    }).join('');

    let html = AV.groupes.filter(function(g) { return g.onglet === ongletActif; }).map(htmlGroupe).join('');
    if (ongletActif === 'tenues') html = '<p class="createur-aide">Une tenue complète change seulement les vêtements et accessoires : ton visage et ton corps restent intacts.</p>' + html;
    if (ongletActif === 'expressions') html = '<p class="createur-aide">L’expression s’affiche par-dessus tes réglages d’yeux et de bouche, sans les effacer.</p>' + html;
    optionsEl.innerHTML = html;
}

// Toute modification passe par ici : on note l'état AVANT, pour pouvoir annuler
function modifier(action) {
    historique.noter(brouillon);
    action();
    renderEditeur();
}

ongletsEl.addEventListener('click', function(e) {
    const b = e.target.closest('[data-onglet]');
    if (!b) return;
    ongletActif = b.dataset.onglet;
    renderEditeur();
    optionsEl.scrollTop = 0;
});

// Un seul écouteur pour tous les boutons d'options (délégation d'événement)
optionsEl.addEventListener('click', function(e) {
    const preset = e.target.closest('[data-preset]');
    if (preset) {
        modifier(function() { Object.assign(brouillon, copie(AV.TENUES[preset.dataset.preset]), { nom: undefined }); delete brouillon.nom; });
        return;
    }
    const reset = e.target.closest('[data-reset]');
    if (reset) {
        modifier(function() { brouillon[reset.dataset.reset] = AVATAR_DEFAUT[reset.dataset.reset]; });
        return;
    }
    const b = e.target.closest('button[data-cle]');
    if (!b) return;
    const cle = b.dataset.cle, val = b.dataset.valeur;
    modifier(function() {
        if (b.dataset.multi) {
            const liste = brouillon[cle];
            const i = liste.indexOf(val);
            if (i >= 0) liste.splice(i, 1); else liste.push(val);
        } else {
            brouillon[cle] = val;
        }
    });
});

// Couleur personnalisée : on note l'historique UNE fois au début, puis l'aperçu suit le curseur
// Même principe pour les curseurs : l'aperçu suit en direct, les miniatures se mettent à jour à la fin
optionsEl.addEventListener('focusin', function(e) {
    if (e.target.matches('input[type="color"], input[type="range"]')) historique.noter(brouillon);
});
optionsEl.addEventListener('input', function(e) {
    if (e.target.matches('input[type="color"]')) brouillon[e.target.dataset.cle] = e.target.value;
    else if (e.target.matches('input[type="range"]')) brouillon[e.target.dataset.cle] = Number(e.target.value);
    else return;
    renderApercu();
});
optionsEl.addEventListener('change', function(e) {
    if (!e.target.matches('input[type="color"], input[type="range"]')) return;
    const garde = e.target.id;   // on garde le focus sur le curseur après le re-dessin (clavier)
    renderEditeur();
    if (garde) { const el = document.getElementById(garde); if (el) el.focus({ preventScroll: true }); }
});

// ── Barre d'outils ──
undoBtn.addEventListener('click', function() {
    const etat = historique.annuler(brouillon);
    if (etat) { brouillon = etat; renderEditeur(); }
});
redoBtn.addEventListener('click', function() {
    const etat = historique.retablir(brouillon);
    if (etat) { brouillon = etat; renderEditeur(); }
});
document.getElementById('avReset').addEventListener('click', function() {
    modifier(function() { brouillon = AV.migrer({}); });
    showToast('Avatar réinitialisé — ↶ pour revenir en arrière');
});
document.getElementById('avMiroir').addEventListener('click', function() {
    modifier(function() { brouillon.miroir = !brouillon.miroir; });
});
animeBtn.addEventListener('click', function() {
    anime = !anime;
    renderApercu();
});
cadrageBtn.addEventListener('click', function() {
    cadrage = cadrage === 'entier' ? 'portrait' : 'entier';
    renderApercu();
});

// Ctrl+Z / Ctrl+Y (ou Cmd sur Mac) quand l'éditeur est ouvert
document.addEventListener('keydown', function(e) {
    if (onboarding.classList.contains('hide') || !(e.ctrlKey || e.metaKey) || e.target.matches('input[type="text"]')) return;
    const touche = e.key.toLowerCase();
    if (touche === 'z' && !e.shiftKey) { e.preventDefault(); undoBtn.click(); }
    if (touche === 'y' || (touche === 'z' && e.shiftKey)) { e.preventDefault(); redoBtn.click(); }
});

// Aléatoire : tire au sort chaque groupe, avec un peu de bon sens
function hasard(tab) { return tab[Math.floor(Math.random() * tab.length)]; }
document.getElementById('avatarRandomBtn').addEventListener('click', function() {
    modifier(function() {
        AV.groupes.forEach(function(g) {
            if (g.type === 'preset' || g.cle === 'expression' || g.cle === 'meches') return;
            if (g.type === 'curseur') { brouillon[g.cle] = AVATAR_DEFAUT[g.cle]; return; }
            if (g.type === 'multi') { brouillon[g.cle] = []; return; }
            brouillon[g.cle] = hasard(g.choix).id;
        });
        // Les variantes "spéciales" restent rares
        if (Math.random() < 0.6) brouillon.barbe = 'aucune';
        if (Math.random() < 0.6) brouillon.lunettes = 'aucune';
        if (Math.random() < 0.5) brouillon.tete = 'aucun';
        if (Math.random() < 0.7) brouillon.tablier = 'aucun';
        if (Math.random() < 0.7) brouillon.couAcc = 'aucun';
        if (Math.random() < 0.7) brouillon.sac = 'aucun';
        if (Math.random() < 0.7) brouillon.rougeLevres = 'aucun';
        if (Math.random() < 0.7) brouillon.fard = 'aucun';
        brouillon.couleurSourcils = 'auto';
        brouillon.coiffure = hasard(AV.groupes.filter(function(g) { return g.cle === 'coiffure'; }).reduce(function(t, g) { return t.concat(g.choix); }, [])).id;
        if (Math.random() < 0.3) brouillon.details = [hasard(['blush', 'rousseur', 'grain', 'fossettes'])];
        if (Math.random() < 0.3) brouillon.bijoux = [hasard(['boucles', 'chaine', 'montre', 'creoles'])];
    });
});

// Deux étapes dans la même fenêtre :
//   « compte » : pseudo + email / mot de passe (s'inscrire ou se connecter)
//   « avatar » : l'éditeur du personnage, une fois le compte fait
function ouvrirCreateur() {
    brouillon = copie(avatarPerso);
    historique.vider();
    usernameInput.value = lirePseudo() || '';
    onboardingErreur.textContent = '';
    createAccountBtn.style.display = '';
    // Pas encore de compte (ou compte en ligne pas connecté) : on commence par le compte
    const besoinCompte = !estInscrit() || (SERVEUR.actif && !SERVEUR.connecte());
    if (besoinCompte) etapeCompte(); else etapeAvatar(false);
    onboarding.classList.remove('hide');
}

function etapeCompte() {
    onboarding.dataset.etape = 'compte';
    createAccountBtn.textContent = 'Créer mon compte';
    if (!document.getElementById('emailInput')) renderAuthChamps();
    afficherChampsConnexion();
    // Déjà venu sur ce téléphone : on propose directement de se reconnecter
    choisirMode(SERVEUR.actif && lirePseudo() ? 'connexion' : 'creer');
}

// nouveau = true juste après l'inscription (le pseudo est déjà choisi, on ne le redemande pas)
function etapeAvatar(nouveau) {
    onboarding.dataset.etape = nouveau ? 'avatar-nouveau' : 'avatar';
    document.getElementById('onboardingTitre').textContent = nouveau ? 'Crée ton avatar GRAMO' : 'Modifie ton avatar';
    document.getElementById('onboardingIntro').textContent = nouveau
        ? 'Dernière étape : compose un perso à ton image.'
        : 'Change ton perso ou ton pseudo quand tu veux.';
    createAccountBtn.textContent = nouveau ? 'C’est mon avatar !' : 'Enregistrer';
    createAccountBtn.style.display = '';
    onboardingErreur.textContent = '';
    renderEditeur();
    const box = onboarding.querySelector('.onboarding-box');
    if (box) box.scrollTop = 0;
}

function fermerCreateur() {
    onboarding.classList.add('hide');
}

// ══════════════════════════════
// COMPTE OBLIGATOIRE (commander, discuter…)
// ══════════════════════════════
// Avec le serveur en ligne, il faut un vrai compte connecté ; sans serveur, un pseudo local suffit.
function aUnCompte() {
    return SERVEUR.actif ? SERVEUR.connecte() : estInscrit();
}
// Renvoie true si on peut continuer ; sinon ouvre la création de compte avec la raison, comme dans les autres apps.
function exigerCompte(raison) {
    if (aUnCompte()) return true;
    ouvrirCreateur();
    if (onboarding.dataset.etape === 'compte') {
        document.getElementById('onboardingIntro').textContent = raison || 'Il te faut un compte GRAMO pour continuer.';
    }
    if (typeof vibrer === 'function') vibrer(25);
    return false;
}

// Lit email + mot de passe du formulaire (null si quelque chose manque)
function lireIdentifiants() {
    const email = document.getElementById('emailInput');
    const mdp = document.getElementById('passwordInput');
    if (!email) return null;
    const id = { email: email.value.trim(), mdp: mdp.value };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(id.email)) { onboardingErreur.textContent = 'Adresse email invalide.'; email.focus(); return null; }
    if (id.mdp.length < 6) { onboardingErreur.textContent = 'Mot de passe : 6 caractères minimum.'; mdp.focus(); return null; }
    return id;
}

// Compte en ligne : on cache les champs de connexion une fois connecté
function afficherChampsConnexion() {
    const visible = SERVEUR.actif && !SERVEUR.connecte();
    ['cxModes', 'authChamps', 'connexionBtn'].forEach(function(id) {
        document.getElementById(id).style.display = visible ? '' : 'none';
    });
}

// Étape « code de vérification » : remplace les champs email / mot de passe
function afficherEtapeCode(email) {
    choisirMode('code');
    document.getElementById('onboardingTitre').textContent = 'Vérifie ton email';
    document.getElementById('onboardingIntro').textContent = '';
    document.getElementById('authChamps').innerHTML =
        '<p class="auth-code-texte">On a envoyé un code à <b>' + echapperTexte(email) + '</b> (regarde aussi dans les spams). Tape-le ici :</p>' +
        '<input type="text" class="onboarding-champ" id="codeInput" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456" style="letter-spacing:.4em;text-align:center;font-size:1.3rem">' +
        '<button type="button" class="btn-primary" id="validerCodeBtn">Valider le code</button>' +
        '<button type="button" class="btn-ghost" id="renvoyerCodeBtn">Je n’ai rien reçu : renvoyer le code</button>';
    document.getElementById('authChamps').dataset.email = email;
    document.getElementById('codeInput').focus();
}

function echapperTexte(t) {
    return String(t).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

function quitterEtapeCode() {
    createAccountBtn.style.display = '';
    renderAuthChamps();
}

document.getElementById('authChamps').addEventListener('click', async function(e) {
    const email = this.dataset.email;
    if (e.target.id === 'validerCodeBtn') {
        const code = document.getElementById('codeInput').value.replace(/\D/g, '');
        // Supabase envoie 6 chiffres par défaut, mais la longueur se règle (jusqu'à 8) : on accepte les deux
        if (code.length < 6 || code.length > 8) { onboardingErreur.textContent = 'Le code fait 6 chiffres.'; return; }
        e.target.disabled = true;
        try {
            await SERVEUR.verifierCode(email, code);
            onboardingErreur.textContent = '';
            quitterEtapeCode();
            etapeAvatar(true);
            showToast('🎉 Compte vérifié ! Maintenant, crée ton avatar.');
        } catch (err) {
            onboardingErreur.textContent = SERVEUR.messageErreur(err);
        }
        e.target.disabled = false;
    }
    if (e.target.id === 'renvoyerCodeBtn') {
        e.target.disabled = true;
        try {
            await SERVEUR.renvoyerCode(email);
            onboardingErreur.textContent = '';
            showToast('📧 Nouveau code envoyé');
        } catch (err) {
            onboardingErreur.textContent = SERVEUR.messageErreur(err);
        }
        setTimeout(function() { e.target.disabled = false; }, 30000);   // évite d'en redemander en boucle
    }
});

document.getElementById('connexionBtn').addEventListener('click', async function() {
    const id = lireIdentifiants();
    if (!id) return;
    onboardingErreur.textContent = '';
    this.disabled = true;
    try {
        await SERVEUR.connecter(id.email, id.mdp);
        fermerCreateur();
        showToast('👋 Content de te revoir !');
    } catch (err) {
        if (/Email not confirmed/i.test(err.message || '')) {
            // Compte créé mais jamais vérifié : on renvoie un code
            try { await SERVEUR.renvoyerCode(id.email); } catch (e2) {}
            afficherEtapeCode(id.email);
        } else {
            onboardingErreur.textContent = SERVEUR.messageErreur(err);
        }
    }
    this.disabled = false;
});

createAccountBtn.addEventListener('click', async function() {
    if (onboarding.dataset.etape === 'compte') return validerCompte();
    // Étape avatar : on enregistre le perso
    const pseudo = onboarding.dataset.etape === 'avatar' ? usernameInput.value.trim() : (lirePseudo() || usernameInput.value.trim());
    if (pseudo.length < 2) {
        onboardingErreur.textContent = 'Choisis un pseudo d’au moins 2 caractères.';
        usernameInput.focus();
        return;
    }
    if (pseudo.includes('@')) {   // tout le monde voit le pseudo : pas d'adresse email
        onboardingErreur.textContent = 'Pas d’email comme pseudo : les autres joueurs le verraient.';
        usernameInput.focus();
        return;
    }
    const nouveau = onboarding.dataset.etape === 'avatar-nouveau';
    avatarPerso = AV.migrer(brouillon);
    try {
        localStorage.setItem('gramoAvatarPerso', JSON.stringify(avatarPerso));
        localStorage.setItem('gramoUsername', pseudo);
    } catch (e) { /* pas de sauvegarde possible */ }
    if (SERVEUR.connecte()) SERVEUR.majProfil({ pseudo: pseudo, avatar: avatarPerso });
    applyUserProfile(pseudo);
    fermerCreateur();
    showToast(nouveau ? '🎉 Bienvenue dans le Dream Loop, ' + pseudo + ' !' : '✅ Avatar mis à jour');
});

// Étape compte : pseudo + inscription en ligne, puis (après le code) l'avatar
async function validerCompte() {
    const pseudo = usernameInput.value.trim();
    if (pseudo.length < 2) {
        onboardingErreur.textContent = 'Choisis un pseudo d’au moins 2 caractères.';
        usernameInput.focus();
        return;
    }
    if (pseudo.includes('@')) {   // tout le monde voit le pseudo : pas d'adresse email
        onboardingErreur.textContent = 'Pas d’email comme pseudo : les autres joueurs le verraient.';
        usernameInput.focus();
        return;
    }
    let confirmer = false;

    // Vrai compte en ligne (si Supabase est configuré et qu'on n'est pas déjà connecté)
    if (SERVEUR.actif && !SERVEUR.connecte()) {
        const id = lireIdentifiants();
        if (!id) return;
        onboardingErreur.textContent = '';
        createAccountBtn.disabled = true;
        try {
            confirmer = (await SERVEUR.inscrire(id.email, id.mdp, pseudo)).confirmer;
        } catch (err) {
            onboardingErreur.textContent = SERVEUR.messageErreur(err);
            createAccountBtn.disabled = false;
            return;
        }
        createAccountBtn.disabled = false;
    }

    // Déjà connecté (changement de pseudo) : le serveur refuse un pseudo pris
    if (SERVEUR.connecte()) {
        const err = await SERVEUR.majProfil({ pseudo: pseudo });
        if (err) { onboardingErreur.textContent = SERVEUR.messageErreur(err); usernameInput.focus(); return; }
    }
    try { localStorage.setItem('gramoUsername', pseudo); } catch (e) { /* pas de sauvegarde possible */ }
    applyUserProfile(pseudo);
    if (confirmer) { afficherEtapeCode(document.getElementById('emailInput').value.trim()); return; }
    etapeAvatar(true);
}

document.getElementById('onboardingLaterBtn').addEventListener('click', fermerCreateur);

// ══════════════════════════════
// AFFICHAGE DU PROFIL SUR LE SITE
// ══════════════════════════════
function applyUserProfile(pseudo) {
    // L'avatar est "vivant" : il cligne des yeux et fait son geste de temps en temps
    const svg = dessinerAvatar(avatarPerso, { geste: anime ? 'vie' : null });   // cadrage "portrait" par défaut
    document.getElementById('heroAvatar').innerHTML = svg;
    document.getElementById('profilAvatar').innerHTML = svg;
    document.getElementById('profilName').textContent = pseudo;
    document.getElementById('joinBtn').textContent = estInscrit() ? 'Mon profil' : 'Rejoindre';
    // Déjà inscrit : plus besoin du bloc « Rejoins le Dream Loop » en bas de l'accueil
    document.querySelector('section.cta').style.display = estInscrit() ? 'none' : '';

    pseudoActuel = pseudo;   // joueur.js
    renderJoueur();          // met à jour le niveau et prévient le classement
}

// Toucher son avatar lui fait jouer SON geste signature (choisi dans l'onglet Expressions)
['heroAvatar', 'profilAvatar'].forEach(function(id) {
    const el = document.getElementById(id);
    el.addEventListener('click', function() {
        el.innerHTML = dessinerAvatar(avatarPerso, { geste: 'une' });
        // Une fois le geste fini, l'avatar reprend sa vie tranquille
        clearTimeout(el._gesteFini);
        const G = AV.GESTES[avatarPerso.geste];
        el._gesteFini = setTimeout(function() {
            el.innerHTML = dessinerAvatar(avatarPerso, { geste: anime ? 'vie' : null });
        }, ((G ? G.dur : 2) + 0.3) * 1000);
    });
});

// ══════════════════════════════
// LES BOUTONS DU SITE
// ══════════════════════════════
// allerA(id) est définie dans navigation.js (elle change d'écran si besoin)

// "Rejoindre" : créer son compte, ou voir son profil si on en a déjà un
function rejoindre() {
    if (estInscrit()) allerA('profil');
    else ouvrirCreateur();
}

document.getElementById('joinBtn').addEventListener('click', rejoindre);
document.getElementById('ctaJoinBtn').addEventListener('click', rejoindre);
document.getElementById('createAvatarBtn').addEventListener('click', ouvrirCreateur);
document.getElementById('editAvatarBtn').addEventListener('click', ouvrirCreateur);
document.getElementById('seeMenuBtn').addEventListener('click', function() { allerA('menu'); });
document.getElementById('startBtn').addEventListener('click', function() {
    if (estInscrit()) allerA('menu');
    else ouvrirCreateur();
});

// ══════════════════════════════
// AU CHARGEMENT
// ══════════════════════════════
if (estInscrit()) {
    applyUserProfile(lirePseudo());
    fermerCreateur();
} else {
    applyUserProfile('Invité');
    // Première visite : on propose de créer son compte, mais APRÈS l'écran d'entrée
    // (sinon on découvrirait la fenêtre blanche sous la fumée au lieu de l'accueil)
    fermerCreateur();
    if (document.getElementById('splash') && window.entreeActive) {
        document.addEventListener('entree:finie', function() { setTimeout(ouvrirCreateur, 500); }, { once: true });
    } else {
        ouvrirCreateur();
    }
}
