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
        // 1) on MESURE tous les plats, 2) puis on les MODIFIE : mélanger les deux
        //    forcerait le téléphone à recalculer la page à chaque plat (très lent)
        const aFaire = [];
        document.querySelectorAll('.plat.visible .plat-img img, .plat.visible .plat-img .plat-emoji').forEach(function(el) {
            const r = el.getBoundingClientRect();
            if (r.bottom < -60 || r.top > h + 60 || r.width === 0) return;   // hors écran : on ne calcule pas
            const dy = (r.top + r.height / 2 - h / 2) / h;    // -0,5 (en haut) … +0,5 (en bas)
            const dx = (r.left + r.width / 2 - w / 2) / w;    // -0,5 (à gauche) … +0,5 (à droite)
            aFaire.push([el, (dy * -26).toFixed(1) + 'px', (dx * 12 - dy * 5).toFixed(1) + 'deg']);
        });
        aFaire.forEach(function(a) {
            a[0].style.setProperty('--flot', a[1]);
            a[0].style.setProperty('--tourne', a[2]);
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
        const aFaire = [];   // d'abord mesurer, ensuite modifier (voir plus haut)
        document.querySelectorAll('.carrousel').forEach(function(car) {
            const c = car.getBoundingClientRect();
            if (c.bottom < 0 || c.top > h) return;
            const centre = c.left + c.width / 2;
            car.querySelectorAll('.plat.visible').forEach(function(p) {
                const r = p.getBoundingClientRect();
                const d = borne((r.left + r.width / 2 - centre) / c.width, -1, 1);   // -1 à gauche, +1 à droite
                aFaire.push([p, '--ry', (d * -24).toFixed(1) + 'deg']);
            });
        });
        document.querySelectorAll('.liste-plats .plat.visible').forEach(function(p) {
            const r = p.getBoundingClientRect();
            if (r.bottom < 0 || r.top > h) return;
            const bas = (r.top / h - 0.68) / 0.32;                 // 0 au-dessus des 2/3 de l'écran, 1 tout en bas
            aFaire.push([p, '--rx', (borne(bas, 0, 1) * 26).toFixed(1) + 'deg']);
        });
        aFaire.forEach(function(a) { a[0].style.setProperty(a[1], a[2]); });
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

    // ---- 3. Gyroscope : on penche le téléphone, tout l'écran suit ----
    // La position de départ = la façon dont tu tiens le téléphone (calibrage),
    // puis on compare chaque mouvement à cette position.
    let base = null, gyroAttente = false, dernier = null, ancien = '';
    // On ne touche que le menu et le splash : changer une variable sur toute la page
    // obligerait le téléphone à recalculer TOUT le style, 60 fois par seconde
    const zones = ['menu', 'splash'].map(function(id) { return document.getElementById(id); }).filter(Boolean);

    function appliquerGyro() {
        gyroAttente = false;
        const e = dernier;
        if (!base) base = { beta: e.beta, gamma: e.gamma };
        // La position « neutre » suit très lentement : si tu changes de posture, ça se recentre
        base.beta += (e.beta - base.beta) * 0.003;
        base.gamma += (e.gamma - base.gamma) * 0.003;
        const avant = borne((e.beta - base.beta) / 25, -1, 1);    // pencher vers toi / vers l'avant
        const cote = borne((e.gamma - base.gamma) / 25, -1, 1);   // pencher à gauche / à droite
        // Arrondi au demi-degré : les tout petits tremblements de la main ne redessinent rien
        const ax = Math.round(avant * 20) / 20, cy = Math.round(cote * 20) / 20;
        const cle = ax + '|' + cy;
        if (cle === ancien) return;
        ancien = cle;
        zones.forEach(function(z) {
            if (z.offsetParent === null && z.id !== 'splash') return;   // écran caché : inutile
            z.style.setProperty('--tel-x', (ax * -16).toFixed(1) + 'deg');   // cartes qui basculent
            z.style.setProperty('--tel-y', (cy * 20).toFixed(1) + 'deg');
            z.style.setProperty('--tel-dx', (cy * 14).toFixed(1) + 'px');    // plats et stickers qui glissent
            z.style.setProperty('--tel-dy', (ax * 10).toFixed(1) + 'px');
        });
    }

    function surInclinaison(e) {
        if (e.beta == null || e.gamma == null || document.hidden) return;
        dernier = e;
        if (!gyroAttente) { gyroAttente = true; requestAnimationFrame(appliquerGyro); }
    }
    window.addEventListener('deviceorientation', surInclinaison, { passive: true });

    // iPhone : le gyroscope demande une autorisation, au premier toucher de l'écran
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
        document.addEventListener('click', function demanderGyro() {
            DeviceOrientationEvent.requestPermission().catch(function() {});
            document.removeEventListener('click', demanderGyro);
        });
    }
})();

// ══════════════════════════════════════════════════════════════
// Pied de page : colonnes repliables sur téléphone, liens vers une partie d'écran
// ══════════════════════════════════════════════════════════════
(function() {
    const colonnes = document.querySelectorAll('.pied-col');
    const petit = window.matchMedia('(max-width: 760px)');

    // Téléphone : tout est replié au départ ; ordinateur : tout est ouvert et ne se replie pas
    function adapter() { colonnes.forEach(function(d) { d.open = !petit.matches; }); }
    adapter();
    if (petit.addEventListener) petit.addEventListener('change', adapter);
    colonnes.forEach(function(d) {
        d.querySelector('summary').addEventListener('click', function(e) { if (!petit.matches) e.preventDefault(); });
    });

    // « Nos food trucks », « Le programme Kermones »… : on change d'écran puis on descend à la bonne partie
    document.querySelectorAll('.pied [data-ancre]').forEach(function(a) {
        a.addEventListener('click', function() {
            const cible = a.dataset.ancre;
            setTimeout(function() {
                const el = document.getElementById(cible);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 120);
        });
    });
})();

// ══════════════════════════════════════════════════════════════
// Économie : seuls les plats visibles à l'écran sont animés.
// Les autres (plus haut, plus bas, ou cachés dans le carrousel) dorment.
// ══════════════════════════════════════════════════════════════
(function() {
    // Vieux navigateur sans IntersectionObserver : on considère tout visible
    const io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entrees) {
        entrees.forEach(function(e) { e.target.classList.toggle('visible', e.isIntersecting); });
        window.dispatchEvent(new Event('resize'));   // recalcule l'effet de défilement des plats réveillés
    }, { rootMargin: '120px' }) : { observe: function(p) { p.classList.add('visible'); } };
    function suivre() { document.querySelectorAll('.plat:not([data-suivi])').forEach(function(p) { p.dataset.suivi = '1'; io.observe(p); }); }
    suivre();
    // Le menu redessine ses cartes (filtre, ajout au panier…) : on suit les nouvelles
    new MutationObserver(suivre).observe(document.getElementById('menu') || document.body, { childList: true, subtree: true });
})();
