# GRAMO

Street food gamifiée à Abidjan : commande tes plats, gagne des Kermones, monte de niveau.

Application web (HTML / CSS / JavaScript, sans framework) installable en PWA, et empaquetée pour Android avec Capacitor.

## Fonctionnalités

- **Menu** façon Uber Eats : rubriques, promotions, combos, best of de saison, recherche
- **Panier** : livraison / à emporter / sur place, coupons, repas offerts, codes promo
- **Paiement** (mode démo) : Mobile Money (Orange, MTN, Moov, Wave), carte, QR code
- **Avatar** personnalisable : corps entier, 440+ options, poses, expressions, tenues de restauration
- **Jeux** : roue des défis, carte de fidélité, classement
- **Profil** : suivi de commande, historique, « Recommander », plats préférés, paramètres

## Lancer le projet

```bash
# Site web (serveur local)
py -m http.server 8123
# puis ouvrir http://localhost:8123

# App Android (Android Studio requis)
npm install
npm run android
```

Après chaque modification du site : `npm run sync` (copie les fichiers dans l'app Android).

## Organisation du code

| Dossier / fichier | Rôle |
|---|---|
| `index.html`, `style.css` | La page et son style |
| `js/navigation.js` | Les écrans de l'app (`#/menu`, `#/panier`…) |
| `js/menu-data.js` | **Les plats** : c'est ici qu'on modifie la carte |
| `js/menu.js`, `js/panier.js`, `js/paiement.js` | Menu, panier, paiement |
| `js/avatar/` | Moteur de l'avatar et ses pièces (cheveux, vêtements…) |
| `js/roue.js`, `js/joueur.js`, `js/profil.js` | Jeux, progression du joueur, profil |
| `js/natif.js` | Pont avec le téléphone (GPS, bouton retour…) |
| `android/` | Projet Android généré par Capacitor |

## À venir

- Serveur et vrais comptes (Supabase)
- Vrais paiements via un agrégateur (CinetPay…)
- Publication sur le Play Store
