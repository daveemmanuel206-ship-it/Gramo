// Service Worker GRAMO — permet l'installation (icône sur l'écran) et un accès hors-ligne basique
const CACHE_NAME = 'gramo-v86';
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
