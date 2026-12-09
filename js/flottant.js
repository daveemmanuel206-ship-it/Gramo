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
