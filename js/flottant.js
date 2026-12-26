// ══════════════════════════════════════════════════════════════
// Plats « flottants » : quand on fait défiler (haut/bas ou un carrousel),
// chaque plat glisse et penche un peu selon sa place à l'écran.
// Le style est dans flottant.css (variable --flot).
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
        // (aussi les plats posés sur le Comptoir : js/comptoir.js)
        document.querySelectorAll('.plat.visible .plat-img img, .plat.visible .plat-img .plat-emoji, .cpt-assiette > img, .cpt-assiette > .plat-emoji, .cpt-assiette .plat-trio').forEach(function(el) {
            const r = el.getBoundingClientRect();
            if (r.bottom < -60 || r.top > h + 60 || r.width === 0) return;   // hors écran : on ne calcule pas
            const dy = (r.top + r.height / 2 - h / 2) / h;    // -0,5 (en haut) … +0,5 (en bas)
            aFaire.push([el, (dy * -14).toFixed(1) + 'px']);
        });
        aFaire.forEach(function(a) {
            a[0].style.setProperty('--flot', a[1]);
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

    // ---- Glisser le doigt sur la barre : la bulle suit, on lâche = on entre dans l'onglet ----
    // (le simple toucher d'un onglet marche toujours comme avant)
    let depart = null, glisse = false, dernierIndex = -1;
    // Les onglets sont des liens : sans ça, le navigateur essaie de « déplacer le lien »
    // et annule le glissement
    liens.forEach(function(a) { a.setAttribute('draggable', 'false'); });
    barre.addEventListener('dragstart', function(e) { e.preventDefault(); });

    function positionDoigt(x) {
        const r = barre.getBoundingClientRect();
        const largeur = (r.width - 12) / liens.length;                // 6 px de marge de chaque côté
        const pos = (x - r.left - 6) / largeur - 0.5;                 // 0 = centre du 1er onglet
        return Math.max(0, Math.min(liens.length - 1, pos));
    }

    barre.addEventListener('pointerdown', function(e) {
        depart = { x: e.clientX, y: e.clientY, id: e.pointerId };
        glisse = false;
    });

    barre.addEventListener('pointermove', function(e) {
        if (!depart || e.pointerId !== depart.id) return;
        if (!glisse) {
            if (Math.abs(e.clientX - depart.x) < 10) return;           // petit tremblement = simple toucher
            glisse = true;
            barre.classList.add('glisse');
            barre.classList.remove('sans-actif');
            try { barre.setPointerCapture(e.pointerId); } catch (err) {}
        }
        const pos = positionDoigt(e.clientX);
        barre.style.setProperty('--i', pos.toFixed(3));                // la bulle colle au doigt
        const i = Math.round(pos);
        liens.forEach(function(a, k) { a.classList.toggle('survol', k === i); });
        if (i !== dernierIndex) {
            if (dernierIndex !== -1 && navigator.vibrate) navigator.vibrate(8);   // petit « clic » en passant un onglet
            dernierIndex = i;
        }
    });

    function finGlisse(e, valider) {
        if (!depart || (e && e.pointerId !== depart.id)) return;
        const etaitGlisse = glisse;
        depart = null; glisse = false; dernierIndex = -1;
        if (!etaitGlisse) return;
        barre.classList.remove('glisse');
        liens.forEach(function(a) { a.classList.remove('survol'); });
        const i = valider ? Math.round(positionDoigt(e.clientX)) : -1;
        if (i >= 0 && !liens[i].classList.contains('actif')) {
            barre.style.setProperty('--i', i);
            location.hash = liens[i].getAttribute('href');
        } else {
            placerBulle();
        }
        // Le doigt levé déclencherait aussi un « clic » sur l'onglet de départ : on l'annule
        //    (seulement pendant un court instant, pour ne jamais bloquer le prochain vrai toucher)
        function annuler(ev) { ev.preventDefault(); ev.stopPropagation(); }
        barre.addEventListener('click', annuler, { capture: true, once: true });
        setTimeout(function() { barre.removeEventListener('click', annuler, { capture: true }); }, 350);
    }
    barre.addEventListener('pointerup', function(e) { finGlisse(e, true); });
    barre.addEventListener('pointercancel', function(e) { finGlisse(e, false); });
})();

// ══════════════════════════════════════════════════════════════
// Pied de page : « Retour en haut » et liens pas encore prêts
// ══════════════════════════════════════════════════════════════
(function() {
    const haut = document.getElementById('retourHaut');
    if (haut) haut.addEventListener('click', function() { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    // Questions fréquentes : <dialog> gère tout seul la touche Échap et le clavier
    const faq = document.getElementById('faq');
    document.getElementById('ouvrirFaq').addEventListener('click', function(e) { e.preventDefault(); faq.showModal(); });
    document.getElementById('fermerFaq').addEventListener('click', function() { faq.close(); });
    faq.addEventListener('click', function(e) { if (e.target === faq) faq.close(); });   // toucher à côté
    document.querySelectorAll('.pied [data-bientot]').forEach(function(a) {
        a.addEventListener('click', function(e) {
            e.preventDefault();
            showToast('Bientôt disponible 🙂');
        });
    });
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
