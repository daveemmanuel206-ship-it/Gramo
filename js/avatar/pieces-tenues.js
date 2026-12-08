// PIÈCES : hauts, tabliers, bas, chaussures, lunettes, chapeaux, accessoires, tenues complètes
// Corps : repère 200 × 360 (P = géométrie du corps). Lunettes / chapeaux : repère "tête" 120 × 140.

// ── Groupes ─────────────────────────────────────────────────────
AV.groupe({ cle: 'tenue', onglet: 'hauts', label: 'Haut', type: 'style',
    choix: liste('tshirt=T-shirt|polo=Polo|debardeur=Débardeur|crop_top=Crop top|top_bretelles=Top à bretelles|robe=Robe|dashiki=Dashiki|cardigan=Cardigan|veste_survet=Veste de survêtement|parka=Parka|chemise=Chemise|chemise_oversize=Chemise oversize|sweat=Sweat-shirt|hoodie=Hoodie|pull=Pull|col_roule=Col roulé|veste_jean=Veste en jean|blouson=Blouson|bomber=Bomber|veste_cuir=Veste en cuir|doudoune=Doudoune|manteau=Manteau|blazer=Blazer|costume=Costume|maillot=Maillot de sport|wax=Pagne wax|boubou=Boubou|gilet=Gilet professionnel|veste=Veste ouverte|travail=Tenue de travail|veste_cuisine=Veste de cuisine') });
AV.groupe({ cle: 'couleurTenue', onglet: 'hauts', label: 'Couleur du haut (et du chapeau)', type: 'couleur', perso: true, choix: PALETTE_VETEMENTS });
// Motifs de tissu : ils s'appliquent à N'IMPORTE QUEL haut ou bas → beaucoup plus de styles possibles
const MOTIFS = 'uni=Uni|rayures=Rayures|carreaux=Carreaux|pois=Pois|wax=Wax|kente=Kente|camouflage=Camouflage|fleurs=Fleurs|bandes=Bandes sport';
AV.groupe({ cle: 'motifHaut', onglet: 'hauts', label: 'Motif du tissu', type: 'style', choix: liste(MOTIFS) });
// Marques streetwear inventées pour GRAMO (aucune marque réelle, pour ne prendre aucun risque de contrefaçon).
AV.groupe({ cle: 'logo', onglet: 'hauts', label: 'Logo streetwear', type: 'style',
    choix: liste('aucun=Aucun|gramo_originals=GRAMO Originals|abj_crew=ABJ Crew|wax_republic=Wax Republic') });
AV.groupe({ cle: 'tablier', onglet: 'hauts', label: 'Tablier', type: 'style', choix: liste('aucun=Aucun|blanc=Blanc|noir=Noir|rouge=Rouge|brun=Brun|raye=Rayé|court_noir=Tablier court') });

AV.groupe({ cle: 'bas', onglet: 'bas', label: 'Bas', type: 'style',
    choix: liste('jean_slim=Jean slim|jean_skinny=Jean skinny|jean_droit=Jean droit|jean_baggy=Jean baggy|jean_cargo=Jean cargo|short_jean=Short en jean|classique=Pantalon classique|costume=Pantalon de costume|jogging=Jogging|short=Short|bermuda=Bermuda|large=Pantalon large|legging=Legging|jupe_courte=Jupe courte|jupe_crayon=Jupe crayon|jupe_longue=Jupe longue|jupe_plissee=Jupe plissée|pagne=Pagne noué|cuisine=Pantalon de cuisine') });
AV.groupe({ cle: 'couleurBas', onglet: 'bas', label: 'Couleur du bas', type: 'couleur', perso: true, choix: PALETTE_VETEMENTS });
AV.groupe({ cle: 'motifBas', onglet: 'bas', label: 'Motif du tissu', type: 'style', choix: liste(MOTIFS) });

AV.groupe({ cle: 'chaussures', onglet: 'chaussures', label: 'Chaussures', type: 'style',
    choix: liste('sneakers_basses=Sneakers basses|sneakers_montantes=Sneakers montantes|sport=Baskets de sport|running=Running|toile=Baskets en toile|plateforme=Baskets plateforme|retro=Baskets rétro|rando=Chaussures de rando|mules=Mules|mocassins=Mocassins|derbies=Derbies|richelieus=Richelieus|bottes=Bottes|bottines=Bottines|chelsea=Chelsea boots|sandales=Sandales|claquettes=Claquettes|tongs=Tongs|escarpins=Escarpins|ballerines=Ballerines|travail=Chaussures de travail|cuisine=Antidérapantes de cuisine') });
AV.groupe({ cle: 'couleurChaussures', onglet: 'chaussures', label: 'Couleur', type: 'couleur', perso: true,
    choix: liste('#FFFFFF=Blanc|#111111=Noir|#6B3E1E=Marron|#D8C3A5=Beige|#D32F2F=Rouge|#2962FF=Bleu|#FF6B2B=Orange|#FF4E8B=Rose|#8E8E93=Gris') });

AV.groupe({ cle: 'lunettes', onglet: 'accessoires', label: 'Lunettes', type: 'style',
    choix: liste('aucune=Aucune|rondes=Rondes|carrees=Carrées|rectangulaires=Rectangulaires|ovales=Ovales|aviateur=Aviateur|papillon=Papillon|sans_monture=Sans monture|epaisses=Monture épaisse|soleil=Lunettes de soleil|sport=Sportives|futuristes=Futuristes') });
AV.groupe({ cle: 'tete', onglet: 'accessoires', label: 'Tête', type: 'style',
    choix: liste('aucun=Rien|casquette=Casquette|bonnet=Bonnet|bob=Bob|chapeau=Chapeau|beret=Béret|bandeau=Bandeau|foulard=Foulard|durag=Durag|turban=Turban|couronne=Couronne|diademe=Diadème|serre_tete=Serre-tête|casque=Casque audio|toque=Toque de chef|calot=Calot') });
AV.groupe({ cle: 'couAcc', onglet: 'accessoires', label: 'Au cou', type: 'style', choix: liste('aucun=Rien|cravate=Cravate|noeud=Nœud papillon|echarpe=Écharpe') });
AV.groupe({ cle: 'sac', onglet: 'accessoires', label: 'Sac', type: 'style', choix: liste('aucun=Aucun|sac_dos=Sac à dos|banane=Sac banane|sacoche=Sacoche|sac_main=Sac à main') });
AV.groupe({ cle: 'bijoux', onglet: 'accessoires', label: 'Bijoux (plusieurs choix)', type: 'multi',
    choix: liste('boucles=Boucles d’oreilles|creoles=Créoles|chaine=Chaîne|collier=Collier|montre=Montre|bracelet=Bracelet|bague=Bague') });
AV.groupe({ cle: 'equipement', onglet: 'accessoires', label: 'Équipement (plusieurs choix)', type: 'multi',
    choix: liste('ceinture=Ceinture|bretelles=Bretelles|badge=Badge nominatif|gants=Gants|chaussettes=Chaussettes hautes') });

// ── Tenues complètes : elles changent SEULEMENT les vêtements et accessoires ──
AV.TENUES = {
    chef:        { nom: '👨‍🍳 Chef cuisinier', tenue: 'veste_cuisine', couleurTenue: '#FFFFFF', tablier: 'blanc', bas: 'cuisine', couleurBas: '#111111', chaussures: 'cuisine', couleurChaussures: '#111111', tete: 'toque', couAcc: 'aucun', sac: 'aucun', equipement: [] },
    patissier:   { nom: '🧁 Pâtissier', tenue: 'veste_cuisine', couleurTenue: '#FFFFFF', tablier: 'raye', bas: 'classique', couleurBas: '#111111', chaussures: 'cuisine', couleurChaussures: '#FFFFFF', tete: 'calot', couAcc: 'aucun', sac: 'aucun', equipement: [] },
    boulanger:   { nom: '🥖 Boulanger', tenue: 'tshirt', couleurTenue: '#FFFFFF', tablier: 'blanc', bas: 'classique', couleurBas: '#D8C3A5', chaussures: 'travail', couleurChaussures: '#111111', tete: 'calot', couAcc: 'aucun', sac: 'aucun', equipement: [] },
    serveur:     { nom: '🤵 Serveur', tenue: 'gilet', couleurTenue: '#111111', tablier: 'court_noir', bas: 'classique', couleurBas: '#111111', chaussures: 'derbies', couleurChaussures: '#111111', tete: 'aucun', couAcc: 'noeud', sac: 'aucun', equipement: ['badge'] },
    serveuse:    { nom: '💁 Serveuse', tenue: 'chemise', couleurTenue: '#FFFFFF', tablier: 'court_noir', bas: 'jupe_courte', couleurBas: '#111111', chaussures: 'ballerines', couleurChaussures: '#111111', tete: 'aucun', couAcc: 'aucun', sac: 'aucun', equipement: ['badge'] },
    livreur:     { nom: '🛵 Livreur', tenue: 'blouson', couleurTenue: '#FF6B2B', tablier: 'aucun', bas: 'jogging', couleurBas: '#1A1A2E', chaussures: 'sneakers_basses', couleurChaussures: '#FFFFFF', tete: 'casquette', couAcc: 'aucun', sac: 'sac_dos', equipement: [] },
    barista:     { nom: '☕ Barista', tenue: 'tshirt', couleurTenue: '#111111', tablier: 'brun', bas: 'jean_droit', couleurBas: '#2B4C7E', chaussures: 'retro', couleurChaussures: '#D8C3A5', tete: 'aucun', couAcc: 'aucun', sac: 'aucun', equipement: ['badge'] },
    responsable: { nom: '👔 Responsable', tenue: 'blazer', couleurTenue: '#1F3A5F', tablier: 'aucun', bas: 'costume', couleurBas: '#1F3A5F', chaussures: 'richelieus', couleurChaussures: '#111111', tete: 'aucun', couAcc: 'cravate', sac: 'aucun', equipement: ['badge'] },
    caissier:    { nom: '🧾 Caissier', tenue: 'polo', couleurTenue: '#FF6B2B', tablier: 'aucun', bas: 'jean_droit', couleurBas: '#2A2A2E', chaussures: 'sneakers_basses', couleurChaussures: '#111111', tete: 'casquette', couAcc: 'aucun', sac: 'aucun', equipement: ['badge'] },
    commis:      { nom: '🔪 Commis de cuisine', tenue: 'veste_cuisine', couleurTenue: '#FFFFFF', tablier: 'blanc', bas: 'cuisine', couleurBas: '#111111', chaussures: 'cuisine', couleurChaussures: '#111111', tete: 'calot', couAcc: 'aucun', sac: 'aucun', equipement: [] },
    streetwear:  { nom: '🧢 Streetwear', tenue: 'hoodie', couleurTenue: '#111111', tablier: 'aucun', bas: 'jean_baggy', couleurBas: '#6F93C4', chaussures: 'sneakers_montantes', couleurChaussures: '#FFFFFF', tete: 'casquette', couAcc: 'aucun', sac: 'banane', equipement: [] },
    casual:      { nom: '👕 Casual', tenue: 'tshirt', couleurTenue: '#FFFFFF', tablier: 'aucun', bas: 'jean_droit', couleurBas: '#2B4C7E', chaussures: 'sneakers_basses', couleurChaussures: '#FFFFFF', tete: 'aucun', couAcc: 'aucun', sac: 'aucun', equipement: [] },
    sport:       { nom: '⚽ Sport', tenue: 'maillot', couleurTenue: '#00D166', tablier: 'aucun', bas: 'short', couleurBas: '#111111', chaussures: 'sport', couleurChaussures: '#FFFFFF', tete: 'bandeau', couAcc: 'aucun', sac: 'aucun', equipement: ['chaussettes'] },
    luxe:        { nom: '💎 Luxe', tenue: 'veste_cuir', couleurTenue: '#111111', tablier: 'aucun', bas: 'jean_slim', couleurBas: '#2A2A2E', chaussures: 'chelsea', couleurChaussures: '#111111', tete: 'aucun', couAcc: 'aucun', sac: 'sacoche', equipement: ['ceinture'] },
    elegant:     { nom: '🎩 Élégant', tenue: 'blazer', couleurTenue: '#7B1E2B', tablier: 'aucun', bas: 'classique', couleurBas: '#111111', chaussures: 'mocassins', couleurChaussures: '#6B3E1E', tete: 'aucun', couAcc: 'aucun', sac: 'aucun', equipement: ['ceinture'] },
    traditionnel:{ nom: '🌍 Traditionnel africain', tenue: 'boubou', couleurTenue: '#FFD600', tablier: 'aucun', bas: 'classique', couleurBas: '#FFD600', chaussures: 'sandales', couleurChaussures: '#6B3E1E', tete: 'aucun', couAcc: 'aucun', sac: 'aucun', equipement: [] },
    occidental:  { nom: '🧥 Occidental', tenue: 'manteau', couleurTenue: '#D8C3A5', tablier: 'aucun', bas: 'jean_droit', couleurBas: '#2A2A2E', chaussures: 'bottines', couleurChaussures: '#6B3E1E', tete: 'aucun', couAcc: 'echarpe', sac: 'aucun', equipement: [] },
    soiree:      { nom: '🥂 Soirée', tenue: 'costume', couleurTenue: '#111111', tablier: 'aucun', bas: 'costume', couleurBas: '#111111', chaussures: 'richelieus', couleurChaussures: '#111111', tete: 'aucun', couAcc: 'noeud', sac: 'aucun', equipement: [] },
    afro_chic:   { nom: '🌍 Afro chic', tenue: 'dashiki', couleurTenue: '#FF6B2B', motifHaut: 'uni', tablier: 'aucun', bas: 'classique', couleurBas: '#111111', motifBas: 'uni', chaussures: 'mocassins', couleurChaussures: '#6B3E1E', tete: 'aucun', couAcc: 'aucun', sac: 'aucun', equipement: [] },
    wax_total:   { nom: '🎨 Total wax', tenue: 'chemise', couleurTenue: '#2962FF', motifHaut: 'wax', tablier: 'aucun', bas: 'pagne', couleurBas: '#2962FF', motifBas: 'wax', chaussures: 'sandales', couleurChaussures: '#6B3E1E', tete: 'foulard', couAcc: 'aucun', sac: 'aucun', equipement: [] },
    ete:         { nom: '🌴 Été à Bassam', tenue: 'crop_top', couleurTenue: '#FFFFFF', motifHaut: 'fleurs', tablier: 'aucun', bas: 'short_jean', couleurBas: '#6F93C4', motifBas: 'uni', chaussures: 'claquettes', couleurChaussures: '#FF4E8B', tete: 'bob', couAcc: 'aucun', sac: 'banane', equipement: [] },
    hiver:       { nom: '❄️ Hiver', tenue: 'parka', couleurTenue: '#6B7B3A', motifHaut: 'uni', tablier: 'aucun', bas: 'jean_slim', couleurBas: '#2A2A2E', motifBas: 'uni', chaussures: 'rando', couleurChaussures: '#6B3E1E', tete: 'bonnet', couAcc: 'echarpe', sac: 'aucun', equipement: [] },
    survet:      { nom: '🏃 Survêt', tenue: 'veste_survet', couleurTenue: '#1F3A5F', motifHaut: 'bandes', tablier: 'aucun', bas: 'jogging', couleurBas: '#1F3A5F', motifBas: 'bandes', chaussures: 'running', couleurChaussures: '#FFFFFF', tete: 'aucun', couAcc: 'aucun', sac: 'aucun', equipement: [] },
    soiree_robe: { nom: '👗 Robe de soirée', tenue: 'robe', couleurTenue: '#7B1E2B', motifHaut: 'uni', tablier: 'aucun', bas: 'legging', couleurBas: '#111111', motifBas: 'uni', chaussures: 'escarpins', couleurChaussures: '#111111', tete: 'aucun', couAcc: 'aucun', sac: 'sac_main', equipement: [] },
    decontracte: { nom: '😎 Décontracté', tenue: 'sweat', couleurTenue: '#8E8E93', tablier: 'aucun', bas: 'jogging', couleurBas: '#1A1A2E', chaussures: 'claquettes', couleurChaussures: '#111111', tete: 'aucun', couAcc: 'aucun', sac: 'aucun', equipement: ['chaussettes'] },
};
// Une tenue complète remet aussi les motifs à "uni", sauf si elle en précise un
Object.keys(AV.TENUES).forEach(function(id) {
    const t = AV.TENUES[id];
    if (!t.motifHaut) t.motifHaut = 'uni';
    if (!t.motifBas) t.motifBas = 'uni';
});
AV.groupe({ id: 'tenuesPro', cle: '_tenue', onglet: 'tenues', label: 'Restauration', type: 'preset',
    choix: ['chef', 'patissier', 'boulanger', 'serveur', 'serveuse', 'livreur', 'barista', 'responsable', 'caissier', 'commis'].map(function(id) { return { id: id, nom: AV.TENUES[id].nom }; }) });
AV.groupe({ id: 'tenuesStyle', cle: '_tenue', onglet: 'tenues', label: 'Collections', type: 'preset',
    choix: ['streetwear', 'casual', 'sport', 'luxe', 'elegant', 'traditionnel', 'afro_chic', 'wax_total', 'ete', 'hiver', 'survet', 'soiree_robe', 'occidental', 'soiree', 'decontracte'].map(function(id) { return { id: id, nom: AV.TENUES[id].nom }; }) });

// ═════════════════ DESSINS : HAUTS ═════════════════

// Longueur des manches (0 = sans, 1 = courtes, 2 = longues) et allongement sous les hanches
AV.HAUTS = {
    tshirt: { manche: 1 }, polo: { manche: 1 }, debardeur: { manche: 0 }, chemise: { manche: 2 },
    chemise_oversize: { manche: 2, allonge: 14 }, sweat: { manche: 2 }, hoodie: { manche: 2 }, pull: { manche: 2 },
    col_roule: { manche: 2 }, veste_jean: { manche: 2 }, blouson: { manche: 2 }, bomber: { manche: 2 },
    veste_cuir: { manche: 2 }, doudoune: { manche: 2, allonge: 6 }, manteau: { manche: 2, allonge: 36 },
    blazer: { manche: 2, allonge: 8 }, costume: { manche: 2, allonge: 8 }, maillot: { manche: 1 },
    wax: { manche: 1 }, boubou: { manche: 1, allonge: 52 }, gilet: { manche: 2, couleurManche: '#FFFFFF' }, veste: { manche: 2 }, travail: { manche: 2 },
    veste_cuisine: { manche: 2, allonge: 6 },
    crop_top: { manche: 1 }, top_bretelles: { manche: 0 }, robe: { manche: 1 }, dashiki: { manche: 1, allonge: 10 },
    cardigan: { manche: 2, allonge: 4 }, veste_survet: { manche: 2 }, parka: { manche: 2, allonge: 30 },
};

// ── Motifs de tissu (motifs SVG répétés) ────────────────────────
// Couleur de contraste : claire sur un tissu foncé, foncée sur un tissu clair
function contraste(col) {
    const n = parseInt(col.slice(1), 16);
    const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return lum > 0.6 ? nuance(col, 0.55) : melange(col, '#FFFFFF', 0.78);
}
function motifSvg(nom, id, col) {
    const c2 = contraste(col);
    const motif = function(l, h, dessin) {
        return '<pattern id="' + id + '" width="' + l + '" height="' + h + '" patternUnits="userSpaceOnUse"><rect width="' + l + '" height="' + h + '" fill="' + col + '"/>' + dessin + '</pattern>';
    };
    switch (nom) {
        case 'rayures':    return motif(8, 8, '<rect y="0" width="8" height="3" fill="' + c2 + '"/>');
        case 'carreaux':   return motif(14, 14, '<rect width="14" height="5" fill="' + c2 + '" opacity="0.45"/><rect width="5" height="14" fill="' + c2 + '" opacity="0.45"/><path d="M0 10.5 H14 M10.5 0 V14" stroke="' + nuance(col, 0.4) + '" stroke-width="0.8"/>');
        case 'pois':       return motif(10, 10, '<circle cx="5" cy="5" r="1.9" fill="' + c2 + '"/>');
        case 'wax': {
            const c3 = col === '#FFD600' ? '#FF6B2B' : '#FFD600';
            return motif(18, 18, '<circle cx="9" cy="9" r="5.5" fill="' + c3 + '" stroke="#0A0A0A" stroke-width="0.8"/><circle cx="9" cy="9" r="2.2" fill="' + c2 + '"/>' +
                '<path d="M0 0 L3 3 L0 6 Z M18 12 L15 15 L18 18 Z" fill="' + c2 + '"/>');
        }
        case 'kente':      // tissu tissé du Ghana / de Côte d'Ivoire : bandes et blocs colorés
            return motif(16, 16, '<rect width="16" height="4" fill="#FFD600"/><rect y="8" width="16" height="2" fill="#00A651"/><rect x="0" y="4" width="4" height="4" fill="#C62828"/><rect x="8" y="10" width="4" height="6" fill="#0A0A0A" opacity="0.8"/><rect x="12" y="4" width="4" height="4" fill="#FFD600"/>');
        case 'camouflage':
            return motif(30, 30, '<path d="M2 4 Q10 0 14 6 Q10 13 3 10 Z" fill="' + nuance(col, 0.3) + '"/><path d="M17 15 Q26 11 29 19 Q23 27 16 22 Z" fill="' + nuance(col, -0.25) + '"/>' +
                '<path d="M4 20 Q9 16 12 22 Q8 28 3 25 Z" fill="' + nuance(col, 0.5) + '"/><path d="M19 1 Q25 3 24 8 Q19 9 18 5 Z" fill="' + nuance(col, -0.25) + '"/>');
        case 'fleurs': {
            let fl = '';
            [[0, -3], [3, 0], [0, 3], [-3, 0]].forEach(function(q) { fl += '<circle cx="' + (10 + q[0]) + '" cy="' + (10 + q[1]) + '" r="2.4" fill="' + c2 + '"/>'; });
            return motif(20, 20, '<path d="M2 18 Q5 12 9 15" fill="none" stroke="#2E9E5B" stroke-width="1.6"/>' + fl + '<circle cx="10" cy="10" r="1.5" fill="#FFD600"/>');
        }
        default: return '';
    }
}
AV.defsMotifs = function(c, id) {
    return motifSvg(c.motifHaut, id + 'mh', c.couleurTenue) + motifSvg(c.motifBas, id + 'mb', c.couleurBas);
};
// Ce qu'on met dans fill="…" : le motif s'il y en a un, sinon la couleur unie
AV.tissu = function(c, P, partie) {
    const motif = partie === 'haut' ? c.motifHaut : c.motifBas;
    if (!motif || motif === 'uni' || motif === 'bandes' || !P.id) return partie === 'haut' ? c.couleurTenue : c.couleurBas;
    return 'url(#' + P.id + (partie === 'haut' ? 'mh' : 'mb') + ')';
};

AV.infoManche = function(c, P) {
    const h = AV.HAUTS[c.tenue] || { manche: 1 };
    return { n: h.manche, couleur: h.couleurManche || (P ? AV.tissu(c, P, 'haut') : c.couleurTenue), bandes: c.motifHaut === 'bandes' };
};

// ── Logos streetwear (marques inventées, badge brodé sur la poitrine) ──
AV.LOGOS = {
    gramo_originals: function(x, y) {
        return '<g transform="translate(' + x + ' ' + y + ')">' +
            '<circle r="13" fill="#FF6B2B" stroke="#0A0A0A" stroke-width="2"/>' +
            '<path d="M5 -9 L0 -1 L4.5 -1 L-2 9 L1 -2 L-3.5 -2 Z" fill="#FFD600" stroke="#0A0A0A" stroke-width="1"/>' +
            '</g>';
    },
    abj_crew: function(x, y) {
        return '<g transform="translate(' + x + ' ' + y + ')">' +
            '<path d="M0 -13 L12 0 L0 13 L-12 0 Z" fill="#1A1A2E" stroke="#0A0A0A" stroke-width="2"/>' +
            '<text x="0" y="4" font-size="8" font-weight="900" font-family="Poppins, sans-serif" text-anchor="middle" fill="#FFD600">ABJ</text>' +
            '</g>';
    },
    wax_republic: function(x, y) {
        const pts = [0, 72, 144, 216, 288].map(function(a) {
            const r = a * Math.PI / 180;
            return '<circle cx="' + (8 * Math.cos(r)).toFixed(1) + '" cy="' + (8 * Math.sin(r)).toFixed(1) + '" r="2.4" fill="#FFD600"/>';
        }).join('');
        return '<g transform="translate(' + x + ' ' + y + ')">' +
            '<circle r="12" fill="#7B1E2B" stroke="#0A0A0A" stroke-width="2"/>' + pts + '<circle r="3" fill="#FFD600"/>' +
            '</g>';
    },
};

// Badge centré sur la poitrine, dessiné par-dessus le haut (mais sous le tablier, s'il y en a un).
AV.dessin.logo = function(c, P) {
    if (!c.logo || c.logo === 'aucun') return '';
    const fn = AV.LOGOS[c.logo];
    return fn ? fn(100, P.T + 38) : '';
};

AV.dessin.haut = function(c, P, id) {
    const col = c.couleurTenue;
    const T = P.T, E = P.E, W = P.W, H = P.H, hb = P.hanche;
    const def = AV.HAUTS[c.tenue] || {};
    const sombre = nuance(col, 0.25);
    const peau = c.peau;
    const a = P.cou + 1;                 // demi-largeur de l'encolure (suit l'épaisseur du cou)
    const g = 100 - a, d = 100 + a;
    const colRond = AV.encolure(c, P, 'rond', 7);
    const colV = AV.encolure(c, P, 'v', 18);
    // Pointes de col de chemise, posées de part et d'autre du cou
    const colChemise = '<path d="M' + (g - 1) + ' ' + (T - 2) + ' L100 ' + (T + 14) + ' L' + (g + 2) + ' ' + (T + 19) + ' Z" fill="#FFFFFF" ' + TRAIT_FIN + ' stroke-linejoin="round"/>' +
        '<path d="M' + (d + 1) + ' ' + (T - 2) + ' L100 ' + (T + 14) + ' L' + (d - 2) + ' ' + (T + 19) + ' Z" fill="#FFFFFF" ' + TRAIT_FIN + ' stroke-linejoin="round"/>';
    // Col montant (col roulé, doudoune, veste de cuisine) : aussi large que le cou
    const colMontant = function(haut, h, rx, trait) { return '<rect x="' + (g - 1) + '" y="' + (T - haut) + '" width="' + (2 * a + 2) + '" height="' + h + '" rx="' + rx + '" fill="' + col + '" ' + trait + '/>'; };
    const bouton = function(y) { return '<circle cx="100" cy="' + y + '" r="2" fill="#0A0A0A"/>'; };
    const bande = function(y, h) { return '<rect x="' + (100 - H - 1) + '" y="' + y + '" width="' + (2 * H + 2) + '" height="' + h + '" fill="' + sombre + '" ' + TRAIT_FIN + '/>'; };
    const revers = function(fond) {   // revers de veste + chemise visible (sans trait en haut : le cou reste d'un seul morceau)
        return '<path d="M' + g + ' ' + (T - 2) + ' L100 ' + (T + 34) + ' L' + d + ' ' + (T - 2) + ' Z" fill="' + (fond || '#FFFFFF') + '"/>' +
            AV.encolure(c, P, 'v', 9) + colChemise +
            '<path d="M' + g + ' ' + T + ' L100 ' + (T + 34) + ' L' + (g + 3) + ' ' + (T + 38) + ' L' + (g - 6) + ' ' + (T + 14) + ' Z" fill="' + sombre + '" ' + TRAIT_FIN + ' stroke-linejoin="round"/>' +
            '<path d="M' + d + ' ' + T + ' L100 ' + (T + 34) + ' L' + (d - 3) + ' ' + (T + 38) + ' L' + (d + 6) + ' ' + (T + 14) + ' Z" fill="' + sombre + '" ' + TRAIT_FIN + ' stroke-linejoin="round"/>';
    };
    let forme = AV.formeTorse(P, def.allonge || 0);
    let base = '';
    let det = '';

    switch (c.tenue) {
        case 'debardeur':
            forme = ('<path d="M' + (100 - E + 12) + ' ' + (T + 4) + ' Q' + (100 - E + 10) + ' ' + (T + 30) + ' ' + (100 - W - 2) + ' ' + (T + 58) +
                ' L' + (100 - H) + ' ' + hb + ' L' + (100 + H) + ' ' + hb + ' L' + (100 + W + 2) + ' ' + (T + 58) +
                ' Q' + (100 + E - 10) + ' ' + (T + 30) + ' ' + (100 + E - 12) + ' ' + (T + 4) + ' L' + (100 + E - 20) + ' ' + (T + 2) +
                ' Q100 ' + (T + 26) + ' ' + (100 - E + 20) + ' ' + (T + 2) + ' Z"/>');
            break;
        case 'polo':
            det = colRond + '<path d="M88 ' + T + ' L100 ' + (T + 12) + ' L93 ' + (T + 17) + ' Z M112 ' + T + ' L100 ' + (T + 12) + ' L107 ' + (T + 17) + ' Z" fill="' + sombre + '" ' + TRAIT_FIN + '/>' +
                '<path d="M100 ' + (T + 12) + ' L100 ' + (T + 30) + '" ' + TRAIT_FIN + '/>' + bouton(T + 18) + bouton(T + 26);
            break;
        case 'chemise':
        case 'chemise_oversize':
            det = AV.encolure(c, P, 'v', 14) + colChemise.replace(/#FFFFFF/g, col) +
                bouton(T + 26) + bouton(T + 42) + bouton(T + 58) + bouton(T + 74);
            break;
        case 'sweat':
            det = colRond + bande(hb - 7, 7);
            break;
        case 'hoodie':
            det = '<path d="M82 ' + (T + 2) + ' Q100 ' + (T + 26) + ' 118 ' + (T + 2) + ' Q112 ' + (T - 6) + ' 100 ' + (T - 6) + ' Q88 ' + (T - 6) + ' 82 ' + (T + 2) + ' Z" fill="#000" opacity="0.2"/>' + AV.encolure(c, P, 'rond', 6) +
                '<path d="M94 ' + (T + 10) + ' L93 ' + (T + 34) + ' M106 ' + (T + 10) + ' L107 ' + (T + 34) + '" ' + TRAIT_FIN + ' stroke-linecap="round"/>' +
                '<path d="M' + (100 - 22) + ' ' + (T + 60) + ' L' + (100 + 22) + ' ' + (T + 60) + ' L' + (100 + 18) + ' ' + (T + 78) + ' L' + (100 - 18) + ' ' + (T + 78) + ' Z" fill="' + sombre + '" ' + TRAIT_FIN + '/>';
            break;
        case 'pull':
            det = colRond + bande(hb - 8, 8) + '<path d="M86 ' + (T + 20) + ' L86 ' + (hb - 12) + ' M100 ' + (T + 18) + ' L100 ' + (hb - 12) + ' M114 ' + (T + 20) + ' L114 ' + (hb - 12) + '" stroke="#000" stroke-opacity="0.12" stroke-width="2"/>';
            break;
        case 'col_roule':
            det = colMontant(16, 20, 6, TRAIT) +
                '<path d="M' + (g + 2) + ' ' + (T - 9) + ' H' + (d - 2) + ' M' + (g + 2) + ' ' + (T - 3) + ' H' + (d - 2) + '" stroke="#000" stroke-opacity="0.2" stroke-width="1.5"/>';
            break;
        case 'veste_jean':
            det = '<rect x="91" y="' + T + '" width="18" height="' + (hb - T) + '" fill="#FFFFFF" ' + TRAIT_FIN + '/>' + colRond +
                '<path d="M88 ' + T + ' L84 ' + (T + 18) + ' L94 ' + (T + 14) + ' Z M112 ' + T + ' L116 ' + (T + 18) + ' L106 ' + (T + 14) + ' Z" fill="' + sombre + '" ' + TRAIT_FIN + '/>' +
                '<rect x="' + (100 - E + 12) + '" y="' + (T + 24) + '" width="14" height="10" rx="2" fill="none" stroke="#E0A04A" stroke-width="1.5" stroke-dasharray="2 2"/>' +
                '<rect x="' + (100 + E - 26) + '" y="' + (T + 24) + '" width="14" height="10" rx="2" fill="none" stroke="#E0A04A" stroke-width="1.5" stroke-dasharray="2 2"/>';
            break;
        case 'blouson':
            det = colRond + '<path d="M' + g + ' ' + T + ' L' + (g - 6) + ' ' + (T + 12) + ' L' + (g + 8) + ' ' + (T + 8) + ' Z M' + d + ' ' + T + ' L' + (d + 6) + ' ' + (T + 12) + ' L' + (d - 8) + ' ' + (T + 8) + ' Z" fill="' + sombre + '" ' + TRAIT_FIN + '/>' +
                '<path d="M100 ' + (T + 6) + ' L100 ' + (hb - 2) + '" stroke="#C0C0C0" stroke-width="2.2"/>' + bande(hb - 7, 7);
            break;
        case 'bomber':
            det = '<path d="M86 ' + (T - 2) + ' Q100 ' + (T + 8) + ' 114 ' + (T - 2) + ' L114 ' + (T + 4) + ' Q100 ' + (T + 14) + ' 86 ' + (T + 4) + ' Z" fill="' + sombre + '" ' + TRAIT_FIN + '/>' +
                '<path d="M100 ' + (T + 10) + ' L100 ' + (hb - 2) + '" stroke="#C0C0C0" stroke-width="2.2"/>' + bande(hb - 9, 9) +
                '<rect x="' + (100 - E + 8) + '" y="' + (T + 20) + '" width="10" height="7" rx="1.5" fill="#FFD600" ' + TRAIT_FIN + '/>';
            break;
        case 'veste_cuir':
            det = colRond + '<path d="M90 ' + T + ' L84 ' + (T + 16) + ' L96 ' + (T + 22) + ' Z M110 ' + T + ' L116 ' + (T + 16) + ' L104 ' + (T + 22) + ' Z" fill="' + sombre + '" ' + TRAIT_FIN + '/>' +
                '<path d="M108 ' + (T + 6) + ' L94 ' + (hb - 2) + '" stroke="#C0C0C0" stroke-width="2.2"/>' +
                '<path d="M' + (100 - E + 10) + ' ' + (T + 44) + ' L' + (100 - E + 24) + ' ' + (T + 40) + '" stroke="#C0C0C0" stroke-width="1.8"/>';
            break;
        case 'doudoune':
            for (let y = T + 16; y < hb; y += 14) det += '<path d="M' + (100 - H - 4) + ' ' + y + ' Q100 ' + (y + 4) + ' ' + (100 + H + 4) + ' ' + y + '" fill="none" stroke="#000" stroke-opacity="0.22" stroke-width="2"/>';
            det += colMontant(10, 14, 6, TRAIT) + '<path d="M100 ' + (T + 4) + ' L100 ' + (hb + 4) + '" stroke="#C0C0C0" stroke-width="2"/>';
            break;
        case 'manteau':
            det = revers('#FFFFFF') + bouton(T + 48) + bouton(T + 66) + bouton(T + 84) + bouton(T + 102) +
                '<path d="M' + (100 - E + 10) + ' ' + (T + 70) + ' h14 M' + (100 + E - 24) + ' ' + (T + 70) + ' h14" ' + TRAIT_FIN + '/>';
            break;
        case 'blazer':
            det = revers('#FFFFFF') + bouton(T + 52) + bouton(T + 66) +
                '<path d="M' + (100 + E - 26) + ' ' + (T + 22) + ' h12" stroke="#FFFFFF" stroke-width="2"/>';
            break;
        case 'costume':
            det = revers('#FFFFFF') + bouton(T + 54) +
                (c.couAcc === 'aucun' ? '<path d="M98 ' + (T + 4) + ' L102 ' + (T + 4) + ' L104 ' + (T + 30) + ' L100 ' + (T + 34) + ' L96 ' + (T + 30) + ' Z" fill="#B71C1C" stroke="#0A0A0A" stroke-width="1.2"/>' : '');
            break;
        case 'maillot':
            det = colV + '<text x="100" y="' + (T + 56) + '" text-anchor="middle" font-size="26" font-weight="900" font-family="Arial Black, Arial" fill="#ffffff" stroke="#0A0A0A" stroke-width="1.4">10</text>';
            break;
        case 'wax': {
            const motif = col === '#FFD600' ? '#FF6B2B' : '#FFD600';
            for (let y = T + 18; y < hb - 4; y += 16) {
                for (let x = 100 - W; x <= 100 + W; x += 16) {
                    det += '<circle cx="' + (x + ((y / 16) % 2 ? 8 : 0)) + '" cy="' + y + '" r="5" fill="' + motif + '" stroke="#0A0A0A" stroke-width="1.3"/>';
                }
            }
            det += colRond;
            break;
        }
        case 'boubou':
            forme = ('<path d="M' + (100 - E) + ' ' + (T + 13) + ' Q' + (100 - E) + ' ' + T + ' ' + (100 - E + 14) + ' ' + T + ' L' + (100 + E - 14) + ' ' + T +
                ' Q' + (100 + E) + ' ' + T + ' ' + (100 + E) + ' ' + (T + 13) + ' L' + (100 + H + 18) + ' ' + (hb + 52) + ' L' + (100 - H - 18) + ' ' + (hb + 52) + ' Z"/>');
            det = colV + '<path d="M' + (g - 3) + ' ' + (T + 2) + ' L100 ' + (T + 36) + ' L' + (d + 3) + ' ' + (T + 2) + '" fill="none" stroke="#FFD600" stroke-width="3"/>' +
                '<path d="M90 ' + (T + 8) + ' L100 ' + (T + 30) + ' L110 ' + (T + 8) + '" fill="none" stroke="' + sombre + '" stroke-width="2" stroke-dasharray="3 2"/>';
            break;
        case 'gilet':
            // chemise blanche dessous, gilet sans manches par-dessus
            base = silhouette(AV.formeTorse(P), '#FFFFFF');
            forme = ('<path d="M' + (100 - E + 10) + ' ' + (T + 2) + ' Q' + (100 - E + 8) + ' ' + (T + 30) + ' ' + (100 - W - 2) + ' ' + (T + 58) +
                    ' L' + (100 - H) + ' ' + (hb + 6) + ' L100 ' + (hb - 2) + ' L' + (100 + H) + ' ' + (hb + 6) + ' L' + (100 + W + 2) + ' ' + (T + 58) +
                    ' Q' + (100 + E - 8) + ' ' + (T + 30) + ' ' + (100 + E - 10) + ' ' + (T + 2) + ' L106 ' + (T + 2) + ' L100 ' + (T + 34) + ' L94 ' + (T + 2) + ' Z"/>');
            det = AV.encolure(c, P, 'v', 12) + colChemise +
                bouton(T + 44) + bouton(T + 58) + bouton(T + 72);
            break;
        case 'veste':
            det = '<path d="M' + (g - 2) + ' ' + (T - 2) + ' L100 ' + hb + ' L' + (d + 2) + ' ' + (T - 2) + ' Z" fill="#FFFFFF"/>' +
                '<path d="M' + (g - 2) + ' ' + T + ' L100 ' + hb + ' L' + (d + 2) + ' ' + T + '" fill="none" ' + TRAIT_FIN + '/>' + colRond +
                '<path d="M' + (g - 2) + ' ' + T + ' L' + (g + 4) + ' ' + (T + 30) + ' M' + (d + 2) + ' ' + T + ' L' + (d - 4) + ' ' + (T + 30) + '" ' + TRAIT_FIN + '/>';
            break;
        case 'travail':
            det = colRond + '<rect x="' + (100 - E + 10) + '" y="' + (T + 18) + '" width="16" height="13" rx="2" fill="' + sombre + '" ' + TRAIT_FIN + '/>' +
                '<rect x="' + (100 + E - 26) + '" y="' + (T + 18) + '" width="16" height="13" rx="2" fill="' + sombre + '" ' + TRAIT_FIN + '/>' +
                '<rect x="' + (100 - W - 2) + '" y="' + (T + 50) + '" width="' + (2 * W + 4) + '" height="7" fill="#FFEB3B" stroke="#BDBDBD" stroke-width="1"/>';
            break;
        case 'veste_cuisine':
            det = colMontant(6, 10, 3, TRAIT_FIN) +
                '<path d="M86 ' + (T + 4) + ' Q104 ' + (T + 30) + ' 106 ' + (hb + 6) + '" fill="none" ' + TRAIT_FIN + '/>';
            [T + 20, T + 38, T + 56, T + 74].forEach(function(y) {
                det += '<circle cx="' + (100 - 10) + '" cy="' + y + '" r="2.4" fill="#1A1A2E"/><circle cx="' + (100 + 14) + '" cy="' + y + '" r="2.4" fill="#1A1A2E"/>';
            });
            break;
        case 'crop_top': {   // s'arrête à la taille : on voit le ventre (le torse nu est dessous)
            const tl = T + 58;
            forme = '<path d="M' + (100 - E) + ' ' + (T + 13) + ' Q' + (100 - E) + ' ' + T + ' ' + (100 - E + 14) + ' ' + T + ' L' + (100 + E - 14) + ' ' + T +
                ' Q' + (100 + E) + ' ' + T + ' ' + (100 + E) + ' ' + (T + 13) + ' Q' + (100 + W + 16) + ' ' + (tl - 12) + ' ' + (100 + W + 1) + ' ' + (T + 62) +
                ' Q100 ' + (T + 66) + ' ' + (100 - W - 1) + ' ' + (T + 62) + ' Q' + (100 - W - 16) + ' ' + (tl - 12) + ' ' + (100 - E) + ' ' + (T + 13) + ' Z"/>';
            det = colRond + '<path d="M' + (100 - W) + ' ' + (T + 58) + ' Q100 ' + (T + 62) + ' ' + (100 + W) + ' ' + (T + 58) + '" fill="none" stroke="#000" stroke-opacity="0.2" stroke-width="1.5"/>' +
                '<path d="M99 ' + (T + 67) + ' q1 2 2 0" fill="none" stroke="#000" stroke-opacity="0.45" stroke-width="1.3" stroke-linecap="round"/>' +
                // le haut du pantalon repasse par-dessus le ventre (taille basse)
                silhouette('<path d="M' + (100 - H - 1) + ' ' + (T + 72) + ' Q100 ' + (T + 70) + ' ' + (100 + H + 1) + ' ' + (T + 72) + ' L' + (100 + H + 1) + ' ' + (hb + 7) + ' L' + (100 - H - 1) + ' ' + (hb + 7) + ' Z"/>', AV.tissu(c, P, 'bas'), 4);
            break;
        }
        case 'top_bretelles':   // bretelles fines, haut droit
            forme = '<path d="M' + (100 - E + 8) + ' ' + (T + 18) + ' Q' + (100 - W - 6) + ' ' + (T + 40) + ' ' + (100 - W - 2) + ' ' + (T + 58) + ' L' + (100 - H) + ' ' + hb +
                ' L' + (100 + H) + ' ' + hb + ' L' + (100 + W + 2) + ' ' + (T + 58) + ' Q' + (100 + W + 6) + ' ' + (T + 40) + ' ' + (100 + E - 8) + ' ' + (T + 18) +
                ' Q100 ' + (T + 24) + ' ' + (100 - E + 8) + ' ' + (T + 18) + ' Z"/>';
            det = [-1, 1].map(function(s) {
                const x = 100 + s * (E - 13);
                return '<path d="M' + x + ' ' + (T + 1) + ' L' + (x - s * 1) + ' ' + (T + 19) + '" stroke="#0A0A0A" stroke-width="5" stroke-linecap="round"/><path d="M' + x + ' ' + (T + 1) + ' L' + (x - s * 1) + ' ' + (T + 19) + '" stroke="' + col + '" stroke-width="2.4" stroke-linecap="round"/>';
            }).join('');
            break;
        case 'robe': {   // robe : buste ajusté, jupe évasée jusqu'aux genoux
            const tl = T + 58, fin = hb + 48;
            forme = '<path d="M' + (100 - E) + ' ' + (T + 13) + ' Q' + (100 - E) + ' ' + T + ' ' + (100 - E + 14) + ' ' + T + ' L' + (100 + E - 14) + ' ' + T +
                ' Q' + (100 + E) + ' ' + T + ' ' + (100 + E) + ' ' + (T + 13) + ' Q' + (100 + W + 14) + ' ' + (tl - 12) + ' ' + (100 + W) + ' ' + tl +
                ' Q' + (100 + H + 8) + ' ' + (hb - 10) + ' ' + (100 + H + 22) + ' ' + fin + ' Q100 ' + (fin + 7) + ' ' + (100 - H - 22) + ' ' + fin +
                ' Q' + (100 - H - 8) + ' ' + (hb - 10) + ' ' + (100 - W) + ' ' + tl + ' Q' + (100 - W - 14) + ' ' + (tl - 12) + ' ' + (100 - E) + ' ' + (T + 13) + ' Z"/>';
            det = AV.encolure(c, P, 'rond', 9) + '<path d="M' + (100 - W) + ' ' + tl + ' Q100 ' + (tl + 4) + ' ' + (100 + W) + ' ' + tl + '" fill="none" stroke="' + sombre + '" stroke-width="3"/>' +
                '<path d="M' + (100 - 8) + ' ' + (tl + 8) + ' L' + (100 - 14) + ' ' + (fin - 4) + ' M100 ' + (tl + 8) + ' L100 ' + (fin - 2) + ' M' + (100 + 8) + ' ' + (tl + 8) + ' L' + (100 + 14) + ' ' + (fin - 4) + '" stroke="#000" stroke-opacity="0.13" stroke-width="2"/>';
            break;
        }
        case 'dashiki': {   // dashiki : col en V entouré d'une broderie
            const or = col === '#FFD600' ? '#C62828' : '#FFD600';
            det = colV + '<path d="M' + (g - 7) + ' ' + (T + 1) + ' L100 ' + (T + 30) + ' L' + (d + 7) + ' ' + (T + 1) + '" fill="none" stroke="#0A0A0A" stroke-width="7" stroke-linejoin="round"/>' +
                '<path d="M' + (g - 7) + ' ' + (T + 1) + ' L100 ' + (T + 30) + ' L' + (d + 7) + ' ' + (T + 1) + '" fill="none" stroke="' + or + '" stroke-width="4.5" stroke-linejoin="round"/>' +
                '<path d="M' + (g - 6) + ' ' + (T + 1) + ' L100 ' + (T + 29) + ' L' + (d + 6) + ' ' + (T + 1) + '" fill="none" stroke="#0A0A0A" stroke-width="1.2" stroke-dasharray="2 2"/>' +
                bande(hb + 2, 6).replace(sombre, or);
            break;
        }
        case 'cardigan':   // gilet en maille ouvert sur un t-shirt blanc
            det = '<path d="M' + (g - 1) + ' ' + (T - 2) + ' L' + (100 - 5) + ' ' + (hb + 4) + ' L' + (100 + 5) + ' ' + (hb + 4) + ' L' + (d + 1) + ' ' + (T - 2) + ' Z" fill="#FFFFFF"/>' +
                '<path d="M' + (g - 1) + ' ' + T + ' L' + (100 - 5) + ' ' + (hb + 4) + ' M' + (d + 1) + ' ' + T + ' L' + (100 + 5) + ' ' + (hb + 4) + '" fill="none" stroke="#0A0A0A" stroke-width="2.5"/>' +
                colRond + bouton(T + 40).replace('cx="100"', 'cx="' + (100 - 8) + '"') + bouton(T + 58).replace('cx="100"', 'cx="' + (100 - 7) + '"') + bouton(T + 76).replace('cx="100"', 'cx="' + (100 - 6) + '"') +
                bande(hb - 6, 6);
            break;
        case 'veste_survet':   // veste de survêtement : col montant, fermeture éclair
            det = colMontant(8, 12, 4, TRAIT_FIN) + '<path d="M100 ' + (T + 4) + ' L100 ' + (hb - 2) + '" stroke="#C0C0C0" stroke-width="2.4"/><rect x="98" y="' + (T + 8) + '" width="4" height="7" rx="1" fill="#9E9E9E" stroke="#0A0A0A" stroke-width="1"/>' + bande(hb - 7, 7);
            break;
        case 'parka':   // parka longue : capuche bordée de fourrure, poches à rabat
            det = '<path d="' + 'M' + (g - 12) + ' ' + (T + 6) + ' Q' + (g - 14) + ' ' + (T - 10) + ' 100 ' + (T - 10) + ' Q' + (d + 14) + ' ' + (T - 10) + ' ' + (d + 12) + ' ' + (T + 6) + ' Q100 ' + (T + 18) + ' ' + (g - 12) + ' ' + (T + 6) + ' Z" fill="#E8DCC8" stroke="#0A0A0A" stroke-width="2.5" stroke-linejoin="round"/>' +
                AV.encolure(c, P, 'rond', 5) +
                '<path d="M100 ' + (T + 12) + ' L100 ' + (hb + 28) + '" stroke="#0A0A0A" stroke-width="1.6"/>' +
                [-1, 1].map(function(s) { const x = s < 0 ? 100 - W - 2 : 100 + W - 16; return '<rect x="' + x + '" y="' + (hb - 6) + '" width="18" height="16" rx="2" fill="' + sombre + '" ' + TRAIT_FIN + '/><path d="M' + x + ' ' + (hb - 1) + ' h18" stroke="#0A0A0A" stroke-width="1.5"/>'; }).join('');
            break;
        default: // t-shirt
            det = colRond;
    }
    // Volume : ombre douce sur le côté droit et sous le col
    // (limités à la forme du vêtement grâce à un clipPath)
    const volume = '<clipPath id="' + id + 'vt">' + forme + '</clipPath><g clip-path="url(#' + id + 'vt)">' +
        '<ellipse cx="' + (100 + E + 4) + '" cy="' + (T + 80) + '" rx="' + (E * 0.6) + '" ry="140" fill="#000" opacity="0.1"/>' +
        '<ellipse cx="100" cy="' + (T + 1) + '" rx="' + (a + 8) + '" ry="7" fill="#000" opacity="0.12"/></g>';
    // Bandes sport : deux bandes blanches sur chaque côté du haut
    if (c.motifHaut === 'bandes') {
        const bc = contraste(col);
        det = '<path d="M' + (100 - W - 6) + ' ' + (T + 30) + ' L' + (100 - H + 1) + ' ' + (hb - 4) + ' M' + (100 - W - 2) + ' ' + (T + 30) + ' L' + (100 - H + 5) + ' ' + (hb - 4) +
            ' M' + (100 + W + 6) + ' ' + (T + 30) + ' L' + (100 + H - 1) + ' ' + (hb - 4) + ' M' + (100 + W + 2) + ' ' + (T + 30) + ' L' + (100 + H - 5) + ' ' + (hb - 4) + '" stroke="' + bc + '" stroke-width="2"/>' + det;
    }
    return base + silhouette(forme, AV.tissu(c, P, 'haut')) + volume + det;
};

AV.dessin.tablier = function(c, P) {
    if (c.tablier === 'aucun') return '';
    const T = P.T, W = P.W, H = P.H, hb = P.hanche;
    const couleurs = { blanc: '#FFFFFF', noir: '#1A1A1A', rouge: '#C62828', brun: '#6D4C41', raye: '#FFFFFF', court_noir: '#1A1A1A' };
    const coul = couleurs[c.tablier];
    let forme;
    if (c.tablier === 'court_noir') {
        forme = '<path d="M' + (100 - W - 4) + ' ' + (T + 66) + ' L' + (100 + W + 4) + ' ' + (T + 66) + ' L' + (100 + H + 2) + ' ' + (hb + 30) + ' L' + (100 - H - 2) + ' ' + (hb + 30) + ' Z"/>';
    } else {
        forme = '<path d="M84 ' + (T + 16) + ' L116 ' + (T + 16) + ' L116 ' + (T + 44) + ' L' + (100 + W + 6) + ' ' + (T + 60) + ' L' + (100 + H + 2) + ' ' + (hb + 44) +
            ' L' + (100 - H - 2) + ' ' + (hb + 44) + ' L' + (100 - W - 6) + ' ' + (T + 60) + ' L84 ' + (T + 44) + ' Z"/>';
    }
    let s = (c.tablier === 'court_noir' ? '' : '<path d="M86 ' + (T + 16) + ' L90 ' + (T - 2) + ' M114 ' + (T + 16) + ' L110 ' + (T - 2) + '" stroke="' + nuance(coul === '#FFFFFF' ? '#BDBDBD' : coul, 0) + '" stroke-width="3"/>') +
        silhouette(forme, coul, 4);
    if (c.tablier === 'raye') {
        for (let x = 100 - H + 6; x < 100 + H; x += 9) s += '<path d="M' + x + ' ' + (T + 62) + ' L' + x + ' ' + (hb + 42) + '" stroke="#1F3A5F" stroke-width="3" opacity="0.8"/>';
    }
    s += '<rect x="' + (100 - 12) + '" y="' + (T + 70) + '" width="24" height="12" rx="2" fill="none" stroke="' + (coul === '#1A1A1A' ? '#555' : '#9E9E9E') + '" stroke-width="1.5"/>';
    return s;
};

// ═════════════════ DESSINS : BAS ═════════════════
AV.BAS = {
    jean_slim:   { bas: 15, jean: true }, jean_skinny: { bas: 13.5, jean: true }, jean_droit: { bas: 18, jean: true },
    jean_baggy:  { bas: 26, plus: 6, jean: true }, jean_cargo: { bas: 22, plus: 3, jean: true, poches: true },
    classique:   { bas: 18, pli: true }, costume: { bas: 18, pli: true }, jogging: { bas: 15, plus: 2, bande: true, revers: true },
    short:       { bas: 0, longueur: 0.36, plus: 3 }, bermuda: { bas: 0, longueur: 0.58, plus: 3 },
    large:       { bas: 30, plus: 6 }, legging: { bas: 13.5, plus: -1 }, cuisine: { bas: 19, plus: 2, carreaux: true },
    jupe_courte: { jupe: 34 }, jupe_longue: { jupe: -1 }, jupe_plissee: { jupe: 44, plis: true },
    short_jean:  { bas: 0, longueur: 0.3, plus: 3, jean: true, effiloche: true },
    jupe_crayon: { jupe: 50, evase: -3, fente: true }, pagne: { jupe: -1, evase: 8, pagne: true },
};
AV.basCourt = function(c) { const b = AV.BAS[c.bas]; return !!(b && (b.longueur || (b.jupe && b.jupe > 0))); };

AV.dessin.bas = function(c, P, id) {
    const b = AV.BAS[c.bas];
    const col = c.couleurBas;
    const hb = P.hanche, H = P.H;
    const L = P.cheville - hb;
    const ceintureY = hb - 16;

    if (b.jupe) {
        const fin = b.jupe > 0 ? hb + b.jupe : P.cheville - 8;
        const evase = b.evase !== undefined ? b.evase : b.jupe > 0 ? 14 : 22;
        let s = silhouette('<path d="M' + (100 - H - 1) + ' ' + ceintureY + ' L' + (100 + H + 1) + ' ' + ceintureY + ' Q' + (100 + H + evase * 0.6 + 2) + ' ' + ((ceintureY + fin) / 2) + ' ' + (100 + H + evase) + ' ' + fin +
            ' Q100 ' + (fin + 4) + ' ' + (100 - H - evase) + ' ' + fin + ' Q' + (100 - H - evase * 0.6 - 2) + ' ' + ((ceintureY + fin) / 2) + ' ' + (100 - H - 1) + ' ' + ceintureY + ' Z"/>', AV.tissu(c, P, 'bas'));
        if (b.fente) s += '<path d="M' + (100 + H * 0.4) + ' ' + (fin - 14) + ' L' + (100 + H * 0.4) + ' ' + (fin + 1) + '" stroke="#0A0A0A" stroke-width="1.8"/>';
        if (b.pagne) {   // pagne noué : un pan qui croise en diagonale et un nœud sur la hanche
            s += '<path d="M' + (100 + H - 4) + ' ' + ceintureY + ' Q' + (100 + 2) + ' ' + ((ceintureY + fin) / 2) + ' ' + (100 - H * 0.3) + ' ' + (fin + 2) + '" fill="none" stroke="#0A0A0A" stroke-width="2"/>' +
                '<path d="M' + (100 + H - 6) + ' ' + (ceintureY - 1) + ' l6 -4 l3 6 l-4 8 Z" fill="' + col + '" stroke="#0A0A0A" stroke-width="1.6" stroke-linejoin="round"/>';
        }
        if (b.plis) for (let k = -3; k <= 3; k++) s += '<path d="M' + (100 + k * H / 3.5) + ' ' + (ceintureY + 6) + ' L' + (100 + k * (H + evase) / 3.5) + ' ' + fin + '" stroke="#000" stroke-opacity="0.22" stroke-width="1.5"/>';
        return s;
    }

    const fin = b.longueur ? hb + L * b.longueur : P.cheville - 1;
    const largeurHaut = P.jambe + (b.plus || 0) + 2;
    const largeurBas = b.longueur ? P.jambe * 0.85 + (b.plus || 0) : b.bas;
    const formes = '<path d="M' + (100 - H - 1) + ' ' + ceintureY + ' L' + (100 + H + 1) + ' ' + ceintureY + ' L' + (100 + H + 1) + ' ' + (hb + 6) + ' L' + (100 - H - 1) + ' ' + (hb + 6) + ' Z"/>' +
        P.xJambes.map(function(x) { return AV.formeJambe(x, hb - 14, fin, largeurHaut, largeurBas); }).join('');

    let remplissage = AV.tissu(c, P, 'bas');
    let defs = '';
    if (b.carreaux) {   // pied-de-poule simplifié
        defs = '<defs><pattern id="' + id + 'pc" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#FFFFFF"/><rect width="3" height="3" fill="' + col + '"/><rect x="3" y="3" width="3" height="3" fill="' + col + '"/></pattern></defs>';
        remplissage = 'url(#' + id + 'pc)';
    }
    let s = defs + silhouette(formes, remplissage);
    // Volume : chaque jambe est un peu plus sombre sur son côté droit, et l'entrejambe est ombré
    s += '<clipPath id="' + id + 'vb">' + formes + '</clipPath><g clip-path="url(#' + id + 'vb)" fill="#000">' +
        P.xJambes.map(function(x) {
            return '<rect x="' + (x + largeurHaut * 0.12) + '" y="' + (hb - 4) + '" width="' + (largeurHaut * 0.45) + '" height="' + (fin - hb + 8) + '" opacity="0.09"/>';
        }).join('') +
        '<ellipse cx="100" cy="' + (hb + 4) + '" rx="7" ry="10" opacity="0.12"/></g>';

    if (b.jean) {
        s += '<path d="M100 ' + ceintureY + ' L100 ' + (hb + 4) + ' M' + (100 - H + 4) + ' ' + (ceintureY + 2) + ' Q' + (100 - H + 12) + ' ' + (ceintureY + 12) + ' ' + (100 - H + 16) + ' ' + ceintureY +
            ' M' + (100 + H - 4) + ' ' + (ceintureY + 2) + ' Q' + (100 + H - 12) + ' ' + (ceintureY + 12) + ' ' + (100 + H - 16) + ' ' + ceintureY + '" fill="none" stroke="#E0A04A" stroke-width="1.5"/>';
    }
    if (b.poches) P.xJambes.forEach(function(x, i) {
        const px = i === 0 ? x - largeurHaut / 2 + 1 : x + largeurHaut / 2 - 15;
        s += '<rect x="' + px + '" y="' + (hb + L * 0.3) + '" width="14" height="16" rx="2" fill="' + nuance(col, 0.15) + '" ' + TRAIT_FIN + '/>';
    });
    if (b.pli) P.xJambes.forEach(function(x) { s += '<path d="M' + x + ' ' + (hb + 4) + ' L' + x + ' ' + (fin - 4) + '" stroke="#000" stroke-opacity="0.25" stroke-width="1.3"/>'; });
    if (b.bande) P.xJambes.forEach(function(x, i) {
        const o = i === 0 ? -1 : 1;
        s += '<path d="M' + (x + o * (largeurHaut / 2 - 2)) + ' ' + (hb - 10) + ' L' + (x + o * (largeurBas / 2 - 1.5)) + ' ' + (fin - 4) + '" stroke="#FFFFFF" stroke-width="2.5"/>';
    });
    if (b.effiloche) P.xJambes.forEach(function(x) {   // bas de short effiloché (frangé)
        let f = '';
        for (let k = -largeurBas / 2 + 1; k < largeurBas / 2; k += 2.5) f += 'M' + (x + k).toFixed(1) + ' ' + (fin - 1) + ' l0.4 3 ';
        s += '<path d="' + f + '" stroke="#FFFFFF" stroke-opacity="0.8" stroke-width="1"/>';
    });
    if (c.motifBas === 'bandes') P.xJambes.forEach(function(x, i) {   // bandes sport sur le côté extérieur de chaque jambe
        const o = i === 0 ? -1 : 1;
        s += '<path d="M' + (x + o * (largeurHaut / 2 - 2)) + ' ' + (hb - 10) + ' L' + (x + o * (largeurBas / 2 - 1.5)) + ' ' + (fin - 4) + '" stroke="' + contraste(col) + '" stroke-width="2.5"/>' +
            '<path d="M' + (x + o * (largeurHaut / 2 - 5.5)) + ' ' + (hb - 10) + ' L' + (x + o * (largeurBas / 2 - 4.5)) + ' ' + (fin - 4) + '" stroke="' + contraste(col) + '" stroke-width="2.5"/>';
    });
    if (b.revers) P.xJambes.forEach(function(x) { s += '<rect x="' + (x - largeurBas / 2 - 1) + '" y="' + (fin - 7) + '" width="' + (largeurBas + 2) + '" height="7" rx="3" fill="' + nuance(col, 0.2) + '" ' + TRAIT_FIN + '/>'; });
    return s;
};

// ═════════════════ DESSINS : CHAUSSURES (vues DE FACE) ═════════════════
// Les deux pieds regardent devant eux, comme de vrais pieds ; ils s'ouvrent à peine vers l'extérieur.
// h = hauteur de la tige au-dessus de la cheville, ep = épaisseur de la semelle, w = demi-largeur au bout.
AV.CHAUSSURES = {
    sneakers_basses:    { h: 5, w: 10.5, semelle: '#FFFFFF', ep: 3.5, lacets: 3, sneaker: true },
    sneakers_montantes: { h: 17, w: 10.5, semelle: '#FFFFFF', ep: 3.5, lacets: 6, sneaker: true },
    sport:              { h: 6, w: 10.5, semelle: '#FF6B2B', ep: 4, lacets: 3, sneaker: true, accent: true },
    running:            { h: 6, w: 10.5, semelle: '#F5F5F5', ep: 5, lacets: 3, sneaker: true, accent: true, vague: true },
    toile:              { h: 6, w: 10, semelle: '#FFFFFF', ep: 3.5, lacets: 3, toile: true },
    plateforme:         { h: 6, w: 10.5, semelle: '#FFFFFF', ep: 8, lacets: 3, sneaker: true },
    retro:              { h: 6, w: 10.5, semelle: '#C69C6D', ep: 3, lacets: 3, sneaker: true, rayures: true },
    rando:              { h: 14, w: 11, semelle: '#3E2723', ep: 5, lacets: 5, crampons: true, coque: true, rembourre: true },
    mules:              { h: -1.5, w: 10, semelle: '#3E2723', ep: 2.5, ouverte: true },
    mocassins:          { h: 3, w: 10, semelle: '#3E2723', ep: 1.8, mocassin: true, brillant: true },
    derbies:            { h: 4, w: 10, semelle: '#3E2723', ep: 2, lacets: 2, brillant: true },
    richelieus:         { h: 4, w: 10, semelle: '#212121', ep: 2, lacets: 2, bout: true, brillant: true },
    bottes:             { h: 36, w: 10.5, semelle: '#212121', ep: 3, tige: true },
    bottines:           { h: 15, w: 10.5, semelle: '#212121', ep: 3, tige: true, zip: true },
    chelsea:            { h: 15, w: 10.5, semelle: '#212121', ep: 3, tige: true, elastique: true },
    ballerines:         { h: 1, w: 9.5, semelle: '#212121', ep: 1.5, ouverte: true, noeud: true },
    travail:            { h: 12, w: 11.5, semelle: '#212121', ep: 4.5, lacets: 4, coque: true },
    cuisine:            { h: 6, w: 11, semelle: '#212121', ep: 4.5, trous: true },
    sandales:           { pied: 'sandales' }, claquettes: { pied: 'claquettes' }, tongs: { pied: 'tongs' }, escarpins: { pied: 'escarpins' },
};

// Pied nu vu de face (repère local : (0, 0) = bas de la cheville). Le gros orteil est côté intérieur (+x).
function piedNu(peau) {
    return '<path d="M-6.5 -4 L-6.5 -1 C-7.5 0 -9.5 1 -9.5 4.5 Q-9.5 7.5 -7 7.5 L7 7.5 Q9.5 7.5 9.5 4.5 C9.5 1 7.5 0 6.5 -1 L6.5 -4 Z" fill="' + peau + '" stroke="#0A0A0A" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M-5.5 5.3 V7.4 M-3 5 V7.4 M-0.5 4.8 V7.4 M2.6 4.6 V7.4" stroke="' + nuance(peau, 0.35) + '" stroke-width="1" stroke-linecap="round"/>';
}

// Une chaussure GAUCHE vue de face, dans son repère local ; la droite sera son reflet
function chaussureFace(c) {
    const d = AV.CHAUSSURES[c.chaussures];
    const col = c.couleurChaussures, peau = c.peau;
    const sombre = nuance(col === '#FFFFFF' ? '#D0D0D0' : col, 0.3);
    const clair = col === '#FFFFFF' ? '#FFFFFF' : nuance(col, -0.25);
    const T = 'stroke="#0A0A0A" stroke-width="1.8" stroke-linejoin="round"';

    // ── Pieds visibles : sandales, claquettes, tongs, escarpins ──
    if (d.pied) {
        const semelle = '<path d="M-10.3 7 H10.3 V9 Q10.3 10 9 10 H-9 Q-10.3 10 -10.3 9 Z" fill="' + col + '" ' + T + '/>';
        if (d.pied === 'escarpins') {   // bout pointu, le dessus du pied reste visible
            return '<path d="M-6 -4 L-6 0 L6 0 L6 -4 Z" fill="' + peau + '" stroke="#0A0A0A" stroke-width="1.8"/>' +
                '<path d="M-6.5 -0.5 Q-9.5 4 -1.5 10 L1.5 10 Q9.5 4 6.5 -0.5 Q0 2.5 -6.5 -0.5 Z" fill="' + col + '" ' + T + '/>' +
                '<path d="M-5 1.5 Q-6 4 -2 7.5" fill="none" stroke="#FFF" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round"/>';
        }
        let sangles = '';
        if (d.pied === 'claquettes') sangles = '<path d="M-9.8 0.5 Q0 -2.5 9.8 0.5 L9.8 4.2 Q0 1.6 -9.8 4.2 Z" fill="' + col + '" ' + T + '/><path d="M-6 1.5 Q0 0 6 1.5" fill="none" stroke="#FFF" stroke-opacity="0.35" stroke-width="1.2"/>';
        else if (d.pied === 'tongs') sangles = '<path d="M-8.5 1 L2.2 5.6 L8.5 1" fill="none" stroke="#0A0A0A" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8.5 1 L2.2 5.6 L8.5 1" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
        else sangles = ['M-9.5 2 Q0 -0.5 9.5 2', 'M-6.8 -2.6 Q0 -1 6.8 -2.6'].map(function(p) {
            return '<path d="' + p + '" fill="none" stroke="#0A0A0A" stroke-width="4.4" stroke-linecap="round"/><path d="' + p + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round"/>';
        }).join('');
        return piedNu(peau) + semelle + sangles;
    }

    const w = d.w, a = d.tige ? 8.5 : 7, ep = d.ep;
    const top = Math.max(d.h, -1.5);
    const bas = '';
    // Corps de la chaussure : tige (ou col) → elle s'élargit au-dessus du pied → bout arrondi
    const col_ = d.tige ? ' Q0 ' + (-top + 1.2) + ' ' + a + ' ' + (-top) : ' Q0 ' + (-top + 3.5) + ' ' + a + ' ' + (-top);
    const corps = '<path d="M' + (-a) + ' ' + (-top) + col_ +
        ' L' + a + ' -1 C' + (a + 1.5) + ' 0 ' + w + ' 1 ' + w + ' 4 Q' + w + ' 8 ' + (w - 3) + ' 8 L' + (-(w - 3)) + ' 8 Q' + (-w) + ' 8 ' + (-w) + ' 4 C' + (-w) + ' 1 ' + (-a - 1.5) + ' 0 ' + (-a) + ' -1 Z"';
    let s = '';
    if (d.ouverte) s += piedNu(peau);   // mules, ballerines : le dessus du pied se voit
    s += corps + ' fill="' + col + '" ' + T + '/>';
    // Relief : ombre en bas du bout, reflet en haut à gauche
    s += '<path d="M' + (-w + 1.2) + ' 5.6 Q0 8.6 ' + (w - 1.2) + ' 5.6" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="2"/>' +
        '<path d="M' + (-w + 2.5) + ' 3.5 Q' + (-w + 3) + ' 1 ' + (-a + 1) + ' 0.2" fill="none" stroke="#FFF" stroke-opacity="' + (d.brillant ? 0.6 : 0.35) + '" stroke-width="1.4" stroke-linecap="round"/>';

    if (d.sneaker || d.rembourre) {   // col rembourré autour de la cheville
        s += '<path d="M' + (-a) + ' ' + (-top) + col_ + '" fill="none" stroke="' + clair + '" stroke-width="2.4"/>' +
            '<path d="M' + (-a) + ' ' + (-top) + col_ + '" fill="none" stroke="#0A0A0A" stroke-width="1"/>';
    }
    if (d.sneaker) s += '<path d="M' + (-w + 1.2) + ' 4.6 Q0 1 ' + (w - 1.2) + ' 4.6" fill="none" stroke="' + sombre + '" stroke-width="1.3"/>';   // bout renforcé
    if (d.accent) s += [-1, 1].map(function(k) {   // empiècements colorés sur les côtés
        return '<path d="M' + (k * (w - 0.8)) + ' 4 Q' + (k * (a + 0.5)) + ' 1 ' + (k * (a - 0.5)) + ' -2.5" fill="none" stroke="' + (col === '#FF6B2B' ? '#FFFFFF' : '#FF6B2B') + '" stroke-width="1.8" stroke-linecap="round"/>';
    }).join('');
    if (d.rayures) s += [-1, 1].map(function(k) {
        return '<path d="M' + (k * (w - 1)) + ' 3 L' + (k * (a - 1)) + ' -1.5 M' + (k * (w - 2.5)) + ' 4.5 L' + (k * (a - 2.5)) + ' -0.5" stroke="' + sombre + '" stroke-width="1.4"/>';
    }).join('');
    if (d.toile) {   // baskets en toile : bout en caoutchouc blanc
        s += '<path d="M' + (-w) + ' 4.5 Q' + (-w) + ' 1.6 ' + (-w + 3) + ' 1.3 Q0 0.2 ' + (w - 3) + ' 1.3 Q' + w + ' 1.6 ' + w + ' 4.5 L' + w + ' 7 L' + (-w) + ' 7 Z" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1.3"/>';
    }
    if (d.bout) s += '<path d="M' + (-w + 1) + ' 3.6 Q0 0.4 ' + (w - 1) + ' 3.6" fill="none" stroke="' + sombre + '" stroke-width="1.2"/>' +
        '<path d="M-4 3.2 h0.1 M-2 2.6 h0.1 M0 2.4 h0.1 M2 2.6 h0.1 M4 3.2 h0.1" stroke="' + sombre + '" stroke-width="1.2" stroke-linecap="round"/>';
    if (d.coque) s += '<path d="M' + (-w + 1.5) + ' 5 Q0 1.6 ' + (w - 1.5) + ' 5" fill="none" stroke="' + sombre + '" stroke-width="1.6"/>';
    if (d.mocassin) s += '<path d="M-4.6 -1 Q-5 4.6 0 4.9 Q5 4.6 4.6 -1" fill="none" stroke="' + sombre + '" stroke-width="1.3" stroke-dasharray="1.6 1"/><path d="M-4.6 0.6 H4.6" stroke="' + sombre + '" stroke-width="1.6"/>';
    if (d.lacets) {   // languette + lacets croisés au milieu
        const lac = col === '#FFFFFF' ? '#9E9E9E' : '#FFFFFF';
        const haut = -top + 1.5, basL = 3;
        s += '<rect x="-3.4" y="' + (haut - 1) + '" width="6.8" height="' + (basL - haut + 2) + '" rx="2" fill="' + clair + '" stroke="#0A0A0A" stroke-width="1.1"/>';
        let l = '';
        for (let i = 0; i < d.lacets; i++) {
            const y = basL - i * ((basL - haut) / Math.max(1, d.lacets - 1 || 1));
            l += 'M-3 ' + y.toFixed(1) + ' l6 -2.2 M-3 ' + (y - 2.2).toFixed(1) + ' l6 2.2 ';
        }
        s += '<path d="' + l + '" stroke="' + lac + '" stroke-width="1.2" stroke-linecap="round"/>';
    }
    if (d.tige) s += '<path d="M' + (-a + 1) + ' ' + (-top + 3) + ' Q0 ' + (-top + 4.2) + ' ' + (a - 1) + ' ' + (-top + 3) + '" fill="none" stroke="' + sombre + '" stroke-width="1.2"/>';
    if (d.zip) s += '<path d="M' + (a - 1.5) + ' ' + (-top + 3) + ' L' + (a - 1.5) + ' -1" stroke="#C0C0C0" stroke-width="1.4"/>';
    if (d.elastique) s += [-1, 1].map(function(k) { return '<path d="M' + (k * a) + ' ' + (-top + 2) + ' L' + (k * (a - 3)) + ' -1.5 L' + (k * a) + ' -1.5 Z" fill="' + sombre + '"/>'; }).join('');
    if (d.trous) s += '<path d="M-5 1.5 h0.1 M-1.7 0.8 h0.1 M1.7 0.8 h0.1 M5 1.5 h0.1 M-3.4 4 h0.1 M0 3.6 h0.1 M3.4 4 h0.1" stroke="' + sombre + '" stroke-width="1.8" stroke-linecap="round"/>';
    if (d.noeud) s += '<path d="M0 1 L-3 -0.5 L-3 2.5 Z M0 1 L3 -0.5 L3 2.5 Z" fill="' + sombre + '" stroke="#0A0A0A" stroke-width="0.8"/>';

    // Semelle qui dépasse un peu, avec ses rainures
    const ys = 7, yb = 7 + ep;
    s += '<path d="M' + (-w - 0.8) + ' ' + ys + ' H' + (w + 0.8) + ' V' + (yb - 1.4) + ' Q' + (w + 0.8) + ' ' + yb + ' ' + (w - 1) + ' ' + yb + ' H' + (-w + 1) + ' Q' + (-w - 0.8) + ' ' + yb + ' ' + (-w - 0.8) + ' ' + (yb - 1.4) + ' Z" fill="' + d.semelle + '" ' + T + '/>';
    if (ep >= 3.5) s += '<path d="M' + (-w + 0.5) + ' ' + (ys + ep * 0.45) + ' H' + (w - 0.5) + '" stroke="#000" stroke-opacity="0.18" stroke-width="1"/>';
    if (d.vague) s += '<path d="M' + (-w) + ' ' + (ys + 2.6) + ' Q' + (-w / 2) + ' ' + (ys + 1) + ' 0 ' + (ys + 2.6) + ' Q' + (w / 2) + ' ' + (ys + 4.2) + ' ' + w + ' ' + (ys + 2.6) + '" fill="none" stroke="#FF6B2B" stroke-width="1.2"/>';
    if (d.toile) s += '<path d="M' + (-w) + ' ' + (ys + ep / 2) + ' H' + w + '" stroke="' + (col === '#FFFFFF' ? '#D32F2F' : sombre) + '" stroke-width="1.1"/>';
    if (d.crampons) { let cr = ''; for (let x = -w + 1; x <= w - 1; x += 3.3) cr += 'M' + x.toFixed(1) + ' ' + yb + ' v1.6 '; s += '<path d="' + cr + '" stroke="#0A0A0A" stroke-width="1.8"/>'; }
    return bas + s;
}

AV.dessin.chaussures = function(c, P) {
    const y = P.cheville;
    const d = AV.CHAUSSURES[c.chaussures];
    let chaussettes = '';
    if (c.equipement.includes('chaussettes') && AV.basCourt(c) && !d.pied) {
        P.xJambes.forEach(function(x) {
            chaussettes += '<rect x="' + (x - 7.5) + '" y="' + (y - Math.max(d.h || 4, 4) - 16) + '" width="15" height="17" rx="3" fill="#FFFFFF" ' + TRAIT_FIN + '/>';
        });
    }
    // Pointes très légèrement tournées vers l'extérieur (4°), comme quand on se tient debout
    const s = chaussureFace(c);
    const xg = P.xJambes[0], xd = P.xJambes[1];
    return chaussettes +
        '<g transform="translate(' + xg + ' ' + y + ') rotate(4)">' + s + '</g>' +
        '<g transform="translate(' + xd + ' ' + y + ') scale(-1 1) rotate(4)">' + s + '</g>';
};

// ═════════════════ DESSINS : ACCESSOIRES DU CORPS ═════════════════
AV.dessin.accessoiresCorps = function(c, P) {
    const T = P.T, E = P.E, W = P.W, H = P.H, hb = P.hanche;
    let s = '';
    const eq = c.equipement;

    if (eq.includes('bretelles')) s += '<path d="M' + (100 - E + 16) + ' ' + T + ' L' + (100 - W + 6) + ' ' + (hb - 14) + ' M' + (100 + E - 16) + ' ' + T + ' L' + (100 + W - 6) + ' ' + (hb - 14) + '" stroke="#B71C1C" stroke-width="5"/>';
    if (eq.includes('ceinture')) s += '<rect x="' + (100 - H - 1) + '" y="' + (hb - 17) + '" width="' + (2 * H + 2) + '" height="6" fill="#3E2723" stroke="#0A0A0A" stroke-width="1.5"/><rect x="95" y="' + (hb - 18) + '" width="10" height="8" rx="1" fill="#FFD600" stroke="#0A0A0A" stroke-width="1.5"/>';

    const ac = P.cou;
    if (c.bijoux.includes('chaine')) s += '<path d="M' + (100 - ac + 1) + ' ' + (T - 1) + ' Q100 ' + (T + 26) + ' ' + (100 + ac - 1) + ' ' + (T - 1) + '" fill="none" stroke="#FFD600" stroke-width="2.8" stroke-dasharray="3 1.5"/>';
    if (c.bijoux.includes('collier')) s += '<path d="M' + (100 - ac + 1) + ' ' + (T - 1) + ' Q100 ' + (T + 18) + ' ' + (100 + ac - 1) + ' ' + (T - 1) + '" fill="none" stroke="#C0C0C0" stroke-width="1.4"/><circle cx="100" cy="' + (T + 11) + '" r="3" fill="#00E5FF" stroke="#0A0A0A" stroke-width="1.2"/>';

    switch (c.couAcc) {
        case 'cravate':
            s += '<path d="M96 ' + (T + 2) + ' L104 ' + (T + 2) + ' L102 ' + (T + 9) + ' L98 ' + (T + 9) + ' Z" fill="#B71C1C" stroke="#0A0A0A" stroke-width="1.5"/>' +
                '<path d="M98 ' + (T + 9) + ' L102 ' + (T + 9) + ' L106 ' + (T + 52) + ' L100 ' + (T + 60) + ' L94 ' + (T + 52) + ' Z" fill="#B71C1C" stroke="#0A0A0A" stroke-width="1.5"/>';
            break;
        case 'noeud':
            s += '<path d="M100 ' + (T + 5) + ' L88 ' + (T - 1) + ' L88 ' + (T + 11) + ' Z M100 ' + (T + 5) + ' L112 ' + (T - 1) + ' L112 ' + (T + 11) + ' Z" fill="#111111" stroke="#0A0A0A" stroke-width="1.5"/><rect x="97" y="' + (T + 2) + '" width="6" height="6" rx="1" fill="#111111"/>';
            break;
        case 'echarpe':
            s += silhouette('<path d="M82 ' + (T - 6) + ' Q100 ' + (T + 8) + ' 118 ' + (T - 6) + ' L119 ' + (T + 6) + ' Q100 ' + (T + 22) + ' 81 ' + (T + 6) + ' Z"/><rect x="104" y="' + (T + 6) + '" width="11" height="48" rx="2"/>', '#C62828', 4) +
                '<path d="M104 ' + (T + 46) + ' H115" stroke="#FFD600" stroke-width="2"/>';
            break;
    }

    if (eq.includes('badge')) {
        s += '<rect x="' + (100 - E + 12) + '" y="' + (T + 20) + '" width="20" height="10" rx="2" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1.5"/>' +
            '<text x="' + (100 - E + 22) + '" y="' + (T + 27.5) + '" font-size="5.5" font-weight="900" text-anchor="middle" fill="#FF6B2B">GRAMO</text>';
    }

    switch (c.sac) {
        case 'sac_dos':
            s += '<path d="M' + (100 - E + 12) + ' ' + (T + 2) + ' L' + (100 - W + 2) + ' ' + (T + 64) + ' M' + (100 + E - 12) + ' ' + (T + 2) + ' L' + (100 + W - 2) + ' ' + (T + 64) + '" stroke="#3E2723" stroke-width="5" stroke-linecap="round"/>';
            break;
        case 'banane':
            s += '<path d="M' + (100 - E + 10) + ' ' + (T + 4) + ' L' + (100 + W + 2) + ' ' + (T + 66) + '" stroke="#1A1A2E" stroke-width="3.5"/>' +
                '<rect x="86" y="' + (T + 30) + '" width="30" height="14" rx="7" fill="#1A1A2E" ' + TRAIT_FIN + '/><path d="M90 ' + (T + 35) + ' H112" stroke="#C0C0C0" stroke-width="1.5"/>';
            break;
        case 'sacoche':
            s += '<path d="M' + (100 + E - 10) + ' ' + (T + 2) + ' L' + (100 - H - 4) + ' ' + (hb - 14) + '" stroke="#5D4037" stroke-width="3.5"/>' +
                '<rect x="' + (100 - H - 18) + '" y="' + (hb - 20) + '" width="24" height="20" rx="3" fill="#6D4C41" ' + TRAIT_FIN + '/><path d="M' + (100 - H - 18) + ' ' + (hb - 12) + ' h24" stroke="#3E2723" stroke-width="1.5"/>';
            break;
        case 'sac_main': {
            const main = AV.posePoints(c, P).d[2];
            s += '<g transform="translate(' + (main[0] - 13) + ' ' + (main[1] + 2) + ')"><path d="M6 6 Q13 -6 20 6" fill="none" stroke="#0A0A0A" stroke-width="2.5"/>' +
                '<rect x="0" y="6" width="26" height="20" rx="4" fill="#FF4E8B" ' + TRAIT_FIN + '/><circle cx="13" cy="13" r="2" fill="#FFD600"/></g>';
            break;
        }
    }
    return s;
};

// ═════════════════ DESSINS : LUNETTES (repère tête) ═════════════════
AV.dessin.lunettes = function(c) {
    const svg = lunettesSvg(c);
    // Reflet de lumière sur les verres : c'est lui qui fait "verre" plutôt que "fil de fer"
    const reflet = ['aucune', 'sport', 'futuristes'].includes(c.lunettes) ? '' :
        '<path d="M42 58 L46 52.5 M45.5 60 L48.5 56 M66 58 L70 52.5 M69.5 60 L72.5 56" stroke="#FFF" stroke-opacity="0.6" stroke-width="1.4" stroke-linecap="round"/>';
    return svg + reflet;
};
function lunettesSvg(c) {
    const branches = '<path d="M38 55 L33 53 M82 55 L87 53" stroke="#0A0A0A" stroke-width="2.5" fill="none"/>';
    const pont = '<path d="M57 56 L63 56" stroke="#0A0A0A" stroke-width="2.5"/>';
    const paire = function(forme, attr) { return '<g ' + attr + '>' + forme + miroir(forme, 60) + '</g>'; };
    const cadre = 'fill="#FFF" fill-opacity="0.18" stroke="#0A0A0A" stroke-width="2.5"';
    switch (c.lunettes) {
        case 'rondes':        return paire('<circle cx="48" cy="57" r="9"/>', cadre) + pont + branches;
        case 'carrees':       return paire('<rect x="39.5" y="49.5" width="17" height="15" rx="2.5"/>', cadre) + pont + branches;
        case 'rectangulaires':return paire('<rect x="38" y="51.5" width="20" height="11" rx="2"/>', cadre) + pont + branches;
        case 'ovales':        return paire('<ellipse cx="48" cy="57" rx="10" ry="7"/>', cadre) + pont + branches;
        case 'aviateur':
            return paire('<path d="M38 52 Q48 49 57 52 Q57 64 48 64 Q39 64 38 52 Z"/>', 'fill="#5D4037" fill-opacity="0.55" stroke="#B8860B" stroke-width="2"') +
                '<path d="M57 52 L63 52 M57 55 L63 55" stroke="#B8860B" stroke-width="1.6"/>' + branches;
        case 'papillon':
            return paire('<path d="M35 48 Q46 47 57 52 Q56 63 47 63 Q38 62 35 48 Z"/>', 'fill="#ffffff" fill-opacity="0.2" stroke="#0A0A0A" stroke-width="2.8" stroke-linejoin="round"') + pont + branches;
        case 'sans_monture':
            return paire('<ellipse cx="48" cy="57" rx="9.5" ry="7"/>', 'fill="#ffffff" fill-opacity="0.25" stroke="#9E9E9E" stroke-width="1"') + '<path d="M57.5 56 L62.5 56" stroke="#9E9E9E" stroke-width="1.5"/>';
        case 'epaisses':      return paire('<rect x="38.5" y="50" width="19" height="14" rx="4"/>', 'fill="#FFF" fill-opacity="0.18" stroke="#0A0A0A" stroke-width="4.5"') + '<path d="M57 56 L63 56" stroke="#0A0A0A" stroke-width="4"/>' + branches;
        case 'soleil':
            return '<g stroke="#0A0A0A" stroke-width="2.5"><rect x="38" y="51" width="19" height="12" rx="5" fill="#0D0D0D"/>' +
                '<rect x="63" y="51" width="19" height="12" rx="5" fill="#0D0D0D"/><path d="M57 56 L63 56 M38 55 L33 53 M82 55 L87 53" fill="none"/></g>' +
                '<path d="M42 54 L47 54 M67 54 L72 54" stroke="#ffffff" stroke-width="1.5" opacity="0.7"/>';
        case 'sport':
            return '<path d="M33 52 Q60 45 87 52 L84 62 Q60 67 36 62 Z" fill="#1565C0" fill-opacity="0.85" ' + TRAIT_FIN + '/><path d="M40 53 Q60 49 80 53" stroke="#ffffff" stroke-width="1.5" opacity="0.6" fill="none"/>';
        case 'futuristes':
            return '<path d="M32 51 L88 51 L84 62 L36 62 Z" fill="#00E5FF" fill-opacity="0.75" ' + TRAIT_FIN + '/><path d="M38 54 L82 54" stroke="#ffffff" stroke-width="1.5" opacity="0.8"/>';
        default: return '';
    }
};

// ═════════════════ DESSINS : CHAPEAUX (repère tête) ═════════════════
AV.dessin.chapeau = function(c) {
    const svg = chapeauSvg(c);
    // Reflet doux sur le dessus des couvre-chefs en tissu (volume)
    const tissu = ['casquette', 'bonnet', 'bob', 'chapeau', 'beret', 'foulard', 'durag', 'turban'];
    return svg + (tissu.includes(c.tete)
        ? '<path d="M41 33 Q47 25 57 22.5" fill="none" stroke="#FFF" stroke-opacity="0.3" stroke-width="3" stroke-linecap="round"/>' : '');
};
function chapeauSvg(c) {
    const t = c.couleurTenue;
    const fonce = nuance(t, 0.3);
    switch (c.tete) {
        case 'casquette':
            return '<path d="M31 46 Q31 19 60 18 Q89 19 89 46 Z" fill="' + t + '" ' + TRAIT + '/>' +
                '<path d="M45 43 Q46 28 60 19 M75 43 Q74 28 60 19" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="1.5"/>' +
                '<path d="M27 46 Q60 38 97 46 Q98 53 60 50 Q29 53 27 46 Z" fill="' + t + '" ' + TRAIT + '/>' +
                '<path d="M31 48.5 Q60 46 94 48.5" fill="none" stroke="' + fonce + '" stroke-width="2.5" stroke-linecap="round"/>' +
                '<circle cx="60" cy="31" r="6" fill="#FFD600" ' + TRAIT_FIN + '/>' +
                '<text x="60" y="34" text-anchor="middle" font-size="8" font-weight="900" fill="#0A0A0A">G</text>';
        case 'bonnet':
            return '<path d="M30 48 Q30 14 60 13 Q90 14 90 48 Z" fill="' + t + '" ' + TRAIT + '/>' +
                '<rect x="27" y="41" width="66" height="11" rx="5.5" fill="' + t + '" ' + TRAIT + '/>' +
                '<path d="M35 43 V50 M43 43 V50 M51 43 V50 M59 43 V50 M67 43 V50 M75 43 V50 M83 43 V50" stroke="#000" stroke-opacity="0.18" stroke-width="1.5"/>' +
                '<circle cx="60" cy="11" r="6" fill="#ffffff" ' + TRAIT_FIN + '/>';
        case 'bob':
            return '<path d="M32 46 Q33 20 60 20 Q87 20 88 46 Z" fill="' + t + '" ' + TRAIT + '/>' +
                '<path d="M22 48 Q60 38 98 48 Q96 57 60 53 Q24 57 22 48 Z" fill="' + t + '" ' + TRAIT + '/>' +
                '<path d="M28 51 Q60 47 92 51" fill="none" stroke="' + fonce + '" stroke-width="2" stroke-linecap="round"/>';
        case 'chapeau':
            return '<path d="M36 40 Q36 14 60 16 Q84 14 84 40 Z" fill="' + t + '" ' + TRAIT + '/>' +
                '<rect x="36" y="33" width="48" height="6" fill="' + fonce + '"/><path d="M52 18 Q60 24 68 18" fill="none" stroke="#000" stroke-opacity="0.3" stroke-width="2"/>' +
                '<path d="M14 43 Q60 31 106 43 Q102 51 60 47 Q18 51 14 43 Z" fill="' + t + '" ' + TRAIT + '/>';
        case 'beret':
            return '<path d="M30 42 Q32 18 66 18 Q98 22 90 42 Q60 47 30 42 Z" fill="' + t + '" ' + TRAIT + '/><path d="M64 18 L66 12" ' + TRAIT + '/>';
        case 'bandeau':
            return '<path d="M34 44 Q60 32 86 44 L86 51 Q60 40 34 51 Z" fill="' + t + '" ' + TRAIT_FIN + '/>';
        case 'foulard':
            return '<path d="M30 52 Q27 15 60 13 Q93 15 90 52 Q60 38 30 52 Z" fill="' + t + '" ' + TRAIT + '/>' +
                '<path d="M76 18 Q90 8 92 18 Q88 26 78 22 Z" fill="' + t + '" ' + TRAIT_FIN + '/><path d="M40 28 Q60 22 80 30" fill="none" stroke="#000" stroke-opacity="0.2" stroke-width="2"/>';
        case 'durag':
            return '<path d="M31 53 Q30 20 60 19 Q90 20 89 53 Q60 44 31 53 Z" fill="' + t + '" ' + TRAIT + '/>' +
                '<path d="M86 48 Q94 70 90 92 L84 90 Q87 70 81 52 Z" fill="' + t + '" ' + TRAIT_FIN + '/><path d="M60 20 L60 44" stroke="#000" stroke-opacity="0.2" stroke-width="2"/>';
        case 'turban':
            return '<path d="M28 50 Q25 11 60 9 Q95 11 92 50 Q60 40 28 50 Z" fill="' + t + '" ' + TRAIT + '/>' +
                '<path d="M32 40 Q60 18 88 34 M34 30 Q60 14 84 24" fill="none" stroke="#000" stroke-opacity="0.22" stroke-width="2.5"/>';
        case 'couronne':
            return '<path d="M37 30 L41 10 L51 22 L60 6 L69 22 L79 10 L83 30 Z" fill="#FFD600" ' + TRAIT + ' stroke-linejoin="round"/>' +
                '<circle cx="60" cy="24" r="3" fill="#FF4E8B"/><circle cx="46" cy="26" r="2.2" fill="#00E5FF"/><circle cx="74" cy="26" r="2.2" fill="#00E5FF"/>';
        case 'diademe':
            return '<path d="M40 37 L46 29 L52 33 L60 22 L68 33 L74 29 L80 37 Q60 32 40 37 Z" fill="#E0E0E0" stroke="#9E9E9E" stroke-width="1.5" stroke-linejoin="round"/><circle cx="60" cy="28" r="2.2" fill="#E91E63"/>';
        case 'serre_tete':
            return '<path d="M32 47 Q60 16 88 47" fill="none" stroke="#0A0A0A" stroke-width="7" stroke-linecap="round"/><path d="M32 47 Q60 16 88 47" fill="none" stroke="' + t + '" stroke-width="4" stroke-linecap="round"/>';
        case 'casque':
            return '<path d="M30 58 Q30 16 60 16 Q90 16 90 58" fill="none" stroke="#0A0A0A" stroke-width="7"/>' +
                '<path d="M30 58 Q30 16 60 16 Q90 16 90 58" fill="none" stroke="' + t + '" stroke-width="3"/>' +
                '<rect x="22" y="47" width="14" height="23" rx="6" fill="' + t + '" ' + TRAIT + '/>' +
                '<rect x="84" y="47" width="14" height="23" rx="6" fill="' + t + '" ' + TRAIT + '/>';
        case 'toque':
            return '<path d="M38 44 L38 26 Q24 20 32 9 Q40 1 51 7 Q60 -2 69 7 Q80 1 88 9 Q96 20 82 26 L82 44 Z" fill="#FFFFFF" ' + TRAIT + ' stroke-linejoin="round"/>' +
                '<rect x="37" y="36" width="46" height="9" fill="#FFFFFF" ' + TRAIT_FIN + '/><path d="M52 26 L52 36 M60 24 L60 36 M68 26 L68 36" stroke="#BDBDBD" stroke-width="1.5"/>';
        case 'calot':
            return '<path d="M33 44 L39 28 L81 28 L87 44 Q60 39 33 44 Z" fill="#FFFFFF" ' + TRAIT + ' stroke-linejoin="round"/><path d="M60 29 L60 41" stroke="#BDBDBD" stroke-width="1.5"/>';
        default: return '';
    }
};
