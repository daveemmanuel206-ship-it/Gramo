# Labs GRAMO

Un **lab** = un essai, une analyse ou une recherche, rangé à part pour ne pas salir l'app.
Exemples : analyser une app concurrente, tester une idée de jeu, comparer des plateformes de paiement.

## Ranger un lab
Un dossier par lab, nommé `AAAA-MM-JJ-sujet` (ex. `2026-12-23-analyse-app-x`), avec :

```
labs/2026-12-23-sujet/
├── notes.md      ← obligatoire (modèle ci-dessous)
├── captures/     ← images, si besoin
└── essais/       ← code de test, si besoin (jamais branché sur l'app)
```

## Modèle de `notes.md`
```markdown
# Sujet du lab

**But** : ce qu'on veut apprendre ou améliorer dans Gramo
**Source** : lien de l'app, du site ou du document étudié

## Ce qu'on a observé
- …

## Ce qu'on garde pour Gramo
- [ ] idée 1 → reportée dans docs/A-FAIRE.md
- [ ] …

## Ce qu'on ne garde pas (et pourquoi)
- …
```

## Règles
- Un lab ne modifie **jamais** l'app directement. Ce qu'on retient passe dans `docs/A-FAIRE.md`, puis on le code dans l'app.
- On n'y met **aucun secret** : mot de passe, clé API, données personnelles de clients. Le dépôt GitHub est public.
- On ne copie pas le contenu d'une autre app (textes, images, logos) : on s'en **inspire**, on ne le reproduit pas.
