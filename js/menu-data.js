// DONNÉES DU MENU GRAMO — c'est ICI qu'on modifie la carte.
// Pas besoin de toucher au HTML : menu.js construit l'affichage à partir de ces listes.
//
// Un plat = { id, nom, desc, prix, kermones, image, promo, badge }
//   - image : chemin d'une image, ou null → une case vide (emoji) s'affiche à la place
//   - promo : pourcentage de réduction (ex : 20), ou absent → pas de promo
//   - badge : petit texte optionnel (ex : 'Nouveau', 'Épicé')
// Un plat avec nom: null = case vide réservée ("Bientôt"), pas commandable.

// ── Saison mise en avant dans « Best of » : changer cette ligne pour modifier ──
let SAISON_ACTUELLE = 'harmattan';

const SAISONS = {
    harmattan: { titre: 'Best of Harmattan', emoji: '🌬️', ids: ['garba', 'soupe-poisson', 'poulet-braise', 'degue'] },
    pluies:    { titre: 'Best of Saison des pluies', emoji: '🌧️', ids: ['foutou-graine', 'kedjenou', 'soupe-poisson', 'cafe-touba'] },
    seche:     { titre: 'Best of Saison sèche', emoji: '☀️', ids: ['bissap', 'gnamakoudji', 'glace-coco', 'salade-fruits'] },
    fetes:     { titre: 'Best of Fêtes de fin d\'année', emoji: '🎉', ids: ['agouti', 'poulet-braise', 'attieke-royal', 'gateau-coco'] },
};

// Emoji affiché quand un plat n'a pas d'image
const EMOJI_CATEGORIE = { plats: '🍽️', boissons: '🥤', desserts: '🍰', alcool: '🍺', combos: '🍱' };

const MENU = {
    combos: [
        { id: 'combo-solo',   nom: 'Combo Solo',   desc: 'Alloco Signature + Bissap + Beignets', prix: 3000, kermones: 30, image: ['images/sticker-frites.png', 'images/sticker-bissap.png', 'images/sticker-beignets.png'], badge: 'Populaire' },
        { id: 'combo-duo',    nom: 'Combo Duo',    desc: '2 Attiéké Royal + 2 boissons', prix: 6500, kermones: 60, image: ['images/sticker-poisson.png', 'images/cola.gif'], promo: 10 },
        { id: 'combo-street', nom: 'Combo Street', desc: 'Burger + frites + cola', prix: 4000, kermones: 40, image: ['images/burger.gif', 'images/sticker-frites.png', 'images/cola.gif'] },
        { id: 'combo-famille',nom: 'Combo Famille',desc: '4 plats au choix + 4 boissons + 2 desserts', prix: 14000, kermones: 140, image: ['images/pizzaslice.gif', 'images/hotdog.gif', 'images/strawberryshortcake.gif'], badge: 'Nouveau' },
        { id: 'combo-vide-1', nom: null },
    ],

    plats: [
        { id: 'alloco',        nom: 'Alloco Signature',      desc: 'Banane plantain frite, piment maison', prix: 1500, kermones: 15, image: 'images/sticker-frites.png' },
        { id: 'brochettes',    nom: 'Brochettes Dream Loop', desc: 'Bœuf mariné, oignons, piment', prix: 2000, kermones: 20, image: 'images/sticker-brochettes.png', promo: 15 },
        { id: 'attieke-royal', nom: 'Attiéké Royal',         desc: 'Attiéké, poisson braisé, tomates-oignons', prix: 2500, kermones: 18, image: 'images/sticker-poisson.png' },
        { id: 'poisson-braise',nom: 'Poisson braisé + riz',  desc: 'Carpe braisée, riz parfumé', prix: 3000, kermones: 22, image: 'images/sticker-poisson2.png' },
        { id: 'garba',         nom: 'Garba',                 desc: 'Attiéké et thon frit, le classique', prix: 1000, kermones: 10, image: null, badge: 'Classique' },
        { id: 'poulet-braise', nom: 'Poulet braisé',         desc: 'Demi-poulet, alloco ou attiéké', prix: 3500, kermones: 30, image: null },
        { id: 'kedjenou',      nom: 'Kédjénou de poulet',    desc: 'Poulet mijoté à l\'étouffée', prix: 3500, kermones: 30, image: null },
        { id: 'foutou-graine', nom: 'Foutou sauce graine',   desc: 'Foutou banane, sauce graine', prix: 3000, kermones: 25, image: null },
        { id: 'placali',       nom: 'Placali sauce kopè',    desc: 'Pâte de manioc, sauce gombo', prix: 2500, kermones: 20, image: null },
        { id: 'agouti',        nom: 'Agouti braisé',         desc: 'Spécialité du chef', prix: 5000, kermones: 45, image: null, badge: 'Spécialité' },
        { id: 'soupe-poisson', nom: 'Soupe de poisson',      desc: 'Pimentée, servie bien chaude', prix: 2500, kermones: 20, image: null, badge: 'Épicé' },
        { id: 'riz-gras',      nom: 'Riz gras',              desc: 'Riz à la tomate et viande', prix: 2000, kermones: 18, image: null },
        { id: 'thieb',         nom: 'Thiéboudienne',         desc: 'Riz au poisson à la sénégalaise', prix: 3000, kermones: 25, image: null },
        { id: 'tacos',         nom: 'Tacos Crevettes Bassam',desc: 'Crevettes grillées, sauce maison', prix: 3500, kermones: 25, image: null, promo: 20 },
        { id: 'burger',        nom: 'GRAMO Burger',          desc: 'Steak, cheddar, oignons caramélisés', prix: 3000, kermones: 25, image: 'images/burger.gif' },
        { id: 'hotdog',        nom: 'Hot-dog',               desc: 'Saucisse, oignons frits, moutarde', prix: 1500, kermones: 12, image: 'images/hotdog.gif' },
        { id: 'pizza',         nom: 'Part de pizza',         desc: 'Fromage et poivrons', prix: 1500, kermones: 12, image: 'images/pizzaslice.gif' },
        { id: 'chawarma',      nom: 'Chawarma',              desc: 'Poulet, crudités, sauce blanche', prix: 2000, kermones: 18, image: null },
        { id: 'plat-vide-1',   nom: null },
        { id: 'plat-vide-2',   nom: null },
    ],

    boissons: [
        { id: 'bissap',      nom: 'Bissap citron vert', desc: 'Fleurs d\'hibiscus, fait maison', prix: 500, kermones: 8, image: 'images/sticker-bissap.png' },
        { id: 'gnamakoudji', nom: 'Gnamakoudji',        desc: 'Jus de gingembre bien frais', prix: 500, kermones: 6, image: null, badge: 'Épicé' },
        { id: 'jus-baobab',  nom: 'Jus de bouye',       desc: 'Pain de singe (baobab)', prix: 700, kermones: 7, image: null },
        { id: 'jus-passion', nom: 'Jus de passion',     desc: 'Fruit de la passion pressé', prix: 700, kermones: 7, image: null, promo: 20 },
        { id: 'cola',        nom: 'Cola',               desc: 'Canette 33 cl', prix: 500, kermones: 5, image: 'images/cola.gif' },
        { id: 'canette',     nom: 'Soda',               desc: 'Orange ou citron, 33 cl', prix: 500, kermones: 5, image: null },
        { id: 'bubble-tea',  nom: 'Bubble tea',         desc: 'Thé au lait, perles de tapioca', prix: 2000, kermones: 14, image: null },
        { id: 'cafe-touba',  nom: 'Café Touba',         desc: 'Café épicé au poivre de Guinée', prix: 300, kermones: 4, image: null },
        { id: 'eau',         nom: 'Eau minérale',       desc: '50 cl', prix: 300, kermones: 2, image: null },
        { id: 'boisson-vide-1', nom: null },
    ],

    desserts: [
        { id: 'beignets',      nom: 'Beignets maison',    desc: 'Les « gbofloto », chauds et sucrés', prix: 500, kermones: 10, image: 'images/sticker-beignets.png' },
        { id: 'donut',         nom: 'Donut glacé',        desc: 'Glaçage au choix', prix: 800, kermones: 8, image: 'images/donut.gif' },
        { id: 'fraisier',      nom: 'Fraisier',           desc: 'Génoise, crème et fraises', prix: 1500, kermones: 12, image: 'images/strawberryshortcake.gif', promo: 25 },
        { id: 'degue',         nom: 'Dêguê',              desc: 'Mil et yaourt sucré', prix: 700, kermones: 7, image: null },
        { id: 'gateau-coco',   nom: 'Gâteau coco',        desc: 'Noix de coco râpée', prix: 500, kermones: 5, image: null },
        { id: 'glace-coco',    nom: 'Glace coco',         desc: 'Sorbet maison', prix: 1000, kermones: 8, image: null },
        { id: 'salade-fruits', nom: 'Salade de fruits',   desc: 'Mangue, ananas, papaye', prix: 1000, kermones: 8, image: null },
        { id: 'dessert-vide-1', nom: null },
    ],

    // Alcool : réservé aux 18 ans et plus, et ne rapporte pas de Kermones
    alcool: [
        { id: 'biere-locale', nom: 'Bière locale',  desc: 'Bouteille 65 cl', prix: 1000, kermones: 0, image: null },
        { id: 'biere-blonde', nom: 'Bière blonde',  desc: 'Canette 50 cl', prix: 800, kermones: 0, image: null, promo: 10 },
        { id: 'bangui',       nom: 'Bangui',        desc: 'Vin de palme', prix: 500, kermones: 0, image: null },
        { id: 'tchapalo',     nom: 'Tchapalo',      desc: 'Bière de mil traditionnelle', prix: 500, kermones: 0, image: null },
        { id: 'vin-rouge',    nom: 'Vin rouge',     desc: 'Verre 15 cl', prix: 1500, kermones: 0, image: null },
        { id: 'alcool-vide-1', nom: null },
    ],
};

// Ordre et titres des rubriques affichées
const RUBRIQUES = [
    { id: 'promotions', titre: 'Promotions' },
    { id: 'combos',     titre: 'Menus combo' },
    { id: 'saison',     titre: 'Best of' },      // le titre complet vient de SAISONS
    { id: 'plats',      titre: 'Plats' },
    { id: 'boissons',   titre: 'Boissons' },
    { id: 'desserts',   titre: 'Desserts' },
    { id: 'alcool',     titre: 'Alcool' },
];
