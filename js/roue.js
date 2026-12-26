// ROUE DES DÉFIS v2 : tirage pondéré (cases rares), tours limités par jour, série de jours,
// sons, vibrations, confettis, chrono, coupons et historique.

// ══════════════════════════════
// LES DÉFIS
// ══════════════════════════════
// poids : plus il est grand, plus la case est large (et donc fréquente)
// gain : { kermones: n } | { coupon: 'nom' } | { repas: true } | { rejoue: true }
// chrono : durée du défi en secondes (0 = pas de chrono)
const DEFIS = [
    { emoji: '💃', court: 'Afro Dance', titre: 'Afro Dance', desc: 'Danse 30 secondes sur le son qu’on choisit !', couleur: '#FF6B2B', poids: 10, niveau: 'moyen', chrono: 30, gain: { kermones: 150 } },
    { emoji: '🎤', court: 'Freestyle', titre: 'Freestyle GRAMO', desc: 'Invente un slogan pour GRAMO en 10 secondes !', couleur: '#8B5CF6', poids: 12, niveau: 'facile', chrono: 10, gain: { kermones: 80 } },
    { emoji: '🌶️', court: 'Piment', titre: 'Piment Challenge', desc: 'Mange le plat le plus pimenté du menu sans boire !', couleur: '#E53935', poids: 8, niveau: 'difficile', chrono: 0, gain: { coupon: 'Boisson offerte' } },
    { emoji: '🎭', court: 'Mime Food', titre: 'Mime Food', desc: 'Mime un plat : tes potes ont 30 secondes pour deviner !', couleur: '#00D166', poids: 12, niveau: 'facile', chrono: 30, gain: { kermones: 100 } },
    { emoji: '🏆', court: 'JACKPOT', titre: 'JACKPOT GRAMO', desc: 'Rien à faire : ton prochain repas est offert !', couleur: '#FFD600', poids: 2, niveau: 'rare', chrono: 0, gain: { repas: true } },
    { emoji: '⚡', court: 'Speed', titre: 'Speed Crispy', desc: 'Termine ton plat en moins de 60 secondes !', couleur: '#F9A825', poids: 6, niveau: 'difficile', chrono: 60, gain: { coupon: 'Dessert offert' } },
    { emoji: '🧠', court: 'Quiz', titre: 'Quiz street food', desc: 'Cite 5 plats ivoiriens en 15 secondes !', couleur: '#2962FF', poids: 10, niveau: 'moyen', chrono: 15, gain: { kermones: 120 } },
    { emoji: '👁️', court: 'Blind', titre: 'Blind Taste', desc: 'Devine la boisson les yeux bandés !', couleur: '#00ACC1', poids: 8, niveau: 'moyen', chrono: 0, gain: { coupon: 'Boisson offerte' } },
    { emoji: '🔁', court: 'Rejoue', titre: 'Rejoue !', desc: 'La roue t’offre un tour gratuit.', couleur: '#455A64', poids: 4, niveau: 'bonus', chrono: 0, gain: { rejoue: true } },
    { emoji: '📸', court: 'Pose', titre: 'Pose Legendary', desc: 'Prends la pose la plus stylée devant le truck !', couleur: '#FF4E8B', poids: 12, niveau: 'facile', chrono: 0, gain: { kermones: 60 } },
    { emoji: '🗣️', court: 'Nouchi', titre: 'Commande en nouchi', desc: 'Passe ta prochaine commande 100 % en nouchi !', couleur: '#6D4C41', poids: 10, niveau: 'facile', chrono: 0, gain: { kermones: 80 } },
    { emoji: '🎲', court: 'Mystère', titre: 'Menu Mystère', desc: 'Commande les yeux fermés : surprise garantie !', couleur: '#1A1A2E', poids: 8, niveau: 'moyen', chrono: 0, gain: { kermones: 200 } },
];

const NIVEAUX = {
    facile: { nom: 'Facile', couleur: '#00D166' }, moyen: { nom: 'Moyen', couleur: '#F9A825' },
    difficile: { nom: 'Difficile', couleur: '#E53935' }, rare: { nom: '✨ Rare', couleur: '#B8860B' }, bonus: { nom: 'Bonus', couleur: '#455A64' },
};

const TOURS_PAR_JOUR = 3;
const PRIX_TOUR_BONUS = 50;   // Kermones
const CLE_ROUE = 'gramo-roue';
const POINTEUR = 1.5 * Math.PI;          // la flèche est en haut (angle canvas 3π/2)
const TOUR = 2 * Math.PI;
const MOINS_ANIM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Angles de chaque case, proportionnels aux poids
const POIDS_TOTAL = DEFIS.reduce(function(t, d) { return t + d.poids; }, 0);
(function() {
    let a = 0;
    DEFIS.forEach(function(d) {
        d.debut = a;
        a += (d.poids / POIDS_TOTAL) * TOUR;
        d.fin = a;
    });
})();

// ══════════════════════════════
// ÉTAT SAUVEGARDÉ (tours du jour, série, historique, coupons)
// ══════════════════════════════
function aujourdhui(decalage) {
    const d = new Date();
    d.setDate(d.getDate() + (decalage || 0));
    return d.toISOString().slice(0, 10);   // "2026-12-04"
}

function chargerRoue() {
    let e;
    try { e = JSON.parse(localStorage.getItem(CLE_ROUE)); } catch (err) { e = null; }
    e = Object.assign({ jour: '', tours: TOURS_PAR_JOUR, dernierJour: '', serie: 0, historique: [], coupons: [], son: true }, e || {});
    if (e.jour !== aujourdhui()) { e.jour = aujourdhui(); e.tours = TOURS_PAR_JOUR; }   // nouveau jour : tours rechargés
    if (e.dernierJour && e.dernierJour !== aujourdhui() && e.dernierJour !== aujourdhui(-1)) e.serie = 0;   // série cassée
    return e;
}

let roue = chargerRoue();
function sauverRoue() {
    try { localStorage.setItem(CLE_ROUE, JSON.stringify(roue)); } catch (err) { /* pas de sauvegarde possible */ }
}

// Bonus de série : +10 % par jour consécutif, plafonné à ×2
function bonusSerie() { return Math.min(2, 1 + Math.max(0, roue.serie - 1) * 0.1); }

// ══════════════════════════════
// SONS (Web Audio : générés par le code, aucun fichier à charger)
// ══════════════════════════════
let audio = null;
function son(freq, duree, type, volume) {
    if (!roue.son) return;
    try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = type || 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(volume || 0.05, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duree);
        osc.connect(gain).connect(audio.destination);
        osc.start();
        osc.stop(audio.currentTime + duree);
    } catch (err) { /* son indisponible */ }
}
function jingle(rare) {
    const notes = rare ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
    notes.forEach(function(f, i) { setTimeout(function() { son(f, 0.18, 'triangle', 0.08); }, i * 110); });
}
// Vibration : seulement après un vrai geste de l'utilisateur (sinon le navigateur refuse)
function vibrer(motif) {
    if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(motif);
}

// ══════════════════════════════
// DESSIN DE LA ROUE
// ══════════════════════════════
const wheelCanvas = document.getElementById('wheelCanvas');

if (wheelCanvas) {
    const TAILLE = 320;
    const ctx = wheelCanvas.getContext('2d');
    const ratio = window.devicePixelRatio || 1;
    wheelCanvas.width = TAILLE * ratio;
    wheelCanvas.height = TAILLE * ratio;
    wheelCanvas.style.width = TAILLE + 'px';
    wheelCanvas.style.height = TAILLE + 'px';
    ctx.scale(ratio, ratio);

    const cx = TAILLE / 2, cy = TAILLE / 2 + 6;
    const R = 134;                 // rayon des cases
    let angle = 0;                 // rotation actuelle de la roue
    let tourne = false;
    let clapet = 0;                // inclinaison de la flèche (elle "claque" à chaque case)
    let derniereCase = -1;
    let defiActuel = null;
    let tourServeur = null;        // numéro du tour dans la base (null = tirage local)

    function eclaircir(hex, f) {
        const n = parseInt(hex.slice(1), 16);
        const c = function(v) { return Math.round(v + (255 - v) * f); };
        return 'rgb(' + c(n >> 16) + ',' + c((n >> 8) & 255) + ',' + c(n & 255) + ')';
    }

    // Index de la case sous la flèche pour une rotation donnée
    function caseSous(rot) {
        const a = (((POINTEUR - rot) % TOUR) + TOUR) % TOUR;
        return DEFIS.findIndex(function(d) { return a >= d.debut && a < d.fin; });
    }

    function dessiner(temps) {
        ctx.clearRect(0, 0, TAILLE, TAILLE);

        // Anneau extérieur + ampoules qui clignotent
        ctx.beginPath();
        ctx.arc(cx, cy, R + 16, 0, TOUR);
        ctx.fillStyle = '#1a1a1a';
        ctx.fill();
        const nb = 20;
        for (let i = 0; i < nb; i++) {
            const a = (i / nb) * TOUR;
            const allumee = tourne ? (Math.floor(temps / 90) + i) % 2 === 0 : (Math.floor(temps / 600) + i) % 2 === 0;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * (R + 8), cy + Math.sin(a) * (R + 8), 3.6, 0, TOUR);
            ctx.fillStyle = allumee ? '#FFE066' : '#7a5c00';
            ctx.shadowColor = allumee ? '#FFD600' : 'transparent';
            ctx.shadowBlur = allumee ? 8 : 0;
            ctx.fill();
        }
        ctx.shadowBlur = 0;

        // Les cases
        DEFIS.forEach(function(d, i) {
            const a0 = angle + d.debut, a1 = angle + d.fin;
            const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, R);
            grad.addColorStop(0, eclaircir(d.couleur, 0.35));
            grad.addColorStop(1, d.couleur);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, R, a0, a1);
            ctx.closePath();
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.85)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Emoji + nom, écrits le long du rayon
            const milieu = (a0 + a1) / 2;
            const largeur = d.fin - d.debut;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(milieu);
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.font = (largeur < 0.2 ? 15 : 20) + 'px serif';
            ctx.fillText(d.emoji, R - 10, 1);
            if (largeur >= 0.2) {
                ctx.font = 'bold 10.5px Poppins, Arial, sans-serif';
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = 'rgba(0,0,0,0.45)';
                ctx.lineWidth = 3;
                ctx.strokeText(d.court, R - 36, 1);
                ctx.fillText(d.court, R - 36, 1);
            }
            ctx.restore();
        });

        // Moyeu central
        ctx.beginPath();
        ctx.arc(cx, cy, 30, 0, TOUR);
        ctx.fillStyle = '#1a1a1a';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#FFD600';
        ctx.stroke();
        ctx.fillStyle = '#FFD600';
        ctx.font = 'bold 11px Poppins, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('GRAMO', cx, cy);

        // La flèche (en haut), qui s'incline quand elle tape une séparation
        ctx.save();
        ctx.translate(cx, cy - R - 18);
        ctx.rotate(clapet);
        ctx.beginPath();
        ctx.moveTo(-13, -6);
        ctx.lineTo(13, -6);
        ctx.lineTo(0, 22);
        ctx.closePath();
        ctx.fillStyle = '#E53935';
        ctx.shadowColor = 'rgba(0,0,0,0.35)';
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.restore();
    }

    // Boucle d'animation : tourne seulement quand la roue est visible (économie de batterie)
    let visible = false;
    let boucle = null;
    function animer(temps) {
        clapet *= 0.82;   // la flèche revient doucement au centre
        dessiner(temps);
        boucle = (visible || tourne) ? requestAnimationFrame(animer) : null;
    }
    new IntersectionObserver(function(entrees) {
        visible = entrees[0].isIntersecting;
        if (visible && !boucle) boucle = requestAnimationFrame(animer);
    }).observe(wheelCanvas);
    dessiner(0);

    // ══════════════════════════════
    // INTERFACE
    // ══════════════════════════════
    const spinBtn = document.getElementById('spinBtn');
    const resultat = document.getElementById('defiResult');
    const sonBtn = document.getElementById('roueSonBtn');

    function majInterface() {
        document.getElementById('roueTours').textContent = roue.tours;
        document.getElementById('roueSerie').textContent = roue.serie;
        document.getElementById('roueBonus').textContent = '×' + bonusSerie().toFixed(1).replace('.0', '');
        spinBtn.textContent = roue.tours > 0
            ? '🎡 Tourner la roue (' + roue.tours + ' gratuit' + (roue.tours > 1 ? 's' : '') + ')'
            : '🎡 Tour bonus (' + PRIX_TOUR_BONUS + ' Kermones)';
        sonBtn.textContent = roue.son ? '🔊' : '🔇';

        document.getElementById('roueHistorique').innerHTML = roue.historique.length
            ? roue.historique.map(function(h) {
                return '<li><span>' + h.emoji + ' ' + h.titre + '</span><b class="' + (h.ok ? 'ok' : 'ko') + '">' + h.texte + '</b></li>';
            }).join('')
            : '<li class="vide">Aucun défi pour l’instant.</li>';
        document.getElementById('roueCoupons').innerHTML = roue.coupons.length
            ? roue.coupons.map(function(c) { return '<li><span>🎟️ ' + c.nom + '</span><small>' + c.date + '</small></li>'; }).join('')
            : '<li class="vide">Gagne des défis pour obtenir des coupons.</li>';
    }

    function noterHistorique(d, ok, texte) {
        roue.historique.unshift({ emoji: d.emoji, titre: d.titre, ok: ok, texte: texte });
        roue.historique = roue.historique.slice(0, 6);
        sauverRoue();
        majInterface();
    }

    sonBtn.addEventListener('click', function() {
        roue.son = !roue.son;
        sauverRoue();
        majInterface();
    });

    // ── Lancer la roue ──
    spinBtn.addEventListener('click', async function() {
        if (tourne || spinBtn.disabled) return;
        const bonus = roue.tours <= 0;
        if (bonus && joueur.kermones < PRIX_TOUR_BONUS) {
            showToast('Plus de tours gratuits aujourd’hui. Reviens demain, ou gagne ' + PRIX_TOUR_BONUS + ' Kermones !');
            return;
        }

        // Les lots (coupons, repas offert) valent de l'argent : c'est la BASE qui tire au sort,
        // sinon on pourrait se les offrir en modifiant le téléphone.
        let tire = null;
        tourServeur = null;
        if (SERVEUR.echec) { showToast('📴 La roue a besoin d’internet pour enregistrer tes gains.'); return; }
        if (SERVEUR.actif) {
            if (!exigerCompte('Crée ton compte pour tourner la roue 🎡')) return;
            spinBtn.disabled = true;
            const r = await SERVEUR.client.rpc('tourner_roue', { p_bonus: bonus });
            spinBtn.disabled = false;
            if (r.error && r.error.code !== 'PGRST202') {   // PGRST202 : fonction pas encore installée → tirage local
                showToast('🎡 ' + SERVEUR.messageErreur(r.error));
                SERVEUR.chargerRecompenses();
                return;
            }
            if (r.data) {
                tourServeur = r.data.tour;
                tire = DEFIS.find(function(d) { return d.court === r.data.defi; });
            }
        }

        if (!bonus) {
            roue.tours -= 1;
        } else {
            ajouterKermones(-PRIX_TOUR_BONUS);
        }

        // Série de jours : on la compte au premier tour de la journée
        if (roue.dernierJour !== aujourdhui()) {
            roue.serie = roue.dernierJour === aujourdhui(-1) ? roue.serie + 1 : 1;
            roue.dernierJour = aujourdhui();
        }
        sauverRoue();
        majInterface();
        fermerResultat();

        // 1) On tire le défi au sort (pondéré), 2) on calcule l'angle pour qu'il s'arrête dessus
        let tirage = Math.random() * POIDS_TOTAL;
        const gagnant = tire || DEFIS.find(function(d) { tirage -= d.poids; return tirage < 0; }) || DEFIS[0];
        const dansLaCase = gagnant.debut + (gagnant.fin - gagnant.debut) * (0.15 + Math.random() * 0.7);
        const depart = angle;
        const tours = MOINS_ANIM ? 1 : 6 + Math.floor(Math.random() * 3);
        const arrivee = depart + tours * TOUR + ((((POINTEUR - dansLaCase) - depart) % TOUR) + TOUR) % TOUR;
        const duree = MOINS_ANIM ? 1200 : 4800;
        const debut = performance.now();

        tourne = true;
        spinBtn.disabled = true;
        derniereCase = caseSous(angle);
        if (!boucle) boucle = requestAnimationFrame(animer);

        function etape(maintenant) {
            const p = Math.min((maintenant - debut) / duree, 1);
            const ease = 1 - Math.pow(1 - p, 4);   // démarre vite, ralentit longtemps
            angle = depart + (arrivee - depart) * ease;

            const ici = caseSous(angle);
            if (ici !== derniereCase) {            // on passe une séparation : clac !
                derniereCase = ici;
                clapet = -0.45;
                son(1400, 0.03, 'square', 0.03);
            }
            if (p < 1) {
                requestAnimationFrame(etape);
            } else {
                angle = arrivee % TOUR;
                tourne = false;
                spinBtn.disabled = false;
                afficherResultat(gagnant);
            }
        }
        requestAnimationFrame(etape);
    });

    // ── Résultat ──
    function texteGain(d) {
        const g = d.gain;
        if (g.kermones) {
            const n = Math.round(g.kermones * bonusSerie());
            return '+' + n + ' Kermones' + (bonusSerie() > 1 ? ' (bonus série ×' + bonusSerie().toFixed(1) + ')' : '');
        }
        if (g.coupon) return '🎟️ Coupon : ' + g.coupon;
        if (g.repas) return '🎁 Repas offert !';
        return '🔁 +1 tour gratuit';
    }

    function afficherResultat(d) {
        defiActuel = d;
        const niv = NIVEAUX[d.niveau];
        document.getElementById('defiBadge').textContent = niv.nom;
        document.getElementById('defiBadge').style.background = niv.couleur;
        document.getElementById('defiEmoji').textContent = d.emoji;
        document.getElementById('defiTitle').textContent = d.titre;
        document.getElementById('defiDesc').textContent = d.desc;
        document.getElementById('defiGain').textContent = texteGain(d);
        resultat.style.borderColor = d.couleur;

        const auto = d.gain.repas || d.gain.rejoue;   // pas de défi à relever
        document.getElementById('defiReussiBtn').hidden = auto;
        document.getElementById('defiRateBtn').hidden = auto;
        document.getElementById('defiOkBtn').hidden = !auto;
        document.getElementById('defiChronoBtn').hidden = !d.chrono;
        document.getElementById('defiChronoBtn').textContent = '⏱ Lancer le chrono (' + d.chrono + ' s)';
        document.getElementById('defiChrono').hidden = true;

        resultat.classList.add('show');
        resultat.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        jingle(d.niveau === 'rare');
        vibrer(d.niveau === 'rare' ? [40, 60, 40, 60, 120] : [30]);
        confettis(d.niveau === 'rare' ? 180 : 70, d.couleur);

        if (d.gain.repas) {
            if (tourServeur) SERVEUR.chargerRecompenses(); else ajouterRepasOffert();
            noterHistorique(d, true, 'Repas offert');
        }
        if (d.gain.rejoue) {
            roue.tours += 1;
            if (tourServeur) SERVEUR.chargerRecompenses();
            noterHistorique(d, true, '+1 tour');
        }
    }

    function fermerResultat() {
        resultat.classList.remove('show');
        arreterChrono();
    }

    // Chrono du défi (anneau qui se vide)
    let minuteur = null;
    function arreterChrono() { clearInterval(minuteur); minuteur = null; }
    document.getElementById('defiChronoBtn').addEventListener('click', function() {
        if (!defiActuel) return;
        const total = defiActuel.chrono;
        let reste = total;
        const zone = document.getElementById('defiChrono');
        const cercle = zone.querySelector('.chrono-anneau');
        const texte = zone.querySelector('.chrono-texte');
        const tour = 2 * Math.PI * 34;
        zone.hidden = false;
        this.hidden = true;
        arreterChrono();
        const maj = function() {
            texte.textContent = reste;
            cercle.style.strokeDashoffset = tour * (1 - reste / total);
            cercle.style.stroke = reste <= 5 ? '#E53935' : '#FF6B2B';
        };
        maj();
        minuteur = setInterval(function() {
            reste -= 1;
            maj();
            if (reste <= 5 && reste > 0) son(880, 0.08, 'sine', 0.06);
            if (reste <= 0) {
                arreterChrono();
                texte.textContent = '⏰';
                son(440, 0.4, 'sawtooth', 0.06);
                vibrer([200, 100, 200]);
            }
        }, 1000);
    });

    document.getElementById('defiReussiBtn').addEventListener('click', async function() {
        const d = defiActuel;
        if (!d) return;
        defiActuel = null;   // évite de gagner deux fois
        if (d.gain.coupon && tourServeur) {   // le coupon est créé par la base
            const r = await SERVEUR.client.rpc('valider_defi', { p_tour: tourServeur });
            if (r.error) { defiActuel = d; showToast('⚠️ Coupon pas encore enregistré : ' + SERVEUR.messageErreur(r.error)); return; }
        }
        let message = '🔥 Défi réussi ! ';
        if (d.gain.kermones) {
            const n = Math.round(d.gain.kermones * bonusSerie());
            const r = ajouterKermones(n);
            message += '+' + n + ' Kermones';
            if (r.nouveauPalier) message += ' · 🏅 Palier ' + r.nouveauPalier + ' !';
            noterHistorique(d, true, '+' + n + ' K');
        } else if (d.gain.coupon) {
            if (tourServeur) {
                SERVEUR.chargerRecompenses();
            } else {
                roue.coupons.unshift({ nom: d.gain.coupon, date: new Date().toLocaleDateString('fr-FR') });
                roue.coupons = roue.coupons.slice(0, 8);
            }
            message += 'Coupon « ' + d.gain.coupon + ' » ajouté';
            noterHistorique(d, true, 'Coupon');
        }
        showToast(message);
        confettis(60, '#FFD600');
        fermerResultat();
    });

    document.getElementById('defiRateBtn').addEventListener('click', function() {
        const d = defiActuel;
        if (!d) return;
        defiActuel = null;
        ajouterKermones(10);   // petit lot de consolation
        noterHistorique(d, false, '+10 K');
        showToast('😅 Raté… +10 Kermones de consolation. Retente ta chance !');
        fermerResultat();
    });

    document.getElementById('defiOkBtn').addEventListener('click', function() {
        defiActuel = null;
        fermerResultat();
    });

    majInterface();
    window.majRoue = majInterface;   // utilisé par le panier quand un coupon est consommé
}

// ══════════════════════════════
// CONFETTIS (canvas plein écran, supprimé à la fin)
// ══════════════════════════════
function confettis(nombre, couleurPrincipale) {
    if (MOINS_ANIM) return;
    const c = document.createElement('canvas');
    c.className = 'confettis';
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    document.body.appendChild(c);
    const x = c.getContext('2d');
    const couleurs = [couleurPrincipale, '#FFD600', '#FF6B2B', '#00D166', '#2962FF', '#FF4E8B'];
    const morceaux = [];
    for (let i = 0; i < nombre; i++) {
        morceaux.push({
            x: c.width / 2, y: c.height * 0.45,
            vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 4,
            r: Math.random() * TOUR, vr: (Math.random() - 0.5) * 0.4,
            t: 5 + Math.random() * 6, coul: couleurs[i % couleurs.length],
        });
    }
    const debut = performance.now();
    (function frame(m) {
        const age = m - debut;
        x.clearRect(0, 0, c.width, c.height);
        x.globalAlpha = Math.max(0, 1 - age / 2600);
        morceaux.forEach(function(p) {
            p.vy += 0.35; p.vx *= 0.99;
            p.x += p.vx; p.y += p.vy; p.r += p.vr;
            x.save();
            x.translate(p.x, p.y);
            x.rotate(p.r);
            x.fillStyle = p.coul;
            x.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2);
            x.restore();
        });
        if (age < 2600) requestAnimationFrame(frame); else c.remove();
    })(debut);
}
