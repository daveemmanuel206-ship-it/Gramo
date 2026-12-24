// ══════════════════════════════════════════════════════════════
// JEU « MON FOOD TRUCK » (#/truck)
//
// Une journée de service = 75 secondes. Des clients (de vrais petits avatars) font la queue
// avec leur commande dans une bulle. Touche un plat pour le préparer : quand il est prêt,
// il part tout seul chez le premier client qui l'attend. Plus tu sers vite, plus le pourboire
// et le combo montent. Entre deux services, la boutique : nouveau truck, nouvelles recettes,
// équipement plus rapide, ambiance, assistant (qui gagne de l'argent même quand tu n'es pas là),
// et de nouveaux quartiers d'Abidjan à débloquer avec ta réputation (étoiles).
//
// Argent virtuel uniquement (pas de vrais Kermones : il faudrait une vérification serveur).
// Sauvegarde : localStorage « gramoTruck ». Style : pages.css (partie « MON FOOD TRUCK »).
// ══════════════════════════════════════════════════════════════
(function() {
    const ecran = document.getElementById('ecran-truck');
    if (!ecran) return;

    const DUREE = 75;   // secondes par service
    const RECETTES = [
        { id: 'garba',      nom: 'Garba',      e: '🐟', prix: 60,  prep: 1.6, cout: 0 },
        { id: 'bissap',     nom: 'Bissap',     e: '🥤', prix: 25,  prep: 0.8, cout: 0 },
        { id: 'alloco',     nom: 'Alloco',     e: '🍌', prix: 45,  prep: 1.3, cout: 250 },
        { id: 'brochette',  nom: 'Brochettes', e: '🍢', prix: 80,  prep: 2.0, cout: 700 },
        { id: 'attieke',    nom: 'Attiéké',    e: '🍚', prix: 110, prep: 2.4, cout: 1600 },
        { id: 'tacos',      nom: 'Tacos',      e: '🌮', prix: 150, prep: 2.6, cout: 3500 },
        { id: 'degue',      nom: 'Dêguê',      e: '🍨', prix: 90,  prep: 1.4, cout: 6000 },
    ];
    const TRUCKS = [
        { nom: 'La charrette',       file: 2, mult: 1 },
        { nom: 'Le tricycle',        file: 3, mult: 1.25, cout: 600 },
        { nom: 'La camionnette',     file: 3, mult: 1.6,  cout: 2200 },
        { nom: 'Le food truck',      file: 4, mult: 2.1,  cout: 6500 },
        { nom: 'Le méga truck néon', file: 5, mult: 3,    cout: 18000 },
        { nom: 'Le bus maquis',      file: 5, mult: 3.8,  cout: 45000 },
        { nom: 'La pirogue roulante', file: 6, mult: 4.8, cout: 110000 },
        { nom: 'Le palace doré',     file: 6, mult: 6.5,  cout: 260000 },
    ];
    const QUARTIERS = [
        { id: 'uphb',     nom: 'Campus UPHB',        rep: 0,   mult: 1,   ciel: ['#8fd3ff', '#ffe7b8'], sol: '#c9b28f', deco: '🏫' },
        { id: 'yopougon', nom: 'Marché de Yopougon', rep: 25,  mult: 1.3, ciel: ['#ffb36b', '#ffe0a8'], sol: '#b9875a', deco: '🛍️' },
        { id: 'plateau',  nom: 'Le Plateau',         rep: 70,  mult: 1.7, ciel: ['#6aa8ff', '#d6e8ff'], sol: '#9aa3ad', deco: '🏢' },
        { id: 'assinie',  nom: 'Plage d’Assinie',    rep: 150, mult: 2.4, ciel: ['#43c6ff', '#fff3c4'], sol: '#f2d59b', deco: '🌴' },
        { id: 'cocody',   nom: 'Cocody Riviera',     rep: 250, mult: 3.2, ciel: ['#7fc8ff', '#ffd9c2'], sol: '#a99c8a', deco: '🏡' },
        { id: 'bassam',   nom: 'Grand-Bassam',       rep: 400, mult: 4.2, ciel: ['#5ec2ff', '#ffe6a8'], sol: '#e9cf98', deco: '🏛️' },
    ];
    // Personnages à débloquer : une fois débloqués, ils passent de temps en temps
    // commander au truck (couronne dorée) et paient beaucoup plus.
    // cond : { jours: n } services joués, { etoiles: n } étoiles gagnées, { truck: n } niveau de truck.
    const PERSOS = [
        { id: 'tonton', nom: 'Tonton Bakary', titre: 'Le vieux sage du quartier', cond: { jours: 3 }, paie: 1.8,
          avatar: { presentation: 'masculin', coiffure: 'ras', cheveux: '#9E9E9E', peau: '#5C3317', tenue: 'boubou', couleurTenue: '#7C3AED', tete: 'chapeau', geste: 'hoche' } },
        { id: 'awa', nom: 'Awa la major', titre: 'Première de sa promo', cond: { etoiles: 10 }, paie: 1.9,
          avatar: { presentation: 'feminin', coiffure: 'box_braids', peau: '#7A4A24', tenue: 'cardigan', couleurTenue: '#2962FF', lunettes: 'rondes', sac: 'sac_dos', geste: 'coucou' } },
        { id: 'junior', nom: 'Junior Moto', titre: 'Le livreur le plus rapide de Yop', cond: { truck: 2 }, paie: 2,
          avatar: { presentation: 'masculin', coiffure: 'degrade_haut', peau: '#6B3E1F', tenue: 'blouson', couleurTenue: '#FF6B2B', tete: 'casquette', geste: 'pouce' } },
        { id: 'nadia', nom: 'Nadia Story', titre: 'Influenceuse food', cond: { jours: 12 }, paie: 2.2,
          avatar: { presentation: 'feminin', coiffure: 'queue', peau: '#8B5A2B', tenue: 'crop_top', couleurTenue: '#E91E63', lunettes: 'soleil', sac: 'sac_main', bijoux: ['creoles'], geste: 'bisou' } },
        { id: 'didi', nom: 'Didi l’Éléphant', titre: 'Attaquant des Éléphants', cond: { etoiles: 35 }, paie: 2.5,
          avatar: { presentation: 'masculin', coiffure: 'cornrows', peau: '#4A2A14', tenue: 'maillot', couleurTenue: '#FF8200', bijoux: ['chaine'], geste: 'victoire' } },
        { id: 'chef', nom: 'Chef Kouamé', titre: 'Grand chef étoilé', cond: { truck: 4 }, paie: 2.6,
          avatar: { presentation: 'masculin', coiffure: 'courts', peau: '#5C3317', tenue: 'veste_cuisine', couleurTenue: '#FFFFFF', tete: 'toque', geste: 'pouce' } },
        { id: 'queen', nom: 'Queen Aya', titre: 'Star du coupé-décalé', cond: { etoiles: 80 }, paie: 3,
          avatar: { presentation: 'feminin', coiffure: 'twist_out', peau: '#7A4A24', tenue: 'robe', couleurTenue: '#FFD600', tete: 'diademe', bijoux: ['collier', 'creoles'], geste: 'danse' } },
        { id: 'patron', nom: 'Le Grand Patron', titre: 'Client mystère ultra VIP', cond: { etoiles: 200 }, paie: 4,
          avatar: { presentation: 'masculin', coiffure: 'waves', peau: '#4A2A14', tenue: 'costume', couleurTenue: '#111111', couAcc: 'noeud', lunettes: 'aviateur', bijoux: ['montre'], geste: 'hoche' } },
    ];
    const AMELIOS = {
        equip:   { nom: 'Équipement', e: '🔥', desc: 'Préparation 12 % plus rapide', max: 8, base: 300, fois: 1.7 },
        ambiance:{ nom: 'Ambiance',   e: '🎶', desc: 'Plus de clients, plus patients', max: 6, base: 400, fois: 1.8 },
        aide:    { nom: 'Assistant',  e: '🧑🏾‍🍳', desc: 'Prépare à ta place + gagne hors-ligne', max: 6, base: 900, fois: 2 },
    };
    // Événements surprise : un par service, à un moment au hasard
    const EVENEMENTS = [
        { id: 'rush',        e: '🎓', titre: 'Sortie des cours !',         desc: 'Les clients arrivent en masse',            duree: 12 },
        { id: 'delestage',   e: '⚡', titre: 'Délestage !',                desc: 'Plus de courant : on cuisine 2× moins vite', duree: 10 },
        { id: 'pluie',       e: '🌧️', titre: 'Grosse pluie',               desc: 'Moins de monde, mais tout le monde patiente', duree: 14 },
        { id: 'influenceur', e: '📸', titre: 'Un influenceur filme ton truck !', desc: 'Pourboires ×2',                     duree: 12 },
        { id: 'match',       e: '⚽', titre: 'But des Éléphants !',        desc: 'Tout le monde fête ça : gains ×1,5',      duree: 10 },
    ];
    const ASTUCES = [
        'Prépare en avance les plats les plus demandés : ils attendent dans la vitrine.',
        'Pendant un délestage, ne lance que les plats rapides comme le bissap.',
        'À la sortie des cours, garde le gril plein : les clients arrivent en masse.',
        'Le combo augmente les pourboires jusqu’à +100 %.',
        'Un client qui attend en rouge va partir : sers-le en premier !',
        'Monter une recette de niveau rapporte à chaque client, pour toujours.',
        'L’assistant cuisine pour toi et gagne de l’argent même appli fermée.',
    ];
    const NIV_MAX = 5;   // niveaux de recette : chaque niveau = +20 % de prix
    const PRENOMS = ['Ama', 'Kouassi', 'Fatou', 'Ibrahim', 'Aya', 'Serge', 'Mariam', 'Konan', 'Adjoua', 'Moussa', 'Grâce', 'Yannick', 'Bintou', 'Junior', 'Nadia', 'Drissa'];
    const COIFFURES = ['afro', 'box_braids', 'degrade_haut', 'locks', 'chignon', 'courts', 'bantu', 'cornrows', 'waves', 'queue', 'twist_out', 'ras'];
    const PEAUX = ['#4A2A14', '#5C3317', '#6B3E1F', '#7A4A24', '#8B5A2B', '#9C6B3F', '#B07A4A'];
    const COULEURS = ['#FF6B35', '#2962FF', '#00A86B', '#E91E63', '#FFD600', '#7C3AED', '#1A1A1A', '#FF3B5C', '#00BCD4'];

    // ---------- Sauvegarde ----------
    const DEFAUT = { argent: 0, etoiles: 0, truck: 0, recettes: ['garba', 'bissap'], equip: 0, ambiance: 0, aide: 0, quartier: 'uphb', record: 0, jours: 0, persos: [], niv: {}, cadeau: null, missionsFaites: 0, vu: Date.now() };
    let S = Object.assign({}, DEFAUT, lire());
    function lire() { try { return JSON.parse(localStorage.getItem('gramoTruck')) || {}; } catch (e) { return {}; } }
    function sauver() { S.vu = Date.now(); try { localStorage.setItem('gramoTruck', JSON.stringify(S)); } catch (e) {} }
    const F = function(n) { return Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' F'; };
    const hasard = function(l) { return l[Math.floor(Math.random() * l.length)]; };
    function coutAmelio(k) { const a = AMELIOS[k]; return Math.round(a.base * Math.pow(a.fois, S[k])); }
    function quartier() { return QUARTIERS.find(function(q) { return q.id === S.quartier; }) || QUARTIERS[0]; }
    function recette(id) { return RECETTES.find(function(r) { return r.id === id; }); }
    function nivRecette(id) { return (S.niv && S.niv[id]) || 0; }
    function prixRecette(id) { return recette(id).prix * (1 + 0.2 * nivRecette(id)); }
    function coutNiveau(id) { return Math.round(((recette(id).cout || 150) * 0.6 + 200) * Math.pow(1.8, nivRecette(id)) / 50) * 50; }
    function multGlobal() { return TRUCKS[S.truck].mult * quartier().mult; }
    // Petits sons (réutilise son() de la roue, qui respecte le bouton 🔊)
    function bip(f, d, type, vol) { if (typeof son === 'function') son(f, d, type || 'triangle', vol || 0.06); }
    function evt(id) { return P && P.evt && P.evt.actif && P.evt.def.id === id; }
    function vibrer(m) { try { if (navigator.vibrate) navigator.vibrate(m); } catch (e) {} }

    // ---------- Personnages à débloquer ----------
    function persoAtteint(p) {
        if (p.cond.jours) return S.jours >= p.cond.jours;
        if (p.cond.etoiles) return S.etoiles >= p.cond.etoiles;
        if (p.cond.truck) return S.truck >= p.cond.truck;
        return false;
    }
    function texteCondition(p) {
        if (p.cond.jours) return 'Joue ' + p.cond.jours + ' services (' + Math.min(S.jours, p.cond.jours) + '/' + p.cond.jours + ')';
        if (p.cond.etoiles) return 'Gagne ' + p.cond.etoiles + ' ⭐ (' + Math.min(S.etoiles, p.cond.etoiles) + '/' + p.cond.etoiles + ')';
        return 'Achète ' + TRUCKS[p.cond.truck].nom;
    }
    // Ajoute les personnages qui viennent d'être atteints et renvoie la liste des nouveaux
    function debloquerPersos() {
        const nouveaux = PERSOS.filter(function(p) { return !S.persos.includes(p.id) && persoAtteint(p); });
        nouveaux.forEach(function(p) { S.persos.push(p.id); });
        if (nouveaux.length) sauver();
        return nouveaux;
    }
    function avatarPerso(p, geste) {
        return dessinerAvatar(AV.migrer(p.avatar), { cadrage: 'entier', geste: geste || 'vie', sansFond: true });
    }

    // ---------- Dessin du truck (SVG) selon son niveau ----------
    function svgTruck(niv) {
        const l = [150, 170, 200, 230, 250, 260, 240, 260][niv];       // largeur de la caisse
        const x0 = (280 - l) / 2;
        const couleur = ['#c98b5a', '#ff9a3c', '#ff6b35', '#ff6b35', '#2d2d2d', '#00a86b', '#9c6b3f', '#d4af37'][niv];
        const roues = niv === 0 ? [[x0 + l / 2, 18]] : niv === 1 ? [[x0 + 30, 15], [x0 + l - 30, 15]] : [[x0 + 45, 18], [x0 + l - 45, 18]];
        let s = '<svg viewBox="0 0 280 200" class="tk-svg" aria-hidden="true">';
        s += '<ellipse cx="140" cy="192" rx="' + (l / 2 + 10) + '" ry="6" fill="rgba(0,0,0,.18)"/>';
        if (niv === 0) {   // charrette avec parasol
            s += '<rect x="' + x0 + '" y="110" width="' + l + '" height="60" rx="8" fill="' + couleur + '" stroke="#6b4423" stroke-width="3"/>' +
                 '<path d="M' + (x0 - 20) + ' 112 L' + (x0 + 6) + ' 112" stroke="#6b4423" stroke-width="6" stroke-linecap="round"/>' +
                 '<line x1="140" y1="110" x2="140" y2="40" stroke="#6b4423" stroke-width="4"/>' +
                 '<path d="M70 52 Q140 0 210 52 Z" fill="#ff6b35"/><path d="M93 52 Q140 10 117 52 M163 52 Q140 10 187 52" fill="#ffd600"/>';
        } else {
            const haut = niv >= 2 ? 50 : 80;
            if (niv === 5) {   // bus maquis : étage avec fenêtres et enseigne
                s += '<rect x="' + (x0 + 10) + '" y="6" width="' + (l - 20) + '" height="50" rx="12" fill="#00895a"/>';
                for (let i = 0; i < 5; i++) s += '<rect x="' + (x0 + 22 + i * 45) + '" y="14" width="34" height="20" rx="4" fill="#bfe9ff"/>';
                s += '<rect x="' + (x0 + 70) + '" y="38" width="' + (l - 140) + '" height="14" rx="5" fill="#ffd600"/>' +
                     '<text x="140" y="49" text-anchor="middle" font-size="11" font-weight="900" fill="#1a1a1a" font-family="Poppins, sans-serif">MAQUIS GRAMO</text>';
            }
            if (niv === 6) {   // pirogue roulante : proue et poupe en pointe, vagues peintes
                s += '<path d="M' + (x0 + 6) + ' 172 L' + (x0 - 22) + ' 112 L' + (x0 + 20) + ' 120 Z" fill="#7a4a24"/>' +
                     '<path d="M' + (x0 + l - 6) + ' 172 L' + (x0 + l + 22) + ' 112 L' + (x0 + l - 20) + ' 120 Z" fill="#7a4a24"/>' +
                     '<line x1="140" y1="' + haut + '" x2="140" y2="8" stroke="#6b4423" stroke-width="4"/>' +
                     '<path d="M142 10 L184 22 L142 34 Z" fill="#ff6b35"/>';
            }
            s += '<rect x="' + x0 + '" y="' + haut + '" width="' + l + '" height="' + (172 - haut) + '" rx="14" fill="' + couleur + '"/>';
            if (niv === 6) s += '<path d="M' + x0 + ' 160 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke="#43c6ff" stroke-width="5"/>';
            if (niv === 7) s += '<rect x="' + (x0 + 4) + '" y="' + (haut + 4) + '" width="' + (l - 8) + '" height="' + (164 - haut) + '" rx="11" fill="none" stroke="#fff7c2" stroke-width="3"/>';
            // comptoir ouvert
            s += '<rect x="' + (x0 + 18) + '" y="' + (haut + 22) + '" width="' + (l - 36) + '" height="52" rx="6" fill="#3a2a1e"/>' +
                 '<rect x="' + (x0 + 12) + '" y="' + (haut + 72) + '" width="' + (l - 24) + '" height="8" rx="3" fill="#e8e1d6"/>';
            // auvent rayé
            const n = Math.round((l - 20) / 20);
            for (let i = 0; i < n; i++) s += '<path d="M' + (x0 + 10 + i * 20) + ' ' + (haut + 6) + ' h20 v14 q-10 8 -20 0 z" fill="' + (i % 2 ? '#fff' : ({ 4: '#ff3b5c', 5: '#ff6b35', 6: '#2962ff', 7: '#b71c1c' }[niv] || '#00a86b')) + '"/>';
            if (niv >= 2) s += '<rect x="' + (x0 + l - 34) + '" y="' + (haut + 84) + '" width="22" height="34" rx="4" fill="rgba(255,255,255,.25)"/>';   // porte
            if (niv === 7) {   // palace doré : couronne et étincelles
                s += '<path d="M112 46 L118 18 L130 34 L140 10 L150 34 L162 18 L168 46 Z" fill="#ffd600" stroke="#b8860b" stroke-width="2"/>' +
                     '<text x="' + (x0 + 8) + '" y="' + (haut + 18) + '" font-size="16" class="tk-brille">✦</text>' +
                     '<text x="' + (x0 + l - 22) + '" y="' + (haut + 30) + '" font-size="12" class="tk-brille b2">✦</text>';
            }
            if (niv >= 3 && niv !== 5 && niv !== 7) s += '<rect x="' + (x0 + 40) + '" y="' + (haut - 26) + '" width="' + (l - 80) + '" height="24" rx="8" fill="#ffd600"/><text x="140" y="' + (haut - 9) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#2d2d2d" font-family="Poppins, sans-serif">GRAMO</text>';
            if (niv === 4) {   // néons + enceinte
                s += '<rect x="' + (x0 + 4) + '" y="' + (haut + 2) + '" width="' + (l - 8) + '" height="' + (166 - haut) + '" rx="12" fill="none" stroke="#ff4ecd" stroke-width="3" class="tk-neon"/>' +
                     '<rect x="' + (x0 - 18) + '" y="128" width="20" height="34" rx="4" fill="#1a1a1a"/><circle cx="' + (x0 - 8) + '" cy="138" r="5" fill="#555"/><circle cx="' + (x0 - 8) + '" cy="153" r="6" fill="#555" class="tk-hp"/>';
            }
            // assiettes sur le comptoir
            s += '<text x="' + (x0 + 30) + '" y="' + (haut + 66) + '" font-size="20">🍲</text><text x="' + (x0 + l - 56) + '" y="' + (haut + 66) + '" font-size="20">🍢</text>';
        }
        roues.forEach(function(r) { s += '<circle cx="' + r[0] + '" cy="' + (190 - r[1]) + '" r="' + r[1] + '" fill="#2d2d2d"/><circle cx="' + r[0] + '" cy="' + (190 - r[1]) + '" r="' + (r[1] / 2.4) + '" fill="#bbb"/>'; });
        return s + '</svg>';
    }

    // ---------- Partie en cours ----------
    let P = null;   // { t, fin, clients:[], prepa:[], vitrine:{}, gains, servis, perdus, combo, prochain, boucle }
    function nouveauClient() {
        const nb = Math.random() < 0.45 ? 1 : Math.random() < 0.75 ? 2 : 3;
        const commande = [];
        for (let i = 0; i < nb; i++) commande.push(hasard(S.recettes));
        let patience = (22 + S.ambiance * 3 - Math.min(8, S.jours * 0.3)) * (nb === 3 ? 1.3 : 1);
        let avatar = AV.migrer({ coiffure: hasard(COIFFURES), peau: hasard(PEAUX), couleurTenue: hasard(COULEURS), couleurBas: hasard(COULEURS), geste: 'coucou' });
        let nom = hasard(PRENOMS);
        // De temps en temps, un personnage débloqué (pas déjà dans la file) vient commander
        const vips = PERSOS.filter(function(p) {
            return S.persos.includes(p.id) && !P.clients.some(function(c) { return c.vip && c.vip.id === p.id; });
        });
        let vip = null;
        if (vips.length && Math.random() < 0.15) {
            vip = hasard(vips);
            avatar = AV.migrer(Object.assign({}, vip.avatar, { geste: 'coucou' }));
            nom = vip.nom;
            patience *= 1.25;
        }
        // Clients spéciaux : le pressé (peu de patience, paie bien) et le critique gastronomique (rare)
        let type = null;
        if (!vip && S.jours >= 3 && !P.critiqueVenu && Math.random() < 0.07) {
            type = 'critique'; nom = 'Le critique'; P.critiqueVenu = true;
            while (commande.length < 3) commande.push(hasard(S.recettes));
            avatar = AV.migrer(Object.assign({}, avatar, { lunettes: 'rondes', tenue: 'costume', couleurTenue: '#1A1A1A', couAcc: 'noeud' }));
        } else if (!vip && Math.random() < 0.13) {
            type = 'presse'; patience *= 0.55;
        }
        return { id: Math.random().toString(36).slice(2), nom: nom, vip: vip, type: type, commande: commande, recu: commande.map(function() { return false; }),
                 patience: patience, reste: patience, avatar: avatar, el: null };
    }

    // ---------- Missions du service (3 au hasard) ----------
    function choisirMissions() {
        const m = multGlobal();
        const r = hasard(S.recettes);
        const liste = [
            { cle: 'servis', cible: 8 + Math.min(8, S.truck * 2) + Math.floor(Math.random() * 3), texte: function(n) { return 'Sers ' + n + ' clients'; } },
            { cle: 'combo',  cible: 4 + Math.min(6, S.truck + Math.floor(S.jours / 8)), texte: function(n) { return 'Combo ×' + n; } },
            { cle: 'gains',  cible: Math.round((700 + Math.min(1500, S.jours * 25)) * m / 50) * 50, texte: function(n) { return 'Gagne ' + F(n); } },
            { cle: 'zero',   cible: 1, texte: function() { return 'Aucun client fâché'; } },
            { cle: 'plat:' + r, cible: 3 + Math.floor(Math.random() * 3), texte: function(n) { return 'Sers ' + n + ' ' + recette(r).nom.toLowerCase(); } },
            { cle: 'presse', cible: 1, texte: function() { return 'Sers un client pressé ⚡'; } },
        ];
        if (S.persos.length) liste.push({ cle: 'vip', cible: 1, texte: function() { return 'Sers un client 👑'; } });
        liste.sort(function() { return Math.random() - 0.5; });
        return liste.slice(0, 3).map(function(x) {
            return { cle: x.cle, cible: x.cible, texte: x.texte(x.cible), recompense: Math.round(150 * m / 10) * 10, fait: false };
        });
    }
    function valeurMission(mi) {
        if (mi.cle === 'servis') return P.servis;
        if (mi.cle === 'combo') return P.comboMax;
        if (mi.cle === 'gains') return P.gains;
        if (mi.cle === 'vip') return P.vips;
        if (mi.cle === 'presse') return P.presses;
        if (mi.cle === 'zero') return P.fini && P.perdus === 0 && P.servis >= 5 ? 1 : 0;
        if (mi.cle.indexOf('plat:') === 0) return P.plats[mi.cle.slice(5)] || 0;
        return 0;
    }
    function majMissions() {
        const z = ecran.querySelector('.tk-missions');
        P.missions.forEach(function(mi) {
            if (!mi.fait && valeurMission(mi) >= mi.cible) {
                mi.fait = true;
                if (z) { showToast('🎯 Mission réussie : ' + mi.texte + ' (+' + F(mi.recompense) + ')'); bip(988, 0.15); setTimeout(function() { bip(1319, 0.2); }, 120); }
            }
        });
        if (!z) return;
        z.innerHTML = P.missions.map(function(mi) {
            const rate = mi.cle === 'zero' && P.perdus > 0;
            const v = mi.cle === 'zero' ? '' : ' <b>' + Math.min(valeurMission(mi), mi.cible).toLocaleString('fr-FR').replace(/ | /g, ' ') + '/' + mi.cible.toLocaleString('fr-FR').replace(/ | /g, ' ') + '</b>';
            return '<span class="' + (mi.fait ? 'ok' : rate ? 'rate' : '') + '">' + (mi.fait ? '✅' : rate ? '❌' : '🎯') + ' ' + mi.texte.replace(/ \d[\d  ]* F$/, '') + (mi.cle === 'gains' ? '' : v) + (mi.cle === 'gains' ? ' <b>' + F(Math.min(P.gains, mi.cible)) + '/' + F(mi.cible) + '</b>' : '') + '</span>';
        }).join('');
    }

    // ---------- Événement surprise ----------
    function lancerEvenement() {
        P.evt.actif = true;
        P.evt.fin = P.t + P.evt.def.duree;
        const sc = ecran.querySelector('.tk-scene');
        sc.classList.add('evt-' + P.evt.def.id);
        const b = document.createElement('div');
        b.className = 'tk-evt';
        b.innerHTML = '<span>' + P.evt.def.e + '</span><p><b>' + P.evt.def.titre + '</b>' + P.evt.def.desc + '</p><i></i>';
        sc.appendChild(b);
        P.evt.el = b;
        [523, 659, 784].forEach(function(f, i) { setTimeout(function() { bip(f, 0.15, 'square', 0.05); }, i * 90); });
        vibrer([20, 40, 20]);
        if (P.evt.def.id === 'rush') P.prochain = 0;
    }
    function finirEvenement() {
        P.evt.actif = false; P.evt.fini = true;
        ecran.querySelector('.tk-scene').classList.remove('evt-' + P.evt.def.id);
        if (P.evt.el) { P.evt.el.classList.add('part'); const el = P.evt.el; setTimeout(function() { el.remove(); }, 400); }
    }

    function demarrerService() {
        P = { t: 0, clients: [], prepa: [], vitrine: {}, gains: 0, pourboires: 0, servis: 0, perdus: 0, combo: 0, comboMax: 0, prochain: 0.5, dernier: performance.now(), aideT: 0,
              vips: 0, presses: 0, plats: {}, critique: null, critiqueVenu: false, fini: false,
              evt: { def: hasard(EVENEMENTS), debut: 18 + Math.random() * 35, actif: false, fini: false } };
        P.missions = choisirMissions();
        rendreJeu();
        majMissions();
        P.boucle = requestAnimationFrame(tic);
    }

    function tic(maintenant) {
        if (!P) return;
        const dt = Math.min(0.1, (maintenant - P.dernier) / 1000);
        P.dernier = maintenant;
        if (ecran.hidden) { P.boucle = requestAnimationFrame(tic); return; }   // pause si on quitte l'écran
        P.t += dt;
        // Événement surprise
        if (!P.evt.actif && !P.evt.fini && P.t >= P.evt.debut && P.t < DUREE - 6) lancerEvenement();
        if (P.evt.actif) {
            P.evt.el.style.setProperty('--reste', Math.max(0, (P.evt.fin - P.t) / P.evt.def.duree));
            if (P.t >= P.evt.fin) finirEvenement();
        }
        // Arrivée des clients
        P.prochain -= dt;
        const capacite = TRUCKS[S.truck].file + (evt('rush') ? 1 : 0);
        if (P.prochain <= 0 && P.t < DUREE - 4) {
            if (P.clients.length < capacite) ajouterClient(nouveauClient());
            const rythme = evt('rush') ? 0.35 : evt('pluie') ? 1.8 : 1;
            P.prochain = Math.max(evt('rush') ? 0.7 : 1.6, (6.5 - S.ambiance * 0.55 - S.truck * 0.4) * (0.7 + Math.random() * 0.6) * rythme);
        }
        // Patience (la pluie rend tout le monde patient)
        const usure = evt('pluie') ? 0.45 : 1;
        P.clients.slice().forEach(function(c) {
            c.reste -= dt * usure;
            const r = Math.max(0, c.reste / c.patience);
            c.el.style.setProperty('--patience', r);
            c.el.classList.toggle('presse', r < 0.35);
            if (c.reste <= 0) partir(c, false);
        });
        // Préparations
        const vitesse = evt('delestage') ? 0.5 : 1;   // délestage : tout cuit 2× moins vite
        P.prepa.slice().forEach(function(p) {
            p.reste -= dt * vitesse;
            p.el.style.setProperty('--avance', 1 - Math.max(0, p.reste) / p.duree);
            if (p.reste <= 0) platPret(p);
        });
        // Assistant : prépare automatiquement un plat attendu
        if (S.aide > 0) {
            P.aideT += dt;
            const periode = Math.max(1.2, 5.5 - S.aide * 0.7);
            if (P.aideT >= periode) { P.aideT = 0; const besoin = premierBesoin(); if (besoin) preparer(besoin, true); }
        }
        // Ciel qui passe du matin au coucher du soleil
        ecran.style.setProperty('--jour', Math.min(1, P.t / DUREE));
        const restant = Math.max(0, Math.ceil(DUREE - P.t));
        const chrono = ecran.querySelector('.tk-chrono b');
        if (chrono && chrono.textContent !== String(restant)) {
            chrono.textContent = restant;
            ecran.querySelector('.tk-chrono').classList.toggle('urgent', restant <= 10);
        }
        if (P.t >= DUREE && P.clients.length === 0 || P.t >= DUREE + 8) return finService();
        P.boucle = requestAnimationFrame(tic);
    }

    // Plat attendu par le premier client, qui n'est ni en vitrine ni déjà en préparation
    function premierBesoin() {
        const enCours = {};
        P.prepa.forEach(function(p) { enCours[p.id] = (enCours[p.id] || 0) + 1; });
        Object.keys(P.vitrine).forEach(function(k) { enCours[k] = (enCours[k] || 0) + P.vitrine[k]; });
        for (let i = 0; i < P.clients.length; i++) {
            const c = P.clients[i];
            for (let j = 0; j < c.commande.length; j++) {
                if (c.recu[j]) continue;
                const id = c.commande[j];
                if (enCours[id]) { enCours[id]--; continue; }
                return id;
            }
        }
        return null;
    }

    function ajouterClient(c) {
        P.clients.push(c);
        const el = document.createElement('div');
        el.className = 'tk-client arrive' + (c.vip ? ' vip' : '') + (c.type ? ' type-' + c.type : '');
        const badge = c.vip ? '👑 ' : c.type === 'presse' ? '⚡ ' : c.type === 'critique' ? '🧐 ' : '';
        el.innerHTML = '<div class="tk-bulle">' + c.commande.map(function(id, i) { return '<span data-i="' + i + '">' + recette(id).e + '</span>'; }).join('') + '<i class="tk-jauge"></i></div>' +
            dessinerAvatar(c.avatar, { cadrage: 'entier', geste: 'vie', sansFond: true }) + '<small>' + badge + c.nom + '</small>';
        if (c.type === 'critique') { showToast('🧐 Un critique gastronomique arrive ! Sers-le vite pour une étoile bonus.'); bip(392, 0.3, 'sine', 0.07); }
        c.el = el;
        ecran.querySelector('.tk-file').appendChild(el);
        servirVitrine();
    }

    function preparer(id, parAide) {
        if (!P || P.t >= DUREE + 8) return;
        const enCours = P.prepa.filter(function(p) { return !p.aide; }).length;
        if (!parAide && enCours >= 2 + Math.floor(S.equip / 3)) { secouer(ecran.querySelector('.tk-poste')); return; }   // le gril est plein
        const r = recette(id);
        const duree = r.prep * Math.pow(0.88, S.equip) * (parAide ? 1.2 : 1);
        const el = document.createElement('div');
        el.className = 'tk-cuisson' + (parAide ? ' aide' : '');
        el.innerHTML = '<span>' + r.e + '</span>' + (parAide ? '<small>🧑🏾‍🍳</small>' : '');
        ecran.querySelector('.tk-poste').appendChild(el);
        P.prepa.push({ id: id, reste: duree, duree: duree, el: el, aide: !!parAide });
        if (!parAide) vibrer(8);
    }

    function platPret(p) {
        P.prepa.splice(P.prepa.indexOf(p), 1);
        p.el.classList.add('pret');
        setTimeout(function() { p.el.remove(); }, 350);
        P.vitrine[p.id] = (P.vitrine[p.id] || 0) + 1;
        servirVitrine(p.el);
        majVitrine();
    }

    // Donne les plats de la vitrine aux clients qui les attendent (le premier de la file d'abord)
    function servirVitrine(depuis) {
        P.clients.slice().forEach(function(c) {
            c.commande.forEach(function(id, i) {
                if (c.recu[i] || !P.vitrine[id]) return;
                P.vitrine[id]--;
                c.recu[i] = true;
                const s = c.el.querySelector('[data-i="' + i + '"]');
                if (s) s.classList.add('ok');
                if (depuis) voler(recette(id).e, depuis, s || c.el);
            });
            if (c.recu.every(Boolean)) partir(c, true);
        });
        majVitrine();
    }

    function partir(c, content) {
        const i = P.clients.indexOf(c);
        if (i === -1) return;
        P.clients.splice(i, 1);
        if (content) {
            const base = c.commande.reduce(function(t, id) { return t + prixRecette(id); }, 0);
            const ratio = Math.max(0, c.reste / c.patience);
            P.combo++;
            P.comboMax = Math.max(P.comboMax, P.combo);
            const special = c.vip ? c.vip.paie : c.type === 'presse' ? 1.5 : c.type === 'critique' ? 2 : 1;   // VIP, pressé et critique paient plus
            const mult = multGlobal() * special * (evt('match') ? 1.5 : 1);
            const pourboire = Math.round(base * mult * ratio * 0.5 * (1 + Math.min(P.combo, 10) * 0.1) * (evt('influenceur') ? 2 : 1));
            const gain = Math.round(base * mult) + pourboire;
            P.gains += gain; P.pourboires += pourboire; P.servis++;
            if (c.vip) P.vips++;
            if (c.type === 'presse') P.presses++;
            c.commande.forEach(function(id) { P.plats[id] = (P.plats[id] || 0) + 1; });
            if (c.type === 'critique') P.critique = ratio >= 0.4 ? 'conquis' : 'mitige';
            c.el.classList.add('content');
            texteFlottant(c.el, (c.type === 'critique' ? (ratio >= 0.4 ? '⭐ Conquis ! ' : '😐 Bof… ') : c.vip ? '👑 ' : '') + '+' + F(gain) + (P.combo >= 3 ? '  🔥×' + P.combo : ''), c.vip || c.type || pourboire > base * 0.3 ? 'gros' : '');
            bip(660 + Math.min(P.combo, 10) * 40, 0.09);
            vibrer(15);
        } else {
            P.combo = 0; P.perdus++;
            if (c.type === 'critique') P.critique = 'fache';
            c.el.classList.add('fache');
            texteFlottant(c.el, c.type === 'critique' ? '🧐 Mauvaise critique…' : '😤 Trop long !', 'perdu');
            bip(170, 0.25, 'sawtooth', 0.04);
            vibrer([30, 30, 30]);
        }
        majScore();
        majMissions();
        setTimeout(function() { c.el.remove(); }, 900);
    }

    // ---------- Petits effets ----------
    function voler(emoji, de, vers) {
        const a = de.getBoundingClientRect(), b = vers.getBoundingClientRect();
        const s = document.createElement('span');
        s.className = 'tk-vol';
        s.textContent = emoji;
        s.style.left = (a.left + a.width / 2) + 'px';
        s.style.top = (a.top + a.height / 2) + 'px';
        s.style.setProperty('--dx', (b.left + b.width / 2 - a.left - a.width / 2) + 'px');
        s.style.setProperty('--dy', (b.top + b.height / 2 - a.top - a.height / 2) + 'px');
        document.body.appendChild(s);
        setTimeout(function() { s.remove(); }, 600);
    }
    function texteFlottant(el, texte, classe) {
        const s = document.createElement('span');
        s.className = 'tk-flotte ' + (classe || '');
        s.textContent = texte;
        el.appendChild(s);
    }
    function secouer(el) { if (!el) return; el.classList.remove('secoue'); void el.offsetWidth; el.classList.add('secoue'); }
    function confettis() {
        const z = document.createElement('div');
        z.className = 'tk-confettis';
        for (let i = 0; i < 40; i++) {
            const c = document.createElement('i');
            c.style.left = Math.random() * 100 + '%';
            c.style.background = hasard(COULEURS);
            c.style.animationDelay = Math.random() * 0.5 + 's';
            c.style.setProperty('--x', (Math.random() - 0.5) * 200 + 'px');
            z.appendChild(c);
        }
        ecran.appendChild(z);
        setTimeout(function() { z.remove(); }, 3200);
    }
    function majScore() {
        const g = ecran.querySelector('.tk-gains');
        if (!g) return;
        g.textContent = F(P.gains);
        g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop');
        const c = ecran.querySelector('.tk-combo');
        c.textContent = P.combo >= 2 ? '🔥 Combo ×' + P.combo : '';
        c.classList.toggle('chaud', P.combo >= 5);
    }
    function majVitrine() {
        const v = ecran.querySelector('.tk-vitrine');
        if (!v) return;
        const items = Object.keys(P.vitrine).filter(function(k) { return P.vitrine[k] > 0; });
        v.innerHTML = items.length ? '<small>Vitrine</small>' + items.map(function(k) { return '<span>' + recette(k).e + (P.vitrine[k] > 1 ? '<b>' + P.vitrine[k] + '</b>' : '') + '</span>'; }).join('') : '';
    }

    function finService() {
        cancelAnimationFrame(P.boucle);
        const total = P.servis + P.perdus;
        const taux = total ? P.servis / total : 0;
        const etoiles = P.servis === 0 ? 0 : taux >= 0.95 && P.servis >= 8 ? 3 : taux >= 0.8 ? 2 : 1;
        // Missions : on vérifie une dernière fois (« aucun client fâché » se juge à la fin)
        P.fini = true;
        P.missions.forEach(function(mi) { if (!mi.fait && valeurMission(mi) >= mi.cible) mi.fait = true; });
        const faites = P.missions.filter(function(mi) { return mi.fait; });
        const primes = faites.reduce(function(t, mi) { return t + mi.recompense; }, 0);
        const bonusEtoiles = (faites.length === P.missions.length ? 1 : 0) + (P.critique === 'conquis' ? 1 : 0);
        const r = { gains: P.gains, pourboires: P.pourboires, servis: P.servis, perdus: P.perdus, comboMax: P.comboMax, etoiles: etoiles,
                    missions: P.missions, primes: primes, bonusEtoiles: bonusEtoiles, critique: P.critique, evt: P.evt.def };
        S.argent += P.gains + primes;
        S.etoiles += etoiles + bonusEtoiles;
        S.missionsFaites = (S.missionsFaites || 0) + faites.length;
        S.jours++;
        const record = P.gains > S.record;
        if (record) S.record = P.gains;
        sauver();
        P = null;
        r.nouveaux = debloquerPersos();
        rendreBilan(r, record);
    }

    // ═════════════ ÉCRANS ═════════════
    function entete(versTruck) {
        return '<div class="tk-haut">' + (versTruck ? '<button type="button" class="tk-quitter" data-action="accueil" aria-label="Retour à mon truck">‹</button>' : '<a class="tk-quitter" href="#/jeux" aria-label="Retour aux jeux">‹</a>') +
            '<span class="tk-titre"><b>Mon Food Truck</b><small>' + quartier().deco + ' ' + quartier().nom + '</small></span>' +
            '<span class="tk-porte"><b class="tk-argent">' + F(S.argent) + '</b><small>⭐ ' + S.etoiles + '</small></span></div>';
    }
    // ---------- Paysages des quartiers (SVG, repère 400 × 140, le sol est en bas) ----------
    // Les fenêtres et lampadaires (classes tk-fen / tk-lampe) s'allument quand le soir tombe (--jour, voir pages.css).
    function fenetres(x, y, w, h, cols, rangs) {
        let s = '';
        const pw = w / cols, ph = h / rangs;
        for (let c = 0; c < cols; c++) for (let r = 0; r < rangs; r++) {
            s += '<rect class="tk-fen" x="' + (x + c * pw + pw * 0.25).toFixed(1) + '" y="' + (y + r * ph + ph * 0.25).toFixed(1) + '" width="' + (pw * 0.5).toFixed(1) + '" height="' + (ph * 0.45).toFixed(1) + '" rx="1"/>';
        }
        return s;
    }
    function immeuble(x, w, h, couleur, cols, rangs) {
        return '<rect x="' + x + '" y="' + (140 - h) + '" width="' + w + '" height="' + h + '" fill="' + couleur + '"/>' + fenetres(x, 140 - h + 4, w, h - 8, cols, rangs);
    }
    function palmier(x, h, sens) {
        const s = sens || 1, top = 140 - h;
        let p = '<path d="M' + x + ' 140 Q' + (x + 8 * s) + ' ' + (140 - h / 2) + ' ' + (x + 4 * s) + ' ' + top + '" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/>';
        [[-30, 8], [-16, -6], [0, -12], [16, -6], [30, 8]].forEach(function(f) {
            p += '<path d="M' + (x + 4 * s) + ' ' + top + ' Q' + (x + 4 * s + f[0] * 0.6) + ' ' + (top + f[1] - 10) + ' ' + (x + 4 * s + f[0]) + ' ' + (top + f[1] + 6) + '" stroke="#2e8b57" stroke-width="6" fill="none" stroke-linecap="round"/>';
        });
        return p;
    }
    function arbre(x, r) {
        return '<rect x="' + (x - 3) + '" y="' + (140 - r * 1.6) + '" width="6" height="' + (r * 1.6) + '" fill="#7a5230"/>' +
            '<circle cx="' + x + '" cy="' + (140 - r * 1.9) + '" r="' + r + '" fill="#3f9b52"/><circle cx="' + (x - r * 0.6) + '" cy="' + (140 - r * 1.5) + '" r="' + (r * 0.7) + '" fill="#4caf63"/>';
    }
    function lampadaire(x) {
        return '<rect x="' + (x - 1.5) + '" y="96" width="3" height="44" fill="#3a3a3a"/><path d="M' + x + ' 97 q8 -4 12 2" stroke="#3a3a3a" stroke-width="3" fill="none"/>' +
            '<circle class="tk-lampe" cx="' + (x + 12) + '" cy="101" r="7"/><circle cx="' + (x + 12) + '" cy="100" r="2.5" fill="#fff4c2"/>';
    }
    function villa(x, w, couleur) {
        return '<rect x="' + x + '" y="98" width="' + w + '" height="42" fill="' + couleur + '"/>' +
            '<path d="M' + (x - 6) + ' 100 L' + (x + w / 2) + ' 76 L' + (x + w + 6) + ' 100 Z" fill="#c4553b"/>' +
            fenetres(x + 4, 104, w - 8, 16, 3, 1) + '<rect x="' + (x + w / 2 - 6) + '" y="122" width="12" height="18" fill="#7a4a24"/>';
    }
    function maisonColoniale(x, w, couleur) {
        return '<rect x="' + x + '" y="80" width="' + w + '" height="60" fill="' + couleur + '"/>' +
            '<path d="M' + (x - 4) + ' 82 L' + (x + 8) + ' 70 L' + (x + w - 8) + ' 70 L' + (x + w + 4) + ' 82 Z" fill="#8b3a2b"/>' +
            fenetres(x + 2, 84, w - 4, 52, 3, 2) +
            '<path d="M' + x + ' 110 H' + (x + w) + '" stroke="#5a3b26" stroke-width="2.5"/>' +
            '<path d="M' + x + ' 104 H' + (x + w) + ' M' + (x + 6) + ' 104 V110 M' + (x + w / 2) + ' 104 V110 M' + (x + w - 6) + ' 104 V110" stroke="#5a3b26" stroke-width="1.5"/>';
    }
    const PAYSAGES = {
        uphb: function() {
            let s = '<path d="M0 96 Q60 72 130 88 T260 80 T400 92 V140 H0Z" fill="#7fb38a" opacity=".55"/>';
            s += '<rect x="60" y="80" width="170" height="60" fill="#efe3cf"/><path d="M52 82 L145 54 L238 82 Z" fill="#e2d2b5"/>';
            for (let i = 0; i < 8; i++) s += '<rect x="' + (72 + i * 20) + '" y="86" width="8" height="54" fill="#ffffff"/>';
            s += '<text x="145" y="77" text-anchor="middle" font-size="8" font-weight="700" fill="#8a7650" font-family="Poppins, sans-serif">UNIVERSITÉ</text>' +
                 '<line x1="145" y1="54" x2="145" y2="30" stroke="#555" stroke-width="2"/><rect x="146" y="30" width="6" height="12" fill="#ff8200"/><rect x="152" y="30" width="6" height="12" fill="#ffffff"/><rect x="158" y="30" width="6" height="12" fill="#009a44"/>';
            s += arbre(22, 14) + arbre(262, 16) + arbre(300, 12) + immeuble(320, 70, 44, '#d8c3a0', 3, 2) + lampadaire(244) + lampadaire(372);
            return s;
        },
        yopougon: function() {
            const maisons = [['#f4b183', 48], ['#9fd3c7', 36], ['#f7d774', 44], ['#e8a0bf', 32], ['#b5d99c', 46], ['#a0c4ff', 38], ['#f4b183', 42]];
            let s = '';
            maisons.forEach(function(m, i) { s += immeuble(i * 58, 52, m[1] + 20, m[0], 2, 1); });
            s += '<path d="M0 60 Q200 82 400 60" stroke="#555" stroke-width="1" fill="none"/>';
            const fanions = ['#ff6b35', '#ffd600', '#00a86b', '#e91e63', '#2962ff'];
            for (let i = 0; i < 16; i++) {
                const x = 12 + i * 25, y = 60 + 22 * Math.sin(Math.PI * x / 400);
                s += '<path d="M' + (x - 5) + ' ' + y.toFixed(1) + ' L' + (x + 5) + ' ' + y.toFixed(1) + ' L' + x + ' ' + (y + 10).toFixed(1) + ' Z" fill="' + fanions[i % 5] + '"/>';
            }
            const parasols = ['#ff6b35', '#00a86b', '#e91e63', '#ffd600'];
            [20, 115, 210, 305].forEach(function(x, i) {
                s += '<rect x="' + (x + 38) + '" y="96" width="3" height="20" fill="#6b4423"/>' +
                     '<path d="M' + x + ' 100 Q' + (x + 40) + ' 76 ' + (x + 80) + ' 100 Z" fill="' + parasols[i] + '"/>' +
                     '<rect x="' + x + '" y="114" width="80" height="6" fill="#8b5a2b"/><rect x="' + (x + 6) + '" y="120" width="4" height="20" fill="#6b4423"/><rect x="' + (x + 70) + '" y="120" width="4" height="20" fill="#6b4423"/>';
                for (let k = 0; k < 6; k++) s += '<circle cx="' + (x + 10 + k * 12) + '" cy="110" r="4.5" fill="' + ['#ff9f1c', '#e63946', '#ffd166', '#6ab04c'][(k + i) % 4] + '"/>';
            });
            return s;
        },
        plateau: function() {
            let s = '';
            [[0, 60, 70], [55, 40, 90], [150, 50, 60], [215, 45, 100], [300, 60, 75], [365, 40, 85]].forEach(function(b) {
                s += '<rect x="' + b[0] + '" y="' + (140 - b[2]) + '" width="' + b[1] + '" height="' + b[2] + '" fill="#9db3d1" opacity=".7"/>';
            });
            s += immeuble(18, 42, 94, '#3e5a80', 3, 9) + immeuble(70, 50, 70, '#56739a', 4, 6);
            s += '<path d="M128 140 L175 56 L222 140 Z" fill="#c9a96b"/>';
            for (let y = 70; y < 140; y += 10) { const d = (y - 56) * 47 / 84; s += '<line x1="' + (175 - d) + '" y1="' + y + '" x2="' + (175 + d) + '" y2="' + y + '" stroke="#a88a52" stroke-width="1.5"/>'; }
            s += immeuble(236, 38, 110, '#2f4a6e', 3, 11) + '<line x1="255" y1="30" x2="255" y2="14" stroke="#2f4a6e" stroke-width="2"/><circle cx="255" cy="13" r="2" fill="#ff3b5c"/>';
            s += immeuble(286, 54, 80, '#4d6b91', 4, 7) + immeuble(350, 46, 98, '#37557b', 3, 9);
            return s;
        },
        assinie: function() {
            let s = '<rect x="0" y="86" width="400" height="54" fill="#1aa3d9"/><rect x="0" y="86" width="400" height="3" fill="#7fd6f5"/>';
            s += '<g class="tk-vagues"><path d="M-40 104 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#ffffff" stroke-width="2" fill="none" opacity=".6"/>' +
                 '<path d="M-40 122 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#ffffff" stroke-width="2" fill="none" opacity=".45"/></g>';
            s += '<g class="tk-pirogue"><path d="M210 98 Q245 110 280 98 Z" fill="#7a4a24"/><line x1="245" y1="99" x2="245" y2="78" stroke="#6b4423" stroke-width="2"/><path d="M246 79 L264 92 L246 92 Z" fill="#ffffff"/></g>';
            s += '<path d="M300 140 L300 100" stroke="#6b4423" stroke-width="3"/><path d="M274 104 Q300 82 326 104 Z" fill="#ff6b35"/><path d="M287 104 Q300 86 300 104 M313 104 Q300 86 300 104" fill="#ffd600"/>';
            s += palmier(40, 84) + palmier(92, 62, -1) + palmier(360, 90, -1);
            return s;
        },
        cocody: function() {
            let s = '<path d="M0 92 Q100 70 200 86 T400 80 V140 H0Z" fill="#6aa86f" opacity=".5"/><rect x="0" y="96" width="400" height="20" fill="#5fb8d8" opacity=".85"/>';
            s += villa(20, 72, '#fff4e0') + arbre(112, 12) + villa(130, 62, '#f7e1c8') + palmier(214, 74) + villa(232, 80, '#fdf0d5') + arbre(330, 14) + villa(346, 50, '#ffe8d6');
            s += '<rect x="0" y="130" width="400" height="10" rx="5" fill="#4f9a5a"/>' + lampadaire(120) + lampadaire(322);
            return s;
        },
        bassam: function() {
            let s = '<rect x="0" y="88" width="400" height="20" fill="#2bb3e6"/>';
            s += maisonColoniale(14, 70, '#f6d36b') + maisonColoniale(96, 64, '#f4a6a0') + palmier(176, 70) + maisonColoniale(196, 72, '#9ad1d4') + maisonColoniale(280, 60, '#fff0d9');
            s += '<path d="M356 140 L362 50 L378 50 L384 140 Z" fill="#ffffff"/><path d="M359 100 L381 100 L382 116 L358 116 Z M361 66 L379 66 L380 82 L360 82 Z" fill="#e53935"/>' +
                 '<rect x="358" y="40" width="24" height="10" fill="#3a3a3a"/><circle class="tk-lampe phare" cx="370" cy="45" r="9"/>';
            return s;
        },
    };
    function svgPaysage(id, classe) {
        return '<svg class="' + (classe || 'tk-paysage') + '" viewBox="0 0 400 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + (PAYSAGES[id] || PAYSAGES.uphb)() + '</svg>';
    }
    // Véhicules qui passent sur la route : woro-woro (taxi orange) et gbaka (minibus)
    const WORO = '<svg viewBox="0 0 64 30" class="tk-vehicule woro" aria-hidden="true"><path d="M4 20 V14 Q6 10 14 10 L20 4 H42 L50 10 Q60 11 60 16 V20 Z" fill="#ff8a00"/><path d="M22 6 H32 V11 H17 Z M35 6 H41 L47 11 H35 Z" fill="#cfefff"/><rect x="4" y="15" width="56" height="2" fill="#1a1a1a" opacity=".25"/><circle cx="16" cy="22" r="5" fill="#222"/><circle cx="48" cy="22" r="5" fill="#222"/><circle cx="16" cy="22" r="2" fill="#bbb"/><circle cx="48" cy="22" r="2" fill="#bbb"/></svg>';
    const GBAKA = '<svg viewBox="0 0 80 34" class="tk-vehicule gbaka" aria-hidden="true"><rect x="3" y="4" width="72" height="22" rx="5" fill="#00a86b"/><rect x="3" y="16" width="72" height="4" fill="#ffd600"/>' +
        '<rect x="10" y="7" width="12" height="8" rx="2" fill="#cfefff"/><rect x="26" y="7" width="12" height="8" rx="2" fill="#cfefff"/><rect x="42" y="7" width="12" height="8" rx="2" fill="#cfefff"/><rect x="58" y="7" width="13" height="8" rx="2" fill="#cfefff"/>' +
        '<circle cx="18" cy="27" r="5" fill="#222"/><circle cx="62" cy="27" r="5" fill="#222"/></svg>';

    function decor() {
        const q = quartier();
        return '<div class="tk-ciel" style="--c1:' + q.ciel[0] + ';--c2:' + q.ciel[1] + '">' +
                '<span class="tk-etoiles-nuit"></span><span class="tk-soleil"></span>' +
                '<span class="tk-nuage n1">☁️</span><span class="tk-nuage n2">☁️</span>' +
                '<svg class="tk-oiseaux" viewBox="0 0 60 20" aria-hidden="true"><path d="M2 10 q5 -6 10 0 q5 -6 10 0 M30 6 q4 -5 8 0 q4 -5 8 0" stroke="#2d2d2d" stroke-width="1.6" fill="none"/></svg>' +
                svgPaysage(q.id) +
            '</div>' +
            '<div class="tk-sol" style="--sol:' + q.sol + '">' + WORO + GBAKA + '</div>';
    }

    function rendreAccueil() {
        const t = TRUCKS[S.truck];
        ecran.innerHTML = '<div class="tk">' + entete() +
            '<div class="tk-scene accueil">' + decor() +
                '<div class="tk-truck niv' + S.truck + '">' + svgTruck(S.truck) + '<span class="tk-fumee"><i></i><i></i><i></i></span></div>' +
            '</div>' +
            '<div class="tk-panneau">' +
                '<h2>' + t.nom + ' <small>niv. ' + (S.truck + 1) + '/' + TRUCKS.length + '</small></h2>' +
                '<p class="tk-info">Jour ' + (S.jours + 1) + ' · record ' + F(S.record) + ' · ' + S.recettes.length + ' recettes' + (S.cadeau && S.cadeau.serie > 1 ? ' · 🔥 ' + S.cadeau.serie + ' jours de suite' : '') + '</p>' +
                '<p class="tk-astuce">💡 ' + hasard(ASTUCES) + '</p>' +
                '<button type="button" class="tk-jouer" data-action="jouer">▶ Ouvrir le service</button>' +
                '<div class="tk-onglets"><button type="button" data-action="boutique">🛠 Boutique</button><button type="button" data-action="quartiers">🗺 Quartiers</button><button type="button" data-action="persos">👑 Personnages <small>' + S.persos.length + '/' + PERSOS.length + '</small></button><button type="button" data-action="aide">❓ Comment jouer</button></div>' +
            '</div></div>';
    }

    function rendrePersos() {
        let h = '<div class="tk">' + entete(S.jours > 0) + '<div class="tk-panneau tk-boutique"><h2>👑 Personnages</h2>' +
            '<p class="tk-info">Débloque des personnages : ils passent de temps en temps à ton truck, avec une couronne, et paient bien plus que les autres clients.</p><div class="tk-persos">';
        PERSOS.forEach(function(p) {
            const ok = S.persos.includes(p.id);
            h += '<div class="tk-perso' + (ok ? '' : ' verrouille') + '">' + avatarPerso(p) +
                '<b>' + (ok ? p.nom : '???') + '</b><small>' + (ok ? p.titre + ' · paie ×' + p.paie : '🔒 ' + texteCondition(p)) + '</small></div>';
        });
        h += '</div><button type="button" class="tk-jouer" data-action="accueil">Retour à mon truck</button></div></div>';
        ecran.innerHTML = h;
    }

    function rendreJeu() {
        ecran.innerHTML = '<div class="tk en-jeu">' + entete() +
            '<div class="tk-scene">' + decor() +
                '<div class="tk-hud"><span class="tk-chrono"><b>' + DUREE + '</b>s</span><span class="tk-gains">0 F</span><span class="tk-combo"></span></div>' +
                '<div class="tk-truck petit niv' + S.truck + '">' + svgTruck(S.truck) + '<span class="tk-fumee"><i></i><i></i><i></i></span></div>' +
                '<div class="tk-file"></div>' +
                '<div class="tk-vitrine"></div>' +
            '</div>' +
            '<div class="tk-missions" aria-live="polite"></div>' +
            '<div class="tk-poste" aria-label="Plats en préparation"></div>' +
            '<div class="tk-recettes">' + S.recettes.map(function(id) {
                const r = recette(id);
                return '<button type="button" class="tk-recette" data-preparer="' + id + '"><span>' + r.e + '</span><small>' + r.nom + (nivRecette(id) ? ' <em>niv.' + (nivRecette(id) + 1) + '</em>' : '') + '</small></button>';
            }).join('') + '</div></div>';
    }

    function rendreBilan(r, record) {
        ecran.innerHTML = '<div class="tk">' + entete() +
            '<div class="tk-scene accueil">' + decor() + '<div class="tk-truck niv' + S.truck + '">' + svgTruck(S.truck) + '</div></div>' +
            '<div class="tk-panneau tk-bilan">' +
                '<h2>Fin du service !</h2>' +
                '<div class="tk-etoiles">' + [0, 1, 2].map(function(i) { return '<span class="' + (i < r.etoiles ? 'on' : '') + '" style="--i:' + i + '">★</span>'; }).join('') + '</div>' +
                (record ? '<p class="tk-record">🏆 Nouveau record !</p>' : '') +
                '<ul class="tk-stats"><li><b>' + r.servis + '</b>clients servis</li><li><b>' + r.perdus + '</b>partis fâchés</li><li><b>×' + r.comboMax + '</b>meilleur combo</li></ul>' +
                '<p class="tk-total">+ ' + F(r.gains + r.primes) + ' <small>dont ' + F(r.pourboires) + ' de pourboires' + (r.primes ? ' et ' + F(r.primes) + ' de missions' : '') + '</small></p>' +
                '<ul class="tk-bilan-missions">' + r.missions.map(function(mi) {
                    return '<li class="' + (mi.fait ? 'ok' : '') + '">' + (mi.fait ? '✅' : '❌') + ' ' + mi.texte + '<b>' + (mi.fait ? '+' + F(mi.recompense) : '') + '</b></li>';
                }).join('') +
                (r.missions.every(function(mi) { return mi.fait; }) ? '<li class="ok bonus">🎯 Toutes les missions : <b>+1 ⭐</b></li>' : '') +
                (r.critique === 'conquis' ? '<li class="ok bonus">🧐 Le critique a adoré : <b>+1 ⭐</b></li>' : r.critique ? '<li>🧐 Le critique n’a pas été convaincu<b></b></li>' : '') +
                '</ul>' +
                (r.nouveaux || []).map(function(p) {
                    return '<div class="tk-nouveau-perso">' + avatarPerso(p, 'victoire') + '<p><small>Nouveau personnage débloqué !</small><b>👑 ' + p.nom + '</b>' + p.titre + '</p></div>';
                }).join('') +
                '<button type="button" class="tk-jouer" data-action="jouer">▶ Service suivant</button>' +
                '<div class="tk-onglets"><button type="button" data-action="boutique">🛠 Boutique</button><button type="button" data-action="accueil">🏠 Mon truck</button></div>' +
            '</div></div>';
        if (r.etoiles >= 2 || record || r.bonusEtoiles || (r.nouveaux && r.nouveaux.length)) { confettis(); [523, 659, 784, 1047].forEach(function(f, i) { setTimeout(function() { bip(f, 0.18); }, i * 110); }); }
    }

    function rendreBoutique() {
        const prochain = TRUCKS[S.truck + 1];
        let h = '<div class="tk">' + entete(S.jours > 0) + '<div class="tk-panneau tk-boutique"><h2>🛠 Boutique</h2>';
        h += '<h3>Ton truck</h3>';
        h += prochain ? carte('truck', '🚚', prochain.nom, 'File de ' + prochain.file + ' clients · prix ×' + prochain.mult, prochain.cout, '<span class="tk-apercu">' + svgTruck(S.truck + 1) + '</span>')
                      : '<p class="tk-max">Tu as le palace doré, le plus beau truck d’Abidjan. Respect 😎</p>';
        h += '<h3>Recettes</h3><div class="tk-grille">';
        RECETTES.forEach(function(r) {
            const a = S.recettes.includes(r.id);
            const n = nivRecette(r.id), points = '<span class="tk-niv">' + '●'.repeat(n + 1) + '○'.repeat(NIV_MAX - n) + '</span>';
            if (!a) h += carte('recette:' + r.id, r.e, r.nom, r.prix + ' F de base · ' + r.prep + ' s', r.cout);
            else if (n >= NIV_MAX) h += '<div class="tk-carte possede">' + points + '<span class="tk-carte-e">' + r.e + '</span><b>' + r.nom + '</b><small>' + Math.round(prixRecette(r.id)) + ' F · recette parfaite</small><em>👑 Niveau max</em></div>';
            else h += carte('niv:' + r.id, r.e, r.nom + ' niv. ' + (n + 2), Math.round(prixRecette(r.id)) + ' → ' + Math.round(r.prix * (1 + 0.2 * (n + 1))) + ' F de base', coutNiveau(r.id), points);
        });
        h += '</div><h3>Améliorations</h3><div class="tk-grille">';
        Object.keys(AMELIOS).forEach(function(k) {
            const a = AMELIOS[k];
            h += S[k] >= a.max ? '<div class="tk-carte possede"><span class="tk-carte-e">' + a.e + '</span><b>' + a.nom + '</b><small>Niveau max</small><em>✓</em></div>'
                               : carte('amelio:' + k, a.e, a.nom + ' ' + (S[k] + 1), a.desc, coutAmelio(k), '<span class="tk-niv">' + '●'.repeat(S[k]) + '○'.repeat(a.max - S[k]) + '</span>');
        });
        h += '</div><button type="button" class="tk-jouer" data-action="accueil">Retour à mon truck</button></div></div>';
        ecran.innerHTML = h;
    }
    function carte(cle, e, nom, desc, prix, extra) {
        const ok = S.argent >= prix;
        return '<button type="button" class="tk-carte' + (ok ? '' : ' cher') + '" data-acheter="' + cle + '" data-prix="' + prix + '">' + (extra || '') +
            '<span class="tk-carte-e">' + e + '</span><b>' + nom + '</b><small>' + desc + '</small><em>' + F(prix) + '</em></button>';
    }

    function rendreQuartiers() {
        let h = '<div class="tk">' + entete(S.jours > 0) + '<div class="tk-panneau tk-boutique"><h2>🗺 Quartiers d’Abidjan</h2><p class="tk-info">Gagne des étoiles pendant tes services pour débloquer de nouveaux quartiers, où les clients paient plus.</p><div class="tk-quartiers">';
        QUARTIERS.forEach(function(q) {
            const ouvert = S.etoiles >= q.rep, actif = q.id === S.quartier;
            h += '<button type="button" class="tk-quartier' + (actif ? ' actif' : '') + (ouvert ? '' : ' ferme') + '" data-quartier="' + q.id + '" style="--c1:' + q.ciel[0] + ';--c2:' + q.ciel[1] + '"' + (ouvert ? '' : ' disabled') + '>' +
                svgPaysage(q.id, 'tk-q-mini') + '<span class="tk-q-deco">' + (ouvert ? q.deco : '🔒') + '</span><b>' + q.nom + '</b><small>' + (ouvert ? 'Gains ×' + q.mult + (actif ? ' · tu es ici' : '') : '⭐ ' + q.rep + ' étoiles (tu en as ' + S.etoiles + ')') + '</small></button>';
        });
        h += '</div><button type="button" class="tk-jouer" data-action="accueil">Retour à mon truck</button></div></div>';
        ecran.innerHTML = h;
    }

    function rendreAide() {
        ecran.innerHTML = '<div class="tk">' + entete(S.jours > 0) + '<div class="tk-panneau tk-boutique"><h2>❓ Comment jouer</h2><ol class="tk-regles">' +
            '<li><b>Les clients arrivent</b> avec leur commande dans une bulle. La barre sous la bulle, c’est leur patience.</li>' +
            '<li><b>Touche un plat</b> en bas pour le préparer. Quand il est prêt, il part tout seul chez le client qui l’attend.</li>' +
            '<li><b>Sers vite :</b> plus il reste de patience, plus le pourboire est gros. Enchaîne les clients pour le 🔥 combo.</li>' +
            '<li>Un plat préparé en trop va dans la <b>vitrine</b> : il servira au prochain client qui le veut.</li>' +
            '<li>Entre deux services, passe à la <b>boutique</b> : nouveau truck, recettes, équipement, ambiance, et un assistant qui travaille même quand l’appli est fermée.</li>' +
            '<li>Gagne des <b>⭐ étoiles</b> pour t’installer au Plateau, à Assinie, à Cocody ou à Bassam, où les clients paient plus.</li>' +
            '<li>Débloque des <b>👑 personnages</b> : ils viennent commander avec une couronne et paient jusqu’à 4 fois plus.</li>' +
            '<li><b>🎯 3 missions</b> à chaque service : chacune rapporte une prime, et les 3 ensemble une ⭐ bonus.</li>' +
            '<li><b>Surprises :</b> délestage ⚡, sortie des cours 🎓, pluie 🌧️, influenceur 📸, but des Éléphants ⚽… adapte-toi !</li>' +
            '<li>Le client <b>⚡ pressé</b> part vite mais paie ×1,5. Le <b>🧐 critique</b> veut 3 plats : sers-le vite pour une ⭐ bonus.</li>' +
            '<li>Dans la boutique, <b>monte tes recettes de niveau</b> : +20 % de prix à chaque niveau. Et reviens chaque jour pour ton 🎁 cadeau.</li>' +
            '</ol><button type="button" class="tk-jouer" data-action="accueil">C’est parti !</button></div></div>';
    }

    // ---------- Gains hors-ligne de l'assistant ----------
    function gainsHorsLigne() {
        if (!S.aide) return;
        const minutes = Math.min(120, (Date.now() - (S.vu || Date.now())) / 60000);
        if (minutes < 3) return;
        const gain = Math.round(minutes * S.aide * 6 * TRUCKS[S.truck].mult * quartier().mult);
        S.argent += gain;
        sauver();
        setTimeout(function() { showToast('🧑🏾‍🍳 Ton assistant a gagné ' + F(gain) + ' pendant ton absence !'); }, 600);
    }

    // ═════════════ ÉVÉNEMENTS ═════════════
    ecran.addEventListener('pointerdown', function(e) {
        const b = e.target.closest('[data-preparer]');
        if (!b) return;
        e.preventDefault();
        preparer(b.dataset.preparer, false);
        b.classList.remove('tape'); void b.offsetWidth; b.classList.add('tape');
    });
    ecran.addEventListener('click', function(e) {
        const b = e.target.closest('button');
        if (!b) return;
        const a = b.dataset.action;
        if (a === 'jouer') return demarrerService();
        if (a === 'boutique') return rendreBoutique();
        if (a === 'quartiers') return rendreQuartiers();
        if (a === 'persos') return rendrePersos();
        if (a === 'aide') return rendreAide();
        if (a === 'accueil') return rendreAccueil();
        if (b.dataset.quartier) { S.quartier = b.dataset.quartier; sauver(); showToast('🚚 Ton truck s’installe : ' + quartier().nom); return rendreAccueil(); }
        if (b.dataset.acheter) {
            const prix = +b.dataset.prix;
            if (S.argent < prix) { secouer(b); showToast('Il te manque ' + F(prix - S.argent) + ' : ouvre un service !'); return; }
            const k = b.dataset.acheter;
            S.argent -= prix;
            if (k === 'truck') {
                S.truck++; sauver(); confettis();
                const nouveaux = debloquerPersos();
                showToast('🎉 Nouveau truck : ' + TRUCKS[S.truck].nom + ' !' + (nouveaux.length ? ' · 👑 ' + nouveaux[0].nom + ' débloqué' : ''));
                return rendreAccueil();
            }
            if (k.indexOf('recette:') === 0) { S.recettes.push(k.slice(8)); showToast('🍽 Nouvelle recette : ' + recette(k.slice(8)).nom); }
            if (k.indexOf('amelio:') === 0) S[k.slice(7)]++;
            if (k.indexOf('niv:') === 0) { S.niv = S.niv || {}; S.niv[k.slice(4)] = nivRecette(k.slice(4)) + 1; showToast('📈 ' + recette(k.slice(4)).nom + ' passe au niveau ' + (S.niv[k.slice(4)] + 1) + ' : elle rapporte plus !'); }
            sauver();
            vibrer(20);
            rendreBoutique();
        }
    });

    document.addEventListener('ecran:affiche', function(e) {
        if (e.detail !== 'truck') return;
        if (P) return;   // une partie est en cours : on la reprend
        ouvrirJeu();
    });
    // ---------- Cadeau du jour (série de jours de suite, comme la roue) ----------
    function cadeauDuJour() {
        const jour = function(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
        const auj = jour(new Date()), hier = jour(new Date(Date.now() - 86400000));
        if (S.cadeau && S.cadeau.jour === auj) return;
        const serie = S.cadeau && S.cadeau.jour === hier ? S.cadeau.serie + 1 : 1;
        const gain = Math.round(150 * Math.min(serie, 7) * multGlobal() / 10) * 10;
        S.cadeau = { jour: auj, serie: serie };
        S.argent += gain;
        sauver();
        setTimeout(function() { showToast('🎁 Cadeau du jour ' + serie + (serie > 1 ? ' (série de ' + serie + ' jours)' : '') + ' : +' + F(gain) + ' !'); }, 300);
    }

    function ouvrirJeu() {
        if (S.jours) cadeauDuJour();
        gainsHorsLigne();
        // Joueurs déjà avancés avant l'ajout des personnages : on leur donne ceux qu'ils méritent
        const deja = debloquerPersos();
        if (deja.length) setTimeout(function() { showToast('👑 ' + deja.length + ' personnage(s) débloqué(s) : va voir l’onglet Personnages !'); }, 1200);
        if (!S.jours) rendreAide(); else rendreAccueil();
    }
    if (location.hash === '#/truck') ouvrirJeu();
})();
