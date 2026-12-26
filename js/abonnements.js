// ══════════════════════════════════════════════════════════════
// PAGE « LES PASS GRAMO » (#/abonnements)
// Mise en page en sections alternées (texte / visuel), fond animé,
// et des textes qui se forment quand on s'approche et s'effacent quand on s'éloigne.
// Le style est dans pages.css.
//
// RENTABILITÉ (hypothèses à ajuster avec tes vrais coûts) :
//   coût matière + emballage = 35 % du prix pour les plats, 25 % pour les boissons
//   « usage typique » = part des repas réellement pris dans le mois
// La fonction calculRentabilite() en bas refait les calculs : tape-la dans la console.
// ══════════════════════════════════════════════════════════════
const PASS = [
    {
        id: 'campus', nom: 'Pass Campus', prix: 15000, valeur: 36000, couleur: ['#ff6b35', '#ffb347'],
        stickers: ['images/plats/alloco.jpg', 'images/plats/bissap.jpg'],
        etiquette: 'Étudiants',
        accroche: 'Un repas chaud chaque jour de cours, pour le prix d’un ticket de bus.',
        histoire: 'Entre deux amphis, pas le temps de cuisiner et pas envie de se ruiner. Avec le Pass Campus, tu passes au truck GRAMO devant l’université, tu montres ton appli et tu repars avec ton plat du jour et ton bissap. Garba, alloco ou riz gras : 20 repas par mois, et ton budget respire.',
        avantages: ['20 repas du jour par mois (garba, alloco, riz gras)', 'Un bissap offert avec chaque repas', 'Sur présentation de la carte étudiant'],
        cout: [[1300, 0.35, 20], [500, 0.25, 20]], usage: 0.75,
    },
    {
        id: 'matin', nom: 'Pass Café-Matin', prix: 6000, valeur: 16000, couleur: ['#7b4a2d', '#c98b5a'],
        stickers: ['images/plats/donut.jpg'],
        etiquette: 'Lève-tôt',
        accroche: 'Le café Touba et les beignets chauds, tous les matins de la semaine.',
        histoire: 'Le premier cours est à 7 h 30 et tu n’as rien avalé ? Le Pass Café-Matin t’attend : un café Touba épicé et deux gbofloto tout chauds, du lundi au vendredi. Le meilleur moyen de commencer la journée du bon pied.',
        avantages: ['1 café Touba + 2 beignets, 20 matins par mois', 'Servi avant 10 h', 'Ton café prêt quand tu arrives'],
        cout: [[300, 0.25, 20], [500, 0.35, 20]], usage: 0.7,
    },
    {
        id: 'pro', nom: 'Pass Midi Pro', prix: 25000, valeur: 54000, couleur: ['#1a1a1a', '#4a423b'],
        stickers: ['images/plats/attieke-royal.jpg', 'images/plats/brochettes.jpg'],
        etiquette: 'Profs et salariés',
        accroche: 'Le déjeuner réglé pour tout le mois, sans y penser.',
        histoire: 'Pour les professeurs, le personnel de l’université et tous ceux qui travaillent dans le quartier. Choisis n’importe quel plat jusqu’à 2 500 F, ajoute ta boisson, et c’est réglé : 20 déjeuners par mois, déjà payés. Plus de monnaie à chercher, plus de temps perdu.',
        avantages: ['20 déjeuners au choix (plats jusqu’à 2 500 F)', 'Une boisson incluse à chaque repas', 'Commande à l’avance, passe devant la file'],
        cout: [[2200, 0.35, 20], [500, 0.25, 20]], usage: 0.75,
    },
    {
        id: 'weekend', nom: 'Pass Week-end', prix: 8000, valeur: 18000, couleur: ['#2962ff', '#6a8dff'],
        stickers: ['images/plats/burger.jpg', 'images/plats/cola.jpg'],
        etiquette: 'Entre potes',
        accroche: 'Chaque week-end, le combo street food et le dessert.',
        histoire: 'Le samedi, c’est sacré : on se retrouve, on rigole, on mange bien. Avec le Pass Week-end, un Combo Street et un dessert t’attendent chaque week-end du mois. Viens avec tes potes, ils voudront le leur.',
        avantages: ['1 Combo Street + 1 dessert chaque week-end', '4 week-ends par mois', 'Double Kermones le samedi'],
        cout: [[4000, 0.35, 4], [500, 0.35, 4]], usage: 0.75,
    },
    {
        id: 'famille', nom: 'Pass Famille', prix: 35000, valeur: 56000, couleur: ['#00a86b', '#4cd39b'],
        stickers: ['images/plats/pizza.jpg', 'images/plats/fraisier.jpg'],
        etiquette: 'Toute la famille',
        accroche: 'Le repas du dimanche, sans cuisiner, quatre fois par mois.',
        histoire: 'Le dimanche, tout le monde se retrouve à la maison. Le Pass Famille, c’est un Combo Famille par semaine : quatre plats au choix pour que chacun mange ce qu’il aime, quatre boissons et deux desserts à partager. Les parents se reposent, les enfants se régalent.',
        avantages: ['4 Combo Famille par mois (4 plats, 4 boissons, 2 desserts)', 'Livraison offerte le dimanche', 'Une surprise pour les enfants chaque mois'],
        cout: [[14000, 0.35, 4]], usage: 0.85,
    },
    {
        id: 'vip', nom: 'GRAMO VIP', prix: 10000, valeur: null, couleur: ['#b8860b', '#ffd600'],
        stickers: ['images/plats/garba.jpg'],
        etiquette: 'Les fidèles',
        accroche: 'Moins cher, plus vite, et des surprises tous les mois.',
        histoire: 'Tu commandes souvent ? Deviens VIP. Tu as -10 % sur toute la carte, tes livraisons offertes, un dessert chaque semaine et deux fois plus de Kermones. Et quand GRAMO lance un nouveau plat, tu le goûtes avant tout le monde.',
        avantages: ['-10 % sur toute la carte', '8 livraisons offertes par mois', '1 dessert offert chaque semaine', 'Kermones ×2 et accès en avant-première'],
        cout: null, usage: null,
    },
    {
        id: 'gamer', nom: 'Pass Gamer', prix: 2000, valeur: null, couleur: ['#7c3aed', '#ff4e8b'],
        stickers: ['images/plats/frites.jpg'],
        etiquette: 'Joueurs',
        accroche: 'Plus de jeux, plus de tours, plus de Kermones.',
        histoire: 'Pour ceux qui veulent grimper au classement. Le Pass Gamer te donne deux tours de roue en plus chaque jour, des Kermones doublées dans les mini-jeux, un badge exclusif à côté de ton pseudo et l’accès aux nouveaux jeux avant tout le monde.',
        avantages: ['+2 tours de roue par jour', 'Kermones ×2 dans les mini-jeux', 'Badge exclusif dans le chat et le classement', 'Nouveaux jeux en avant-première'],
        cout: null, usage: null,
    },
];

// Pour toi (le gérant) : recalcule la marge de chaque Pass. Dans la console : calculRentabilite()
function calculRentabilite() {
    return PASS.filter(function(p) { return p.cout; }).map(function(p) {
        const coutMax = p.cout.reduce(function(t, c) { return t + c[0] * c[1] * c[2]; }, 0);
        return {
            pass: p.nom, prix: p.prix,
            margePire: Math.round(p.prix - coutMax),
            margeTypique: Math.round(p.prix - coutMax * p.usage),
            pourcentTypique: Math.round((p.prix - coutMax * p.usage) / p.prix * 100) + ' %',
        };
    });
}

(function() {
    const ecran = document.getElementById('ecran-abonnements');
    if (!ecran) return;
    const F = function(n) { return n.toLocaleString('fr-FR').replace(/ | /g, ' ') + ' F'; };

    // Les mots d'un titre deviennent des <span> pour pouvoir apparaître un par un
    function mots(texte) {
        return texte.split(' ').map(function(m, i) { return '<span class="mot" style="--i:' + i + '">' + m + '</span>'; }).join(' ');
    }

    function visuel(p) {
        return '<div class="pass-visuel" style="--c1:' + p.couleur[0] + ';--c2:' + p.couleur[1] + '">' +
            '<span class="pass-rond r1"></span><span class="pass-rond r2"></span>' +
            p.stickers.map(function(s, i) { return '<img class="pass-sticker s' + i + '" src="' + s + '" alt="" loading="lazy">'; }).join('') +
            (p.valeur ? '<span class="pass-remise">-' + Math.round(100 - p.prix / p.valeur * 100) + ' %</span>' : '<span class="pass-remise">' + p.etiquette + '</span>') +
            '</div>';
    }

    ecran.innerHTML =
        '<div class="abo-fond" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span></div>' +
        '<div class="abo-page">' +
            '<button type="button" class="retour-page" data-retour="profil" aria-label="Retour">‹ Retour</button>' +
            // En-tête : grande image + titre + texte
            '<div class="abo-hero apparait">' +
                '<img class="abo-hero-fond" src="images/hero-fond.jpg" alt="">' +
                '<img class="hero-st h1" src="images/plats/poisson-braise.jpg" alt=""><img class="hero-st h2" src="images/plats/garba.jpg" alt="">' +
                '<img class="hero-st h3" src="images/plats/beignets.jpg" alt=""><img class="hero-st h4" src="images/plats/hotdog.jpg" alt="">' +
            '</div>' +
            '<div class="abo-intro">' +
                '<div><h1 class="revele">' + mots('Bienvenue dans les Pass GRAMO') + '</h1><span class="abo-trait"></span></div>' +
                '<p class="revele-doux">Mange tous les jours, paie moins, gagne plus de Kermones. Un Pass pour chaque vie : les étudiants, les lève-tôt, les familles, les fidèles… et les joueurs.</p>' +
            '</div>' +
            PASS.map(function(p, i) {
                return '<section class="pass' + (i % 2 ? ' inverse' : '') + '" id="pass-' + p.id + '">' +
                    '<div class="pass-texte">' +
                        '<span class="pass-etiquette revele-doux">' + p.etiquette + '</span>' +
                        '<h2 class="revele">' + mots(p.nom) + '</h2>' +
                        '<p class="pass-accroche revele-doux">' + p.accroche + '</p>' +
                        '<p class="pass-histoire revele-doux">' + p.histoire + '</p>' +
                        '<ul class="pass-avantages revele-doux">' + p.avantages.map(function(a) { return '<li>' + a + '</li>'; }).join('') + '</ul>' +
                        '<p class="pass-prix revele-doux"><b>' + F(p.prix) + '</b> / mois' + (p.valeur ? ' <s>au lieu de ' + F(p.valeur) + '</s>' : '') + '</p>' +
                        '<button type="button" class="btn-ghost pass-fonce" data-pass="' + p.id + '">Je fonce !</button>' +
                    '</div>' +
                    '<div class="pass-image apparait">' + visuel(p) + '</div>' +
                '</section>';
            }).join('') +
            // Encadré gris : calcule tes économies
            '<section class="abo-calcul apparait">' +
                '<div><h2 class="revele">' + mots('Calcule ce que tu économises') + '</h2>' +
                '<label>Ton Pass <select id="calcPass">' + PASS.filter(function(p) { return p.valeur; }).map(function(p) { return '<option value="' + p.id + '">' + p.nom + '</option>'; }).join('') + '</select></label>' +
                '<label>Repas pris dans le mois <input type="range" id="calcRepas" min="1" max="20" value="15"><output id="calcRepasVal">15</output></label></div>' +
                '<div class="abo-calcul-resultat"><small>Tu économises</small><b id="calcEco">0 F</b><span id="calcDetail"></span></div>' +
            '</section>' +
            '<p class="abo-note">Les Pass seront bientôt disponibles dans l’appli et au truck. Touche « Je fonce ! » sur ceux qui te tentent.</p>' +
        '</div>';

    // ---------- Textes qui se forment / s'effacent selon la distance ----------
    const io = new IntersectionObserver(function(entrees) {
        entrees.forEach(function(e) { e.target.classList.toggle('vu', e.isIntersecting); });
    }, { rootMargin: '-8% 0px -12% 0px', threshold: 0.15 });
    ecran.querySelectorAll('.revele, .revele-doux, .apparait').forEach(function(el) { io.observe(el); });

    // ---------- Calculateur d'économies ----------
    const sel = document.getElementById('calcPass'), rep = document.getElementById('calcRepas');
    function calculer() {
        const p = PASS.find(function(x) { return x.id === sel.value; });
        const max = p.cout.reduce(function(m, c) { return Math.max(m, c[2]); }, 0);
        rep.max = max;
        if (+rep.value > max) rep.value = max;
        const n = +rep.value;
        document.getElementById('calcRepasVal').textContent = n;
        const prixNormal = p.valeur / max * n;
        const eco = Math.max(0, Math.round(prixNormal - p.prix));
        document.getElementById('calcEco').textContent = F(eco);
        document.getElementById('calcDetail').textContent = eco > 0
            ? 'Sans Pass, ces ' + n + ' repas te coûteraient ' + F(Math.round(prixNormal)) + '.'
            : 'Avec si peu de repas, le Pass ne vaut pas encore le coup.';
    }
    sel.addEventListener('change', calculer);
    rep.addEventListener('input', calculer);
    calculer();

    // ---------- « Je fonce ! » : gardé sur ce téléphone (la vente des Pass arrive plus tard) ----------
    let interets = [];
    try { interets = JSON.parse(localStorage.getItem('gramoPassInterets')) || []; } catch (err) {}
    function marquer(b) {
        const oui = interets.includes(b.dataset.pass);
        b.classList.toggle('note', oui);
        b.setAttribute('aria-pressed', oui);
        b.textContent = oui ? 'C’est noté ✓' : 'Je fonce !';
    }
    ecran.querySelectorAll('[data-pass]').forEach(marquer);
    ecran.addEventListener('click', function(e) {
        const b = e.target.closest('[data-pass]');
        if (!b) return;
        const id = b.dataset.pass, retire = interets.includes(id);
        interets = retire ? interets.filter(function(x) { return x !== id; }) : interets.concat(id);
        try { localStorage.setItem('gramoPassInterets', JSON.stringify(interets)); } catch (err) {}
        marquer(b);
        if (!retire) showToast('C’est noté. Les Pass arrivent bientôt dans l’appli.');
    });
})();
