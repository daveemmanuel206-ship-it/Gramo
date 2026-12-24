// ══════════════════════════════════════════════════════════════
// LE COMPTOIR : une autre façon de commander, comme au food truck.
// Les plats sont posés sur le comptoir ; on en touche un, ton avatar te le sert
// et il glisse sur « Ton plateau », où l'addition et les Kermones montent en direct.
// On réutilise le panier de menu.js (panier, changerQuantite, prixFinal…) :
// les prix restent recalculés par la base au moment de payer.
// ══════════════════════════════════════════════════════════════
(function() {
    const menu = document.getElementById('menu');
    const zone = document.getElementById('comptoir');
    if (!menu || !zone) return;

    const catsEl = document.getElementById('cptCats');
    const plancheEl = document.getElementById('cptPlanche');
    const platsEl = document.getElementById('cptPlats');
    const plateauEl = document.getElementById('cptPlateau');
    const totalEl = document.getElementById('cptTotal');
    const kEl = document.getElementById('cptK');
    const commanderBtn = document.getElementById('cptCommander');
    const avatarEl = document.getElementById('cptAvatar');
    const bulleEl = document.getElementById('cptBulle');
    const moinsAnim = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Les rayons du comptoir (les mêmes listes que le menu classique)
    const RAYONS = [
        { id: 'promotions', titre: '🔥 Promos' },
        { id: 'combos', titre: '🍱 Combos' },
        { id: 'plats', titre: '🍽️ D’ici' },
        { id: 'monde', titre: '🌍 Monde' },
        { id: 'boissons', titre: '🥤 Boissons' },
        { id: 'desserts', titre: '🍰 Desserts' },
        { id: 'alcool', titre: '🍺 Alcool' },
    ];
    let rayon = 'plats';

    // ---------- Choix de l'affichage : Comptoir ou Liste ----------
    const CLE_VUE = 'gramo-vue-menu';
    function choisirVue(vue) {
        menu.classList.toggle('mode-comptoir', vue === 'comptoir');
        menu.querySelectorAll('[data-vue]').forEach(function(b) { b.setAttribute('aria-pressed', b.dataset.vue === vue); });
        try { localStorage.setItem(CLE_VUE, vue); } catch (e) {}
        if (vue === 'comptoir') { dessinerPlanche(); majPlateau(); dessinerServeur(); }
    }
    menu.querySelector('.vue-menu').addEventListener('click', function(e) {
        const b = e.target.closest('[data-vue]');
        if (b) choisirVue(b.dataset.vue);
    });

    // ---------- Le serveur : ton avatar derrière le comptoir ----------
    let gesteEnCours = null;
    function dessinerServeur(geste) {
        if (typeof dessinerAvatar !== 'function' || typeof avatarPerso === 'undefined') return;
        try { avatarEl.innerHTML = dessinerAvatar(avatarPerso, { sansFond: true, geste: geste || (moinsAnim ? null : 'vie') }); } catch (e) {}
    }
    function serveurSert() {
        if (moinsAnim || gesteEnCours) return;
        dessinerServeur('une');
        gesteEnCours = setTimeout(function() { gesteEnCours = null; dessinerServeur(); }, 1600);
    }
    // Ce que dit ton avatar quand il te sert ({p} = le nom du plat), à la sauce d'Abidjan
    const PHRASES = [
        'Et un {p}, un ! On est dans ça 🔥',
        'Ah toi tu connais les choses dèh ! 😎',
        '{p} là, c\'est doux même ! 😋',
        'Y a pas drap, ça arrive tout chaud ! 🚀',
        'Mon môgô, tu es dans le bon ! 💪',
        '{p} ? Ça va te gâter ! 🤤',
        'C\'est enjaillement aujourd\'hui ! 🎉',
        'On est ensemble ! Ton {p} est servi 🍽️',
        'Choix de boss, faut pas fatiguer ! 👑',
        '{p} là, même ta maman va demander 😂',
    ];
    // La relance propose ce qui MANQUE sur le plateau (pour aller vers le COMBO)
    function relance() {
        const cats = Object.keys(panier).map(function(id) { const p = trouverPlat(id); return p && p.cat; });
        if (!cats.includes('boissons')) return auHasard(['On ajoute un petit bissap ? 🥤', 'Faut pas manger sec dèh, prends une boisson 🥤']);
        if (!cats.includes('desserts')) return auHasard(['Tu laisses le dessert comme ça ? 🍰', 'Un petit dégué pour finir ? 😏']);
        if (!cats.includes('plats') && !cats.includes('monde') && !cats.includes('combos')) return 'Et le plat principal alors ? 🍽️';
        return auHasard(['Autre chose avec ça ? 😉', 'Y a encore de la place sur le plateau 😏', 'Tu es prêt ? Le bouton orange t\'attend 🔥']);
    }
    const ACCUEILS = ['Tu prends quoi aujourd\'hui ? 😋', 'Ça dit quoi, mon môgô ? On mange quoi ? 😁', 'Viens on va manger doux ! 🔥'];
    function auHasard(liste) { return liste[Math.floor(Math.random() * liste.length)]; }
    let minuterieBulle = null;
    function parler(texte) {
        bulleEl.textContent = texte;
        bulleEl.classList.remove('parle'); void bulleEl.offsetWidth; bulleEl.classList.add('parle');
        clearTimeout(minuterieBulle);
        minuterieBulle = setTimeout(function() {
            bulleEl.textContent = getCart().count ? relance() : auHasard(ACCUEILS);
        }, 3500);
    }
    bulleEl.textContent = auHasard(ACCUEILS);

    // ---------- Les rayons et les plats posés sur le comptoir ----------
    function dessinerRayons() {
        catsEl.innerHTML = RAYONS.map(function(r) {
            return '<button type="button" data-rayon="' + r.id + '" aria-pressed="' + (r.id === rayon) + '">' + r.titre + '</button>';
        }).join('');
    }
    function htmlTuile(plat) {
        const ferme = plat.drop && !dropOuvert(plat);
        const qte = panier[plat.id] || 0;
        return '<div class="cpt-plat' + (ferme ? ' ferme' : '') + '" data-plat="' + plat.id + '">' +
            '<button type="button" class="cpt-servir" aria-label="Ajouter ' + plat.nom + ' au plateau"' + (ferme ? ' disabled' : '') + '>' +
                '<span class="cpt-assiette">' + htmlImage(plat) + '</span>' +
                (plat.promo ? '<span class="cpt-promo">-' + plat.promo + ' %</span>' : '') +
                '<b class="cpt-nom">' + plat.nom + '</b>' +
                '<span class="cpt-prix">' + formatPrix(prixFinal(plat)) + (plat.kermones ? ' · <em>+' + plat.kermones + ' K</em>' : '') + '</span>' +
                '<span class="cpt-plus" aria-hidden="true">' + (ferme ? '⏰' : '+') + '</span>' +
            '</button>' +
            '<span class="cpt-qte" aria-hidden="true"' + (qte ? '' : ' hidden') + '>' + qte + '</span>' +
            '<button type="button" class="cpt-info" aria-label="Voir la fiche de ' + plat.nom + '">i</button>' +
        '</div>';
    }
    function dessinerPlanche() {
        dessinerRayons();
        const plats = (platsDeRubrique(rayon) || []).filter(function(p) { return p && p.nom; });
        plancheEl.innerHTML = plats.length
            ? plats.map(htmlTuile).join('')
            : '<p class="cpt-vide">Rien sur ce rayon pour le moment.</p>';
        if (rayon === 'alcool') plancheEl.insertAdjacentHTML('afterbegin', '<p class="cpt-note">🔞 Réservé aux plus de 18 ans. Pas de Kermones sur l\'alcool.</p>');
    }
    catsEl.addEventListener('click', function(e) {
        const b = e.target.closest('[data-rayon]');
        if (!b) return;
        rayon = b.dataset.rayon;
        dessinerPlanche();
    });

    // ---------- Servir un plat ----------
    plancheEl.addEventListener('click', function(e) {
        const tuile = e.target.closest('.cpt-plat');
        if (!tuile) return;
        const id = tuile.dataset.plat;
        if (e.target.closest('.cpt-info')) { if (typeof ouvrirFiche === 'function') ouvrirFiche(id); return; }
        if (!e.target.closest('.cpt-servir')) return;
        const avant = panier[id] || 0;
        changerQuantite(id, +1);                         // menu.js : vérifie le compte et les horaires
        if ((panier[id] || 0) <= avant) return;          // refusé (pas de compte, plat pas encore servi…)
        const plat = trouverPlat(id);
        envoler(tuile.querySelector('.cpt-assiette'), plat);
        bulleKermones(tuile, plat.kermones);
        tchak();
        if (navigator.vibrate) { try { navigator.vibrate(12); } catch (err) {} }
        serveurSert();
        if (!verifierCombo()) parler(auHasard(PHRASES).replace('{p}', plat.nom));
    });

    // Le plat vole du comptoir jusqu'au plateau
    function envoler(source, plat) {
        if (moinsAnim || !source || !source.animate) return;
        const de = source.getBoundingClientRect();
        const cible = (platsEl.lastElementChild && platsEl.offsetParent ? platsEl : plateauEl).getBoundingClientRect();
        const vol = document.createElement('div');
        vol.className = 'cpt-vol';
        vol.innerHTML = htmlImage(plat);
        vol.style.left = de.left + 'px'; vol.style.top = de.top + 'px';
        vol.style.width = de.width + 'px'; vol.style.height = de.height + 'px';
        document.body.appendChild(vol);
        const dx = cible.left + cible.width / 2 - (de.left + de.width / 2);
        const dy = cible.top + Math.min(cible.height / 2, 40) - (de.top + de.height / 2);
        const anim = vol.animate([
            { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
            { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 90) + 'px) scale(1.15) rotate(-12deg)', opacity: 1, offset: 0.45 },
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.35) rotate(8deg)', opacity: 0.2 },
        ], { duration: 650, easing: 'cubic-bezier(.45,.05,.55,.95)' });
        anim.onfinish = function() {
            vol.remove();
            plateauEl.classList.remove('recoit'); void plateauEl.offsetWidth; plateauEl.classList.add('recoit');
        };
    }

    // « +15 K » qui s'envole au-dessus du plat
    function bulleKermones(tuile, k) {
        if (!k || moinsAnim) return;
        const b = document.createElement('span');
        b.className = 'cpt-gain';
        b.textContent = '+' + k + ' K 🪙';
        tuile.appendChild(b);
        setTimeout(function() { b.remove(); }, 1000);
    }

    // Petit « tchak » d'assiette posée, fabriqué en code (seulement si le son est activé)
    let audio = null;
    function tchak() {
        let son = '0';
        try { son = localStorage.getItem('gramo-son'); } catch (e) {}
        if (son !== '1') return;
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            const t = audio.currentTime;
            const o = audio.createOscillator(), g = audio.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(900, t);
            o.frequency.exponentialRampToValueAtTime(180, t + 0.09);
            g.gain.setValueAtTime(0.25, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
            o.connect(g); g.connect(audio.destination);
            o.start(t); o.stop(t + 0.13);
        } catch (e) {}
    }

    // ---------- Le plateau : ce que tu as pris, l'addition, les Kermones ----------
    let kAffiche = 0;
    function majPlateau() {
        const ids = Object.keys(panier);
        platsEl.innerHTML = ids.length ? ids.map(function(id) {
            const p = trouverPlat(id);
            if (!p) return '';
            return '<div class="cpt-ligne" data-plat="' + id + '">' +
                '<span class="cpt-mini">' + htmlImage(p) + '</span>' +
                '<span class="cpt-ligne-nom">' + p.nom + '<small>' + formatPrix(prixFinal(p) * panier[id]) + '</small></span>' +
                '<span class="cpt-ligne-qte">' +
                    '<button type="button" data-delta="-1" aria-label="Retirer un ' + p.nom + '">−</button>' +
                    '<b>' + panier[id] + '</b>' +
                    '<button type="button" data-delta="1" aria-label="Ajouter un ' + p.nom + '">+</button>' +
                '</span>' +
            '</div>';
        }).join('') : '<p class="cpt-plateau-vide">Touche un plat, je te le sers 😉</p>';

        const cart = getCart();
        totalEl.textContent = formatPrix(cart.total);
        compterK(cart.kermones);
        commanderBtn.disabled = cart.count === 0;
        plateauEl.classList.toggle('plein', cart.count > 0);
        plateauEl.classList.toggle('combo', comboComplet());
        if (!comboComplet()) comboFete = false;     // on a retiré un élément : le combo pourra refêter
        // Les pastilles de quantité sur le comptoir
        plancheEl.querySelectorAll('.cpt-plat').forEach(function(t) {
            const q = panier[t.dataset.plat] || 0;
            const pastille = t.querySelector('.cpt-qte');
            pastille.hidden = !q;
            pastille.textContent = q;
        });
    }
    // Les Kermones défilent jusqu'au nouveau total, comme un compteur de jeu
    function compterK(cible) {
        if (moinsAnim) { kAffiche = cible; kEl.textContent = cible; return; }
        const depart = kAffiche, debut = performance.now();
        function pas(t) {
            const f = Math.min(1, (t - debut) / 500);
            kAffiche = Math.round(depart + (cible - depart) * f);
            kEl.textContent = kAffiche;
            if (f < 1) requestAnimationFrame(pas);
        }
        requestAnimationFrame(pas);
        if (cible > depart) setTimeout(function() { kAffiche = cible; kEl.textContent = cible; }, 700);   // si l'animation est en pause
    }
    platsEl.addEventListener('click', function(e) {
        const b = e.target.closest('[data-delta]');
        if (!b) return;
        changerQuantite(b.closest('.cpt-ligne').dataset.plat, +b.dataset.delta);
    });
    // ---------- COMBO : un plat + une boisson + un dessert sur le plateau ----------
    // C'est une fête visuelle (pas de réduction ici : les prix sont décidés par la base).
    function comboComplet() {
        const cats = Object.keys(panier).map(function(id) { const p = trouverPlat(id); return p && p.cat; });
        return (cats.includes('plats') || cats.includes('monde')) && cats.includes('boissons') && cats.includes('desserts');
    }
    let comboFete = false;
    function verifierCombo() {
        if (!comboComplet() || comboFete) return false;
        comboFete = true;
        parler('COMBO COMPLET ! Plat, boisson, dessert : tu es le boss 👑🔥');
        const banniere = document.createElement('div');
        banniere.className = 'cpt-combo';
        banniere.innerHTML = '<b>COMBO !</b><span>Plat + boisson + dessert</span>';
        plateauEl.appendChild(banniere);
        setTimeout(function() { banniere.remove(); }, 2200);
        if (!moinsAnim) confettis();
        if (navigator.vibrate) { try { navigator.vibrate([20, 40, 20]); } catch (e) {} }
        return true;
    }
    function confettis() {
        const r = plateauEl.getBoundingClientRect();
        const couleurs = ['#ff6b35', '#ffd600', '#00c853', '#e53935', '#2d9cdb', '#ffffff'];
        for (let i = 0; i < 28; i++) {
            const c = document.createElement('i');
            c.className = 'cpt-confetti';
            c.style.left = (r.left + r.width / 2) + 'px';
            c.style.top = (r.top + 30) + 'px';
            c.style.background = couleurs[i % couleurs.length];
            document.body.appendChild(c);
            const angle = Math.random() * Math.PI * 2, force = 80 + Math.random() * 140;
            const anim = c.animate([
                { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
                { transform: 'translate(' + Math.cos(angle) * force + 'px,' + (Math.sin(angle) * force + 160) + 'px) rotate(' + Math.round(Math.random() * 720) + 'deg)', opacity: 0 },
            ], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)' });
            anim.onfinish = function() { c.remove(); };
            setTimeout(function() { c.remove(); }, 2000);   // si l'animation est en pause
        }
    }

    // ---------- Partager mon plateau : une belle image de la commande ----------
    // Dessinée sur un canvas (1080 × 1350, le format des posts), puis partagée ou téléchargée.
    const partagerBtn = document.getElementById('cptPartager');
    function chargerImage(src) {
        return new Promise(function(ok) {
            const img = new Image();
            img.onload = function() { ok(img); };
            img.onerror = function() { ok(null); };
            img.src = src;
        });
    }
    function arrondi(ctx, x, y, l, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.arcTo(x + l, y, x + l, y + h, r); ctx.arcTo(x + l, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + l, y, r); ctx.closePath();
    }
    async function creerImagePlateau() {
        const L = 1080, H = 1350;
        const toile = document.createElement('canvas');
        toile.width = L; toile.height = H;
        const ctx = toile.getContext('2d');
        try { await document.fonts.ready; } catch (e) {}
        // Fond : dégradé GRAMO + auvent rayé
        const fond = ctx.createLinearGradient(0, 0, L, H);
        fond.addColorStop(0, '#ff6b35'); fond.addColorStop(0.55, '#ffb000'); fond.addColorStop(1, '#00c853');
        ctx.fillStyle = fond; ctx.fillRect(0, 0, L, H);
        for (let x = 0; x < L; x += 120) { ctx.fillStyle = '#fff8f0'; ctx.fillRect(x + 60, 0, 60, 70); }
        // Titre
        ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        ctx.font = '400 110px Bungee, "Arial Black", sans-serif';
        ctx.lineWidth = 14; ctx.strokeStyle = '#2d2d2d'; ctx.strokeText('GRAMO', L / 2, 220);
        ctx.fillStyle = '#fff'; ctx.fillText('GRAMO', L / 2, 220);
        const pseudo = (typeof lirePseudo === 'function' && lirePseudo()) || '';
        ctx.font = '800 44px Poppins, sans-serif'; ctx.fillStyle = '#2d2d2d';
        ctx.fillText(pseudo && pseudo !== 'Invité' ? 'Le plateau de ' + pseudo + ' 🔥' : 'Mon plateau GRAMO 🔥', L / 2, 300);
        // La carte crème avec les plats (6 au maximum)
        const tous = Object.keys(panier), ids = tous.slice(0, 6);
        const carteH = 70 + ids.length * 130 + (tous.length > 6 ? 40 : 0) + 160;
        const y0 = Math.max(360, (H - 130 - carteH) / 2 + 120);
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
        arrondi(ctx, 80, y0, L - 160, carteH, 40); ctx.fillStyle = '#fff8f0'; ctx.fill(); ctx.restore();
        ctx.lineWidth = 6; ctx.strokeStyle = '#2d2d2d'; arrondi(ctx, 80, y0, L - 160, carteH, 40); ctx.stroke();
        if (comboComplet()) {
            ctx.save(); ctx.translate(L - 170, y0 + 10); ctx.rotate(0.18);
            arrondi(ctx, -110, -40, 220, 80, 20); ctx.fillStyle = '#e53935'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = '400 44px Bungee, "Arial Black", sans-serif'; ctx.fillText('COMBO!', 0, 16);
            ctx.restore();
        }
        let y = y0 + 40;
        for (const id of ids) {
            const p = trouverPlat(id);
            if (!p) continue;
            const src = Array.isArray(p.image) ? p.image[0] : p.image;
            ctx.beginPath(); ctx.arc(190, y + 50, 52, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = '#f1e6da'; ctx.stroke();
            const img = src ? await chargerImage(src) : null;
            ctx.textAlign = 'center'; ctx.fillStyle = '#2d2d2d';
            if (img) {   // photo ronde (charte : pastilles à contour noir)
                const cote = Math.min(img.width, img.height);
                ctx.save(); ctx.beginPath(); ctx.arc(190, y + 50, 48, 0, Math.PI * 2); ctx.clip();
                ctx.drawImage(img, (img.width - cote) / 2, (img.height - cote) / 2, cote, cote, 142, y + 2, 96, 96);
                ctx.restore();
                ctx.beginPath(); ctx.arc(190, y + 50, 48, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = '#1a1a1a'; ctx.stroke();
            }
            else { ctx.font = '56px sans-serif'; ctx.fillText(EMOJI_CATEGORIE[p.cat] || '🍽️', 190, y + 70); }
            ctx.textAlign = 'left'; ctx.font = '800 40px Poppins, sans-serif';
            ctx.fillText((panier[id] > 1 ? panier[id] + ' × ' : '') + p.nom, 270, y + 64, 560);
            y += 130;
        }
        if (tous.length > 6) { ctx.font = '700 32px Poppins, sans-serif'; ctx.fillStyle = '#8a5a2b'; ctx.fillText('+ d\'autres bonnes choses…', 270, y + 10); y += 40; }
        const cart = getCart();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff6b35'; ctx.font = '400 72px Bungee, "Arial Black", sans-serif';
        ctx.fillText(formatPrix(cart.total), L / 2, y + 70);
        ctx.fillStyle = '#00a352'; ctx.font = '800 40px Poppins, sans-serif';
        ctx.fillText('+' + cart.kermones + ' Kermones 🪙', L / 2, y + 125);
        // Pied : l'appel à commander
        ctx.fillStyle = '#2d2d2d'; ctx.font = '800 46px Poppins, sans-serif';
        ctx.fillText('Et toi, tu prends quoi ? 😋', L / 2, H - 110);
        ctx.font = '600 30px Poppins, sans-serif';
        ctx.fillText('Commande sur GRAMO', L / 2, H - 60);
        return new Promise(function(ok) { toile.toBlob(ok, 'image/png'); });
    }
    if (partagerBtn) partagerBtn.addEventListener('click', async function() {
        if (!getCart().count) return;
        partagerBtn.disabled = true;
        try {
            const blob = await creerImagePlateau();
            const fichier = new File([blob], 'mon-plateau-gramo.png', { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [fichier] })) {
                // Téléphone : la fenêtre de partage (WhatsApp, TikTok, Snap…)
                await navigator.share({ files: [fichier], title: 'Mon plateau GRAMO', text: 'Regarde ce que j\'ai pris sur GRAMO 🔥 Et toi ?' });
            } else {
                // Pas de partage direct (ordinateur) : on télécharge l'image
                const lien = document.createElement('a');
                lien.href = URL.createObjectURL(blob);
                lien.download = 'mon-plateau-gramo.png';
                document.body.appendChild(lien); lien.click(); lien.remove();
                setTimeout(function() { URL.revokeObjectURL(lien.href); }, 4000);
                if (typeof showToast === 'function') showToast('📸 Image de ton plateau téléchargée : envoie-la à tes amis !');
            }
        } catch (e) {
            if (e && e.name !== 'AbortError' && typeof showToast === 'function') showToast('Impossible de créer l\'image pour le moment.');
        }
        partagerBtn.disabled = false;
    });

    commanderBtn.addEventListener('click', function() {
        if (getCart().count > 0) allerA('panier');
    });

    document.addEventListener('panier:maj', function() {
        if (menu.classList.contains('mode-comptoir')) majPlateau();
    });
    // Le menu est redessiné après un paiement : on suit
    document.addEventListener('ecran:affiche', function(e) {
        if (e.detail === 'menu' && menu.classList.contains('mode-comptoir')) { dessinerPlanche(); majPlateau(); dessinerServeur(); }
    });

    // Par défaut : le Comptoir
    let vue = 'comptoir';
    try { vue = localStorage.getItem(CLE_VUE) || 'comptoir'; } catch (e) {}
    choisirVue(vue);
})();
