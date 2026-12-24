// ══════════════════════════════════════════════════════════════
// EFFETS SPÉCIAUX
//   1. Ambiance « Maquis la nuit » : après 19 h (et avant 6 h), l'app passe en sombre avec des néons
//   2. Écran « NIVEAU SUPÉRIEUR ! » quand le joueur change de palier (Bronze → Argent → Or)
// Chargé tôt (dans le <head>) pour que l'ambiance soit posée avant le premier affichage : pas de flash blanc.
// ══════════════════════════════════════════════════════════════

// ---------- 1. Ambiance jour / nuit ----------
const AMBIANCE = (function() {
    const CLE = 'gramo-ambiance';   // 'auto' | 'jour' | 'nuit'
    function lire() {
        try { return localStorage.getItem(CLE) || 'auto'; } catch (e) { return 'auto'; }
    }
    function estNuit() {
        const choix = lire();
        if (choix !== 'auto') return choix === 'nuit';
        const h = new Date().getHours();
        return h >= 19 || h < 6;
    }
    function appliquer() {
        const nuit = estNuit();
        document.documentElement.classList.toggle('nuit', nuit);
        // La barre du téléphone prend la couleur de l'ambiance
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', nuit ? '#120c09' : '#FF6B2B');
    }
    function choisir(valeur) {
        try { localStorage.setItem(CLE, valeur); } catch (e) {}
        appliquer();
    }
    appliquer();
    document.addEventListener('DOMContentLoaded', appliquer);   // la balise theme-color est plus bas dans la page
    setInterval(appliquer, 60000);   // à 19 h pile, la nuit tombe toute seule
    return { lire: lire, choisir: choisir, estNuit: estNuit };
})();

// ---------- 2. Écran « NIVEAU SUPÉRIEUR ! » ----------
document.addEventListener('joueur:palier', function(e) {
    const palier = e.detail.palier;
    const MEDAILLES = { Bronze: '🥉', Argent: '🥈', Or: '🥇' };
    const moinsAnim = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Petit délai : on laisse d'abord s'afficher la confirmation de commande
    setTimeout(function() {
        const fond = document.createElement('div');
        fond.className = 'niveau-up palier-' + palier.toLowerCase();
        fond.setAttribute('role', 'dialog');
        fond.setAttribute('aria-label', 'Niveau supérieur : ' + palier);
        let avatar = '';
        try {
            if (typeof dessinerAvatar === 'function' && typeof avatarPerso !== 'undefined') {
                avatar = dessinerAvatar(avatarPerso, { cadrage: 'entier', sansFond: true, geste: moinsAnim ? null : 'une' });
            }
        } catch (err) {}
        fond.innerHTML =
            '<div class="niveau-rayons" aria-hidden="true"></div>' +
            '<div class="niveau-carte">' +
                '<p class="niveau-sur">NIVEAU SUPÉRIEUR !</p>' +
                '<div class="niveau-scene">' +
                    '<span class="niveau-avatar" aria-hidden="true">' + avatar + '</span>' +
                    '<span class="niveau-medaille" aria-hidden="true">' + (MEDAILLES[palier] || '🏅') + '</span>' +
                '</div>' +
                '<p class="niveau-nom">Tu passes <b>' + palier + '</b></p>' +
                '<p class="niveau-texte">Continue de manger bon : de nouvelles récompenses t\'attendent 🔥</p>' +
                '<button type="button" class="btn-primary niveau-ok">Trop bien ! 🎉</button>' +
            '</div>';
        document.body.appendChild(fond);
        document.body.classList.add('sans-defilement');
        const bouton = fond.querySelector('.niveau-ok');
        bouton.focus();

        // Pluie de confettis aux couleurs GRAMO
        if (!moinsAnim) {
            const couleurs = ['#ff6b35', '#ffd600', '#00c853', '#e53935', '#2d9cdb', '#ffffff'];
            for (let i = 0; i < 70; i++) {
                const c = document.createElement('i');
                c.className = 'niveau-confetti';
                c.style.left = Math.random() * 100 + 'vw';
                c.style.background = couleurs[i % couleurs.length];
                c.style.animationDelay = (Math.random() * 1.2) + 's';
                c.style.animationDuration = (2.2 + Math.random() * 1.8) + 's';
                c.style.setProperty('--derive', (Math.random() * 160 - 80) + 'px');
                fond.appendChild(c);
            }
        }
        // Petite fanfare en code, si le son est activé
        let son = '0';
        try { son = localStorage.getItem('gramo-son'); } catch (err) {}
        if (son === '1') {
            try {
                const ac = new (window.AudioContext || window.webkitAudioContext)();
                [523, 659, 784, 1047].forEach(function(f, i) {
                    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.13;
                    o.type = 'square'; o.frequency.value = f;
                    g.gain.setValueAtTime(0.0001, t);
                    g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
                    g.gain.exponentialRampToValueAtTime(0.0001, t + (i === 3 ? 0.6 : 0.16));
                    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.65);
                });
            } catch (err) {}
        }
        if (navigator.vibrate) { try { navigator.vibrate([30, 60, 30, 60, 80]); } catch (err) {} }

        function fermer() {
            fond.classList.add('part');
            document.body.classList.remove('sans-defilement');
            setTimeout(function() { fond.remove(); }, 350);
            document.removeEventListener('keydown', echap);
        }
        function echap(ev) { if (ev.key === 'Escape') fermer(); }
        bouton.addEventListener('click', fermer);
        document.addEventListener('keydown', echap);
    }, 900);
});

// ---------- 3. Les blocs arrivent en rebondissant quand on fait défiler ----------
// Chaque titre ou carte apparaît la première fois qu'il entre à l'écran, avec un petit rebond « dessin animé ».
document.addEventListener('DOMContentLoaded', function() {
    const moinsAnim = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (moinsAnim || !('IntersectionObserver' in window)) return;
    const CIBLES = '.ecran > section > h2, .card, .truck-card, .tier, .avatar-option, .jeu-carte, .roue-stat, ' +
                   '.stamp-card, .points-card, .classement-ligne, .profil-carte, .stat-box, .truck-entree, .cta, .avatar-card';
    document.documentElement.classList.add('rebonds');   // sans JavaScript, rien n'est caché
    const obs = new IntersectionObserver(function(entrees) {
        entrees.forEach(function(e) {
            if (!e.isIntersecting) return;
            e.target.classList.add('rebond-vu');
            obs.unobserve(e.target);
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    function preparer() {
        document.querySelectorAll(CIBLES).forEach(function(el) {
            if (el.classList.contains('rebond-pret')) return;
            // Les cartes d'une même rangée arrivent l'une après l'autre
            const rang = Array.prototype.indexOf.call(el.parentElement.children, el) % 6;
            el.style.setProperty('--rebond-delai', (rang * 70) + 'ms');
            el.classList.add('rebond-pret');
            obs.observe(el);
        });
    }
    preparer();
    // Certaines cartes sont dessinées plus tard (classement, profil…) : on les prépare quand l'écran s'affiche
    document.addEventListener('ecran:affiche', function() { setTimeout(preparer, 50); });
    // Sécurité : si un bloc n'a toujours pas été vu au bout de 4 s alors qu'il est à l'écran, on le montre
    setTimeout(function() {
        document.querySelectorAll('.rebond-pret:not(.rebond-vu)').forEach(function(el) {
            const r = el.getBoundingClientRect();
            if (r.top < innerHeight && r.bottom > 0) el.classList.add('rebond-vu');
        });
    }, 4000);
});

// ---------- 4. Effet ressort au défilement (téléphone seulement) ----------
// On mesure la vitesse de défilement à chaque image, et on la donne au CSS (--ressort) :
// les cartes « traînent » un peu derrière le doigt, puis reviennent en rebondissant quand on s'arrête.
(function() {
    const tactile = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches;
    const moinsAnim = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!tactile || moinsAnim) return;
    const racine = document.documentElement;
    racine.classList.add('ressorts');
    let dernierY = window.scrollY, valeur = 0, attente = false, arret = null;

    function mesurer() {
        attente = false;
        const y = window.scrollY, vitesse = y - dernierY;   // pixels parcourus depuis la dernière image
        dernierY = y;
        // On défile vers le bas → les cartes restent un peu en bas (décalage positif), et inversement
        const cible = Math.max(-12, Math.min(12, vitesse * 0.45));
        if (Math.abs(cible - valeur) >= 1) { valeur = Math.round(cible); racine.style.setProperty('--ressort', valeur + 'px'); }
        clearTimeout(arret);
        arret = setTimeout(function() { valeur = 0; racine.style.setProperty('--ressort', '0px'); }, 90);   // on s'arrête : retour en rebond
    }
    window.addEventListener('scroll', function() {
        if (document.body.classList.contains('sans-animations') || attente) return;
        attente = true;
        requestAnimationFrame(mesurer);
    }, { passive: true });
})();
