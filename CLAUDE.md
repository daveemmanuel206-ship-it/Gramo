# GRAMO — règles du projet

App de street food gamifiée à Abidjan (food trucks, Kermones, avatars, chat entre amis).
Le propriétaire apprend le développement : explique en français, simplement, et corrige pour faire apprendre.

## Où est quoi
- **App** : `index.html`, `style.css`, `flottant.css`, `jeux.css`, `pages.css`, `js/`, `images/`, `fonts/`, `sw.js`, `manifest.json`
- **Écran cuisine** : `cuisine.html` + `js/cuisine.js`
- **Écran livreur** (téléphone) : `livreur.html` + `js/livreur.js` + `supabase/livreur.sql`
- **Gestion du business** (admin seulement, hors app Android) : `admin.html` + `js/admin.js` + `supabase/admin.sql`
- **Charte de marque** : `docs/charte-marque.html`
- **Tableau de bord du projet** : `docs/tableau-de-bord.html` (ouvrir via http://localhost:8125/docs/tableau-de-bord.html)
- **Base de données** : `supabase/*.sql` (à coller dans Supabase > SQL Editor ; tous déjà installés)
- **Scripts** : `scripts/build.js` (copie l'app dans `www/`), `scripts/prix-sql.js` (régénère `supabase/prix-serveur.sql`)
- **Visuels** (hors app) : `visuels/`, `logos/`, `photos/`
- **Suivi** : `docs/A-FAIRE.md` (ce qu'il reste), `docs/DECISIONS.md` (nos choix et pourquoi)
- **Essais et analyses** : `labs/` (voir `labs/README.md`)
- `Campus_Troc/`, `CAMPUS_TROC_TP/`, `Diagnostic/`, `Revisions_Maths/` : autres projets, **ne pas toucher**

## Après chaque modification de l'app
1. Monter la version `?v=N` du fichier modifié dans `index.html`
2. Monter `CACHE_NAME` dans `sw.js` (`gramo-vNN`)
   - Photo de plat **remplacée sous le même nom** : monter aussi `CACHE_PHOTOS` (sinon l'ancienne reste affichée)
3. Ajouter tout nouveau fichier de l'app à `ASSETS` dans `sw.js` et, si c'est un nouveau dossier, à `A_COPIER` dans `scripts/build.js`
4. `npm run sync` (copie vers l'app Android)
5. Vérifier dans le navigateur (serveur `gramo`, port 8125) : pas d'erreur console

## Règles
- **Commit et push seulement quand le propriétaire le demande.** Dépôt GitHub **public** : jamais de secret (la clé `service_role`, la clé SMTP Brevo…). La clé publique de `js/config.js` est normale.
- Les prix et les Kermones sont **calculés par la base** (`passer_commande`). Si les prix de `js/menu-data.js` changent : `node scripts/prix-sql.js` puis recoller `supabase/prix-serveur.sql` dans Supabase.
- Ne jamais taper de mot de passe, de code de vérification ni de coordonnées bancaires à la place du propriétaire.
- Demander avant de changer une configuration ou un réglage de sécurité (Supabase, Brevo, système).
- Réponses courtes : le propriétaire veut économiser les tokens.

## Liens
- Site en ligne : https://daveemmanuel206-ship-it.github.io/Gramo/
- Code : https://github.com/daveemmanuel206-ship-it/Gramo
- Supabase (projet `ineacixdpycedqajijkn`) : https://supabase.com/dashboard/project/ineacixdpycedqajijkn
