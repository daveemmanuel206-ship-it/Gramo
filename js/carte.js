// ══════════════════════════════════════════════════════════════
// NOS FOOD TRUCKS : la vraie carte Google Maps + la liste des trucks.
// • Toucher un truck centre la carte dessus ; « Commander ici » l'enregistre pour la commande.
// • « Me localiser » calcule la VRAIE distance (à vol d'oiseau) et trouve le plus proche.
// • La carte n'est chargée qu'à l'ouverture : l'accueil reste léger.
// Le style est dans vitrine.css (partie « CARTE DES FOOD TRUCKS »).
// ══════════════════════════════════════════════════════════════
const trucksData = [
    { id: 'cocody',      name: 'GRAMO Truck — Cocody',      court: 'Cocody',      lat: 5.3599, lng: -3.9811, icon: 'images/plats/hotdog.jpg' },
    { id: 'plateau',     name: 'GRAMO Truck — Plateau',     court: 'Plateau',     lat: 5.3197, lng: -4.0205, icon: 'images/plats/alloco.jpg' },
    { id: 'treichville', name: 'GRAMO Truck — Treichville', court: 'Treichville', lat: 5.2934, lng: -4.0128, icon: 'images/plats/donut.jpg' },
    { id: 'yopougon',    name: 'GRAMO Truck — Yopougon',    court: 'Yopougon',    lat: 5.3450, lng: -4.0858, icon: 'images/plats/brochettes.jpg' },
];

let maPosition = null;   // gardée seulement le temps de la visite, jamais envoyée ni enregistrée

// Distance à vol d'oiseau entre deux points de la Terre, en km (formule de haversine)
function distanceEntre(a, b) {
    const rad = Math.PI / 180;
    const h = Math.pow(Math.sin((b.lat - a.lat) * rad / 2), 2) +
        Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.pow(Math.sin((b.lng - a.lng) * rad / 2), 2);
    return 12742 * Math.asin(Math.sqrt(h));
}
// « à 3,2 km », ou rien tant qu'on ne sait pas où est le client
function texteDistance(truck) {
    if (!maPosition) return '';
    const km = distanceEntre(maPosition, truck);
    return km < 1 ? 'à ' + Math.round(km * 100) * 10 + ' m' : 'à ' + km.toFixed(km < 10 ? 1 : 0).replace('.', ',') + ' km';
}
function trucksTries() {
    const l = trucksData.slice();
    if (maPosition) l.sort(function(a, b) { return distanceEntre(maPosition, a) - distanceEntre(maPosition, b); });
    return l;
}

// ---- La grande carte, en plein écran ----
let truckChoisi = trucksData[0].id;
const carteFenetre = document.createElement('div');
carteFenetre.className = 'carte-fenetre';
carteFenetre.hidden = true;
carteFenetre.setAttribute('role', 'dialog');
carteFenetre.setAttribute('aria-modal', 'true');
carteFenetre.setAttribute('aria-label', 'Carte des food trucks GRAMO');
carteFenetre.innerHTML = '<div class="carte-entete"><b>Nos food trucks</b>' +
    '<button type="button" class="carte-fermer" aria-label="Fermer la carte"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<div class="carte-corps"><div class="carte-google" id="carteGoogle"></div>' +
    '<div class="carte-cote"><button type="button" class="btn-ghost" id="locateBtn">📍 Me localiser</button>' +
    '<ul class="carte-liste" id="carteListe"></ul><p class="carte-note">Distances à vol d’oiseau.</p></div></div>';
document.body.appendChild(carteFenetre);
const carteGoogle = document.getElementById('carteGoogle');
const locateBtn = document.getElementById('locateBtn');

// q = le point à montrer (« latitude,longitude »), z = le niveau de zoom
function dessinerCarte() {
    const t = trucksData.find(function(x) { return x.id === truckChoisi; });
    carteGoogle.innerHTML = '<p>La carte a besoin d’internet.</p>' +
        (navigator.onLine === false ? '' : '<iframe title="' + t.court + ' sur Google Maps" src="https://maps.google.com/maps?q=' + t.lat + ',' + t.lng + '&z=15&output=embed" referrerpolicy="no-referrer-when-downgrade"></iframe>');
    dessinerListe();
}
function dessinerListe() {
    document.getElementById('carteListe').innerHTML = trucksTries().map(function(t, i) {
        const choisi = t.id === truckChoisi;
        return '<li class="carte-truck' + (choisi ? ' choisi' : '') + '" data-truck="' + t.id + '">' +
            '<button type="button" class="carte-truck-nom" data-choisir="' + t.id + '" aria-expanded="' + choisi + '"><img src="' + t.icon + '" alt=""><span><b>' + t.court + '</b>' +
                '<small>' + (maPosition ? texteDistance(t) : 'Food truck GRAMO') + '</small></span>' +
                (maPosition && i === 0 ? '<em>Le plus proche</em>' : '') + '</button>' +
            (choisi ? '<div class="carte-actions"><button type="button" class="btn-primary" data-commander="' + t.id + '">Commander ici</button>' +
                '<a class="btn-ghost" href="https://www.google.com/maps/dir/?api=1&destination=' + t.lat + ',' + t.lng + '" target="_blank" rel="noopener noreferrer">Itinéraire</a></div>' : '') +
            '</li>';
    }).join('');
}
function choisirTruck(id) {
    if (id === truckChoisi || !trucksData.some(function(t) { return t.id === id; })) return;
    truckChoisi = id;
    dessinerCarte();
}
// Le truck choisi est celui qui recevra la commande (« options » est dans panier.js)
function commanderIci(id) {
    const t = trucksData.find(function(x) { return x.id === id; });
    options.truck = id;
    sauverOptions();
    showToast('🚚 Ta commande sera préparée au truck de ' + t.court);
    if (ecranActuel === 'menu') fermerCarte(); else allerA('menu');
}

function ouvrirCarte(id) {
    truckChoisi = id || options.truck || truckChoisi;
    dessinerCarte();
    if (!carteFenetre.hidden) return;
    carteFenetre.hidden = false;
    document.body.classList.add('carte-ouverte');
    history.pushState({ carte: true }, '', location.href);   // le bouton retour du téléphone ferme la carte
}
function fermerCarte(depuisRetour) {
    if (carteFenetre.hidden) return;
    carteFenetre.hidden = true;
    carteGoogle.innerHTML = '';
    document.body.classList.remove('carte-ouverte');
    if (!depuisRetour && history.state && history.state.carte) history.back();
}
document.addEventListener('click', function(e) {
    if (e.target.closest('[data-ouvrir-carte]')) ouvrirCarte();
});
carteFenetre.addEventListener('click', function(e) {
    if (e.target.closest('.carte-fermer')) return fermerCarte();
    const cmd = e.target.closest('[data-commander]');
    if (cmd) return commanderIci(cmd.dataset.commander);
    const choix = e.target.closest('[data-choisir]');
    if (choix) choisirTruck(choix.dataset.choisir);
});
window.addEventListener('popstate', function() { fermerCarte(true); });
window.addEventListener('hashchange', function() { fermerCarte(true); });
document.addEventListener('keydown', function(e) { if (e.key === 'Escape') fermerCarte(); });

// ---- Ta position réelle ----
// Le téléphone ou le navigateur demande l'autorisation avant de donner la position.
locateBtn.addEventListener('click', function() {
    locateBtn.textContent = '📍 Recherche…';
    locateBtn.disabled = true;
    // obtenirPosition() vient de natif.js : GPS du téléphone dans l'app, API web dans le navigateur
    obtenirPosition().then(function(pos) {
        maPosition = pos;
        truckChoisi = trucksTries()[0].id;
        locateBtn.textContent = '📍 Position trouvée';
        dessinerCarte();
        dessinerAccueil();
        if (ecranActuel === 'panier') renderPanier();
    }).catch(function() {
        locateBtn.textContent = '📍 Me localiser';
        showToast('Position refusée ou indisponible.');
    }).finally(function() { locateBtn.disabled = false; });
});

// ---- Sur l'accueil : les trucks ----
function dessinerAccueil() {
    document.getElementById('trucksLegend').innerHTML = trucksTries().map(function(t) {
        return '<button type="button" class="truck-card" data-truck="' + t.id + '"><img src="' + t.icon + '" alt="">' +
            '<span><b>' + t.court + '</b><small>' + (texteDistance(t) || 'Voir sur la carte') + '</small></span></button>';
    }).join('');
}
document.getElementById('trucksLegend').addEventListener('click', function(e) {
    const carte = e.target.closest('.truck-card');
    if (carte) ouvrirCarte(carte.dataset.truck);
});
dessinerAccueil();
