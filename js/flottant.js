// ══════════════════════════════════════════════════════════════
// Plats « flottants » : quand on fait défiler (haut/bas ou un carrousel),
// chaque plat glisse et penche un peu selon sa place à l'écran.
// Le style est dans flottant.css (variables --flot et --tourne).
// ══════════════════════════════════════════════════════════════
(function() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let attente = false;

    function mettreAJour() {
        attente = false;
        const h = window.innerHeight, w = window.innerWidth;
        document.querySelectorAll('.plat-img img, .plat-img .plat-emoji').forEach(function(el) {
            const r = el.getBoundingClientRect();
            if (r.bottom < -60 || r.top > h + 60 || r.width === 0) return;   // hors écran : on ne calcule pas
            const dy = (r.top + r.height / 2 - h / 2) / h;    // -0,5 (en haut) … +0,5 (en bas)
            const dx = (r.left + r.width / 2 - w / 2) / w;    // -0,5 (à gauche) … +0,5 (à droite)
            el.style.setProperty('--flot', (dy * -26).toFixed(1) + 'px');
            el.style.setProperty('--tourne', (dx * 12 - dy * 5).toFixed(1) + 'deg');
        });
    }

    // Une seule mise à jour par image affichée (requestAnimationFrame), même si on défile vite
    function demander() {
        if (attente) return;
        attente = true;
        requestAnimationFrame(mettreAJour);
    }

    // « capture: true » : on entend aussi le défilement des carrousels horizontaux
    document.addEventListener('scroll', demander, { passive: true, capture: true });
    window.addEventListener('resize', demander);
    window.addEventListener('hashchange', function() { setTimeout(demander, 50); });
    document.addEventListener('click', function() { setTimeout(demander, 50); });   // menu redessiné après un ajout
    demander();
})();

// ══════════════════════════════════════════════════════════════
// Pastille du panier (en bas du menu) : mini-plats, cachée si vide,
// petit saut quand on ajoute un plat. Écoute « panier:maj » (menu.js).
// ══════════════════════════════════════════════════════════════
(function() {
    const boite = document.getElementById('cartBox');
    const minis = document.getElementById('cartMinis');
    if (!boite || !minis) return;
    let avant = -1;

    function majPastille() {
        const ids = Object.keys(panier);
        const nombre = ids.reduce(function(t, id) { return t + panier[id]; }, 0);
        boite.classList.toggle('vide', nombre === 0);
        minis.innerHTML = ids.slice(-3).map(function(id) {
            const plat = trouverPlat(id);
            return '<span>' + (plat ? htmlImage(plat) : '🍽️') + '</span>';
        }).join('');
        if (avant >= 0 && nombre > avant) {
            boite.classList.remove('saute');
            void boite.offsetWidth;          // relance l'animation
            boite.classList.add('saute');
        }
        avant = nombre;
    }

    document.addEventListener('panier:maj', majPastille);
    majPastille();
})();

// ══════════════════════════════════════════════════════════════
// Barre d'onglets : la bulle orange glisse sous l'onglet actif.
// navigation.js met la classe « actif » ; on donne sa place (--i) à la bulle.
// ══════════════════════════════════════════════════════════════
(function() {
    const barre = document.querySelector('.barre-onglets');
    if (!barre) return;
    const liens = Array.prototype.slice.call(barre.querySelectorAll('a'));

    function placerBulle() {
        const i = liens.findIndex(function(a) { return a.classList.contains('actif'); });
        barre.style.setProperty('--i', Math.max(i, 0));
        barre.classList.toggle('sans-actif', i < 0);
    }

    new MutationObserver(placerBulle).observe(barre, { attributes: true, subtree: true, attributeFilter: ['class'] });
    placerBulle();
})();

// ══════════════════════════════════════════════════════════════
// Pied de page : « Retour en haut » et liens pas encore prêts
// ══════════════════════════════════════════════════════════════
(function() {
    const haut = document.getElementById('retourHaut');
    if (haut) haut.addEventListener('click', function() { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.querySelectorAll('.pied [data-bientot]').forEach(function(a) {
        a.addEventListener('click', function(e) {
            e.preventDefault();
            showToast('Bientôt disponible 🙂');
        });
    });
})();
