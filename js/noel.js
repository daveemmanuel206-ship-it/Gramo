// ══════════════════════════════════════════════════════════════
// MODE NOËL : neige, guirlande lumineuse, bonnet sur le logo, sapins et cadeaux sur l'accueil
//   - Bouton 🎄 dans le menu du haut, ou Profil > Réglages : active ou désactive TOUT (le choix est gardé dans le téléphone)
//   - Après chaque changement, l'appli redémarre toute seule (le panier est gardé)
//   - Visible seulement du 1er décembre au 6 janvier : tout disparaît tout seul après les fêtes
//   - Pas de neige si « Animations » est coupé dans le profil ou si le téléphone demande moins d'animations
// ══════════════════════════════════════════════════════════════
const NOEL = (function() {
    const CLE = 'gramo-noel';   // 'oui' | 'non' (rien = allumé par défaut pendant les fêtes)
    const racine = document.documentElement;
    const moinsAnim = window.matchMedia('(prefers-reduced-motion: reduce)');
    const SANS_NEIGE = ['#/truck', '#/chat'];   // écrans où la neige gênerait
    let bouton, guirlande, toile, ctx, flocons = [], image = 0, avant = 0;

    function saison() {
        const d = new Date(), mois = d.getMonth() + 1;
        return mois === 12 || (mois === 1 && d.getDate() <= 6);
    }
    function actif() {
        if (!saison()) return false;
        try { return localStorage.getItem(CLE) !== 'non'; } catch (e) { return true; }
    }

    // ---------- Guirlande : un fil qui ondule sous le menu, avec des ampoules aux couleurs GRAMO ----------
    function dessinerGuirlande() {
        const large = guirlande.parentElement.clientWidth;
        const nb = Math.max(3, Math.round(large / 130)), pas = large / nb;
        let fil = 'M0 2', ampoules = '', n = 0;
        for (let i = 0; i < nb; i++) {
            const x = i * pas;
            fil += ' Q' + (x + pas / 2) + ' 26 ' + (x + pas) + ' 2';
            for (let k = 0; k < 4; k++) {
                const t = (k + 0.5) / 4;
                const cx = (x + pas * t).toFixed(1), cy = (2 + 48 * t * (1 - t)).toFixed(1);   // point sur la courbe
                ampoules += '<g class="amp a' + (n++ % 4) + '" transform="translate(' + cx + ' ' + cy + ')">' +
                    '<circle class="halo" cy="7" r="9"/><rect x="-2" y="-1" width="4" height="4"/><ellipse cy="7" rx="3.6" ry="5"/></g>';
            }
        }
        guirlande.innerHTML = '<svg width="' + large + '" height="36" viewBox="0 0 ' + large + ' 36"><path d="' + fil + '"/>' + ampoules + '</svg>';
    }

    // ---------- Sapins et cadeaux en bas de la bannière d'accueil ----------
    function sapin(x, y, e) {   // x, y = pied du sapin ; e = échelle
        const boules = [[-20, -34, 0], [4, -30, 1], [24, -38, 3], [-10, -62, 3], [13, -66, 0], [-3, -92, 1]];
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + e + ')"><g class="trait">' +
            '<rect x="-7" y="-20" width="14" height="22" fill="#7b4a2d"/>' +
            '<path d="M-42-18Q0-8 42-18L20-52H-20Z" fill="#00854f"/>' +
            '<path d="M-33-46Q0-36 33-46L15-78H-15Z" fill="#00a86b"/>' +
            '<path d="M-23-74Q0-65 23-74L0-114Z" fill="#00c265"/>' +
            '<path d="M0-130l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#FFD600"/></g>' +
            '<path class="neige-sapin" d="M-20-50Q-8-44 0-50T19-51M-14-76Q-5-71 1-76T14-77"/>' +
            boules.map(function(b) { return '<g class="amp a' + b[2] + '"><circle cx="' + b[0] + '" cy="' + b[1] + '" r="4.2"/></g>'; }).join('') + '</g>';
    }
    function cadeau(x, y, l, h, papier, ruban) {
        const m = l / 2;
        return '<g class="trait" transform="translate(' + x + ' ' + y + ')">' +
            '<rect x="0" y="' + -h + '" width="' + l + '" height="' + h + '" rx="3" fill="' + papier + '"/>' +
            '<rect x="' + (m - 4) + '" y="' + -h + '" width="8" height="' + h + '" fill="' + ruban + '"/>' +
            '<rect x="-3" y="' + (-h - 8) + '" width="' + (l + 6) + '" height="10" rx="3" fill="' + papier + '"/>' +
            '<path d="M' + m + ' ' + (-h - 8) + 'q-16-16-14-3 1 5 14 3q16-16 14-3-1 5-14 3z" fill="' + ruban + '"/></g>';
    }
    function decorer() {
        const hero = document.querySelector('#ecran-accueil .hero');
        if (!hero) return;
        const sol = '<path class="sol" d="M0 151V134Q60 116 130 130T264 149V151Z"/>';
        const decor = document.createElement('div');
        decor.className = 'decor-noel';
        decor.setAttribute('aria-hidden', 'true');
        decor.innerHTML =
            '<svg viewBox="0 0 260 150">' + sol + sapin(56, 132, 1) + sapin(120, 136, .68) +
                cadeau(146, 142, 34, 26, '#E53935', '#FFD600') + cadeau(188, 145, 26, 18, '#FF6B35', '#fff') + '</svg>' +
            '<svg viewBox="0 0 260 150"><g transform="translate(260 0) scale(-1 1)">' + sol + sapin(50, 132, .9) + sapin(112, 135, .6) +
                cadeau(134, 141, 40, 30, '#00D166', '#E53935') + cadeau(184, 145, 28, 20, '#FFD600', '#E53935') + '</g></svg>';
        hero.appendChild(decor);
    }

    // ---------- Neige ----------
    function flocon(partout) {
        const proche = Math.random();   // 0 = loin (petit, lent), 1 = près (gros, rapide)
        return { x: Math.random() * innerWidth, y: partout ? Math.random() * innerHeight : -12, r: 1.5 + proche * 3,
            v: 22 + proche * 38, phase: Math.random() * 6.3, etoile: proche > 0.6 };
    }
    function taille() {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        toile.width = innerWidth * dpr; toile.height = innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const nb = Math.min(70, Math.round(innerWidth * innerHeight / 11000));
        flocons = Array.from({ length: nb }, function() { return flocon(true); });
    }
    function dessiner(t) {
        const dt = Math.min((t - avant) / 1000, 0.05); avant = t;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        // Blanc la nuit ; bleu glacé le jour, sinon on ne verrait rien sur le fond crème
        ctx.fillStyle = ctx.strokeStyle = racine.classList.contains('nuit') ? 'rgba(255,255,255,.8)' : 'rgba(120,175,215,.7)';
        ctx.lineWidth = 1.2;
        flocons.forEach(function(f, i) {
            f.y += f.v * dt; f.phase += dt;
            if (f.y > innerHeight + 12) f = flocons[i] = flocon(false);
            const x = f.x + Math.sin(f.phase) * 14;
            ctx.beginPath();
            if (f.etoile) {   // flocon à six branches
                for (let a = 0; a < 3; a++) {
                    const ang = a * Math.PI / 3 + f.phase * 0.3, dx = Math.cos(ang) * f.r * 1.7, dy = Math.sin(ang) * f.r * 1.7;
                    ctx.moveTo(x - dx, f.y - dy); ctx.lineTo(x + dx, f.y + dy);
                }
                ctx.stroke();
            } else { ctx.arc(x, f.y, f.r, 0, 6.3); ctx.fill(); }
        });
        image = requestAnimationFrame(dessiner);
    }
    function majNeige() {
        const ok = actif() && !document.hidden && !moinsAnim.matches &&
            !document.body.classList.contains('sans-animations') && SANS_NEIGE.indexOf(location.hash) < 0;
        toile.hidden = !ok;
        if (ok && !image) { avant = performance.now(); image = requestAnimationFrame(dessiner); }
        if (!ok && image) { cancelAnimationFrame(image); image = 0; }
    }

    function appliquer() {
        const oui = actif();
        racine.classList.toggle('noel', oui);
        bouton.hidden = !saison();
        bouton.setAttribute('aria-pressed', oui);
        bouton.title = oui ? 'Désactiver le mode Noël' : 'Activer le mode Noël';
        guirlande.hidden = !oui;
        if (oui) dessinerGuirlande();
        majNeige();
    }

    bouton = document.getElementById('btnNoel');
    guirlande = document.createElement('div');
    guirlande.className = 'guirlande';
    guirlande.setAttribute('aria-hidden', 'true');
    document.querySelector('header').appendChild(guirlande);
    toile = document.createElement('canvas');
    toile.className = 'neige';
    toile.setAttribute('aria-hidden', 'true');
    document.body.appendChild(toile);
    ctx = toile.getContext('2d');
    taille();

    // Active ou désactive tout, puis redémarre l'appli. Renvoie false si le joueur a annulé.
    function basculer() {
        if (location.hash === '#/truck' && !confirm('L’appli va redémarrer et ta partie de Food Truck en cours sera perdue. Continuer ?')) return false;
        const oui = !actif();
        try { localStorage.setItem(CLE, oui ? 'oui' : 'non'); sessionStorage.setItem('gramo-noel-message', '1'); }
        catch (e) { showToast('Impossible de garder ce réglage sur ce téléphone'); return false; }
        const voile = document.createElement('div');
        voile.className = 'noel-voile';
        voile.setAttribute('role', 'status');
        voile.innerHTML = '<b>' + (oui ? '🎄' : '👋') + '</b><span>' + (oui ? 'On installe Noël…' : 'On range les décos…') + '</span>';
        document.body.appendChild(voile);
        setTimeout(function() { location.reload(); }, 900);
        return true;
    }
    bouton.addEventListener('click', basculer);
    let largeur = innerWidth;
    window.addEventListener('resize', function() {
        // Sur téléphone, la barre d'adresse change la hauteur pendant le défilement : on ne refait tout que si la largeur change
        if (innerWidth === largeur && innerHeight <= toile.clientHeight) return;
        largeur = innerWidth; taille(); if (actif()) dessinerGuirlande();
    });
    window.addEventListener('hashchange', majNeige);
    document.addEventListener('visibilitychange', majNeige);
    moinsAnim.addEventListener('change', majNeige);
    new MutationObserver(majNeige).observe(document.body, { attributes: true, attributeFilter: ['class'] });   // réglage « Animations »
    decorer();
    appliquer();
    try {   // après un redémarrage demandé par le joueur
        if (sessionStorage.getItem('gramo-noel-message')) {
            sessionStorage.removeItem('gramo-noel-message');
            showToast(actif() ? '🎄 Joyeux Noël de la part de GRAMO !' : 'Mode Noël désactivé');
        }
    } catch (e) {}
    return { actif: actif, saison: saison, basculer: basculer };
})();
renderReglages();   // js/profil.js est chargé avant : on ajoute l'interrupteur « Mode Noël » aux réglages
