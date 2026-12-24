// NAVIGATION D'APP : un seul écran visible à la fois (Accueil, Menu, Panier, Jeux, Profil).
// L'adresse change (#/menu, #/panier…) : le bouton « retour » du téléphone et du navigateur fonctionne,
// et on peut partager un lien direct vers un écran.

const ECRANS = ['accueil', 'menu', 'panier', 'jeux', 'profil', 'abonnements', 'chat', 'truck'];
// Écrans sans onglet : on allume l'onglet « parent » dans la barre du bas
const PARENT = { abonnements: 'profil', truck: 'jeux' };
const TITRES = { accueil: 'GRAMO', menu: 'Menu · GRAMO', panier: 'Panier · GRAMO', jeux: 'Jeux · GRAMO', profil: 'Profil · GRAMO', abonnements: 'Les Pass · GRAMO', chat: 'Le Maquis · GRAMO', truck: 'Mon Food Truck · GRAMO' };
let ecranActuel = null;
let ecranPrecedent = null;   // pour savoir de quel côté le nouvel écran arrive
let cibleApresRoute = null;   // élément vers lequel défiler après le changement d'écran

function montrerEcran(nom) {
    const change = nom !== ecranActuel;
    document.querySelectorAll('.ecran').forEach(function(e) { e.hidden = e.dataset.ecran !== nom; });
    // Onglet actif dans la barre du bas ET dans le menu du haut
    document.querySelectorAll('[data-ecran]').forEach(function(lien) {
        if (lien.classList.contains('ecran')) return;
        const actif = lien.dataset.ecran === (PARENT[nom] || nom);
        lien.classList.toggle('actif', actif);
        if (actif) lien.setAttribute('aria-current', 'page'); else lien.removeAttribute('aria-current');
    });
    document.title = TITRES[nom];
    ecranActuel = nom;

    if (cibleApresRoute) {
        const cible = document.getElementById(cibleApresRoute);
        cibleApresRoute = null;
        requestAnimationFrame(function() { if (cible) cible.scrollIntoView({ behavior: 'smooth' }); });
    } else if (change) {
        window.scrollTo(0, 0);
    }
    if (change) {
        // L'écran arrive du côté de son onglet : vers la droite si on avance dans la barre, vers la gauche si on recule
        const ordre = ['accueil', 'menu', 'panier', 'jeux', 'profil', 'chat'];
        const i = function(n) { return ordre.indexOf(PARENT[n] || n); };
        const ecran = document.getElementById('ecran-' + nom);
        ecran.classList.remove('entree', 'depuis-droite', 'depuis-gauche');
        void ecran.offsetWidth;          // relance l'animation d'apparition
        if (ecranPrecedent !== null) ecran.classList.add(i(nom) < i(ecranPrecedent) ? 'depuis-gauche' : 'depuis-droite');
        ecran.classList.add('entree');
    }
    ecranPrecedent = nom;
    // Les écrans qui ont besoin de se mettre à jour écoutent cet événement (panier, profil…)
    document.dispatchEvent(new CustomEvent('ecran:affiche', { detail: nom }));
}

// Lit l'adresse et affiche le bon écran
function route() {
    const h = location.hash.replace(/^#\/?/, '');
    if (ECRANS.includes(h)) return montrerEcran(h);
    // Ancien lien vers une section (#defis, #fidelite…) : on ouvre l'écran qui la contient
    const el = h && document.getElementById(h);
    const ecran = el && el.closest('.ecran');
    if (ecran) {
        cibleApresRoute = h;
        history.replaceState(null, '', '#/' + ecran.dataset.ecran);
        return montrerEcran(ecran.dataset.ecran);
    }
    montrerEcran('accueil');
}

// Utilisée partout dans le site : allerA('menu'), allerA('profil'), allerA('defis')…
function allerA(id) {
    if (ECRANS.includes(id)) {
        if (location.hash === '#/' + id) montrerEcran(id); else location.hash = '#/' + id;
        return;
    }
    const el = document.getElementById(id);
    const ecran = el && el.closest('.ecran');
    if (!ecran) return;
    if (ecran.dataset.ecran === ecranActuel) { el.scrollIntoView({ behavior: 'smooth' }); return; }
    cibleApresRoute = id;
    location.hash = '#/' + ecran.dataset.ecran;
}

// Pastille du nombre d'articles (barre du bas + bouton panier du haut)
function majCompteurPanier(n) {
    document.querySelectorAll('[data-compte-panier]').forEach(function(b) {
        b.textContent = n > 99 ? '99+' : n;
        b.hidden = n === 0;
        b.classList.remove('rebond');
        void b.offsetWidth;
        if (n > 0) b.classList.add('rebond');
    });
}

window.addEventListener('hashchange', route);
route();

// Boutons « ‹ Retour » des pages sans onglet : on revient à l'écran d'avant,
// ou à l'écran indiqué (data-retour) si on est arrivé directement par un lien
let ecransVisites = 1;   // le premier écran est déjà affiché quand ce code s'exécute
document.addEventListener('ecran:affiche', function() { ecransVisites++; });
document.addEventListener('click', function(e) {
    const b = e.target.closest('[data-retour]');
    if (!b) return;
    if (ecransVisites > 1) history.back(); else allerA(b.dataset.retour);
});
