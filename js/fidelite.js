// FIDÉLITÉ : carte tampon et badges du profil
// (fichier issu du découpage de script.js)

// ══════════════════════════════
// FIDÉLITÉ : carte tampon
// ══════════════════════════════
// Les tampons sont maintenant dessinés par renderJoueur (joueur.js),
// à partir de la progression sauvegardée du joueur.

// ══════════════════════════════
// PROFIL : badges
// ══════════════════════════════
const badgeIcons = ['🔥', '🌍', '⚡', '🏆', '👟', '💎', '🎯', '🚀'];
const earnedBadgeIndexes = [0, 1, 2, 3, 4];
const badgesGridEl = document.getElementById('badgesGrid');
if (badgesGridEl) {
    badgesGridEl.innerHTML = badgeIcons.map(function(icon, i) {
        const earned = earnedBadgeIndexes.indexOf(i) !== -1;
        return '<div class="badge-item' + (earned ? '' : ' locked') + '">' + icon + '</div>';
    }).join('');
}
