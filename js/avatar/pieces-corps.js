// PIÈCES : onglets, corps, peau, poses, expressions, fond
// (repère 200 × 360 pour le corps ; repère "tête" 120 × 140 pour les expressions)

// ── Les onglets de l'éditeur, dans l'ordre d'affichage ──────────
AV.onglet('corps', 'Corps', '🧍');
AV.onglet('visage', 'Visage', '🙂');
AV.onglet('cheveux', 'Cheveux', '💇');
AV.onglet('yeux', 'Yeux', '👁️');
AV.onglet('bouche', 'Bouche', '👄');
AV.onglet('barbe', 'Barbe', '🧔');
AV.onglet('maquillage', 'Maquillage', '💄');
AV.onglet('hauts', 'Hauts', '👕');
AV.onglet('bas', 'Bas', '👖');
AV.onglet('chaussures', 'Chaussures', '👟');
AV.onglet('accessoires', 'Accessoires', '🕶️');
AV.onglet('expressions', 'Expressions', '😄');
AV.onglet('tenues', 'Tenues complètes', '👨‍🍳');
AV.onglet('fond', 'Fond', '🎨');

// ── Groupes : Corps ─────────────────────────────────────────────
AV.groupe({ cle: 'presentation', onglet: 'corps', label: 'Présentation', type: 'style', choix: liste('masculin=Masculine|feminin=Féminine|androgyne=Androgyne') });
AV.groupe({ cle: 'taille', onglet: 'corps', label: 'Taille', type: 'style', choix: liste('petit=Petite|moyen=Moyenne|grand=Grande') });
AV.groupe({ cle: 'corpulence', onglet: 'corps', label: 'Corpulence', type: 'style', choix: liste('mince=Mince|athletique=Athlétique|normale=Normale|corpulente=Corpulente') });
AV.groupe({ cle: 'epaules', onglet: 'corps', label: 'Épaules', type: 'style', choix: liste('etroites=Étroites|normales=Normales|larges=Larges') });
AV.groupe({ cle: 'cou', onglet: 'corps', label: 'Cou', type: 'style', choix: liste('court=Court|normal=Normal|long=Long') });
AV.groupe({ cle: 'largeurCou', onglet: 'corps', label: 'Épaisseur du cou', type: 'curseur', min: 0.75, max: 1.35, pas: 0.05 });
AV.groupe({ cle: 'tailleTete', onglet: 'corps', label: 'Taille de la tête', type: 'curseur', min: 0.88, max: 1.14, pas: 0.02 });
AV.groupe({ cle: 'peau', onglet: 'corps', label: 'Couleur de peau', type: 'couleur', perso: true, choix: PALETTE_PEAU });

// ── Groupes : Expressions & poses ───────────────────────────────
AV.groupe({ cle: 'expression', onglet: 'expressions', label: 'Expression', type: 'style',
    choix: liste('aucune=Mes réglages|heureux=😊 Heureux|triste=😢 Triste|colere=😠 En colère|surpris=😮 Surpris|fatigue=😴 Fatigué|amoureux=😍 Amoureux|mdr=🤣 Mort de rire|confus=😕 Confus|affame=🤤 Affamé|enthousiaste=🤩 Enthousiaste|timide=😳 Timide|degoute=🤢 Dégoûté') });
AV.groupe({ cle: 'pose', onglet: 'expressions', label: 'Pose', type: 'style',
    choix: liste('repos=Bras le long du corps|hanches=Mains sur les hanches|croises=Bras croisés|pouce=👍 Pouce levé|paix=✌️ Signe de paix|salut=👋 Salutation|leves=🙌 Bras levés|manger=🍔 En train de manger|boire=🥤 En train de boire|cuisiner=🍳 En train de cuisiner|servir=🍽️ Servir un client') });

// ── Groupes : Fond ──────────────────────────────────────────────
AV.groupe({ cle: 'fond', onglet: 'fond', label: 'Couleur du fond', type: 'couleur', perso: true,
    choix: liste('#FFD600=Jaune|#FF6B2B=Orange|#00D166=Vert|#2962FF=Bleu|#FF4E8B=Rose|#00E5FF=Cyan|#8B5CF6=Violet|#1A1A2E=Nuit|#FFF1DD=Crème') });
AV.groupe({ cle: 'decor', onglet: 'fond', label: 'Décor', type: 'style', choix: liste('uni=Uni|rayures=Rayures|confettis=Confettis|rayons=Rayons') });

// ═════════════════ DESSINS ═════════════════

// Ombre au sol, sous les pieds
AV.dessin.ombre = function(P) {
    return '<ellipse cx="100" cy="' + (P.cheville + 12) + '" rx="' + (P.H + 18) + '" ry="5" fill="#000" opacity="0.15"/>';
};

// Une jambe = un galbe fluide (large à la cuisse, fin à la cheville),
// avec un renflement doux au niveau du mollet plutôt que des bords droits.
function formeJambe(cx, haut, bas, largeHaut, largeBas) {
    const a = largeHaut / 2, b = largeBas / 2;
    const mi = (haut + bas) / 2;
    return '<path d="M' + (cx - a) + ' ' + haut + ' L' + (cx + a) + ' ' + haut +
        ' Q' + (cx + a + 6) + ' ' + mi + ' ' + (cx + b) + ' ' + bas +
        ' Q' + cx + ' ' + (bas + b) + ' ' + (cx - b) + ' ' + bas +
        ' Q' + (cx - a - 6) + ' ' + mi + ' ' + (cx - a) + ' ' + haut + ' Z"/>';
}
AV.formeJambe = formeJambe;

AV.dessin.jambes = function(c, P) {
    const formes = P.xJambes.map(function(x) {
        return formeJambe(x, P.hanche - 12, P.cheville, P.jambe, 13);
    }).join('');
    let svg = silhouette(formes, c.peau);
    if (c.tatouages.includes('jambes')) {
        const x = P.xJambes[1], y = P.cheville - 30;
        svg += '<path d="M' + (x - 3) + ' ' + y + ' l3 -6 l3 6 l-3 6 Z M' + (x - 4) + ' ' + (y + 12) + ' h8" fill="none" stroke="#1A1A2E" stroke-width="1.6" opacity="0.75"/>';
    }
    return svg;
};

// Le cou : un tube de peau SANS trait en haut ni en bas (seulement sur les côtés),
// qui descend sous le col ; une ombre douce sous le menton lui donne du relief.
AV.dessin.cou = function(c, P) {
    const a = P.cou, x1 = 100 - a, x2 = 100 + a;
    const gid = 'ombreCou' + (++AV.uid);   // dégradé : l'ombre s'efface peu à peu, sans bord net
    return '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>' +
        '<rect x="' + x1 + '" y="110" width="' + (2 * a) + '" height="' + (P.T - 86) + '" fill="' + c.peau + '"/>' +
        '<rect x="' + x1 + '" y="124" width="' + (2 * a) + '" height="16" fill="url(#' + gid + ')"/>' +
        '<path d="M' + x1 + ' 110 L' + x1 + ' ' + (P.T + 2) + ' M' + x2 + ' 110 L' + x2 + ' ' + (P.T + 2) + '" stroke="' + NOIR + '" stroke-width="3" stroke-linecap="round"/>' +
        (c.tatouages.includes('cou')
            ? '<path d="M106 ' + (P.T - 18) + ' l3 -5 l3 5 l-3 5 Z" fill="none" stroke="#1A1A2E" stroke-width="1.5" opacity="0.8"/>' : '');
};

// Forme du torse : épaules arrondies → taille → hanches, en une courbe continue
// (plus de coins francs à la taille/aux hanches, pour une silhouette fluide,
// façon Bitmoji/Memoji, plutôt qu'un hexagone anguleux).
function formeTorse(P, allonge) {
    const E = P.E, W = P.W, H = P.H, T = P.T;
    const bas = P.hanche + (allonge || 0);
    const Hb = H + (allonge ? allonge * 0.12 : 0);
    const taille = T + 58;
    const mi = taille + (bas - taille) * 0.5;
    return '<path d="M' + (100 - E) + ' ' + (T + 13) + ' Q' + (100 - E) + ' ' + T + ' ' + (100 - E + 14) + ' ' + T +
        ' L' + (100 + E - 14) + ' ' + T + ' Q' + (100 + E) + ' ' + T + ' ' + (100 + E) + ' ' + (T + 13) +
        ' Q' + (100 + W + 16) + ' ' + (taille - 12) + ' ' + (100 + W + 2) + ' ' + taille +
        ' Q' + (100 + Hb + 12) + ' ' + mi + ' ' + (100 + Hb) + ' ' + bas +
        ' Q100 ' + (bas + 11) + ' ' + (100 - Hb) + ' ' + bas +
        ' Q' + (100 - Hb - 12) + ' ' + mi + ' ' + (100 - W - 2) + ' ' + taille +
        ' Q' + (100 - W - 16) + ' ' + (taille - 12) + ' ' + (100 - E) + ' ' + (T + 13) + ' Z"/>';
}
AV.formeTorse = formeTorse;

// Le torse "nu" (visible sous un débardeur ou un décolleté).
// Le haut du contour ne doit pas barrer le cou : on le recouvre de peau entre les deux côtés du cou.
AV.dessin.torse = function(c, P) {
    return silhouette(formeTorse(P), c.peau) +
        '<rect x="' + (100 - P.cou + 1.5) + '" y="' + (P.T - 4) + '" width="' + (2 * P.cou - 3) + '" height="10" fill="' + c.peau + '"/>';
};

// Encolure d'un haut : la peau du cou continue SANS trait jusqu'au bord du col,
// et seul le bord du col est tracé (plus de ligne noire qui coupe le cou en deux).
// forme : 'rond' ou 'v' ; prof : profondeur du col
AV.encolure = function(c, P, forme, prof) {
    const T = P.T, a = P.cou + 1, x1 = 100 - a, x2 = 100 + a;
    const vers = function(x) {
        return forme === 'v' ? ' L100 ' + (T + prof) + ' L' + x + ' ' + T : ' Q100 ' + (T + 2 * prof) + ' ' + x + ' ' + T;
    };
    return '<path d="M' + (x1 + 2.5) + ' ' + (T - 4) + ' L' + (x2 - 2.5) + ' ' + (T - 4) + ' L' + x2 + ' ' + T + vers(x1) + ' Z" fill="' + c.peau + '"/>' +
        '<path d="M' + x1 + ' ' + T + vers(x2) + '" fill="none" stroke="' + NOIR + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
};

// ── Poses : chaque bras = 3 points (épaule, coude, main) ────────
AV.posePoints = function(c, P) {
    const E = P.E, T = P.T, W = P.W;
    // Le bord extérieur du bras prolonge exactement la ligne de l'épaule
    const epaule = function(s) { return [100 + s * (E - P.m / 2 - 1), T + 12]; };
    const repos = function(s) { return [epaule(s), [100 + s * (E + 3), T + 54], [100 + s * (E + 5), T + 96]]; };
    const deux = {
        repos: repos,
        hanches: function(s) { return [epaule(s), [100 + s * (E + 24), T + 46], [100 + s * (W + 8), T + 80]]; },
        leves: function(s) { return [epaule(s), [100 + s * (E + 14), T - 34], [100 + s * (E + 20), T - 78]]; },
        croises: function(s) { return [epaule(s), [100 + s * (E + 1), T + 52], [100 - s * (E - 16), T + 46]]; },
    };
    if (deux[c.pose]) return { g: deux[c.pose](-1), d: deux[c.pose](1) };

    // Poses à un bras : le bras droit (côté droit de l'image) bouge, l'autre reste au repos
    const D = epaule(1);
    const droit = {
        salut:    [D, [100 + E + 28, T + 22], [100 + E + 20, T - 36]],
        pouce:    [D, [100 + E + 6, T + 58], [100 + E - 16, T + 44]],
        paix:     [D, [100 + E + 24, T + 30], [100 + E + 12, T - 26]],
        manger:   [D, [100 + E + 8, T + 52], [119, 124]],
        boire:    [D, [100 + E + 8, T + 52], [119, 124]],
        cuisiner: [D, [100 + E + 16, T + 50], [100 + E + 2, T + 64]],
        servir:   [D, [100 + E + 22, T + 40], [100 + E + 30, T + 14]],
    }[c.pose] || repos(1);
    return { g: repos(-1), d: droit };
};

// Point situé à la fraction t (0 → 1) le long d'une ligne brisée
function pointLe(pts, t) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
        const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        seg.push(l);
        total += l;
    }
    let reste = total * t;
    for (let i = 0; i < seg.length; i++) {
        if (reste <= seg[i]) {
            const k = reste / seg[i];
            return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
        }
        reste -= seg[i];
    }
    return pts[pts.length - 1];
}

// Coupe une ligne brisée entre 0 et t
function debutLigne(pts, t) {
    const fin = pointLe(pts, t);
    const out = [pts[0]];
    let parcouru = 0, total = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    for (let i = 1; i < pts.length; i++) {
        parcouru += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (parcouru / total < t) out.push(pts[i]); else break;
    }
    out.push(fin);
    return out;
}

// Morceau d'une ligne brisée entre les fractions t0 et t1
function morceauLigne(pts, t0, t1) {
    const debut = debutLigne(pts, t1);
    // on retire le début (0 → t0) en recoupant la partie gardée
    const total = function(l) { let s = 0; for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return s; };
    const L = total(pts), Ld = total(debut);
    if (Ld <= 0) return debut;
    const k = Math.min(1, (L * t0) / Ld);
    const inverse = debut.slice().reverse();
    return debutLigne(inverse, 1 - k).reverse();
}

function chemin(pts) {
    return 'M' + pts.map(function(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
}
function trait(d, couleur, largeur, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + couleur + '" stroke-width="' + largeur + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
}

// Jusqu'où va la manche le long du bras (0 = pas de manche)
function finManche(c, P) {
    const manche = AV.infoManche ? AV.infoManche(c, P) : { n: 0 };
    return { fin: manche.n === 0 ? 0 : manche.n === 1 ? 0.3 : 0.86, couleur: manche.couleur, bandes: manche.bandes };
}

// Partie du bras près de l'épaule qui se FOND dans le torse (pas de trait intérieur)
const RACCORD_EPAULE = 0.24;

// 1) Contour extérieur du bras, dessiné AVANT le torse : le torse le recouvre,
//    si bien que l'épaule et le bras ne forment qu'une seule silhouette.
function contourBras(pts, c, P) {
    const m = P.m, mc = finManche(c, P);
    let svg = trait(chemin(pts), NOIR, m + 5);
    if (mc.fin) svg += trait(chemin(debutLigne(pts, mc.fin)), NOIR, m + 6);
    return svg;
}

// 2) Remplissage du bras, dessiné APRÈS le torse.
//    Un trait fin seulement là où le bras passe devant le corps (après le raccord d'épaule).
function unBras(pts, c, P, cote) {
    const m = P.m, mc = finManche(c, P);
    const gants = c.equipement.includes('gants');
    const d = chemin(pts);
    const avant = chemin(morceauLigne(pts, RACCORD_EPAULE, 1));
    // Ombre douce sur le côté du bras (la lumière vient d'en haut à gauche)
    const ombre = function(dd, opacite) {
        return trait(dd, '#000', m * 0.38, ' opacity="' + opacite + '" transform="translate(' + (m * 0.22).toFixed(1) + ' ' + (m * 0.14).toFixed(1) + ')"');
    };
    let svg = trait(avant, NOIR, m + 3) + trait(d, c.peau, m) + ombre(d, 0.08);

    if (c.tatouages.includes('bras') && cote === 'g') {
        const a = pointLe(pts, 0.62), b = pointLe(pts, 0.8);
        svg += '<path d="M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1] + '" stroke="#1A1A2E" stroke-width="2" stroke-dasharray="3 2" opacity="0.7"/>';
    }

    if (mc.fin) {
        const dm = chemin(debutLigne(pts, mc.fin));
        svg += trait(chemin(morceauLigne(pts, Math.min(RACCORD_EPAULE, mc.fin - 0.02), mc.fin)), NOIR, m + 5) +
            trait(dm, mc.couleur, m + 1) + ombre(dm, 0.08);
        // Bandes sport le long de la manche
        if (mc.bandes) svg += trait(chemin(morceauLigne(pts, 0.05, mc.fin - 0.03)), '#FFFFFF', 2, ' transform="translate(' + (cote === 'g' ? -m * 0.32 : m * 0.32).toFixed(1) + ' 0)"');
    }

    // Main : un ovale orienté dans le sens de l'avant-bras + un pouce, plutôt qu'un simple rond
    const main = pts[pts.length - 1], coude = pts[pts.length - 2];
    const r = m * 0.62;
    const teinte = gants ? '#F5F5F5' : c.peau;
    const ang = Math.atan2(main[1] - coude[1], main[0] - coude[0]);
    const deg = (ang * 180 / Math.PI - 90).toFixed(1);
    const s = cote === 'g' ? 1 : -1;   // le pouce est tourné vers le corps
    const px = main[0] + s * Math.cos(ang - Math.PI / 2) * r * 0.85 + Math.cos(ang) * r * -0.15;
    const py = main[1] + s * Math.sin(ang - Math.PI / 2) * r * 0.85 + Math.sin(ang) * r * -0.15;
    svg += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="' + (r * 0.42).toFixed(1) + '" ry="' + (r * 0.6).toFixed(1) + '" fill="' + teinte + '" stroke="#0A0A0A" stroke-width="2" transform="rotate(' + deg + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"/>' +
        '<ellipse cx="' + main[0] + '" cy="' + main[1] + '" rx="' + (r * 0.92).toFixed(1) + '" ry="' + (r * 1.08).toFixed(1) + '" fill="' + teinte + '" stroke="#0A0A0A" stroke-width="2.5" transform="rotate(' + deg + ' ' + main[0] + ' ' + main[1] + ')"/>';

    // Doigts selon la pose (bras droit seulement)
    if (cote === 'd') {
        const x = main[0], y = main[1];
        if (c.pose === 'pouce') svg += '<rect x="' + (x - 2.5) + '" y="' + (y - r - 9) + '" width="5" height="11" rx="2.5" fill="' + teinte + '" ' + TRAIT_FIN + '/>';
        if (c.pose === 'paix') {
            svg += '<rect x="' + (x - 5) + '" y="' + (y - r - 11) + '" width="4.5" height="13" rx="2.2" fill="' + teinte + '" ' + TRAIT_FIN + ' transform="rotate(-12 ' + x + ' ' + y + ')"/>' +
                '<rect x="' + (x + 0.5) + '" y="' + (y - r - 11) + '" width="4.5" height="13" rx="2.2" fill="' + teinte + '" ' + TRAIT_FIN + ' transform="rotate(12 ' + x + ' ' + y + ')"/>';
        }
        if (c.pose === 'salut') {
            [-6, -2, 2, 6].forEach(function(dx) {
                svg += '<rect x="' + (x + dx - 1.8) + '" y="' + (y - r - 8) + '" width="3.6" height="10" rx="1.8" fill="' + teinte + '" stroke="#0A0A0A" stroke-width="1.5"/>';
            });
        }
    }

    // Montre au poignet gauche, bracelet au poignet droit
    const poignet = pointLe(pts, 0.88);
    if (cote === 'g' && c.bijoux.includes('montre')) {
        svg += '<rect x="' + (poignet[0] - 5) + '" y="' + (poignet[1] - 4) + '" width="10" height="8" rx="2" fill="#1A1A2E" stroke="#0A0A0A" stroke-width="1.5"/>' +
            '<circle cx="' + poignet[0] + '" cy="' + poignet[1] + '" r="2.4" fill="#FFD600"/>';
    }
    if (cote === 'd' && c.bijoux.includes('bracelet')) {
        svg += '<ellipse cx="' + poignet[0] + '" cy="' + poignet[1] + '" rx="' + (m * 0.55) + '" ry="2.6" fill="none" stroke="#FFD600" stroke-width="2.5"/>';
    }
    if (cote === 'd' && c.bijoux.includes('bague')) {
        svg += '<circle cx="' + (main[0] + 2) + '" cy="' + (main[1] + 3) + '" r="2" fill="none" stroke="#FFD600" stroke-width="1.6"/>';
    }
    if (c.tatouages.includes('mains')) {
        svg += '<circle cx="' + (main[0] - 2) + '" cy="' + (main[1] - 1) + '" r="1.2" fill="#1A1A2E"/><circle cx="' + (main[0] + 2) + '" cy="' + (main[1] + 1) + '" r="1.2" fill="#1A1A2E"/>';
    }
    return svg;
}

// Animation d'un bras : il pivote autour de l'épaule (animateTransform = animation SVG intégrée)
AV.ANIM_BRAS = {
    salut:  { d: [0, 14], duree: 0.9 },
    leves:  { g: [0, -7], d: [0, 7], duree: 1.1 },
    paix:   { d: [0, 5], duree: 1.4 },
    pouce:  { d: [0, -5], duree: 1.2 },
    manger: { d: [0, -7], duree: 1.6 },
    boire:  { d: [0, -7], duree: 2 },
    cuisiner: { d: [0, 6], duree: 0.7 },
    servir: { d: [0, -3], duree: 1.8 },
};
function animerBras(svg, pts, angles, duree) {
    const e = pts[0];
    const v = angles.map(function(a) { return a + ' ' + e[0] + ' ' + e[1]; });
    return '<g>' + svg + '<animateTransform attributeName="transform" type="rotate" values="' + v[0] + '; ' + v[1] + '; ' + v[0] +
        '" dur="' + duree + 's" repeatCount="indefinite"/></g>';
}
AV.animerCote = function(c, cote, svg, pts) {
    const a = AV.ANIM_BRAS[c.pose];
    if (!a || !a[cote]) return svg;
    return animerBras(svg, pts, a[cote], a.duree);
};

// ── GESTE SIGNATURE : chaque avatar a son propre geste ──────────
// Chaque partie (corps, tête, bras gauche g, bras droit d) a une liste de valeurs jouées en boucle.
// Bras : angle en degrés, POSITIF = le bras s'écarte vers l'extérieur.
// pic : l'image (index) montrée dans la vignette de l'éditeur.
AV.GESTES = {
    coucou:     { nom: '👋 Coucou', dur: 2.2, pic: 2, d: [0, 150, 125, 150, 125, 150, 0], tete: [0, -6, -6, -6, -6, -6, 0] },
    danse:      { nom: '💃 Petite danse', dur: 2.4, pic: 1, corps: { type: 'rotate', v: [0, 4, -4, 4, -4, 0] },
                  g: [0, 30, -8, 30, -8, 0], d: [0, -8, 30, -8, 30, 0], tete: [0, -7, 7, -7, 7, 0] },
    hoche:      { nom: '🙂 Hochement de tête', dur: 1.6, pic: 1, tete: { type: 'translate', v: ['0 0', '0 3.5', '0 0', '0 3.5', '0 0'] } },
    saut:       { nom: '🦘 Saut de joie', dur: 1.4, pic: 2, corps: { type: 'translate', v: ['0 0', '0 4', '0 -20', '0 0', '0 2', '0 0'] },
                  g: [0, 10, 45, 0, 0, 0], d: [0, 10, 45, 0, 0, 0] },
    haussement: { nom: '🤷 Haussement d’épaules', dur: 1.8, pic: 1, g: [0, 28, 28, 0], d: [0, 28, 28, 0], tete: [0, 9, 9, 0],
                  corps: { type: 'translate', v: ['0 0', '0 -2', '0 -2', '0 0'] } },
    applaudir:  { nom: '👏 Applaudir', dur: 1.8, pic: 1, g: [0, -26, -16, -26, -16, -26, 0], d: [0, -26, -16, -26, -16, -26, 0] },
    force:      { nom: '💪 Montrer sa force', dur: 1.8, pic: 2, g: [0, 95, 100, 95, 0], d: [0, 95, 100, 95, 0],
                  corps: { type: 'translate', v: ['0 0', '0 -3', '0 -3', '0 -3', '0 0'] } },
    tourne:     { nom: '🔄 Tour sur soi-même', dur: 1.3, pic: 1, corps: { type: 'scale', v: ['1 1', '0.4 1', '-1 1', '0.4 1', '1 1'] } },
    penche:     { nom: '🤔 Tête penchée', dur: 2.4, pic: 1, tete: [0, -13, -13, 13, 13, 0] },
    victoire:   { nom: '🙌 Victoire', dur: 1.6, pic: 1, g: [0, 165, 150, 165, 0], d: [0, 165, 150, 165, 0],
                  corps: { type: 'translate', v: ['0 0', '0 -10', '0 0', '0 -10', '0 0'] } },
    rire:       { nom: '😂 Fou rire', dur: 1.4, pic: 1, corps: { type: 'translate', v: ['0 0', '0 -2.5', '0 0', '0 -2.5', '0 0', '0 -2.5', '0 0'] },
                  tete: [0, -9, -6, -9, -6, -9, 0] },
};
AV.groupe({ cle: 'geste', onglet: 'expressions', label: 'Mon geste signature (il se joue quand on touche l’avatar)', type: 'style',
    choix: Object.keys(AV.GESTES).map(function(id) { return { id: id, nom: AV.GESTES[id].nom }; }) });

// Choisit un geste "au hasard mais toujours le même" pour un avatar donné :
// le même avatar garde son geste, deux avatars différents en ont souvent un différent.
AV.gesteParDefaut = function(source) {
    const texte = JSON.stringify(source || {});
    let h = 7;
    for (let i = 0; i < texte.length; i++) h = (h * 31 + texte.charCodeAt(i)) >>> 0;
    const ids = Object.keys(AV.GESTES);
    return ids[h % ids.length];
};

// Enveloppe un dessin dans un groupe animé.
// mode : 'boucle' (aperçu de l'éditeur : le geste, puis une pause, en boucle),
//        'une' (on a touché l'avatar : le geste une seule fois), 'fige' (vignette : image du pic)
// pivot : point autour duquel on tourne ; valeurs : nombres (angles) ou textes "x y"
AV.animer = function(svg, type, valeurs, pivot, dur, mode, pic) {
    const fmt = function(v) { return type === 'rotate' ? v + ' ' + pivot[0] + ' ' + pivot[1] : v; };
    if (type === 'scale') {   // une échelle se fait autour de l'origine : on déplace le pivot en (0, 0)
        const dedans = '<g transform="translate(' + (-pivot[0]) + ' ' + (-pivot[1]) + ')">' + svg + '</g>';
        return '<g transform="translate(' + pivot[0] + ' ' + pivot[1] + ')">' + AV.animer(dedans, 'scale-brut', valeurs, pivot, dur, mode, pic) + '</g>';
    }
    const t = type === 'scale-brut' ? 'scale' : type;
    if (mode === 'fige') return '<g transform="' + t + '(' + fmt(valeurs[pic]) + ')">' + svg + '</g>';
    const n = valeurs.length;
    const boucle = mode === 'boucle';
    // En boucle, le geste occupe 45 % du temps, puis l'avatar se repose
    let keyTimes = valeurs.map(function(_, i) { return ((boucle ? 0.45 : 1) * i / (n - 1)).toFixed(3); });
    let vals = valeurs.map(fmt);
    if (boucle) { keyTimes.push('1'); vals.push(fmt(valeurs[n - 1])); }
    const splines = vals.slice(1).map(function() { return '0.45 0 0.55 1'; }).join(';');
    return '<g>' + svg + '<animateTransform attributeName="transform" type="' + t + '" values="' + vals.join(';') + '" keyTimes="' + keyTimes.join(';') +
        '" calcMode="spline" keySplines="' + splines + '" dur="' + (boucle ? dur / 0.45 : dur).toFixed(2) + 's"' +
        (boucle ? ' repeatCount="indefinite"' : ' fill="freeze"') + '/></g>';
};

// Applique le geste à une partie du corps : 'corps', 'tete', 'g' ou 'd'
AV.appliquerGeste = function(c, partie, svg, pivot, mode) {
    const G = AV.GESTES[c.geste];
    if (!mode || !G || !G[partie]) return svg;
    const p = G[partie];
    if (partie === 'g' || partie === 'd') {
        // positif = vers l'extérieur : pour le bras gauche c'est le sens des aiguilles d'une montre
        const signe = partie === 'g' ? 1 : -1;
        return AV.animer(svg, 'rotate', p.map(function(a) { return a * signe; }), pivot, G.dur, mode, G.pic);
    }
    if (Array.isArray(p)) return AV.animer(svg, 'rotate', p, pivot, G.dur, mode, G.pic);
    return AV.animer(svg, p.type, p.v, pivot, G.dur, mode, G.pic);
};

AV.dessin.bras = function(c, P, anime, geste) {
    const b = AV.posePoints(c, P);
    let g = unBras(b.g, c, P, 'g'), d = unBras(b.d, c, P, 'd');
    if (anime) { g = AV.animerCote(c, 'g', g, b.g); d = AV.animerCote(c, 'd', d, b.d); }
    g = AV.appliquerGeste(c, 'g', g, b.g[0], geste);
    d = AV.appliquerGeste(c, 'd', d, b.d[0], geste);
    // Bras croisés : le bras gauche passe dessous, le droit dessus (ordre de dessin)
    return g + d;
};

// Contour des bras, dessiné sous le torse (voir contourBras)
AV.dessin.brasContour = function(c, P, anime, geste) {
    const b = AV.posePoints(c, P);
    let g = contourBras(b.g, c, P), d = contourBras(b.d, c, P);
    if (anime) { g = AV.animerCote(c, 'g', g, b.g); d = AV.animerCote(c, 'd', d, b.d); }
    return AV.appliquerGeste(c, 'g', g, b.g[0], geste) + AV.appliquerGeste(c, 'd', d, b.d[0], geste);
};

// Objets tenus en main selon la pose
AV.dessin.objetMain = function(c, P, anime, geste) {
    const pts = AV.posePoints(c, P).d;
    let svg = objetMainSvg(c, pts[2]);
    if (!svg) return '';
    if (anime) svg = AV.animerCote(c, 'd', svg, pts);
    return AV.appliquerGeste(c, 'd', svg, pts[0], geste);
};
function objetMainSvg(c, main) {
    const x = main[0], y = main[1];
    switch (c.pose) {
        case 'manger':
            return '<g transform="translate(' + (x - 13) + ' ' + (y - 20) + ')">' +
                '<path d="M0 10 Q13 -2 26 10 Z" fill="#E0A04A" ' + TRAIT_FIN + '/><rect x="0" y="10" width="26" height="4" fill="#5A3A1A"/>' +
                '<rect x="-1" y="14" width="28" height="3" fill="#7CB342"/><path d="M0 17 H26 Q24 23 13 23 Q2 23 0 17 Z" fill="#E0A04A" ' + TRAIT_FIN + '/></g>';
        case 'boire':
            return '<g transform="translate(' + (x - 7) + ' ' + (y - 26) + ')">' +
                '<path d="M0 6 L14 6 L12 30 L2 30 Z" fill="#FF6B2B" ' + TRAIT_FIN + '/><rect x="-1" y="3" width="16" height="4" rx="2" fill="#fff" ' + TRAIT_FIN + '/>' +
                '<path d="M9 3 L13 -8" stroke="#fff" stroke-width="2.5"/><text x="7" y="22" font-size="7" font-weight="900" text-anchor="middle" fill="#fff">G</text></g>';
        case 'cuisiner':
            return '<g transform="translate(' + x + ' ' + y + ')">' +
                '<path d="M0 0 L10 -26" stroke="#5A3A1A" stroke-width="3.5" stroke-linecap="round"/>' +
                '<rect x="5" y="-40" width="13" height="14" rx="2" fill="#B0BEC5" ' + TRAIT_FIN + ' transform="rotate(20 11 -33)"/></g>';
        case 'servir':
            return '<g transform="translate(' + x + ' ' + (y - 9) + ')">' +
                '<ellipse cx="0" cy="0" rx="26" ry="4.5" fill="#CFD8DC" ' + TRAIT_FIN + '/>' +
                '<path d="M-14 -2 Q-14 -16 0 -16 Q14 -16 14 -2 Z" fill="#E0E0E0" ' + TRAIT_FIN + '/><circle cx="0" cy="-17" r="2.5" fill="#E0E0E0" ' + TRAIT_FIN + '/></g>';
        default: return '';
    }
}

// ── Fond décoratif (repris de la v1, agrandi pour couvrir le cadre) ──
AV.dessin.decor = function(c, cadrage) {
    const t = cadrage === 'entier' ? 'translate(-80 0) scale(3)' : 'translate(25 0) scale(1.25)';
    let s = '';
    switch (c.decor) {
        case 'rayures':
            s = '<path d="M-10 30 L30 -10 M-10 70 L70 -10 M-10 110 L110 -10 M-10 150 L130 10 M30 150 L130 50 M70 150 L130 90" stroke="#ffffff" stroke-width="10" opacity="0.2"/>';
            break;
        case 'confettis':
            s = [[14, 18, '#ffffff'], [104, 22, '#1A1A2E'], [20, 92, '#1A1A2E'], [100, 86, '#ffffff'], [12, 52, '#FF4E8B'], [108, 56, '#00D166'], [30, 8, '#2962FF'], [92, 6, '#FF6B2B']]
                .map(function(p) {
                    return '<rect x="' + p[0] + '" y="' + p[1] + '" width="6" height="6" rx="1.5" fill="' + p[2] + '" opacity="0.75" transform="rotate(25 ' + (p[0] + 3) + ' ' + (p[1] + 3) + ')"/>';
                }).join('');
            break;
        case 'rayons': {
            let r = '';
            for (let i = 0; i < 12; i++) {
                const a = i * Math.PI / 6;
                r += 'M60 56 L' + (60 + 140 * Math.cos(a)).toFixed(0) + ' ' + (56 + 140 * Math.sin(a)).toFixed(0) + ' ';
            }
            s = '<path d="' + r + '" stroke="#ffffff" stroke-width="9" opacity="0.18"/>';
            break;
        }
        default: return '';
    }
    return '<g transform="' + t + '">' + s + '</g>';
};

// ── Expressions : elles REMPLACENT le temps de l'affichage les yeux / la bouche,
//    sans effacer les réglages de l'utilisateur (repère "tête" 120 × 140) ──
AV.dessin.expression = function(c) {
    const larme = function(x) { return '<path d="M' + x + ' 63 q-3 6 0 8 q3 -2 0 -8 Z" fill="#4FC3F7" stroke="#0277BD" stroke-width="1"/>'; };
    const rougir = '<ellipse cx="39" cy="68" rx="6" ry="3.5" fill="#FF4E8B" opacity="0.5"/><ellipse cx="81" cy="68" rx="6" ry="3.5" fill="#FF4E8B" opacity="0.5"/>';
    switch (c.expression) {
        case 'heureux':      return { remplace: { yeux: 'rieurs', bouche: 'grand' }, dy: -1 };
        case 'triste':       return { remplace: { bouche: 'triste' }, angles: [-14, -14], extras: larme(44) };
        case 'colere':       return { remplace: { bouche: 'grimace' }, angles: [16, 16], dy: 1,
                                      extras: '<path d="M84 30 l4 4 m0 -4 l-4 4 M90 26 l3 3" stroke="#E53935" stroke-width="2.2" stroke-linecap="round"/>' };
        case 'surpris':      return { remplace: { yeux: 'grands', bouche: 'ouverte' }, dy: -4 };
        case 'fatigue':      return { remplace: { yeux: 'endormis', bouche: 'neutre' },
                                      extras: '<path d="M42 63 Q48 66 54 63 M66 63 Q72 66 78 63" fill="none" stroke="#5D4037" stroke-width="1.5" opacity="0.6"/><text x="88" y="34" font-size="11" font-weight="900" fill="#1A1A2E">z</text><text x="95" y="26" font-size="8" font-weight="900" fill="#1A1A2E">z</text>' };
        case 'amoureux':     return { remplace: { yeux: 'coeurs', bouche: 'sourire' }, extras: rougir };
        case 'mdr':          return { remplace: { yeux: 'rieurs', bouche: 'rire' }, dy: -2, extras: larme(39) + larme(81) };
        case 'confus':       return { remplace: { bouche: 'ondulee' }, angles: [-12, 10],
                                      extras: '<text x="88" y="36" font-size="16" font-weight="900" fill="#1A1A2E">?</text>' };
        case 'affame':       return { remplace: { yeux: 'haut', bouche: 'ouverte' },
                                      extras: '<path d="M66 81 q-2 7 1 9 q3 -2 -1 -9 Z" fill="#81D4FA" stroke="#0277BD" stroke-width="1"/>' };
        case 'enthousiaste': return { remplace: { yeux: 'etoiles', bouche: 'rire' }, dy: -3 };
        case 'timide':       return { remplace: { yeux: 'bas', bouche: 'pincees' }, angles: [-8, -8], extras: rougir };
        case 'degoute':      return { remplace: { yeux: 'plisses', bouche: 'ondulee' }, angles: [10, 10],
                                      extras: '<ellipse cx="60" cy="60" rx="27" ry="28" fill="#7CB342" opacity="0.18"/>' };
        default:             return {};
    }
};
