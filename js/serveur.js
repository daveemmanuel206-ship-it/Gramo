// ══════════════════════════════════════════════════════════════
// SERVEUR : comptes, profil et commandes sur Supabase.
// Si js/config.js est vide, rien ne change : tout reste en localStorage.
// ══════════════════════════════════════════════════════════════
const SERVEUR = {
    actif: !!(GRAMO_SUPABASE.url && GRAMO_SUPABASE.cle),
    client: null,
    utilisateur: null,
};

// Charge la bibliothèque Supabase seulement si on en a besoin
SERVEUR.pret = !SERVEUR.actif ? Promise.resolve(null) : new Promise(function(resoudre) {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    s.onload = function() {
        SERVEUR.client = supabase.createClient(GRAMO_SUPABASE.url, GRAMO_SUPABASE.cle);
        SERVEUR.client.auth.onAuthStateChange(function(evenement, session) {
            SERVEUR.utilisateur = session ? session.user : null;
            if (evenement === 'SIGNED_IN' || evenement === 'INITIAL_SESSION') {
                if (session) setTimeout(recupererProfil, 0);   // hors du callback (conseil Supabase)
            }
        });
        resoudre(SERVEUR.client);
    };
    s.onerror = function() { SERVEUR.actif = false; SERVEUR.echec = true; resoudre(null); };   // hors-ligne : mode local
    document.head.appendChild(s);
});

SERVEUR.connecte = function() { return !!SERVEUR.utilisateur; };

// Traduit les erreurs Supabase en phrases simples
function messageErreur(err) {
    const m = (err && err.message) || '';
    // Pseudo pris : règle « un pseudo unique » de la base (pseudo-unique.sql).
    // À l'inscription, Supabase ne renvoie que « Database error saving new user ».
    if (/pseudo_deja_utilise|profiles_pseudo_unique|Database error saving new user/i.test(m) || (err && err.code === '23505')) return 'Ce pseudo est déjà utilisé : choisis-en un autre.';
    if (/Invalid login/i.test(m)) return 'Email ou mot de passe incorrect.';
    if (/already registered|already been registered/i.test(m)) return 'Cet email a déjà un compte : connecte-toi.';
    if (/Password should be/i.test(m)) return 'Mot de passe trop court (6 caractères minimum).';
    if (/valid email|invalid format/i.test(m)) return 'Adresse email invalide.';
    if (/Email not confirmed/i.test(m)) return 'Confirme d’abord ton email avec le code reçu.';
    if (/expired|invalid.*(otp|token)|token.*invalid/i.test(m)) return 'Code incorrect ou expiré.';
    if (/email rate limit/i.test(m)) return 'Trop d’emails envoyés pour le moment : réessaie dans une heure.';
    // Le serveur d'envoi (SMTP Brevo) a refusé l'email : identifiants, expéditeur non vérifié ou clé expirée
    if (/error sending|sending .*email|smtp|mail server/i.test(m)) return 'L’email n’a pas pu être envoyé (réglage SMTP de Supabase à vérifier). Réessaie dans quelques minutes.';
    if (/signups? not allowed|signup.*disabled/i.test(m)) return 'Les inscriptions sont fermées pour le moment.';
    if (/rate limit|security purposes/i.test(m)) return 'Trop d’essais : attends une minute avant de redemander un code.';
    if (/fetch|network/i.test(m)) return 'Pas de connexion internet.';
    return m || 'Erreur inconnue.';
}
SERVEUR.messageErreur = messageErreur;

// « Ce pseudo est-il libre ? » (son propre pseudo compte comme libre).
// Si la vérification échoue (hors-ligne, SQL pas encore installé), on laisse passer :
// la base refusera quand même un doublon.
SERVEUR.pseudoDisponible = async function(pseudo) {
    await SERVEUR.pret;
    if (!SERVEUR.client) return true;
    const r = await SERVEUR.client.rpc('pseudo_disponible', { p_pseudo: pseudo });
    return r.error ? true : r.data !== false;
};

SERVEUR.inscrire = async function(email, motDePasse, pseudo, avatar) {
    await SERVEUR.pret;
    if (!(await SERVEUR.pseudoDisponible(pseudo))) throw new Error('pseudo_deja_utilise');
    const r = await SERVEUR.client.auth.signUp({ email: email, password: motDePasse, options: { data: { pseudo: pseudo } } });
    if (r.error) throw r.error;
    // Avatar à envoyer dès que la session existe (tout de suite, ou après confirmation de l'email)
    try { localStorage.setItem('gramoAvatarAEnvoyer', '1'); } catch (e) {}
    return { confirmer: !r.data.session };
};

// Code à 6 chiffres reçu par email (vérification de l'inscription)
SERVEUR.verifierCode = async function(email, code) {
    await SERVEUR.pret;
    const r = await SERVEUR.client.auth.verifyOtp({ email: email, token: code, type: 'signup' });
    if (r.error) throw r.error;
};

SERVEUR.renvoyerCode = async function(email) {
    await SERVEUR.pret;
    const r = await SERVEUR.client.auth.resend({ type: 'signup', email: email });
    if (r.error) throw r.error;
};

SERVEUR.connecter = async function(email, motDePasse) {
    await SERVEUR.pret;
    const r = await SERVEUR.client.auth.signInWithPassword({ email: email, password: motDePasse });
    if (r.error) throw r.error;
};

SERVEUR.deconnecter = async function() {
    await SERVEUR.pret;
    if (SERVEUR.client) await SERVEUR.client.auth.signOut();
};

// Met à jour le profil (seules les colonnes autorisées passent, cf. schema.sql).
// Renvoie l'erreur éventuelle (ex. pseudo déjà pris), sinon null.
SERVEUR.majProfil = async function(champs) {
    if (!SERVEUR.connecte()) return null;
    const r = await SERVEUR.client.from('profiles').update(champs).eq('id', SERVEUR.utilisateur.id);
    if (r.error) console.warn('Profil non synchronisé :', r.error.message);
    return r.error || null;
};

// À la connexion : le serveur fait foi pour le pseudo, l'avatar et les infos
async function recupererProfil() {
    const r = await SERVEUR.client.from('profiles').select('pseudo, telephone, quartier, adresse, avatar, kermones').eq('id', SERVEUR.utilisateur.id).single();
    if (r.error || !r.data) return;
    const p = r.data;
    let aEnvoyer = false;
    try { aEnvoyer = localStorage.getItem('gramoAvatarAEnvoyer') === '1'; } catch (e) {}
    if (aEnvoyer || !p.avatar) {
        // Compte tout neuf : on envoie l'avatar créé sur le téléphone
        await SERVEUR.majProfil({ avatar: avatarPerso });
        try { localStorage.removeItem('gramoAvatarAEnvoyer'); } catch (e) {}
    } else {
        avatarPerso = AV.migrer(p.avatar);
        try { localStorage.setItem('gramoAvatarPerso', JSON.stringify(avatarPerso)); } catch (e) {}
    }
    try {
        localStorage.setItem('gramoUsername', p.pseudo);
        const infos = JSON.parse(localStorage.getItem('gramo-infos') || '{}');
        localStorage.setItem('gramo-infos', JSON.stringify({
            telephone: p.telephone || infos.telephone || '',
            quartier: p.quartier || infos.quartier || '',
            adresse: p.adresse || infos.adresse || '',
        }));
    } catch (e) {}
    applyUserProfile(p.pseudo);
    document.dispatchEvent(new CustomEvent('serveur:profil', { detail: p }));
}

// Après chaque paiement : la commande part en cuisine
document.addEventListener('commande:payee', function(e) {
    if (!SERVEUR.connecte()) return;
    const c = e.detail;
    let infos = {};
    try { infos = JSON.parse(localStorage.getItem('gramo-infos') || '{}'); } catch (err) {}
    // On envoie seulement QUELS plats et COMBIEN : la base calcule elle-même le prix et les Kermones
    // (supabase/prix-serveur.sql), un faux total envoyé par l'appli serait ignoré.
    SERVEUR.client.rpc('passer_commande', {
        p_articles: (c.articles || []).map(function(a) { return { id: a.id, quantite: a.quantite }; }),
        p_code: c.code || null,
        p_recompenses: c.recompenses || 0,
        p_mode: c.mode,
        p_camion: c.mode === 'livraison' ? null : (c.camion || null),
        p_moyen: c.moyen || null,
        p_reference: c.reference || null,
        p_note: c.note || null,
        p_adresse: c.mode === 'livraison' ? (c.adresse || infos.adresse || '') : null,
        p_telephone: infos.telephone || null,
    }).then(function(r) {
        if (r.error) { console.warn('Commande non envoyée :', r.error.message); showToast('⚠️ Commande non transmise à la cuisine : ' + messageErreur(r.error)); return; }
        const s = r.data && r.data[0];
        // Si l'appli et le serveur ne trouvent pas le même total, c'est le serveur qui a raison
        if (s && s.total !== c.total) console.warn('Total corrigé par le serveur :', c.total, '→', s.total);
    });
});

// ══════════════════════════════════════════════════════════════
// HORS CONNEXION : l'appli reste utilisable (menu, jeux, profil, panier),
// grâce au service worker (sw.js) qui garde une copie des fichiers.
// Un bandeau prévient ; les commandes et le chat attendent le retour du réseau.
// ══════════════════════════════════════════════════════════════
(function() {
    let bandeau = null;
    function maj() {
        const hors = !navigator.onLine;
        document.documentElement.classList.toggle('hors-ligne', hors);
        if (hors && !bandeau) {
            bandeau = document.createElement('div');
            bandeau.className = 'bandeau-hors-ligne';
            bandeau.setAttribute('role', 'status');
            bandeau.textContent = '📴 Hors connexion : menu, jeux et profil marchent. Commandes et chat dès le retour du réseau.';
            document.body.appendChild(bandeau);
        }
        if (bandeau) bandeau.hidden = !hors;
    }
    window.addEventListener('offline', function() { maj(); showToast('📴 Plus de connexion : tu peux continuer à regarder le menu et à jouer'); });
    window.addEventListener('online', function() {
        maj();
        showToast('✅ Connexion revenue !');
        // L'appli a démarré sans réseau : on la recharge pour retrouver ton compte (sauf en pleine partie de Food Truck)
        if (SERVEUR.echec && location.hash !== '#/truck') setTimeout(function() { location.reload(); }, 1200);
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maj); else maj();
})();
