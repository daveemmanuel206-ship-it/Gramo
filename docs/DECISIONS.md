# GRAMO — nos décisions et pourquoi

Une ligne par décision : la date, le choix, la raison. Ça évite de rediscuter ce qui est déjà tranché.

| Date | Décision | Pourquoi |
|---|---|---|
| 2026-12 | **Supabase** pour la base de données, pas MySQL + PHP | Déjà en place (comptes, commandes, chat) ; pas de serveur à gérer ; règles de sécurité (RLS) dans la base |
| 2026-12 | App **hybride Capacitor** (web + Android) | Un seul code pour le site et l'app Android |
| 2026-12-14 | Emails de code via **Brevo** (SMTP), blocage d'IP **désactivé pour les clés SMTP** | Les serveurs Supabase changent d'adresse IP ; les clés API Brevo restent protégées |
| 2026-12-14 | **Pseudo unique** par joueur, sans tenir compte des majuscules | Éviter les confusions et l'usurpation dans le chat |
| 2026-12-14 | **Polices intégrées** dans `fonts/` (Poppins, Bungee) | L'app doit marcher hors-ligne ; licence libre SIL OFL |
| 2026-12-14 | **Prix et Kermones calculés par la base**, jamais par le téléphone | Un client ne doit pas pouvoir envoyer un faux total ni s'offrir des Kermones |
| 2026-12-14 | Paiement via une **plateforme** (CinetPay, PayDunya, Wave Business…), **à la fin, sur le terrain** | Ne pas recevoir l'argent directement : la plateforme gère les moyens de paiement et la fraude |
| 2026-12 | Visuels : plats en **photo réaliste**, logos **rétro années 70-80**, persos style **années 90** ; scènes riches générées avec **Gemini** | Choix du propriétaire ; le code ne rivalise pas avec une IA d'image pour les illustrations détaillées |
| 2026-12-24 | **Charte de marque « Rétro pop d'Abidjan »** (`docs/charte-marque.html`) : wordmark rayé = logo principal, bol « G » = icône, mascotte en accompagnement ; orange pour agir, jaune pour récompenser, vert pour valider | Une seule image de marque partout (appli, trucks, réseaux) ; le pixel art est abandonné |
| 2026-12-26 | **Roue, coupons et repas offerts gérés par la base** ; tampons comptés à la **livraison** ; compte obligatoire pour tourner la roue | Ces lots valent de l'argent : le téléphone ne doit pas pouvoir se les offrir |
