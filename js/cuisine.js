// ══════════════════════════════════════════════════════════════
// Écran cuisine : les commandes arrivent en direct (Supabase Realtime).
// Réservé aux comptes « cuisine » ou « admin » (vérifié aussi par la base).
// La cuisine ne voit jamais les adresses : elles sont dans une autre table.
// ══════════════════════════════════════════════════════════════
const $ = function(id) { return document.getElementById(id); };
const SUIVANT = { recue: 'en_cuisine', en_cuisine: 'prete', prete: 'livree' };
const BOUTON = { recue: '🔥 Je lance', en_cuisine: '✅ C’est prêt', prete: '🙌 Remise au client' };
const MODES = { livraison: '🛵 Livraison', emporter: '🥡 À emporter', surplace: '🍽️ Sur place' };
let client = null, commandes = [], dejaVues = new Set(), premierChargement = true;

function echapper(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function(c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

function depuis(date) {
    const min = Math.floor((Date.now() - new Date(date)) / 60000);
    return min < 1 ? 'à l’instant' : 'il y a ' + min + ' min';
}

function bip() {   // petit son quand une commande arrive
    try {
        const ctx = new AudioContext(), o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.25, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        o.start(); o.stop(ctx.currentTime + 0.6);
    } catch (e) {}
}

if (!GRAMO_SUPABASE.url || !GRAMO_SUPABASE.cle) {
    $('etat').textContent = 'js/config.js est vide : remplis l’adresse et la clé Supabase.';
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
    if (r.error || !['cuisine', 'admin'].includes(r.data)) {
        await client.auth.signOut();
        montrerConnexion();
        $('erreur').textContent = 'Ce compte n’a pas accès à la cuisine.';
        return;
    }
    $('connexion').hidden = true; $('tableau').hidden = false; $('deconnexion').hidden = false;
    await charger();
    // Temps réel : à chaque nouvelle commande ou changement, on recharge
    client.channel('cuisine')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'commandes' }, charger)
        .subscribe(function(statut) { $('etat').textContent = statut === 'SUBSCRIBED' ? '🟢 En direct' : '🟠 Reconnexion…'; });
    setInterval(afficher, 30000);   // met à jour les « il y a X min »
}

async function charger() {
    const r = await client.from('commandes')
        .select('id, client_pseudo, articles, total, mode, camion, note, statut, created_at')
        .in('statut', ['recue', 'en_cuisine', 'prete'])
        .order('created_at', { ascending: true });
    if (r.error) { $('etat').textContent = '⚠️ ' + r.error.message; return; }
    const nouvelles = r.data.filter(function(c) { return c.statut === 'recue' && !dejaVues.has(c.id); });
    if (nouvelles.length && !premierChargement) bip();
    commandes = r.data;
    afficher(premierChargement ? [] : nouvelles.map(function(c) { return c.id; }));
    commandes.forEach(function(c) { dejaVues.add(c.id); });
    premierChargement = false;
}

function carte(c, nouvelle) {
    const peutAvancer = !(c.statut === 'prete' && c.mode === 'livraison');
    return '<article class="carte' + (nouvelle ? ' nouvelle' : '') + '">' +
        '<div class="haut"><span>#' + c.id + ' · ' + echapper(c.client_pseudo) + '</span><span>' + depuis(c.created_at) + '</span></div>' +
        '<div class="info">' + (MODES[c.mode] || c.mode) + (c.camion && c.mode !== 'livraison' ? ' · ' + echapper(c.camion) : '') + '</div>' +
        '<ul>' + (c.articles || []).map(function(a) { return '<li><b>' + (a.quantite || 1) + '×</b> ' + echapper(a.nom) + '</li>'; }).join('') + '</ul>' +
        (c.note ? '<div class="note">📝 ' + echapper(c.note) + '</div>' : '') +
        '<div class="actions">' +
            (peutAvancer ? '<button class="avancer" data-id="' + c.id + '" data-statut="' + SUIVANT[c.statut] + '">' + BOUTON[c.statut] + '</button>'
                         : '<span class="attente">🛵 En attente du livreur</span>') +
            (c.statut === 'recue' ? '<button class="annuler" data-id="' + c.id + '" data-statut="annulee">Annuler</button>' : '') +
        '</div></article>';
}

function afficher(nouvelles) {
    nouvelles = Array.isArray(nouvelles) ? nouvelles : [];
    ['recue', 'en_cuisine', 'prete'].forEach(function(s) {
        const liste = commandes.filter(function(c) { return c.statut === s; });
        $('n-' + s).textContent = liste.length;
        $('col-' + s).innerHTML = liste.length
            ? liste.map(function(c) { return carte(c, nouvelles.includes(c.id)); }).join('')
            : '<p class="vide">Rien pour l’instant</p>';
    });
}

$('tableau').addEventListener('click', async function(e) {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    if (b.dataset.statut === 'annulee' && !confirm('Annuler la commande #' + b.dataset.id + ' ?')) return;
    b.disabled = true;
    const r = await client.from('commandes').update({ statut: b.dataset.statut }).eq('id', b.dataset.id);
    if (r.error) { alert('Impossible : ' + r.error.message); b.disabled = false; return; }
    charger();
});
