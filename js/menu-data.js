// DONNÉES DU MENU GRAMO — c'est ICI qu'on modifie la carte.
// Pas besoin de toucher au HTML : menu.js construit l'affichage à partir de ces listes.
//
// Un plat = { id, nom, desc, prix, kermones, image, promo, badge }
//   - image : chemin d'une image, ou null → une case vide (emoji) s'affiche à la place
//   - promo : pourcentage de réduction (ex : 20), ou absent → pas de promo
//   - badge : petit texte optionnel (ex : 'Nouveau', 'Épicé')
//   - variantes : liste optionnelle de choix (goût, garniture, cocktail…), chacun avec
//     son id, son nom, son prix et ses Kermones. Toucher le plat ouvre sa fiche pour choisir.
// Un plat avec nom: null = case vide réservée ("Bientôt"), pas commandable.

// ── Saison mise en avant dans « Best of » : changer cette ligne pour modifier ──
let SAISON_ACTUELLE = 'harmattan';

const SAISONS = {
    harmattan: { titre: 'Best of Harmattan', emoji: '🌬️', ids: ['ramen-carrefour', 'pho', 'chili', 'soupe-oignon', 'garba', 'kedjenou', 'bao', 'chocolat-chaud', 'degue'] },
    pluies:    { titre: 'Best of Saison des pluies', emoji: '🌧️', ids: ['butter-chicken', 'lasagnes', 'smash-burger', 'mafe', 'poulet-coreen', 'foutou-graine', 'churros', 'cafe-touba'] },
    seche:     { titre: 'Best of Saison sèche', emoji: '☀️', ids: ['poke-bowl', 'tacos-pastor', 'sushi-box', 'salade-grecque', 'garba', 'smoothie-mangue', 'mochi', 'glace-coco'] },
    fetes:     { titre: 'Best of Fêtes de fin d\'année', emoji: '🎉', ids: ['agouti', 'poulet-braise', 'attieke-royal', 'gateau-coco'] },
};

// ── Lancements par saison : les nouveaux plats restent verrouillés 🔒 jusqu'à leur date ──
// Un plat avec « lancement: 'pluies' » se débloque tout seul le jour dit (compte à rebours dans le menu).
// Pour décaler une saison : changer sa date ici (format AAAA-MM-JJ).
const LANCEMENTS = {
    harmattan: { titre: 'Saison Harmattan',      emoji: '🌬️', date: '2027-01-10' },
    seche:     { titre: 'Saison sèche',          emoji: '☀️', date: '2027-03-01' },
    pluies:    { titre: 'Saison des pluies',     emoji: '🌧️', date: '2027-05-01' },
    vacances:  { titre: 'Grandes vacances',      emoji: '🏖️', date: '2027-08-01' },
};

// Emoji affiché quand un plat n'a pas d'image
const EMOJI_CATEGORIE = { plats: '🍽️', monde: '🌍', boissons: '🥤', desserts: '🍰', alcool: '🍺', combos: '🍱' };

const MENU = {
    combos: [
        { id: 'combo-solo',   nom: 'Combo Solo',   desc: 'Alloco Signature + Bissap + Beignets', prix: 3000, kermones: 30, image: ['images/plats/alloco.jpg', 'images/plats/bissap.jpg', 'images/plats/beignets.jpg'], badge: 'Populaire' },
        { id: 'combo-duo',    nom: 'Combo Duo',    desc: '2 Attiéké Royal + 2 boissons', prix: 6500, kermones: 60, image: ['images/plats/attieke-royal.jpg', 'images/plats/cola.jpg'], promo: 10 },
        { id: 'combo-street', nom: 'Combo Street', desc: 'Burger + frites + cola', prix: 4000, kermones: 40, image: ['images/plats/burger.jpg', 'images/plats/frites.jpg', 'images/plats/cola.jpg'] },
        { id: 'combo-famille',nom: 'Combo Famille',desc: '4 plats au choix + 4 boissons + 2 desserts', prix: 14000, kermones: 140, image: ['images/plats/pizza.jpg', 'images/plats/hotdog.jpg', 'images/plats/fraisier.jpg'], badge: 'Nouveau' },
        { id: 'mini-burgers', nom: 'Mini Burgers Maxi Cheese', desc: '6 mini burgers street GRAMO à partager', prix: 5000, kermones: 50, image: 'images/plats/mini-burgers.jpg', photo: 'images/plats/mini-burgers.jpg', badge: 'Nouveau' },
        { id: 'combo-vide-1', nom: null },
    ],

    plats: [
        { id: 'alloco',        nom: 'Alloco Signature',      desc: 'Banane plantain frite, piment maison', prix: 1500, kermones: 15, image: 'images/plats/alloco.jpg', photo: 'images/plats/alloco.jpg', variantes: [
            { id: 'alloco-nature', nom: 'Nature', desc: 'Alloco et piment maison', prix: 1500, kermones: 15, photo: 'images/plats/alloco-nature.jpg' },
            { id: 'alloco-oeuf', nom: 'Avec œuf', desc: 'Alloco, œuf dur ou omelette', prix: 1800, kermones: 16 },
            { id: 'alloco-poisson', nom: 'Avec poisson frit', desc: 'Alloco et poisson frit', prix: 2500, kermones: 20 },
            { id: 'alloco-poulet', nom: 'Avec poulet', desc: 'Alloco et poulet braisé', prix: 3000, kermones: 24, photo: 'images/plats/alloco-poulet.jpg' },
        ] },
        { id: 'brochettes',    nom: 'Brochettes Dream Loop', desc: 'Bœuf, poulet ou mouton, oignons, piment', prix: 2000, kermones: 20, image: 'images/plats/brochettes.jpg', photo: 'images/plats/brochettes.jpg', promo: 15, variantes: [
            { id: 'brochettes-boeuf', nom: 'Bœuf', desc: 'Bœuf mariné, oignons, piment', prix: 2000, kermones: 20, photo: 'images/plats/brochettes-boeuf.jpg' },
            { id: 'brochettes-poulet', nom: 'Poulet', desc: 'Poulet mariné aux épices', prix: 2000, kermones: 20, photo: 'images/plats/brochettes-poulet.jpg' },
            { id: 'brochettes-mouton', nom: 'Mouton', desc: 'Mouton grillé au feu de bois', prix: 2500, kermones: 22, photo: 'images/plats/brochettes-mouton.jpg' },
            { id: 'brochettes-mixte', nom: 'Mixte', desc: 'Bœuf, poulet et mouton', prix: 2500, kermones: 22, photo: 'images/plats/brochettes-mixte.jpg' },
        ] },
        { id: 'attieke-royal', nom: 'Attiéké Royal',         desc: 'Attiéké, poisson braisé, alloco, tomates-oignons', prix: 2500, kermones: 18, image: 'images/plats/attieke-royal.jpg', photo: 'images/plats/attieke-royal.jpg' },
        { id: 'poisson-braise',nom: 'Poisson braisé + riz',  desc: 'Carpe braisée, riz parfumé', prix: 3000, kermones: 22, image: 'images/plats/poisson-braise.jpg', photo: 'images/plats/poisson-braise.jpg' },
        { id: 'garba',         nom: 'Garba',                 desc: 'Attiéké et thon frit, le classique', prix: 1000, kermones: 10, image: 'images/plats/garba.jpg', photo: 'images/plats/garba.jpg', badge: 'Classique', variantes: [
            { id: 'garba-classique', nom: 'Classique', desc: 'Attiéké et thon frit', prix: 1000, kermones: 10 },
            { id: 'garba-oeuf', nom: 'Avec œuf', desc: 'Garba et œuf dur', prix: 1200, kermones: 11 },
            { id: 'garba-alloco', nom: 'Avec alloco', desc: 'Garba et alloco', prix: 1500, kermones: 13 },
            { id: 'garba-double', nom: 'Double thon', desc: 'Deux fois plus de thon', prix: 1500, kermones: 13 },
        ] },
        { id: 'poulet-braise', nom: 'Poulet braisé',         desc: 'Demi-poulet, alloco, attiéké ou frites', prix: 3500, kermones: 30, image: null, photo: 'images/plats/poulet-braise.jpg', variantes: [
            { id: 'poulet-braise-alloco', nom: 'Avec alloco', desc: 'Demi-poulet et alloco', prix: 3500, kermones: 30 },
            { id: 'poulet-braise-attieke', nom: 'Avec attiéké', desc: 'Demi-poulet et attiéké', prix: 3500, kermones: 30, photo: 'images/plats/poulet-braise-attieke.jpg' },
            { id: 'poulet-braise-frites', nom: 'Avec frites', desc: 'Demi-poulet et frites', prix: 3500, kermones: 30, photo: 'images/plats/poulet-braise-frites.jpg' },
        ] },
        { id: 'kedjenou',      nom: 'Kédjénou de poulet',    desc: 'Poulet mijoté à l\'étouffée', prix: 3500, kermones: 30, image: null, photo: 'images/plats/kedjenou.jpg' },
        { id: 'foutou-graine', nom: 'Foutou sauce graine',   desc: 'Foutou banane, sauce graine', prix: 3000, kermones: 25, image: null },
        { id: 'placali',       nom: 'Placali sauce kopè',    desc: 'Pâte de manioc, sauce gombo', prix: 2500, kermones: 20, image: null },
        { id: 'agouti',        nom: 'Agouti braisé',         desc: 'Spécialité du chef', prix: 5000, kermones: 45, image: null, badge: 'Spécialité' },
        { id: 'soupe-poisson', nom: 'Soupe de poisson',      desc: 'Pimentée, servie bien chaude', prix: 2500, kermones: 20, image: null, badge: 'Épicé' },
        { id: 'riz-gras',      nom: 'Riz gras',              desc: 'Riz à la tomate et viande', prix: 2000, kermones: 18, image: null, photo: 'images/plats/riz-gras.jpg' },
        { id: 'thieb',         nom: 'Thiéboudienne',         desc: 'Riz au poisson à la sénégalaise', prix: 3000, kermones: 25, image: null },
        { id: 'tacos',         nom: 'Tacos Crevettes Bassam',desc: 'Crevettes grillées, sauce maison', prix: 3500, kermones: 25, image: null, photo: 'images/plats/tacos.jpg', promo: 20 },
        { id: 'burger',        nom: 'GRAMO Burger',          desc: 'Classique, double cheese ou chicken', prix: 3000, kermones: 25, image: 'images/plats/burger.jpg', photo: 'images/plats/burger.jpg', variantes: [
            { id: 'burger-classique', nom: 'Classique', desc: 'Steak, cheddar, oignons caramélisés', prix: 3000, kermones: 25, photo: 'images/plats/burger-classique.jpg' },
            { id: 'burger-double', nom: 'Double cheese', desc: 'Deux steaks, double cheddar', prix: 4000, kermones: 32, photo: 'images/plats/burger-double.jpg' },
            { id: 'burger-chicken', nom: 'Chicken', desc: 'Poulet croustillant, salade, sauce maison', prix: 3000, kermones: 25, photo: 'images/plats/burger-chicken.jpg' },
        ] },
        { id: 'hotdog',        nom: 'Hot-dog',               desc: 'Saucisse, oignons frits, moutarde', prix: 1500, kermones: 12, image: 'images/plats/hotdog.jpg', photo: 'images/plats/hotdog.jpg' },
        { id: 'pizza',         nom: 'Part de pizza',         desc: 'Fromage, pepperoni, poulet ou thon', prix: 1500, kermones: 12, image: 'images/plats/pizza.jpg', photo: 'images/plats/pizza.jpg', variantes: [
            { id: 'pizza-poivrons', nom: 'Fromage-poivrons', desc: 'Mozzarella et poivrons', prix: 1500, kermones: 12, photo: 'images/plats/pizza-poivrons.jpg' },
            { id: 'pizza-pepperoni', nom: 'Pepperoni', desc: 'Pepperoni et mozzarella', prix: 1800, kermones: 14, photo: 'images/plats/pizza-pepperoni.jpg' },
            { id: 'pizza-poulet', nom: 'Poulet', desc: 'Poulet grillé, oignons', prix: 1800, kermones: 14 },
            { id: 'pizza-thon', nom: 'Thon', desc: 'Thon, olives, oignons', prix: 1800, kermones: 14 },
        ] },
        { id: 'chawarma',      nom: 'Chawarma',              desc: 'Poulet, bœuf ou mixte, crudités, sauce blanche', prix: 2000, kermones: 18, image: null, photo: 'images/plats/chawarma.jpg', variantes: [
            { id: 'chawarma-poulet', nom: 'Poulet', desc: 'Poulet, crudités, sauce blanche', prix: 2000, kermones: 18, photo: 'images/plats/chawarma-poulet.jpg' },
            { id: 'chawarma-boeuf', nom: 'Bœuf', desc: 'Bœuf épicé, crudités, sauce tahini', prix: 2200, kermones: 19, photo: 'images/plats/chawarma-boeuf.jpg' },
            { id: 'chawarma-mixte', nom: 'Mixte', desc: 'Poulet et bœuf', prix: 2500, kermones: 21, photo: 'images/plats/chawarma-mixte.jpg' },
        ] },
        { id: 'mafe',          nom: 'Mafé',                  desc: 'Bœuf mijoté en sauce arachide, riz blanc', prix: 3000, kermones: 25, image: null },
        { id: 'choukouya', nom: 'Choukouya', desc: 'Mouton braisé à l’oignon et au piment, attiéké', prix: 3500, kermones: 30, image: null, photo: 'images/plats/choukouya.jpg', lancement: 'harmattan' },
        { id: 'frites', nom: 'Frites signature', desc: 'Frites croustillantes, assaisonnement au choix', prix: 1000, kermones: 8, image: null, photo: 'images/plats/frites.jpg', lancement: 'seche', variantes: [
            { id: 'frites-classiques', nom: 'Classiques', desc: 'Sel et piment doux', prix: 1000, kermones: 8 },
            { id: 'frites-cheese', nom: 'Cheese', desc: 'Nappées de cheddar fondu', prix: 1500, kermones: 12 },
            { id: 'frites-cajun', nom: 'Cajun', desc: 'Épices cajun relevées', prix: 1200, kermones: 10 },
            { id: 'frites-patate', nom: 'Patate douce', desc: 'Frites de patate douce', prix: 1500, kermones: 12 },
            { id: 'frites-ail', nom: 'Ail-parmesan', desc: 'Ail, persil, parmesan', prix: 1500, kermones: 12 },
            { id: 'frites-coreennes', nom: 'Coréennes épicées', desc: 'Sauce gochujang sucrée-piquante', prix: 1500, kermones: 12 },
        ] },
        { id: 'corn-dog', nom: 'Corn dog', desc: 'Saucisse en pâte croustillante, sauces au choix', prix: 1200, kermones: 10, image: null, photo: 'images/plats/corn-dog.jpg', lancement: 'seche', variantes: [
            { id: 'corn-dog-classique', nom: 'Classique', desc: 'Saucisse, pâte dorée, ketchup-moutarde', prix: 1200, kermones: 10 },
            { id: 'corn-dog-fromage', nom: 'Fromage', desc: 'Cœur de mozzarella filante', prix: 1500, kermones: 12 },
            { id: 'corn-dog-patate', nom: 'Pomme de terre', desc: 'Enrobé de dés de pomme de terre', prix: 1500, kermones: 12 },
            { id: 'corn-dog-coreen', nom: 'Coréen épicé', desc: 'Sauce piquante, sucre', prix: 1500, kermones: 12 },
            { id: 'corn-dog-miel', nom: 'Miel', desc: 'Pâte au miel, sauce douce', prix: 1300, kermones: 11 },
        ] },
        { id: 'claclo', nom: 'Claclo', desc: 'Beignets de banane plantain bien mûre', prix: 500, kermones: 6, image: null, photo: 'images/plats/claclo.jpg', lancement: 'seche' },
        { id: 'escargots', nom: 'Escargots braisés', desc: 'Escargots géants braisés, piment et oignons', prix: 3000, kermones: 26, image: null, photo: 'images/plats/escargots.jpg', lancement: 'pluies' },
        { id: 'djoumgble', nom: 'Sauce djoumgblé', desc: 'Gombo sec fumé, poisson, foutou ou riz', prix: 3000, kermones: 26, image: null, lancement: 'vacances' },
    ],

    // Cuisine du monde : la street food de partout, servie à Abidjan
    //   drop : plat en édition limitée, servi seulement à certaines heures (voir menu.js)
    monde: [
        { id: 'ramen-carrefour', nom: 'Ramen du Carrefour 🍥', desc: 'Bouillon tonkotsu, chashu, œuf mollet, narutomaki. Chaque soir à 19h30, Grand Carrefour de Treichville', prix: 4500, kermones: 45, image: 'images/plats/ramen-carrefour.jpg', photo: 'images/plats/ramen-carrefour.jpg', badge: 'Édition limitée',
          drop: { debut: '19:30', fin: '22:30', lieu: 'Grand Carrefour de Treichville' } },
        { id: 'pho',            nom: 'Pho bœuf',               desc: 'Soupe vietnamienne, nouilles de riz, basilic, citron vert', prix: 4000, kermones: 35, image: null, photo: 'images/plats/pho.jpg', badge: 'Vietnam' },
        { id: 'chili',          nom: 'Chili con carne',        desc: 'Bœuf, haricots rouges, crème, cheddar, chips de maïs', prix: 3500, kermones: 30, image: null, photo: 'images/plats/chili.jpg', badge: 'Mexique' },
        { id: 'soupe-oignon',   nom: 'Soupe à l’oignon',       desc: 'Gratinée au fromage, croûtons dorés', prix: 3000, kermones: 25, image: null, photo: 'images/plats/soupe-oignon.jpg', badge: 'France' },
        { id: 'bao',            nom: 'Bao porc caramélisé',    desc: '3 petits pains vapeur, concombre, cacahuètes', prix: 3000, kermones: 25, image: null, photo: 'images/plats/bao.jpg', badge: 'Taïwan' },
        { id: 'butter-chicken', nom: 'Butter chicken & naan',  desc: 'Curry crémeux, naan à l’ail, riz basmati', prix: 4500, kermones: 40, image: null, photo: 'images/plats/butter-chicken.jpg', badge: 'Inde' },
        { id: 'lasagnes',       nom: 'Lasagnes bolognaise',    desc: 'Pâtes fraîches, sauce viande, béchamel gratinée', prix: 4000, kermones: 35, image: null, photo: 'images/plats/lasagnes.jpg', badge: 'Italie' },
        { id: 'smash-burger',   nom: 'Smash burger',           desc: 'Double steak croustillant, cheddar, pickles, frites', prix: 3500, kermones: 30, image: null, photo: 'images/plats/smash-burger.jpg', badge: 'USA' },
        { id: 'poulet-coreen',  nom: 'Poulet frit coréen',     desc: 'Croustillant, sauce gochujang sucrée-piquante', prix: 4000, kermones: 35, image: null, photo: 'images/plats/poulet-coreen.jpg', badge: 'Corée' },
        { id: 'poke-bowl',      nom: 'Poke bowl saumon',       desc: 'Riz vinaigré, saumon, avocat, mangue, edamame', prix: 5000, kermones: 45, image: null, photo: 'images/plats/poke-bowl.jpg', badge: 'Hawaï' },
        { id: 'tacos-pastor',   nom: 'Tacos al pastor',        desc: '3 tacos porc mariné, ananas, coriandre', prix: 3500, kermones: 30, image: null, photo: 'images/plats/tacos-pastor.jpg', badge: 'Mexique' },
        { id: 'sushi-box',      nom: 'Sushi box',              desc: '12 pièces : makis, californias, nigiris', prix: 6000, kermones: 55, image: null, photo: 'images/plats/sushi-box.jpg', badge: 'Japon' },
        { id: 'salade-grecque', nom: 'Salade grecque',         desc: 'Feta, olives, tomate, concombre, oignon rouge', prix: 3000, kermones: 25, image: null, photo: 'images/plats/salade-grecque.jpg', badge: 'Grèce' },
        { id: 'pizza-margherita', nom: 'Pizza margherita',     desc: 'Tomate, mozzarella, basilic, cuite au four', prix: 4500, kermones: 40, image: null, photo: 'images/plats/pizza-margherita.jpg', badge: 'Italie' },
        { id: 'pad-thai',       nom: 'Pad thaï crevettes',     desc: 'Nouilles sautées, cacahuètes, citron vert', prix: 4000, kermones: 35, image: null, photo: 'images/plats/pad-thai.jpg', badge: 'Thaïlande' },
        { id: 'fish-chips',     nom: 'Fish & chips',           desc: 'Poisson pané, frites, sauce tartare', prix: 4000, kermones: 35, image: null, photo: 'images/plats/fish-chips.jpg', badge: 'Angleterre' },
        { id: 'falafel',        nom: 'Wrap falafel',           desc: 'Falafels, houmous, crudités, sauce tahini', prix: 2500, kermones: 20, image: null, photo: 'images/plats/falafel.jpg', badge: 'Liban' },
        { id: 'paella',         nom: 'Paella',                 desc: 'Riz safrané, poulet, crevettes, moules', prix: 5500, kermones: 50, image: null, photo: 'images/plats/paella.jpg', badge: 'Espagne' },
        { id: 'gyros', nom: 'Gyros', desc: 'Pita, viande grillée, tzatziki, frites', prix: 3000, kermones: 26, image: null, photo: 'images/plats/gyros.jpg', lancement: 'pluies', badge: 'Grèce' },
        { id: 'burrito', nom: 'Burrito', desc: 'Grande tortilla roulée, riz, haricots, fromage', prix: 3000, kermones: 26, image: null, photo: 'images/plats/burrito.jpg', lancement: 'pluies', badge: 'Mexique', variantes: [
            { id: 'burrito-poulet', nom: 'Poulet', desc: 'Poulet grillé épicé', prix: 3000, kermones: 26 },
            { id: 'burrito-boeuf', nom: 'Bœuf', desc: 'Bœuf haché mijoté', prix: 3500, kermones: 30 },
            { id: 'burrito-vege', nom: 'Végé', desc: 'Légumes grillés, guacamole', prix: 3000, kermones: 26 },
        ] },
        { id: 'nachos', nom: 'Nachos', desc: 'Chips de maïs, cheddar fondu, guacamole, salsa', prix: 2500, kermones: 20, image: null, photo: 'images/plats/nachos.jpg', lancement: 'pluies', badge: 'Mexique' },
        { id: 'quesadilla', nom: 'Quesadilla', desc: 'Tortilla grillée, poulet, fromage fondant', prix: 2500, kermones: 20, image: null, photo: 'images/plats/quesadilla.jpg', lancement: 'pluies', badge: 'Mexique' },
        { id: 'sub', nom: 'Sub sandwich', desc: 'Long pain garni, crudités, sauce au choix', prix: 2500, kermones: 22, image: null, lancement: 'vacances', variantes: [
            { id: 'sub-teriyaki', nom: 'Poulet teriyaki', desc: 'Poulet laqué, oignons, salade', prix: 3000, kermones: 26 },
            { id: 'sub-thon', nom: 'Thon', desc: 'Thon, mayonnaise, crudités', prix: 2500, kermones: 22 },
            { id: 'sub-steak', nom: 'Steak-fromage', desc: 'Bœuf grillé, fromage fondu, poivrons', prix: 3500, kermones: 30 },
            { id: 'sub-poulet', nom: 'Poulet crudités', desc: 'Poulet rôti, tomates, salade', prix: 2500, kermones: 22 },
        ] },
    ],

    boissons: [
        { id: 'bissap',      nom: 'Bissap', desc: 'Hibiscus maison : citron vert, menthe, gingembre…', prix: 500, kermones: 8, image: 'images/plats/bissap.jpg', photo: 'images/plats/bissap.jpg', variantes: [
            { id: 'bissap-citron', nom: 'Citron vert', desc: 'Le classique bien frais', prix: 500, kermones: 8, photo: 'images/plats/bissap-citron.jpg' },
            { id: 'bissap-menthe', nom: 'Menthe', desc: 'Bissap à la menthe fraîche', prix: 500, kermones: 8, photo: 'images/plats/bissap-menthe.jpg' },
            { id: 'bissap-gingembre', nom: 'Gingembre', desc: 'Bissap relevé au gingembre', prix: 600, kermones: 8, photo: 'images/plats/bissap-gingembre.jpg' },
            { id: 'bissap-ananas', nom: 'Ananas', desc: 'Bissap et jus d’ananas', prix: 700, kermones: 9 },
        ] },
        { id: 'gnamakoudji', nom: 'Gnamakoudji',        desc: 'Jus de gingembre bien frais', prix: 500, kermones: 6, image: null, photo: 'images/plats/gnamakoudji.jpg', badge: 'Épicé' },
        { id: 'jus-baobab',  nom: 'Jus de bouye',       desc: 'Pain de singe (baobab)', prix: 700, kermones: 7, image: null, photo: 'images/plats/jus-baobab.jpg' },
        { id: 'jus-passion', nom: 'Jus de passion',     desc: 'Fruit de la passion pressé', prix: 700, kermones: 7, image: null, photo: 'images/plats/jus-passion.jpg', promo: 20 },
        { id: 'cola',        nom: 'Pepsi',              desc: 'Bouteille 30 cl, bien frais', prix: 500, kermones: 5, image: 'images/plats/cola.jpg', photo: 'images/plats/cola.jpg' },
        { id: 'canette',     nom: 'Fanta orange',       desc: 'Bouteille 30 cl, bien frais', prix: 500, kermones: 5, image: null, photo: 'images/plats/canette.jpg' },
        { id: 'bubble-tea',  nom: 'Bubble tea',         desc: 'Thé au lait, taro, mangue… perles de tapioca', prix: 2000, kermones: 14, image: null, photo: 'images/plats/bubble-tea.jpg', variantes: [
            { id: 'bubble-tea-lait', nom: 'Thé au lait', desc: 'Le classique, perles de tapioca', prix: 2000, kermones: 14, photo: 'images/plats/bubble-tea-lait.jpg' },
            { id: 'bubble-tea-taro', nom: 'Taro', desc: 'Doux et violet', prix: 2200, kermones: 15 },
            { id: 'bubble-tea-mangue', nom: 'Mangue', desc: 'Thé vert et mangue', prix: 2200, kermones: 15, photo: 'images/plats/bubble-tea-mangue.jpg' },
            { id: 'bubble-tea-fraise', nom: 'Fraise', desc: 'Lait fraise, perles', prix: 2200, kermones: 15 },
            { id: 'bubble-tea-matcha', nom: 'Matcha', desc: 'Thé vert japonais au lait', prix: 2500, kermones: 16 },
        ] },
        { id: 'cafe-touba',  nom: 'Café Touba',         desc: 'Café épicé au poivre de Guinée', prix: 300, kermones: 4, image: null, photo: 'images/plats/cafe-touba.jpg' },
        { id: 'eau',         nom: 'Eau minérale',       desc: '50 cl', prix: 300, kermones: 2, image: null },
        { id: 'chocolat-chaud', nom: 'Chocolat chaud épicé', desc: 'Cacao, cannelle, chantilly', prix: 1500, kermones: 12, image: null, photo: 'images/plats/chocolat-chaud.jpg' },
        { id: 'smoothie-mangue', nom: 'Smoothie', desc: 'Mangue-passion, fraise-banane ou ananas-coco', prix: 1800, kermones: 14, image: null, photo: 'images/plats/smoothie-mangue.jpg', variantes: [
            { id: 'smoothie-mangue-mangue', nom: 'Mangue-passion', desc: 'Mangue, passion, glace pilée', prix: 1800, kermones: 14 },
            { id: 'smoothie-mangue-fraise', nom: 'Fraise-banane', desc: 'Fraise, banane, lait', prix: 1800, kermones: 14, photo: 'images/plats/smoothie-mangue-fraise.jpg' },
            { id: 'smoothie-mangue-ananas', nom: 'Ananas-coco', desc: 'Ananas, lait de coco', prix: 1800, kermones: 14, photo: 'images/plats/smoothie-mangue-ananas.jpg' },
        ] },
        { id: 'mocktails',   nom: 'Mocktails',          desc: 'Les cocktails du bar, sans alcool', prix: 1500, kermones: 12, image: null, photo: 'images/plats/mocktails.jpg', badge: 'Nouveau', variantes: [
            { id: 'mocktails-mojito', nom: 'Virgin mojito', desc: 'Menthe, citron vert, eau pétillante', prix: 1500, kermones: 12, photo: 'images/plats/mocktails-mojito.jpg' },
            { id: 'mocktails-bissap', nom: 'Bissap fizz', desc: 'Bissap, citron, bulles', prix: 1500, kermones: 12, photo: 'images/plats/mocktails-bissap.jpg' },
            { id: 'mocktails-passion', nom: 'Passion-gingembre', desc: 'Passion et gnamakoudji', prix: 1500, kermones: 12, photo: 'images/plats/mocktails-passion.jpg' },
            { id: 'mocktails-pina', nom: 'Piña colada sans alcool', desc: 'Ananas et coco', prix: 1800, kermones: 14, photo: 'images/plats/mocktails-pina.jpg' },
        ] },
        { id: 'frappes', nom: 'Frappés', desc: 'Boisson glacée mixée, chantilly', prix: 2000, kermones: 15, image: null, photo: 'images/plats/frappes.jpg', lancement: 'harmattan', variantes: [
            { id: 'frappes-caramel', nom: 'Caramel', desc: 'Café, caramel, chantilly', prix: 2000, kermones: 15 },
            { id: 'frappes-chocolat', nom: 'Chocolat', desc: 'Chocolat, copeaux, chantilly', prix: 2000, kermones: 15 },
            { id: 'frappes-fraise', nom: 'Fraise', desc: 'Lait fraise, chantilly', prix: 2000, kermones: 15 },
            { id: 'frappes-cookies', nom: 'Cookies', desc: 'Crème vanille, biscuits cacao', prix: 2200, kermones: 16 },
            { id: 'frappes-noisette', nom: 'Noisette', desc: 'Pâte à tartiner, noisettes', prix: 2200, kermones: 16 },
            { id: 'frappes-cappuccino', nom: 'Cappuccino', desc: 'Café glacé, mousse de lait', prix: 2000, kermones: 15 },
            { id: 'frappes-pina', nom: 'Piña', desc: 'Ananas, coco, chantilly', prix: 2200, kermones: 16 },
        ] },
        { id: 'boisson-vide-1', nom: null },
    ],

    desserts: [
        { id: 'beignets',      nom: 'Beignets maison',    desc: 'Les « gbofloto », chauds et sucrés', prix: 500, kermones: 10, image: 'images/plats/beignets.jpg', photo: 'images/plats/beignets.jpg' },
        { id: 'donut',         nom: 'Donut glacé',        desc: 'Nutella, cookies, caramel… glaçage au choix', prix: 800, kermones: 8, image: 'images/plats/donut.jpg', photo: 'images/plats/donut.jpg', variantes: [
            { id: 'donut-sucre', nom: 'Sucre glace', desc: 'Le classique tout doux', prix: 800, kermones: 8, photo: 'images/plats/donut-sucre.jpg' },
            { id: 'donut-chocolat', nom: 'Chocolat', desc: 'Glaçage chocolat noir', prix: 800, kermones: 8, photo: 'images/plats/donut-chocolat.jpg' },
            { id: 'donut-fraise', nom: 'Fraise', desc: 'Glaçage rose et vermicelles', prix: 800, kermones: 8, photo: 'images/plats/donut-fraise.jpg' },
            { id: 'donut-caramel', nom: 'Caramel beurre salé', desc: 'Nappé de caramel', prix: 900, kermones: 9, photo: 'images/plats/donut-caramel.jpg' },
            { id: 'donut-nutella', nom: 'Nutella', desc: 'Fourré et nappé de Nutella', prix: 1000, kermones: 10, photo: 'images/plats/donut-nutella.jpg' },
            { id: 'donut-cookies', nom: 'Cookies & cream', desc: 'Crème vanille et biscuits cacao', prix: 1000, kermones: 10, photo: 'images/plats/donut-cookies.jpg' },
        ] },
        { id: 'fraisier',      nom: 'Fraisier',           desc: 'Génoise, crème et fraises', prix: 1500, kermones: 12, image: 'images/plats/fraisier.jpg', photo: 'images/plats/fraisier.jpg', promo: 25 },
        { id: 'degue',         nom: 'Dêguê',              desc: 'Mil et yaourt sucré', prix: 700, kermones: 7, image: null, photo: 'images/plats/degue.jpg' },
        { id: 'gateau-coco',   nom: 'Gâteau coco',        desc: 'Noix de coco râpée', prix: 500, kermones: 5, image: null, photo: 'images/plats/gateau-coco.jpg' },
        { id: 'glace-coco',    nom: 'Glace artisanale',         desc: 'Coco, vanille, chocolat, mangue ou fraise', prix: 1000, kermones: 8, image: null, photo: 'images/plats/glace-coco.jpg', variantes: [
            { id: 'glace-coco-coco', nom: 'Coco', desc: 'Sorbet coco maison', prix: 1000, kermones: 8, photo: 'images/plats/glace-coco-coco.jpg' },
            { id: 'glace-coco-vanille', nom: 'Vanille', desc: 'Crème glacée vanille', prix: 1000, kermones: 8, photo: 'images/plats/glace-coco-vanille.jpg' },
            { id: 'glace-coco-chocolat', nom: 'Chocolat', desc: 'Crème glacée chocolat', prix: 1000, kermones: 8, photo: 'images/plats/glace-coco-chocolat.jpg' },
            { id: 'glace-coco-mangue', nom: 'Mangue', desc: 'Sorbet mangue', prix: 1000, kermones: 8 },
            { id: 'glace-coco-fraise', nom: 'Fraise', desc: 'Crème glacée fraise', prix: 1000, kermones: 8, photo: 'images/plats/glace-coco-fraise.jpg' },
        ] },
        { id: 'salade-fruits', nom: 'Salade de fruits',   desc: 'Mangue, ananas, papaye', prix: 1000, kermones: 8, image: null, photo: 'images/plats/salade-fruits.jpg' },
        { id: 'churros',       nom: 'Churros',            desc: 'Beignets espagnols, sauce au choix', prix: 1500, kermones: 12, image: null, photo: 'images/plats/churros.jpg', variantes: [
            { id: 'churros-cannelle', nom: 'Sucre-cannelle', desc: 'Roulés dans le sucre et la cannelle', prix: 1500, kermones: 12 },
            { id: 'churros-chocolat', nom: 'Sauce chocolat', desc: 'Le duo espagnol', prix: 2000, kermones: 15, photo: 'images/plats/churros-chocolat.jpg' },
            { id: 'churros-caramel', nom: 'Sauce caramel', desc: 'Caramel bien coulant', prix: 2000, kermones: 15 },
            { id: 'churros-nutella', nom: 'Nutella', desc: 'Bain de Nutella', prix: 2500, kermones: 18 },
        ] },
        { id: 'gaufre',        nom: 'Gaufre',             desc: 'Gaufre chaude, garniture au choix', prix: 1000, kermones: 8, image: null, photo: 'images/plats/gaufre.jpg', badge: 'Nouveau', variantes: [
            { id: 'gaufre-sucre', nom: 'Sucre glace', desc: 'Simple et croustillante', prix: 1000, kermones: 8, photo: 'images/plats/gaufre-sucre.jpg' },
            { id: 'gaufre-nutella', nom: 'Nutella', desc: 'Nappée de Nutella', prix: 1500, kermones: 12, photo: 'images/plats/gaufre-nutella.jpg' },
            { id: 'gaufre-banane', nom: 'Banane-chocolat', desc: 'Banane fraîche, chocolat fondu', prix: 1800, kermones: 14, photo: 'images/plats/gaufre-banane.jpg' },
            { id: 'gaufre-cookies', nom: 'Cookies & cream', desc: 'Chantilly et éclats de cookies', prix: 1800, kermones: 14, photo: 'images/plats/gaufre-cookies.jpg' },
            { id: 'gaufre-fruits', nom: 'Fruits rouges-chantilly', desc: 'Fraises, coulis, chantilly', prix: 2000, kermones: 15, photo: 'images/plats/gaufre-fruits.jpg' },
        ] },
        { id: 'mochi',         nom: 'Mochi glacés',       desc: '3 mochis : mangue, matcha, fraise', prix: 2000, kermones: 15, image: null, photo: 'images/plats/mochi.jpg' },
        { id: 'crepes',        nom: 'Crêpes',             desc: 'Crêpes fines, garniture au choix', prix: 1000, kermones: 8, image: null, photo: 'images/plats/crepes.jpg', variantes: [
            { id: 'crepes-sucre', nom: 'Sucre', desc: 'Beurre et sucre', prix: 1000, kermones: 8, photo: 'images/plats/crepes-sucre.jpg' },
            { id: 'crepes-miel', nom: 'Miel-citron', desc: 'Miel et filet de citron', prix: 1200, kermones: 10 },
            { id: 'crepes-nutella', nom: 'Nutella', desc: 'Généreusement tartinées', prix: 1500, kermones: 12 },
            { id: 'crepes-cookies', nom: 'Cookies', desc: 'Nutella et éclats de cookies', prix: 1800, kermones: 14 },
            { id: 'crepes-banane', nom: 'Banane-chocolat', desc: 'Banane fraîche, chocolat fondu', prix: 2000, kermones: 15 },
        ] },
        { id: 'croissants', nom: 'Croissants', desc: 'Pur beurre, garniture au choix', prix: 600, kermones: 6, image: null, photo: 'images/plats/croissants.jpg', lancement: 'harmattan', variantes: [
            { id: 'croissants-beurre', nom: 'Pur beurre', desc: 'Le classique feuilleté', prix: 600, kermones: 6 },
            { id: 'croissants-chocolat', nom: 'Chocolat', desc: 'Crème chocolat, éclats', prix: 800, kermones: 7 },
            { id: 'croissants-amande', nom: 'Amande', desc: 'Crème d’amande, amandes effilées', prix: 1000, kermones: 8 },
            { id: 'croissants-pistache', nom: 'Pistache', desc: 'Crème pistache, éclats', prix: 1200, kermones: 10 },
            { id: 'croissants-framboise', nom: 'Framboise', desc: 'Crème framboise, sucre glace', prix: 1000, kermones: 8 },
        ] },
        { id: 'cookies', nom: 'Cookies géants', desc: 'Moelleux au centre, croustillants autour', prix: 800, kermones: 7, image: null, photo: 'images/plats/cookies.jpg', lancement: 'harmattan', variantes: [
            { id: 'cookies-pepites', nom: 'Pépites chocolat', desc: 'Le classique', prix: 800, kermones: 7 },
            { id: 'cookies-double', nom: 'Double chocolat', desc: 'Cacao et pépites', prix: 900, kermones: 8 },
            { id: 'cookies-redvelvet', nom: 'Red velvet', desc: 'Rouge velours, chocolat blanc', prix: 1000, kermones: 8 },
            { id: 'cookies-caramel', nom: 'Caramel beurre salé', desc: 'Cœur coulant caramel', prix: 1000, kermones: 8 },
        ] },
        { id: 'brownie', nom: 'Brownie', desc: 'Fondant au chocolat, noix', prix: 1000, kermones: 8, image: null, photo: 'images/plats/brownie.jpg', lancement: 'seche' },
        { id: 'cheesecake', nom: 'Cheesecake', desc: 'Crème fromage, biscuit, coulis fruits rouges', prix: 2000, kermones: 15, image: null, photo: 'images/plats/cheesecake.jpg', lancement: 'seche' },
        { id: 'banana-split', nom: 'Banana split', desc: 'Banane, 3 boules de glace, chocolat, chantilly', prix: 2000, kermones: 15, image: null, photo: 'images/plats/banana-split.jpg', lancement: 'pluies' },
        { id: 'tarte-pommes', nom: 'Tarte aux pommes', desc: 'Pommes caramélisées, pâte croustillante', prix: 1500, kermones: 12, image: null, photo: 'images/plats/tarte-pommes.jpg', lancement: 'vacances' },
        { id: 'smores', nom: 'S’mores', desc: 'Biscuits, chocolat, guimauve grillée', prix: 1500, kermones: 12, image: null, photo: 'images/plats/smores.jpg', lancement: 'vacances' },
        { id: 'pastel-nata', nom: 'Pastel de nata', desc: 'Flan portugais caramélisé', prix: 800, kermones: 7, image: null, lancement: 'vacances', badge: 'Portugal' },
        { id: 'dessert-vide-1', nom: null },
    ],

    // Alcool : réservé aux 18 ans et plus, et ne rapporte pas de Kermones
    alcool: [
        { id: 'biere-locale', nom: 'Bière locale',  desc: 'Bouteille 65 cl, marque au choix', prix: 1000, kermones: 0, image: null, variantes: [
            { id: 'biere-locale-flag', nom: 'Flag', desc: 'Bouteille 65 cl', prix: 1000, kermones: 0 },
            { id: 'biere-locale-castel', nom: 'Castel', desc: 'Bouteille 65 cl', prix: 1000, kermones: 0 },
            { id: 'biere-locale-beaufort', nom: 'Beaufort', desc: 'Bouteille 65 cl', prix: 1000, kermones: 0 },
            { id: 'biere-locale-33', nom: '33 Export', desc: 'Bouteille 65 cl', prix: 1000, kermones: 0 },
        ] },
        { id: 'biere-blonde', nom: 'Bière blonde',  desc: 'Canette 50 cl', prix: 800, kermones: 0, image: null, photo: 'images/plats/biere-blonde.jpg', promo: 10 },
        { id: 'bangui',       nom: 'Bangui',        desc: 'Vin de palme', prix: 500, kermones: 0, image: null },
        { id: 'tchapalo',     nom: 'Tchapalo',      desc: 'Bière de mil traditionnelle', prix: 500, kermones: 0, image: null },
        { id: 'vin-rouge',    nom: 'Vin au verre',  desc: 'Rouge, blanc ou rosé, verre 15 cl', prix: 1500, kermones: 0, image: null, photo: 'images/plats/vin-rouge.jpg', variantes: [
            { id: 'vin-verre-rouge', nom: 'Rouge', desc: 'Verre 15 cl', prix: 1500, kermones: 0, photo: 'images/plats/vin-verre-rouge.jpg' },
            { id: 'vin-verre-blanc', nom: 'Blanc', desc: 'Verre 15 cl', prix: 1500, kermones: 0, photo: 'images/plats/vin-verre-blanc.jpg' },
            { id: 'vin-verre-rose', nom: 'Rosé', desc: 'Verre 15 cl', prix: 1500, kermones: 0 },
        ] },
        { id: 'cocktails',    nom: 'Cocktails',     desc: 'Mojito, piña colada… comme au bar', prix: 2500, kermones: 0, image: null, photo: 'images/plats/cocktails.jpg', badge: 'Nouveau', variantes: [
            { id: 'cocktail-mojito', nom: 'Mojito', desc: 'Rhum, menthe, citron vert', prix: 3000, kermones: 0, photo: 'images/plats/cocktail-mojito.jpg' },
            { id: 'cocktail-pina', nom: 'Piña colada', desc: 'Rhum, ananas, coco', prix: 3500, kermones: 0, photo: 'images/plats/cocktail-pina.jpg' },
            { id: 'cocktail-caipi', nom: 'Caïpirinha', desc: 'Cachaça, citron vert, sucre de canne', prix: 3000, kermones: 0, photo: 'images/plats/cocktail-caipi.jpg' },
            { id: 'cocktail-margarita', nom: 'Margarita', desc: 'Tequila, triple sec, citron vert', prix: 3500, kermones: 0, photo: 'images/plats/cocktail-margarita.jpg' },
            { id: 'cocktail-cuba', nom: 'Cuba libre', desc: 'Rhum, cola, citron', prix: 2500, kermones: 0 },
            { id: 'cocktail-sotb', nom: 'Sex on the beach', desc: 'Vodka, pêche, orange, cranberry', prix: 3500, kermones: 0 },
            { id: 'cocktail-bissap', nom: 'Bissap royal', desc: 'La touche GRAMO : bissap, rhum, menthe', prix: 3000, kermones: 0, photo: 'images/plats/cocktail-bissap.jpg' },
        ] },
        { id: 'alcool-vide-1', nom: null },
    ],
};

// Ordre et titres des rubriques affichées
const RUBRIQUES = [
    { id: 'favoris',    titre: 'Mes favoris' },   // cachée tant qu'aucun plat n'est en favori
    { id: 'promotions', titre: 'Promotions' },
    { id: 'combos',     titre: 'Menus combo' },
    { id: 'saison',     titre: 'Best of' },      // le titre complet vient de SAISONS
    { id: 'bientot',    titre: 'Saisons à venir' },   // plats verrouillés, avec compte à rebours
    { id: 'plats',      titre: 'Plats d’ici' },
    { id: 'monde',      titre: 'Cuisine du monde' },
    { id: 'boissons',   titre: 'Boissons' },
    { id: 'desserts',   titre: 'Desserts' },
    { id: 'alcool',     titre: 'Alcool' },
];
