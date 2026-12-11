// ═══════════════════════════════════════════════════════════════
// MOTEUR D'AVATAR GRAMO (v2)
// ═══════════════════════════════════════════════════════════════
// Principe : l'avatar est un dessin SVG construit en CALQUES superposés
// (fond → cheveux arrière → jambes → bas → chaussures → torse → haut → bras
//  → tête → yeux → bouche → barbe → cheveux avant → lunettes → chapeau…).
//
// Chaque caractéristique est une CLÉ indépendante d'un objet JSON :
//   { peau: '#8B5A2B', coiffure: 'afro', bas: 'jean_droit', bijoux: ['chaine'] … }
// Changer une clé ne touche jamais les autres.
//
// Les pièces (cheveux, vêtements…) sont rangées dans js/avatar/pieces-*.js.
// Pour AJOUTER une coiffure, une chaussure… : on ajoute une ligne dans la liste
// du groupe ET son dessin dans le fichier de pièces. Rien d'autre à toucher.
//
// Repère du dessin : 200 × 360. La tête garde l'ancien repère 120 × 140
// (agrandi ×1,5), ce qui permet de réutiliser les dessins de la v1.

const AV = {
    version: 2,
    onglets: [],      // [{ id, label, icone }]
    groupes: [],      // [{ id, cle, onglet, label, type, choix, perso }]
    dessin: {},       // fonctions de dessin, remplies par les fichiers de pièces
    uid: 0,           // compteur pour des identifiants SVG uniques (dégradés, masques)
};

// ── Petits outils ───────────────────────────────────────────────
const TRAIT = 'stroke="#0A0A0A" stroke-width="3"';
const TRAIT_FIN = 'stroke="#0A0A0A" stroke-width="2"';
const NOIR = '#0A0A0A';

// "afro=Afro|ras=Ras" → [{ id:'afro', nom:'Afro' }, …]  (écriture compacte des listes)
function liste(texte) {
    return texte.split('|').map(function(morceau) {
        const p = morceau.split('=');
        return { id: p[0].trim(), nom: (p[1] || p[0]).trim() };
    });
}

// Assombrit (f > 0) ou éclaircit (f < 0) une couleur #RRGGBB
function nuance(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const canal = function(v) {
        const r = f > 0 ? v * (1 - f) : v + (255 - v) * -f;
        return Math.max(0, Math.min(255, Math.round(r)));
    };
    const r = canal(n >> 16), g = canal((n >> 8) & 255), b = canal(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Mélange deux couleurs (t = 0 → a, t = 1 → b)
function melange(a, b, t) {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    const m = function(s) { return Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t); };
    return '#' + ((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1);
}

// Silhouette avec un contour UNIQUE autour de plusieurs formes :
// on dessine d'abord toutes les formes en noir épais (le contour), puis par-dessus en couleur.
function silhouette(formes, couleur, epaisseur) {
    const e = epaisseur || 5;
    return '<g fill="' + NOIR + '" stroke="' + NOIR + '" stroke-width="' + e + '" stroke-linejoin="round">' + formes + '</g>' +
        '<g fill="' + couleur + '">' + formes + '</g>';
}

// Miroir horizontal autour de x = cx (pour dessiner la moitié droite à partir de la gauche)
function miroir(svg, cx) {
    return '<g transform="translate(' + (2 * cx) + ' 0) scale(-1 1)">' + svg + '</g>';
}

// ── Déclaration des onglets et des groupes d'options ────────────
// type : 'style' (un choix), 'couleur' (pastilles), 'multi' (plusieurs cases), 'preset' (tenue complète),
//        'curseur' (réglage fin : nombre entre min et max, ex. largeur du nez)
AV.onglet = function(id, label, icone) { AV.onglets.push({ id: id, label: label, icone: icone }); };
AV.groupe = function(def) {
    def.id = def.id || def.cle;
    AV.groupes.push(def);
};
AV.groupesDe = function(cle) { return AV.groupes.filter(function(g) { return g.cle === cle; }); };

// ── Palettes partagées ──────────────────────────────────────────
const PALETTE_PEAU = liste('#FBE1CF=Très claire|#F1C7A5=Claire|#E5B48D=Beige|#D9A47A=Dorée|#C68A5E=Mate|#B9784A=Caramel|#8B5A2B=Brune|#6B3E1E=Brun foncé|#4A2A12=Très foncée');
const PALETTE_CHEVEUX = liste('#0D0D0D=Noir|#3B2414=Brun|#6B4423=Châtain|#D9A441=Blond|#EDE3C4=Blond platine|#B5471B=Roux|#9E9E9E=Gris|#F2F2F2=Blanc|#2D6CDF=Bleu|#D32F2F=Rouge|#7B3FE4=Violet|#FF8FB1=Rose|#2E9E5B=Vert');
const PALETTE_VETEMENTS = liste('#FF6B2B=Orange GRAMO|#2962FF=Bleu|#00D166=Vert|#FF4E8B=Rose|#1A1A2E=Nuit|#FFD600=Jaune|#FFFFFF=Blanc|#8B5CF6=Violet|#111111=Noir|#8E8E93=Gris|#D8C3A5=Beige|#6B7B3A=Kaki|#7B1E2B=Bordeaux|#1F3A5F=Marine|#D32F2F=Rouge|#7FC8F8=Ciel|#2B4C7E=Jean|#6F93C4=Jean clair|#2A2A2E=Jean noir');
const PALETTE_YEUX = liste('#1A1A1A=Noir|#3B2414=Marron|#2D6CDF=Bleu|#2E9E5B=Vert|#8A9BA8=Gris|#8E6A2E=Noisette');

// ── Valeurs par défaut (toutes les clés existent toujours) ──────
const AVATAR_DEFAUT = {
    version: 2,
    // Corps
    presentation: 'androgyne', taille: 'moyen', corpulence: 'normale', epaules: 'normales', cou: 'normal',
    peau: '#8B5A2B',
    // Visage
    visage: 'ovale', oreilles: 'normales', nez: 'classique',
    yeux: 'ronds', couleurYeux: '#3B2414', pupilles: 'normales', cils: 'naturels',
    sourcils: 'naturels', couleurSourcils: 'auto',
    bouche: 'sourire', levres: 'normales',
    // Cheveux & barbe
    coiffure: 'afro', cheveux: '#0D0D0D', meches: 'aucune', mechesStyle: 'ombre',
    barbe: 'aucune',
    // Maquillage & détails
    rougeLevres: 'aucun', fard: 'aucun', details: [], tatouages: [],
    // Vêtements
    tenue: 'tshirt', couleurTenue: '#FF6B2B', motifHaut: 'uni', tablier: 'aucun', logo: 'aucun',
    bas: 'jean_droit', couleurBas: '#2B4C7E', motifBas: 'uni',
    chaussures: 'sneakers_basses', couleurChaussures: '#FFFFFF',
    // Accessoires
    lunettes: 'aucune', tete: 'aucun', couAcc: 'aucun', sac: 'aucun', bijoux: [], equipement: [],
    // Attitude
    expression: 'aucune', pose: 'repos', geste: 'coucou',
    // Décor
    fond: '#FFD600', decor: 'uni', miroir: false,
    // Réglages fins (curseurs) : 1 = taille normale, 0 = position normale
    largeurCou: 1, largeurNez: 1, tailleYeux: 1, ecartYeux: 0, hauteurSourcils: 0,
    tailleBouche: 1, hauteurBouche: 0, largeurMachoire: 1, longueurMenton: 0, tailleTete: 1,
};

const CLES_MULTI = ['details', 'tatouages', 'bijoux', 'equipement'];

// ── Migration : un avatar de la v1 (ou abîmé) devient un avatar v2 valide ──
AV.migrer = function(source) {
    const c = Object.assign({}, source || {});

    if (!c.version) {
        // v1 : "accessoire" mélangeait lunettes, chapeaux et bijoux ; "joues" était un choix unique
        const a = c.accessoire;
        if (a === 'lunettes') c.lunettes = 'rondes';
        if (a === 'soleil') c.lunettes = 'soleil';
        if (['casquette', 'bonnet', 'bandeau', 'casque', 'couronne'].includes(a)) c.tete = a;
        if (a === 'boucles') c.bijoux = ['boucles'];
        if (c.joues === 'rougies') c.details = ['blush'];
        if (c.joues === 'rousseur') c.details = ['rousseur'];
        delete c.accessoire;
        delete c.joues;
        // Les anciens avatars n'avaient ni cils ni lèvres dessinées : on garde leur look
        if (c.cils === undefined) c.cils = 'aucun';
        if (c.levres === undefined) c.levres = 'fines';
    }

    const propre = JSON.parse(JSON.stringify(AVATAR_DEFAUT));
    Object.keys(propre).forEach(function(cle) {
        if (c[cle] === undefined) return;
        if (CLES_MULTI.includes(cle)) {
            propre[cle] = Array.isArray(c[cle]) ? c[cle].slice() : [];
        } else if (AV.valeurValide(cle, c[cle])) {
            propre[cle] = c[cle];
        }
    });
    // Pas encore de geste signature (ancien avatar) : on lui en donne un, propre à cet avatar
    if (!AV.valeurValide('geste', c.geste) || c.geste === undefined) propre.geste = AV.gesteParDefaut(source);
    propre.version = AV.version;
    return propre;
};

// Une valeur est valide si elle existe dans un des groupes de cette clé
// (ou si c'est une couleur #RRGGBB pour un groupe qui accepte la couleur perso)
AV.valeurValide = function(cle, valeur) {
    const groupes = AV.groupesDe(cle);
    if (groupes.length === 0) return true;   // clé technique (miroir…)
    return groupes.some(function(g) {
        if (g.type === 'curseur') return typeof valeur === 'number' && valeur >= g.min && valeur <= g.max;
        if (g.perso && /^#[0-9a-fA-F]{6}$/.test(valeur)) return true;
        return g.choix.some(function(ch) { return ch.id === valeur; });
    });
};

// ── Géométrie du corps (calculée à partir des choix "Corps") ────
AV.geometrie = function(c) {
    const pres = { masculin: { e: 3, w: 2, h: 0 }, feminin: { e: -4, w: -4, h: 9 }, androgyne: { e: 0, w: 0, h: 4 } }[c.presentation];
    const corp = { mince: { e: -5, w: -4, h: -4, m: 13 }, athletique: { e: 5, w: 0, h: 0, m: 17 },
                   normale: { e: 0, w: 2, h: 2, m: 15 }, corpulente: { e: 6, w: 14, h: 10, m: 19 } }[c.corpulence];
    const ep = { etroites: -5, normales: 0, larges: 6 }[c.epaules];
    const T = 142 + { court: -6, normal: 0, long: 7 }[c.cou];      // haut du torse
    const L = { petit: 78, moyen: 92, grand: 104 }[c.taille];       // longueur des jambes
    const H = 30 + pres.h + corp.h;                                  // demi-largeur des hanches
    const hanche = T + 86;
    return {
        T: T,
        E: 36 + pres.e + corp.e + ep,      // demi-largeur des épaules
        W: 26 + pres.w + corp.w,           // demi-largeur de la taille
        H: H,
        hanche: hanche,
        cheville: hanche + L,
        m: corp.m,                         // épaisseur des bras
        cou: 14 * c.largeurCou,            // demi-largeur du cou
        jambe: H * 0.92,                   // largeur d'une cuisse
        xJambes: [100 - H * 0.5, 100 + H * 0.5],
    };
};

// ── Assemblage final ────────────────────────────────────────────
// options.cadrage   : 'portrait' (tête + épaules, pour les petites vignettes) ou 'entier'
// options.vue       : un cadre précis "x y largeur hauteur" (zoom pour les miniatures de l'éditeur)
// options.miniature : fond neutre, sans décor (pour les vignettes de choix)
// options.anime     : ajoute les animations (respiration, gestes) — seulement dans l'aperçu
// options.geste     : 'une' = joue le geste signature une fois (quand on touche l'avatar),
//                     'vie' = le geste de temps en temps + clignements (profil),
//                     'fige' = montre le geste figé (vignette) ; avec anime, le geste tourne en boucle
function dessinerAvatar(config, options) {
    const c = AV.migrer(config);
    const o = options || {};
    const D = AV.dessin;
    const P = AV.geometrie(c);
    const ex = D.expression ? D.expression(c) : {};
    const cv = Object.assign({}, c, ex.remplace || {});   // l'expression peut remplacer yeux / bouche
    const id = 'av' + (++AV.uid);                           // identifiants uniques pour ce dessin
    const geste = o.geste || (o.anime ? 'boucle' : null);   // mode du geste signature
    P.id = id;                                              // pour retrouver les motifs (dégradés, tissus) de ce dessin

    const vue = o.vue || (o.cadrage === 'entier' ? '0 0 200 360' : '25 0 150 175');

    // Mâchoire, menton et taille de tête : déformations douces de la tête entière
    const tete =
        D.oreilles(cv) + D.visage(cv) + D.details(cv, 'peau') +
        D.cheveuxAvant(cv, id) + AV.appliquerGeste(c, 'sourcils', D.sourcils(cv, ex), [0, 0], geste) +
        AV.animerYeux(cv, D.yeux(cv, id), id, geste) + D.nez(cv) +
        D.details(cv, 'dessus') + D.barbe(cv) +
        AV.animerBouche(cv, D.bouche(cv), function(forme) { return D.bouche(Object.assign({}, cv, { bouche: forme })); }, geste) + (ex.extras || '') +
        D.lunettes(cv) + D.chapeau(cv) + D.bijouxTete(cv);

    const corps =
        D.ombre(P) +
        D.jambes(cv, P) + D.bas(cv, P, id) + D.chaussures(cv, P) +
        // Contour des bras SOUS le torse : l'épaule et la manche forment une seule silhouette
        D.brasContour(cv, P, o.anime, geste) +
        D.cou(cv, P) + D.torse(cv, P) + D.haut(cv, P, id) + (D.logo ? D.logo(cv, P) : '') + D.tablier(cv, P) +
        D.accessoiresCorps(cv, P) + D.bras(cv, P, o.anime, geste) + D.objetMain(cv, P, o.anime, geste);

    // Repère de la tête : ancien repère 120×140 agrandi ×1,5, puis réglages fins
    const k = c.tailleTete;
    const transformTete = 'translate(100 84) scale(' + (1.5 * k) + ') translate(-60 -55.3333)';

    // La tête (et les cheveux de derrière) bougent ensemble, autour de la base du cou
    const cou = [100, P.T - 8];
    let contenu =
        AV.appliquerGeste(c, 'tete', '<g transform="' + transformTete + '">' + D.cheveuxArriere(cv, id) + '</g>', cou, geste) +
        corps +
        AV.appliquerGeste(c, 'tete', '<g transform="' + transformTete + '">' + tete + '</g>', cou, geste);
    // Le corps entier : pivot aux pieds (danse, saut, tour sur soi-même)
    contenu = AV.appliquerGeste(c, 'corps', contenu, [100, P.cheville + 10], geste);

    if (c.miroir) contenu = miroir(contenu, 100);

    // Animation de respiration : tout le personnage monte et descend doucement
    if (o.anime) {
        contenu = '<g>' + contenu + '<animateTransform attributeName="transform" type="translate" values="0 0; 0 -1.6; 0 0" dur="3.2s" repeatCount="indefinite"/></g>';
    }

    const fond = o.miniature ? '#FFF7EE' : c.fond;
    return '<svg viewBox="' + vue + '" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' + (D.defs ? D.defs(cv, id) : '') + (AV.defsMotifs ? AV.defsMotifs(cv, id) : '') + '</defs>' +
        (o.sansFond ? '' : '<rect x="-50" y="-50" width="300" height="460" fill="' + fond + '"/>') +   // sansFond : avatar détouré (chat)
        (o.miniature || o.sansFond ? '' : D.decor(c, o.cadrage)) +
        contenu +
    '</svg>';
}

// ── Annuler / Rétablir ──────────────────────────────────────────
// On garde des "photos" JSON de l'avatar avant chaque modification.
function Historique(max) {
    this.passe = [];
    this.futur = [];
    this.max = max || 60;
}
Historique.prototype.noter = function(etat) {
    this.passe.push(JSON.stringify(etat));
    if (this.passe.length > this.max) this.passe.shift();
    this.futur = [];   // une nouvelle action efface ce qu'on pouvait rétablir
};
Historique.prototype.annuler = function(etat) {
    if (!this.passe.length) return null;
    this.futur.push(JSON.stringify(etat));
    return JSON.parse(this.passe.pop());
};
Historique.prototype.retablir = function(etat) {
    if (!this.futur.length) return null;
    this.passe.push(JSON.stringify(etat));
    return JSON.parse(this.futur.pop());
};
Historique.prototype.vider = function() { this.passe = []; this.futur = []; };
