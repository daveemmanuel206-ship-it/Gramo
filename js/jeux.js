// ══════════════════════════════════════════════════════════════
// MINI-JEUX : la salle de jeux en haut de l'écran « Jeux »
//   - des jeux qui se débloquent avec les VRAIES commandes et le temps
//   - Grattage du jour (1 carte par jour)
//   - Attrape la street food (doigt ou téléphone penché)
// Le style est dans jeux.css.
// ══════════════════════════════════════════════════════════════
(function() {
    const ecranJeux = document.getElementById('ecran-jeux');
    if (!ecranJeux) return;

    // ---------- RÉGLAGES : tout se change ici ----------
    // commandes = nombre de commandes passées ; jours = jours depuis l'inscription
    const DEBLOCAGES = {
        roue:     { commandes: 0,  jours: 0 },
        grattage: { commandes: 0,  jours: 0 },
        attrape:  { commandes: 5,  jours: 7 },
        devine:   { commandes: 15, jours: 21 },
        rush:     { commandes: 30, jours: 42 },
    };
    const PARTIES_RECOMPENSEES = 3;   // Attrape : parties qui rapportent des Kermones, par jour
    const GAIN_MAX_PARTIE = 30;       // Attrape : Kermones maximum par partie

    // Mode test (pour toi, le développeur) : ?testjeux=1 ouvre tout, SANS gagner de Kermones.
    // ?testjeux=0 pour revenir à la normale.
    const param = new URLSearchParams(location.search).get('testjeux');
    try {
        if (param === '1') localStorage.setItem('gramoTestJeux', '1');
        if (param === '0') localStorage.removeItem('gramoTestJeux');
    } catch (e) {}
    const MODE_TEST = (function() { try { return localStorage.getItem('gramoTestJeux') === '1'; } catch (e) { return false; } })();

    // ---------- Petits outils ----------
    function lire(cle, defaut) { try { return JSON.parse(localStorage.getItem(cle)) || defaut; } catch (e) { return defaut; } }
    function ecrire(cle, val) { try { localStorage.setItem(cle, JSON.stringify(val)); } catch (e) {} }
    function jourDuJour() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    const moinsAnim = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function feu(n, c) { if (typeof confettis === 'function') confettis(n, c); }
    function gagner(n) {
        if (MODE_TEST || n <= 0) return null;
        const r = ajouterKermones(n);
        if (r && r.nouveauPalier) showToast('🏅 Nouveau palier : ' + r.nouveauPalier + ' !');
        return r;
    }

    // Date de la première visite (sert si on n'est pas connecté au serveur)
    let premiereVisite = lire('gramoPremiereVisite', null);
    if (!premiereVisite) { premiereVisite = new Date().toISOString(); ecrire('gramoPremiereVisite', premiereVisite); }

    // ---------- Progression : commandes + jours ----------
    // Connecté : on demande au serveur (impossible à trafiquer depuis le téléphone).
    // Sinon : on compte sur le téléphone.
    let progression = {
        commandes: (typeof joueur !== 'undefined' && joueur.commandes) || 0,
        jours: Math.floor((Date.now() - new Date(premiereVisite).getTime()) / 86400000),
        source: 'telephone',
    };

    async function progressionServeur() {
        if (typeof SERVEUR === 'undefined' || !SERVEUR.connecte || !SERVEUR.connecte()) return;
        try {
            const uid = SERVEUR.utilisateur.id;
            const res = await Promise.all([
                SERVEUR.client.from('commandes').select('id', { count: 'exact', head: true }).eq('client_id', uid).neq('statut', 'annulee'),
                SERVEUR.client.from('profiles').select('created_at').eq('id', uid).single(),
            ]);
            if (res[0].error || res[1].error) return;
            progression = {
                commandes: res[0].count || 0,
                jours: Math.floor((Date.now() - new Date(res[1].data.created_at).getTime()) / 86400000),
                source: 'serveur',
            };
            dessinerSalle();
        } catch (e) { /* hors ligne : on garde le compte du téléphone */ }
    }

    function estDebloque(id) {
        const r = DEBLOCAGES[id];
        return MODE_TEST || (progression.commandes >= r.commandes && progression.jours >= r.jours);
    }

    // ---------- Icônes fines (même trait que la barre du bas) ----------
    function ico(chemins) {
        return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + chemins + '</svg>';
    }
    const ICONES = {
        roue: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.6 5.6l5 5M13.4 13.4l5 5M18.4 5.6l-5 5M10.6 13.4l-5 5"/>',
        grattage: '<path d="M3 8a2 2 0 0 0 0 4v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4a2 2 0 0 0 0-4V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="M14 4v2M14 10v2M14 16v2"/>',
        attrape: '<path d="M4 10h16l-1.6 9.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8z"/><path d="M8.5 10L12 4l3.5 6"/><path d="M9 14v3M12 14v3M15 14v3"/>',
        devine: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.9-3.9"/><path d="M9.5 9.3a1.7 1.7 0 1 1 2.4 1.6c-.6.3-.9.7-.9 1.3M11 14.2v.1"/>',
        rush: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9.5 2.5h5M12 2.5V5"/>',
        cadenas: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
        fermer: '<path d="M6 6l12 12M18 6L6 18"/>',
    };

    // ---------- La salle de jeux ----------
    const JEUX = [
        { id: 'roue', nom: 'La Roue des Défis', texte: '3 tours gratuits par jour', ouvrir: function() { document.getElementById('defis').scrollIntoView({ behavior: 'smooth' }); } },
        { id: 'grattage', nom: 'Grattage du jour', texte: '1 carte à gratter chaque jour', ouvrir: ouvrirGrattage },
        { id: 'attrape', nom: 'Attrape la street food', texte: 'Penche ton téléphone, évite les piments', ouvrir: ouvrirAttrape },
        { id: 'devine', nom: 'Devine le plat', texte: 'Bientôt : trouve le plat caché', ouvrir: null },
        { id: 'rush', nom: 'Le Rush du Maquis', texte: 'Bientôt : sers les commandes à toute vitesse', ouvrir: null },
    ];

    const salle = document.createElement('section');
    salle.className = 'salle-jeux';
    salle.id = 'salleJeux';
    ecranJeux.insertBefore(salle, ecranJeux.firstChild);

    function barre(val, max) {
        const pct = max ? Math.min(100, Math.round(val / max * 100)) : 100;
        return '<span class="jeu-barre"><i style="width:' + pct + '%"></i></span>';
    }

    function dessinerSalle() {
        const grattageFait = lire('gramoGrattage', {}).date === jourDuJour() && lire('gramoGrattage', {}).gratte;
        salle.innerHTML =
            '<h2>La salle de jeux</h2>' +
            '<p class="salle-sous-titre">Chaque commande te rapproche d’un nouveau jeu. ' +
            (MODE_TEST ? '<b class="salle-test">Mode test : tout est ouvert, sans gain</b>' : '') + '</p>' +
            '<div class="salle-grille">' + JEUX.map(function(j) {
                const ouvert = estDebloque(j.id);
                const r = DEBLOCAGES[j.id];
                let bas;
                if (ouvert) {
                    bas = j.ouvrir ? '<span class="jeu-statut">' + (j.id === 'grattage' && grattageFait ? 'Reviens demain' : 'Jouer') + '</span>' : '<span class="jeu-statut bientot">Bientôt</span>';
                } else {
                    bas = '<span class="jeu-conditions">' +
                        '<span>' + Math.min(progression.commandes, r.commandes) + ' / ' + r.commandes + ' commandes</span>' + barre(progression.commandes, r.commandes) +
                        '<span>' + Math.min(progression.jours, r.jours) + ' / ' + r.jours + ' jours</span>' + barre(progression.jours, r.jours) +
                        '</span>';
                }
                return '<button type="button" class="jeu-carte' + (ouvert ? '' : ' verrouille') + '" data-jeu="' + j.id + '">' +
                    '<span class="jeu-icone">' + ico(ouvert ? ICONES[j.id] : ICONES.cadenas) + '</span>' +
                    '<b>' + j.nom + '</b><small>' + j.texte + '</small>' + bas + '</button>';
            }).join('') + '</div>';
    }

    salle.addEventListener('click', function(e) {
        const carte = e.target.closest('[data-jeu]');
        if (!carte) return;
        const j = JEUX.find(function(x) { return x.id === carte.dataset.jeu; });
        if (!estDebloque(j.id)) {
            const r = DEBLOCAGES[j.id];
            showToast('🔒 Il te faut ' + r.commandes + ' commandes et ' + r.jours + ' jours avec GRAMO');
            carte.classList.remove('secoue'); void carte.offsetWidth; carte.classList.add('secoue');
            return;
        }
        if (!j.ouvrir) { showToast('Ce jeu arrive bientôt 🙂'); return; }
        j.ouvrir();
    });

    // ---------- Fenêtre de jeu (commune aux jeux) ----------
    const fenetre = document.createElement('div');
    fenetre.className = 'jeu-fenetre';
    fenetre.hidden = true;
    fenetre.innerHTML = '<div class="jeu-boite" role="dialog" aria-modal="true" aria-labelledby="jeuTitre">' +
        '<div class="jeu-entete"><h3 id="jeuTitre"></h3><button type="button" class="jeu-fermer" aria-label="Fermer">' + ico(ICONES.fermer) + '</button></div>' +
        '<div class="jeu-contenu"></div></div>';
    document.body.appendChild(fenetre);
    const contenu = fenetre.querySelector('.jeu-contenu');
    let quandFerme = null;

    function ouvrirFenetre(titre, html, fermeture) {
        fenetre.querySelector('#jeuTitre').textContent = titre;
        contenu.innerHTML = html;
        quandFerme = fermeture || null;
        fenetre.hidden = false;
        document.body.classList.add('jeu-ouvert');
    }
    function fermerFenetre() {
        if (quandFerme) quandFerme();
        quandFerme = null;
        fenetre.hidden = true;
        contenu.innerHTML = '';
        document.body.classList.remove('jeu-ouvert');
        dessinerSalle();
    }
    fenetre.querySelector('.jeu-fermer').addEventListener('click', fermerFenetre);
    fenetre.addEventListener('click', function(e) { if (e.target === fenetre) fermerFenetre(); });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && !fenetre.hidden) fermerFenetre(); });
    window.addEventListener('hashchange', function() { if (!fenetre.hidden) fermerFenetre(); });

    // ══════════════════════════════════════════════════════════
    // GRATTAGE DU JOUR
    // Le lot est tiré à l'ouverture et gardé pour la journée :
    // fermer et rouvrir ne permet pas de retenter sa chance.
    // ══════════════════════════════════════════════════════════
    const LOTS = [
        { poids: 30, kermones: 5,  texte: '+5 Kermones' },
        { poids: 25, kermones: 10, texte: '+10 Kermones' },
        { poids: 12, kermones: 20, texte: '+20 Kermones' },
        { poids: 3,  kermones: 50, texte: '+50 Kermones', gros: true },
        { poids: 30, kermones: 0,  texte: 'Pas cette fois… retente demain !' },
    ];
    function tirerLot() {
        const total = LOTS.reduce(function(t, l) { return t + l.poids; }, 0);
        let x = Math.random() * total;
        for (let i = 0; i < LOTS.length; i++) { x -= LOTS[i].poids; if (x < 0) return i; }
        return 0;
    }

    function ouvrirGrattage() {
        let etat = lire('gramoGrattage', {});
        if (etat.date !== jourDuJour()) { etat = { date: jourDuJour(), lot: tirerLot(), gratte: false }; ecrire('gramoGrattage', etat); }
        const lot = LOTS[etat.lot];

        ouvrirFenetre('Grattage du jour',
            '<p class="jeu-consigne">' + (etat.gratte ? 'Tu as déjà gratté ta carte aujourd’hui. Reviens demain !' : 'Gratte la carte avec ton doigt pour découvrir ton lot.') + '</p>' +
            '<div class="carte-grattage">' +
                '<div class="carte-lot' + (lot.kermones ? '' : ' perdu') + (lot.gros ? ' gros' : '') + '">' + lot.texte + '</div>' +
                (etat.gratte ? '' : '<canvas width="560" height="320" aria-label="Zone à gratter"></canvas>') +
            '</div>' +
            '<p class="jeu-petit">Une nouvelle carte t’attend chaque jour à minuit.</p>');
        if (etat.gratte) return;

        const canvas = contenu.querySelector('canvas');
        const ctx = canvas.getContext('2d');
        // La couche à gratter : dorée, avec un motif
        const deg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        deg.addColorStop(0, '#ffb347'); deg.addColorStop(0.5, '#ff8a3d'); deg.addColorStop(1, '#ff6b35');
        ctx.fillStyle = deg; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        for (let i = 0; i < 70; i++) { ctx.beginPath(); ctx.arc(Math.random() * 560, Math.random() * 320, 2 + Math.random() * 5, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#fff'; ctx.font = '700 40px Poppins, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Gratte ici', 280, 150); ctx.font = '500 24px Poppins, sans-serif'; ctx.fillText('avec ton doigt', 280, 195);

        let gratte = false, fini = false, dernier = null, compteur = 0;
        function point(e) {
            const r = canvas.getBoundingClientRect();
            return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
        }
        function effacer(p) {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.lineWidth = 56; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo((dernier || p).x, (dernier || p).y); ctx.lineTo(p.x, p.y); ctx.stroke();
            dernier = p;
            if (++compteur % 6 === 0) verifier();
        }
        function verifier() {
            const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            let vide = 0, n = 0;
            for (let i = 3; i < d.length; i += 64) { n++; if (d[i] === 0) vide++; }
            if (vide / n > 0.55) reveler();
        }
        function reveler() {
            if (fini) return;
            fini = true;
            canvas.classList.add('disparait');
            etat.gratte = true; ecrire('gramoGrattage', etat);
            if (lot.kermones) {
                gagner(lot.kermones);
                feu(lot.gros ? 160 : 60, '#FFD600');
                if (navigator.vibrate) navigator.vibrate(lot.gros ? [60, 40, 120] : 40);
                showToast('🎉 ' + lot.texte + (MODE_TEST ? ' (mode test : pas ajouté)' : ''));
            } else {
                showToast('Pas de chance aujourd’hui… à demain !');
            }
            contenu.querySelector('.jeu-consigne').textContent = 'C’est gratté ! Reviens demain pour une nouvelle carte.';
        }
        canvas.addEventListener('pointerdown', function(e) { gratte = true; dernier = null; canvas.setPointerCapture(e.pointerId); effacer(point(e)); });
        canvas.addEventListener('pointermove', function(e) { if (gratte && !fini) effacer(point(e)); });
        canvas.addEventListener('pointerup', function() { gratte = false; if (!fini) verifier(); });
        canvas.addEventListener('pointercancel', function() { gratte = false; });
    }

    // ══════════════════════════════════════════════════════════
    // ATTRAPE LA STREET FOOD
    // Des plats tombent : attrape-les avec le panier (doigt, flèches
    // du clavier ou téléphone penché). Les piments font perdre une vie.
    // ══════════════════════════════════════════════════════════
    const OBJETS = [
        { e: '🍗', points: 1, poids: 22 }, { e: '🍌', points: 1, poids: 22 }, { e: '🥤', points: 1, poids: 18 },
        { e: '🍢', points: 2, poids: 12 }, { e: '🐟', points: 2, poids: 10 }, { e: '⭐', points: 5, poids: 3 },
        { e: '🌶️', points: 0, poids: 18, piment: true },
    ];
    const DUREE = 40;   // secondes

    function ouvrirAttrape() {
        const stats = lire('gramoAttrape', {});
        if (stats.date !== jourDuJour()) { stats.date = jourDuJour(); stats.parties = 0; }
        const restantes = Math.max(0, PARTIES_RECOMPENSEES - (stats.parties || 0));

        ouvrirFenetre('Attrape la street food',
            '<div class="attrape-haut"><span>Score <b id="atScore">0</b></span><span id="atVies">❤️❤️❤️</span><span><b id="atTemps">' + DUREE + '</b> s</span></div>' +
            '<div class="attrape-zone"><canvas id="atCanvas"></canvas>' +
            '<div class="attrape-accueil" id="atAccueil">' +
                '<p><b>Attrape un maximum de plats</b><br>Évite les piments 🌶️ : 3 piments et c’est fini !</p>' +
                '<p class="jeu-petit">Bouge le panier avec ton doigt, ou penche ton téléphone.<br>Record : <b>' + (stats.record || 0) + '</b> · ' +
                (restantes ? restantes + ' partie(s) récompensée(s) aujourd’hui' : 'Plus de gains aujourd’hui, mais tu peux jouer pour le plaisir') + '</p>' +
                '<button type="button" class="btn-primary" id="atJouer">Jouer</button>' +
            '</div></div>', arreter);

        const canvas = document.getElementById('atCanvas');
        const ctx = canvas.getContext('2d');
        const zone = canvas.parentElement;
        let L, H, dpr, panier, objets, score, vies, debut, prochain, boucle = null, enCours = false;
        let gyroBase = null, gyroVitesse = 0, toucheX = null, clavier = 0;

        function taille() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            L = zone.clientWidth; H = zone.clientHeight;
            canvas.width = L * dpr; canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        taille();
        panier = { x: L / 2, l: 74 };
        dessiner();

        function nouvelObjet() {
            const total = OBJETS.reduce(function(t, o) { return t + o.poids; }, 0);
            let x = Math.random() * total, o = OBJETS[0];
            for (let i = 0; i < OBJETS.length; i++) { x -= OBJETS[i].poids; if (x < 0) { o = OBJETS[i]; break; } }
            const temps = (performance.now() - debut) / 1000;
            objets.push({ o: o, x: 24 + Math.random() * (L - 48), y: -30, v: 140 + temps * 6 + Math.random() * 60, r: (Math.random() - 0.5) * 2 });
        }

        function dessiner() {
            ctx.clearRect(0, 0, L, H);
            // Le panier
            const y = H - 34;
            ctx.fillStyle = '#ff6b35';
            ctx.beginPath();
            ctx.moveTo(panier.x - panier.l / 2, y); ctx.lineTo(panier.x + panier.l / 2, y);
            ctx.lineTo(panier.x + panier.l / 2 - 9, y + 26); ctx.lineTo(panier.x - panier.l / 2 + 9, y + 26); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
            for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(panier.x + i * 16, y + 5); ctx.lineTo(panier.x + i * 14, y + 21); ctx.stroke(); }
            // Les objets qui tombent
            ctx.font = '34px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            (objets || []).forEach(function(b) {
                ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r * b.y / 200); ctx.fillText(b.o.e, 0, 0); ctx.restore();
            });
        }

        function majHaut() {
            document.getElementById('atScore').textContent = score;
            document.getElementById('atVies').textContent = '❤️'.repeat(vies) + '🤍'.repeat(3 - vies);
        }

        let avant = 0;
        function image(t) {
            if (!enCours) return;
            const dt = Math.min(0.05, (t - avant) / 1000); avant = t;
            const ecoule = (t - debut) / 1000;
            document.getElementById('atTemps').textContent = Math.max(0, Math.ceil(DUREE - ecoule));
            if (ecoule >= DUREE) return finir();

            // Le panier suit le doigt, les flèches ou l'inclinaison
            if (toucheX !== null) panier.x += (toucheX - panier.x) * Math.min(1, dt * 14);
            panier.x += (gyroVitesse * 520 + clavier * 420) * dt;
            panier.x = Math.max(panier.l / 2, Math.min(L - panier.l / 2, panier.x));

            if (t >= prochain) { nouvelObjet(); prochain = t + Math.max(260, 700 - ecoule * 12); }
            const yPanier = H - 34;
            for (let i = objets.length - 1; i >= 0; i--) {
                const b = objets[i];
                b.y += b.v * dt;
                if (b.y > yPanier - 8 && b.y < yPanier + 22 && Math.abs(b.x - panier.x) < panier.l / 2 + 8) {
                    objets.splice(i, 1);
                    if (b.o.piment) { vies--; if (navigator.vibrate) navigator.vibrate(80); zone.classList.remove('aie'); void zone.offsetWidth; zone.classList.add('aie'); }
                    else { score += b.o.points; if (navigator.vibrate) navigator.vibrate(10); }
                    majHaut();
                    if (vies <= 0) return finir();
                } else if (b.y > H + 30) {
                    objets.splice(i, 1);
                }
            }
            dessiner();
            boucle = requestAnimationFrame(image);
        }

        function jouer() {
            document.getElementById('atAccueil').hidden = true;
            objets = []; score = 0; vies = 3; gyroBase = null; gyroVitesse = 0;
            majHaut();
            debut = performance.now(); avant = debut; prochain = debut + 300;
            enCours = true;
            boucle = requestAnimationFrame(image);
        }

        function finir() {
            enCours = false;
            cancelAnimationFrame(boucle);
            const s = lire('gramoAttrape', {});
            if (s.date !== jourDuJour()) { s.date = jourDuJour(); s.parties = 0; }
            const recompensee = (s.parties || 0) < PARTIES_RECOMPENSEES;
            const record = score > (s.record || 0);
            s.parties = (s.parties || 0) + 1;
            if (record) s.record = score;
            ecrire('gramoAttrape', s);
            const gain = recompensee ? Math.min(GAIN_MAX_PARTIE, score) : 0;
            gagner(gain);
            if (record && score > 0) feu(90, '#ff6b35');
            const accueil = document.getElementById('atAccueil');
            accueil.innerHTML =
                '<p><b>' + (record && score > 0 ? '🏆 Nouveau record : ' : 'Partie terminée : ') + score + ' points</b></p>' +
                '<p class="jeu-petit">' + (gain ? '+' + gain + ' Kermones' + (MODE_TEST ? ' (mode test : pas ajoutées)' : '') : (recompensee ? 'Attrape au moins un plat pour gagner des Kermones' : 'Plus de gains aujourd’hui : reviens demain !')) + '</p>' +
                '<button type="button" class="btn-primary" id="atJouer">Rejouer</button>';
            accueil.hidden = false;
            accueil.querySelector('#atJouer').addEventListener('click', jouer);
        }

        function arreter() {
            enCours = false;
            cancelAnimationFrame(boucle);
            window.removeEventListener('deviceorientation', gyro);
            window.removeEventListener('keydown', toucheBas);
            window.removeEventListener('keyup', toucheHaut);
            window.removeEventListener('resize', taille);
            document.removeEventListener('visibilitychange', pause);
        }

        // Commandes : doigt / souris
        function surDoigt(e) { const r = canvas.getBoundingClientRect(); toucheX = e.clientX - r.left; }
        canvas.addEventListener('pointerdown', function(e) { surDoigt(e); canvas.setPointerCapture(e.pointerId); });
        canvas.addEventListener('pointermove', function(e) { if (e.buttons || e.pointerType !== 'mouse') surDoigt(e); });
        canvas.addEventListener('pointerup', function() { toucheX = null; });
        // Commandes : téléphone penché (on part de la position où tu le tiens)
        function gyro(e) {
            if (e.gamma == null || !enCours) return;
            if (gyroBase === null) gyroBase = e.gamma;
            const ecart = e.gamma - gyroBase;
            gyroVitesse = Math.abs(ecart) < 3 ? 0 : Math.max(-1, Math.min(1, ecart / 22));
        }
        window.addEventListener('deviceorientation', gyro);
        // Commandes : flèches du clavier (ordinateur)
        function toucheBas(e) { if (e.key === 'ArrowLeft') clavier = -1; if (e.key === 'ArrowRight') clavier = 1; }
        function toucheHaut(e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') clavier = 0; }
        window.addEventListener('keydown', toucheBas);
        window.addEventListener('keyup', toucheHaut);
        window.addEventListener('resize', taille);
        // L'appli passe en arrière-plan : la partie s'arrête proprement
        function pause() { if (document.hidden && enCours) finir(); }
        document.addEventListener('visibilitychange', pause);

        document.getElementById('atJouer').addEventListener('click', function() {
            // iPhone : le gyroscope demande une autorisation
            if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
                DeviceOrientationEvent.requestPermission().catch(function() {});
            }
            jouer();
        });
        if (moinsAnim) { /* le jeu reste jouable : rien de décoratif à couper */ }
    }

    // ---------- Démarrage ----------
    dessinerSalle();
    progressionServeur();
    document.addEventListener('serveur:profil', progressionServeur);
    document.addEventListener('commande:payee', function() {
        progression.commandes += 1;   // en attendant la réponse du serveur
        setTimeout(progressionServeur, 1500);
        dessinerSalle();
    });
})();
