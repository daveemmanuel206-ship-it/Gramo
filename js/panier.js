// ÉCRAN PANIER : articles, mode (livraison / à emporter / sur place), coupons de la roue,
// repas offerts, code promo, récapitulatif, puis paiement.
// Le contenu du panier lui-même est géré par menu.js (panier, changerQuantite, getCart…).

const panierEl = document.getElementById('panierContenu');
const CLE_OPTIONS = 'gramo-panier-options';
const FRAIS_LIVRAISON = 500;
const LIVRAISON_OFFERTE_DES = 10000;
const CODES_PROMO = {   // codes de démonstration
    GRAMO10:   { nom: '−10 % (max 2 000 F)', calcul: function(st) { return Math.min(2000, Math.round(st * 0.1 / 50) * 50); } },
    BIENVENUE: { nom: '−500 F sur ta 1re commande', premiere: true, calcul: function() { return 500; } },
    GRAMO20:   { nom: '−20 % sur ta 1re commande', premiere: true, calcul: function(st) { return Math.round(st * 0.2 / 50) * 50; } },   // code de la bannière
};

// « Première commande » : rien dans l'historique du téléphone ET aucune commande sur le compte en ligne
// (sinon on pourrait réutiliser le code en changeant de téléphone)
let commandesEnLigne = 0;
async function compterCommandesEnLigne() {
    if (typeof SERVEUR === 'undefined' || !SERVEUR.actif) return;
    await SERVEUR.pret;
    if (!SERVEUR.connecte()) return;
    const r = await SERVEUR.client.from('commandes').select('id', { count: 'exact', head: true }).eq('client_id', SERVEUR.utilisateur.id);
    if (!r.error && typeof r.count === 'number' && r.count !== commandesEnLigne) {
        commandesEnLigne = r.count;
        if (document.getElementById('panierCode')) renderPanier();   // un code « 1re commande » peut ne plus s'appliquer
    }
}
function dejaCommande() {
    return joueur.historique.length > 0 || commandesEnLigne > 0;
}
const MODES = {
    livraison: { nom: 'Livraison', icone: '🛵', delai: '25 – 35 min' },
    emporter:  { nom: 'À emporter', icone: '🥡', delai: '10 – 15 min' },
    surplace:  { nom: 'Sur place', icone: '🍽️', delai: '10 – 15 min' },
};

let options = { mode: 'emporter', truck: 'cocody', adresse: '', note: '', coupon: -1, repasOffert: false, code: '' };
try { options = Object.assign(options, JSON.parse(localStorage.getItem(CLE_OPTIONS))); } catch (e) {}
function sauverOptions() { try { localStorage.setItem(CLE_OPTIONS, JSON.stringify(options)); } catch (e) {} }

function lireInfos() { try { return JSON.parse(localStorage.getItem('gramo-infos')) || {}; } catch (e) { return {}; } }

function echapper(t) {   // évite d'injecter du HTML tapé par l'utilisateur
    return String(t).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

// Les lignes du panier : [{ id, plat, quantite, unitaire, total }]
function lignesPanier() {
    return Object.keys(panier).map(function(id) {
        const plat = trouverPlat(id);
        return { id: id, plat: plat, quantite: panier[id], unitaire: prixFinal(plat), total: prixFinal(plat) * panier[id] };
    });
}

// Le moins cher (ou le plus cher) des articles d'une catégorie
function articleDe(lignes, categories, plusCher) {
    const l = lignes.filter(function(x) { return categories.includes(x.plat.cat); });
    l.sort(function(a, b) { return plusCher ? b.unitaire - a.unitaire : a.unitaire - b.unitaire; });
    return l[0] || null;
}

// Calcule toutes les réductions et le total final
function calculer() {
    const lignes = lignesPanier();
    const cart = getCart();
    const remises = [];
    const coupons = (typeof roue !== 'undefined' && roue.coupons) || [];

    // Coupon de la roue
    const coupon = coupons[options.coupon];
    if (coupon) {
        const cible = coupon.nom.indexOf('Boisson') >= 0 ? articleDe(lignes, ['boissons'])
                    : coupon.nom.indexOf('Dessert') >= 0 ? articleDe(lignes, ['desserts']) : null;
        if (cible) remises.push({ nom: '🎟️ ' + coupon.nom + ' (' + cible.plat.nom + ')', montant: cible.unitaire });
    }
    // Repas offert (carte de fidélité ou jackpot) : le plat le plus cher, jusqu'à 3 500 F
    if (options.repasOffert && joueur.repasOfferts > 0) {
        const cible = articleDe(lignes, ['plats', 'combos'], true);
        if (cible) remises.push({ nom: '🎁 Repas offert (' + cible.plat.nom + ')', montant: Math.min(3500, cible.unitaire) });
    }
    // Code promo
    const code = CODES_PROMO[options.code];
    if (code && !(code.premiere && dejaCommande())) {
        remises.push({ nom: '🏷️ Code ' + options.code + ' : ' + code.nom, montant: code.calcul(cart.total) });
    }

    const totalRemises = remises.reduce(function(t, r) { return t + r.montant; }, 0);
    const frais = options.mode === 'livraison' && cart.total < LIVRAISON_OFFERTE_DES ? FRAIS_LIVRAISON : 0;
    const total = Math.max(0, cart.total - totalRemises + frais);
    return { lignes: lignes, cart: cart, remises: remises, frais: frais, total: total, coupons: coupons };
}

// ── Affichage ───────────────────────────────────────────────────
function renderPanier() {
    const c = calculer();

    if (c.lignes.length === 0) {
        panierEl.innerHTML = '<div class="panier-vide"><div class="panier-vide-icone">🛒</div>' +
            '<h3>Ton panier est vide</h3><p>Ajoute des plats depuis le menu pour commander.</p>' +
            '<button type="button" class="btn-primary" data-action="menu">Voir le menu</button></div>';
        return;
    }

    const lignesHtml = c.lignes.map(function(l) {
        return '<li class="panier-ligne">' +
            '<div class="plat-img">' + htmlImage(l.plat) + '</div>' +
            '<div class="panier-ligne-info"><b>' + l.plat.nom + '</b><span>' + formatPrix(l.unitaire) + (l.plat.promo ? ' <s>' + formatPrix(l.plat.prix) + '</s>' : '') + '</span>' +
                '<div class="panier-qte">' +
                    '<button type="button" data-qte="-1" data-id="' + l.id + '" aria-label="Retirer un ' + l.plat.nom + '">−</button>' +
                    '<span aria-live="polite">' + l.quantite + '</span>' +
                    '<button type="button" data-qte="1" data-id="' + l.id + '" aria-label="Ajouter un ' + l.plat.nom + '">+</button>' +
                '</div></div>' +
            '<div class="panier-ligne-fin"><b>' + formatPrix(l.total) + '</b>' +
                '<button type="button" class="panier-suppr" data-suppr="' + l.id + '" aria-label="Supprimer ' + l.plat.nom + '">🗑</button></div>' +
        '</li>';
    }).join('');

    const modesHtml = Object.keys(MODES).map(function(m) {
        return '<button type="button" class="panier-mode' + (options.mode === m ? ' actif' : '') + '" data-mode="' + m + '" aria-pressed="' + (options.mode === m) + '">' +
            '<span>' + MODES[m].icone + '</span>' + MODES[m].nom + '<small>' + MODES[m].delai + '</small></button>';
    }).join('');

    let lieuHtml;
    if (options.mode === 'livraison') {
        // Jauge : combien il manque pour la livraison offerte
        lieuHtml = '<div class="livraison-jauge" aria-hidden="true"><i style="width:' + Math.min(100, c.cart.total / LIVRAISON_OFFERTE_DES * 100) + '%"></i><span>🛵</span></div>' +
            '<label class="pay-champ">Adresse de livraison<textarea id="panierAdresse" rows="2" placeholder="Quartier, rue, repère…">' + echapper(options.adresse || lireInfos().adresse || '') + '</textarea></label>' +
            '<p class="pay-aide">' + (c.cart.total >= LIVRAISON_OFFERTE_DES ? '🎉 Livraison offerte dès ' + formatPrix(LIVRAISON_OFFERTE_DES) + ' !' : 'Livraison ' + formatPrix(FRAIS_LIVRAISON) + ' · offerte dès ' + formatPrix(LIVRAISON_OFFERTE_DES)) + '</p>';
    } else {
        lieuHtml = '<p class="panier-sous-titre">Choisis ton food truck</p><div class="panier-trucks">' + trucksData.map(function(t) {
            return '<button type="button" class="panier-truck' + (options.truck === t.id ? ' actif' : '') + '" data-truck="' + t.id + '">' +
                '<img src="' + t.icon + '" alt=""><span><b>' + t.court + '</b>' + (maPosition ? '<small>' + texteDistance(t) + '</small>' : '') + '</span></button>';
        }).join('') + '</div><button type="button" class="lien panier-plan" data-ouvrir-carte>📍 Voir les trucks sur la carte</button>';
    }

    // Coupons
    let couponsHtml = '';
    if (c.coupons.length) {
        couponsHtml = '<p class="panier-sous-titre">Mes coupons</p>' +
            '<label class="panier-choix"><input type="radio" name="coupon" value="-1"' + (options.coupon < 0 ? ' checked' : '') + '> Aucun coupon</label>' +
            c.coupons.map(function(cp, i) {
                const cat = cp.nom.indexOf('Boisson') >= 0 ? 'boissons' : cp.nom.indexOf('Dessert') >= 0 ? 'desserts' : '';
                const utilisable = cat && c.lignes.some(function(l) { return l.plat.cat === cat; });
                return '<label class="panier-choix' + (utilisable ? '' : ' grise') + '"><input type="radio" name="coupon" value="' + i + '"' + (options.coupon === i ? ' checked' : '') + (utilisable ? '' : ' disabled') + '> 🎟️ ' + cp.nom +
                    (utilisable ? '' : ' <small>(ajoute ' + (cat === 'boissons' ? 'une boisson' : 'un dessert') + ')</small>') + '</label>';
            }).join('');
    }
    const repasHtml = joueur.repasOfferts > 0
        ? '<label class="panier-choix"><input type="checkbox" id="panierRepas"' + (options.repasOffert ? ' checked' : '') + '> 🎁 Utiliser un repas offert <small>(' + joueur.repasOfferts + ' disponible' + (joueur.repasOfferts > 1 ? 's' : '') + ')</small></label>'
        : '';
    const codeValide = CODES_PROMO[options.code];
    const codeHtml = '<p class="panier-sous-titre">Code promo</p><div class="panier-code"><input type="text" id="panierCode" placeholder="Ex : GRAMO10" value="' + echapper(options.code) + '" autocapitalize="characters">' +
        '<button type="button" class="btn-ghost" data-action="code">' + (codeValide ? 'Retirer' : 'Appliquer') + '</button></div>' +
        '<p class="pay-erreur" id="panierCodeMsg"></p>';

    const recapHtml = '<ul class="panier-recap">' +
        '<li><span>Sous-total (' + c.cart.count + ' article' + (c.cart.count > 1 ? 's' : '') + ')</span><b>' + formatPrix(c.cart.total) + '</b></li>' +
        c.remises.map(function(r) { return '<li class="remise"><span>' + r.nom + '</span><b>−' + formatPrix(r.montant) + '</b></li>'; }).join('') +
        (options.mode === 'livraison' ? '<li><span>Livraison</span><b>' + (c.frais ? formatPrix(c.frais) : 'Offerte') + '</b></li>' : '') +
        '<li class="total"><span>Total</span><b>' + formatPrix(c.total) + '</b></li>' +
        '<li class="kermones"><span>Kermones à gagner</span><b>+' + c.cart.kermones + '</b></li></ul>';

    const totalChange = dernierTotal !== null && dernierTotal !== c.total;
    dernierTotal = c.total;
    panierEl.innerHTML =
        '<div class="panier-grille' + (totalChange ? ' total-change' : '') + '">' +
            '<div class="panier-col">' +
                '<div class="panier-carte"><div class="panier-carte-titre"><h3>Articles</h3><button type="button" class="lien" data-action="vider">Vider</button></div>' +
                    '<ul class="panier-lignes">' + lignesHtml + '</ul>' +
                    '<button type="button" class="btn-ghost panier-ajouter" data-action="menu">+ Ajouter des plats</button></div>' +
                '<div class="panier-carte"><h3>Ta commande, tu la veux…</h3><div class="panier-modes">' + modesHtml + '</div>' + lieuHtml + '</div>' +
                '<div class="panier-carte"><h3>Note pour la cuisine</h3><textarea id="panierNote" rows="2" maxlength="200" placeholder="Ex : sans piment, bien cuit…">' + echapper(options.note) + '</textarea></div>' +
            '</div>' +
            '<div class="panier-col">' +
                '<div class="panier-carte"><h3>Réductions</h3>' + couponsHtml + repasHtml + codeHtml + '</div>' +
                '<div class="panier-carte panier-resume"><h3>Récapitulatif</h3>' + recapHtml +
                    '<p class="pay-erreur" id="panierErreur" role="alert"></p>' +
                    '<button type="button" class="btn-primary panier-payer" data-action="payer">' + (c.total === 0 ? 'Valider (gratuit) ✓' : 'Payer ' + formatPrix(c.total)) + '</button>' +
                    '<p class="pay-aide panier-securite">🔒 Paiement sécurisé · Mobile Money, carte ou QR code</p></div>' +
            '</div>' +
        '</div>' +
        // Téléphone : le total reste visible en bas, tant que le ticket n'est pas à l'écran
        '<button type="button" class="panier-barre" data-action="ticket"><span>Total <b>' + formatPrix(c.total) + '</b></span><em>Voir le détail ↓</em></button>';
    guetteur.disconnect();
    guetteur.observe(panierEl.querySelector('.panier-resume'));
}
let dernierTotal = null;
const guetteur = new IntersectionObserver(function(entrees) {
    const barre = panierEl.querySelector('.panier-barre');
    if (barre) barre.classList.toggle('cachee', entrees[0].isIntersecting);
}, { rootMargin: '0px 0px -150px 0px' });

// ── Interactions (délégation : un seul écouteur pour tout l'écran) ──
panierEl.addEventListener('click', function(e) {
    const t = e.target;
    const qte = t.closest('[data-qte]');
    if (qte) return changerQuantite(qte.dataset.id, Number(qte.dataset.qte));
    const suppr = t.closest('[data-suppr]');
    if (suppr) return fixerQuantite(suppr.dataset.suppr, 0);
    const mode = t.closest('[data-mode]');
    if (mode) { options.mode = mode.dataset.mode; sauverOptions(); return renderPanier(); }
    const truck = t.closest('[data-truck]');
    if (truck) { options.truck = truck.dataset.truck; sauverOptions(); return renderPanier(); }

    const action = t.closest('[data-action]');
    if (!action) return;
    switch (action.dataset.action) {
        case 'menu': allerA('menu'); break;
        case 'ticket': panierEl.querySelector('.panier-resume').scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
        case 'vider':
            if (confirm('Vider tout le panier ?')) Object.keys(panier).forEach(function(id) { fixerQuantite(id, 0); });
            break;
        case 'code': {
            const saisie = document.getElementById('panierCode').value.trim().toUpperCase();
            const msg = document.getElementById('panierCodeMsg');
            if (CODES_PROMO[options.code]) { options.code = ''; sauverOptions(); return renderPanier(); }
            const code = CODES_PROMO[saisie];
            if (!code) { msg.textContent = 'Code inconnu. Vérifie l’orthographe.'; return; }
            if (code.premiere && dejaCommande()) { msg.textContent = 'Ce code est réservé à la première commande.'; return; }
            options.code = saisie; sauverOptions(); renderPanier();
            showToast('🏷️ Code ' + saisie + ' appliqué');
            break;
        }
        case 'payer': payerPanier(); break;
    }
});

panierEl.addEventListener('change', function(e) {
    if (e.target.name === 'coupon') { options.coupon = Number(e.target.value); sauverOptions(); renderPanier(); }
    if (e.target.id === 'panierRepas') { options.repasOffert = e.target.checked; sauverOptions(); renderPanier(); }
});

// Texte libre : on enregistre sans tout redessiner (sinon on perdrait le curseur)
panierEl.addEventListener('input', function(e) {
    if (e.target.id === 'panierNote') { options.note = e.target.value; sauverOptions(); }
    if (e.target.id === 'panierAdresse') { options.adresse = e.target.value; sauverOptions(); }
});

function payerPanier() {
    if (typeof exigerCompte === 'function' && !exigerCompte('Crée ton compte pour valider ta commande 🛒')) return;
    const c = calculer();
    const erreur = document.getElementById('panierErreur');
    if (options.mode === 'livraison' && (options.adresse || lireInfos().adresse || '').trim().length < 5) {
        erreur.textContent = 'Indique ton adresse de livraison.';
        const champ = document.getElementById('panierAdresse');
        if (champ) champ.focus();
        return;
    }
    erreur.textContent = '';

    const coupon = c.remises.some(function(r) { return r.nom.indexOf('🎟️') === 0; });
    const cart = Object.assign({}, c.cart, {
        total: c.total, mode: options.mode, camion: options.truck, note: options.note,
        adresse: options.mode === 'livraison' ? (options.adresse || lireInfos().adresse || '').trim() : '',
        articles: c.lignes.map(function(l) { return { id: l.id, nom: l.plat.nom, quantite: l.quantite, prix: l.total }; }),
        // Le serveur recalcule tout : il lui faut le code tapé et le montant des récompenses (coupon, repas offert)
        code: c.remises.some(function(r) { return r.nom.indexOf('🏷️') === 0; }) ? options.code : '',
        recompenses: c.remises.filter(function(r) { return r.nom.indexOf('🏷️') !== 0; }).reduce(function(t, r) { return t + r.montant; }, 0),
        coupon: coupon ? c.coupons[options.coupon].id || null : null,   // numéro du coupon dans la base
        repas: c.remises.some(function(r) { return r.nom.indexOf('🎁') === 0; }),
    });   // détails lus par serveur.js pour envoyer la commande en cuisine
    if (c.total === 0) {   // tout est offert : pas besoin de payer
        cart.moyen = 'Offert';
        cart.reference = referencePour(cart);
        const bouton = panierEl.querySelector('[data-action="payer"]');
        bouton.disabled = true;
        bouton.textContent = 'Envoi en cuisine…';
        commandePayee(cart).then(function() {
            showToast('🎁 Commande offerte validée ! +' + cart.kermones + ' Kermones');
            allerA('profil');
        }).catch(function(err) {
            renderPanier();
            const zone = document.getElementById('panierErreur');
            if (zone) zone.textContent = 'Commande non envoyée : ' + err.message + ' Ton panier est gardé.';
            SERVEUR.chargerRecompenses();
        });
        return;
    }
    const detail = c.lignes.map(function(l) { return { nom: l.plat.nom, quantite: l.quantite, prix: l.total }; })
        .concat(c.remises.map(function(r) { return { nom: r.nom, prix: -r.montant }; }))
        .concat(c.frais ? [{ nom: '🛵 Livraison', prix: c.frais }] : []);
    ouvrirPaiement(cart, detail);
}

// Récompenses reçues de la base : elles remplacent celles du téléphone
const NOMS_COUPONS = { boisson: 'Boisson offerte', dessert: 'Dessert offert' };
document.addEventListener('serveur:recompenses', function(e) {
    const r = e.detail;
    const choisi = roue.coupons[options.coupon];
    roue.coupons = r.coupons.map(function(x) { return { id: x.id, nom: NOMS_COUPONS[x.type], date: new Date(x.date).toLocaleDateString('fr-FR') }; });
    options.coupon = choisi && choisi.id ? roue.coupons.findIndex(function(x) { return x.id === choisi.id; }) : -1;
    if (!r.repas) options.repasOffert = false;
    roue.tours = r.tours;
    joueur.repasOfferts = r.repas;
    joueur.tampons = r.tampons;
    sauverOptions(); sauverRoue(); sauverJoueur(); renderJoueur();
    if (typeof majRoue === 'function') majRoue();
    if (ecranActuel === 'panier' && !panierEl.contains(document.activeElement)) {   // pas pendant la frappe
        const message = (document.getElementById('panierErreur') || {}).textContent || '';
        renderPanier();
        const zone = document.getElementById('panierErreur');
        if (zone) zone.textContent = message;   // redessiner ne doit pas effacer une erreur affichée
    }
});

// Après un paiement réussi : on consomme le coupon / le repas offert / le code utilisés
document.addEventListener('commande:payee', function() {
    const c = calculer();
    c.remises.forEach(function(r) {
        if (r.nom.indexOf('🎟️') === 0 && roue.coupons[options.coupon]) {
            roue.coupons.splice(options.coupon, 1);
            sauverRoue();
            if (typeof majRoue === 'function') majRoue();
        }
        if (r.nom.indexOf('🎁') === 0) {
            joueur.repasOfferts = Math.max(0, joueur.repasOfferts - 1);
            sauverJoueur();
            renderJoueur();
        }
    });
    options.coupon = -1;
    options.repasOffert = false;
    options.code = '';
    options.note = '';
    sauverOptions();
});

// On redessine quand l'écran s'affiche, ou quand le panier change pendant qu'il est visible
// Boutons « Livraison rapide via GRAMO » / « Chercher sur place » de l'accueil : ouvrent le panier avec ce mode
document.addEventListener('click', function(e) {
    const b = e.target.closest('[data-choix-mode]');
    if (!b) return;
    options.mode = b.dataset.choixMode;
    sauverOptions();
    location.hash = '#/panier';
    showToast(MODES[options.mode].icone + ' Mode choisi : ' + MODES[options.mode].nom);
});

document.addEventListener('ecran:affiche', function(e) { if (e.detail === 'panier') { renderPanier(); compterCommandesEnLigne(); } });
document.addEventListener('panier:maj', function() { if (ecranActuel === 'panier') renderPanier(); });
if (ecranActuel === 'panier') renderPanier();
