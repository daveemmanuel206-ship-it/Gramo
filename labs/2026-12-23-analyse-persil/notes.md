# Analyse : site « Paaa Persil » (Joshua cooker)

**But** : trouver des idées pour rendre Gramo plus vivant et plus vendeur.
**Source** : https://persil.aquidev.com (site vitrine d'un cuisinier d'Abidjan, poulet au persil, très suivi sur TikTok)
**Date** : 2026-12-23

## Ce qu'on a observé
- **Écran d'entrée interactif** : un tapis de feuilles de persil avec « Écarte le persil, Josh est derrière » ; on choisit d'entrer avec ou sans le son.
- **Récit au défilement** : le chef, en images réalistes (style 3D), se tourne et se met en cuisine quand on fait défiler la page. Technique : **224 images** dessinées sur un `<canvas>`, une par position de défilement. Pas de framework, un seul `site.js` (même approche « vanilla » que Gramo).
- **Commander en touchant les plats** posés sur la table du chef ; une colonne « Ta place » affiche les plats et l'« Addition ».
- **Frise du « Josh Tour »** : les villes visitées (Bobo-Dioulasso, Bénin, Sénégal, Cameroun… jusqu'à Paris) avec une phrase du chef à chaque étape.
- **Preuve sociale** : 1,2 million d'abonnés, 59 millions de j'aime, cartes de vidéos TikTok, une citation du chef.
- **Commande par WhatsApp** + bouton « Ouvrir dans Maps » vers le lieu.
- **Un seul bouton « Commander »** toujours visible en bas à droite, et un bouton pour couper le son.
- **Typos** : une grotesque large pour les titres (Bricolage Grotesque), une manuscrite pour les citations (Caveat), une sobre pour le texte (DM Sans). Couleurs : vert persil, crème, orange.

## Points faibles
- **Lourd** : environ 10 Mo chargés. Avec les forfaits mobiles d'Abidjan, c'est cher et lent.
- Le numéro WhatsApp est encore un faux (`00 00 00 00 00`).
- Toucher un plat n'a rien ajouté lors de notre essai : la zone à toucher est difficile à trouver.
- Pas de vraie commande en ligne : tout finit sur WhatsApp.

## Ce qu'on garde pour Gramo (en s'inspirant, sans copier)
- [ ] **Commander par WhatsApp** comme 4e choix, à côté de GRAMO, Glovo et Yango : le message est pré-rempli avec le panier.
- [ ] **Écran d'entrée à toucher** façon Gramo : écarter la fumée du grill ou soulever le couvercle du truck pour découvrir l'accueil.
- [ ] **Commander depuis le comptoir du truck** : les plats posés sur le comptoir illustré, on touche pour ajouter (gros boutons visibles, pas de zone cachée).
- [ ] **Frise « La tournée des trucks »** : Cocody, Plateau, Treichville, Yopougon, Grand-Bassam, avec dates et petites phrases.
- [ ] **Preuve sociale vraie** : chiffres réels (commandes servies, avis) tirés de la base, et cartes vidéo TikTok de Gramo.
- [ ] **Bouton « Commander » toujours visible** sur mobile.
- [ ] Mascotte Gramo qui bouge au défilement, **seulement sur le site vitrine** et en version légère (moins de 2 Mo, chargée à la demande), jamais dans l'app.

## Ce qu'on ne garde pas (et pourquoi)
- Les 224 images en plein écran dans l'app : trop lourd pour les données mobiles.
- Leur charte (persil, vert, citations, nom, photos du chef) : c'est leur identité, Gramo garde la sienne (rétro, pop art, street food).
