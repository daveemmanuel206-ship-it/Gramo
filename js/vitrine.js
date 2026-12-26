// ══════════════════════════════════════════════════════════════
// VITRINE : les effets visuels qui mettent la nourriture en avant (style dans vitrine.css)
//   1. La « platine » de l'accueil : la photo entière d'un plat, qu'on fait glisser au doigt.
//   2. Le plat qui s'envole vers le panier quand on touche « + ».
// Tout est coupé si le téléphone demande moins d'animations, ou via Paramètres > Animations.
// ══════════════════════════════════════════════════════════════
(function() {
    const moinsAnim = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function calme() { return moinsAnim || document.body.classList.contains('sans-animations'); }

    // ---------- 1. La platine de l'accueil ----------
    const CHOIX = ['attieke-royal', 'smash-burger', 'garba', 'poulet-braise', 'pizza-margherita', 'brochettes', 'ramen-carrefour', 'tacos', 'donut'];
    const DUREE = 4200;         // temps d'affichage d'un plat

    const scene = document.getElementById('platine');
    const plats = CHOIX.map(trouverPlat).filter(function(p) { return p && p.photo && !estVerrouille(p); });
    if (scene && plats.length) {
        const disque = scene.querySelector('.platine-disque');
        const nom = scene.querySelector('.platine-nom');
        const prix = scene.querySelector('.platine-prix');
        const points = document.getElementById('platinePoints');
        let i = 0, minuterie = null, visible = true, departX = null, glisse = 0;

        points.innerHTML = plats.map(function(p, n) {
            return '<button type="button" data-n="' + n + '" aria-label="Voir ' + p.nom + '"></button>';
        }).join('');

        function etiquette() {
            const p = plats[i];
            nom.textContent = p.nom;
            prix.textContent = (p.variantes ? 'Dès ' : '') + formatPrix(prixMini(p));
            disque.setAttribute('aria-label', 'Voir le plat : ' + p.nom);
            points.querySelectorAll('button').forEach(function(b, n) { b.classList.toggle('actif', n === i); });
        }
        function photo(p) {
            const img = document.createElement('img');
            img.src = p.photo; img.alt = ''; img.draggable = false;
            return img;
        }
        // sens : 1 = le suivant arrive de la droite, -1 = le précédent arrive de la gauche
        function aller(n, sens) {
            n = (n + plats.length) % plats.length;
            if (n === i) return;
            i = n;
            const anciennes = disque.querySelectorAll('img');
            const neuve = photo(plats[i]);
            disque.appendChild(neuve);
            etiquette();
            if (calme()) { anciennes.forEach(function(a) { a.remove(); }); }
            else {
                // La nouvelle photo glisse à la place de l'ancienne
                neuve.animate([{ transform: 'translateX(' + sens * 40 + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2, .8, .3, 1)' });
                anciennes.forEach(function(a) {
                    a.animate([{ transform: getComputedStyle(a).transform, opacity: 1 }, { transform: 'translateX(' + sens * -40 + 'px)', opacity: 0 }],
                        { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = function() { a.remove(); };
                });
            }
            new Image().src = plats[(i + 1) % plats.length].photo;   // la suivante est prête avant qu'on la demande
            relancer();
        }
        function relancer() {
            clearTimeout(minuterie);
            if (!visible || document.hidden || calme()) return;
            minuterie = setTimeout(function() { aller(i + 1, 1); }, DUREE);
        }

        disque.appendChild(photo(plats[0]));
        etiquette();
        points.addEventListener('click', function(e) {
            const b = e.target.closest('[data-n]');
            if (b) aller(+b.dataset.n, +b.dataset.n > i ? 1 : -1);
        });

        // Le doigt fait glisser la photo ; au-delà de 45 px, on change de plat
        disque.addEventListener('pointerdown', function(e) {
            departX = e.clientX; glisse = 0;
            disque.setPointerCapture(e.pointerId);
            clearTimeout(minuterie);
        });
        disque.addEventListener('pointermove', function(e) {
            if (departX === null) return;
            glisse = e.clientX - departX;
            const img = disque.querySelector('img:last-of-type');
            if (img) img.style.transform = 'translateX(' + glisse * .5 + 'px)';
        });
        function lacher(e) {
            if (departX === null) return;
            departX = null;
            const img = disque.querySelector('img:last-of-type');
            if (e.type === 'pointerup' && Math.abs(glisse) > 45) {
                if (typeof vibrer === 'function') vibrer(12);
                aller(i + (glisse < 0 ? 1 : -1), glisse < 0 ? 1 : -1);
                return;
            }
            if (img) {
                if (!calme()) img.animate([{ transform: img.style.transform || 'none' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
                img.style.transform = '';
            }
            relancer();
        }
        disque.addEventListener('pointerup', lacher);
        disque.addEventListener('pointercancel', lacher);
        disque.addEventListener('click', function() { if (Math.abs(glisse) < 8) ouvrirFiche(plats[i].id); });

        // Économie de batterie : tout s'arrête quand la platine n'est pas à l'écran
        new IntersectionObserver(function(entrees) {
            visible = entrees[0].isIntersecting;
            scene.classList.toggle('pause', !visible);
            relancer();
        }).observe(scene);
        document.addEventListener('visibilitychange', relancer);
    }

    // ---------- 2. Le plat s'envole vers le panier ----------
    let depart = null;   // d'où part le plat : noté au toucher, car la carte est redessinée juste après
    document.addEventListener('click', function(e) {
        depart = null;
        const bouton = e.target.closest('button');
        if (!bouton || calme()) return;
        const boite = bouton.closest('.plat, .fiche, [role="dialog"], .cpt-assiette, .panier-ligne');
        const img = boite && boite.querySelector('img');
        if (!img || !img.naturalWidth) return;
        const r = img.getBoundingClientRect();
        if (r.width) depart = { x: r.left + r.width / 2, y: r.top + r.height / 2, t: Math.min(r.width, 110), src: img.src, quand: performance.now() };
    }, true);

    let avant = null;
    function total() { return Object.keys(panier).reduce(function(t, id) { return t + panier[id]; }, 0); }
    avant = total();
    document.addEventListener('panier:maj', function() {
        const n = total(), plus = n > avant;
        avant = n;
        if (!plus || !depart || performance.now() - depart.quand > 400) return;
        const d = depart;
        depart = null;
        // Sur téléphone : l'onglet Panier. Sur ordinateur : le bouton panier du haut.
        const cible = [document.querySelector('.onglet-panier'), document.querySelector('.btn-panier')].find(function(c) { return c && c.getBoundingClientRect().width; });
        if (!cible) return;
        const r = cible.getBoundingClientRect();
        const dx = r.left + r.width / 2 - d.x, dy = r.top + r.height / 2 - d.y;

        // Deux boîtes : l'une avance droit, l'autre monte puis tombe → la trajectoire fait un arc
        const vol = document.createElement('div');
        vol.className = 'vol-plat';
        vol.setAttribute('aria-hidden', 'true');
        vol.style.cssText = 'left:' + (d.x - d.t / 2) + 'px;top:' + (d.y - d.t / 2) + 'px;width:' + d.t + 'px;height:' + d.t + 'px';
        const img = document.createElement('img');
        img.src = d.src; img.alt = '';
        vol.appendChild(img);
        document.body.appendChild(vol);
        const temps = { duration: 620, fill: 'forwards' };
        vol.animate([{ transform: 'none' }, { transform: 'translateX(' + dx + 'px)' }], Object.assign({ easing: 'linear' }, temps));
        img.animate([
            { transform: 'none', easing: 'cubic-bezier(.2, .7, .5, 1)' },
            { transform: 'translateY(' + Math.min(-60, dy * .1 - 50) + 'px) scale(.8)', offset: .35, easing: 'cubic-bezier(.5, 0, .9, .6)' },
            { transform: 'translateY(' + dy + 'px) scale(.22)' },
        ], temps).onfinish = function() {
            vol.remove();
            cible.classList.remove('gobe'); void cible.offsetWidth; cible.classList.add('gobe');
            if (typeof vibrer === 'function') vibrer(15);
        };
    });
})();
