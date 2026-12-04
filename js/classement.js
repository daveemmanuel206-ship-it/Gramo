// CLASSEMENT : le joueur comparé à ses potes, trié par Kermones
// Les potes sont des joueurs de démonstration (pas encore de serveur).

const potes = [
    { pseudo: 'Serge',  avatarId: 5, kermones: 760 },
    { pseudo: 'Aya',    avatarId: 1, kermones: 640 },
    { pseudo: 'Yacou',  avatarId: 2, kermones: 520 },
    { pseudo: 'Didier', avatarId: 3, kermones: 410 },
    { pseudo: 'Mariam', avatarId: 4, kermones: 280 },
    { pseudo: 'Fatim',  avatarId: 6, kermones: 150 }
];

const medailles = ['🥇', '🥈', '🥉'];

function renderClassement() {
    const liste = document.getElementById('classementListe');
    if (!liste) return;

    // Le joueur rejoint la liste avec ses vrais Kermones (joueur.js)
    const moi = {
        pseudo: pseudoActuel,
        svg: dessinerAvatar(avatarPerso),   // l'avatar créé par le joueur (createur.js)
        kermones: joueur.kermones,
        estMoi: true
    };

    // Copie du tableau + tri du plus grand au plus petit
    const tous = potes.concat([moi]).sort(function(a, b) {
        return b.kermones - a.kermones;
    });

    liste.innerHTML = tous.map(function(j, i) {
        const rang = medailles[i] || (i + 1);
        return '<li class="classement-ligne' + (j.estMoi ? ' moi' : '') + '">' +
            '<span class="classement-rang">' + rang + '</span>' +
            '<span class="classement-avatar">' + (j.svg || getAvatarById(j.avatarId).svg) + '</span>' +
            '<span class="classement-nom">' + j.pseudo + (j.estMoi ? ' (toi)' : '') +
                '<small>Palier ' + getPalier(j.kermones).actuel.nom + '</small></span>' +
            '<span class="classement-points">' + j.kermones + ' K</span>' +
        '</li>';
    }).join('');
}

// Redessine le classement à chaque fois que la progression change
document.addEventListener('joueur:maj', renderClassement);
renderClassement();
