// ACCUEIL : compteurs animés et barre XP du haut de page
// (fichier issu du découpage de script.js)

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

// La barre XP est maintenant remplie par renderJoueur (joueur.js),
// avec une animation CSS (transition sur .xp-fill dans style.css).
