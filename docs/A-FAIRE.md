# GRAMO — ce qu'il reste à faire

Mise à jour : 2026-12-24. Cocher `[x]` quand c'est fait.

## 🔴 Sécurité
- [x] Prix et Kermones calculés par la base (`supabase/prix-serveur.sql`)
- [ ] Coupons de la roue et repas offerts : les enregistrer dans la base (aujourd'hui sur le téléphone, plafonnés par la base)

## 🟠 Avant d'ouvrir aux vrais clients
- [ ] Paiement réel via une plateforme (CinetPay, PayDunya ou Wave Business) — **à la toute fin, sur le terrain**
- [ ] Connexion par téléphone et par Google (aujourd'hui des maquettes)
- [ ] Pages légales : mentions légales, confidentialité, conditions de vente, cookies
- [ ] Inscrire GRAMO comme partenaire sur Glovo et Yango, puis mettre les liens directs

## 🟡 À tester
- [x] Page de gestion : lancer `supabase/admin.sql`, se donner le rôle admin, puis ouvrir `admin.html`
- [ ] Une vraie commande avec un compte connecté (vérifier le total et les Kermones dans Supabase)
- [ ] Le chat entre deux comptes (2e compte : celui d'une amie, ou créé dans Supabase avec « Auto Confirm User »)
- [ ] Le code de vérification par email, avec une vraie inscription (Brevo réglé le 2026-12-14)
- [ ] L'app sur un vrai téléphone Android (aucune APK construite)
- [ ] L'écran livreur avec un vrai compte livreur (`livreur.html`)

## 🟢 Contenu et finitions
- [ ] Photos des plats : ~125 faites ; manquent foutou, placali, agouti, soupe de poisson, thiéboudienne, mafé, eau, bière locale, bangui, tchapalo, djoumgblé, sub, pastel de nata
- [ ] Affiche animée : poser le logo et les animations sur le fond Gemini (`visuels/affiche-fond.png`)
- [ ] Intégrer les logos rétro dans l'app (icône, écran de démarrage)
- [ ] Mini-jeux « Devine le plat » et « Le Rush du Maquis »
- [ ] Classement entre vrais amis (aujourd'hui des joueurs de démonstration)
- [ ] Liens du pied de page (FAQ, contact, réseaux sociaux, devenir livreur…)

## 💡 Idées du lab Persil (labs/2026-12-23-analyse-persil)
- [ ] Commander par WhatsApp (message pré-rempli avec le panier)
- [x] Écran d'entrée à toucher (fumée du grill / couvercle du truck)
- [x] Commander depuis le comptoir illustré du truck
- [ ] Frise « La tournée des trucks » par quartier
- [ ] Preuve sociale réelle (commandes servies, avis, vidéos TikTok)
- [ ] Bouton « Commander » toujours visible sur mobile

## ✅ Fait le 2026-12-24
- [x] Variantes des plats (donuts, cocktails…) et plats de saison cadenassés avec compte à rebours
- [x] Écran livreur (`livreur.html`, `supabase/livreur.sql`)
- [x] Jeu Food Truck : missions, événements, clients spéciaux, niveaux de recettes, cadeau du jour
- [x] Effet ressort au défilement sur téléphone
- [x] Mode hors connexion (testé en mode avion)

## 🗂️ Rangement
- [ ] Sortir `Campus_Troc`, `CAMPUS_TROC_TP`, `Diagnostic`, `Revisions_Maths` du dossier Gramo
