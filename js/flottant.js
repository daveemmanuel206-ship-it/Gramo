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

// ══════════════════════════════════════════════════════════════
// EFFETS 3D des cartes de plats (style dans flottant.css)
// 1. Défilement : le carrousel tourne en arc, la liste « se redresse »
// 2. Doigt / souris : la carte penche vers le point touché + reflet
// 3. Téléphone incliné (gyroscope) : toutes les cartes suivent un peu
// ══════════════════════════════════════════════════════════════
(function() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const borne = function(v, min, max) { return Math.max(min, Math.min(max, v)); };

    // ---- 1. Selon la place de la carte à l'écran ----
    let attente = false;
    function placerCartes() {
        attente = false;
        const h = window.innerHeight;
        document.querySelectorAll('.carrousel').forEach(function(car) {
            const c = car.getBoundingClientRect();
            if (c.bottom < 0 || c.top > h) return;
            const centre = c.left + c.width / 2;
            car.querySelectorAll('.plat').forEach(function(p) {
                const r = p.getBoundingClientRect();
                const d = borne((r.left + r.width / 2 - centre) / c.width, -1, 1);   // -1 à gauche, +1 à droite
                p.style.setProperty('--ry', (d * -24).toFixed(1) + 'deg');
            });
        });
        document.querySelectorAll('.liste-plats .plat').forEach(function(p) {
            const r = p.getBoundingClientRect();
            if (r.bottom < 0 || r.top > h) return;
            const bas = (r.top / h - 0.68) / 0.32;                 // 0 au-dessus des 2/3 de l'écran, 1 tout en bas
            p.style.setProperty('--rx', (borne(bas, 0, 1) * 26).toFixed(1) + 'deg');
        });
    }
    function demander() { if (!attente) { attente = true; requestAnimationFrame(placerCartes); } }
    document.addEventListener('scroll', demander, { passive: true, capture: true });
    window.addEventListener('resize', demander);
    window.addEventListener('hashchange', function() { setTimeout(demander, 60); });
    document.addEventListener('panier:maj', function() { setTimeout(demander, 60); });   // cartes redessinées
    demander();

    // ---- 2. Inclinaison vers le doigt ou la souris ----
    let carte = null;
    function incliner(e) {
        const p = e.target.closest && e.target.closest('.plat:not(.plat-vide)');
        if (p !== carte) relacher();
        if (!p) return;
        carte = p;
        const r = p.getBoundingClientRect();
        const x = borne((e.clientX - r.left) / r.width, 0, 1);
        const y = borne((e.clientY - r.top) / r.height, 0, 1);
        p.classList.add('incline');
        p.style.setProperty('--py', ((x - 0.5) * 18).toFixed(1) + 'deg');
        p.style.setProperty('--px', ((0.5 - y) * 14).toFixed(1) + 'deg');
        p.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
        p.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
    }
    function relacher() {
        if (!carte) return;
        carte.classList.remove('incline');
        carte.style.setProperty('--px', '0deg');
        carte.style.setProperty('--py', '0deg');
        carte = null;
    }
    document.addEventListener('pointermove', function(e) { if (e.pointerType === 'mouse') incliner(e); }, { passive: true });
    document.addEventListener('pointerdown', incliner, { passive: true });
    document.addEventListener('pointerup', function(e) { if (e.pointerType !== 'mouse') setTimeout(relacher, 180); });
    document.addEventListener('pointercancel', relacher);   // le doigt fait défiler : on relâche
    document.addEventListener('mouseleave', relacher);

    // ---- 3. Gyroscope : on penche le téléphone, les cartes suivent un peu ----
    // (marche sur Android ; sur iPhone il faudrait une autorisation, on s'en passe)
    let gyro = false;
    window.addEventListener('deviceorientation', function(e) {
        if (e.beta == null || e.gamma == null) return;
        if (gyro) return;
        gyro = true;
        requestAnimationFrame(function() {
            gyro = false;
            const avant = borne((e.beta - 45) / 45, -1, 1);    // téléphone tenu à ~45° = position neutre
            const cote = borne(e.gamma / 45, -1, 1);
            document.documentElement.style.setProperty('--tel-x', (avant * -6).toFixed(1) + 'deg');
            document.documentElement.style.setProperty('--tel-y', (cote * 8).toFixed(1) + 'deg');
        });
    }, { passive: true });
})();
