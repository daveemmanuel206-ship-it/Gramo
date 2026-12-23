// ══════════════════════════════════════════════════════════════
// Page de gestion : chiffre d'affaires, plats vendus, commandes en cours.
// Réservée aux comptes « admin » : la base le vérifie (supabase/admin.sql),
// cette page ne fait que l'afficher. Aucune donnée personnelle de client.
// ══════════════════════════════════════════════════════════════
const $ = function(id) { return document.getElementById(id); };
const MODES = { livraison: '🛵 Livraison', emporter: '🥡 À emporter', surplace: '🍽️ Sur place' };
const STATUTS = { recue: '📥 Reçue', en_cuisine: '🔥 En cuisine', prete: '✅ Prête', en_route: '🛵 En route', livree: '🙌 Remise', annulee: '❌ Annulée' };
let client = null, minuteur = null;

function echapper(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function(c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}
function fcfa(n) { return (Number(n) || 0).toLocaleString('fr-FR') + ' F'; }
function heure(d) { return new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }

if (!GRAMO_SUPABASE.url || !GRAMO_SUPABASE.cle) {
    $('etat').textContent = 'js/config.js est vide.';
} else {
    client = supabase.createClient(GRAMO_SUPABASE.url, GRAMO_SUPABASE.cle);
    client.auth.getSession().then(function(r) { r.data.session ? entrer() : montrerConnexion(); });
}

function montrerConnexion() {
    $('connexion').hidden = false; $('tableau').hidden = true;
    ['deconnexion', 'periode', 'actualiser'].forEach(function(id) { $(id).hidden = true; });
}

$('connexion').addEventListener('submit', async function(e) {
    e.preventDefault();
    $('erreur').textContent = '';
    const r = await client.auth.signInWithPassword({ email: $('email').value.trim(), password: $('mdp').value });
    if (r.error) { $('erreur').textContent = 'Email ou mot de passe incorrect.'; return; }
    entrer();
});
$('deconnexion').addEventListener('click', async function() { await client.auth.signOut(); location.reload(); });
$('periode').addEventListener('change', charger);
$('actualiser').addEventListener('click', charger);

async function entrer() {
    const r = await client.rpc('mon_role');
    if (r.error || r.data !== 'admin') {
        await client.auth.signOut();
        montrerConnexion();
        $('erreur').textContent = 'Ce compte n’est pas administrateur.';
        return;
    }
    $('connexion').hidden = true; $('tableau').hidden = false;
    ['deconnexion', 'periode', 'actualiser'].forEach(function(id) { $(id).hidden = false; });
    await charger();
    clearInterval(minuteur);
    minuteur = setInterval(charger, 60000);   // mise à jour toute seule chaque minute
}

async function charger() {
    $('etat').textContent = 'Mise à jour…';
    const r = await client.rpc('stats_admin', { p_jours: Number($('periode').value) });
    if (r.error) {
        $('etat').textContent = /stats_admin/.test(r.error.message) ? '⚠️ Lance supabase/admin.sql dans Supabase.' : '⚠️ ' + r.error.message;
        return;
    }
    afficher(r.data);
    $('etat').textContent = 'À jour à ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function afficher(s) {
    const a = s.aujourdhui, p = s.periode;
    $('chiffres').innerHTML = [
        ['Aujourd’hui', fcfa(a.ca), true],
        ['Commandes du jour', a.commandes],
        ['Panier moyen', fcfa(p.panier_moyen)],
        ['CA sur ' + s.jours + ' j', fcfa(p.ca), true],
        ['Commandes sur ' + s.jours + ' j', p.commandes],
        ['Clients actifs', p.clients_actifs],
        ['Nouveaux clients', s.clients.nouveaux + ' / ' + s.clients.total],
        ['Kermones données', p.kermones.toLocaleString('fr-FR')],
    ].map(function(c) {
        return '<div class="chiffre' + (c[2] ? ' vedette' : '') + '"><small>' + c[0] + '</small><b>' + echapper(c[1]) + '</b></div>';
    }).join('');

    // Barres du chiffre d'affaires, une par jour
    const max = Math.max.apply(null, s.par_jour.map(function(j) { return j.ca; }).concat([1]));
    $('courbe').innerHTML = s.par_jour.map(function(j) {
        const h = Math.round(j.ca / max * 100);
        return '<div style="height:' + Math.max(h, j.ca ? 2 : 0) + '%" title="' + echapper(new Date(j.jour).toLocaleDateString('fr-FR') + ' : ' + fcfa(j.ca) + ' · ' + j.commandes + ' commande(s)') + '"></div>';
    }).join('');
    const jours = s.par_jour;
    $('axe').innerHTML = jours.length ? '<span>' + new Date(jours[0].jour).toLocaleDateString('fr-FR') + '</span><span>max ' + fcfa(max === 1 ? 0 : max) + '</span><span>aujourd’hui</span>' : '';

    const topMax = Math.max.apply(null, s.top_plats.map(function(t) { return t.quantite; }).concat([1]));
    $('top').innerHTML = s.top_plats.length ? s.top_plats.map(function(t) {
        return '<div class="ligne"><div class="nom"><span>' + echapper(t.nom) + '</span><b>' + t.quantite + ' · ' + fcfa(t.ca) + '</b></div>' +
            '<div class="jauge"><i style="width:' + Math.round(t.quantite / topMax * 100) + '%"></i></div></div>';
    }).join('') : '<p class="vide">Pas encore de vente sur la période.</p>';

    const enCours = Object.keys(s.en_cours);
    $('encours').innerHTML = enCours.length ? enCours.map(function(k) {
        return '<span class="pastille">' + (STATUTS[k] || k) + ' <b>' + s.en_cours[k] + '</b></span>';
    }).join('') : '<p class="vide">Aucune commande en cours.</p>';

    const totalModes = Object.values(s.par_mode).reduce(function(t, n) { return t + n; }, 0) || 1;
    $('modes').innerHTML = Object.keys(MODES).map(function(k) {
        const n = s.par_mode[k] || 0;
        return '<div class="ligne"><div class="nom"><span>' + MODES[k] + '</span><b>' + n + ' · ' + Math.round(n / totalModes * 100) + ' %</b></div>' +
            '<div class="jauge"><i style="width:' + Math.round(n / totalModes * 100) + '%"></i></div></div>';
    }).join('');

    $('dernieres').innerHTML = s.dernieres.length ? '<table><thead><tr><th>N°</th><th>Client</th><th>Quand</th><th>Mode</th><th>Statut</th><th class="prix">Total</th></tr></thead><tbody>' +
        s.dernieres.map(function(d) {
            return '<tr><td>#' + d.id + '</td><td>' + echapper(d.pseudo) + '</td><td>' + heure(d.created_at) + '</td><td>' + (MODES[d.mode] || echapper(d.mode)) +
                '</td><td><span class="statut">' + (STATUTS[d.statut] || echapper(d.statut)) + '</span></td><td class="prix">' + fcfa(d.total) + '</td></tr>';
        }).join('') + '</tbody></table>' : '<p class="vide">Aucune commande pour l’instant.</p>';
}
