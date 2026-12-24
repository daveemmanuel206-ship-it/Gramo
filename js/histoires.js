// HISTOIRES DU MENU : ce qui s'affiche quand on touche un plat.
// C'est ICI que tu changes les textes (pas besoin de toucher au reste).
//   accroche : une phrase courte, en gras sous le nom
//   histoire : le récit du plat (2 à 4 phrases)
//   compo    : ce qu'il y a dedans (petites étiquettes)
// Un plat sans histoire affiche simplement sa description.

const HISTOIRES = {
    // ───── Menus combo ─────
    'combo-solo': {
        accroche: 'Un plat, une boisson, un dessert : le repas complet du midi.',
        histoire: 'Le Combo Solo, c’est la pause déjeuner idéale entre deux cours. On a réuni nos trois best-sellers : l’alloco doré au piment maison, un bissap bien frais et des beignets tout chauds pour finir sur une note sucrée. Tu commandes en un geste, tu manges bien, tu repars en forme.',
        compo: ['Alloco Signature', 'Bissap citron vert', 'Beignets maison'],
    },
    'mini-burgers': {
        accroche: 'Six mini burgers bien fromagés, dans une boîte à partager.',
        histoire: 'La boîte Maxi Cheese, c’est six petits burgers street GRAMO, chacun avec sa garniture : bœuf grillé, poulet croustillant, fromage fondant qui coule. Parfaite pour goûter un peu de tout, ou pour régaler la bande devant un match.',
        compo: ['6 mini burgers', 'Bœuf ou poulet', 'Fromage fondu', 'Salade', 'Sauce maison'],
    },
    'combo-duo': {
        accroche: 'À deux, c’est meilleur… et moins cher.',
        histoire: 'Pensé pour partager avec un ami, un collègue ou ta moitié. Deux Attiéké Royal avec leur poulet braisé, deux boissons au choix, et une réduction rien que pour vous. Le genre de repas qui se termine toujours par « on revient quand ? ».',
        compo: ['2 Attiéké Royal', '2 boissons au choix'],
    },
    'combo-street': {
        accroche: 'Le trio street food qui ne déçoit jamais.',
        histoire: 'Quand l’envie de burger arrive, rien ne l’arrête. Notre GRAMO Burger, ses frites croustillantes et un cola bien glacé : le classique de la street food, préparé minute dans le truck.',
        compo: ['GRAMO Burger', 'Frites', 'Cola 33 cl'],
    },
    'combo-famille': {
        accroche: 'Toute la famille autour de la table.',
        histoire: 'Le dimanche, les anniversaires, les soirées entre cousins : le Combo Famille met tout le monde d’accord. Quatre plats au choix pour que chacun prenne ce qu’il aime, quatre boissons et deux desserts à partager. Plus besoin de cuisiner, GRAMO s’occupe de tout.',
        compo: ['4 plats au choix', '4 boissons', '2 desserts'],
    },

    // ───── Plats ─────
    'alloco': {
        accroche: 'La banane plantain dorée, comme au bord de la lagune.',
        histoire: 'L’alloco, c’est le goût des soirées d’Abidjan. Nos bananes plantain bien mûres sont coupées en rondelles et frites jusqu’à devenir dorées et fondantes, puis servies avec notre piment maison écrasé à la main. Simple, généreux, irrésistible : c’est notre signature.',
        compo: ['Banane plantain mûre', 'Piment maison', 'Oignons'],
    },
    'brochettes': {
        accroche: 'Le bœuf mariné, grillé sur la braise.',
        histoire: 'Nos brochettes sont marinées plusieurs heures dans un mélange d’épices, d’oignon et d’ail, puis grillées sur la braise jusqu’à ce que la viande soit tendre et légèrement caramélisée. Le parfum de la grillade qui s’échappe du truck, c’est souvent elles.',
        compo: ['Bœuf mariné', 'Oignons', 'Piment', 'Épices maison'],
    },
    'attieke-royal': {
        accroche: 'Le grand classique ivoirien, en version royale.',
        histoire: 'L’attiéké, semoule de manioc légère et un peu acidulée, est la fierté de la cuisine lagunaire. En version royale, on le sert avec du poulet braisé bien doré, de l’alloco et une salade de tomates, oignons et concombre. Un plat frais et complet, qui se mange avec les doigts ou à la fourchette.',
        compo: ['Attiéké', 'Poulet braisé', 'Alloco', 'Tomates-oignons', 'Sauce piment'],
    },
    'poisson-braise': {
        accroche: 'La carpe grillée et son riz parfumé.',
        histoire: 'Une carpe entière, assaisonnée puis braisée lentement pour garder toute sa tendreté. On l’accompagne d’un riz parfumé et d’une sauce tomate-oignon relevée. C’est le plat qu’on commande quand on a vraiment faim.',
        compo: ['Carpe braisée', 'Riz parfumé', 'Sauce tomate-oignon'],
    },
    'garba': {
        accroche: 'Le plat préféré des étudiants d’Abidjan.',
        histoire: 'Pas cher, copieux et délicieux : le garba est né dans les petits maquis du quartier et il est devenu une légende. De l’attiéké, du thon frit croustillant, du piment frais et des oignons crus. À l’université, on dit qu’un bon garba peut sauver une journée d’examens.',
        compo: ['Attiéké', 'Thon frit', 'Piment frais', 'Oignons'],
    },
    'poulet-braise': {
        accroche: 'Le demi-poulet doré à la braise.',
        histoire: 'Notre poulet est mariné à la moutarde et aux épices, puis braisé jusqu’à ce que la peau soit croustillante et la chair bien juteuse. Tu choisis ton accompagnement : alloco ou attiéké. Le plat des grandes occasions… ou des petites envies.',
        compo: ['Demi-poulet mariné', 'Alloco ou attiéké', 'Sauce piment'],
    },
    'kedjenou': {
        accroche: 'Le poulet mijoté à l’étouffée, sans une goutte d’eau.',
        histoire: 'Le kédjénou vient du pays baoulé. Le poulet cuit lentement dans son propre jus avec les légumes, dans une marmite bien fermée qu’on secoue de temps en temps au lieu de remuer. Le résultat : une viande fondante et une sauce pleine de goût.',
        compo: ['Poulet', 'Tomates', 'Oignons', 'Aubergines', 'Piment'],
    },
    'foutou-graine': {
        accroche: 'La boule de foutou et sa sauce graine onctueuse.',
        histoire: 'Le foutou banane est pilé jusqu’à former une boule lisse et moelleuse. On le trempe dans une sauce graine préparée avec la pulpe de noix de palme, longue à mijoter et riche en saveurs. C’est le plat du dimanche chez beaucoup de familles ivoiriennes.',
        compo: ['Foutou banane', 'Sauce graine', 'Viande ou poisson'],
    },
    'placali': {
        accroche: 'La pâte de manioc et la sauce kopè qui file.',
        histoire: 'Le placali est une pâte de manioc fermentée, douce et légèrement acidulée. On le déguste avec la sauce kopè, une sauce au gombo qui file, avec du poisson fumé. Un plat traditionnel qui réchauffe le cœur.',
        compo: ['Placali', 'Sauce gombo', 'Poisson fumé'],
    },
    'agouti': {
        accroche: 'La spécialité du chef, pour les connaisseurs.',
        histoire: 'L’agouti est une viande très appréciée en Côte d’Ivoire, réservée aux grandes occasions. Notre chef le fait mariner puis braiser doucement, avec un mélange d’épices dont il garde le secret. Un plat rare, à essayer au moins une fois.',
        compo: ['Agouti braisé', 'Épices du chef', 'Accompagnement au choix'],
    },
    'soupe-poisson': {
        accroche: 'Pimentée, brûlante, réconfortante.',
        histoire: 'Pendant l’harmattan, quand les matins sont frais et secs, rien ne vaut une soupe de poisson bien chaude. Notre bouillon est relevé au piment et parfumé aux herbes, avec de beaux morceaux de poisson. Ça pique un peu… et c’est fait pour !',
        compo: ['Poisson frais', 'Bouillon épicé', 'Piment', 'Herbes'],
    },
    'riz-gras': {
        accroche: 'Le riz cuit dans une sauce tomate généreuse.',
        histoire: 'Le riz gras est cuit directement dans une sauce tomate avec la viande et les légumes : chaque grain s’imprègne de toutes les saveurs. C’est un plat de fête, simple et nourrissant, qu’on retrouve dans toute l’Afrique de l’Ouest.',
        compo: ['Riz', 'Sauce tomate', 'Viande', 'Légumes'],
    },
    'thieb': {
        accroche: 'Le riz au poisson venu du Sénégal.',
        histoire: 'Le thiéboudienne est le plat national du Sénégal, adopté avec bonheur à Abidjan. Le riz cuit dans un bouillon de poisson et de tomate, avec des légumes fondants comme le chou, la carotte et le manioc. Un voyage à Dakar sans quitter le campus.',
        compo: ['Riz', 'Poisson', 'Chou', 'Carotte', 'Manioc'],
    },
    'tacos': {
        accroche: 'Les crevettes de Bassam dans un tacos.',
        histoire: 'Une idée née au bord de la mer, à Grand-Bassam : des crevettes grillées, une sauce maison crémeuse et des crudités, le tout roulé dans une galette chaude. Le mélange parfait entre la street food d’ailleurs et les saveurs de chez nous.',
        compo: ['Crevettes grillées', 'Galette', 'Crudités', 'Sauce maison'],
    },
    'burger': {
        accroche: 'Notre burger maison, généreux et fondant.',
        histoire: 'Un steak juteux, du cheddar qui fond, des oignons caramélisés lentement et notre sauce secrète, dans un pain brioché toasté. Le GRAMO Burger, c’est notre façon de dire que la street food peut être gourmande et soignée.',
        compo: ['Steak', 'Cheddar', 'Oignons caramélisés', 'Pain brioché', 'Sauce GRAMO'],
    },
    'hotdog': {
        accroche: 'Le petit creux réglé en trois bouchées.',
        histoire: 'Une saucisse grillée, des oignons frits croustillants et un trait de moutarde dans un pain moelleux. Rapide, pas cher et toujours bon : le hot-dog parfait pour courir en cours.',
        compo: ['Saucisse grillée', 'Pain', 'Oignons frits', 'Moutarde'],
    },
    'pizza': {
        accroche: 'Une part de pizza bien filante.',
        histoire: 'Une pâte fine et croustillante, une sauce tomate maison, du fromage qui file et des poivrons. Une part, c’est juste ce qu’il faut pour un goûter ou une petite faim.',
        compo: ['Pâte fine', 'Sauce tomate', 'Fromage', 'Poivrons'],
    },
    'chawarma': {
        accroche: 'Le poulet grillé roulé dans un pain chaud.',
        histoire: 'Le chawarma est arrivé à Abidjan avec la communauté libanaise et il est devenu un incontournable. Du poulet mariné grillé à la broche, des crudités et une sauce blanche à l’ail, roulés dans un pain fin. À manger chaud, tout de suite.',
        compo: ['Poulet grillé', 'Pain libanais', 'Crudités', 'Sauce blanche'],
    },

    // ───── Boissons ─────
    'bissap': {
        accroche: 'La boisson rouge rubis, fraîche et acidulée.',
        histoire: 'Le bissap est préparé avec des fleurs d’hibiscus séchées qu’on laisse infuser, puis qu’on adoucit avec un peu de sucre et un zeste de citron vert. Servi bien froid, il désaltère comme rien d’autre sous le soleil d’Abidjan.',
        compo: ['Fleurs d’hibiscus', 'Citron vert', 'Menthe', 'Sucre'],
    },
    'gnamakoudji': {
        accroche: 'Le jus de gingembre qui réveille.',
        histoire: 'Le gnamakoudji, c’est du gingembre frais râpé, pressé et mélangé avec un peu de citron et d’ananas. Ça pique la gorge, ça réveille, et on dit que c’est bon contre la fatigue. Parfait avant une longue journée de cours.',
        compo: ['Gingembre frais', 'Citron', 'Ananas'],
    },
    'jus-baobab': {
        accroche: 'Le jus doux et crémeux du pain de singe.',
        histoire: 'Le bouye est fait avec la poudre du fruit du baobab, qu’on appelle aussi « pain de singe ». Mélangée à de l’eau et un peu de sucre, elle donne une boisson douce, légèrement acidulée et naturellement riche en vitamines.',
        compo: ['Fruit du baobab', 'Eau', 'Sucre', 'Vanille'],
    },
    'jus-passion': {
        accroche: 'Le fruit de la passion pressé du jour.',
        histoire: 'Des fruits de la passion bien mûrs, pressés chaque matin. Un jus parfumé, sucré et légèrement acide, qui sent bon les vacances.',
        compo: ['Fruit de la passion', 'Eau', 'Sucre'],
    },
    'cola': {
        accroche: 'La bouteille bien glacée.',
        histoire: 'Le grand classique pour accompagner un burger ou des frites. Servi bien frais, directement sorti du frigo du truck.',
        compo: ['Pepsi', 'Bouteille 30 cl'],
    },
    'canette': {
        accroche: 'Le soda orange qu’on aime depuis toujours.',
        histoire: 'Un Fanta orange pétillant et rafraîchissant, servi bien frais. Idéal pour accompagner n’importe quel plat du menu.',
        compo: ['Fanta orange', 'Bouteille 30 cl'],
    },
    'bubble-tea': {
        accroche: 'Le thé au lait et ses perles à mâcher.',
        histoire: 'Venu d’Asie, le bubble tea a conquis les étudiants du monde entier. Un thé au lait doux et crémeux, avec des perles de tapioca moelleuses qu’on aspire avec une grosse paille. Une boisson et un jeu en même temps.',
        compo: ['Thé', 'Lait', 'Perles de tapioca', 'Sucre'],
    },
    'cafe-touba': {
        accroche: 'Le café épicé qui réchauffe.',
        histoire: 'Le café Touba vient du Sénégal : il est torréfié avec du poivre de Guinée, appelé « djar », qui lui donne un goût épicé unique. Bien sucré et servi chaud, c’est le compagnon des matins et des révisions tardives.',
        compo: ['Café', 'Poivre de Guinée', 'Sucre'],
    },
    'eau': {
        accroche: 'Simple, fraîche, indispensable.',
        histoire: 'Une bouteille d’eau minérale bien fraîche. Sous la chaleur d’Abidjan, c’est la meilleure amie de ton plat pimenté.',
        compo: ['Eau minérale 50 cl'],
    },

    // ───── Desserts ─────
    'beignets': {
        accroche: 'Les « gbofloto », chauds et moelleux.',
        histoire: 'Les gbofloto sont des petits beignets ronds, dorés dehors et tout moelleux dedans. On les fait frire à la commande et on les saupoudre de sucre. Le goût des matins d’enfance, devant la vendeuse du quartier.',
        compo: ['Farine', 'Levure', 'Sucre', 'Une pointe de muscade'],
    },
    'donut': {
        accroche: 'Le donut glacé, gourmand et coloré.',
        histoire: 'Une pâte moelleuse frite puis recouverte d’un glaçage au chocolat, à la vanille ou à la fraise. Le dessert qui fait sourire à chaque bouchée.',
        compo: ['Pâte levée', 'Glaçage au choix'],
    },
    'fraisier': {
        accroche: 'Génoise légère, crème et fraises.',
        histoire: 'Une génoise moelleuse, une crème onctueuse à la vanille et des fraises fraîches. Le dessert chic du menu, pour finir le repas en beauté.',
        compo: ['Génoise', 'Crème vanille', 'Fraises'],
    },
    'degue': {
        accroche: 'Le dessert frais au mil et au yaourt.',
        histoire: 'Le dêguê mélange des petits grains de mil cuits avec du yaourt sucré bien frais. C’est doux, rafraîchissant et nourrissant à la fois. On l’adore pendant l’harmattan comme en pleine chaleur.',
        compo: ['Mil', 'Yaourt', 'Sucre', 'Vanille'],
    },
    'gateau-coco': {
        accroche: 'La douceur de la noix de coco râpée.',
        histoire: 'Un petit gâteau à la noix de coco râpée, doré au four, croustillant dessus et fondant dedans. Une recette simple qui sent bon les fêtes de fin d’année.',
        compo: ['Noix de coco râpée', 'Sucre', 'Œufs'],
    },
    'glace-coco': {
        accroche: 'Le sorbet coco qui rafraîchit.',
        histoire: 'Un sorbet maison préparé avec du lait de coco. Léger, doux et bien glacé : le dessert parfait quand le soleil tape fort.',
        compo: ['Lait de coco', 'Sucre'],
    },
    'salade-fruits': {
        accroche: 'Mangue, ananas, papaye : le soleil dans un bol.',
        histoire: 'Des fruits frais coupés chaque jour : mangue juteuse, ananas sucré et papaye fondante. Le dessert léger et plein de vitamines, pour ceux qui veulent se faire du bien.',
        compo: ['Mangue', 'Ananas', 'Papaye'],
    },

    // ───── Alcool (réservé aux plus de 18 ans) ─────
    'biere-locale': {
        accroche: 'La grande bouteille, à partager.',
        histoire: 'La bière locale en bouteille de 65 cl, servie bien fraîche. À partager entre amis, avec modération.',
        compo: ['Bouteille 65 cl'],
    },
    'biere-blonde': {
        accroche: 'La blonde légère, en canette.',
        histoire: 'Une bière blonde légère et désaltérante, en canette de 50 cl. À consommer avec modération.',
        compo: ['Canette 50 cl'],
    },
    'bangui': {
        accroche: 'Le vin de palme traditionnel.',
        histoire: 'Le bangui est récolté directement sur le palmier. Légèrement sucré et pétillant, il fait partie des traditions de nombreuses régions de Côte d’Ivoire. À consommer avec modération.',
        compo: ['Vin de palme'],
    },
    'tchapalo': {
        accroche: 'La bière de mil des anciens.',
        histoire: 'Le tchapalo est une bière traditionnelle préparée avec du mil ou du sorgho fermenté. Une boisson de partage, au goût unique. À consommer avec modération.',
        compo: ['Mil ou sorgho fermenté'],
    },
    'vin-rouge': {
        accroche: 'Un verre de vin rouge.',
        histoire: 'Un verre de vin rouge pour accompagner une viande braisée. À consommer avec modération.',
        compo: ['Verre 15 cl'],
    },
};
