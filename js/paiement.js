// PAIEMENT : Mobile Money (Orange, MTN, Moov, Wave), carte bancaire, QR code.
//
// ⚠️ MODE DÉMO : aucun argent ne circule. Les paiements sont SIMULÉS.
// Pour de vrais paiements, il faut :
//   1. un compte chez un agrégateur de paiement (CinetPay, PayDunya, Wave Business…) ;
//   2. un SERVEUR (Supabase, Firebase…) qui garde la clé secrète de l'agrégateur.
//      Une clé secrète ne doit JAMAIS être dans le code de l'app : n'importe qui pourrait la lire.
//   3. la carte bancaire saisie dans le formulaire sécurisé de l'agrégateur (jamais dans nos champs) :
//      c'est une obligation de sécurité (norme PCI DSS).
// Le code est organisé pour ça : seul FOURNISSEUR.payer() devra être remplacé.

const PAIEMENT_DEMO = true;

const OPERATEURS = {
    orange: { nom: 'Orange Money', couleur: '#FF7900', prefixes: ['07'], ussd: '#144#' },
    mtn:    { nom: 'MTN MoMo',     couleur: '#FFCC00', prefixes: ['05'], ussd: '*133#' },
    moov:   { nom: 'Moov Money',   couleur: '#0066B3', prefixes: ['01'], ussd: '*155#' },
    wave:   { nom: 'Wave',         couleur: '#1DC8F2', prefixes: ['01', '05', '07'], ussd: null },
};

// ══════════════════════════════
// FOURNISSEUR DE PAIEMENT (ici : simulation)
// ══════════════════════════════
// Renvoie une promesse : résolue avec un reçu si le paiement réussit, rejetée sinon.
// Cas de test en démo : un numéro qui finit par 0000 ou la carte 4000 0000 0000 0002 sont REFUSÉS.
const FOURNISSEUR = {
    payer: function(demande) {
        return new Promise(function(resolve, reject) {
            const delai = demande.moyen === 'momo' ? 4500 : 2500;
            setTimeout(function() {
                const refuse = (demande.moyen === 'momo' && /0000$/.test(demande.telephone)) ||
                               (demande.moyen === 'carte' && demande.carteFin === '0002');
                if (refuse) {
                    reject(new Error(demande.moyen === 'momo' ? 'Solde insuffisant ou demande refusée sur le téléphone.' : 'Carte refusée par la banque.'));
                } else {
                    resolve({ transaction: 'TX' + Date.now().toString(36).toUpperCase(), date: new Date() });
                }
            }, delai);
        });
    },
};

// ══════════════════════════════
// OUTILS DE VÉRIFICATION
// ══════════════════════════════
// Numéro ivoirien : 10 chiffres, commence par 01 (Moov), 05 (MTN) ou 07 (Orange)
function nettoyerNumero(t) { return t.replace(/\D/g, '').replace(/^225/, ''); }
function numeroValide(n, op) {
    return /^\d{10}$/.test(n) && OPERATEURS[op].prefixes.includes(n.slice(0, 2));
}
function formaterNumero(n) { return n.replace(/(\d{2})(?=\d)/g, '$1 ').trim(); }

// Algorithme de Luhn : la "clé" qui permet de repérer une faute de frappe dans un numéro de carte
function luhn(numero) {
    let somme = 0;
    for (let i = 0; i < numero.length; i++) {
        let c = Number(numero[numero.length - 1 - i]);
        if (i % 2 === 1) { c *= 2; if (c > 9) c -= 9; }
        somme += c;
    }
    return numero.length >= 13 && somme % 10 === 0;
}
function marqueCarte(n) {
    if (/^4/.test(n)) return 'VISA';
    if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(n)) return 'Mastercard';
    return '';
}
function expirationValide(mmaa) {
    const m = /^(\d{2})\/(\d{2})$/.exec(mmaa);
    if (!m || +m[1] < 1 || +m[1] > 12) return false;
    const fin = new Date(2000 + +m[2], +m[1], 1);   // 1er jour du mois suivant
    return fin > new Date();
}

// ══════════════════════════════
// LA PAGE DE PAIEMENT
// ══════════════════════════════
const fenetre = document.getElementById('paiement');
const etapes = fenetre.querySelectorAll('.paiement-etape');
let commande = null;      // { cart, detail, reference, recu }
let enEnvoi = false;      // la commande est en train de partir en cuisine
let moyen = 'momo';
let operateur = 'orange';
let qrDessine = '';

function montrerEtape(nom) {
    etapes.forEach(function(e) { e.hidden = e.dataset.etape !== nom; });
    fenetre.querySelector('.paiement-boite').scrollTop = 0;
}

function ouvrirPaiement(cart, detail) {
    // Sans réseau, la commande ne pourrait pas partir en cuisine : on ne fait pas semblant
    if (!navigator.onLine) {
        showToast('📴 Pas de connexion : ta commande ne peut pas partir. Ton panier est gardé, réessaie dès que le réseau revient.');
        return;
    }
    if (enEnvoi) { showToast('⏳ Ta commande est déjà en train de partir…'); return; }
    // Même panier, déjà payé mais pas parti : on propose de le RENVOYER, jamais de le payer deux fois
    const reference = referencePour(cart);
    if (commande && commande.recu && commande.reference === reference) {
        fenetre.classList.remove('hide');
        document.body.classList.add('sans-defilement');
        return montrerEtape('echec');
    }
    commande = { cart: cart, detail: detail, reference: reference, recu: null };
    document.getElementById('payRecap').innerHTML = detail.map(function(l) {
        return '<li' + (l.prix < 0 ? ' class="remise"' : '') + '><span>' + (l.quantite ? l.quantite + ' × ' : '') + l.nom + '</span><b>' + (l.prix < 0 ? '−' + formatPrix(-l.prix) : formatPrix(l.prix)) + '</b></li>';
    }).join('');
    document.getElementById('payTotal').textContent = formatPrix(cart.total);
    document.getElementById('payKermones').textContent = '+' + cart.kermones + ' Kermones';
    document.getElementById('payReference').textContent = commande.reference;
    document.getElementById('payDemo').hidden = !PAIEMENT_DEMO;
    fenetre.querySelectorAll('.pay-erreur').forEach(function(e) { e.textContent = ''; });
    qrDessine = '';
    // Numéro pré-rempli depuis « Mes informations » du profil
    const tel = document.getElementById('payTelephone');
    try {
        const infos = JSON.parse(localStorage.getItem('gramo-infos')) || {};
        if (!tel.value && infos.telephone) tel.value = formaterNumero(nettoyerNumero(infos.telephone));
    } catch (e) {}
    choisirMoyen(moyen);
    montrerEtape('choix');
    fenetre.classList.remove('hide');
    document.body.classList.add('sans-defilement');
    fenetre.querySelector('.paiement-fermer').focus();
}

function fermerPaiement() {
    tentative++;   // un paiement en cours ne pourra plus valider la commande
    fenetre.classList.add('hide');
    document.body.classList.remove('sans-defilement');
    viderCarte();
    clearInterval(compteARebours);
}

function choisirMoyen(m) {
    moyen = m;
    fenetre.querySelectorAll('[data-moyen]').forEach(function(b) {
        const actif = b.dataset.moyen === m;
        b.classList.toggle('actif', actif);
        b.setAttribute('aria-selected', actif);
    });
    fenetre.querySelectorAll('[data-panneau]').forEach(function(p) { p.hidden = p.dataset.panneau !== m; });
    const payer = document.getElementById('payBtn');
    payer.textContent = m === 'qr' ? '✅ J’ai payé avec le QR code' : 'Payer ' + formatPrix(commande.cart.total);
    if (m === 'qr') dessinerQR();
}

function choisirOperateur(op) {
    operateur = op;
    fenetre.querySelectorAll('[data-operateur]').forEach(function(b) {
        const actif = b.dataset.operateur === op;
        b.classList.toggle('actif', actif);
        b.setAttribute('aria-pressed', actif);
    });
    const o = OPERATEURS[op];
    document.getElementById('payAideMomo').textContent = op === 'wave'
        ? 'Tu recevras une notification dans l’app Wave pour valider.'
        : 'Numéro ' + o.nom + ' (commence par ' + o.prefixes.join(' ou ') + '). Tu valideras avec ton code secret SUR TON TÉLÉPHONE, jamais dans GRAMO.';
}

// QR code : il contient la référence et le montant, à scanner avec l'app de son opérateur
function dessinerQR() {
    const contenu = 'GRAMO|' + commande.reference + '|' + commande.cart.total + '|XOF';
    if (qrDessine === contenu) return;
    const zone = document.getElementById('payQR');
    zone.innerHTML = '';
    if (window.QRCode) {
        new QRCode(zone, { text: contenu, width: 180, height: 180, colorDark: '#1a1a1a', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
    } else {
        zone.innerHTML = '<p class="pay-erreur">QR code indisponible (pas de connexion ?). Référence : <b>' + commande.reference + '</b></p>';
    }
    qrDessine = contenu;
}

// ── Saisie de la carte : mise en forme automatique pendant la frappe ──
const champCarte = document.getElementById('payCarteNumero');
const champExp = document.getElementById('payCarteExp');
const champCvv = document.getElementById('payCarteCvv');
const champNom = document.getElementById('payCarteNom');

champCarte.addEventListener('input', function() {
    const n = this.value.replace(/\D/g, '').slice(0, 19);
    this.value = n.replace(/(\d{4})(?=\d)/g, '$1 ');
    document.getElementById('payMarque').textContent = marqueCarte(n);
});
champExp.addEventListener('input', function() {
    let v = this.value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
    this.value = v;
});
champCvv.addEventListener('input', function() { this.value = this.value.replace(/\D/g, '').slice(0, 4); });
document.getElementById('payTelephone').addEventListener('input', function() {
    this.value = formaterNumero(nettoyerNumero(this.value).slice(0, 10));
});

// On efface toujours les données de carte après usage : on ne les garde nulle part
function viderCarte() {
    [champCarte, champExp, champCvv, champNom].forEach(function(c) { c.value = ''; });
    document.getElementById('payMarque').textContent = '';
}

// ── Vérification puis paiement ──
function verifier() {
    if (moyen === 'momo') {
        const n = nettoyerNumero(document.getElementById('payTelephone').value);
        if (!numeroValide(n, operateur)) {
            return { erreur: 'Numéro invalide pour ' + OPERATEURS[operateur].nom + ' : 10 chiffres commençant par ' + OPERATEURS[operateur].prefixes.join(' ou ') + '.', champ: 'payTelephone' };
        }
        return { moyen: 'momo', operateur: operateur, telephone: n };
    }
    if (moyen === 'carte') {
        const n = champCarte.value.replace(/\D/g, '');
        if (!luhn(n) || !marqueCarte(n)) return { erreur: 'Numéro de carte invalide (VISA ou Mastercard).', champ: 'payCarteNumero' };
        if (champNom.value.trim().length < 3) return { erreur: 'Indique le nom écrit sur la carte.', champ: 'payCarteNom' };
        if (!expirationValide(champExp.value)) return { erreur: 'Date d’expiration invalide ou dépassée (MM/AA).', champ: 'payCarteExp' };
        if (!/^\d{3,4}$/.test(champCvv.value)) return { erreur: 'Le code de sécurité (CVV) fait 3 ou 4 chiffres.', champ: 'payCarteCvv' };
        // On ne transmet que la marque et les 4 derniers chiffres pour le reçu
        return { moyen: 'carte', marque: marqueCarte(n), carteFin: n.slice(-4) };
    }
    return { moyen: 'qr' };
}

let compteARebours = null;
let tentative = 0;   // chaque paiement a un numéro : une vieille réponse est ignorée
document.getElementById('payBtn').addEventListener('click', function() {
    const zoneErreur = document.querySelector('[data-panneau="' + moyen + '"] .pay-erreur');
    const d = verifier();
    if (d.erreur) {
        zoneErreur.textContent = d.erreur;
        document.getElementById(d.champ).focus();
        return;
    }
    zoneErreur.textContent = '';
    d.montant = commande.cart.total;
    d.reference = commande.reference;
    viderCarte();

    // Écran d'attente
    const msg = document.getElementById('payAttenteMsg');
    if (d.moyen === 'momo') {
        const o = OPERATEURS[d.operateur];
        msg.innerHTML = 'Une demande de <b>' + formatPrix(d.montant) + '</b> a été envoyée au <b>' + formaterNumero(d.telephone) + '</b>.<br>' +
            (d.operateur === 'wave' ? 'Ouvre l’app Wave et valide.' : 'Valide-la sur ton téléphone avec ton code secret ' + o.nom + '.') +
            (o.ussd ? '<br><small>Pas de message ? Compose ' + o.ussd + ' puis « Mes approbations ».</small>' : '');
    } else if (d.moyen === 'carte') {
        msg.innerHTML = 'Connexion sécurisée avec ta banque (' + d.marque + ' •••• ' + d.carteFin + ')…';
    } else {
        msg.innerHTML = 'Vérification du paiement de la référence <b>' + d.reference + '</b>…';
    }
    let reste = d.moyen === 'momo' ? 90 : 0;
    const chrono = document.getElementById('payChrono');
    chrono.hidden = !reste;
    chrono.textContent = reste + ' s';
    clearInterval(compteARebours);
    if (reste) compteARebours = setInterval(function() { reste -= 1; chrono.textContent = reste + ' s'; if (reste <= 0) clearInterval(compteARebours); }, 1000);
    fenetre.querySelector('[data-action="annuler"]').hidden = false;
    montrerEtape('attente');
    const numero = ++tentative;

    FOURNISSEUR.payer(d).then(function(recu) {
        if (numero !== tentative || fenetre.classList.contains('hide')) return;   // paiement annulé ou fenêtre fermée entre-temps
        clearInterval(compteARebours);
        commande.recu = recu;
        commande.paiement = d;
        envoyerCommande();
    }).catch(function(err) {
        if (numero !== tentative || fenetre.classList.contains('hide')) return;
        clearInterval(compteARebours);
        montrerEchec('Paiement refusé', err.message, 'Ton panier est conservé, rien n’a été débité.', 'Réessayer');
    });
});

function montrerEchec(titre, message, aide, bouton) {
    document.getElementById('payEchecTitre').textContent = titre;
    document.getElementById('payEchecMsg').textContent = message;
    document.getElementById('payEchecAide').textContent = aide;
    fenetre.querySelector('[data-action="reessayer"]').textContent = bouton;
    montrerEtape('echec');
}

// Le paiement est passé : la commande part en cuisine, et on n'annonce la réussite que si elle est arrivée
function envoyerCommande() {
    if (enEnvoi) return;
    enEnvoi = true;
    const c = commande, d = c.paiement, recu = c.recu;
    document.getElementById('payAttenteMsg').textContent = 'Ta commande part en cuisine…';
    document.getElementById('payChrono').hidden = true;
    fenetre.querySelector('[data-action="annuler"]').hidden = true;   // trop tard pour annuler
    montrerEtape('attente');
    c.cart.reference = c.reference;
    c.cart.moyen = d.moyen === 'momo' ? OPERATEURS[d.operateur].nom : d.moyen === 'carte' ? d.marque : 'QR code';

    commandePayee(c.cart).then(function(resultat) {
        enEnvoi = false;
        commande = null;
        const libelle = d.moyen === 'momo' ? OPERATEURS[d.operateur].nom + ' · ' + formaterNumero(d.telephone)
            : d.moyen === 'carte' ? d.marque + ' •••• ' + d.carteFin : 'QR code';
        document.getElementById('payRecu').innerHTML =
            (c.cart.numero ? '<li><span>Commande</span><b>n° ' + c.cart.numero + '</b></li>' : '') +
            '<li><span>Référence</span><b>' + d.reference + '</b></li>' +
            '<li><span>Transaction</span><b>' + recu.transaction + '</b></li>' +
            '<li><span>Moyen</span><b>' + libelle + '</b></li>' +
            '<li><span>Montant</span><b>' + formatPrix(c.cart.total) + '</b></li>' +
            '<li><span>Kermones gagnées</span><b>+' + c.cart.kermones + '</b></li>' +
            '<li><span>Date</span><b>' + recu.date.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) + '</b></li>';
        let extra = '';
        if (resultat.nouveauPalier) extra += '🏅 Nouveau palier : ' + resultat.nouveauPalier + ' ! ';
        if (resultat.repasOfferts) extra += '🎁 Ta carte de fidélité t’offre un repas !';
        document.getElementById('payBonus').textContent = extra;
        montrerEtape('succes');
        if (fenetre.classList.contains('hide')) showToast('✅ Ta commande est bien partie en cuisine !');
        else if (typeof confettis === 'function') confettis(90, '#00D166');
    }).catch(function(err) {
        enEnvoi = false;
        console.warn('Commande non envoyée :', err.message);
        montrerEchec('Commande non envoyée', err.message,
            'Ton panier est gardé. ' + (PAIEMENT_DEMO ? 'Mode démo : rien n’a été débité.' : 'Ton paiement est noté : tu ne paieras pas deux fois.'), 'Renvoyer la commande');
        if (fenetre.classList.contains('hide')) showToast('⚠️ Commande non envoyée : ' + err.message + ' Ton panier est gardé.');
        SERVEUR.chargerRecompenses();   // un coupon a pu être refusé : on remet la vraie liste
    });
}

// ── Boutons et clavier ──
fenetre.addEventListener('click', function(e) {
    const m = e.target.closest('[data-moyen]');
    if (m) return choisirMoyen(m.dataset.moyen);
    const op = e.target.closest('[data-operateur]');
    if (op) return choisirOperateur(op.dataset.operateur);
    if (e.target.closest('.paiement-fermer, [data-action="fermer"]') || e.target === fenetre) return fermerPaiement();
    if (e.target.closest('[data-action="reessayer"]')) return commande && commande.recu ? envoyerCommande() : montrerEtape('choix');
    if (e.target.closest('[data-action="annuler"]')) { clearInterval(compteARebours); fermerPaiement(); showToast('Paiement annulé. Ton panier est conservé.'); }
});
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && !fenetre.classList.contains('hide')) fermerPaiement();
});

choisirOperateur('orange');
