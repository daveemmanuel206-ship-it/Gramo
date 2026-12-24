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

    // ---------- La fumée ----------
    // 1) On fabrique une seule fois quelques « volutes » : des textures de fumée
    //    faites avec du bruit (comme des nuages), floues sur les bords.
    // 2) Des dizaines de volutes naissent au-dessus du grill, montent, grossissent,
    //    tournent doucement et s'effacent, comme une vraie fumée.
    // 3) Le doigt crée du vent : la fumée proche est poussée et tourbillonne.
    const VOLUTES = [];
    function bruitTexture(taille, graine) {
        // Bruit « de valeur » : une grille de nombres au hasard, lissée, sur 5 échelles
        const g = [];
        let s = graine * 9301 + 49297;
        function hasard() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
        for (let i = 0; i < 64 * 64; i++) g.push(hasard());
        function lisse(t) { return t * t * (3 - 2 * t); }
        function bruit(x, y) {
            const xi = Math.floor(x), yi = Math.floor(y), xf = lisse(x - xi), yf = lisse(y - yi);
            const v = function(a, b) { return g[((b & 63) * 64) + (a & 63)]; };
            const h = v(xi, yi) + (v(xi + 1, yi) - v(xi, yi)) * xf;
            const b = v(xi, yi + 1) + (v(xi + 1, yi + 1) - v(xi, yi + 1)) * xf;
            return h + (b - h) * yf;
        }
        const c = document.createElement('canvas');
        c.width = c.height = taille;
        const cx = c.getContext('2d'), img = cx.createImageData(taille, taille), d = img.data;
        for (let y = 0; y < taille; y++) for (let x = 0; x < taille; x++) {
            let n = 0, amp = 0.5, f = 3 / taille;
            for (let o = 0; o < 5; o++) { n += bruit(x * f + graine * 7, y * f) * amp; amp *= 0.5; f *= 2; }
            const dx = (x - taille / 2) / (taille / 2), dy = (y - taille / 2) / (taille / 2);
            const bord = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));           // rond, flou sur les bords
            const a = Math.max(0, (n - 0.32) * 1.9) * bord * bord;
            const i = (y * taille + x) * 4;
            const clair = 205 + n * 50;                                             // gris chaud, plus clair au cœur
            d[i] = clair; d[i + 1] = clair - 8; d[i + 2] = clair - 18; d[i + 3] = Math.min(255, a * 255);
        }
        cx.putImageData(img, 0, 0);
        return c;
    }

    let braises = [], vent = null, feu = [];
    // Trois « gouttes de lumière » floues (jaune, orange, rouge), préparées une seule fois
    const FEU = [['255,240,190', '255,190,70'], ['255,170,50', '255,100,20'], ['230,70,20', '160,30,10']].map(function(c) {
        const k = document.createElement('canvas'); k.width = k.height = 64;
        const kc = k.getContext('2d'), g = kc.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(' + c[0] + ',0.9)');
        g.addColorStop(0.4, 'rgba(' + c[1] + ',0.45)');
        g.addColorStop(1, 'rgba(' + c[1] + ',0)');
        kc.fillStyle = g; kc.fillRect(0, 0, 64, 64);
        return k;
    });
    function nouvelleFlamme() {
        // plus de flammes à certains endroits (les « foyers »), comme un vrai grill
        const foyer = Math.sin(Math.random() * Math.PI * 2);
        return {
            x: Math.random() * L,
            y: H + 8,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -(2.4 + Math.random() * 2.8 + Math.max(0, foyer) * 2.2),
            taille: 46 + Math.random() * 46,
            vie: 0,
            vieMax: 30 + Math.random() * 38,
            alpha: 0.28 + Math.random() * 0.3,
            phase: Math.random() * 100,
        };
    }
    function creerBouffees() {
        if (!VOLUTES.length) for (let k = 0; k < 5; k++) {
            const v = bruitTexture(128, k + 1);
            // une copie plus grise, préparée une seule fois (plus rapide que de l'assombrir à chaque image)
            const sombre = document.createElement('canvas'); sombre.width = sombre.height = 128;
            const sc = sombre.getContext('2d'); sc.drawImage(v, 0, 0);
            sc.globalCompositeOperation = 'source-atop'; sc.fillStyle = 'rgba(70,60,52,0.55)'; sc.fillRect(0, 0, 128, 128);
            VOLUTES.push({ clair: v, sombre: sombre });
        }
        const n = Math.round(Math.min(130, Math.max(60, L * H / 7500)));
        bouffees = [];
        for (let i = 0; i < n; i++) bouffees.push(nouvelleBouffee(true));
        braises = [];
        for (let i = 0; i < 70; i++) braises.push(nouvelleBraise(true));
    }
    function nouvelleBouffee(partout) {
        const taille = 160 + Math.random() * 200;
        const vy = -(0.45 + Math.random() * 0.55);
        // durée de vie : le temps de monter du grill jusqu'en haut de l'écran
        const vieMax = (H + taille * 1.6) / -vy * (0.85 + Math.random() * 0.4);
        const vie = partout ? Math.random() * vieMax : 0;
        return {
            x: Math.random() * L,
            y: H + taille * 0.2 + vy * vie,      // au départ, déjà répartie sur tout l'écran
            vx: (Math.random() - 0.5) * 0.3,
            vy: vy,
            taille: taille,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.004,
            vie: vie,
            vieMax: vieMax,
            alpha: 0.7 + Math.random() * 0.3,
            sombre: Math.random() < 0.3,                           // quelques volutes plus grises
            v: VOLUTES[Math.floor(Math.random() * VOLUTES.length)],   // { clair, sombre }
        };
    }
    function nouvelleBraise(partout) {
        return {
            x: Math.random() * L,
            y: partout ? H * (0.4 + Math.random() * 0.6) : H + 10,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -(0.8 + Math.random() * 1.8),
            r: Math.random() < 0.15 ? 2.5 + Math.random() * 2 : 0.8 + Math.random() * 1.8,   // quelques grosses
            vie: 0, vieMax: 140 + Math.random() * 200,
            phase: Math.random() * 10,
        };
    }

    function dessiner() {
        // Fond : fumée épaisse, avec la lueur des braises en bas qui vacille
        const lueur = 0.85 + Math.sin(image / 9) * 0.06 + Math.sin(image / 3.7) * 0.04;
        const fond = ctx.createLinearGradient(0, 0, 0, H);
        fond.addColorStop(0, '#5a524b');
        fond.addColorStop(0.6, '#6a5a4e');
        fond.addColorStop(1, 'rgb(' + Math.round(170 * lueur) + ',' + Math.round(78 * lueur) + ',28)');
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.fillStyle = fond;
        ctx.fillRect(0, 0, L, H);

        // Les volutes de fumée
        bouffees.forEach(function(b) {
            if (!moinsAnim) {
                // le vent du doigt pousse la fumée proche
                if (vent) {
                    const dx = b.x - vent.x, dy = b.y - vent.y, dist = Math.hypot(dx, dy), rayon = 220;
                    if (dist < rayon) {
                        const force = (1 - dist / rayon);
                        b.vx += vent.dx * 0.05 * force + (dx / (dist || 1)) * 0.25 * force;
                        b.vy += vent.dy * 0.05 * force + (dy / (dist || 1)) * 0.25 * force;
                        b.vrot += (vent.dx > 0 ? 1 : -1) * 0.0015 * force;
                    }
                }
                b.vx *= 0.985; b.vrot *= 0.995;
                b.vy += (-(0.5) - b.vy) * 0.01;                  // revient doucement vers la montée normale
                b.x += b.vx + Math.sin((image + b.vieMax) / 70) * 0.25;
                b.y += b.vy * (1 + souffle * 16);
                b.rot += b.vrot;
                b.vie++;
                if (b.vie > b.vieMax || b.y < -b.taille * 1.5) Object.assign(b, nouvelleBouffee(false));
            }
            const t = b.vie / b.vieMax;                                    // 0 = naissance, 1 = fin
            const apparition = Math.min(1, t / 0.12), disparition = Math.min(1, (1 - t) / 0.2);
            const s = b.taille * (0.8 + t * 1.3) * (1 + souffle * 0.8);    // elle grossit en montant
            ctx.globalAlpha = b.alpha * apparition * disparition;
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(b.rot);
            ctx.drawImage(b.sombre ? b.v.sombre : b.v.clair, -s / 2, -s / 2, s, s);
            ctx.restore();
        });
        ctx.globalAlpha = 1;

        // Les flammes du grill, en bas : des centaines de petites « particules de feu »
        // qui naissent blanches-jaunes, montent vite, rétrécissent et virent à l'orange puis au rouge.
        // Mélangées en mode « lighter » (les lumières s'additionnent), elles forment de vraies flammes.
        ctx.globalCompositeOperation = 'lighter';
        if (!moinsAnim) {
            const aNaitre = Math.round(L / 16 * Math.max(0, 1 - souffle));
            for (let i = 0; i < aNaitre && feu.length < 520; i++) feu.push(nouvelleFlamme());
        }
        for (let i = feu.length - 1; i >= 0; i--) {
            const f = feu[i];
            if (!moinsAnim) {
                f.vie++;
                f.x += f.vx + Math.sin((image + f.phase) / 5) * 0.6;
                f.y += f.vy;
                f.vy *= 0.985;
            }
            const t = f.vie / f.vieMax;
            if (t >= 1) { feu.splice(i, 1); continue; }
            const sprite = t < 0.25 ? FEU[0] : t < 0.6 ? FEU[1] : FEU[2];   // jaune → orange → rouge
            const s = f.taille * (1 - t * 0.7);
            ctx.globalAlpha = (1 - t) * f.alpha;
            ctx.drawImage(sprite, f.x - s * 0.35, f.y - s * 0.9, s * 0.7, s * 1.6);   // étirée en hauteur
        }
        ctx.globalAlpha = 1;
        // la lueur chaude au-dessus des flammes
        const lueurFeu = ctx.createLinearGradient(0, H, 0, H - 220);
        lueurFeu.addColorStop(0, 'rgba(255,110,30,' + (0.35 * lueur) + ')');
        lueurFeu.addColorStop(1, 'rgba(255,110,30,0)');
        ctx.globalAlpha = Math.max(0, 1 - souffle);
        ctx.fillStyle = lueurFeu;
        ctx.fillRect(0, H - 220, L, 220);
        ctx.globalAlpha = 1;

        // Les braises : petites étincelles orange qui montent en scintillant
        ctx.globalCompositeOperation = 'lighter';
        braises.forEach(function(e) {
            if (!moinsAnim) {
                e.vie++;
                e.x += e.vx + Math.sin((image + e.phase * 40) / 14) * 0.5;
                e.y += e.vy * (1 + souffle * 6);
                if (e.vie > e.vieMax || e.y < -10) Object.assign(e, nouvelleBraise(false));
            }
            const t = e.vie / e.vieMax;
            const scintille = 0.55 + 0.45 * Math.sin(image / 3 + e.phase * 5);
            ctx.globalAlpha = Math.max(0, (1 - t)) * scintille;
            const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
            g.addColorStop(0, 'rgba(255,230,150,1)');
            g.addColorStop(0.3, 'rgba(255,130,40,0.8)');
            g.addColorStop(1, 'rgba(255,80,20,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 4, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
        if (vent) { vent.dx *= 0.8; vent.dy *= 0.8; if (Math.abs(vent.dx) + Math.abs(vent.dy) < 0.2) vent = null; }

        // Là où le doigt est passé, la fumée disparaît
        ctx.globalCompositeOperation = 'destination-out';
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(masque, 0, 0, L, H);

        // À la fin : tout s'envole et devient transparent
        if (souffle > 0) {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.globalAlpha = Math.min(1, souffle * souffle);
            ctx.fillRect(0, 0, L, H);
            ctx.globalAlpha = 1;
        }
    }

    function boucle() {
        if (fini) return;
        image++;
        if (souffle > 0) souffle += 0.018;   // ~1 s : la fumée s'envole lentement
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
        if (dernierPoint) vent = { x: x, y: y, dx: (p.x - dernierPoint.x) * ECHELLE_MASQUE, dy: (p.y - dernierPoint.y) * ECHELLE_MASQUE };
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

    // Grésillement de viande sur le grill, fabriqué en code (pas de fichier son).
    // On mélange : le « pschhh » quand la viande touche le grill, le grésillement continu,
    // des milliers de petits crépitements, quelques gros « pop » de gras, et le feu en dessous.
    let sonGrill = null;   // le son en cours (pour ne pas le lancer deux fois, ou le couper)
    function griller() {
        if (sonGrill) return;
        try {
            const A = window.AudioContext || window.webkitAudioContext;
            const ac = new A(), duree = 10, sr = ac.sampleRate, n = Math.floor(sr * duree);
            const tampon = ac.createBuffer(2, n, sr);                 // stéréo : le son entoure
            for (let canal = 0; canal < 2; canal++) {
                const s = tampon.getChannelData(canal);
                // 1) Grésillement continu, qui « frémit » (volume qui varie vite au hasard)
                let fremit = 0.6, cible = 0.6;
                for (let i = 0; i < n; i++) {
                    if (i % 400 === 0) cible = 0.35 + Math.random() * 0.65;
                    fremit += (cible - fremit) * 0.004;
                    const t = i / sr;
                    const pschhh = t < 1.2 ? 1 + 2.2 * Math.exp(-t * 3) : 1;   // gros souffle au début
                    s[i] = (Math.random() * 2 - 1) * 0.1 * fremit * pschhh;
                }
                // 2) Petits crépitements : très nombreux au début, puis moins
                function pop(debut, amp, freq, tau) {
                    const longueur = Math.min(n - debut, Math.floor(tau * 6));
                    const w = 2 * Math.PI * freq / sr;
                    for (let j = 0; j < longueur; j++) s[debut + j] += amp * Math.exp(-j / tau) * Math.sin(w * j);
                }
                let t = 0;
                while (t < duree) {
                    const densite = 140 + 900 * Math.exp(-t * 1.1);     // crépitements par seconde
                    t += -Math.log(1 - Math.random()) / densite;
                    const a = Math.pow(Math.random(), 3) * 0.55;
                    pop(Math.floor(t * sr), a * (Math.random() < 0.5 ? -1 : 1), 2500 + Math.random() * 5000, 8 + Math.random() * 40);
                }
                // 3) Gros « pop » de gras qui éclate
                for (let k = 0; k < 26; k++) {
                    const quand = Math.pow(Math.random(), 1.6) * (duree - 0.5);
                    pop(Math.floor(quand * sr), 0.5 + Math.random() * 0.4, 700 + Math.random() * 1400, 90 + Math.random() * 200);
                }
            }
            const source = ac.createBufferSource(); source.buffer = tampon;
            const coupeGraves = ac.createBiquadFilter(); coupeGraves.type = 'highpass'; coupeGraves.frequency.value = 900;
            const brillance = ac.createBiquadFilter(); brillance.type = 'peaking'; brillance.frequency.value = 5500; brillance.gain.value = 5; brillance.Q.value = 0.8;

            // 4) Le feu en dessous : un grondement grave et doux
            const feuT = ac.createBuffer(1, n, sr), f = feuT.getChannelData(0);
            let dernier = 0;
            for (let i = 0; i < n; i++) { dernier = dernier * 0.985 + (Math.random() * 2 - 1) * 0.015; f[i] = dernier * 6; }
            const feu = ac.createBufferSource(); feu.buffer = feuT;
            const feuGraves = ac.createBiquadFilter(); feuGraves.type = 'lowpass'; feuGraves.frequency.value = 260;
            const feuVol = ac.createGain(); feuVol.gain.value = 0.8;

            // Volume général : attaque franche, ça grille fort, puis ça s'éteint doucement
            const volume = ac.createGain(), now = ac.currentTime;
            volume.gain.setValueAtTime(0.0001, now);
            volume.gain.exponentialRampToValueAtTime(1.6, now + 0.05);
            volume.gain.setValueAtTime(1.6, now + 2);
            volume.gain.exponentialRampToValueAtTime(1.1, now + 6);
            volume.gain.exponentialRampToValueAtTime(0.0001, now + duree);
            const limiteur = ac.createDynamicsCompressor();           // évite que ça sature
            limiteur.threshold.value = -8; limiteur.ratio.value = 8;
            const sortie = ac.createGain(); sortie.gain.value = 1.4;   // plus fort après le limiteur

            source.connect(coupeGraves); coupeGraves.connect(brillance); brillance.connect(volume);
            feu.connect(feuGraves); feuGraves.connect(feuVol); feuVol.connect(volume);
            volume.connect(limiteur); limiteur.connect(sortie); sortie.connect(ac.destination);
            source.start(); feu.start();
            sonGrill = { couper: function() {
                // « Entrer sans le son » : on éteint doucement en 0,3 s
                const m = ac.currentTime;
                volume.gain.cancelScheduledValues(m);
                volume.gain.setValueAtTime(Math.max(0.0001, volume.gain.value), m);
                volume.gain.exponentialRampToValueAtTime(0.0001, m + 0.3);
            } };
            setTimeout(function() { ac.close && ac.close(); }, (duree + 0.5) * 1000);
        } catch (e) { /* pas de son possible : tant pis */ }
    }

    function entrer(avecSon) {
        if (souffle > 0 || fini) return;
        try {
            sessionStorage.setItem('gramo-entree', '1');
            if (avecSon !== null) localStorage.setItem('gramo-son', avecSon ? '1' : '0');
        } catch (e) {}
        if (avecSon) griller();
        else if (avecSon === false && sonGrill) sonGrill.couper();
        ecran.classList.add('part');
        if (moinsAnim) { terminer(); return; }
        souffle = 0.01;   // la boucle fait s'envoler la fumée, puis appelle terminer()
        setTimeout(function() { if (!fini) terminer(); }, 2000);   // sécurité si l'animation est en pause
    }

    function terminer() {
        fini = true;
        ecran.classList.add('hide');
        setTimeout(function() { ecran.remove(); }, 700);
        document.dispatchEvent(new CustomEvent('entree:finie'));
    }

    // Doigt ou souris
    toile.addEventListener('pointerdown', function(e) {
        dernierPoint = null; effacer(e.clientX, e.clientY);
        // Toucher la fumée allume le grill (sauf si on a choisi « sans le son » avant)
        let sonCoupe = false;
        try { sonCoupe = localStorage.getItem('gramo-son') === '0'; } catch (err) {}
        if (!sonCoupe) griller();
    });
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
