// ══════════════════════════════════════════════════════════════
// Écran livreur (pensé pour le téléphone).
// « À prendre » : les livraisons pas encore confiées (SANS adresse).
// « Mes livraisons » : celles que j'ai prises, AVEC adresse et téléphone.
// La base vérifie tout (supabase/livreur.sql) : rôle, ordre des étapes,
// et un livreur ne voit l'adresse que des commandes qu'il a prises.
// ══════════════════════════════════════════════════════════════
const $ = function(id) { return document.getElementById(id); };
const ETAPE = { recue: '📥 Reçue', en_cuisine: '🔥 En cuisine', prete: '✅ Prête', en_route: '🛵 En route' };
let client = null, monId = null, miennes = [], dispo = [], dejaVues = new Set(), premierChargement = true;

function echapper(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function(c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

function depuis(date) {
    const min = Math.floor((Date.now() - new Date(date)) / 60000);
    return min < 1 ? 'à l’instant' : 'il y a ' + min + ' min';
}

function prix(n) { return Number(n || 0).toLocaleString('fr-FR') + ' F'; }

function bip() {   // petit son quand une livraison devient disponible
    try {
        const ctx = new AudioContext(), o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 660; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.25, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        o.start(); o.stop(ctx.currentTime + 0.5);
        if (navigator.vibrate) navigator.vibrate(200);
    } catch (e) {}
}

if (!GRAMO_SUPABASE.url || !GRAMO_SUPABASE.cle) {
    $('etat').textContent = 'js/config.js est vide.';
} else {
    client = supabase.createClient(GRAMO_SUPABASE.url, GRAMO_SUPABASE.cle);
    client.auth.getSession().then(function(r) { r.data.session ? entrer() : montrerConnexion(); });
}

function montrerConnexion() {
    $('connexion').hidden = false; $('tableau').hidden = true; $('deconnexion').hidden = true;
}

$('connexion').addEventListener('submit', async function(e) {
    e.preventDefault();
    $('erreur').textContent = '';
    const r = await client.auth.signInWithPassword({ email: $('email').value.trim(), password: $('mdp').value });
    if (r.error) { $('erreur').textContent = 'Email ou mot de passe incorrect.'; return; }
    entrer();
});

$('deconnexion').addEventListener('click', async function() {
    await client.auth.signOut();
    location.reload();
});

async function entrer() {
    const r = await client.rpc('mon_role');
    if (r.error || !['livreur', 'admin'].includes(r.data)) {
        await client.auth.signOut();
        montrerConnexion();
        $('erreur').textContent = 'Ce compte n’est pas un compte livreur.';
        return;
    }
    monId = (await client.auth.getUser()).data.user.id;
    $('connexion').hidden = true; $('tableau').hidden = false; $('deconnexion').hidden = false;
    await charger();
    // Temps réel pour mes commandes ; les nouvelles « à prendre » sont revérifiées toutes les 20 s
    client.channel('livreur')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'commandes' }, charger)
        .subscribe(function(s) { $('etat').textContent = s === 'SUBSCRIBED' ? '🟢 En direct' : '🟠 Reconnexion…'; });
    setInterval(charger, 20000);
}

async function charger() {
    const [a, b] = await Promise.all([
        client.rpc('livraisons_a_prendre'),
        client.from('commandes')
            .select('id, client_pseudo, articles, total, note, statut, created_at, livraisons(adresse, telephone)')
            .eq('livreur_id', monId).in('statut', ['en_cuisine', 'prete', 'en_route'])
            .order('created_at', { ascending: true })
    ]);
    if (a.error || b.error) { $('etat').textContent = '⚠️ ' + (a.error || b.error).message; return; }
    const nouvelles = a.data.filter(function(c) { return !dejaVues.has(c.id); });
    if (nouvelles.length && !premierChargement) bip();
    dispo = a.data; miennes = b.data;
    afficher(premierChargement ? [] : nouvelles.map(function(c) { return c.id; }));
    dispo.forEach(function(c) { dejaVues.add(c.id); });
    premierChargement = false;
}

function lienCarte(adresse) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(adresse + ', Abidjan');
}

function carteMienne(c) {
    const l = Array.isArray(c.livraisons) ? c.livraisons[0] : c.livraisons;
    const adresse = l ? l.adresse : '';
    const tel = l && l.telephone ? l.telephone.replace(/[^\d+]/g, '') : '';
    let action = '<span class="attente">⏳ En cuisine : attends qu’elle soit prête</span>';
    if (c.statut === 'prete') action = '<button class="avancer" data-id="' + c.id + '" data-statut="en_route">🛵 Je pars livrer</button>';
    if (c.statut === 'en_route') action = '<button class="avancer" data-id="' + c.id + '" data-statut="livree">✅ Livrée</button>';
    return '<article class="carte">' +
        '<div class="haut"><span>#' + c.id + ' · ' + echapper(c.client_pseudo) + '</span><span class="etape ' + c.statut + '">' + ETAPE[c.statut] + '</span></div>' +
        '<div class="adresse">📍 ' + echapper(adresse || 'Adresse introuvable') + '</div>' +
        '<div class="liens">' +
            (adresse ? '<a class="bouton" target="_blank" rel="noopener" href="' + lienCarte(adresse) + '">🗺️ Itinéraire</a>' : '<span></span>') +
            (tel ? '<a class="bouton" href="tel:' + tel + '">📞 Appeler</a>' : '<span class="attente">Pas de téléphone</span>') +
        '</div>' +
        '<ul>' + (c.articles || []).map(function(x) { return '<li><b>' + (x.quantite || 1) + '×</b> ' + echapper(x.nom) + '</li>'; }).join('') + '</ul>' +
        (c.note ? '<div class="note">📝 ' + echapper(c.note) + '</div>' : '') +
        '<div class="info">Total ' + prix(c.total) + ' · déjà payé dans l’appli · ' + depuis(c.created_at) + '</div>' +
        action + '</article>';
}

function carteDispo(c, nouvelle) {
    return '<article class="carte a-prendre' + (nouvelle ? ' nouvelle' : '') + '">' +
        '<div class="haut"><span>#' + c.id + ' · ' + echapper(c.client_pseudo) + '</span><span class="etape ' + c.statut + '">' + ETAPE[c.statut] + '</span></div>' +
        '<div class="info">' + c.nb_articles + ' article' + (c.nb_articles > 1 ? 's' : '') + ' · ' + prix(c.total) + ' · ' + depuis(c.created_at) + '</div>' +
        '<button class="prendre" data-prendre="' + c.id + '">🙋 Je la prends</button></article>';
}

function afficher(nouvelles) {
    nouvelles = Array.isArray(nouvelles) ? nouvelles : [];
    $('n-miennes').textContent = miennes.length;
    $('n-dispo').textContent = dispo.length;
    $('miennes').innerHTML = miennes.length ? miennes.map(carteMienne).join('') : '<p class="vide">Aucune livraison en cours. Prends-en une plus bas 👇</p>';
    $('dispo').innerHTML = dispo.length ? dispo.map(function(c) { return carteDispo(c, nouvelles.includes(c.id)); }).join('') : '<p class="vide">Rien à livrer pour l’instant</p>';
}

$('tableau').addEventListener('click', async function(e) {
    const p = e.target.closest('button[data-prendre]');
    if (p) {
        p.disabled = true;
        const r = await client.rpc('prendre_livraison', { p_id: Number(p.dataset.prendre) });
        if (r.error) { alert(r.error.message); }
        return charger();
    }
    const b = e.target.closest('button[data-statut]');
    if (!b) return;
    if (b.dataset.statut === 'livree' && !confirm('Commande #' + b.dataset.id + ' remise au client ?')) return;
    b.disabled = true;
    const r = await client.from('commandes').update({ statut: b.dataset.statut }).eq('id', b.dataset.id);
    if (r.error) { alert('Impossible : ' + r.error.message); b.disabled = false; return; }
    charger();
});
