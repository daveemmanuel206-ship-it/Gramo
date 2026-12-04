// COMMANDER : vraie carte Google Maps + food trucks GRAMO
// La carte est un <iframe> Google Maps : on change son adresse (src)
// pour la centrer sur un food truck ou sur ta position réelle.

const trucksData = [
    { id: 'cocody',      name: 'GRAMO Truck — Cocody',      lat: 5.3599, lng: -3.9811, icon: 'images/sticker-poisson.png',   distanceKm: 1.2, eta: 8 },
    { id: 'plateau',     name: 'GRAMO Truck — Plateau',     lat: 5.3197, lng: -4.0205, icon: 'images/sticker-frites.png',    distanceKm: 3.4, eta: 14 },
    { id: 'treichville', name: 'GRAMO Truck — Treichville', lat: 5.2934, lng: -4.0128, icon: 'images/sticker-beignets.png',  distanceKm: 4.1, eta: 17 },
    { id: 'yopougon',    name: 'GRAMO Truck — Yopougon',    lat: 5.3450, lng: -4.0858, icon: 'images/sticker-poisson2.png',  distanceKm: 6.8, eta: 22 },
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
}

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
