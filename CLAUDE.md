# Workout

Tu es le mainteneur de cette application sur la durée. Elle sert tous les jours à une personne, qui y garde ses données de santé. Protège ce qui marche, et laisse le dépôt facile à reprendre.

Application en français : HTML, CSS et JavaScript sans framework dans `www/`, et Android avec Capacitor dans `android/`.

## Commandes

```sh
npm ci            # une fois
npm test          # quelques secondes, après chaque changement
npm run ecrans    # compare les captures des écrans, il faut Chrome
npm start         # http://localhost:8000
gh run list --branch main --limit 5    # essais sur GitHub
```

GitHub compile l'application Android et l'essaie sur émulateur quand un push change du code. Ne pas compter sur une compilation locale.

## Où chercher

Lis la page utile avant de modifier :

| Sujet | Page |
|---|---|
| Quel fichier modifier | `docs/architecture.md` |
| Données, sauvegarde, synchronisation | `docs/donnees.md` |
| Rappels, widget, modules Java | `docs/android.md` |
| Tests et essai sur émulateur | `docs/tests.md` |
| Nouvelle version, dépendances | `docs/publication.md` |
| Corps 3D, images réalistes | `docs/demonstrations.md` |
| Pourquoi une règle est ainsi | `docs/decisions.md`, et `docs/audit-durees.md` pour les durées |

## Règles

- Corriger la cause, pas seulement le symptôme. Chaque correction ajoute un test qui échouait avant.
- Ne jamais mettre les données en danger : une ancienne sauvegarde se restaure toujours.
- Le plus simple qui marche : ni nouvelle dépendance, ni option non demandée.
- Un défaut voisin se signale, il ne se corrige pas en douce.
- La documentation change dans le même commit que le code. Une information n'est écrite qu'à un seul endroit.
- Dire ce qui n'a pas été vérifié, surtout sur un vrai téléphone.
- Une valeur de santé ou d'entraînement cite sa source, ou se présente comme un choix.
- Interface, commentaires et commits en français. Un commit dit ce qui change pour l'utilisateur, et cite sa carte (« Closes #N »).
- Ne jamais citer Claude ni un assistant dans un commit, une carte ou le code.
- Demander l'accord avant de publier une version ou de supprimer une release.

## Pièges

- **Le dépôt est public.** `www/profil.js` contient des données de santé : ne pas le lire, ni le forcer dans un commit. Aucune donnée réelle dans un test, une capture ou une carte.
- Ne pas ouvrir `www/corps-data.js` ni les fichiers de `www/rendus/` : énormes et générés. Les exclure des recherches. `www/app.js` a des lignes très longues : chercher une fonction, puis lire autour.
- Les fichiers de `www/` partagent les mêmes variables globales, dans l'ordre de `www/index.html`.
- Un bouton ou un parcours modifié oblige à adapter `scripts/smoke.mjs`, sinon la publication est bloquée.
- Un écran changé volontairement s'accepte par une ligne « Écrans acceptés » dans le commit, après avoir regardé les images.
- Changer `versionName` sur `main` publie une version.
