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
    ];
    const QUARTIERS = [
        { id: 'uphb',     nom: 'Campus UPHB',        rep: 0,   mult: 1,   ciel: ['#8fd3ff', '#ffe7b8'], sol: '#c9b28f', deco: '🏫' },
        { id: 'yopougon', nom: 'Marché de Yopougon', rep: 25,  mult: 1.3, ciel: ['#ffb36b', '#ffe0a8'], sol: '#b9875a', deco: '🛍️' },
        { id: 'plateau',  nom: 'Le Plateau',         rep: 70,  mult: 1.7, ciel: ['#6aa8ff', '#d6e8ff'], sol: '#9aa3ad', deco: '🏢' },
        { id: 'assinie',  nom: 'Plage d’Assinie',    rep: 150, mult: 2.4, ciel: ['#43c6ff', '#fff3c4'], sol: '#f2d59b', deco: '🌴' },
    ];
    const AMELIOS = {
        equip:   { nom: 'Équipement', e: '🔥', desc: 'Préparation 12 % plus rapide', max: 8, base: 300, fois: 1.7 },
        ambiance:{ nom: 'Ambiance',   e: '🎶', desc: 'Plus de clients, plus patients', max: 6, base: 400, fois: 1.8 },
        aide:    { nom: 'Assistant',  e: '🧑🏾‍🍳', desc: 'Prépare à ta place + gagne hors-ligne', max: 6, base: 900, fois: 2 },
    };
    const PRENOMS = ['Ama', 'Kouassi', 'Fatou', 'Ibrahim', 'Aya', 'Serge', 'Mariam', 'Konan', 'Adjoua', 'Moussa', 'Grâce', 'Yannick', 'Bintou', 'Junior', 'Nadia', 'Drissa'];
    const COIFFURES = ['afro', 'box_braids', 'degrade_haut', 'locks', 'chignon', 'courts', 'bantu', 'cornrows', 'waves', 'queue', 'twist_out', 'ras'];
    const PEAUX = ['#4A2A14', '#5C3317', '#6B3E1F', '#7A4A24', '#8B5A2B', '#9C6B3F', '#B07A4A'];
    const COULEURS = ['#FF6B35', '#2962FF', '#00A86B', '#E91E63', '#FFD600', '#7C3AED', '#1A1A1A', '#FF3B5C', '#00BCD4'];

    // ---------- Sauvegarde ----------
    const DEFAUT = { argent: 0, etoiles: 0, truck: 0, recettes: ['garba', 'bissap'], equip: 0, ambiance: 0, aide: 0, quartier: 'uphb', record: 0, jours: 0, vu: Date.now() };
    let S = Object.assign({}, DEFAUT, lire());
    function lire() { try { return JSON.parse(localStorage.getItem('gramoTruck')) || {}; } catch (e) { return {}; } }
    function sauver() { S.vu = Date.now(); try { localStorage.setItem('gramoTruck', JSON.stringify(S)); } catch (e) {} }
    const F = function(n) { return Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' F'; };
    const hasard = function(l) { return l[Math.floor(Math.random() * l.length)]; };
    function coutAmelio(k) { const a = AMELIOS[k]; return Math.round(a.base * Math.pow(a.fois, S[k])); }
    function quartier() { return QUARTIERS.find(function(q) { return q.id === S.quartier; }) || QUARTIERS[0]; }
    function recette(id) { return RECETTES.find(function(r) { return r.id === id; }); }
    function vibrer(m) { try { if (navigator.vibrate) navigator.vibrate(m); } catch (e) {} }

    // ---------- Dessin du truck (SVG) selon son niveau ----------
    function svgTruck(niv) {
        const l = [150, 170, 200, 230, 250][niv];       // largeur de la caisse
        const x0 = (280 - l) / 2;
        const couleur = ['#c98b5a', '#ff9a3c', '#ff6b35', '#ff6b35', '#2d2d2d'][niv];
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
            s += '<rect x="' + x0 + '" y="' + haut + '" width="' + l + '" height="' + (172 - haut) + '" rx="14" fill="' + couleur + '"/>';
            // comptoir ouvert
            s += '<rect x="' + (x0 + 18) + '" y="' + (haut + 22) + '" width="' + (l - 36) + '" height="52" rx="6" fill="#3a2a1e"/>' +
                 '<rect x="' + (x0 + 12) + '" y="' + (haut + 72) + '" width="' + (l - 24) + '" height="8" rx="3" fill="#e8e1d6"/>';
            // auvent rayé
            const n = Math.round((l - 20) / 20);
            for (let i = 0; i < n; i++) s += '<path d="M' + (x0 + 10 + i * 20) + ' ' + (haut + 6) + ' h20 v14 q-10 8 -20 0 z" fill="' + (i % 2 ? '#fff' : (niv === 4 ? '#ff3b5c' : '#00a86b')) + '"/>';
            if (niv >= 2) s += '<rect x="' + (x0 + l - 34) + '" y="' + (haut + 84) + '" width="22" height="34" rx="4" fill="rgba(255,255,255,.25)"/>';   // porte
            if (niv >= 3) s += '<rect x="' + (x0 + 40) + '" y="' + (haut - 26) + '" width="' + (l - 80) + '" height="24" rx="8" fill="#ffd600"/><text x="140" y="' + (haut - 9) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#2d2d2d" font-family="Poppins, sans-serif">GRAMO</text>';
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
        const patience = (22 + S.ambiance * 3 - Math.min(8, S.jours * 0.3)) * (nb === 3 ? 1.3 : 1);
        const avatar = AV.migrer({ coiffure: hasard(COIFFURES), peau: hasard(PEAUX), couleurTenue: hasard(COULEURS), couleurBas: hasard(COULEURS), geste: 'coucou' });
        return { id: Math.random().toString(36).slice(2), nom: hasard(PRENOMS), commande: commande, recu: commande.map(function() { return false; }),
                 patience: patience, reste: patience, avatar: avatar, el: null };
    }

    function demarrerService() {
        P = { t: 0, clients: [], prepa: [], vitrine: {}, gains: 0, pourboires: 0, servis: 0, perdus: 0, combo: 0, comboMax: 0, prochain: 0.5, dernier: performance.now(), aideT: 0 };
        rendreJeu();
        P.boucle = requestAnimationFrame(tic);
    }

    function tic(maintenant) {
        if (!P) return;
        const dt = Math.min(0.1, (maintenant - P.dernier) / 1000);
        P.dernier = maintenant;
        if (ecran.hidden) { P.boucle = requestAnimationFrame(tic); return; }   // pause si on quitte l'écran
        P.t += dt;
        // Arrivée des clients
        P.prochain -= dt;
        const capacite = TRUCKS[S.truck].file;
        if (P.prochain <= 0 && P.t < DUREE - 4) {
            if (P.clients.length < capacite) ajouterClient(nouveauClient());
            P.prochain = Math.max(1.6, (6.5 - S.ambiance * 0.55 - S.truck * 0.4) * (0.7 + Math.random() * 0.6));
        }
        // Patience
        P.clients.slice().forEach(function(c) {
            c.reste -= dt;
            const r = Math.max(0, c.reste / c.patience);
            c.el.style.setProperty('--patience', r);
            c.el.classList.toggle('presse', r < 0.35);
            if (c.reste <= 0) partir(c, false);
        });
        // Préparations
        P.prepa.slice().forEach(function(p) {
            p.reste -= dt;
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
        el.className = 'tk-client arrive';
        el.innerHTML = '<div class="tk-bulle">' + c.commande.map(function(id, i) { return '<span data-i="' + i + '">' + recette(id).e + '</span>'; }).join('') + '<i class="tk-jauge"></i></div>' +
            dessinerAvatar(c.avatar, { cadrage: 'entier', geste: 'vie', sansFond: true }) + '<small>' + c.nom + '</small>';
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
            const base = c.commande.reduce(function(t, id) { return t + recette(id).prix; }, 0);
            const ratio = Math.max(0, c.reste / c.patience);
            P.combo++;
            P.comboMax = Math.max(P.comboMax, P.combo);
            const mult = TRUCKS[S.truck].mult * quartier().mult;
            const pourboire = Math.round(base * mult * ratio * 0.5 * (1 + Math.min(P.combo, 10) * 0.1));
            const gain = Math.round(base * mult) + pourboire;
            P.gains += gain; P.pourboires += pourboire; P.servis++;
            c.el.classList.add('content');
            texteFlottant(c.el, '+' + F(gain) + (P.combo >= 3 ? '  🔥×' + P.combo : ''), pourboire > base * 0.3 ? 'gros' : '');
            vibrer(15);
        } else {
            P.combo = 0; P.perdus++;
            c.el.classList.add('fache');
            texteFlottant(c.el, '😤 Trop long !', 'perdu');
            vibrer([30, 30, 30]);
        }
        majScore();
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
        const r = { gains: P.gains, pourboires: P.pourboires, servis: P.servis, perdus: P.perdus, comboMax: P.comboMax, etoiles: etoiles };
        S.argent += P.gains;
        S.etoiles += etoiles;
        S.jours++;
        const record = P.gains > S.record;
        if (record) S.record = P.gains;
        sauver();
        P = null;
        rendreBilan(r, record);
    }

    // ═════════════ ÉCRANS ═════════════
    function entete(versTruck) {
        return '<div class="tk-haut">' + (versTruck ? '<button type="button" class="tk-quitter" data-action="accueil" aria-label="Retour à mon truck">‹</button>' : '<a class="tk-quitter" href="#/jeux" aria-label="Retour aux jeux">‹</a>') +
            '<span class="tk-titre"><b>Mon Food Truck</b><small>' + quartier().deco + ' ' + quartier().nom + '</small></span>' +
            '<span class="tk-porte"><b class="tk-argent">' + F(S.argent) + '</b><small>⭐ ' + S.etoiles + '</small></span></div>';
    }
    function decor() {
        const q = quartier();
        return '<div class="tk-ciel" style="--c1:' + q.ciel[0] + ';--c2:' + q.ciel[1] + '"><span class="tk-soleil"></span><span class="tk-nuage n1">☁️</span><span class="tk-nuage n2">☁️</span>' +
            '<div class="tk-ville tk-' + q.id + '"></div></div><div class="tk-sol" style="--sol:' + q.sol + '"></div>';
    }

    function rendreAccueil() {
        const t = TRUCKS[S.truck];
        ecran.innerHTML = '<div class="tk">' + entete() +
            '<div class="tk-scene accueil">' + decor() +
                '<div class="tk-truck niv' + S.truck + '">' + svgTruck(S.truck) + '<span class="tk-fumee"><i></i><i></i><i></i></span></div>' +
            '</div>' +
            '<div class="tk-panneau">' +
                '<h2>' + t.nom + ' <small>niv. ' + (S.truck + 1) + '/5</small></h2>' +
                '<p class="tk-info">Jour ' + (S.jours + 1) + ' · record ' + F(S.record) + ' · ' + S.recettes.length + ' recettes</p>' +
                '<button type="button" class="tk-jouer" data-action="jouer">▶ Ouvrir le service</button>' +
                '<div class="tk-onglets"><button type="button" data-action="boutique">🛠 Boutique</button><button type="button" data-action="quartiers">🗺 Quartiers</button><button type="button" data-action="aide">❓ Comment jouer</button></div>' +
            '</div></div>';
    }

    function rendreJeu() {
        ecran.innerHTML = '<div class="tk en-jeu">' + entete() +
            '<div class="tk-scene">' + decor() +
                '<div class="tk-hud"><span class="tk-chrono"><b>' + DUREE + '</b>s</span><span class="tk-gains">0 F</span><span class="tk-combo"></span></div>' +
                '<div class="tk-truck petit niv' + S.truck + '">' + svgTruck(S.truck) + '<span class="tk-fumee"><i></i><i></i><i></i></span></div>' +
                '<div class="tk-file"></div>' +
                '<div class="tk-vitrine"></div>' +
            '</div>' +
            '<div class="tk-poste" aria-label="Plats en préparation"></div>' +
            '<div class="tk-recettes">' + S.recettes.map(function(id) {
                const r = recette(id);
                return '<button type="button" class="tk-recette" data-preparer="' + id + '"><span>' + r.e + '</span><small>' + r.nom + '</small></button>';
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
                '<p class="tk-total">+ ' + F(r.gains) + ' <small>dont ' + F(r.pourboires) + ' de pourboires</small></p>' +
                '<button type="button" class="tk-jouer" data-action="jouer">▶ Service suivant</button>' +
                '<div class="tk-onglets"><button type="button" data-action="boutique">🛠 Boutique</button><button type="button" data-action="accueil">🏠 Mon truck</button></div>' +
            '</div></div>';
        if (r.etoiles >= 2 || record) confettis();
    }

    function rendreBoutique() {
        const prochain = TRUCKS[S.truck + 1];
        let h = '<div class="tk">' + entete(S.jours > 0) + '<div class="tk-panneau tk-boutique"><h2>🛠 Boutique</h2>';
        h += '<h3>Ton truck</h3>';
        h += prochain ? carte('truck', '🚚', prochain.nom, 'File de ' + prochain.file + ' clients · prix ×' + prochain.mult, prochain.cout, '<span class="tk-apercu">' + svgTruck(S.truck + 1) + '</span>')
                      : '<p class="tk-max">Tu as le méga truck néon. Respect 😎</p>';
        h += '<h3>Recettes</h3><div class="tk-grille">';
        RECETTES.forEach(function(r) {
            const a = S.recettes.includes(r.id);
            h += a ? '<div class="tk-carte possede"><span class="tk-carte-e">' + r.e + '</span><b>' + r.nom + '</b><small>' + r.prix + ' F de base</small><em>✓ À la carte</em></div>'
                   : carte('recette:' + r.id, r.e, r.nom, r.prix + ' F de base · ' + r.prep + ' s', r.cout);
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
                '<span class="tk-q-deco">' + (ouvert ? q.deco : '🔒') + '</span><b>' + q.nom + '</b><small>' + (ouvert ? 'Gains ×' + q.mult + (actif ? ' · tu es ici' : '') : '⭐ ' + q.rep + ' étoiles (tu en as ' + S.etoiles + ')') + '</small></button>';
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
            '<li>Gagne des <b>⭐ étoiles</b> pour t’installer au Plateau ou à Assinie, où les clients paient plus.</li>' +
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
        if (a === 'aide') return rendreAide();
        if (a === 'accueil') return rendreAccueil();
        if (b.dataset.quartier) { S.quartier = b.dataset.quartier; sauver(); showToast('🚚 Ton truck s’installe : ' + quartier().nom); return rendreAccueil(); }
        if (b.dataset.acheter) {
            const prix = +b.dataset.prix;
            if (S.argent < prix) { secouer(b); showToast('Il te manque ' + F(prix - S.argent) + ' : ouvre un service !'); return; }
            const k = b.dataset.acheter;
            S.argent -= prix;
            if (k === 'truck') { S.truck++; sauver(); confettis(); showToast('🎉 Nouveau truck : ' + TRUCKS[S.truck].nom + ' !'); return rendreAccueil(); }
            if (k.indexOf('recette:') === 0) { S.recettes.push(k.slice(8)); showToast('🍽 Nouvelle recette : ' + recette(k.slice(8)).nom); }
            if (k.indexOf('amelio:') === 0) S[k.slice(7)]++;
            sauver();
            vibrer(20);
            rendreBoutique();
        }
    });

    document.addEventListener('ecran:affiche', function(e) {
        if (e.detail !== 'truck') return;
        if (P) return;   // une partie est en cours : on la reprend
        gainsHorsLigne();
        if (!S.jours) rendreAide(); else rendreAccueil();
    });
    if (location.hash === '#/truck') { gainsHorsLigne(); if (!S.jours) rendreAide(); else rendreAccueil(); }
})();
