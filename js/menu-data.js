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
    harmattan: { titre: 'Best of Harmattan', emoji: '🌬️', ids: ['ramen-carrefour', 'pho', 'chili', 'soupe-oignon', 'garba', 'kedjenou', 'bao', 'chocolat-chaud', 'degue'] },
    pluies:    { titre: 'Best of Saison des pluies', emoji: '🌧️', ids: ['butter-chicken', 'lasagnes', 'smash-burger', 'mafe', 'poulet-coreen', 'foutou-graine', 'churros', 'cafe-touba'] },
    seche:     { titre: 'Best of Saison sèche', emoji: '☀️', ids: ['poke-bowl', 'tacos-pastor', 'sushi-box', 'salade-grecque', 'garba', 'smoothie-mangue', 'mochi', 'glace-coco'] },
    fetes:     { titre: 'Best of Fêtes de fin d\'année', emoji: '🎉', ids: ['agouti', 'poulet-braise', 'attieke-royal', 'gateau-coco'] },
};

// Emoji affiché quand un plat n'a pas d'image
const EMOJI_CATEGORIE = { plats: '🍽️', monde: '🌍', boissons: '🥤', desserts: '🍰', alcool: '🍺', combos: '🍱' };

const MENU = {
    combos: [
        { id: 'combo-solo',   nom: 'Combo Solo',   desc: 'Alloco Signature + Bissap + Beignets', prix: 3000, kermones: 30, image: ['images/sticker-frites.png', 'images/sticker-bissap.png', 'images/sticker-beignets.png'], badge: 'Populaire' },
        { id: 'combo-duo',    nom: 'Combo Duo',    desc: '2 Attiéké Royal + 2 boissons', prix: 6500, kermones: 60, image: ['images/sticker-poisson.png', 'images/cola.gif'], promo: 10 },
        { id: 'combo-street', nom: 'Combo Street', desc: 'Burger + frites + cola', prix: 4000, kermones: 40, image: ['images/burger.gif', 'images/sticker-frites.png', 'images/cola.gif'] },
        { id: 'combo-famille',nom: 'Combo Famille',desc: '4 plats au choix + 4 boissons + 2 desserts', prix: 14000, kermones: 140, image: ['images/pizzaslice.gif', 'images/hotdog.gif', 'images/strawberryshortcake.gif'], badge: 'Nouveau' },
        { id: 'mini-burgers', nom: 'Mini Burgers Maxi Cheese', desc: '6 mini burgers street GRAMO à partager', prix: 5000, kermones: 50, image: 'images/burger.gif', photo: 'images/plats/mini-burgers.jpg', badge: 'Nouveau' },
        { id: 'combo-vide-1', nom: null },
    ],

    plats: [
        { id: 'alloco',        nom: 'Alloco Signature',      desc: 'Banane plantain frite, piment maison', prix: 1500, kermones: 15, image: 'images/sticker-frites.png', photo: 'images/plats/alloco.jpg' },
        { id: 'brochettes',    nom: 'Brochettes Dream Loop', desc: 'Bœuf mariné, oignons, piment', prix: 2000, kermones: 20, image: 'images/sticker-brochettes.png', photo: 'images/plats/brochettes.jpg', promo: 15 },
        { id: 'attieke-royal', nom: 'Attiéké Royal',         desc: 'Attiéké, poulet braisé, alloco, tomates-oignons', prix: 2500, kermones: 18, image: 'images/sticker-poisson.png', photo: 'images/plats/attieke-royal.jpg' },
        { id: 'poisson-braise',nom: 'Poisson braisé + riz',  desc: 'Carpe braisée, riz parfumé', prix: 3000, kermones: 22, image: 'images/sticker-poisson2.png' },
        { id: 'garba',         nom: 'Garba',                 desc: 'Attiéké et thon frit, le classique', prix: 1000, kermones: 10, image: 'images/plat-garba.png', photo: 'images/plats/garba.jpg', badge: 'Classique' },
        { id: 'poulet-braise', nom: 'Poulet braisé',         desc: 'Demi-poulet, alloco ou attiéké', prix: 3500, kermones: 30, image: null },
        { id: 'kedjenou',      nom: 'Kédjénou de poulet',    desc: 'Poulet mijoté à l\'étouffée', prix: 3500, kermones: 30, image: null, photo: 'images/plats/kedjenou.jpg' },
        { id: 'foutou-graine', nom: 'Foutou sauce graine',   desc: 'Foutou banane, sauce graine', prix: 3000, kermones: 25, image: null },
        { id: 'placali',       nom: 'Placali sauce kopè',    desc: 'Pâte de manioc, sauce gombo', prix: 2500, kermones: 20, image: null },
        { id: 'agouti',        nom: 'Agouti braisé',         desc: 'Spécialité du chef', prix: 5000, kermones: 45, image: null, badge: 'Spécialité' },
        { id: 'soupe-poisson', nom: 'Soupe de poisson',      desc: 'Pimentée, servie bien chaude', prix: 2500, kermones: 20, image: null, badge: 'Épicé' },
        { id: 'riz-gras',      nom: 'Riz gras',              desc: 'Riz à la tomate et viande', prix: 2000, kermones: 18, image: null },
        { id: 'thieb',         nom: 'Thiéboudienne',         desc: 'Riz au poisson à la sénégalaise', prix: 3000, kermones: 25, image: null },
        { id: 'tacos',         nom: 'Tacos Crevettes Bassam',desc: 'Crevettes grillées, sauce maison', prix: 3500, kermones: 25, image: null, photo: 'images/plats/tacos.jpg', promo: 20 },
        { id: 'burger',        nom: 'GRAMO Burger',          desc: 'Steak, cheddar, oignons caramélisés', prix: 3000, kermones: 25, image: 'images/burger.gif' },
        { id: 'hotdog',        nom: 'Hot-dog',               desc: 'Saucisse, oignons frits, moutarde', prix: 1500, kermones: 12, image: 'images/hotdog.gif' },
        { id: 'pizza',         nom: 'Part de pizza',         desc: 'Fromage et poivrons', prix: 1500, kermones: 12, image: 'images/pizzaslice.gif' },
        { id: 'chawarma',      nom: 'Chawarma',              desc: 'Poulet, crudités, sauce blanche', prix: 2000, kermones: 18, image: null },
        { id: 'mafe',          nom: 'Mafé',                  desc: 'Bœuf mijoté en sauce arachide, riz blanc', prix: 3000, kermones: 25, image: null },
    ],

    // Cuisine du monde : la street food de partout, servie à Abidjan
    //   drop : plat en édition limitée, servi seulement à certaines heures (voir menu.js)
    monde: [
        { id: 'ramen-carrefour', nom: 'Ramen du Carrefour 🍥', desc: 'Bouillon tonkotsu, chashu, œuf mollet, narutomaki. Chaque soir à 19h30, Grand Carrefour de Treichville', prix: 4500, kermones: 45, image: 'images/plats/ramen-carrefour.jpg', badge: 'Édition limitée',
          drop: { debut: '19:30', fin: '22:30', lieu: 'Grand Carrefour de Treichville' } },
        { id: 'pho',            nom: 'Pho bœuf',               desc: 'Soupe vietnamienne, nouilles de riz, basilic, citron vert', prix: 4000, kermones: 35, image: null, badge: 'Vietnam' },
        { id: 'chili',          nom: 'Chili con carne',        desc: 'Bœuf, haricots rouges, crème, cheddar, chips de maïs', prix: 3500, kermones: 30, image: null, badge: 'Mexique' },
        { id: 'soupe-oignon',   nom: 'Soupe à l’oignon',       desc: 'Gratinée au fromage, croûtons dorés', prix: 3000, kermones: 25, image: null, badge: 'France' },
        { id: 'bao',            nom: 'Bao porc caramélisé',    desc: '3 petits pains vapeur, concombre, cacahuètes', prix: 3000, kermones: 25, image: null, badge: 'Taïwan' },
        { id: 'butter-chicken', nom: 'Butter chicken & naan',  desc: 'Curry crémeux, naan à l’ail, riz basmati', prix: 4500, kermones: 40, image: null, badge: 'Inde' },
        { id: 'lasagnes',       nom: 'Lasagnes bolognaise',    desc: 'Pâtes fraîches, sauce viande, béchamel gratinée', prix: 4000, kermones: 35, image: null, badge: 'Italie' },
        { id: 'smash-burger',   nom: 'Smash burger',           desc: 'Double steak croustillant, cheddar, pickles, frites', prix: 3500, kermones: 30, image: null, badge: 'USA' },
        { id: 'poulet-coreen',  nom: 'Poulet frit coréen',     desc: 'Croustillant, sauce gochujang sucrée-piquante', prix: 4000, kermones: 35, image: null, badge: 'Corée' },
        { id: 'poke-bowl',      nom: 'Poke bowl saumon',       desc: 'Riz vinaigré, saumon, avocat, mangue, edamame', prix: 5000, kermones: 45, image: null, badge: 'Hawaï' },
        { id: 'tacos-pastor',   nom: 'Tacos al pastor',        desc: '3 tacos porc mariné, ananas, coriandre', prix: 3500, kermones: 30, image: null, badge: 'Mexique' },
        { id: 'sushi-box',      nom: 'Sushi box',              desc: '12 pièces : makis, californias, nigiris', prix: 6000, kermones: 55, image: null, badge: 'Japon' },
        { id: 'salade-grecque', nom: 'Salade grecque',         desc: 'Feta, olives, tomate, concombre, oignon rouge', prix: 3000, kermones: 25, image: null, badge: 'Grèce' },
        { id: 'pizza-margherita', nom: 'Pizza margherita',     desc: 'Tomate, mozzarella, basilic, cuite au four', prix: 4500, kermones: 40, image: null, badge: 'Italie' },
        { id: 'pad-thai',       nom: 'Pad thaï crevettes',     desc: 'Nouilles sautées, cacahuètes, citron vert', prix: 4000, kermones: 35, image: null, badge: 'Thaïlande' },
        { id: 'fish-chips',     nom: 'Fish & chips',           desc: 'Poisson pané, frites, sauce tartare', prix: 4000, kermones: 35, image: null, badge: 'Angleterre' },
        { id: 'falafel',        nom: 'Wrap falafel',           desc: 'Falafels, houmous, crudités, sauce tahini', prix: 2500, kermones: 20, image: null, badge: 'Liban' },
        { id: 'paella',         nom: 'Paella',                 desc: 'Riz safrané, poulet, crevettes, moules', prix: 5500, kermones: 50, image: null, badge: 'Espagne' },
    ],

    boissons: [
        { id: 'bissap',      nom: 'Bissap citron vert', desc: 'Fleurs d\'hibiscus, fait maison', prix: 500, kermones: 8, image: 'images/sticker-bissap.png', photo: 'images/plats/bissap.jpg' },
        { id: 'gnamakoudji', nom: 'Gnamakoudji',        desc: 'Jus de gingembre bien frais', prix: 500, kermones: 6, image: null, photo: 'images/plats/gnamakoudji.jpg', badge: 'Épicé' },
        { id: 'jus-baobab',  nom: 'Jus de bouye',       desc: 'Pain de singe (baobab)', prix: 700, kermones: 7, image: null },
        { id: 'jus-passion', nom: 'Jus de passion',     desc: 'Fruit de la passion pressé', prix: 700, kermones: 7, image: null, photo: 'images/plats/jus-passion.jpg', promo: 20 },
        { id: 'cola',        nom: 'Pepsi',              desc: 'Bouteille 30 cl, bien frais', prix: 500, kermones: 5, image: 'images/cola.gif', photo: 'images/plats/cola.jpg' },
        { id: 'canette',     nom: 'Fanta orange',       desc: 'Bouteille 30 cl, bien frais', prix: 500, kermones: 5, image: null, photo: 'images/plats/canette.jpg' },
        { id: 'bubble-tea',  nom: 'Bubble tea',         desc: 'Thé au lait, perles de tapioca', prix: 2000, kermones: 14, image: null },
        { id: 'cafe-touba',  nom: 'Café Touba',         desc: 'Café épicé au poivre de Guinée', prix: 300, kermones: 4, image: null },
        { id: 'eau',         nom: 'Eau minérale',       desc: '50 cl', prix: 300, kermones: 2, image: null },
        { id: 'chocolat-chaud', nom: 'Chocolat chaud épicé', desc: 'Cacao, cannelle, chantilly', prix: 1500, kermones: 12, image: null },
        { id: 'smoothie-mangue', nom: 'Smoothie mangue-passion', desc: 'Mangue, passion, glace pilée', prix: 1800, kermones: 14, image: null },
        { id: 'boisson-vide-1', nom: null },
    ],

    desserts: [
        { id: 'beignets',      nom: 'Beignets maison',    desc: 'Les « gbofloto », chauds et sucrés', prix: 500, kermones: 10, image: 'images/sticker-beignets.png', photo: 'images/plats/beignets.jpg' },
        { id: 'donut',         nom: 'Donut glacé',        desc: 'Glaçage au choix', prix: 800, kermones: 8, image: 'images/donut.gif' },
        { id: 'fraisier',      nom: 'Fraisier',           desc: 'Génoise, crème et fraises', prix: 1500, kermones: 12, image: 'images/strawberryshortcake.gif', photo: 'images/plats/fraisier.jpg', promo: 25 },
        { id: 'degue',         nom: 'Dêguê',              desc: 'Mil et yaourt sucré', prix: 700, kermones: 7, image: null, photo: 'images/plats/degue.jpg' },
        { id: 'gateau-coco',   nom: 'Gâteau coco',        desc: 'Noix de coco râpée', prix: 500, kermones: 5, image: null, photo: 'images/plats/gateau-coco.jpg' },
        { id: 'glace-coco',    nom: 'Glace coco',         desc: 'Sorbet maison', prix: 1000, kermones: 8, image: null },
        { id: 'salade-fruits', nom: 'Salade de fruits',   desc: 'Mangue, ananas, papaye', prix: 1000, kermones: 8, image: null },
        { id: 'churros',       nom: 'Churros chocolat',   desc: 'Beignets espagnols, sauce chocolat', prix: 2000, kermones: 15, image: null, photo: 'images/plats/churros.jpg' },
        { id: 'mochi',         nom: 'Mochi glacés',       desc: '3 mochis : mangue, matcha, fraise', prix: 2000, kermones: 15, image: null },
        { id: 'crepes',        nom: 'Crêpes banane-chocolat', desc: 'Crêpes fines, banane, pâte à tartiner', prix: 2000, kermones: 15, image: null },
        { id: 'dessert-vide-1', nom: null },
    ],

    // Alcool : réservé aux 18 ans et plus, et ne rapporte pas de Kermones
    alcool: [
        { id: 'biere-locale', nom: 'Bière locale',  desc: 'Bouteille 65 cl', prix: 1000, kermones: 0, image: null },
        { id: 'biere-blonde', nom: 'Bière blonde',  desc: 'Canette 50 cl', prix: 800, kermones: 0, image: null, photo: 'images/plats/biere-blonde.jpg', promo: 10 },
        { id: 'bangui',       nom: 'Bangui',        desc: 'Vin de palme', prix: 500, kermones: 0, image: null },
        { id: 'tchapalo',     nom: 'Tchapalo',      desc: 'Bière de mil traditionnelle', prix: 500, kermones: 0, image: null },
        { id: 'vin-rouge',    nom: 'Vin rouge',     desc: 'Verre 15 cl', prix: 1500, kermones: 0, image: null },
        { id: 'alcool-vide-1', nom: null },
    ],
};

// Ordre et titres des rubriques affichées
const RUBRIQUES = [
    { id: 'favoris',    titre: 'Mes favoris' },   // cachée tant qu'aucun plat n'est en favori
    { id: 'promotions', titre: 'Promotions' },
    { id: 'combos',     titre: 'Menus combo' },
    { id: 'saison',     titre: 'Best of' },      // le titre complet vient de SAISONS
    { id: 'plats',      titre: 'Plats d’ici' },
    { id: 'monde',      titre: 'Cuisine du monde' },
    { id: 'boissons',   titre: 'Boissons' },
    { id: 'desserts',   titre: 'Desserts' },
    { id: 'alcool',     titre: 'Alcool' },
];
