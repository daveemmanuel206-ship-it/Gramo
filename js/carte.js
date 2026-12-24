// COMMANDER : vraie carte Google Maps + food trucks GRAMO
// La carte est un <iframe> Google Maps : on change son adresse (src)
// pour la centrer sur un food truck ou sur ta position réelle.

const trucksData = [
    { id: 'cocody',      name: 'GRAMO Truck — Cocody',      lat: 5.3599, lng: -3.9811, icon: 'images/plats/hotdog.jpg',          distanceKm: 1.2, eta: 8 },
    { id: 'plateau',     name: 'GRAMO Truck — Plateau',     lat: 5.3197, lng: -4.0205, icon: 'images/plats/alloco.jpg',    distanceKm: 3.4, eta: 14 },
    { id: 'treichville', name: 'GRAMO Truck — Treichville', lat: 5.2934, lng: -4.0128, icon: 'images/plats/donut.jpg',           distanceKm: 4.1, eta: 17 },
    { id: 'yopougon',    name: 'GRAMO Truck — Yopougon',    lat: 5.3450, lng: -4.0858, icon: 'images/plats/brochettes.jpg', distanceKm: 6.8, eta: 22 },
];

const mapFrame  = document.getElementById('gramoMap');
const locateBtn = document.getElementById('locateBtn');
const legendEl  = document.getElementById('trucksLegend');

// Construit l'adresse d'une carte Google Maps intégrable
// q = ce qu'on cherche (ici des coordonnées "lat,lng"), z = niveau de zoom
function urlCarte(lat, lng, zoom) {
    return 'https://maps.google.com/maps?q=' + lat + ',' + lng + '&z=' + zoom + '&output=embed';
}

function centrerCarte(lat, lng, zoom) {
    if (mapFrame) mapFrame.src = urlCarte(lat, lng, zoom);
    ouvrirCarte();
}

// ---- La carte en plein écran, seulement quand on touche l'icône de localisation ----
// (elle n'est pas chargée avant : l'accueil reste léger et rapide)
const carteFenetre = document.createElement('div');
carteFenetre.className = 'carte-fenetre';
carteFenetre.hidden = true;
carteFenetre.setAttribute('role', 'dialog');
carteFenetre.setAttribute('aria-modal', 'true');
carteFenetre.setAttribute('aria-label', 'Carte des food trucks GRAMO');
carteFenetre.innerHTML = '<div class="carte-entete"><b>Nos food trucks à Abidjan</b>' +
    '<button type="button" class="carte-fermer" aria-label="Fermer la carte"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
document.body.appendChild(carteFenetre);
const mapWrap = document.getElementById('mapWrap');
if (mapWrap) carteFenetre.appendChild(mapWrap);

function ouvrirCarte() {
    if (!carteFenetre.hidden) return;
    carteFenetre.hidden = false;
    document.body.classList.add('carte-ouverte');
    history.pushState({ carte: true }, '', location.href);   // le bouton retour du téléphone ferme la carte
}
function fermerCarte(depuisRetour) {
    if (carteFenetre.hidden) return;
    carteFenetre.hidden = true;
    document.body.classList.remove('carte-ouverte');
    if (!depuisRetour && history.state && history.state.carte) history.back();
}
document.addEventListener('click', function(e) {
    if (e.target.closest('[data-ouvrir-carte]')) ouvrirCarte();
});
carteFenetre.querySelector('.carte-fermer').addEventListener('click', function() { fermerCarte(); });
window.addEventListener('popstate', function() { fermerCarte(true); });
window.addEventListener('hashchange', function() { fermerCarte(true); });
document.addEventListener('keydown', function(e) { if (e.key === 'Escape') fermerCarte(); });

// ---- Ta position réelle ----
// Le téléphone ou le navigateur demande l'autorisation avant de donner la position.
if (locateBtn) {
    locateBtn.addEventListener('click', function() {
        locateBtn.textContent = '📍 Recherche…';
        // obtenirPosition() vient de natif.js : GPS du téléphone dans l'app, API web dans le navigateur
        obtenirPosition()
            .then(function(pos) {
                centrerCarte(pos.lat, pos.lng, 15);
                locateBtn.textContent = '📍 Ma position';
                legendEl.querySelectorAll('.truck-card').forEach(function(c) { c.classList.remove('active'); });
            })
            .catch(function() {
                locateBtn.textContent = '📍 Me localiser';
                showToast('Position refusée ou indisponible.');
            });
    });
}

// ---- Liste des food trucks sous la carte ----
if (legendEl) {
    legendEl.innerHTML = trucksData.map(function(truck) {
        return '<div class="truck-card" data-truck="' + truck.id + '">' +
            '<img src="' + truck.icon + '" alt="">' +
            '<div><h4>' + truck.name + '</h4>' +
            '<p class="truck-meta">' + truck.distanceKm + ' km · <b>' + truck.eta + ' min</b></p>' +
            '<button type="button" class="truck-order">Commander ici</button></div>' +
            '</div>';
    }).join('');

    legendEl.querySelectorAll('.truck-card').forEach(function(card) {
        const truck = trucksData.find(function(t) { return t.id === card.dataset.truck; });

        // Clic sur la carte du truck : la vraie carte se centre dessus
        card.addEventListener('click', function() {
            centrerCarte(truck.lat, truck.lng, 16);
            legendEl.querySelectorAll('.truck-card').forEach(function(c) { c.classList.remove('active'); });
            card.classList.add('active');
        });

        // "Commander ici" : on va au menu
        card.querySelector('.truck-order').addEventListener('click', function(e) {
            e.stopPropagation();   // évite de déclencher aussi le clic de la carte
            showToast('🛵 Tu commandes chez ' + truck.name);
            allerA('menu');
        });
    });
}
