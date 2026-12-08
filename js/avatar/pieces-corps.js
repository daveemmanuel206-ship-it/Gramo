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

AV.dessin.cou = function(c, P) {
    const l = 28 * c.largeurCou;
    return '<rect x="' + (100 - l / 2) + '" y="112" width="' + l + '" height="' + (P.T - 104) + '" rx="6" fill="' + c.peau + '" ' + TRAIT + '/>' +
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

// Le torse "nu" (visible sous un débardeur ou un décolleté)
AV.dessin.torse = function(c, P) {
    return silhouette(formeTorse(P), c.peau);
};

// ── Poses : chaque bras = 3 points (épaule, coude, main) ────────
AV.posePoints = function(c, P) {
    const E = P.E, T = P.T, W = P.W;
    const epaule = function(s) { return [100 + s * (E - 8), T + 11]; };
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

function chemin(pts) {
    return 'M' + pts.map(function(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
}

// Un bras : contour noir épais → peau → manche (contour + couleur) → main
function unBras(pts, c, P, cote) {
    const m = P.m;
    const manche = AV.infoManche ? AV.infoManche(c) : { n: 0 };
    const gants = c.equipement.includes('gants');
    const d = chemin(pts);
    let svg = '<path d="' + d + '" fill="none" stroke="' + NOIR + '" stroke-width="' + (m + 5) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="' + d + '" fill="none" stroke="' + c.peau + '" stroke-width="' + m + '" stroke-linecap="round" stroke-linejoin="round"/>';

    if (c.tatouages.includes('bras') && cote === 'g') {
        const a = pointLe(pts, 0.62), b = pointLe(pts, 0.8);
        svg += '<path d="M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1] + '" stroke="#1A1A2E" stroke-width="2" stroke-dasharray="3 2" opacity="0.7"/>';
    }

    if (manche.n > 0) {
        const fin = manche.n === 1 ? 0.3 : 0.86;
        const dm = chemin(debutLigne(pts, fin));
        svg += '<path d="' + dm + '" fill="none" stroke="' + NOIR + '" stroke-width="' + (m + 6) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="' + dm + '" fill="none" stroke="' + manche.couleur + '" stroke-width="' + (m + 1) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    }

    const main = pts[pts.length - 1];
    const r = m * 0.62;
    const teinte = gants ? '#F5F5F5' : c.peau;
    svg += '<circle cx="' + main[0] + '" cy="' + main[1] + '" r="' + r + '" fill="' + teinte + '" stroke="#0A0A0A" stroke-width="2.5"/>';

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

AV.dessin.bras = function(c, P, anime) {
    const b = AV.posePoints(c, P);
    let g = unBras(b.g, c, P, 'g'), d = unBras(b.d, c, P, 'd');
    if (anime) { g = AV.animerCote(c, 'g', g, b.g); d = AV.animerCote(c, 'd', d, b.d); }
    // Bras croisés : le bras gauche passe dessous, le droit dessus (ordre de dessin)
    return g + d;
};

// Objets tenus en main selon la pose
AV.dessin.objetMain = function(c, P, anime) {
    const pts = AV.posePoints(c, P).d;
    const svg = objetMainSvg(c, pts[2]);
    return anime && svg ? AV.animerCote(c, 'd', svg, pts) : svg;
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
