// Génère supabase/prix-serveur.sql à partir de js/menu-data.js.
// La base calcule alors elle-même le prix et les Kermones de chaque commande :
// un client ne peut plus envoyer un faux total ni s'offrir des Kermones.
// À relancer (puis recoller le SQL dans Supabase) chaque fois que les prix du menu changent :
//   node scripts/prix-sql.js

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const racine = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(racine, 'js', 'menu-data.js'), 'utf8');
const bac = {};
vm.runInNewContext(source + '\n;this.MENU = MENU;', bac);

const sql = function(t) { return "'" + String(t).replace(/'/g, "''") + "'"; };
const lignes = [];
Object.keys(bac.MENU).forEach(function(cat) {
    bac.MENU[cat].forEach(function(p) {
        if (!p.nom || typeof p.prix !== 'number') return;   // case « Bientôt » : pas commandable
        // même arrondi que prixFinal() dans js/menu.js
        const prix = p.promo ? Math.round(p.prix * (1 - p.promo / 100) / 50) * 50 : p.prix;
        lignes.push('    (' + [sql(p.id), sql(p.nom), sql(cat), prix, p.kermones || 0].join(', ') + ')');
        // Variantes : chacune a son prix (même nom complet que dans js/menu.js)
        (p.variantes || []).forEach(function(v) {
            const promo = v.promo !== undefined ? v.promo : p.promo;   // la promo du plat vaut pour ses variantes
            const pv = promo ? Math.round(v.prix * (1 - promo / 100) / 50) * 50 : v.prix;
            lignes.push('    (' + [sql(v.id), sql(p.nom + ' · ' + v.nom), sql(cat), pv, v.kermones || 0].join(', ') + ')');
        });
    });
});

const modele = fs.readFileSync(path.join(__dirname, 'prix-serveur.modele.sql'), 'utf8');
const sortie = modele.replace('-- {{PLATS}}', lignes.join(',\n'));
fs.writeFileSync(path.join(racine, 'supabase', 'prix-serveur.sql'), sortie);
console.log('✅ supabase/prix-serveur.sql : ' + lignes.length + ' plats');
