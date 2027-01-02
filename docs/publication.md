# Publier une version

**Publier touche le téléphone de l'utilisateur : demander son accord avant de changer la version.**

Augmenter `versionCode` et `versionName` (`1.2.3`) dans `android/app/build.gradle`, puis pousser sur `main`. Si les tests et l'essai sur émulateur passent, GitHub Actions signe l'APK et crée la release `v<versionName>`, avec le fichier `workout.apk`. Ses notes listent les cartes terminées que citent les commits depuis la version précédente (« Closes #N », « Refs #N ») : libellé `bug` dans les corrections, le reste dans les nouveautés. Une version déjà publiée n'est jamais remplacée. Si `versionCode` n'augmente pas, ou si le certificat n'est pas celui de la version installée, rien n'est publié.

La clé se donne une seule fois, dans l'environnement GitHub `publication`, lisible depuis `main` seulement. Ne pas l'enregistrer dans les secrets du dépôt : toutes les branches pourraient la lire.

```sh
gh api -X PUT repos/guich25/workout/environments/publication -F 'deployment_branch_policy[protected_branches]=false' -F 'deployment_branch_policy[custom_branch_policies]=true'
gh api -X POST repos/guich25/workout/environments/publication/deployment-branch-policies -f name=main
base64 -w0 chemin/de/la/cle | gh secret set SIGNATURE_CLE --env publication -R guich25/workout
gh secret set SIGNATURE_MOT_DE_PASSE --env publication -R guich25/workout       # demande la valeur
gh secret set SIGNATURE_MOT_DE_PASSE_CLE --env publication -R guich25/workout   # seulement si la clé a son propre mot de passe
gh secret set SIGNATURE_ALIAS --env publication -R guich25/workout              # seulement si le fichier contient plusieurs clés
```

Sans ces secrets, la publication s'arrête avec un avertissement et rien n'est créé. Une fois les secrets enregistrés, relancer l'exécution dans l'onglet Actions.

## Avant de publier

- L'essai de `main` est vert sur le dernier commit.
- Les données d'une version précédente passent dans la nouvelle ([tests](tests.md)).
- `versionCode` augmente de 1. `versionName` suit : dernier chiffre pour des corrections, deuxième pour des nouveautés.

Rien n'est publié non plus si `versionName` est illisible ou plus ancien que la dernière version, ou si son tag existe déjà sans release. Ces contrôles de `scripts/publier.sh` tournent dès la compilation, donc aussi sur une branche.

## Après

La release contient `workout.apk`, et le lien du README y mène. Un push sans changement de version ne crée rien dans la liste des releases ; l'APK non signé et les captures de l'émulateur restent dans les fichiers de l'exécution, 90 jours avec le réglage actuel de GitHub.

Le résumé de chaque exécution affiche le poids de l'APK et l'écart avec la dernière version (`scripts/poids.mjs`). Il avertit au-delà de 5 Mo de plus, sans bloquer.

## Clé de signature

Son empreinte publique est dans `scripts/publier.sh` : une autre clé est refusée. Perdre la clé oblige à désinstaller l'application, donc à tout effacer. Ne jamais la chercher, l'afficher ni écrire son emplacement ici.

## Dépendances

Dependabot propose les mises à jour le lundi (`.github/dependabot.yml`). Aucune n'est fusionnée toute seule. Si `npm test` dit que `www/vendor` diffère, lancer `npm ci` puis `npm run vendor`, et ajouter le résultat à la proposition.
