// Copie UNIQUEMENT les fichiers de l'app Gramo dans www/
// (le dossier Gramo contient aussi d'autres projets : Diagnostic, Campus_Troc…
//  qu'on ne veut surtout pas embarquer dans l'app mobile).
// Lancer avec : npm run build

const fs = require('fs');
const path = require('path');

const racine = path.join(__dirname, '..');
const sortie = path.join(racine, 'www');
const A_COPIER = ['index.html', 'cuisine.html', 'livreur.html', 'style.css', 'flottant.css', 'jeux.css', 'pages.css', 'effets.css', 'noel.css', 'vitrine.css', 'manifest.json', 'sw.js', 'js', 'images', 'fonts'];

fs.rmSync(sortie, { recursive: true, force: true });   // on repart d'un dossier propre
fs.mkdirSync(sortie);

for (const nom of A_COPIER) {
    fs.cpSync(path.join(racine, nom), path.join(sortie, nom), { recursive: true });
}

console.log('✅ www/ prêt :', A_COPIER.join(', '));
