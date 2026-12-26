// ══════════════════════════════════════════════════════════════
// LE MAQUIS : le chat de GRAMO (#/chat)
//
// • Les avatars des deux amis sont sur une « scène » à côté de la conversation :
//   ils réagissent aux messages (« salut » → coucou, « 😂 » → fou rire, « merci » → pouce…).
// • Gestes : toucher 2 fois l'avatar de l'ami = TOC-TOC (son écran tremble, son téléphone vibre).
//   Glisser une bulle vers la droite = y répondre. Appui long = réagir. Double-toucher = ❤️.
// • Emojis seuls = grands et animés ; 🎉 ❤️ 🔥 font pleuvoir des emojis sur l'écran.
// • 👻 Mode éphémère : le message s'efface 10 s après avoir été vu.
// • 🍽 Partager un plat du menu, que l'ami peut ajouter à son panier en un toucher.
//
// Uniquement de vrais amis et de vraies conversations : il faut être connecté
// et que supabase/chat.sql soit installé (temps réel avec Supabase Realtime).
// Pas de compte → on propose d'en créer un. Stickers perso : table « stickers ».
// Le style est dans pages.css (partie « LE MAQUIS »).
// ══════════════════════════════════════════════════════════════
(function() {
    const ecran = document.getElementById('ecran-chat');
    if (!ecran) return;

    const MOI = 'moi';
    const EPHEMERE_MS = 10000;
    const REACTIONS = ['❤️', '😂', '🔥', '👍', '😮', '😋'];
    const GESTES_CHAT = ['coucou', 'pouce', 'danse', 'rire', 'bisou', 'applaudir', 'victoire', 'saut', 'force', 'reflexion', 'haussement', 'clin_oeil', 'tourne'];
    // Mots → geste de l'avatar sur la scène
    const DECLENCHEURS = [
        [/\b(salut|slt|bonjour|bjr|hello|coucou|cc|yo|bonsoir|hey)\b|👋/i, 'coucou'],
        [/\b(mdr|ptdr|lol|haha+|hihi)\b|😂|🤣/i, 'rire'],
        [/\b(merci|ok|okay|dac|d'accord|top|parfait|grave|carré)\b|👍/i, 'pouce'],
        [/\b(bravo|gg|félicitations|chapeau)\b|🎉|👏|🥳/i, 'applaudir'],
        [/\b(bisou|je t'aime|jtm)\b|😘|❤️|😍/i, 'bisou'],
        [/\b(danse|ambiance|fête|on bouge|enjaillement|enjaillé)\b|💃|🕺/i, 'danse'],
        [/\b(trop bien|génial|yes|yeah|incroyable|c'est chaud)\b|🔥/i, 'saut'],
        [/\b(courage|force|on lâche rien)\b|💪/i, 'force'],
        [/\b(gagné|victoire|champion)\b|🏆|🙌/i, 'victoire'],
        [/\b(je sais pas|jsp|bof|peut-être)\b|🤷/i, 'haussement'],
        [/\?\s*$|\bhmm+\b|🤔/i, 'reflexion'],
    ];
    const PLUIE = { '🎉': 1, '❤️': 1, '🔥': 1, '🥳': 1, '😍': 1, '😂': 1 };
    const ANIM_EMOJI = { '🔥': 'feu', '❤️': 'coeur', '😍': 'coeur', '😂': 'rire', '🤣': 'rire', '🎉': 'fete', '🥳': 'fete', '😭': 'pleure', '👀': 'regard', '💪': 'force' };

    const etat = {
        enLigne: false,    // vrai chat Supabase actif
        moiId: MOI,
        amis: [],          // { id, pseudo, avatar, statut, envoyee, bot }
        messages: {},      // id ami → [ { id, de, type, texte, cible, ephemere, t } ]
        ouvert: null,      // id de l'ami dont la conversation est ouverte
        reponse: null,     // message auquel on répond
        ephemere: false,
        tiroir: null,      // 'gestes' | 'emojis' | 'plats'
        vus: lireJSON('gramoMaquisVus', {}),        // dernier message vu par conversation
        effaces: lireJSON('gramoMaquisEffaces', []), // messages éphémères déjà effacés
        ecrit: {},         // ami → horodatage « écrit… »
        presents: {},      // ami → en ligne
        stickers: {},      // id → { image, proprietaire } (les miens + ceux reçus)
        mesStickers: [],   // ids de mes stickers, du plus récent au plus ancien
        ongletEmoji: 'recents',
        recents: lireJSON('gramoEmojisRecents', ['😂', '🔥', '❤️', '😋', '🎉', '👍', '😍', '🥳']),
    };
    let canal = null, init = false;

    function lireJSON(cle, defaut) { try { return JSON.parse(localStorage.getItem(cle)) || defaut; } catch (e) { return defaut; } }
    function ecrireJSON(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) {} }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function heure(t) { const d = new Date(t); return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0'); }
    function vibrer(m) { try { if (navigator.vibrate) navigator.vibrate(m); } catch (e) {} }

    // Avatar d'un autre joueur : on n'accepte que des valeurs « propres » (rien ne peut glisser du code dans le dessin)
    function avatarSur(cfg) {
        const c = Object.assign({}, cfg || {});
        ['details', 'tatouages', 'bijoux', 'equipement'].forEach(function(k) {
            c[k] = Array.isArray(c[k]) ? c[k].filter(function(v) { return typeof v === 'string' && /^[a-z0-9_]{1,30}$/.test(v); }) : [];
        });
        c.miroir = c.miroir === true;
        return AV.migrer(c);
    }
    function monAvatar() { return typeof avatarPerso !== 'undefined' && avatarPerso ? avatarPerso : AV.migrer({}); }
    function avatarDe(id) {
        if (id === etat.moiId) return monAvatar();
        const a = etat.amis.find(function(x) { return x.id === id; });
        return a && a.avatar ? a.avatar : AV.migrer({});
    }
    function pseudoDe(id) {
        if (id === etat.moiId) return typeof pseudoActuel !== 'undefined' ? pseudoActuel : 'Moi';
        const a = etat.amis.find(function(x) { return x.id === id; });
        return a ? a.pseudo : '?';
    }
    function tete(id, geste) {
        const cfg = Object.assign({}, avatarDe(id));
        if (geste) cfg.geste = geste;
        return dessinerAvatar(cfg, { geste: geste ? 'une' : null });
    }
    function corps(id, geste, miroir) {
        const cfg = Object.assign({}, avatarDe(id), { miroir: !!miroir });
        if (geste) cfg.geste = geste;
        return dessinerAvatar(cfg, { cadrage: 'entier', geste: geste ? 'une' : 'vie', sansFond: true });
    }
    function emojisSeuls(t) {
        const s = (t || '').trim();
        if (!s || !/^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|️|‍|\s)+$/u.test(s)) return 0;
        const n = Array.from(s.replace(/\s|️|‍/g, '')).filter(function(ch) { return /\p{Extended_Pictographic}/u.test(ch); }).length;
        return n <= 3 ? n : 0;
    }
    function gestePour(m) {
        if (m.type === 'geste') return m.texte;
        if (m.type === 'toc') return 'coucou';
        if (m.type === 'plat') return 'pouce';
        for (let i = 0; i < DECLENCHEURS.length; i++) if (DECLENCHEURS[i][0].test(m.texte || '')) return DECLENCHEURS[i][1];
        return null;
    }

    // ═════════════ MODE EN LIGNE (Supabase) ═════════════
    // Renvoie 'ok', 'compte' (pas connecté), 'serveur' (pas de serveur ou chat.sql pas installé)
    async function essayerEnLigne() {
        if (typeof SERVEUR === 'undefined' || !SERVEUR.actif) return 'serveur';
        await SERVEUR.pret;
        if (!SERVEUR.connecte()) return 'compte';
        const c = SERVEUR.client;
        const r = await c.rpc('mes_amis');
        if (r.error) return 'serveur';   // supabase/chat.sql pas encore installé
        etat.enLigne = true;
        etat.moiId = SERVEUR.utilisateur.id;
        etat.amis = r.data.map(function(a) { return { id: a.id, pseudo: a.pseudo, avatar: avatarSur(a.avatar), statut: a.statut, envoyee: a.envoyee }; });
        const m = await c.from('messages').select('id, de, a, type, texte, cible, ephemere, created_at').order('created_at', { ascending: false }).limit(400);
        etat.messages = {};
        (m.data || []).reverse().forEach(rangerMessage);
        await chargerMesStickers();
        await chargerStickers(Object.keys(etat.messages).reduce(function(ids, k) {
            return ids.concat(etat.messages[k].filter(function(x) { return x.type === 'sticker'; }).map(function(x) { return x.texte; }));
        }, []));
        if (!canal) brancherTempsReel();
        return 'ok';
    }

    // ═════════════ STICKERS PERSONNALISÉS ═════════════
    async function chargerMesStickers() {
        const r = await SERVEUR.client.from('stickers').select('id, image, proprietaire').eq('proprietaire', etat.moiId).order('created_at', { ascending: false }).limit(60);
        if (r.error) return;
        etat.mesStickers = r.data.map(function(s) { etat.stickers[s.id] = s; return String(s.id); });
    }
    // Images des stickers reçus (on ne les télécharge qu'une fois)
    async function chargerStickers(ids) {
        const manquants = ids.filter(function(id, i) { return id && !etat.stickers[id] && ids.indexOf(id) === i && /^\d+$/.test(id); });
        if (!manquants.length) return;
        const r = await SERVEUR.client.from('stickers').select('id, image, proprietaire').in('id', manquants);
        (r.data || []).forEach(function(s) { etat.stickers[s.id] = s; });
    }
    function imageSticker(id) {
        const s = etat.stickers[id];
        // On n'affiche que de vraies images (rien d'autre ne peut se glisser dans la page)
        return s && /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s.image) ? '<img src="' + s.image + '" alt="Sticker" loading="lazy">' : '<span class="mq-sticker-absent">🖼</span>';
    }
    async function enregistrerSticker(image) {
        const r = await SERVEUR.client.from('stickers').insert({ image: image }).select('id, image, proprietaire').single();
        if (r.error) { showToast('⚠️ Sticker non enregistré : ' + SERVEUR.messageErreur(r.error)); return null; }
        etat.stickers[r.data.id] = r.data;
        etat.mesStickers.unshift(String(r.data.id));
        return String(r.data.id);
    }
    async function supprimerSticker(id) {
        const r = await SERVEUR.client.from('stickers').delete().eq('id', id).eq('proprietaire', etat.moiId);
        if (r.error) { showToast('⚠️ ' + SERVEUR.messageErreur(r.error)); return; }
        etat.mesStickers = etat.mesStickers.filter(function(x) { return x !== String(id); });
        showToast('🗑 Sticker supprimé');
    }

    // Créateur de sticker : une photo (recadrée en carré) ou un gros emoji sur fond de couleur, + un texte
    const FONDS_STICKER = ['transparent', '#FF6B35', '#FFD600', '#00A86B', '#2962FF', '#E91E63', '#7C3AED', '#1A1A1A', '#FFFFFF'];
    const createur = { photo: null, emoji: '😋', texte: '', fond: '#FFD600' };
    function ouvrirCreateurSticker() {
        createur.photo = null; createur.emoji = '😋'; createur.texte = ''; createur.fond = '#FFD600';
        const m = ecran.querySelector('.mq-stk-modale');
        m.hidden = false;
        m.querySelector('.mq-stk-texte').value = '';
        m.querySelector('.mq-stk-fonds').innerHTML = FONDS_STICKER.map(function(c) {
            return '<button type="button" data-stk-fond="' + c + '" class="' + (c === createur.fond ? 'actif' : '') + '" style="background:' + (c === 'transparent' ? 'repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 12px 12px' : c) + '" aria-label="Fond ' + c + '"></button>';
        }).join('');
        m.querySelector('.mq-stk-emojis').innerHTML = decouperEmojis('😋🤤🔥😂😎🥳❤️👍🙏💪🍔🍟🌮🍕🍗🥤🧃🍦🏆⚽🇨🇮🐘🎉💯').map(function(e) { return '<button type="button" data-stk-emoji="' + e + '">' + e + '</button>'; }).join('');
        dessinerSticker();
    }
    function dessinerSticker() {
        const cv = ecran.querySelector('.mq-stk-canvas');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const T = cv.width;
        ctx.clearRect(0, 0, T, T);
        if (createur.photo) {
            const img = createur.photo, cote = Math.min(img.width, img.height);   // recadrage carré au centre
            ctx.save();
            ctx.beginPath(); ctx.arc(T / 2, T / 2, T / 2 - 4, 0, Math.PI * 2); ctx.clip();
            ctx.drawImage(img, (img.width - cote) / 2, (img.height - cote) / 2, cote, cote, 0, 0, T, T);
            ctx.restore();
        } else {
            if (createur.fond !== 'transparent') { ctx.fillStyle = createur.fond; ctx.beginPath(); ctx.arc(T / 2, T / 2, T / 2 - 4, 0, Math.PI * 2); ctx.fill(); }
            ctx.font = Math.round(T * 0.52) + 'px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(createur.emoji, T / 2, T * (createur.texte ? 0.44 : 0.52));
        }
        if (createur.texte) {
            ctx.font = '900 ' + Math.round(T * 0.13) + 'px Poppins, Arial, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.lineWidth = Math.round(T * 0.035); ctx.strokeStyle = '#1a1a1a'; ctx.lineJoin = 'round';
            ctx.strokeText(createur.texte.toUpperCase(), T / 2, T * 0.84, T * 0.92);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(createur.texte.toUpperCase(), T / 2, T * 0.84, T * 0.92);
        }
    }
    function chargerPhotoSticker(fichier) {
        if (!fichier || !/^image\//.test(fichier.type)) return;
        const lecteur = new FileReader();
        lecteur.onload = function() {
            const img = new Image();
            img.onload = function() { createur.photo = img; dessinerSticker(); };
            img.src = lecteur.result;
        };
        lecteur.readAsDataURL(fichier);
    }
    // Image finale : 240 × 240, compressée (WebP si le téléphone sait faire, sinon PNG)
    function exporterSticker() {
        const cv = ecran.querySelector('.mq-stk-canvas');
        let url = cv.toDataURL('image/webp', 0.82);
        if (url.indexOf('data:image/webp') !== 0) url = cv.toDataURL('image/png');
        return url.length <= 150000 ? url : cv.toDataURL('image/jpeg', 0.7);
    }
    function rangerMessage(row) {
        const ami = row.de === etat.moiId ? row.a : row.de;
        (etat.messages[ami] = etat.messages[ami] || []).push({
            id: row.id, de: row.de, type: row.type, texte: row.texte, cible: row.cible, ephemere: row.ephemere, t: Date.parse(row.created_at),
        });
        return ami;
    }
    function brancherTempsReel() {
        const c = SERVEUR.client;
        canal = c.channel('maquis', { config: { presence: { key: etat.moiId } } })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, async function(p) {
                const row = p.new;
                if (row.de === etat.moiId) return;   // déjà affiché
                const ami = row.de;
                if (row.type === 'sticker') await chargerStickers([row.texte]);
                recevoir(ami, { id: row.id, de: row.de, type: row.type, texte: row.texte, cible: row.cible, ephemere: row.ephemere, t: Date.parse(row.created_at) });
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'amis' }, function() { rechargerAmis(); })
            .on('presence', { event: 'sync' }, function() {
                const s = canal.presenceState();
                etat.presents = {};
                Object.keys(s).forEach(function(k) { etat.presents[k] = true; });
                rendreListe(); rendreEntete();
            })
            .on('broadcast', { event: 'ecrit' }, function(p) {
                if (p.payload && p.payload.a === etat.moiId) { etat.ecrit[p.payload.de] = Date.now() + 3000; majEcrit(); }
            })
            .subscribe(function(statut) { if (statut === 'SUBSCRIBED') canal.track({ en_ligne: true }); });
    }
    async function rechargerAmis() {
        const r = await SERVEUR.client.rpc('mes_amis');
        if (r.error) return;
        etat.amis = r.data.map(function(a) { return { id: a.id, pseudo: a.pseudo, avatar: avatarSur(a.avatar), statut: a.statut, envoyee: a.envoyee }; });
        rendreListe();
    }

    // ═════════════ ENVOYER / RECEVOIR ═════════════
    async function envoyer(type, texte, extra) {
        const amiId = etat.ouvert;
        if (!amiId || !etat.enLigne) return;
        const m = Object.assign({ id: 'l' + Date.now(), de: etat.moiId, type: type, texte: texte || null, t: Date.now(), ephemere: etat.ephemere && type === 'texte' }, extra || {});
        if (type !== 'reaction' && etat.reponse) { m.cible = etat.reponse.id; fermerReponse(); }
        (etat.messages[amiId] = etat.messages[amiId] || []).push(m);
        ajouterAuFil(m, true);
        if (type !== 'reaction') { jouerGeste(etat.moiId, gestePour(m)); effetsEmoji(m); }
        if (type === 'toc') vibrer(40);
        rendreListe();
        majRapides();
        const r = await SERVEUR.client.from('messages').insert({ de: etat.moiId, a: amiId, type: type, texte: m.texte, cible: typeof m.cible === 'number' ? m.cible : null, ephemere: m.ephemere })
            .select('id').single();
        if (r.error) { showToast('⚠️ Message non envoyé : ' + SERVEUR.messageErreur(r.error)); return; }
        const ancienId = m.id;
        m.id = r.data.id;
        const el = ecran.querySelector('[data-id="' + ancienId + '"]');
        if (el) el.dataset.id = m.id;
    }
    function recevoir(amiId, m) {
        (etat.messages[amiId] = etat.messages[amiId] || []).push(m);
        if (etat.ouvert === amiId && !ecran.hidden) {
            ajouterAuFil(m, true);
            if (m.type === 'reaction') return;
            jouerGeste(amiId, gestePour(m));
            effetsEmoji(m);
            if (m.type === 'toc') toc(amiId);
            majRapides();
            marquerVu(amiId);
        } else {
            if (m.type === 'reaction') return;
            vibrer(30);
            showToast((m.type === 'toc' ? '👊 ' : '💬 ') + pseudoDe(amiId) + (m.type === 'toc' ? ' t’a fait toc-toc !' : ' : ' + apercu(m)));
        }
        rendreListe();
        majBadge();
    }
    function toc(amiId) {
        const conv = ecran.querySelector('.mq-conv');
        conv.classList.remove('secoue'); void conv.offsetWidth; conv.classList.add('secoue');
        vibrer([70, 50, 70, 50, 120]);
        jouerGeste(amiId, 'coucou');
    }

    // ═════════════ AFFICHAGE ═════════════
    function apercu(m) {
        if (!m) return 'Dis bonjour 👋';
        if (m.ephemere) return '👻 Message éphémère';
        if (m.type === 'geste') return (AV.GESTES[m.texte] ? AV.GESTES[m.texte].nom : '🕺 Geste');
        if (m.type === 'plat') { const p = trouverPlat(m.texte); return '🍽 ' + (p ? p.nom : 'Un plat'); }
        if (m.type === 'toc') return '👊 Toc-toc !';
        if (m.type === 'sticker') return '🖼 Sticker';
        return m.texte;
    }
    function nonLus(amiId) {
        const l = (etat.messages[amiId] || []).filter(function(m) { return m.type !== 'reaction'; });
        const vu = etat.vus[amiId] || 0;
        return l.filter(function(m) { return m.de !== etat.moiId && m.t > vu; }).length;
    }
    function marquerVu(amiId) { etat.vus[amiId] = Date.now(); ecrireJSON('gramoMaquisVus', etat.vus); majBadge(); }
    function majBadge() {
        const n = etat.amis.reduce(function(t, a) { return t + (a.statut === 'ok' ? nonLus(a.id) : 0); }, 0)
                + etat.amis.filter(function(a) { return a.statut === 'attente' && !a.envoyee; }).length;
        document.querySelectorAll('[data-compte-chat]').forEach(function(b) { b.textContent = n > 9 ? '9+' : n; b.hidden = n === 0; });
    }

    function squelette() {
        ecran.innerHTML =
            '<div class="maquis">' +
                '<aside class="mq-liste">' +
                    '<div class="mq-liste-tete"><button type="button" class="retour-page rond" data-retour="accueil" aria-label="Retour">‹</button><h1>Le Maquis</h1><button type="button" class="mq-ajouter" data-action="ajouter">＋ Ajouter</button></div>' +
                    '<div class="mq-etat" hidden></div>' +
                    '<div class="mq-humeurs" aria-label="Amis en ligne"></div>' +
                    '<div class="mq-demandes"></div>' +
                    '<ul class="mq-convs"></ul>' +
                '</aside>' +
                '<section class="mq-conv" aria-live="polite">' +
                    '<div class="mq-vide"><div class="mq-vide-ico">💬</div><p>Choisis un ami pour discuter.</p></div>' +
                '</section>' +
            '</div>' +
            '<div class="mq-pluie" aria-hidden="true"></div>' +
            '<div class="mq-modale" hidden><div class="mq-modale-boite" role="dialog" aria-label="Ajouter un ami">' +
                '<button type="button" class="mq-x" data-action="fermer-modale" aria-label="Fermer">✕</button>' +
                '<h2>Ajouter un ami</h2><p class="mq-modale-aide">Cherche le pseudo GRAMO de ton pote. Il recevra ta demande et devra l’accepter.</p>' +
                '<input type="search" class="mq-cherche" placeholder="Pseudo de ton ami…" maxlength="24">' +
                '<ul class="mq-resultats"></ul></div></div>' +
            '<div class="mq-modale mq-stk-modale" hidden><div class="mq-modale-boite" role="dialog" aria-label="Créer un sticker">' +
                '<button type="button" class="mq-x" data-action="fermer-modale" aria-label="Fermer">✕</button>' +
                '<h2>Crée ton sticker</h2>' +
                '<canvas class="mq-stk-canvas" width="240" height="240" aria-label="Aperçu du sticker"></canvas>' +
                '<div class="mq-stk-outils">' +
                    '<label class="mq-stk-photo">📷 Une photo<input type="file" accept="image/*" class="mq-stk-fichier" hidden></label>' +
                    '<button type="button" data-action="stk-sans-photo">😋 Un emoji</button>' +
                '</div>' +
                '<div class="mq-stk-emojis"></div>' +
                '<div class="mq-stk-fonds"></div>' +
                '<input type="text" class="mq-stk-texte" maxlength="18" placeholder="Ajoute un texte (facultatif)">' +
                '<button type="button" class="btn-primary mq-stk-ok" data-action="stk-enregistrer">Enregistrer mon sticker</button>' +
            '</div></div>';
    }

    function rendreListe() {
        if (!init) return;
        const amis = etat.amis.filter(function(a) { return a.statut === 'ok'; });
        const dernier = function(a) { const l = (etat.messages[a.id] || []).filter(function(m) { return m.type !== 'reaction'; }); return l[l.length - 1]; };
        amis.sort(function(x, y) { return ((dernier(y) || {}).t || 0) - ((dernier(x) || {}).t || 0); });
        ecran.querySelector('.mq-humeurs').innerHTML = amis.map(function(a) {
            return '<button type="button" class="mq-humeur' + (etat.presents[a.id] ? ' present' : '') + '" data-ouvrir="' + esc(a.id) + '">' +
                '<span class="mq-anneau">' + tete(a.id) + '</span><small>' + esc(a.pseudo) + '</small></button>';
        }).join('');
        const demandes = etat.amis.filter(function(a) { return a.statut === 'attente'; });
        ecran.querySelector('.mq-demandes').innerHTML = demandes.length ? '<h3>Demandes</h3>' + demandes.map(function(a) {
            return '<div class="mq-demande"><span class="mq-mini">' + tete(a.id) + '</span><b>' + esc(a.pseudo) + '</b>' +
                (a.envoyee ? '<small>En attente…</small>'
                           : '<button type="button" class="mq-oui" data-accepter="' + esc(a.id) + '">Accepter</button><button type="button" class="mq-non" data-refuser="' + esc(a.id) + '" aria-label="Refuser">✕</button>') +
                '</div>';
        }).join('') : '';
        ecran.querySelector('.mq-convs').innerHTML = amis.length ? amis.map(function(a) {
            const d = dernier(a), n = nonLus(a.id), ecrit = (etat.ecrit[a.id] || 0) > Date.now();
            return '<li><button type="button" class="mq-ligne' + (etat.ouvert === a.id ? ' actif' : '') + '" data-ouvrir="' + esc(a.id) + '">' +
                '<span class="mq-mini' + (etat.presents[a.id] ? ' present' : '') + '">' + tete(a.id) + '</span>' +
                '<span class="mq-ligne-txt"><b>' + esc(a.pseudo) + (a.officiel ? ' <i class="mq-certif" title="Compte officiel">✔</i>' : '') + '</b>' +
                '<small class="' + (ecrit ? 'ecrit' : '') + '">' + (ecrit ? 'écrit…' : esc(apercu(d))) + '</small></span>' +
                '<span class="mq-ligne-fin">' + (d ? '<small>' + heure(d.t) + '</small>' : '') + (n ? '<i class="mq-nonlu">' + n + '</i>' : '') + '</span>' +
                '</button></li>';
        }).join('') : etat.enLigne ? '<li class="mq-aucun">Pas encore d’amis ici. Touche « ＋ Ajouter » et cherche le pseudo de tes potes !</li>' : '';
        majBadge();
    }

    function rendreEntete() {
        const a = etat.amis.find(function(x) { return x.id === etat.ouvert; });
        const el = ecran.querySelector('.mq-conv-tete');
        if (!a || !el) return;
        const ecrit = (etat.ecrit[a.id] || 0) > Date.now();
        el.querySelector('.mq-statut').textContent = ecrit ? 'écrit…' : etat.presents[a.id] ? 'en ligne' : 'hors ligne';
        el.querySelector('.mq-statut').className = 'mq-statut' + (ecrit ? ' ecrit' : etat.presents[a.id] ? ' present' : '');
    }

    function ouvrirConv(amiId, depuisRetour) {
        const a = etat.amis.find(function(x) { return x.id === amiId; });
        if (!a) return;
        etat.ouvert = amiId;
        etat.tiroir = null;
        fermerReponse();
        const conv = ecran.querySelector('.mq-conv');
        conv.innerHTML =
            '<header class="mq-conv-tete">' +
                '<button type="button" class="mq-retour" data-action="retour" aria-label="Retour à la liste">‹</button>' +
                '<span class="mq-mini">' + tete(a.id) + '</span>' +
                '<span class="mq-conv-nom"><b>' + esc(a.pseudo) + '</b><small class="mq-statut"></small></span>' +
                '<button type="button" class="mq-toc" data-action="toc" title="Toc-toc : fais vibrer son téléphone">👊<span>Toc-toc</span></button>' +
            '</header>' +
            '<div class="mq-corps">' +
                '<div class="mq-scene" aria-hidden="true">' +
                    '<div class="mq-acteur lui" data-acteur="' + esc(a.id) + '" title="Touche 2 fois pour faire toc-toc">' + corps(a.id, null, false) + '<span class="mq-nom-acteur">' + esc(a.pseudo) + '</span></div>' +
                    '<div class="mq-acteur moi" data-acteur="' + esc(etat.moiId) + '">' + corps(etat.moiId, null, true) + '<span class="mq-nom-acteur">Toi</span></div>' +
                    '<span class="mq-sol"></span>' +
                '</div>' +
                '<div class="mq-fil"></div>' +
            '</div>' +
            '<div class="mq-rapides" aria-label="Réponses rapides"></div>' +
            '<div class="mq-reponse" hidden><span></span><button type="button" data-action="annuler-reponse" aria-label="Annuler">✕</button></div>' +
            '<div class="mq-tiroir" hidden></div>' +
            '<form class="mq-saisie" autocomplete="off">' +
                '<button type="button" class="mq-outil" data-tiroir="gestes" title="Envoyer un geste de ton avatar">🕺</button>' +
                '<button type="button" class="mq-outil" data-tiroir="plats" title="Partager un plat">🍽</button>' +
                '<button type="button" class="mq-outil mq-fantome" data-action="ephemere" title="Mode éphémère : s’efface après lecture" aria-pressed="false">👻</button>' +
                '<input type="text" class="mq-texte" maxlength="500" placeholder="Message…" aria-label="Message">' +
                '<button type="button" class="mq-outil" data-tiroir="emojis" title="Emojis">😊</button>' +
                '<button type="submit" class="mq-envoyer" aria-label="Envoyer"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg></button>' +
            '</form>';
        rendreEntete();
        const fil = conv.querySelector('.mq-fil');
        const liste = etat.messages[amiId] || [];
        if (!liste.length) fil.innerHTML = '<p class="mq-debut">C’est le début de votre conversation.<br>Envoie un 👋 à ' + esc(a.pseudo) + ' !</p>';
        liste.forEach(function(m) { ajouterAuFil(m, false); });
        majRapides();
        fil.scrollTop = fil.scrollHeight;
        marquerVu(amiId);
        ecran.querySelector('.maquis').classList.add('conv-ouverte');
        document.body.classList.add('mq-conv-ouverte');
        fil.scrollTop = fil.scrollHeight;   // sur téléphone, la conversation n'est visible qu'à partir d'ici
        rendreListe();
        if (!depuisRetour && !(history.state && history.state.maquis)) history.pushState({ maquis: amiId }, '', location.hash);
        if (window.matchMedia('(min-width: 761px)').matches) conv.querySelector('.mq-texte').focus();
    }
    // Réponses toutes prêtes, à envoyer d'un toucher : au début, ou quand c'est à toi de répondre
    function majRapides() {
        const zone = ecran.querySelector('.mq-rapides');
        if (!zone) return;
        const l = (etat.messages[etat.ouvert] || []).filter(function(m) { return m.type !== 'reaction'; });
        const d = l[l.length - 1];
        const choix = !d ? ['Salut 👋', 'On mange quoi ? 😋', 'T’es où ?']
            : d.de === etat.moiId ? []
            : /\?/.test(d.texte || '') ? ['Oui 😋', 'J’arrive 🛵', 'Pas aujourd’hui'] : ['D’accord 👍', 'J’arrive 🛵', 'On mange quoi ? 😋'];
        zone.hidden = !choix.length;
        zone.innerHTML = choix.map(function(c) { return '<button type="button" data-rapide="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
        const fil = ecran.querySelector('.mq-fil');
        fil.scrollTop = fil.scrollHeight;   // les boutons prennent de la place : le dernier message reste visible
    }
    function fermerConv(depuisRetour) {
        if (!etat.ouvert) return;
        etat.ouvert = null;
        ecran.querySelector('.maquis').classList.remove('conv-ouverte');
        document.body.classList.remove('mq-conv-ouverte');
        rendreListe();
        if (!depuisRetour && history.state && history.state.maquis) history.back();
    }

    // Une bulle (ou une carte, ou une ligne « toc-toc ») dans le fil
    function ajouterAuFil(m, anime) {
        const fil = ecran.querySelector('.mq-fil');
        if (!fil) return;
        const debut = fil.querySelector('.mq-debut');
        if (debut) debut.remove();
        if (m.type === 'reaction') { majReactions(m.cible); return; }
        if (m.ephemere && etat.effaces.includes(String(m.id))) return;
        const moi = m.de === etat.moiId;
        const el = document.createElement('div');
        el.dataset.id = m.id;
        if (m.type === 'toc') {
            el.className = 'mq-systeme' + (anime ? ' entre' : '');
            el.textContent = '👊 ' + (moi ? 'Tu as fait toc-toc à ' + pseudoDe(etat.ouvert) : pseudoDe(m.de) + ' t’a fait toc-toc !');
            fil.appendChild(el);
            fil.scrollTop = fil.scrollHeight;
            return;
        }
        // On regroupe les bulles qui se suivent : l'avatar ne s'affiche que sur la dernière
        const precedent = fil.lastElementChild;
        if (precedent && precedent.dataset.de === m.de && !precedent.classList.contains('mq-systeme')) precedent.classList.add('suite');
        el.className = 'mq-msg ' + (moi ? 'moi' : 'lui') + (anime ? ' entre' : '');
        el.dataset.de = m.de;
        let contenu = '';
        const cite = m.cible && (etat.messages[etat.ouvert] || []).find(function(x) { return String(x.id) === String(m.cible); });
        if (cite) contenu += '<span class="mq-cite"><b>' + esc(pseudoDe(cite.de)) + '</b>' + esc(apercu(cite)) + '</span>';
        const nEmoji = m.type === 'texte' ? emojisSeuls(m.texte) : 0;
        if (m.type === 'geste') {
            contenu += '<span class="mq-geste">' + tete(m.de, m.texte) + '</span><small class="mq-geste-nom">' + esc(AV.GESTES[m.texte] ? AV.GESTES[m.texte].nom : '') + '</small>';
        } else if (m.type === 'plat') {
            const p = trouverPlat(m.texte);
            contenu += p ? '<span class="mq-plat"><span class="mq-plat-img">' + htmlImage(p) + '</span><b>' + esc(p.nom) + '</b><small>' + esc(p.desc || '') + '</small>' +
                '<span class="mq-plat-bas"><em>' + formatPrix(prixFinal(p)) + '</em><button type="button" data-ajouter-plat="' + esc(p.id) + '">＋ Panier</button></span>' +
                '<button type="button" class="mq-plat-voir" data-voir-plat="' + esc(p.id) + '">Voir son histoire</button></span>' : '';
        } else if (m.type === 'sticker') {
            const id = String(m.texte), aMoi = etat.mesStickers.includes(id);
            contenu += '<span class="mq-sticker">' + imageSticker(id) + '</span>' +
                (!moi && !aMoi && etat.stickers[id] ? '<button type="button" class="mq-stk-garder" data-stk-garder="' + esc(id) + '">＋ Ajouter à mes stickers</button>' : '');
        } else if (nEmoji) {
            const premier = Array.from(m.texte.trim())[0] + (m.texte.trim().codePointAt(1) === 0xFE0F ? '️' : '');
            contenu += '<span class="mq-gros-emoji n' + nEmoji + ' anim-' + (ANIM_EMOJI[premier] || ANIM_EMOJI[Array.from(m.texte.trim())[0]] || 'rebond') + '">' +
                Array.from(m.texte.trim()).filter(function(c) { return c.trim(); }).map(function(c, i) { return '<i style="--d:' + (i * 0.15) + 's">' + esc(c) + '</i>'; }).join('') + '</span>';
        } else {
            contenu += '<span class="mq-texte-msg">' + esc(m.texte) + '</span>';
        }
        el.innerHTML =
            (!moi ? '<span class="mq-mini mq-auteur">' + tete(m.de) + '</span>' : '') +
            '<div class="mq-bulle' + (nEmoji || m.type === 'geste' || m.type === 'sticker' ? ' nue' : '') + (m.type === 'plat' ? ' carte' : '') + (m.ephemere ? ' ephemere' : '') + '">' +
                contenu +
                '<span class="mq-heure">' + (m.ephemere ? '👻 ' : '') + heure(m.t) + '</span>' +
            '</div>' +
            '<span class="mq-reacts"></span>';
        fil.appendChild(el);
        majReactions(m.id);
        if (m.ephemere) programmerEffacement(el, m);
        fil.scrollTop = fil.scrollHeight;
    }
    function majReactions(cibleId) {
        const el = ecran.querySelector('.mq-msg[data-id="' + cibleId + '"] .mq-reacts');
        if (!el) return;
        const r = (etat.messages[etat.ouvert] || []).filter(function(m) { return m.type === 'reaction' && String(m.cible) === String(cibleId); });
        const compte = {};
        r.forEach(function(m) { compte[m.texte] = (compte[m.texte] || 0) + 1; });
        el.innerHTML = Object.keys(compte).map(function(e) { return '<i class="pop">' + esc(e) + (compte[e] > 1 ? '<small>' + compte[e] + '</small>' : '') + '</i>'; }).join('');
    }
    function programmerEffacement(el, m) {
        el.style.setProperty('--duree', EPHEMERE_MS + 'ms');
        el.classList.add('compte');
        setTimeout(function() {
            el.classList.add('dissout');
            setTimeout(function() { el.remove(); }, 900);
            etat.effaces.push(String(m.id));
            ecrireJSON('gramoMaquisEffaces', etat.effaces.slice(-300));
        }, EPHEMERE_MS);
    }

    // L'avatar de la scène joue un geste, puis reprend sa vie normale
    function jouerGeste(id, geste) {
        if (!geste || !AV.GESTES[geste]) return;
        const acteur = ecran.querySelector('.mq-acteur[data-acteur="' + id + '"]');
        if (!acteur) return;
        const miroir = acteur.classList.contains('moi');
        const svg = acteur.querySelector('svg');
        const tmp = document.createElement('div');
        tmp.innerHTML = corps(id, geste, miroir);
        svg.replaceWith(tmp.firstElementChild);
        acteur.classList.remove('joue'); void acteur.offsetWidth; acteur.classList.add('joue');
        clearTimeout(acteur._t);
        acteur._t = setTimeout(function() {
            const s = acteur.querySelector('svg');
            const t2 = document.createElement('div');
            t2.innerHTML = corps(id, null, miroir);
            if (s) s.replaceWith(t2.firstElementChild);
            acteur.classList.remove('joue');
        }, (AV.GESTES[geste].dur || 2) * 1000 + 200);
    }
    function bulleScene(id, emoji) {
        const acteur = ecran.querySelector('.mq-acteur[data-acteur="' + id + '"]');
        if (!acteur) return;
        const b = document.createElement('span');
        b.className = 'mq-flotte';
        b.textContent = emoji;
        acteur.appendChild(b);
        setTimeout(function() { b.remove(); }, 1600);
    }
    // Pluie d'emojis sur tout l'écran
    function pluie(emoji) {
        const zone = ecran.querySelector('.mq-pluie');
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        for (let i = 0; i < 26; i++) {
            const s = document.createElement('span');
            s.textContent = emoji;
            s.style.left = (Math.random() * 100) + '%';
            s.style.fontSize = (18 + Math.random() * 26) + 'px';
            s.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
            s.style.animationDelay = (Math.random() * 0.6) + 's';
            s.style.setProperty('--x', ((Math.random() - 0.5) * 120) + 'px');
            s.style.setProperty('--r', ((Math.random() - 0.5) * 540) + 'deg');
            zone.appendChild(s);
            setTimeout(function() { s.remove(); }, 4000);
        }
    }
    function effetsEmoji(m) {
        if (m.type !== 'texte') return;
        const n = emojisSeuls(m.texte);
        const t = (m.texte || '').trim();
        const trouve = Object.keys(PLUIE).find(function(e) { return t.indexOf(e) !== -1; });
        if (n && trouve) pluie(trouve);
        const premier = Array.from(t).find(function(c) { return /\p{Extended_Pictographic}/u.test(c); });
        if (premier) bulleScene(m.de, premier);
    }

    function majEcrit() {
        rendreEntete();
        const fil = ecran.querySelector('.mq-fil');
        if (!fil || !etat.ouvert) { rendreListe(); return; }
        let ind = fil.querySelector('.mq-ecrit');
        const actif = (etat.ecrit[etat.ouvert] || 0) > Date.now();
        if (actif && !ind) {
            ind = document.createElement('div');
            ind.className = 'mq-msg lui mq-ecrit entre';
            ind.innerHTML = '<span class="mq-mini mq-auteur">' + tete(etat.ouvert) + '</span><div class="mq-bulle"><span class="mq-points"><i></i><i></i><i></i></span></div>';
            fil.appendChild(ind);
            fil.scrollTop = fil.scrollHeight;
            const acteur = ecran.querySelector('.mq-acteur.lui');
            if (acteur) acteur.classList.add('reflechit');
        } else if (!actif && ind) {
            ind.remove();
            const acteur = ecran.querySelector('.mq-acteur.lui');
            if (acteur) acteur.classList.remove('reflechit');
        }
        rendreListe();
    }

    // Tiroirs : gestes / emojis / plats
    function ouvrirTiroir(nom) {
        const t = ecran.querySelector('.mq-tiroir');
        if (etat.tiroir === nom) { etat.tiroir = null; t.hidden = true; return; }
        etat.tiroir = nom;
        t.hidden = false;
        if (nom === 'gestes') {
            t.innerHTML = '<p class="mq-tiroir-titre">Ton avatar fait le geste dans la conversation</p><div class="mq-grille-gestes">' + GESTES_CHAT.filter(function(g) { return AV.GESTES[g]; }).map(function(g) {
                const n = AV.GESTES[g].nom;
                return '<button type="button" data-geste="' + g + '"><span>' + n.split(' ')[0] + '</span><small>' + esc(n.split(' ').slice(1).join(' ')) + '</small></button>';
            }).join('') + '</div>';
        } else if (nom === 'emojis') {
            rendreEmojis();
        } else {
            const plats = TOUS.filter(function(p) { return p.nom && !estVerrouille(p); }).slice(0, 40);
            t.innerHTML = '<div class="mq-grille-plats">' + plats.map(function(p) {
                return '<button type="button" data-partager="' + esc(p.id) + '"><span class="mq-plat-img">' + htmlImage(p) + '</span><small>' + esc(p.nom) + '</small></button>';
            }).join('') + '</div>';
        }
    }
    function fermerTiroir() { etat.tiroir = null; const t = ecran.querySelector('.mq-tiroir'); if (t) t.hidden = true; }

    // Sélecteur d'emojis : onglets en bas comme sur un téléphone (récents, catégories, stickers perso)
    function rendreEmojis() {
        const t = ecran.querySelector('.mq-tiroir');
        if (!t || etat.tiroir !== 'emojis') return;
        const onglets = [{ id: 'recents', icone: '🕘', nom: 'Récents' }].concat(EMOJI_CATEGORIES).concat([{ id: 'stickers', icone: '🖼', nom: 'Mes stickers' }]);
        const o = onglets.find(function(x) { return x.id === etat.ongletEmoji; }) || onglets[0];
        let grille;
        if (o.id === 'stickers') {
            grille = '<div class="mq-grille-stickers">' +
                '<button type="button" class="mq-stk-nouveau" data-action="stk-creer"><span>＋</span><small>Créer</small></button>' +
                etat.mesStickers.map(function(id) {
                    return '<span class="mq-stk-case"><button type="button" data-envoyer-sticker="' + esc(id) + '" aria-label="Envoyer ce sticker">' + imageSticker(id) + '</button>' +
                        '<button type="button" class="mq-stk-suppr" data-stk-suppr="' + esc(id) + '" aria-label="Supprimer ce sticker">✕</button></span>';
                }).join('') + '</div>' +
                (etat.mesStickers.length ? '' : '<p class="mq-tiroir-titre">Crée tes propres stickers avec une photo ou un emoji. Ceux que tes potes t’envoient peuvent aussi être ajoutés ici.</p>');
        } else {
            const liste = o.id === 'recents' ? etat.recents : decouperEmojis(o.liste);
            grille = '<div class="mq-grille-emojis">' + liste.map(function(e) { return '<button type="button" data-emoji="' + e + '">' + e + '</button>'; }).join('') + '</div>';
        }
        t.innerHTML = '<p class="mq-tiroir-titre">' + esc(o.nom) + '</p>' + grille +
            '<nav class="mq-emoji-onglets" aria-label="Catégories d’emojis">' + onglets.map(function(x) {
                return '<button type="button" data-emoji-onglet="' + x.id + '" class="' + (x.id === o.id ? 'actif' : '') + '" title="' + esc(x.nom) + '">' + x.icone + '</button>';
            }).join('') + '</nav>';
    }
    function retenirEmoji(e) {
        etat.recents = [e].concat(etat.recents.filter(function(x) { return x !== e; })).slice(0, 32);
        ecrireJSON('gramoEmojisRecents', etat.recents);
    }
    function choisirReponse(m) {
        etat.reponse = m;
        const r = ecran.querySelector('.mq-reponse');
        r.hidden = false;
        r.querySelector('span').innerHTML = '↩ Réponse à <b>' + esc(pseudoDe(m.de)) + '</b> : ' + esc(apercu(m));
        ecran.querySelector('.mq-texte').focus();
        vibrer(15);
    }
    function fermerReponse() { etat.reponse = null; const r = ecran.querySelector('.mq-reponse'); if (r) r.hidden = true; }
    function trouverMsg(id) { return (etat.messages[etat.ouvert] || []).find(function(m) { return String(m.id) === String(id); }); }
    function reagir(id, emoji) {
        envoyer('reaction', emoji, { cible: isNaN(+id) ? id : +id });
        const el = ecran.querySelector('.mq-msg[data-id="' + id + '"] .mq-bulle');
        if (el) { const c = document.createElement('span'); c.className = 'mq-coeur-vole'; c.textContent = emoji; el.appendChild(c); setTimeout(function() { c.remove(); }, 900); }
    }
    function menuReactions(bulle, id) {
        fermerMenuReactions();
        const menu = document.createElement('div');
        menu.className = 'mq-menu-react';
        menu.innerHTML = REACTIONS.map(function(e, i) { return '<button type="button" style="--i:' + i + '" data-reagir="' + e + '" data-cible="' + esc(id) + '">' + e + '</button>'; }).join('') +
            '<button type="button" class="mq-menu-rep" data-repondre="' + esc(id) + '" title="Répondre">↩</button>';
        bulle.parentElement.appendChild(menu);
        vibrer(20);
    }
    function fermerMenuReactions() { ecran.querySelectorAll('.mq-menu-react').forEach(function(m) { m.remove(); }); }

    // ═════════════ AJOUTER UN AMI ═════════════
    let minuterieRecherche = null;
    async function chercher(q) {
        const ul = ecran.querySelector('.mq-resultats');
        if (q.trim().length < 2) { ul.innerHTML = '<li class="mq-aide">Tape au moins 2 lettres.</li>'; return; }
        if (!etat.enLigne) return;
        const r = await SERVEUR.client.rpc('chercher_joueurs', { q: q });
        const res = (r.data || []).map(function(p) { return { id: p.id, pseudo: p.pseudo, avatar: avatarSur(p.avatar) }; });
        ul.innerHTML = res.length ? res.map(function(p) {
            const deja = etat.amis.find(function(a) { return a.id === p.id; });
            const st = deja ? deja.statut : 'aucun';
            if (!deja) etat.amis.push(Object.assign({ statut: 'aucun' }, p));
            return '<li><span class="mq-mini">' + tete(p.id) + '</span><b>' + esc(p.pseudo) + '</b>' +
                (st === 'ok' ? '<small>Déjà ami ✓</small>' : st === 'attente' ? '<small>Demande en cours</small>'
                             : '<button type="button" class="mq-oui" data-demander="' + esc(p.id) + '">Ajouter</button>') + '</li>';
        }).join('') : '<li class="mq-aide">Personne avec ce pseudo. Vérifie l’orthographe, ou demande à ton pote de créer son compte GRAMO.</li>';
    }
    async function demander(id) {
        const a = etat.amis.find(function(x) { return x.id === id; });
        const r = await SERVEUR.client.from('amis').insert({ demandeur: etat.moiId, cible: id });
        if (r.error) { showToast('⚠️ ' + SERVEUR.messageErreur(r.error)); return; }
        a.statut = 'attente'; a.envoyee = true;
        showToast('📨 Demande envoyée à ' + a.pseudo);
        chercher(ecran.querySelector('.mq-cherche').value);
        rendreListe();
    }
    async function accepter(id, oui) {
        const a = etat.amis.find(function(x) { return x.id === id; });
        const r = oui ? await SERVEUR.client.from('amis').update({ statut: 'ok' }).eq('demandeur', id).eq('cible', etat.moiId)
                      : await SERVEUR.client.from('amis').delete().eq('demandeur', id).eq('cible', etat.moiId);
        if (r.error) { showToast('⚠️ ' + SERVEUR.messageErreur(r.error)); return; }
        a.statut = oui ? 'ok' : 'aucun';
        rendreListe();
        if (oui) { showToast('🤝 ' + a.pseudo + ' est maintenant ton ami !'); pluie('🎉'); }
    }

    // ═════════════ ÉVÉNEMENTS ═════════════
    ecran.addEventListener('click', function(e) {
        const t = e.target;
        const b = t.closest('button');
        if (!t.closest('.mq-menu-react') && !t.closest('.mq-bulle')) fermerMenuReactions();
        if (!b) return;
        if (b.dataset.ouvrir) return ouvrirConv(b.dataset.ouvrir);
        if (b.dataset.accepter) return accepter(b.dataset.accepter, true);
        if (b.dataset.refuser) return accepter(b.dataset.refuser, false);
        if (b.dataset.demander) return demander(b.dataset.demander);
        if (b.dataset.tiroir) return ouvrirTiroir(b.dataset.tiroir);
        if (b.dataset.geste) { fermerTiroir(); return envoyer('geste', b.dataset.geste); }
        if (b.dataset.rapide) return envoyer('texte', b.dataset.rapide);
        if (b.dataset.partager) { fermerTiroir(); return envoyer('plat', b.dataset.partager); }
        if (b.dataset.emoji) { const i = ecran.querySelector('.mq-texte'); i.value += b.dataset.emoji; retenirEmoji(b.dataset.emoji); i.focus(); return; }
        if (b.dataset.emojiOnglet) { etat.ongletEmoji = b.dataset.emojiOnglet; return rendreEmojis(); }
        if (b.dataset.envoyerSticker) { fermerTiroir(); return envoyer('sticker', b.dataset.envoyerSticker); }
        if (b.dataset.stkSuppr) { return supprimerSticker(b.dataset.stkSuppr).then(rendreEmojis); }
        if (b.dataset.stkGarder) {
            // Garder le sticker d'un pote : on en fait une copie à soi
            const s = etat.stickers[b.dataset.stkGarder];
            if (!s) return;
            b.disabled = true;
            return enregistrerSticker(s.image).then(function(id) { if (id) { b.textContent = '✓ Dans tes stickers'; showToast('🖼 Sticker ajouté à ta collection'); } else b.disabled = false; });
        }
        if (b.dataset.stkFond) { createur.fond = b.dataset.stkFond; createur.photo = null; ecran.querySelectorAll('[data-stk-fond]').forEach(function(x) { x.classList.toggle('actif', x === b); }); return dessinerSticker(); }
        if (b.dataset.stkEmoji) { createur.emoji = b.dataset.stkEmoji; createur.photo = null; return dessinerSticker(); }
        if (b.dataset.compte) { if (typeof exigerCompte === 'function') exigerCompte('Crée ton compte pour discuter avec tes vrais potes 💬'); return; }
        if (b.dataset.reagir) { fermerMenuReactions(); return reagir(b.dataset.cible, b.dataset.reagir); }
        if (b.dataset.repondre) { fermerMenuReactions(); const m = trouverMsg(b.dataset.repondre); if (m) choisirReponse(m); return; }
        if (b.dataset.ajouterPlat) { changerQuantite(b.dataset.ajouterPlat, +1); b.textContent = '✓ Ajouté'; vibrer(20); return; }
        if (b.dataset.voirPlat) { if (typeof ouvrirFiche === 'function') ouvrirFiche(b.dataset.voirPlat); return; }
        const action = b.dataset.action;
        if (action === 'retour') return fermerConv();
        if (action === 'toc') { envoyer('toc'); b.classList.remove('frappe'); void b.offsetWidth; b.classList.add('frappe'); return; }
        if (action === 'ephemere') {
            etat.ephemere = !etat.ephemere;
            b.setAttribute('aria-pressed', etat.ephemere);
            ecran.querySelector('.mq-saisie').classList.toggle('mode-fantome', etat.ephemere);
            showToast(etat.ephemere ? '👻 Mode éphémère : tes messages s’effacent 10 s après lecture' : 'Mode éphémère désactivé');
            return;
        }
        if (action === 'annuler-reponse') return fermerReponse();
        if (action === 'ajouter') {
            ecran.querySelector('.mq-modale').hidden = false;
            const i = ecran.querySelector('.mq-cherche'); i.value = ''; chercher(''); i.focus();
            return;
        }
        if (action === 'stk-creer') return ouvrirCreateurSticker();
        if (action === 'stk-sans-photo') { createur.photo = null; return dessinerSticker(); }
        if (action === 'stk-enregistrer') {
            b.disabled = true;
            return enregistrerSticker(exporterSticker()).then(function(id) {
                b.disabled = false;
                if (!id) return;
                ecran.querySelector('.mq-stk-modale').hidden = true;
                showToast('🎉 Sticker créé ! Touche-le pour l’envoyer.');
                etat.ongletEmoji = 'stickers';
                if (etat.tiroir === 'emojis') rendreEmojis(); else if (etat.ouvert) ouvrirTiroir('emojis');
            });
        }
        if (action === 'fermer-modale') { const mod = b.closest('.mq-modale'); if (mod) mod.hidden = true; }
    });
    ecran.addEventListener('change', function(e) {
        if (e.target.classList.contains('mq-stk-fichier')) chargerPhotoSticker(e.target.files[0]);
    });
    ecran.addEventListener('click', function(e) { if (e.target.classList.contains('mq-modale')) e.target.hidden = true; });

    ecran.addEventListener('submit', function(e) {
        e.preventDefault();
        const i = ecran.querySelector('.mq-texte');
        const v = i.value.trim();
        if (!v) return;
        i.value = '';
        fermerTiroir();
        envoyer('texte', v);
    });
    let dernierEcrit = 0;
    ecran.addEventListener('input', function(e) {
        if (e.target.classList.contains('mq-cherche')) {
            clearTimeout(minuterieRecherche);
            const v = e.target.value;
            minuterieRecherche = setTimeout(function() { chercher(v); }, 250);
            return;
        }
        if (e.target.classList.contains('mq-stk-texte')) { createur.texte = e.target.value.trim(); dessinerSticker(); return; }
        if (e.target.classList.contains('mq-texte') && etat.enLigne && canal && Date.now() - dernierEcrit > 1500) {
            dernierEcrit = Date.now();
            canal.send({ type: 'broadcast', event: 'ecrit', payload: { de: etat.moiId, a: etat.ouvert } });
        }
    });

    // Double-toucher l'avatar de l'ami = toc-toc ; double-toucher une bulle = ❤️
    ecran.addEventListener('dblclick', function(e) {
        if (e.target.closest('.mq-acteur.lui')) { envoyer('toc'); return; }
        const msg = e.target.closest('.mq-msg[data-id]');
        if (msg && !e.target.closest('button') && !msg.classList.contains('mq-ecrit')) reagir(msg.dataset.id, '❤️');
    });

    // Glisser une bulle vers la droite = répondre ; appui long = réactions ; glisser depuis le bord = retour
    let geste = null;
    ecran.addEventListener('pointerdown', function(e) {
        const msg = e.target.closest('.mq-msg[data-id]');
        const conv = e.target.closest('.mq-conv');
        if (!conv) return;
        geste = { x: e.clientX, y: e.clientY, msg: msg, bord: e.clientX < 28, dx: 0, long: null };
        if (msg && !msg.classList.contains('mq-ecrit') && !e.target.closest('button')) {
            geste.long = setTimeout(function() {
                geste && (geste.fait = true);
                menuReactions(msg.querySelector('.mq-bulle'), msg.dataset.id);
            }, 450);
        }
    });
    ecran.addEventListener('pointermove', function(e) {
        if (!geste) return;
        geste.dx = e.clientX - geste.x;
        const dy = e.clientY - geste.y;
        if (Math.abs(geste.dx) > 8 || Math.abs(dy) > 8) clearTimeout(geste.long);
        if (geste.msg && geste.dx > 0 && Math.abs(geste.dx) > Math.abs(dy) && !geste.bord) {
            geste.msg.style.transform = 'translateX(' + Math.min(geste.dx, 80) + 'px)';
            geste.msg.classList.toggle('pret-repondre', geste.dx > 60);
        }
    });
    function finGeste() {
        if (!geste) return;
        clearTimeout(geste.long);
        if (geste.bord && geste.dx > 80) fermerConv();
        else if (geste.msg) {
            if (geste.dx > 60) { const m = trouverMsg(geste.msg.dataset.id); if (m) choisirReponse(m); }
            geste.msg.style.transform = '';
            geste.msg.classList.remove('pret-repondre');
        }
        geste = null;
    }
    ecran.addEventListener('pointerup', finGeste);
    ecran.addEventListener('pointercancel', finGeste);
    ecran.addEventListener('contextmenu', function(e) { if (e.target.closest('.mq-msg')) e.preventDefault(); });

    window.addEventListener('popstate', function(e) {
        if (etat.ouvert && !(e.state && e.state.maquis)) fermerConv(true);
    });
    document.addEventListener('keydown', function(e) {
        if (e.key !== 'Escape' || ecran.hidden) return;
        const mod = ecran.querySelector('.mq-modale:not([hidden])');
        if (mod) mod.hidden = true; else if (etat.tiroir) fermerTiroir(); else fermerConv();
    });

    // ═════════════ DÉMARRAGE ═════════════
    // Tant que le chat n'est pas en ligne (pas de compte, serveur pas prêt), on réessaie à chaque visite
    let demarrage = null;
    function demarrer() {
        if (etat.enLigne) return Promise.resolve();
        if (!demarrage) demarrage = lancer().finally(function() { demarrage = null; });
        return demarrage;
    }
    async function lancer() {
        if (!init) { init = true; squelette(); }
        let statut = 'serveur';
        try { statut = await essayerEnLigne(); } catch (e) { statut = 'serveur'; }
        const bloc = ecran.querySelector('.mq-etat');
        ecran.querySelector('.mq-ajouter').hidden = statut !== 'ok';
        bloc.hidden = statut === 'ok';
        if (statut === 'compte') {
            // Un exemple dessiné, pour montrer à quoi ressemble une discussion
            const perso = function(cfg) { return '<span class="mq-mini">' + dessinerAvatar(AV.migrer(cfg), {}) + '</span>'; };
            const a = perso({ coiffure: 'afro' }), b = perso({ coiffure: 'locks', couleurTenue: '#00A86B' });
            bloc.innerHTML = '<div class="mq-exemple" aria-hidden="true">' +
                    '<p>' + a + '<span>T’as faim ? 😋</span></p><p class="moi">' + b + '<span>Garba au Plateau ?</span></p><p>' + a + '<span>J’arrive 🛵</span></p></div>' +
                '<h2>Discute avec tes vrais potes</h2>' +
                '<p>Crée ton compte GRAMO (ou connecte-toi) pour ajouter tes amis, leur écrire en direct et partager tes plats et tes stickers.</p>' +
                '<button type="button" class="btn-primary" data-compte="1">Créer mon compte</button>';
        } else if (statut === 'serveur') {
            bloc.innerHTML = '<div class="mq-etat-ico">🛠</div><h2>Le Maquis arrive bientôt</h2>' +
                '<p>Le chat n’est pas encore activé sur le serveur GRAMO. Reviens un peu plus tard !</p>';
        }
        rendreListe();
        if (statut === 'ok' && !ecran.hidden && window.matchMedia('(min-width: 761px)').matches) {
            const premier = etat.amis.find(function(a) { return a.statut === 'ok'; });
            if (premier) ouvrirConv(premier.id, true);
        }
    }
    document.addEventListener('ecran:affiche', function(e) {
        if (e.detail === 'chat') demarrer();
        else if (etat.ouvert) { document.body.classList.remove('mq-conv-ouverte'); }
        if (e.detail === 'chat' && etat.ouvert && window.matchMedia('(max-width: 760px)').matches) document.body.classList.add('mq-conv-ouverte');
    });
    if (location.hash === '#/chat') demarrer();
    // Pastille du haut : si on est connecté, on se branche dès le chargement pour être prévenu des messages
    setTimeout(function() { if (!etat.enLigne && typeof SERVEUR !== 'undefined' && SERVEUR.connecte && SERVEUR.connecte()) demarrer(); }, 2500);

    // Écrit… : on rafraîchit l'indicateur quand il expire
    setInterval(function() { if (init && Object.keys(etat.ecrit).some(function(k) { return etat.ecrit[k] && etat.ecrit[k] < Date.now(); })) { Object.keys(etat.ecrit).forEach(function(k) { if (etat.ecrit[k] < Date.now()) etat.ecrit[k] = 0; }); majEcrit(); } }, 1000);
})();
