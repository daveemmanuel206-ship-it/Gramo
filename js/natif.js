// PONT NATIF : ce fichier fait le lien entre le site et l'app mobile (Capacitor).
// Le MÊME code tourne dans le navigateur ET dans l'app :
//   - dans l'app, window.Capacitor existe et donne accès au téléphone (GPS, barre d'état, bouton retour…)
//   - dans le navigateur, on retombe sur les API web classiques.

const NATIF = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const Plugins = NATIF ? window.Capacitor.Plugins : {};

// Une classe sur <html> permet d'adapter le CSS à l'app (html.natif …)
if (NATIF) document.documentElement.classList.add('natif');

// ---- Position GPS : une seule fonction, qui choisit la bonne méthode ----
// Renvoie une promesse { lat, lng }.
async function obtenirPosition() {
    if (NATIF && Plugins.Geolocation) {
        // Dans l'app : on demande la permission au système Android / iOS
        const perm = await Plugins.Geolocation.requestPermissions();
        if (perm.location === 'denied') throw new Error('Permission refusée');
        const pos = await Plugins.Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 });
        return { lat: pos.coords.latitude, lng: pos.coords.longitude };
    }

    // Dans le navigateur : API web, qu'on "emballe" dans une promesse
    return new Promise(function(resolve, reject) {
        if (!('geolocation' in navigator)) return reject(new Error('Géolocalisation indisponible'));
        navigator.geolocation.getCurrentPosition(
            function(pos) { resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }); },
            reject,
            { enableHighAccuracy: true, timeout: 10000 }
        );
    });
}

// ---- Réglages propres à l'app ----
if (NATIF) {
    // Barre d'état (heure, batterie) aux couleurs de GRAMO
    if (Plugins.StatusBar) {
        Plugins.StatusBar.setBackgroundColor({ color: '#FF6B2B' }).catch(function() {});
        Plugins.StatusBar.setStyle({ style: 'DARK' }).catch(function() {});
    }

    // Bouton « retour » d'Android : on ferme d'abord ce qui est ouvert,
    // on remonte en haut de la page, et seulement ensuite on quitte l'app.
    if (Plugins.App) {
        Plugins.App.addListener('backButton', function() {
            const onboarding = document.getElementById('onboarding');
            const paiement = document.getElementById('paiement');
            if (paiement && !paiement.classList.contains('hide')) {
                fermerPaiement();
            } else if (onboarding && !onboarding.classList.contains('hide')) {
                onboarding.classList.add('hide');
            } else if (typeof ecranActuel !== 'undefined' && ecranActuel !== 'accueil') {
                allerA('accueil');
            } else if (window.scrollY > 200) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                Plugins.App.exitApp();
            }
        });
    }
}
