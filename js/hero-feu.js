// ══════════════════════════════════════════════════════════════
// FOND ANIMÉ DE L'ACCUEIL : fumée, flammes et braises dessinées en code,
// derrière le titre (suite de l'écran d'entrée). Toujours net, très léger,
// et il ne tourne que quand l'accueil est visible (économise la batterie).
// ══════════════════════════════════════════════════════════════
(function() {
    const hero = document.querySelector('#ecran-accueil .hero');
    if (!hero) return;

    // ---------- Le fond animé ----------
    const toile = document.createElement('canvas');
    toile.className = 'hero-feu';
    toile.setAttribute('aria-hidden', 'true');
    hero.prepend(toile);
    const ctx = toile.getContext('2d');
    const moinsAnim = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let L = 0, H = 0, image = 0, enMarche = false, visible = true;
    let vent = null;   // le « vent » du doigt ou de la souris : position + vitesse du geste

    // Pousse un élément (fumée, braise, flamme) s'il est près du doigt
    function souffler(o, force, rayon) {
        if (!vent) return;
        const dx = o.x - vent.x, dy = o.y - vent.y, d = Math.hypot(dx, dy);
        if (d > rayon) return;
        const k = (1 - d / rayon) * force;
        o.vx += (vent.dx * 0.12 + dx / (d || 1) * 0.8) * k;   // suit le geste + s'écarte du doigt
        o.vy += (vent.dy * 0.12 + dy / (d || 1) * 0.8) * k;
    }
    let volutes = [], braises = [], flammes = [];

    // Textures de fumée (bruit lissé, comme des nuages), faites une seule fois
    function texture(graine) {
        const T = 96, g = [];
        let s = graine * 9301 + 49297;
        for (let i = 0; i < 4096; i++) { s = (s * 9301 + 49297) % 233280; g.push(s / 233280); }
        const lisse = function(t) { return t * t * (3 - 2 * t); };
        const v = function(a, b) { return g[((b & 63) << 6) + (a & 63)]; };
        function bruit(x, y) {
            const xi = Math.floor(x), yi = Math.floor(y), xf = lisse(x - xi), yf = lisse(y - yi);
            const h = v(xi, yi) + (v(xi + 1, yi) - v(xi, yi)) * xf;
            const b = v(xi, yi + 1) + (v(xi + 1, yi + 1) - v(xi, yi + 1)) * xf;
            return h + (b - h) * yf;
        }
        const c = document.createElement('canvas'); c.width = c.height = T;
        const cx = c.getContext('2d'), img = cx.createImageData(T, T), d = img.data;
        for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
            let n = 0, amp = 0.5, f = 3 / T;
            for (let o = 0; o < 4; o++) { n += bruit(x * f + graine * 7, y * f) * amp; amp *= 0.5; f *= 2; }
            const dx = x / (T / 2) - 1, dy = y / (T / 2) - 1, bord = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
            const i = (y * T + x) * 4, clair = 190 + n * 50;
            d[i] = clair; d[i + 1] = clair - 10; d[i + 2] = clair - 20;
            d[i + 3] = Math.min(255, Math.max(0, (n - 0.32) * 1.9) * bord * bord * 255);
        }
        cx.putImageData(img, 0, 0);
        return c;
    }
    // Gouttes de lumière pour le feu : jaune, orange, rouge
    function goutte(c1, c2) {
        const k = document.createElement('canvas'); k.width = k.height = 48;
        const kc = k.getContext('2d'), g = kc.createRadialGradient(24, 24, 0, 24, 24, 24);
        g.addColorStop(0, 'rgba(' + c1 + ',0.9)'); g.addColorStop(0.4, 'rgba(' + c2 + ',0.45)'); g.addColorStop(1, 'rgba(' + c2 + ',0)');
        kc.fillStyle = g; kc.fillRect(0, 0, 48, 48);
        return k;
    }
    let TEX = null, FEU = null;

    function nouvelleVolute(partout) {
        const taille = 140 + Math.random() * 180, vy = -(0.25 + Math.random() * 0.35);
        const vieMax = (H + taille * 1.5) / -vy * (0.8 + Math.random() * 0.4);
        const vie = partout ? Math.random() * vieMax : 0;
        return { x: Math.random() * L, y: H + taille * 0.2 + vy * vie, vx: (Math.random() - 0.5) * 0.25, vy: vy,
                 taille: taille, rot: Math.random() * 6.3, vrot: (Math.random() - 0.5) * 0.003,
                 vie: vie, vieMax: vieMax, alpha: 0.18 + Math.random() * 0.2, t: TEX[Math.floor(Math.random() * TEX.length)] };
    }
    function nouvelleBraise(partout) {
        return { x: Math.random() * L, y: partout ? Math.random() * H : H + 10, vx: (Math.random() - 0.5) * 0.5,
                 vy: -(0.6 + Math.random() * 1.5), r: Math.random() < 0.15 ? 2.2 + Math.random() * 1.8 : 0.7 + Math.random() * 1.5,
                 vie: 0, vieMax: 160 + Math.random() * 240, phase: Math.random() * 10 };
    }
    function nouvelleFlamme() {
        const foyer = Math.max(0, Math.sin(Math.random() * 6.3));
        return { x: Math.random() * L, y: H + 6, vx: (Math.random() - 0.5) * 0.7, vy: -(1.8 + Math.random() * 2.2 + foyer * 1.8),
                 taille: 36 + Math.random() * 36, vie: 0, vieMax: 26 + Math.random() * 30, alpha: 0.22 + Math.random() * 0.25,
                 phase: Math.random() * 100 };
    }

    function redimensionner() {
        const r = Math.min(window.devicePixelRatio || 1, 1.5);   // 1,5 suffit pour de la fumée floue
        L = hero.clientWidth; H = hero.clientHeight;
        if (!L || !H) return;
        toile.width = L * r; toile.height = H * r;
        ctx.setTransform(r, 0, 0, r, 0, 0);
    }
    function preparer() {
        if (!TEX) {
            TEX = [1, 2, 3, 4].map(texture);
            FEU = [goutte('255,240,190', '255,190,70'), goutte('255,170,50', '255,100,20'), goutte('230,70,20', '160,30,10')];
        }
        redimensionner();
        const n = Math.round(Math.min(40, Math.max(16, L * H / 22000)));
        volutes = []; for (let i = 0; i < n; i++) volutes.push(nouvelleVolute(true));
        braises = []; for (let i = 0; i < 45; i++) braises.push(nouvelleBraise(true));
        flammes = [];
    }

    function dessiner() {
        image++;
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, L, H);

        // Fumée
        volutes.forEach(function(v) {
            souffler(v, 1, 280);
            if (vent) v.vrot += (vent.dx > 0 ? 1 : -1) * 0.002;          // la fumée tourbillonne
            v.vx *= 0.99; v.vy += (-0.35 - v.vy) * 0.006; v.vrot *= 0.995;  // puis se calme
            v.x += v.vx + Math.sin((image + v.vieMax) / 80) * 0.2; v.y += v.vy; v.rot += v.vrot; v.vie++;
            if (v.vie > v.vieMax) Object.assign(v, nouvelleVolute(false));
            const t = v.vie / v.vieMax, s = v.taille * (0.8 + t * 1.2);
            ctx.globalAlpha = v.alpha * Math.min(1, t / 0.12) * Math.min(1, (1 - t) / 0.25);
            ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.rot);
            ctx.drawImage(v.t, -s / 2, -s / 2, s, s);
            ctx.restore();
        });

        // Flammes et braises : les lumières s'additionnent
        ctx.globalCompositeOperation = 'lighter';
        const aNaitre = Math.round(L / 22);
        for (let i = 0; i < aNaitre && flammes.length < 380; i++) flammes.push(nouvelleFlamme());
        for (let i = flammes.length - 1; i >= 0; i--) {
            const f = flammes[i];
            souffler(f, 0.9, 160);
            f.vie++; f.x += f.vx + Math.sin((image + f.phase) / 5) * 0.5; f.y += f.vy; f.vy *= 0.985;
            const t = f.vie / f.vieMax;
            if (t >= 1) { flammes.splice(i, 1); continue; }
            const s = f.taille * (1 - t * 0.7);
            ctx.globalAlpha = (1 - t) * f.alpha;
            ctx.drawImage(t < 0.25 ? FEU[0] : t < 0.6 ? FEU[1] : FEU[2], f.x - s * 0.35, f.y - s * 0.9, s * 0.7, s * 1.6);
        }
        braises.forEach(function(e) {
            souffler(e, 2.5, 220); e.vx *= 0.98;
            e.vie++; e.x += e.vx + Math.sin((image + e.phase * 40) / 14) * 0.45; e.y += e.vy;
            if (e.vie > e.vieMax || e.y < -10) Object.assign(e, nouvelleBraise(false));
            ctx.globalAlpha = Math.max(0, 1 - e.vie / e.vieMax) * (0.55 + 0.45 * Math.sin(image / 3 + e.phase * 5));
            const s = e.r * 8;
            ctx.drawImage(FEU[1], e.x - s / 2, e.y - s / 2, s, s);
        });
        ctx.globalAlpha = 1;
        if (vent) { vent.dx *= 0.9; vent.dy *= 0.9; if (Math.abs(vent.dx) + Math.abs(vent.dy) < 0.3) vent = null; }
    }

    // Le doigt ou la souris sur l'accueil crée du vent (on n'empêche pas de cliquer ni de défiler)
    let dernier = null;
    hero.addEventListener('pointermove', function(e) {
        const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        if (dernier) vent = { x: x, y: y, dx: x - dernier.x, dy: y - dernier.y };
        dernier = { x: x, y: y };
    }, { passive: true });
    hero.addEventListener('pointerleave', function() { dernier = null; });
    hero.addEventListener('pointerdown', function(e) {
        const r = hero.getBoundingClientRect();
        dernier = { x: e.clientX - r.left, y: e.clientY - r.top };
        vent = { x: dernier.x, y: dernier.y, dx: 0, dy: -6 };   // un petit souffle au toucher
    }, { passive: true });

    function boucle() {
        if (!enMarche) return;
        if (visible && !document.hidden) dessiner();
        requestAnimationFrame(boucle);
    }
    function demarrer() {
        if (enMarche || moinsAnim || document.body.classList.contains('sans-animations')) return;
        enMarche = true;
        preparer();
        requestAnimationFrame(boucle);
    }

    // On ne dessine que si l'accueil est à l'écran (économise la batterie)
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function(e) { visible = e[0].isIntersecting; }).observe(hero);
    }
    window.addEventListener('resize', function() { if (enMarche) preparer(); });
    document.addEventListener('ecran:affiche', function(e) { if (e.detail === 'accueil' && enMarche) redimensionner(); });

    demarrer();
})();
