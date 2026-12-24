// Service Worker GRAMO — permet l'installation (icône sur l'écran) et un accès hors-ligne basique
const CACHE_NAME = 'gramo-v100';
const ASSETS = [
    './',
    './index.html',
    './style.css',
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

self.addEventListener('install', function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(ASSETS).catch(function() {
                // Si un fichier manque (ex: images/*.gif pas listées), on n'empêche pas l'installation
            });
        })
    );
    self.skipWaiting();
});

self.addEventListener('activate', function(event) {
    event.waitUntil(
        caches.keys().then(function(keys) {
            return Promise.all(
                keys.filter(function(key) { return key !== CACHE_NAME; })
                    .map(function(key) { return caches.delete(key); })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', function(event) {
    // On ne met en cache que les lectures (GET) de notre propre site :
    // cache.put() refuse les POST, et les autres sites (Google Maps…) gèrent leur cache.
    if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) return;

    // Réseau en priorité (toujours la dernière version du site),
    // le cache ne sert que de secours si hors-ligne.
    event.respondWith(
        fetch(event.request).then(function(response) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(function(cache) {
                cache.put(event.request, copy);
            });
            return response;
        }).catch(function() {
            return caches.match(event.request);
        })
    );
});
