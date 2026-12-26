// ACCUEIL : compteurs animés et barre XP du haut de page
// (fichier issu du découpage de script.js)

// De VRAIS chiffres, comptés dans le menu et la liste des trucks (jamais de chiffres inventés)
// (« DOMContentLoaded » : menu-data.js et carte.js sont chargés après ce fichier)
document.addEventListener('DOMContentLoaded', function() {
const plats = Object.keys(MENU).reduce(function(t, cat) { return t + MENU[cat].filter(function(p) { return p.nom && !estVerrouille(p); }).length; }, 0);   // sans les plats de saison encore cadenassés
document.getElementById('statPlats').setAttribute('data-target', plats);
document.getElementById('statTrucks').setAttribute('data-target', trucksData.length);

// Animation des compteurs du hero
const statNumbers = document.querySelectorAll('.stat-number');

statNumbers.forEach(function(stat) {
    const target = parseInt(stat.getAttribute('data-target'));
    let current = 0;
    const increment = target / 100;

    const timer = setInterval(function() {
        current += increment;
        if (current >= target) {
            stat.textContent = target;
            clearInterval(timer);
        } else {
            stat.textContent = Math.floor(current);
        }
    }, 15);
});
});

// La barre XP est maintenant remplie par renderJoueur (joueur.js),
// avec une animation CSS (transition sur .xp-fill dans style.css).
