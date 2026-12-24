// ══════════════════════════════════════════════════════════════
// ÉCRAN D'ENTRÉE : la fumée du grill cache l'accueil, on la chasse avec le doigt.
// Tout est dessiné en code (aucune image à télécharger) : léger pour les forfaits mobiles.
// Une seule fois par visite : en revenant dans la même session, on entre directement.
// ══════════════════════════════════════════════════════════════
(function() {
    const ecran = document.getElementById('splash');
    const toile = document.getElementById('entreeFumee');
    if (!ecran || !toile) return;
    window.entreeActive = true;   // dit à app.js de ne pas fermer l'écran tout seul

    // Déjà entré pendant cette visite : on ne remontre pas l'écran
    let dejaVu = false;
    try { dejaVu = sessionStorage.getItem('gramo-entree') === '1'; } catch (e) {}
    if (dejaVu) { ecran.remove(); return; }

    const moinsAnim = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = toile.getContext('2d');
    const ECHELLE_MASQUE = 8;                      // le masque est 8 fois plus petit : rapide et naturellement flou
    const masque = document.createElement('canvas');
    const mctx = masque.getContext('2d');
    let L = 0, H = 0, bouffees = [], fini = false, souffle = 0, image = 0, dernierPoint = null;

    function redimensionner() {
        const r = Math.min(window.devicePixelRatio || 1, 2);
        L = window.innerWidth; H = window.innerHeight;
        toile.width = L * r; toile.height = H * r;
        ctx.setTransform(r, 0, 0, r, 0, 0);
        const ancien = masque.width ? mctx.getImageData(0, 0, masque.width, masque.height) : null;
        masque.width = Math.ceil(L / ECHELLE_MASQUE); masque.height = Math.ceil(H / ECHELLE_MASQUE);
        if (ancien) mctx.putImageData(ancien, 0, 0);
    }

    // Des bouffées de fumée qui montent doucement, du gris chaud au blanc
    function creerBouffees() {
        const n = Math.round(Math.min(46, Math.max(24, L * H / 26000)));
        bouffees = [];
        for (let i = 0; i < n; i++) bouffees.push(nouvelleBouffee(true));
    }
    function nouvelleBouffee(partout) {
        const rayon = 90 + Math.random() * 160;
        return {
            x: Math.random() * L,
            y: partout ? Math.random() * H : H + rayon,
            r: rayon,
            vy: 0.15 + Math.random() * 0.35,
            vx: (Math.random() - 0.5) * 0.25,
            teinte: 200 + Math.random() * 45,          // de gris chaud à presque blanc
            alpha: 0.35 + Math.random() * 0.35,
        };
    }

    function dessiner() {
        // Fond : fumée épaisse, avec la lueur orange des braises en bas
        const fond = ctx.createLinearGradient(0, 0, 0, H);
        fond.addColorStop(0, '#3a332d');
        fond.addColorStop(0.65, '#5a4a3e');
        fond.addColorStop(1, '#a8501f');
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.fillStyle = fond;
        ctx.fillRect(0, 0, L, H);

        bouffees.forEach(function(b) {
            if (!moinsAnim) {
                b.y -= b.vy * (1 + souffle * 18);
                b.x += b.vx + Math.sin((image + b.r) / 90) * 0.15;
                if (b.y < -b.r) Object.assign(b, nouvelleBouffee(false));
            }
            const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
            const c = Math.round(b.teinte);
            g.addColorStop(0, 'rgba(' + c + ',' + (c - 6) + ',' + (c - 14) + ',' + b.alpha + ')');
            g.addColorStop(1, 'rgba(' + c + ',' + (c - 6) + ',' + (c - 14) + ',0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        });

        // Là où le doigt est passé, la fumée disparaît
        ctx.globalCompositeOperation = 'destination-out';
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(masque, 0, 0, L, H);

        // À la fin : tout s'envole et devient transparent
        if (souffle > 0) {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.globalAlpha = Math.min(1, souffle);
            ctx.fillRect(0, 0, L, H);
            ctx.globalAlpha = 1;
        }
    }

    function boucle() {
        if (fini) return;
        image++;
        if (souffle > 0) souffle += 0.045;
        dessiner();
        if (souffle >= 1) { terminer(); return; }
        if (image % 15 === 0 && souffle === 0 && partDegagee() > 0.42) entrer(null);
        requestAnimationFrame(boucle);
    }

    // Une trace douce sur le masque, et une ligne continue entre deux positions du doigt
    function effacer(x, y) {
        const p = { x: x / ECHELLE_MASQUE, y: y / ECHELLE_MASQUE };
        const pas = dernierPoint ? Math.ceil(Math.hypot(p.x - dernierPoint.x, p.y - dernierPoint.y) / 2) : 1;
        for (let i = 1; i <= pas; i++) {
            const t = i / pas;
            const cx = dernierPoint ? dernierPoint.x + (p.x - dernierPoint.x) * t : p.x;
            const cy = dernierPoint ? dernierPoint.y + (p.y - dernierPoint.y) * t : p.y;
            const r = 70 / ECHELLE_MASQUE;
            const g = mctx.createRadialGradient(cx, cy, 0, cx, cy, r);
            g.addColorStop(0, 'rgba(0,0,0,0.9)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            mctx.fillStyle = g;
            mctx.beginPath(); mctx.arc(cx, cy, r, 0, Math.PI * 2); mctx.fill();
        }
        dernierPoint = p;
        ecran.classList.add('touche');   // cache la petite main d'aide
        if (moinsAnim) dessiner();
    }

    // Quelle part de l'écran est dégagée ? (on regarde le petit masque, c'est rapide)
    function partDegagee() {
        const d = mctx.getImageData(0, 0, masque.width, masque.height).data;
        let vide = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 140) vide++;
        return vide / (d.length / 4);
    }

    // Petit grésillement de grill, fabriqué en code (pas de fichier son)
    function griller() {
        try {
            const A = window.AudioContext || window.webkitAudioContext;
            const ac = new A(), duree = 2.4;
            const tampon = ac.createBuffer(1, ac.sampleRate * duree, ac.sampleRate);
            const s = tampon.getChannelData(0);
            for (let i = 0; i < s.length; i++) {
                const crepite = Math.random() < 0.0025 ? (Math.random() * 2 - 1) * 0.9 : 0;
                s[i] = (Math.random() * 2 - 1) * 0.22 + crepite;
            }
            const source = ac.createBufferSource(); source.buffer = tampon;
            const filtre = ac.createBiquadFilter(); filtre.type = 'highpass'; filtre.frequency.value = 2200;
            const volume = ac.createGain();
            volume.gain.setValueAtTime(0.0001, ac.currentTime);
            volume.gain.exponentialRampToValueAtTime(0.5, ac.currentTime + 0.15);
            volume.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duree);
            source.connect(filtre); filtre.connect(volume); volume.connect(ac.destination);
            source.start();
        } catch (e) { /* pas de son possible : tant pis */ }
    }

    function entrer(avecSon) {
        if (souffle > 0 || fini) return;
        try {
            sessionStorage.setItem('gramo-entree', '1');
            if (avecSon !== null) localStorage.setItem('gramo-son', avecSon ? '1' : '0');
        } catch (e) {}
        if (avecSon) griller();
        ecran.classList.add('part');
        if (moinsAnim) { terminer(); return; }
        souffle = 0.01;   // la boucle fait s'envoler la fumée, puis appelle terminer()
        setTimeout(function() { if (!fini) terminer(); }, 1200);   // sécurité si l'animation est en pause
    }

    function terminer() {
        fini = true;
        ecran.classList.add('hide');
        setTimeout(function() { ecran.remove(); }, 700);
        document.dispatchEvent(new CustomEvent('entree:finie'));
    }

    // Doigt ou souris
    toile.addEventListener('pointerdown', function(e) { dernierPoint = null; effacer(e.clientX, e.clientY); });
    toile.addEventListener('pointermove', function(e) {
        if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) effacer(e.clientX, e.clientY);
    });
    toile.addEventListener('pointerup', function() { dernierPoint = null; });
    toile.addEventListener('pointerleave', function() { dernierPoint = null; });
    ecran.addEventListener('click', function(e) {
        const b = e.target.closest('[data-entree]');
        if (b) entrer(b.dataset.entree === 'son');
    });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape') entrer(null); });
    window.addEventListener('resize', function() { redimensionner(); if (moinsAnim) dessiner(); });

    redimensionner();
    creerBouffees();
    if (moinsAnim) dessiner(); else requestAnimationFrame(boucle);
})();
