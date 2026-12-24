// BASE DU SITE : écran de démarrage, service worker, messages (toast)
// (fichier issu du découpage de script.js)

// Écran d'entrée : géré par js/entree.js (on chasse la fumée).
// Filet de sécurité : si ce script n'a pas pu démarrer, on ferme l'écran tout seul.
window.addEventListener('load', function() {
    const splash = document.getElementById('splash');
    if (!splash || window.entreeActive) return;
    setTimeout(function() { splash.classList.add('hide'); }, 1800);
});

// PWA : enregistrement du service worker (nécessaire pour l'installation sur l'écran)
// Dans l'app native (Capacitor), les fichiers sont déjà sur le téléphone : pas besoin de service worker.
if ('serviceWorker' in navigator && !NATIF) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('sw.js').catch(function() {
            // Pas grave si ça échoue (ex: ouverture directe du fichier sans serveur local) :
            // le site continue de fonctionner normalement, seule l'installation ne sera pas proposée.
        });
    });
}

// Toast : petit message qui apparaît 3 secondes en bas de l'écran.
// Une seule fonction pour tout le site : on lui donne le texte, elle fait le reste.
const toast = document.getElementById('toast');
let toastTimer = null;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');

    // Si un toast était déjà affiché, on annule son minuteur
    // pour que le nouveau message reste bien 3 secondes entières.
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
        toast.classList.remove('show');
    }, 3000);
}

// Le bouton "Rejoindre" est géré par createur.js (création de compte)
