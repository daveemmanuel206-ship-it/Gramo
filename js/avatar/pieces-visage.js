// PIÈCES : visage, oreilles, nez, yeux, sourcils, bouche, barbe, maquillage
// Repère "tête" : 120 × 140, visage centré en (60, 56)

// ── Groupes ─────────────────────────────────────────────────────
AV.groupe({ cle: 'visage', onglet: 'visage', label: 'Forme du visage', type: 'style',
    choix: liste('ovale=Ovale|rond=Rond|carre=Carré|rectangulaire=Rectangulaire|triangulaire=Triangulaire|coeur=En cœur|long=Long|large=Large') });
AV.groupe({ cle: 'largeurMachoire', onglet: 'visage', label: 'Largeur de la mâchoire', type: 'curseur', min: 0.86, max: 1.18, pas: 0.02 });
AV.groupe({ cle: 'longueurMenton', onglet: 'visage', label: 'Longueur du menton', type: 'curseur', min: -3, max: 4, pas: 0.5 });
AV.groupe({ cle: 'oreilles', onglet: 'visage', label: 'Oreilles', type: 'style',
    choix: liste('normales=Normales|petites=Petites|grandes=Grandes|decollees=Décollées|collees=Collées|lobes_detaches=Lobes détachés|lobes_attaches=Lobes attachés') });
AV.groupe({ cle: 'largeurNez', onglet: 'visage', label: 'Largeur du nez et des narines', type: 'curseur', min: 0.75, max: 1.45, pas: 0.05 });
AV.groupe({ cle: 'nez', onglet: 'visage', label: 'Nez', type: 'style',
    choix: liste('classique=Classique|petit=Petit|grand=Grand|fin=Fin|large=Large|rond=Rond|retrousse=Retroussé|droit=Droit|aquilin=Aquilin|epate=Épaté|pointu=Pointu') });

AV.groupe({ cle: 'yeux', onglet: 'yeux', label: 'Forme des yeux', type: 'style',
    choix: liste('ronds=Ronds|ovales=Ovales|amande=En amande|etires=Étirés|tombants=Tombants|rapproches=Rapprochés|ecartes=Écartés|petits=Petits|grands=Grands|rieurs=Rieurs|clin=Clin d’œil|endormis=Endormis|etoiles=Étoiles') });
AV.groupe({ cle: 'tailleYeux', onglet: 'yeux', label: 'Taille des yeux', type: 'curseur', min: 0.75, max: 1.3, pas: 0.05 });
AV.groupe({ cle: 'ecartYeux', onglet: 'yeux', label: 'Écart des yeux', type: 'curseur', min: -3, max: 3, pas: 0.5 });
AV.groupe({ cle: 'couleurYeux', onglet: 'yeux', label: 'Couleur des yeux', type: 'couleur', perso: true, choix: PALETTE_YEUX });
AV.groupe({ cle: 'pupilles', onglet: 'yeux', label: 'Taille des pupilles', type: 'style', choix: liste('petites=Petites|normales=Normales|grandes=Grandes') });
AV.groupe({ cle: 'cils', onglet: 'yeux', label: 'Cils', type: 'style', choix: liste('aucun=Discrets|naturels=Naturels|longs=Longs|faux=Faux cils') });
AV.groupe({ cle: 'sourcils', onglet: 'yeux', label: 'Sourcils', type: 'style',
    choix: liste('naturels=Naturels|fins=Fins|epais=Épais|droits=Droits|arrondis=Arrondis|arques=Arqués|anguleux=Anguleux|courts=Courts|longs=Longs|rapproches=Rapprochés|ecartes=Écartés') });
AV.groupe({ cle: 'hauteurSourcils', onglet: 'yeux', label: 'Hauteur des sourcils', type: 'curseur', min: -3, max: 3, pas: 0.5 });
AV.groupe({ cle: 'couleurSourcils', onglet: 'yeux', label: 'Couleur des sourcils', type: 'couleur', perso: true,
    choix: [{ id: 'auto', nom: 'Comme les cheveux' }].concat(liste('#0D0D0D=Noir|#3B2414=Brun|#6B4423=Châtain|#D9A441=Blond|#B5471B=Roux|#9E9E9E=Gris')) });

AV.groupe({ cle: 'bouche', onglet: 'bouche', label: 'Expression de la bouche', type: 'style',
    choix: liste('sourire=Sourire fermé|grand=Grand sourire|dents=Sourire avec dents|ouverte=Bouche ouverte|rire=Rire|moue=Moue|pincees=Lèvres pincées|bisou=Bisou|langue=Langue tirée|neutre=Neutre') });
AV.groupe({ cle: 'tailleBouche', onglet: 'bouche', label: 'Taille de la bouche', type: 'curseur', min: 0.75, max: 1.3, pas: 0.05 });
AV.groupe({ cle: 'hauteurBouche', onglet: 'bouche', label: 'Hauteur de la bouche', type: 'curseur', min: -3, max: 3, pas: 0.5 });
AV.groupe({ cle: 'levres', onglet: 'bouche', label: 'Forme des lèvres', type: 'style',
    choix: liste('normales=Normales|fines=Fines|epaisses=Épaisses|charnues=Charnues|petite=Bouche petite|large=Bouche large|sup_fine=Lèvre supérieure fine|inf_epaisse=Lèvre inférieure épaisse') });

AV.groupe({ cle: 'barbe', onglet: 'barbe', label: 'Barbe et moustache', type: 'style',
    choix: liste('aucune=Sans barbe|trois_jours=Barbe de 3 jours|courte=Barbe courte|barbe=Barbe moyenne|longue=Barbe longue|complete=Barbe complète|bouc=Bouc|barbiche=Barbiche|moustache_fine=Moustache fine|moustache=Moustache épaisse|guidon=Moustache en guidon|favoris=Favoris') });

AV.groupe({ cle: 'rougeLevres', onglet: 'maquillage', label: 'Rouge à lèvres', type: 'style',
    choix: liste('aucun=Aucun|rouge=Rouge|rose=Rose|nude=Nude|prune=Prune|corail=Corail') });
AV.groupe({ cle: 'fard', onglet: 'maquillage', label: 'Fard à paupières', type: 'style',
    choix: liste('aucun=Aucun|#C9A0DC=Lilas|#E6B35C=Doré|#4FC3F7=Bleu|#8D6E63=Bronze|#FF8A65=Pêche|#424242=Smoky') });
AV.groupe({ cle: 'details', onglet: 'maquillage', label: 'Maquillage et détails (plusieurs choix)', type: 'multi',
    choix: liste('fond_teint=Fond de teint|blush=Blush|contouring=Contouring|highlighter=Highlighter|eyeliner=Eyeliner|mascara=Mascara|gloss=Gloss|rousseur=Taches de rousseur|grain=Grain de beauté|tache=Tache de naissance|cicatrice=Cicatrice|fossettes=Fossettes|piercing_nez=Piercing au nez|piercing_levre=Piercing à la lèvre|piercing_sourcil=Piercing au sourcil|artistique=Maquillage artistique') });
AV.groupe({ cle: 'tatouages', onglet: 'maquillage', label: 'Tatouages (plusieurs choix)', type: 'multi',
    choix: liste('bras=Bras|cou=Cou|mains=Mains|jambes=Jambes|visage=Visage') });

// ═════════════════ DESSINS ═════════════════

// Formes de visage : le dessin + l'écart des oreilles par rapport au centre
AV.VISAGES = {
    ovale:         { forme: '<ellipse cx="60" cy="56" rx="27" ry="30"/>', ox: 27 },
    rond:          { forme: '<ellipse cx="60" cy="57" rx="28.5" ry="28.5"/>', ox: 28.5 },
    carre:         { forme: '<path d="M33 42 Q33 26 60 26 Q87 26 87 42 L87 72 Q86 86 60 86 Q34 86 33 72 Z"/>', ox: 27 },
    rectangulaire: { forme: '<path d="M35 39 Q35 25 60 25 Q85 25 85 39 L85 76 Q84 88 60 88 Q36 88 35 76 Z"/>', ox: 25 },
    triangulaire:  { forme: '<path d="M39 40 Q41 26 60 26 Q79 26 81 40 L88 70 Q84 86 60 86 Q36 86 32 70 Z"/>', ox: 26 },
    coeur:         { forme: '<path d="M32 48 Q32 26 60 26 Q88 26 88 48 Q86 70 60 87 Q34 70 32 48 Z"/>', ox: 28 },
    long:          { forme: '<ellipse cx="60" cy="57" rx="25" ry="33"/>', ox: 25 },
    large:         { forme: '<ellipse cx="60" cy="57" rx="31" ry="28"/>', ox: 31 },
};

// Mâchoire (largeur) et menton (longueur) : on étire la forme du visage depuis le haut du front
AV.formeVisage = function(c) {
    return 'translate(60 26) scale(' + c.largeurMachoire + ' ' + (1 + c.longueurMenton / 60) + ') translate(-60 -26)';
};
AV.dessin.visage = function(c) {
    const v = AV.VISAGES[c.visage];
    let s = '<g fill="' + c.peau + '" ' + TRAIT + '>' + v.forme + '</g>';
    if (c.details.includes('fond_teint')) {
        s += '<g fill="' + nuance(c.peau, -0.1) + '" opacity="0.35">' + v.forme + '</g>';
    }
    return '<g transform="' + AV.formeVisage(c) + '">' + s + '</g>';
};

AV.dessin.oreilles = function(c) {
    const ox = AV.VISAGES[c.visage].ox * c.largeurMachoire;
    const p = c.peau;
    const une = function(x, s) {   // s = -1 (gauche) ou 1 (droite)
        switch (c.oreilles) {
            case 'petites':  return '<circle cx="' + x + '" cy="58" r="5.5" fill="' + p + '" ' + TRAIT + '/>';
            case 'grandes':  return '<ellipse cx="' + x + '" cy="58" rx="8" ry="9.5" fill="' + p + '" ' + TRAIT + '/>';
            case 'decollees':return '<ellipse cx="' + (x + s * 3) + '" cy="57" rx="6.5" ry="9" fill="' + p + '" ' + TRAIT + ' transform="rotate(' + (s * 20) + ' ' + (x + s * 3) + ' 57)"/>';
            case 'collees':  return '<ellipse cx="' + (x - s * 1.5) + '" cy="58" rx="5" ry="7" fill="' + p + '" ' + TRAIT + '/>';
            case 'lobes_detaches':
                return '<circle cx="' + x + '" cy="57" r="7" fill="' + p + '" ' + TRAIT + '/><circle cx="' + x + '" cy="65" r="3.4" fill="' + p + '" ' + TRAIT_FIN + '/>';
            case 'lobes_attaches':
                return '<path d="M' + (x - s * 2) + ' 50 Q' + (x + s * 9) + ' 50 ' + (x + s * 7) + ' 60 Q' + (x + s * 5) + ' 66 ' + (x - s * 2) + ' 66 Z" fill="' + p + '" ' + TRAIT + '/>';
            default:         return '<circle cx="' + x + '" cy="58" r="7" fill="' + p + '" ' + TRAIT + '/>';
        }
    };
    return une(60 - ox, -1) + une(60 + ox, 1);
};

AV.NEZ = {
    classique: 'M58 62 Q60 68 63 66',
    petit:     'M59 64 Q60 67 62 66',
    grand:     'M57 57 Q59 70 64 67',
    fin:       'M59.5 60 L59.5 66 Q61 67 62 66',
    large:     'M55 66 Q57 69 60 67 Q63 69 65 66',
    rond:      'M56 65 Q60 71 64 65',
    retrousse: 'M58 60 Q58 66 62 65 Q63 64 62 63',
    droit:     'M59 57 L59 66 L62 66',
    aquilin:   'M58 57 Q63 62 60 67 L63 66',
    epate:     'M54 66 Q56 63 58 66 Q60 68 62 66 Q64 63 66 66',
    pointu:    'M59 59 L63.5 67 L59 67',
};
AV.dessin.nez = function(c) {
    let s = '<path d="' + AV.NEZ[c.nez] + '" fill="none" stroke="#0A0A0A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>';
    if (c.nez === 'rond') s = '<circle cx="60" cy="65" r="3.5" fill="' + nuance(c.peau, 0.15) + '" opacity="0.6"/>' + s;
    return c.largeurNez === 1 ? s : '<g transform="translate(60 64) scale(' + c.largeurNez + ' 1) translate(-60 -64)">' + s + '</g>';
};

// ── Yeux ────────────────────────────────────────────────────────
AV.YEUX = {
    ronds: { rx: 6, ry: 6.5 }, ovales: { rx: 7, ry: 5 }, amande: { rx: 7, ry: 4.6, amande: true },
    etires: { rx: 7.5, ry: 3.8, rot: 10 }, tombants: { rx: 7, ry: 4.6, amande: true, rot: -12 },
    petits: { rx: 4.5, ry: 4.5 }, grands: { rx: 7.5, ry: 8 },
    rapproches: { rx: 6, ry: 6.5, dx: 3 }, ecartes: { rx: 6, ry: 6.5, dx: -3 },
    haut: { rx: 6, ry: 6.5, regard: [0, -2.6] }, bas: { rx: 6, ry: 6.5, regard: [1.6, 2.4] },
};

function formeOeil(f) {
    if (f.amande) return '<path d="M' + (-f.rx) + ' 0 Q0 ' + (-f.ry * 2) + ' ' + f.rx + ' 0 Q0 ' + (f.ry * 2) + ' ' + (-f.rx) + ' 0 Z"/>';
    return '<ellipse cx="0" cy="0" rx="' + f.rx + '" ry="' + f.ry + '"/>';
}

// Un œil ouvert dessiné autour de (0, 0)
function oeilOuvert(f, c, idClip) {
    const forme = formeOeil(f);
    const regard = f.regard || [0, 0];
    const pupille = { petites: 1.1, normales: 1.7, grandes: 2.4 }[c.pupilles];
    const liner = c.details.includes('eyeliner');
    const mascara = c.details.includes('mascara');
    let s = '';

    if (c.fard !== 'aucun') {
        s += '<ellipse cx="0" cy="' + (-f.ry * 0.75) + '" rx="' + (f.rx + 2.5) + '" ry="' + (f.ry * 0.9 + 1.5) + '" fill="' + c.fard + '" opacity="0.55"/>';
    }
    s += '<clipPath id="' + idClip + '">' + forme + '</clipPath>' +
        '<g fill="#ffffff">' + forme + '</g>' +
        '<g clip-path="url(#' + idClip + ')">' +
            '<circle cx="' + regard[0] + '" cy="' + (0.5 + regard[1]) + '" r="' + Math.min(f.ry * 0.95, 3.6) + '" fill="' + c.couleurYeux + '"/>' +
            '<circle cx="' + regard[0] + '" cy="' + (0.5 + regard[1]) + '" r="' + pupille + '" fill="#0D0D0D"/>' +
            '<circle cx="' + (regard[0] + 1.2) + '" cy="' + (regard[1] - 0.6) + '" r="1" fill="#ffffff"/>' +
        '</g>' +
        '<g fill="none" stroke="#0A0A0A" stroke-width="' + (liner ? 2.8 : 2.2) + '">' + forme + '</g>';

    if (liner) s += '<path d="M' + (-f.rx) + ' -0.5 L' + (-f.rx - 3.5) + ' -3" stroke="#0A0A0A" stroke-width="2.2" stroke-linecap="round"/>';

    // Cils : petits traits sur le coin extérieur (le côté gauche de l'œil gauche)
    const nb = { aucun: 0, naturels: 2, longs: 3, faux: 4 }[c.cils];
    const longueur = { aucun: 0, naturels: 2.2, longs: 3.4, faux: 4.2 }[c.cils];
    const ep = (c.cils === 'faux' ? 1.6 : 1.1) + (mascara ? 0.6 : 0);
    for (let i = 0; i < nb; i++) {
        const a = (195 + i * 22) * Math.PI / 180;
        const x = f.rx * Math.cos(a), y = f.ry * Math.sin(a);
        s += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' l' + (Math.cos(a) * longueur).toFixed(1) + ' ' + (Math.sin(a) * longueur - 0.8).toFixed(1) + '" stroke="#0A0A0A" stroke-width="' + ep + '" stroke-linecap="round"/>';
    }
    return s;
}

function oeilRieur()   { return '<path d="M-6 2 Q0 -5 6 2" fill="none" stroke="#0D0D0D" stroke-width="3" stroke-linecap="round"/>'; }
function oeilEndormi() { return '<path d="M-6 -1 Q0 5 6 -1" fill="none" stroke="#0D0D0D" stroke-width="3" stroke-linecap="round"/>'; }
function oeilPlisse()  { return '<path d="M-6 -3 L4 0 L-6 3" fill="none" stroke="#0D0D0D" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'; }
function oeilCoeur()   { return '<path d="M0 6 L-6.5 -0.5 Q-8 -6 -3.5 -6 Q-1 -6 0 -3 Q1 -6 3.5 -6 Q8 -6 6.5 -0.5 Z" fill="#E53935" stroke="#0A0A0A" stroke-width="1.6" stroke-linejoin="round"/>'; }
function oeilEtoile() {
    let pts = '';
    for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 8 : 3.5;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        pts += (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1) + ' ';
    }
    return '<polygon points="' + pts + '" fill="#FFD600" stroke="#0A0A0A" stroke-width="1.8" stroke-linejoin="round"/>';
}

AV.dessin.yeux = function(c, id) {
    // Dessine l'œil gauche en (x, 57) ; l'œil droit est son reflet (miroir autour de x = 60)
    const unOeil = function(cote) {
        let svg, f = AV.YEUX[c.yeux] || AV.YEUX.ronds;
        switch (c.yeux) {
            case 'rieurs':   svg = oeilRieur(); break;
            case 'endormis': svg = oeilEndormi(); break;
            case 'etoiles':  svg = oeilEtoile(); break;
            case 'coeurs':   svg = oeilCoeur(); break;
            case 'plisses':  svg = oeilPlisse(); break;
            case 'clin':     svg = cote === 'd' ? oeilRieur() : oeilOuvert(AV.YEUX.ronds, c, id + 'o' + cote); break;
            default:         svg = oeilOuvert(f, c, id + 'o' + cote);
        }
        const x = 48 + (f.dx || 0) - c.ecartYeux;
        return '<g transform="translate(' + x + ' 57) rotate(' + (f.rot || 0) + ') scale(' + c.tailleYeux + ')">' + svg + '</g>';
    };
    return unOeil('g') + miroir(unOeil('d'), 60);
};

// ── Sourcils ────────────────────────────────────────────────────
AV.SOURCILS = {
    naturels:   { d: 'M41 47 Q48 43 55 47', w: 3.5 },
    fins:       { d: 'M41 47 Q48 43 55 47', w: 2 },
    epais:      { d: 'M41 47 Q48 43 55 47', w: 5.5 },
    droits:     { d: 'M41 46 L55 46', w: 3.5 },
    arrondis:   { d: 'M41 48 Q48 40 55 48', w: 3.5 },
    arques:     { d: 'M41 48 L50 42.5 L55 46', w: 3.5 },
    anguleux:   { d: 'M40 48 L51 42 L55 47', w: 4 },
    courts:     { d: 'M44 46 Q48 44 52 46', w: 3.5 },
    longs:      { d: 'M38 48 Q48 42 57 47', w: 3.5 },
    rapproches: { d: 'M44 47 Q51 43 57 47', w: 3.5 },
    ecartes:    { d: 'M38 47 Q45 43 52 47', w: 3.5 },
};
AV.dessin.sourcils = function(c, ex) {
    const s = AV.SOURCILS[c.sourcils];
    let couleur = c.couleurSourcils;
    if (couleur === 'auto') couleur = c.coiffure === 'chauve' ? '#1a1a1a' : c.cheveux;
    const angles = (ex && ex.angles) || [0, 0];
    const dy = ((ex && ex.dy) || 0) - c.hauteurSourcils;   // curseur vers la droite = plus haut
    const trait = function(angle) {
        return '<g transform="translate(0 ' + dy + ') rotate(' + angle + ' 48 46)"><path d="' + s.d + '" fill="none" stroke="' + couleur +
            '" stroke-width="' + s.w + '" stroke-linecap="round" stroke-linejoin="round"/></g>';
    };
    return trait(angles[0]) + miroir(trait(angles[1]), 60);
};

// ── Bouche ──────────────────────────────────────────────────────
AV.LEVRES = {
    normales: { sx: 1, tu: 1, tl: 2 }, fines: { sx: 1, tu: 0.5, tl: 1 }, epaisses: { sx: 1, tu: 1.6, tl: 3 },
    charnues: { sx: 1.08, tu: 2, tl: 4 }, petite: { sx: 0.8, tu: 1, tl: 2 }, large: { sx: 1.25, tu: 1, tl: 2 },
    sup_fine: { sx: 1, tu: 0.4, tl: 3 }, inf_epaisse: { sx: 1, tu: 1, tl: 4.5 },
};
const COULEURS_LEVRES = { rouge: '#C62828', rose: '#E85A8B', nude: '#C98B6B', prune: '#6A1B4D', corail: '#FF7043' };

AV.dessin.bouche = function(c) {
    const L = AV.LEVRES[c.levres];
    const maquillee = c.rougeLevres !== 'aucun';
    const coul = maquillee ? COULEURS_LEVRES[c.rougeLevres] : melange(c.peau, '#B5474F', 0.4);
    const avecLevres = maquillee || c.levres !== 'fines';
    const bord = maquillee ? nuance(coul, 0.3) : '#0A0A0A';
    const gloss = c.details.includes('gloss');
    let s;

    switch (c.bouche) {
        case 'neutre':
            s = (avecLevres
                ? '<path d="M51 75 Q55.5 ' + (73.4 - L.tu * 0.8) + ' 60 74.4 Q64.5 ' + (73.4 - L.tu * 0.8) + ' 69 75 Z" fill="' + coul + '"/>' +
                  '<path d="M51 75 Q60 ' + (77 + L.tl * 1.6) + ' 69 75 Z" fill="' + coul + '"/>' : '') +
                '<path d="M52 75 L68 75" stroke="#0A0A0A" stroke-width="2.6" stroke-linecap="round"/>';
            break;
        case 'grand':
            s = '<path d="M48 71 Q60 87 72 71 Z" fill="#5A1A1A" stroke="' + bord + '" stroke-width="2.5" stroke-linejoin="round"/>' +
                '<path d="M50.5 72 L69.5 72 L68 75.5 L52 75.5 Z" fill="#ffffff"/>';
            break;
        case 'dents':
            s = '<path d="M48 72 Q60 85 72 72 Z" fill="#ffffff" stroke="' + bord + '" stroke-width="2.5" stroke-linejoin="round"/>' +
                '<path d="M50 74.6 Q60 79.6 70 74.6" fill="none" stroke="#BDBDBD" stroke-width="1"/>';
            break;
        case 'ouverte':
            s = '<ellipse cx="60" cy="76" rx="5.5" ry="6" fill="#5A1A1A" stroke="' + bord + '" stroke-width="2.5"/>' +
                '<path d="M56 79.5 Q60 76.5 64 79.5 Q60 82 56 79.5 Z" fill="#FF6B8B"/>';
            break;
        case 'rire':
            s = '<path d="M45 70 Q60 94 75 70 Z" fill="#5A1A1A" stroke="' + bord + '" stroke-width="2.5" stroke-linejoin="round"/>' +
                '<path d="M47.5 71 L72.5 71 L70.5 75 L49.5 75 Z" fill="#ffffff"/>' +
                '<path d="M53 85 Q60 79 67 85 Q60 89 53 85 Z" fill="#FF6B8B"/>';
            break;
        case 'moue':
            s = '<ellipse cx="60" cy="76" rx="5" ry="3.8" fill="' + coul + '" stroke="#0A0A0A" stroke-width="2"/>' +
                '<path d="M56.5 76 L63.5 76" stroke="#0A0A0A" stroke-width="1.3" stroke-linecap="round"/>';
            break;
        case 'pincees':
            s = '<path d="M53 75 Q60 76.5 67 75" fill="none" stroke="#0A0A0A" stroke-width="2.6" stroke-linecap="round"/>' +
                '<path d="M52 73.5 L53 75 M68 73.5 L67 75" stroke="#0A0A0A" stroke-width="1.5" stroke-linecap="round"/>';
            break;
        case 'bisou':
            s = '<ellipse cx="61" cy="75" rx="3.5" ry="4.2" fill="' + (maquillee ? coul : '#C2185B') + '" stroke="#0A0A0A" stroke-width="2"/>' +
                '<path d="M80 74 q2 -3 4 0 q2 -3 4 0 q-1 3 -4 5 q-3 -2 -4 -5 Z" fill="#FF4E8B"/>';
            break;
        case 'langue':
            s = '<path d="M50 72 Q60 82 70 72 Z" fill="#5A1A1A" stroke="' + bord + '" stroke-width="2.5" stroke-linejoin="round"/>' +
                '<path d="M55 76 Q60 87 65 76 Z" fill="#FF6B8B" stroke="#0A0A0A" stroke-width="2"/>';
            break;
        case 'triste':
            s = '<path d="M51 79 Q60 71 69 79" fill="none" stroke="#0A0A0A" stroke-width="3" stroke-linecap="round"/>';
            break;
        case 'grimace':
            s = '<path d="M50 78 Q55 74 60 76 Q65 74 70 78" fill="none" stroke="#0A0A0A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
            break;
        case 'ondulee':
            s = '<path d="M50 76 Q53 73 56 76 Q59 79 62 76 Q65 73 68 76 Q69.5 77.5 71 76" fill="none" stroke="#0A0A0A" stroke-width="2.6" stroke-linecap="round"/>';
            break;
        default: // sourire fermé
            s = (avecLevres
                ? '<path d="M49 72.5 Q54.5 ' + (71.4 - L.tu) + ' 60 72.6 Q65.5 ' + (71.4 - L.tu) + ' 71 72.5 Q60 80 49 72.5 Z" fill="' + coul + '"/>' +
                  '<path d="M49 72.5 Q60 80 71 72.5 Q60 ' + (80 + 2 * L.tl) + ' 49 72.5 Z" fill="' + coul + '"/>' : '') +
                '<path d="M50 73 Q60 81 70 73" fill="none" stroke="#0A0A0A" stroke-width="' + (avecLevres ? 2.4 : 3) + '" stroke-linecap="round"/>';
    }
    if (gloss && avecLevres) s += '<ellipse cx="57" cy="' + (78 + L.tl * 0.4) + '" rx="2.5" ry="0.9" fill="#ffffff" opacity="0.75"/>';

    const k = c.tailleBouche;
    return '<g transform="translate(60 ' + (75 - c.hauteurBouche) + ') scale(' + (L.sx * k) + ' ' + k + ') translate(-60 -75)">' + s + '</g>';
};

// ── Barbe ───────────────────────────────────────────────────────
AV.dessin.barbe = function(c) {
    const s = barbeSvg(c);
    return s ? '<g transform="' + AV.formeVisage(c) + '">' + s + '</g>' : '';
};
function barbeSvg(c) {
    const h = c.cheveux;
    const zoneBarbe = 'M34 60 Q36 91 60 91 Q84 91 86 60 Q80 82 60 82 Q40 82 34 60 Z';
    const moustache = '<path d="M48 70 Q54 65 60 68.5 Q66 65 72 70 Q66 73 60 71 Q54 73 48 70 Z" fill="' + h + '"/>';
    const favoris = '<path d="M33 44 L38 44 L38 66 Q35 68 33 64 Z" fill="' + h + '" ' + TRAIT_FIN + '/>';
    switch (c.barbe) {
        case 'trois_jours':
            return '<path d="' + zoneBarbe + '" fill="' + h + '" opacity="0.28"/><path d="M48 70 Q60 66 72 70 Q60 73 48 70 Z" fill="' + h + '" opacity="0.3"/>';
        case 'courte':
            return '<path d="M35 63 Q37 86 60 87 Q83 86 85 63 Q79 80 60 80 Q41 80 35 63 Z" fill="' + h + '" ' + TRAIT_FIN + '/>';
        case 'barbe':
            return '<path d="M34 62 Q36 91 60 91 Q84 91 86 62 Q80 82 60 82 Q40 82 34 62 Z" fill="' + h + '" ' + TRAIT_FIN + '/>';
        case 'longue':
            return '<path d="M34 62 Q33 100 60 104 Q87 100 86 62 Q80 82 60 82 Q40 82 34 62 Z" fill="' + h + '" ' + TRAIT_FIN + '/>';
        case 'complete':
            return favoris + miroir(favoris, 60) +
                '<path d="M34 62 Q36 93 60 93 Q84 93 86 62 Q80 82 60 82 Q40 82 34 62 Z" fill="' + h + '" ' + TRAIT_FIN + '/>' + moustache;
        case 'bouc':
            return '<path d="M51 80 Q60 92 69 80 Q60 85 51 80 Z" fill="' + h + '" ' + TRAIT_FIN + '/>' + moustache;
        case 'barbiche':
            return '<path d="M55.5 82 L60 94 L64.5 82 Q60 84 55.5 82 Z" fill="' + h + '" ' + TRAIT_FIN + '/>';
        case 'moustache_fine':
            return '<path d="M50 70.5 Q55 68.5 60 69.8 Q65 68.5 70 70.5" fill="none" stroke="' + h + '" stroke-width="2" stroke-linecap="round"/>';
        case 'moustache':
            return moustache;
        case 'guidon':
            return '<path d="M46 65 Q45 70 50 71 Q55 67 60 69.5 Q65 67 70 71 Q75 70 74 65 Q72 69 66 68.5 Q60 66 54 68.5 Q48 69 46 65 Z" fill="' + h + '" stroke="#0A0A0A" stroke-width="1"/>';
        case 'favoris':
            return favoris + miroir(favoris, 60);
        default: return '';
    }
}

// ── Maquillage et détails du visage ─────────────────────────────
// couche 'peau' = sous les yeux / la bouche ; couche 'dessus' = par-dessus
AV.dessin.details = function(c, couche) {
    const d = c.details;
    let s = '';
    if (couche === 'peau') {
        if (d.includes('contouring')) s += '<path d="M35 58 Q37 72 46 80 M85 58 Q83 72 74 80" fill="none" stroke="' + nuance(c.peau, 0.35) + '" stroke-width="4" opacity="0.35" stroke-linecap="round"/>';
        if (d.includes('highlighter')) s += '<ellipse cx="41" cy="63" rx="5" ry="2.2" fill="#ffffff" opacity="0.35"/><ellipse cx="79" cy="63" rx="5" ry="2.2" fill="#ffffff" opacity="0.35"/><path d="M60 50 L60 61" stroke="#ffffff" stroke-width="1.6" opacity="0.4" stroke-linecap="round"/>';
        if (d.includes('blush')) s += '<ellipse cx="39" cy="68" rx="5.5" ry="3.2" fill="#FF4E8B" opacity="0.4"/><ellipse cx="81" cy="68" rx="5.5" ry="3.2" fill="#FF4E8B" opacity="0.4"/>';
        if (d.includes('tache')) s += '<path d="M73 70 q3 -3 6 -1 q2 3 -1 5 q-4 1 -5 -4 Z" fill="' + nuance(c.peau, 0.3) + '" opacity="0.6"/>';
        if (d.includes('artistique')) s += '<path d="M36 64 L46 66 M36 69 L46 70 M84 64 L74 66 M84 69 L74 70" stroke="#00E5FF" stroke-width="2.2" stroke-linecap="round"/><circle cx="60" cy="40" r="2.5" fill="#FF4E8B"/>';
    } else {
        if (d.includes('rousseur')) {
            s += [[37, 66], [41, 69], [44, 65], [76, 65], [79, 69], [83, 66], [57, 62], [63, 62]].map(function(p) {
                return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.3" fill="#6B3E1E" opacity="0.7"/>';
            }).join('');
        }
        if (d.includes('grain')) s += '<circle cx="73" cy="71" r="1.5" fill="#2B1A0E"/>';
        if (d.includes('cicatrice')) s += '<path d="M74 45 L79 56 M74.5 48.5 L77.5 47.5 M76 51.5 L79 50.5" stroke="' + nuance(c.peau, 0.4) + '" stroke-width="1.6" stroke-linecap="round"/>';
        if (d.includes('fossettes')) s += '<path d="M46 76 q1 2 2.5 1.5 M74 76 q-1 2 -2.5 1.5" fill="none" stroke="#0A0A0A" stroke-width="1.3" opacity="0.5" stroke-linecap="round"/>';
        if (d.includes('piercing_nez')) s += '<circle cx="64.5" cy="66" r="1.7" fill="none" stroke="#FFD600" stroke-width="1.4"/>';
        if (d.includes('piercing_levre')) s += '<path d="M64 79 a2 2 0 1 0 2.5 1.5" fill="none" stroke="#C0C0C0" stroke-width="1.4"/>';
        if (d.includes('piercing_sourcil')) s += '<circle cx="76.5" cy="43.5" r="1.1" fill="#C0C0C0"/><circle cx="77.5" cy="48" r="1.1" fill="#C0C0C0"/>';
        if (c.tatouages.includes('visage')) s += '<path d="M78 63 l1.2 2.6 2.8 0.3 -2.1 1.9 0.6 2.8 -2.5 -1.4 -2.5 1.4 0.6 -2.8 -2.1 -1.9 2.8 -0.3 Z" fill="#1A1A2E" opacity="0.8"/>';
    }
    return s;
};

// Boucles d'oreilles (sous les oreilles, qui dépendent de la forme du visage)
AV.dessin.bijouxTete = function(c) {
    const ox = AV.VISAGES[c.visage].ox * c.largeurMachoire;
    let s = '';
    if (c.bijoux.includes('boucles')) {
        s += '<circle cx="' + (60 - ox) + '" cy="68" r="3.5" fill="#FFD600" ' + TRAIT_FIN + '/><circle cx="' + (60 + ox) + '" cy="68" r="3.5" fill="#FFD600" ' + TRAIT_FIN + '/>';
    }
    if (c.bijoux.includes('creoles')) {
        s += '<circle cx="' + (60 - ox) + '" cy="71" r="5" fill="none" stroke="#FFD600" stroke-width="2"/><circle cx="' + (60 + ox) + '" cy="71" r="5" fill="none" stroke="#FFD600" stroke-width="2"/>';
    }
    return s;
};
