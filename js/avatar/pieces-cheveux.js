// PIÈCES : coiffures (arrière + avant), couleurs, mèches
// Repère "tête" : 120 × 140. Chaque coiffure = une partie ARRIÈRE (derrière la tête)
// et une partie AVANT (sur le front). Pour en ajouter une : une entrée dans AV.COIFFURES
// + son id dans un des groupes ci-dessous.

AV.groupe({ id: 'coiffureCourte', cle: 'coiffure', onglet: 'cheveux', label: 'Coupes courtes', type: 'style',
    choix: liste('chauve=Chauve|ras=Ras|buzz=Buzz cut|degrade_bas=Dégradé bas|degrade_moyen=Dégradé moyen|degrade_haut=Dégradé haut|taper=Taper fade|waves=Waves|courts=Cheveux courts|frise=Frisé court|boucles=Bouclés|crete=Crête|undercut=Undercut|man_bun=Chignon homme|afro=Afro|cornrows=Cornrows|spikes=Hérisson|flat_top=Flat top') });
AV.groupe({ id: 'coiffureTresse', cle: 'coiffure', onglet: 'cheveux', label: 'Tresses et locks', type: 'style',
    choix: liste('tresses=Tresses africaines|box_braids=Box braids|knotless=Knotless braids|vanilles=Vanilles|locks=Locks / Dreadlocks|twist_out=Twist-out|bantu=Bantu knots') });
AV.groupe({ id: 'coiffureLongue', cle: 'coiffure', onglet: 'cheveux', label: 'Longues et mi-longues', type: 'style',
    choix: liste('long=Cheveux longs|lisses=Lisses|ondules=Ondulés|carre=Carré|carre_plongeant=Carré plongeant|frange=Frange|queue=Queue-de-cheval|chignon=Chignon|demi_queue=Demi-queue|couettes=Couettes|space_buns=Space buns|boucles_longues=Boucles longues') });
AV.groupe({ cle: 'cheveux', onglet: 'cheveux', label: 'Couleur', type: 'couleur', perso: true, choix: PALETTE_CHEVEUX });
AV.groupe({ cle: 'meches', onglet: 'cheveux', label: 'Deuxième couleur (mèches)', type: 'couleur', perso: true,
    choix: [{ id: 'aucune', nom: 'Aucune' }].concat(PALETTE_CHEVEUX) });
AV.groupe({ cle: 'mechesStyle', onglet: 'cheveux', label: 'Style des mèches', type: 'style', choix: liste('ombre=Ombré|bicolore=Bicolore') });

// ── Formes réutilisées ──────────────────────────────────────────
const CALOTTE = 'M32 54 Q30 24 60 23 Q90 24 88 54 Q84 34 60 33 Q36 34 32 54 Z';
const RAS = 'M34 50 Q36 27 60 26 Q84 27 86 50 Q74 38 60 38 Q46 38 34 50 Z';
const LONG_AVANT = 'M32 58 Q28 22 60 22 Q92 22 88 58 Q84 36 66 32 Q50 40 32 58 Z';
const CARRE_AVANT = 'M32 60 Q28 22 60 22 Q92 22 88 60 Q86 38 70 32 Q52 36 32 60 Z';

function p(d, h, trait, extra) { return '<path d="' + d + '" fill="' + h + '" ' + (trait === undefined ? TRAIT : trait) + (extra || '') + '/>'; }
function cercles(pts, r, h) {
    return pts.map(function(q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + r + '" fill="' + h + '" ' + TRAIT_FIN + '/>'; }).join('');
}
function meches(xs, largeur, haut, bas, h, stries) {
    return xs.map(function(x) {
        let s = '<rect x="' + (x - largeur / 2) + '" y="' + haut + '" width="' + largeur + '" height="' + (bas - haut) + '" rx="' + (largeur / 2) + '" fill="' + h + '" ' + TRAIT_FIN + '/>';
        if (stries) {
            for (let y = haut + 12; y < bas - 4; y += stries) {
                s += '<path d="M' + (x - largeur / 2) + ' ' + y + ' L' + (x + largeur / 2) + ' ' + (y - 3) + '" stroke="#000" stroke-opacity="0.3" stroke-width="1.3"/>';
            }
        }
        return s;
    }).join('');
}
// Contour "nuage" : un cercle fait de petites bosses (afro, volume frisé) au lieu d'un rond parfait
function nuage(cx, cy, R, n, bosse) {
    let d = '';
    for (let i = 0; i <= n; i++) {
        const a = -Math.PI / 2 + i * 2 * Math.PI / n;
        const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        if (i === 0) { d = 'M' + x.toFixed(1) + ' ' + y.toFixed(1); continue; }
        const am = a - Math.PI / n;
        d += ' Q' + (cx + (R + bosse) * Math.cos(am)).toFixed(1) + ' ' + (cy + (R + bosse) * Math.sin(am)).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d + ' Z';
}
// Petites boucles de texture (traits courts, discrets)
function texture(pts) {
    return '<path d="' + pts.map(function(q) { return 'M' + q[0] + ' ' + q[1] + ' q2 -3 4 0'; }).join(' ') + '" fill="none" stroke="#000" stroke-opacity="0.28" stroke-width="1.4" stroke-linecap="round"/>';
}
// Mèches : fines lignes qui suivent la chute des cheveux
const meche = function(d) { return '<path d="' + d + '" fill="none" stroke="#000" stroke-opacity="0.22" stroke-width="1.5" stroke-linecap="round"/>'; };
// Reflet brillant sur le dessus de la tête (cheveux lisses ou courts)
const REFLETS = {
    haut: '<path d="M45 31 Q52 26 61 25" fill="none" stroke="#FFF" stroke-opacity="0.28" stroke-width="3" stroke-linecap="round"/>',
    bas: '<path d="M46 34 Q53 31 61 30" fill="none" stroke="#FFF" stroke-opacity="0.22" stroke-width="2.5" stroke-linecap="round"/>',
};
const lignes = function(d) { return '<path d="' + d + '" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round"/>'; };

// volume: true → cette coiffure est cachée par un bonnet, un durag, une toque…
AV.COIFFURES = {
    chauve:        { avant: function() { return '<ellipse cx="50" cy="36" rx="8" ry="4" fill="#ffffff" opacity="0.25"/>'; } },
    ras:           { avant: function(h) { return p(RAS, h, TRAIT_FIN); } },
    buzz:          { avant: function(h) { return p(RAS, h, '', ' opacity="0.55"'); } },
    degrade_bas:   { avant: function(h) { return p(RAS, h, '', ' opacity="0.45"') + p('M38 42 Q38 22 60 21 Q82 22 82 42 Q72 34 60 34 Q48 34 38 42 Z', h, TRAIT_FIN); } },
    degrade_moyen: { avant: function(h) { return p(RAS, h, '', ' opacity="0.3"') + p('M41 38 Q41 20 60 19 Q79 20 79 38 Q70 33 60 33 Q50 33 41 38 Z', h, TRAIT_FIN); } },
    degrade_haut:  { avant: function(h) { return p(RAS, h, '', ' opacity="0.16"') + p('M44 34 Q44 16 60 15 Q76 16 76 34 Q68 31 60 31 Q52 31 44 34 Z', h, TRAIT_FIN); } },
    taper:         { avant: function(h) { return p(RAS, h, '', ' opacity="0.6"') + p('M37 44 Q37 21 60 20 Q83 21 83 44 Q72 35 60 35 Q48 35 37 44 Z', h, TRAIT_FIN); } },
    waves:         { avant: function(h) {
        return p(RAS, h, TRAIT_FIN) + '<path d="M42 34 Q46 31 50 34 Q54 37 58 34 Q62 31 66 34 Q70 37 74 34 Q78 31 80 34 M40 41 Q44 38 48 41 Q52 44 56 41 Q60 38 64 41 Q68 44 72 41 Q76 38 80 41" fill="none" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1.6"/>';
    } },
    courts:        { avant: function(h) { return p(CALOTTE, h); } },
    frise: {
        volume: true,
        arriere: function(h) { return cercles([[33, 46], [37, 34], [46, 26], [57, 22], [68, 23], [78, 28], [85, 37], [88, 48]], 9, h); },
        avant: function(h) { return cercles([[40, 37], [50, 31], [60, 29], [70, 31], [80, 37]], 6.5, h); },
    },
    boucles: {
        volume: true,
        arriere: function(h) { return cercles([[29, 72], [27, 58], [31, 44], [38, 32], [48, 24], [60, 21], [72, 24], [82, 32], [89, 44], [93, 58], [91, 72]], 10, h); },
        avant: function(h) { return cercles([[38, 40], [47, 33], [57, 30], [67, 31], [76, 35], [83, 42]], 7, h); },
    },
    crete: { avant: function(h) { return p(RAS, h, '', ' opacity="0.35"') + p('M52 36 Q50 10 60 4 Q70 10 68 36 Z', h); } },
    undercut: { avant: function(h) { return p(RAS, h, '', ' opacity="0.25"') + p('M36 44 Q34 18 62 17 Q88 19 86 40 Q80 30 66 31 Q50 30 36 44 Z', h); } },
    man_bun: {
        volume: true,
        arriere: function(h) { return '<circle cx="60" cy="16" r="9" fill="' + h + '" ' + TRAIT + '/>'; },
        avant: function(h) { return p(RAS, h, '', ' opacity="0.4"') + p('M38 42 Q38 22 60 21 Q82 22 82 42 Q72 32 60 32 Q48 32 38 42 Z', h, TRAIT_FIN) + lignes('M48 30 Q54 24 60 22 M72 30 Q66 24 60 22'); },
    },
    bantu: {
        volume: true,
        arriere: function(h) { return cercles([[36, 30], [50, 18], [70, 18], [84, 30]], 8, h) + '<circle cx="60" cy="13" r="8" fill="' + h + '" ' + TRAIT_FIN + '/>'; },
        avant: function(h) { return p(CALOTTE, h) + lignes('M46 34 L50 26 M60 33 L60 24 M74 34 L70 26'); },
    },
    afro: {
        volume: true,
        arriere: function(h) {
            return p(nuage(60, 46, 36, 18, 5), h, TRAIT, ' stroke-linejoin="round"') +
                texture([[30, 40], [36, 26], [50, 16], [70, 16], [84, 26], [88, 42], [26, 56], [92, 58], [42, 20], [78, 20]]) +
                '<path d="M38 22 Q48 13 62 12" fill="none" stroke="#FFF" stroke-opacity="0.22" stroke-width="4" stroke-linecap="round"/>';
        },
        avant: function(h) {
            return p('M33 52 Q30 22 60 20 Q90 22 87 52 Q84 41 76 38 Q72 41 66 37 Q60 40 54 37 Q48 41 44 38 Q36 41 33 52 Z', h, TRAIT, ' stroke-linejoin="round"') +
                texture([[44, 28], [56, 25], [68, 27], [78, 32]]);
        },
    },
    cornrows: { avant: function(h) {
        return p(CALOTTE, h) + lignes('M42 36 Q45 29 49 25 M51 34 Q53 28 55 24 M60 33 L60 23 M69 34 Q67 28 65 24 M78 36 Q75 29 71 25');
    } },
    // Mèches en pointes façon hérisson, dressées sur le dessus de la tête.
    spikes: {
        volume: true,
        avant: function(h) {
            return p('M34 46 L38 20 L44 34 L50 13 L56 32 L60 9 L64 32 L70 13 L76 34 L82 20 L86 46 Q73 36 60 36 Q47 36 34 46 Z', h, TRAIT_FIN);
        },
    },
    // Dessus plat et net, façon old-school / flat top.
    flat_top: {
        avant: function(h) {
            return p('M35 46 Q33 20 35 13 L85 13 Q87 20 85 46 Q74 35 60 35 Q46 35 35 46 Z', h, TRAIT_FIN);
        },
    },
    tresses: {
        arriere: function(h) {
            return [29, 91].map(function(x) {
                return '<rect x="' + (x - 5) + '" y="52" width="10" height="56" rx="5" fill="' + h + '" ' + TRAIT_FIN + '/>' +
                    '<path d="M' + (x - 5) + ' 66 H' + (x + 5) + ' M' + (x - 5) + ' 80 H' + (x + 5) + ' M' + (x - 5) + ' 94 H' + (x + 5) + '" ' + TRAIT_FIN + '/>';
            }).join('');
        },
        avant: function(h) { return p(CALOTTE, h) + '<path d="M46 34 L42 26 M60 33 L60 24 M74 34 L78 26" stroke="#000" stroke-opacity="0.35" stroke-width="2"/>'; },
    },
    box_braids: {
        arriere: function(h) { return meches([26, 33, 40, 80, 87, 94], 7, 50, 118, h, 9); },
        avant: function(h) { return p(CALOTTE, h) + lignes('M44 34 L44 26 M52 33 L52 24 M60 33 L60 23 M68 33 L68 24 M76 34 L76 26 M40 30 L80 30'); },
    },
    knotless: {
        arriere: function(h) { return meches([25, 31, 37, 43, 77, 83, 89, 95], 5, 50, 124, h, 0); },
        avant: function(h) { return p(CALOTTE, h) + lignes('M60 33 L60 23'); },
    },
    vanilles: {
        arriere: function(h) { return meches([27, 34, 86, 93], 7, 50, 102, h, 6); },
        avant: function(h) { return p(CALOTTE, h) + lignes('M44 34 L48 26 M54 33 L57 24 M66 33 L63 24 M76 34 L72 26'); },
    },
    locks: {
        arriere: function(h) { return meches([26, 36, 84, 94], 9, 48, 100, h, 0); },
        avant: function(h) { return p(CALOTTE, h); },
    },
    twist_out: {
        volume: true,
        arriere: function(h) { return cercles([[30, 60], [28, 44], [36, 30], [48, 20], [60, 17], [72, 20], [84, 30], [92, 44], [90, 60]], 12, h); },
        avant: function(h) { return cercles([[40, 36], [50, 29], [60, 27], [70, 29], [80, 36]], 8, h); },
    },
    long: {
        arriere: function(h) {
            return p('M28 50 Q24 96 31 113 Q36 108 41 114 Q47 109 52 113 L68 113 Q73 109 79 114 Q84 108 89 113 Q96 96 92 50 Z', h, TRAIT, ' stroke-linejoin="round"') +
                meche('M33 70 Q31 92 36 108 M87 70 Q89 92 84 108 M40 86 Q39 98 42 110 M80 86 Q81 98 78 110');
        },
        avant: function(h) { return p(LONG_AVANT, h) + meche('M44 34 Q38 42 35 54 M74 33 Q82 40 85 52'); },
    },
    lisses: {
        arriere: function(h) {
            return p('M29 48 Q27 90 30 116 Q35 118 40 115 L80 115 Q85 118 90 116 Q93 90 91 48 Z', h, TRAIT, ' stroke-linejoin="round"') +
                meche('M34 64 L34 112 M86 64 L86 112 M39 80 L39 112 M81 80 L81 112');
        },
        avant: function(h) { return p('M32 60 Q30 22 60 22 Q90 22 88 60 Q84 34 60 30 Q36 34 32 60 Z', h); },
    },
    ondules: {
        arriere: function(h) {
            return p('M29 48 Q23 70 30 84 Q23 98 32 114 Q37 110 42 115 L78 115 Q83 110 88 114 Q97 98 90 84 Q97 70 91 48 Z', h, TRAIT, ' stroke-linejoin="round"') +
                meche('M33 62 Q29 72 34 84 Q29 96 36 108 M87 62 Q91 72 86 84 Q91 96 84 108');
        },
        avant: function(h) { return p(LONG_AVANT, h); },
    },
    carre: {
        arriere: function(h) { return p('M30 50 Q28 84 36 86 L84 86 Q92 84 90 50 Z', h) + meche('M34 62 Q33 74 37 82 M86 62 Q87 74 83 82'); },
        avant: function(h) { return p(CARRE_AVANT, h) + meche('M46 32 Q38 42 35 56 M72 32 Q82 40 85 54'); },
    },
    carre_plongeant: {
        arriere: function(h) { return p('M30 50 Q28 80 38 82 L84 98 Q93 94 90 50 Z', h); },
        avant: function(h) { return p(CARRE_AVANT, h); },
    },
    frange: {
        arriere: function(h) { return p('M30 50 Q28 84 36 86 L84 86 Q92 84 90 50 Z', h); },
        avant: function(h) { return p('M32 58 Q28 22 60 22 Q92 22 88 58 L86 46 Q60 50 34 46 Z', h); },
    },
    queue: {
        arriere: function(h) { return p('M80 30 Q106 40 100 70 Q98 92 88 102 Q93 78 85 50 Z', h) + '<circle cx="84" cy="35" r="3.5" fill="#FF4E8B" ' + TRAIT_FIN + '/>'; },
        avant: function(h) { return p(CALOTTE, h); },
    },
    chignon: {
        volume: true,
        arriere: function(h) { return '<circle cx="60" cy="17" r="13" fill="' + h + '" ' + TRAIT + '/>'; },
        avant: function(h) { return p(CALOTTE, h); },
    },
    demi_queue: {
        arriere: function(h) { return p('M28 50 Q26 106 36 112 L84 112 Q94 106 92 50 Z', h) + '<circle cx="60" cy="18" r="8" fill="' + h + '" ' + TRAIT + '/>'; },
        avant: function(h) { return p(LONG_AVANT, h); },
    },
    // Deux couettes hautes, chacune nouée avec une mèche qui retombe.
    couettes: {
        arriere: function(h) {
            return [-1, 1].map(function(s) {
                const x = 60 + s * 34;
                return '<ellipse cx="' + x + '" cy="38" rx="9" ry="13" fill="' + h + '" ' + TRAIT_FIN + '/>' +
                    '<rect x="' + (x - 3) + '" y="30" width="6" height="7" rx="3" fill="#000" opacity="0.15"/>' +
                    '<path d="M' + x + ' 48 Q' + (x + s * 5) + ' 62 ' + x + ' 76" fill="none" stroke="' + h + '" stroke-width="7" stroke-linecap="round"/>';
            }).join('');
        },
        avant: function(h) { return p(CALOTTE, h); },
    },
    // Deux chignons ronds, hauts et symétriques (space buns).
    space_buns: {
        volume: true,
        arriere: function(h) { return cercles([[41, 19], [79, 19]], 11, h); },
        avant: function(h) { return p(CALOTTE, h); },
    },
    // Boucles longues et volumineuses, qui tombent de chaque côté.
    boucles_longues: {
        volume: true,
        arriere: function(h) { return cercles([[26, 54], [24, 70], [27, 86], [33, 100], [42, 110], [60, 114], [78, 110], [87, 100], [93, 86], [96, 70], [94, 54]], 11, h); },
        avant: function(h) { return cercles([[38, 40], [47, 33], [57, 30], [67, 31], [76, 35], [83, 42]], 7, h); },
    },
};

// Chapeaux qui couvrent entièrement le dessus de la tête
const CHAPEAUX_COUVRANTS = ['bonnet', 'durag', 'turban', 'toque', 'calot', 'foulard'];

function couleurCheveux(c, id) { return c.meches === 'aucune' ? c.cheveux : 'url(#' + id + 'h)'; }

// Dégradé des mèches (déclaré une fois dans <defs>)
AV.dessin.defs = function(c, id) {
    if (c.meches === 'aucune') return '';
    if (c.mechesStyle === 'bicolore') {
        return '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="1" y2="0"><stop offset="0.5" stop-color="' + c.cheveux + '"/><stop offset="0.5" stop-color="' + c.meches + '"/></linearGradient>';
    }
    return '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" stop-color="' + c.cheveux + '"/><stop offset="1" stop-color="' + c.meches + '"/></linearGradient>';
};

// Partie arrière (dans le repère de la tête : le moteur l'entoure de la bonne transformation)
AV.dessin.cheveuxArriere = function(c, id) {
    const coupe = AV.COIFFURES[c.coiffure];
    if (!coupe || !coupe.arriere) return '';
    if (coupe.volume && CHAPEAUX_COUVRANTS.includes(c.tete)) return '';
    return coupe.arriere(couleurCheveux(c, id));
};

// Quel reflet pour quelle coupe (les coupes frisées ou en pointes n'en ont pas : leur texture suffit)
const REFLET_COUPE = {
    ras: 'bas', buzz: 'bas', waves: 'bas', degrade_bas: 'haut', degrade_moyen: 'haut', degrade_haut: 'haut', taper: 'haut',
    courts: 'haut', undercut: 'haut', man_bun: 'haut', flat_top: 'haut', cornrows: 'haut', bantu: 'haut',
    tresses: 'haut', box_braids: 'haut', knotless: 'haut', vanilles: 'haut', locks: 'haut',
    long: 'haut', lisses: 'haut', ondules: 'haut', carre: 'haut', carre_plongeant: 'haut', frange: 'haut',
    queue: 'haut', chignon: 'haut', demi_queue: 'haut', couettes: 'haut', space_buns: 'haut',
};

AV.dessin.cheveuxAvant = function(c, id) {
    const coupe = AV.COIFFURES[c.coiffure];
    if (!coupe || !coupe.avant || CHAPEAUX_COUVRANTS.includes(c.tete)) return '';
    // Le reflet est caché sous une casquette ou un chapeau
    const sousChapeau = ['casquette', 'bob', 'chapeau', 'beret'].includes(c.tete);
    return coupe.avant(couleurCheveux(c, id)) + (sousChapeau ? '' : (REFLETS[REFLET_COUPE[c.coiffure]] || ''));
};
