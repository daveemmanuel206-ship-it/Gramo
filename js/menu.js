// MENU façon Uber Eats : rubriques, recherche, saison, panier avec quantités
// Les données viennent de menu-data.js (MENU, SAISONS, RUBRIQUES…)

const sectionsEl  = document.getElementById('menuSections');
const tabsEl      = document.getElementById('menuTabs');
const searchEl    = document.getElementById('menuSearch');
const saisonEl    = document.getElementById('saisonSelect');
const cartCount   = document.getElementById('cartCount');
const cartTotal   = document.getElementById('cartTotal');
const cartKermones = document.getElementById('cartKermones');
const orderBtn    = document.getElementById('orderBtn');

const CLE_SAISON = 'gramo-saison';

// Panier : { idDuPlat: quantité }
// Panier : { idDuPlat: quantité } — sauvegardé, pour le retrouver après avoir fermé l'app
const CLE_PANIER = 'gramo-panier';
let panier = {};
try { panier = JSON.parse(localStorage.getItem(CLE_PANIER)) || {}; } catch (e) { panier = {}; }

// ---------- Outils ----------
function formatPrix(montant) {
    return montant.toLocaleString('fr-FR') + ' F';
}

// Prix après promo, arrondi à 50 F
function prixFinal(plat) {
    if (!plat.promo) return plat.prix;
    return Math.round(plat.prix * (1 - plat.promo / 100) / 50) * 50;
}

// Tous les plats dans une seule liste, chacun avec sa catégorie
const TOUS = [];
Object.keys(MENU).forEach(function(cat) {
    MENU[cat].forEach(function(plat) {
        plat.cat = cat;
        TOUS.push(plat);
    });
});
// Variantes (goûts, garnitures, cocktails…) : chacune devient un article à part entière,
// avec son prix, pour le panier et pour la base. Elles n'ont pas de case dans le menu :
// on les choisit dans la fiche du plat (js/fiche.js).
Object.keys(MENU).forEach(function(cat) {
    MENU[cat].forEach(function(plat) {
        (plat.variantes || []).forEach(function(v) {
            v.cat = cat;
            v.parent = plat.id;
            v.nomCourt = v.nom;
            v.nom = plat.nom + ' · ' + v.nom;   // ex : « Donut glacé · Nutella »
            if (!v.image) v.image = plat.image;
            if (!v.photo && plat.photo) v.photo = plat.photo;
            if (v.promo === undefined && plat.promo) v.promo = plat.promo;   // la promo du plat vaut pour ses variantes
            TOUS.push(v);
        });
    });
});

// ---------- Lancements par saison (LANCEMENTS dans menu-data.js) ----------
// Pour tester : localStorage.setItem('gramo-date-test', '2027-03-02') fait croire à l'app qu'on est à cette date
function maintenant() {
    const test = localStorage.getItem('gramo-date-test');
    return test ? new Date(test) : new Date();
}
function lancementDe(plat) {
    const p = plat && plat.parent ? trouverPlat(plat.parent) : plat;
    return p && p.lancement ? LANCEMENTS[p.lancement] : null;
}
function dateLancement(l) { return new Date(l.date + 'T00:00:00'); }
function estVerrouille(plat) {
    const l = lancementDe(plat);
    return !!l && maintenant() < dateLancement(l);
}
// « 16 j 4 h », « 3 h 12 min », « 8 min »
function tempsAvantLancement(plat) {
    let ms = dateLancement(lancementDe(plat)) - maintenant();
    const j = Math.floor(ms / 86400000); ms -= j * 86400000;
    const h = Math.floor(ms / 3600000);  ms -= h * 3600000;
    const m = Math.max(1, Math.ceil(ms / 60000));
    if (j > 0) return j + ' j ' + h + ' h';
    if (h > 0) return h + ' h ' + m + ' min';
    return m + ' min';
}
function dateLisible(plat) {
    return dateLancement(lancementDe(plat)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

// Quantité d'un plat dans le panier ; pour un plat à variantes, la somme de ses variantes
function quantiteDe(plat) {
    if (!plat.variantes) return panier[plat.id] || 0;
    return plat.variantes.reduce(function(t, v) { return t + (panier[v.id] || 0); }, 0);
}
// Prix affiché : pour un plat à variantes, le moins cher (« Dès … »)
function prixMini(plat) {
    if (!plat.variantes) return prixFinal(plat);
    return Math.min.apply(null, plat.variantes.map(prixFinal));
}

function trouverPlat(id) {
    return TOUS.find(function(p) { return p.id === id; });
}

// ---------- Éditions limitées (« drop ») : servies seulement à certaines heures ----------
function enMinutes(hhmm) { const p = hhmm.split(':'); return +p[0] * 60 + +p[1]; }
function dropOuvert(plat) {
    if (!plat || !plat.drop) return true;
    const d = new Date(), maintenant = d.getHours() * 60 + d.getMinutes();
    return maintenant >= enMinutes(plat.drop.debut) && maintenant < enMinutes(plat.drop.fin);
}
// Texte du compte à rebours : « dans 2 h 15 », ou « encore 40 min » pendant le service
function texteDrop(plat) {
    const d = new Date(), maintenant = d.getHours() * 60 + d.getMinutes();
    const debut = enMinutes(plat.drop.debut), fin = enMinutes(plat.drop.fin);
    const duree = function(m) { return m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : m + ' min'; };
    if (dropOuvert(plat)) return '🔥 Servi maintenant · encore ' + duree(fin - maintenant);
    const attente = maintenant < debut ? debut - maintenant : 24 * 60 - maintenant + debut;
    return '⏰ Ouverture à ' + plat.drop.debut.replace(':', 'h') + ' · dans ' + duree(attente);
}
// Chaque minute : on met à jour le compte à rebours (et l'ouverture à 19h30) des plats en édition limitée
setInterval(function() {
    TOUS.filter(function(p) { return p.drop; }).forEach(function(p) {
        document.querySelectorAll('.plat[data-id="' + p.id + '"]').forEach(function(el) { el.outerHTML = htmlPlat(p); });
    });
}, 60000);

// Retourne la liste des plats d'une rubrique
function platsDeRubrique(id) {
    if (id === 'promotions') return TOUS.filter(function(p) { return p.nom && p.promo && !p.parent && !estVerrouille(p); });
    // Saisons à venir : les plats verrouillés, du plus proche au plus lointain
    if (id === 'bientot') return TOUS.filter(function(p) { return p.nom && !p.parent && estVerrouille(p); })
        .sort(function(a, b) { return dateLancement(lancementDe(a)) - dateLancement(lancementDe(b)); });
    if (id === 'saison') return SAISONS[SAISON_ACTUELLE].ids.map(trouverPlat).filter(Boolean);
    if (id === 'favoris') return typeof AVIS === 'undefined' ? [] : AVIS.favoris().map(trouverPlat).filter(function(p) { return p && p.nom; });
    return MENU[id];
}

// ---------- Construction du HTML ----------
// Petites icônes au même trait que le reste de l'app
const ICONE_COEUR = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>';
const ICONE_POUCE = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 10v11H3V10h4zm2 11h8.3c.9 0 1.7-.6 1.9-1.5l1.7-7A2 2 0 0 0 19 10h-5.4l.9-4.3a1.7 1.7 0 0 0-3.2-1L9 10v11z"/></svg>';
function htmlImage(plat) {
    // Menus combo : plusieurs images assemblées (2 ou 3), pour ne pas répéter l'image d'un seul plat
    if (Array.isArray(plat.image)) return '<span class="plat-trio n' + plat.image.length + '">' +
        plat.image.map(function(src, i) { return '<img src="' + src + '" alt="" loading="lazy" style="--i:' + i + '">'; }).join('') + '</span>';
    // Vraie photo (champ « photo ») : on la préfère au sticker, recadrée en carré arrondi
    if (plat.photo) return '<img class="plat-photo" src="' + plat.photo + '" alt="" loading="lazy">';
    if (plat.image) return '<img src="' + plat.image + '" alt="" loading="lazy">';
    return '<span class="plat-emoji">' + (EMOJI_CATEGORIE[plat.cat] || '🍽️') + '</span>';
}

function htmlPlat(plat) {
    // Case vide réservée : pas de nom, pas de bouton
    if (!plat.nom) {
        return '<div class="plat plat-vide"><div class="plat-img"><span class="plat-emoji">＋</span></div>' +
               '<div class="plat-info"><h3>Bientôt</h3><p class="plat-desc">Nouveau plat à venir</p></div></div>';
    }

    const qte = quantiteDe(plat);
    let prix = '<span class="plat-prix">' + (plat.variantes ? 'Dès ' : '') + formatPrix(prixMini(plat)) + '</span>';
    if (plat.promo) prix += ' <s>' + formatPrix(plat.prix) + '</s>';

    const ferme = plat.drop && !dropOuvert(plat);
    const verrou = estVerrouille(plat);
    if (verrou) {
        const l = lancementDe(plat);
        return '<div class="plat plat-verrou" data-id="' + plat.id + '" data-nom="' + plat.nom.toLowerCase() + '">' +
            '<div class="plat-info">' +
                '<span class="plat-badge verrou">' + l.emoji + ' ' + l.titre + '</span>' +
                '<h3>' + plat.nom + '</h3>' +
                '<p class="plat-desc">' + (plat.desc || '') + '</p>' +
                '<p class="plat-minuteur">🔒 Débloqué dans <b>' + tempsAvantLancement(plat) + '</b></p>' +
            '</div>' +
            '<div class="plat-img">' + htmlImage(plat) + '<span class="plat-cadenas" aria-hidden="true">🔒</span></div>' +
            '<div class="plat-qte"><button type="button" class="plus attente" aria-label="Verrouillé jusqu’au ' + dateLisible(plat) + '" disabled>🔒</button></div>' +
        '</div>';
    }
    return '<div class="plat' + (qte ? ' dans-panier' : '') + (plat.drop ? ' plat-drop' : '') + (ferme ? ' plat-ferme' : '') + '" data-id="' + plat.id + '" data-nom="' + (plat.nom + ' ' + (plat.variantes || []).map(function(v) { return v.nomCourt || v.nom; }).join(' ')).toLowerCase() + '">' +
        '<div class="plat-info">' +
            (plat.badge ? '<span class="plat-badge' + (plat.drop ? ' drop' : '') + '">' + plat.badge + '</span>' : '') +
            (plat.drop ? '<span class="plat-drop-info">' + texteDrop(plat) + '<small>📍 ' + plat.drop.lieu + '</small></span>' : '') +
            (plat.promo ? '<span class="plat-badge promo">-' + plat.promo + ' %</span>' : '') +
            '<h3>' + plat.nom + '</h3>' +
            '<p class="plat-desc">' + (plat.desc || '') + '</p>' +
            '<p>' + prix + (plat.kermones ? ' · <span class="plat-kermones">+' + plat.kermones + ' K</span>' : '') +
                (typeof AVIS !== 'undefined' && AVIS.nbAime(plat.id) ? ' · <span class="plat-aime" title="Clients qui aiment ce plat">' + ICONE_POUCE + AVIS.format(AVIS.nbAime(plat.id)) + '</span>' : '') + '</p>' +
        '</div>' +
        '<div class="plat-img">' + htmlImage(plat) +
            (typeof AVIS !== 'undefined' ? '<button type="button" class="plat-fav' + (AVIS.estFavori(plat.id) ? ' actif' : '') + '" aria-pressed="' + AVIS.estFavori(plat.id) + '" aria-label="' + (AVIS.estFavori(plat.id) ? 'Retirer des favoris' : 'Ajouter aux favoris') + '">' + ICONE_COEUR + '</button>' : '') +
        '</div>' +
        '<div class="plat-qte">' +
            (qte ? (plat.variantes ? '' : '<button type="button" class="moins" aria-label="Retirer">−</button>') + '<span>' + qte + '</span>' : '') +
            (ferme ? '<button type="button" class="plus attente" aria-label="Pas encore servi" disabled>⏰</button>'
                   : '<button type="button" class="plus" aria-label="Ajouter">+</button>') +
        '</div>' +
    '</div>';
}

function titreRubrique(r) {
    if (r.id !== 'saison') return r.titre;
    const s = SAISONS[SAISON_ACTUELLE];
    return s.titre;   // sans emoji à côté du nom
}

function afficherMenu() {
    sectionsEl.innerHTML = RUBRIQUES.map(function(r) {
        const plats = platsDeRubrique(r.id);
        // Promotions, combos et saison = carrousel horizontal ; le reste = liste
        const carrousel = ['favoris', 'promotions', 'combos', 'saison', 'bientot'].includes(r.id);
        const note = r.id === 'bientot' && plats.length
            ? '<p class="menu-note minuteur-saison">' + texteProchaineSaison() + '</p>'
            : r.id === 'alcool'
            ? '<p class="menu-note">🔞 Réservé aux plus de 18 ans. L\'abus d\'alcool est dangereux pour la santé. Pas de Kermones sur l\'alcool.</p>'
            : '';
        return '<section class="rubrique" id="rub-' + r.id + '">' +
            '<h3 class="rubrique-titre">' + titreRubrique(r) + '</h3>' + note +
            '<div class="' + (carrousel ? 'carrousel' : 'liste-plats') + '">' + plats.map(htmlPlat).join('') + '</div>' +
        '</section>';
    }).join('');

    tabsEl.innerHTML = RUBRIQUES.map(function(r) {
        // La photo du premier plat de la rubrique : on reconnaît l'onglet d'un coup d'œil
        const modele = platsDeRubrique(r.id).find(function(p) { return p.photo && !estVerrouille(p); });
        return '<a href="#rub-' + r.id + '" data-rub="' + r.id + '">' + (modele ? '<img src="' + modele.photo + '" alt="">' : '') + titreRubrique(r) + '</a>';
    }).join('');

    filtrer();
    observerRubriques();
    majOngletFavoris();
}

// Bandeau de « Saisons à venir » : la prochaine saison et son compte à rebours
function texteProchaineSaison() {
    const prochain = platsDeRubrique('bientot')[0];
    if (!prochain) return '';
    const l = lancementDe(prochain);
    return l.emoji + ' <b>' + l.titre + '</b> débloquée le ' + dateLisible(prochain) + ' · dans <b>' + tempsAvantLancement(prochain) + '</b>. Les nouveaux plats arrivent saison après saison !';
}

// Chaque minute : les comptes à rebours avancent ; quand une saison arrive, ses plats se débloquent
let dejaVerrouilles = TOUS.filter(estVerrouille).length;
setInterval(function() {
    const n = TOUS.filter(estVerrouille).length;
    if (n !== dejaVerrouilles) {   // une saison vient de s'ouvrir : on redessine tout le menu
        dejaVerrouilles = n;
        afficherMenu();
        if (typeof showToast === 'function') showToast('🔓 Nouvelle saison : de nouveaux plats sont débloqués !');
        return;
    }
    document.querySelectorAll('.plat-verrou .plat-minuteur b').forEach(function(b) {
        const p = trouverPlat(b.closest('.plat').dataset.id);
        if (p) b.textContent = tempsAvantLancement(p);
    });
    const bandeau = document.querySelector('.minuteur-saison');
    if (bandeau) bandeau.innerHTML = texteProchaineSaison();
}, 30000);

// « Mes favoris » : l'onglet n'apparaît que s'il y a des favoris
function majOngletFavoris() {
    const onglet = tabsEl.querySelector('[data-rub="favoris"]');
    if (onglet) onglet.hidden = platsDeRubrique('favoris').length === 0;
}

// Un favori ou un J'aime a changé : on redessine les cartes concernées et la rubrique « Mes favoris »
document.addEventListener('avis:maj', function(e) {
    const ids = e.detail ? [e.detail] : TOUS.map(function(p) { return p.id; });
    ids.forEach(function(id) {
        const p = trouverPlat(id);
        if (!p || !p.nom) return;
        document.querySelectorAll('.plat[data-id="' + id + '"]').forEach(function(el) { el.outerHTML = htmlPlat(p); });
    });
    const rub = document.querySelector('#rub-favoris .liste-plats, #rub-favoris .carrousel');
    if (rub) rub.innerHTML = platsDeRubrique('favoris').map(htmlPlat).join('');
    filtrer();
    majOngletFavoris();
});

// ---------- Panier ----------
function getCart() {
    let count = 0, total = 0, kermones = 0;
    const plats = [];
    Object.keys(panier).forEach(function(id) {
        const plat = trouverPlat(id);
        const q = panier[id];
        count += q;
        total += prixFinal(plat) * q;
        kermones += plat.kermones * q;
        for (let i = 0; i < q; i++) plats.push(plat.nom);
    });
    return { count: count, total: total, kermones: kermones, plats: plats };
}

function updateCart() {
    const cart = getCart();
    cartCount.textContent = cart.count;
    cartTotal.textContent = formatPrix(cart.total);
    cartKermones.textContent = cart.kermones;
    orderBtn.disabled = cart.count === 0;
    try { localStorage.setItem(CLE_PANIER, JSON.stringify(panier)); } catch (e) { /* pas de sauvegarde */ }
    majCompteurPanier(cart.count);                                   // navigation.js
    document.dispatchEvent(new CustomEvent('panier:maj'));          // l'écran Panier se redessine
}

// Fixe directement une quantité (utilisé par l'écran Panier et « Recommander »)
function fixerQuantite(id, quantite) {
    if (!trouverPlat(id)) return;
    changerQuantite(id, quantite - (panier[id] || 0));
}

function changerQuantite(id, delta) {
    // Pas de compte : on ne remplit pas le panier, on propose de créer un compte (createur.js)
    const platVise = trouverPlat(id);
    if (delta > 0 && platVise && estVerrouille(platVise)) {
        showToast('🔒 ' + platVise.nom + ' arrive le ' + dateLisible(platVise) + ' : encore ' + tempsAvantLancement(platVise) + ' !');
        return;
    }
    if (delta > 0 && platVise && !dropOuvert(platVise)) {
        showToast('🍥 ' + platVise.nom + ' : servi chaque soir de ' + platVise.drop.debut.replace(':', 'h') + ' à ' + platVise.drop.fin.replace(':', 'h') + ', ' + platVise.drop.lieu);
        return;
    }
    if (delta > 0 && typeof exigerCompte === 'function' && !exigerCompte('Crée ton compte pour commander : c’est rapide, et tu gagnes des Kermones à chaque repas 🍔')) return;
    panier[id] = (panier[id] || 0) + delta;
    if (panier[id] <= 0) delete panier[id];

    // Un même plat peut apparaître dans plusieurs rubriques (ex : Plats + Promotions)
    // → on met à jour toutes ses cases
    // Une variante : c'est la case de son plat qu'on redessine
    const plat = trouverPlat(id);
    const affiche = plat.parent ? trouverPlat(plat.parent) : plat;
    document.querySelectorAll('.plat[data-id="' + affiche.id + '"]').forEach(function(el) {
        el.outerHTML = htmlPlat(affiche);
    });
    updateCart();
}

// Délégation d'événements : UN seul écouteur sur le conteneur,
// au lieu d'un par bouton (les boutons sont recréés à chaque changement).
sectionsEl.addEventListener('click', function(e) {
    const carte = e.target.closest('.plat[data-id]');
    if (!carte) return;
    const id = carte.dataset.id;
    if (e.target.closest('.plat-fav')) { AVIS.basculerFavori(id); return; }   // cœur = favori, sans ouvrir la fiche
    // Plat à variantes : on ouvre toujours la fiche, pour choisir le goût
    const p = trouverPlat(id);
    if (p && p.variantes && typeof ouvrirFiche === 'function') { ouvrirFiche(id, true); return; }
    if (e.target.closest('.moins')) changerQuantite(id, -1);
    else if (e.target.closest('.plus')) changerQuantite(id, +1);         // « + » = ajouter directement
    else if (typeof ouvrirFiche === 'function') ouvrirFiche(id);        // le reste de la carte = sa fiche (js/fiche.js)
    else changerQuantite(id, +1);
});

// "Voir le panier" ouvre l'écran Panier (js/panier.js), d'où l'on paie.
// La commande n'est validée QUE quand le paiement a réussi : voir commandePayee().
orderBtn.addEventListener('click', function() {
    if (getCart().count > 0) allerA('panier');
});

// Détail du panier pour le récapitulatif : [{ nom, quantite, prix }]
function detailPanier() {
    return Object.keys(panier).map(function(id) {
        const plat = trouverPlat(id);
        return { nom: plat.nom, quantite: panier[id], prix: prixFinal(plat) * panier[id] };
    });
}

// Une référence par panier : si l'envoi échoue et qu'on réessaie, la base reconnaît la même référence
// et ne crée pas la commande deux fois. Elle change si le panier change, ou après 30 minutes.
const CLE_REFERENCE = 'gramo-reference';
function referencePour(cart) {
    const cle = JSON.stringify([cart.articles, cart.total, cart.mode, cart.camion, cart.adresse, cart.note, cart.code, cart.coupon, cart.repas]);
    let r = null;
    try { r = JSON.parse(localStorage.getItem(CLE_REFERENCE)); } catch (e) {}
    if (!r || r.cle !== cle || Date.now() - r.date > 30 * 60000) {
        r = { cle: cle, date: Date.now(), reference: 'GR-' + Math.random().toString(36).slice(2, 8).toUpperCase() };
        try { localStorage.setItem(CLE_REFERENCE, JSON.stringify(r)); } catch (e) {}
    }
    return r.reference;
}

// Appelée après un paiement réussi. On attend d'abord la réponse de la base :
// le panier n'est vidé et les Kermones ajoutées QUE si la cuisine a bien reçu la commande.
async function commandePayee(cart) {
    const s = await SERVEUR.passerCommande(cart);   // lance une erreur si la commande n'est pas partie
    if (s) { cart.numero = s.numero; cart.total = s.total; cart.kermones = s.kermones; }   // la base a raison
    try { localStorage.removeItem(CLE_REFERENCE); } catch (e) {}
    const resultat = ajouterCommande({
        plats: cart.plats, total: cart.total, kermones: cart.kermones,
        reference: cart.reference, mode: cart.mode, moyen: cart.moyen, ids: Object.assign({}, panier), numero: cart.numero,
    });
    document.dispatchEvent(new CustomEvent('commande:payee', { detail: cart }));   // coupons utilisés, etc.
    panier = {};
    afficherMenu();
    updateCart();
    return resultat;
}

// ---------- Recherche ----------
function filtrer() {
    const texte = searchEl.value.trim().toLowerCase();
    let total = 0;
    document.querySelectorAll('.rubrique').forEach(function(rub) {
        let visibles = 0;
        rub.querySelectorAll('.plat').forEach(function(el) {
            const ok = !texte || (el.dataset.nom && el.dataset.nom.includes(texte));
            el.hidden = !ok;
            if (ok) visibles++;
        });
        rub.hidden = visibles === 0;
        total += visibles;
    });

    // Message quand la recherche ne trouve rien
    let vide = document.getElementById('menuVide');
    if (!vide) {
        vide = document.createElement('p');
        vide.id = 'menuVide';
        vide.className = 'menu-vide';
        sectionsEl.after(vide);
    }
    vide.textContent = 'Aucun résultat pour « ' + searchEl.value.trim() + ' ».';
    vide.hidden = total > 0;
}
searchEl.addEventListener('input', filtrer);

// ---------- Choix de la saison ----------
try {
    const sauvee = localStorage.getItem(CLE_SAISON);
    if (sauvee && SAISONS[sauvee]) SAISON_ACTUELLE = sauvee;
} catch (e) { /* stockage indisponible */ }

saisonEl.innerHTML = Object.keys(SAISONS).map(function(cle) {
    return '<option value="' + cle + '"' + (cle === SAISON_ACTUELLE ? ' selected' : '') + '>' +
        SAISONS[cle].titre.replace('Best of ', '') + '</option>';
}).join('');

saisonEl.addEventListener('change', function() {
    SAISON_ACTUELLE = saisonEl.value;
    try { localStorage.setItem(CLE_SAISON, SAISON_ACTUELLE); } catch (e) {}
    afficherMenu();
});

// ---------- Onglet actif pendant le défilement ----------
// IntersectionObserver prévient quand une rubrique entre dans la zone visible.
let observateur = null;
function observerRubriques() {
    if (observateur) observateur.disconnect();
    observateur = new IntersectionObserver(function(entrees) {
        entrees.forEach(function(entree) {
            if (!entree.isIntersecting) return;
            const id = entree.target.id.replace('rub-', '');
            tabsEl.querySelectorAll('a').forEach(function(a) {
                a.classList.toggle('active', a.dataset.rub === id);
            });
        });
    }, { rootMargin: '-40% 0px -55% 0px' });   // zone = une bande au milieu de l'écran
    document.querySelectorAll('.rubrique').forEach(function(r) { observateur.observe(r); });
}

// Hauteur de l'en-tête collant → les onglets se collent juste en dessous
function majHauteurHeader() {
    const header = document.querySelector('header');
    if (header) document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
}
window.addEventListener('resize', majHauteurHeader);
majHauteurHeader();

afficherMenu();
updateCart();
