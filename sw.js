// Service Worker GRAMO — permet l'installation (icône sur l'écran) et l'utilisation hors connexion
const CACHE_NAME = 'gramo-v114';
const ASSETS = [
    './',
    './index.html',
    './images/hero-fond.jpg',
    './images/favicon-32.png',
    './images/icon-180.png',
    './images/logo-symbole.svg',
    './style.css',
    './vitrine.css',
    './js/vitrine.js',
    './flottant.css',
    './jeux.css',
    './js/entree.js',
  './js/hero-feu.js',
  './images/plats/beignets.jpg',
  './images/plats/degue.jpg',
  './images/plats/bissap.jpg',
  './images/plats/gateau-coco.jpg',
  './images/plats/churros.jpg',
  './images/plats/brochettes.jpg',
  './images/plats/mini-burgers.jpg',
  './images/plats/tacos.jpg',
  './images/plats/garba.jpg',
  './images/plats/gnamakoudji.jpg',
  './images/plats/kedjenou.jpg',
  './images/plats/alloco.jpg',
  './images/plats/jus-passion.jpg',
  './images/plats/fraisier.jpg',
  './images/plats/biere-blonde.jpg',
  './images/plats/cola.jpg',
  './images/plats/canette.jpg',
  './images/plats/attieke-royal.jpg',
  './images/plats/bubble-tea.jpg',
  './images/plats/jus-baobab.jpg',
  './images/plats/donut.jpg',
  './images/plats/poisson-braise.jpg',
  './images/plats/poulet-braise.jpg',
  './images/plats/burger.jpg',
  './images/plats/hotdog.jpg',
  './images/plats/pizza.jpg',
  './images/plats/chawarma.jpg',
  './images/plats/riz-gras.jpg',
  './images/plats/ramen-carrefour.jpg',
  './images/plats/pho.jpg',
  './images/plats/chili.jpg',
  './images/plats/soupe-oignon.jpg',
  './images/plats/bao.jpg',
  './images/plats/butter-chicken.jpg',
  './images/plats/lasagnes.jpg',
  './images/plats/smash-burger.jpg',
  './images/plats/poulet-coreen.jpg',
  './images/plats/poke-bowl.jpg',
  './images/plats/tacos-pastor.jpg',
  './images/plats/sushi-box.jpg',
  './images/plats/salade-grecque.jpg',
  './images/plats/pizza-margherita.jpg',
  './images/plats/pad-thai.jpg',
  './images/plats/fish-chips.jpg',
  './images/plats/falafel.jpg',
  './images/plats/paella.jpg',
  './images/plats/cafe-touba.jpg',
  './images/plats/chocolat-chaud.jpg',
  './images/plats/smoothie-mangue.jpg',
  './images/plats/mocktails.jpg',
  './images/plats/glace-coco.jpg',
  './images/plats/salade-fruits.jpg',
  './images/plats/gaufre.jpg',
  './images/plats/mochi.jpg',
  './images/plats/crepes.jpg',
  './images/plats/vin-rouge.jpg',
  './images/plats/cocktails.jpg',
  './images/plats/banana-split.jpg',
  './images/plats/brownie.jpg',
  './images/plats/burrito.jpg',
  './images/plats/cheesecake.jpg',
  './images/plats/choukouya.jpg',
  './images/plats/claclo.jpg',
  './images/plats/cookies.jpg',
  './images/plats/corn-dog.jpg',
  './images/plats/croissants.jpg',
  './images/plats/escargots.jpg',
  './images/plats/frappes.jpg',
  './images/plats/frites.jpg',
  './images/plats/gyros.jpg',
  './images/plats/nachos.jpg',
  './images/plats/quesadilla.jpg',
  './images/plats/smores.jpg',
  './images/plats/tarte-pommes.jpg',
  './images/plats/alloco-nature.jpg',
  './images/plats/alloco-poulet.jpg',
  './images/plats/bissap-citron.jpg',
  './images/plats/bissap-gingembre.jpg',
  './images/plats/bissap-menthe.jpg',
  './images/plats/brochettes-boeuf.jpg',
  './images/plats/brochettes-mixte.jpg',
  './images/plats/brochettes-mouton.jpg',
  './images/plats/brochettes-poulet.jpg',
  './images/plats/bubble-tea-lait.jpg',
  './images/plats/bubble-tea-mangue.jpg',
  './images/plats/burger-chicken.jpg',
  './images/plats/burger-classique.jpg',
  './images/plats/burger-double.jpg',
  './images/plats/chawarma-boeuf.jpg',
  './images/plats/chawarma-mixte.jpg',
  './images/plats/chawarma-poulet.jpg',
  './images/plats/churros-chocolat.jpg',
  './images/plats/cocktail-bissap.jpg',
  './images/plats/cocktail-caipi.jpg',
  './images/plats/cocktail-margarita.jpg',
  './images/plats/cocktail-mojito.jpg',
  './images/plats/cocktail-pina.jpg',
  './images/plats/crepes-sucre.jpg',
  './images/plats/donut-caramel.jpg',
  './images/plats/donut-chocolat.jpg',
  './images/plats/donut-cookies.jpg',
  './images/plats/donut-fraise.jpg',
  './images/plats/donut-nutella.jpg',
  './images/plats/donut-sucre.jpg',
  './images/plats/gaufre-banane.jpg',
  './images/plats/gaufre-cookies.jpg',
  './images/plats/gaufre-fruits.jpg',
  './images/plats/gaufre-nutella.jpg',
  './images/plats/gaufre-sucre.jpg',
  './images/plats/glace-coco-chocolat.jpg',
  './images/plats/glace-coco-coco.jpg',
  './images/plats/glace-coco-fraise.jpg',
  './images/plats/glace-coco-vanille.jpg',
  './images/plats/mocktails-bissap.jpg',
  './images/plats/mocktails-mojito.jpg',
  './images/plats/mocktails-passion.jpg',
  './images/plats/mocktails-pina.jpg',
  './images/plats/pizza-pepperoni.jpg',
  './images/plats/pizza-poivrons.jpg',
  './images/plats/poulet-braise-attieke.jpg',
  './images/plats/poulet-braise-frites.jpg',
  './images/plats/smoothie-mangue-ananas.jpg',
  './images/plats/smoothie-mangue-fraise.jpg',
  './images/plats/vin-verre-blanc.jpg',
  './images/plats/vin-verre-rouge.jpg',
    './js/comptoir.js',
    './js/effets.js',
    './effets.css',
    './noel.css',
    './js/noel.js',
    './js/natif.js',
    './js/config.js',
    './js/serveur.js',
    './js/flottant.js',
    './js/app.js',
    './js/navigation.js',
    './js/joueur.js',
    './js/avatars.js',
    './js/avatar/moteur.js',
    './js/avatar/pieces-corps.js',
    './js/avatar/pieces-visage.js',
    './js/avatar/pieces-cheveux.js',
    './js/avatar/pieces-tenues.js',
    './js/createur.js',
    './js/accueil.js',
    './js/menu-data.js',
    './js/menu.js',
    './js/histoires.js',
    './js/fiche.js',
    './pages.css',
    './js/abonnements.js',
    './js/avis.js',
    './js/emojis.js',
    './js/chat.js',
    './js/truck.js',
    './js/paiement.js',
    './js/fidelite.js',
    './js/roue.js',
    './js/jeux.js',
    './js/classement.js',
    './js/carte.js',
    './js/panier.js',
    './js/profil.js',
    './manifest.json',
    './images/icon-192.png',
    './images/icon-512.png',
    './fonts/fonts.css',
    './fonts/poppins-400-latin.woff2',
    './fonts/poppins-500-latin.woff2',
    './fonts/poppins-600-latin.woff2',
    './fonts/poppins-700-latin.woff2',
    './fonts/poppins-800-latin.woff2',
    './fonts/poppins-900-latin.woff2',
    './fonts/bungee-400-latin.woff2'
];

// Les photos des plats pèsent presque tout le poids de l'appli (~11 Mo). Elles ont leur propre cache,
// gardé d'une version à l'autre : une mise à jour ne les fait plus retélécharger.
// ⚠️ Photo REMPLACÉE sous le même nom ? Monter ce numéro, sinon l'ancienne reste affichée.
const CACHE_PHOTOS = 'gramo-photos-v1';
function estPhoto(url) { return url.indexOf('images/plats/') >= 0; }

// Bibliothèques venues d'autres sites, gardées aussi pour le hors-ligne (Supabase, QR code)
const CDN = ['https://cdn.jsdelivr.net/', 'https://cdnjs.cloudflare.com/'];

// Réseau capricieux : on attend un peu avant de retenter
function attendre(ms) { return new Promise(function(ok) { setTimeout(ok, ms); }); }

self.addEventListener('install', function(event) {
    // Fichier par fichier : si un seul manque, les autres sont quand même gardés
    // (cache.addAll échoue en bloc au moindre fichier manquant).
    // Et 6 à la fois : demander les 200 d'un coup fait refuser une partie des téléchargements.
    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            const file = ASSETS.filter(function(f) { return !estPhoto(f); });   // les photos viennent après, sans bloquer
            function suivant() {
                const f = file.shift();
                if (!f) return Promise.resolve();
                return cache.add(f)
                    .catch(function() { return attendre(1500).then(function() { return cache.add(f); }); })
                    .catch(function() {})
                    .then(suivant);
            }
            return Promise.all([1, 2, 3, 4, 5, 6].map(suivant));
        })
    );
    self.skipWaiting();
});

self.addEventListener('activate', function(event) {
    event.waitUntil(
        caches.keys().then(function(keys) {
            return Promise.all(
                keys.filter(function(key) { return key !== CACHE_NAME && key !== CACHE_PHOTOS; })
                    .map(function(key) { return recupererPhotos(key).then(function() { return caches.delete(key); }); })
            );
        })
    );
    self.clients.claim();
});

// Les photos déjà téléchargées par une ancienne version sont déplacées dans le cache des photos
function recupererPhotos(ancien) {
    return Promise.all([caches.open(ancien), caches.open(CACHE_PHOTOS)]).then(function(c) {
        return c[0].keys().then(function(demandes) {
            return Promise.all(demandes.filter(function(d) { return estPhoto(d.url); }).map(function(d) {
                return c[0].match(d).then(function(r) { return r && c[1].put(d, r); });
            }));
        });
    }).catch(function() {});
}

// Demande de la page (js/app.js), en Wi-Fi seulement : garder TOUTES les photos pour le hors-ligne
self.addEventListener('message', function(event) {
    if (event.data !== 'garder-photos') return;
    event.waitUntil(caches.open(CACHE_PHOTOS).then(function(cache) {
        const file = ASSETS.filter(estPhoto);
        function suivant() {
            const f = file.shift();
            if (!f) return Promise.resolve();
            return cache.match(f).then(function(deja) { return deja || cache.add(f); }).catch(function() {}).then(suivant);
        }
        return Promise.all([1, 2, 3].map(suivant));
    }));
});

// Copie de secours : d'abord la version exacte (style.css?v=12), sinon le même fichier sans « ?v= »,
// et pour une page (navigation) : l'appli elle-même (index.html)
function secours(request) {
    return caches.match(request).then(function(r) {
        return r || caches.match(request, { ignoreSearch: true });
    }).then(function(r) {
        if (r) return r;
        if (request.mode === 'navigate') return caches.match('./index.html', { ignoreSearch: true });
        // Pas de copie gardée : un 2e essai avant d'abandonner (sinon un script manquant casserait l'appli)
        return attendre(400).then(function() { return fetch(request.url); }).catch(function() {
            return new Response('', { status: 504, statusText: 'Hors connexion' });
        });
    });
}

self.addEventListener('fetch', function(event) {
    const req = event.request;
    if (req.method !== 'GET') return;   // cache.put() refuse les POST (commandes, connexion…)

    // Bibliothèques des CDN : la copie gardée d'abord (elles ne changent pas), mise à jour en fond
    if (CDN.some(function(c) { return req.url.startsWith(c); })) {
        event.respondWith(caches.open(CACHE_NAME).then(function(cache) {
            return cache.match(req).then(function(garde) {
                const frais = fetch(req).then(function(r) { if (r.ok || r.type === 'opaque') cache.put(req, r.clone()); return r; })
                                        .catch(function() { return garde; });
                return garde || frais;
            });
        }));
        return;
    }
    // Les autres sites (Supabase, Google Maps…) : on ne s'en mêle pas
    if (!req.url.startsWith(self.location.origin)) return;

    // Photos des plats : la copie gardée d'abord (affichage immédiat, zéro donnée mobile), sinon le réseau
    if (estPhoto(req.url)) {
        event.respondWith(caches.open(CACHE_PHOTOS).then(function(cache) {
            return cache.match(req, { ignoreSearch: true }).then(function(garde) {
                return garde || fetch(req).then(function(r) { if (r.ok) cache.put(req, r.clone()); return r; });
            });
        }).catch(function() { return secours(req); }));
        return;
    }

    // Notre site : réseau en priorité (toujours la dernière version), le cache sert de secours hors-ligne
    event.respondWith(
        fetch(req).then(function(response) {
            if (response.ok) {
                const copy = response.clone();
                caches.open(CACHE_NAME).then(function(cache) { cache.put(req, copy); });
            }
            return response;
        }).catch(function() { return secours(req); })
    );
});
