# Tests

| Commande | Ce qu'elle vérifie | Où |
|---|---|---|
| `npm test` | Les règles, les écrans, les données, la publication. Quelques secondes | Partout, avec Node 24 |
| `npm run ecrans` | Les écrans qui ont changé. Moins d'une minute | Partout, avec Chrome |
| `./gradlew testDebugUnitTest` (dans `android/`) | Rappels, calcul des sorties GPS, copie de la sauvegarde | Java 21 et SDK Android |
| `node scripts/smoke.mjs` | L'application réelle sur un émulateur | GitHub, à chaque push qui change autre chose que des fichiers `.md` |

`npm ci` une fois avant tout : sans `node_modules`, le contrôle de `www/vendor` est ignoré.

## Règles

`test/app.mjs` charge tous les fichiers de `www/` dans Node, avec une page factice, une heure choisie et un stockage vide ou donné :

```js
const a = app('2026-12-28T09:00:00');   // heure de Paris
a.x(PROFIL);                            // personne fictive, bilan fait
a.json('plan(ymd())');                  // évalue une expression dans l'application
```

Chaque correction ajoute un test qui échoue avant et passe après. Tests et exemples n'utilisent que des personnes fictives.

## Voir les écrans modifiés

```sh
npm run ecrans              # compare avec la dernière version acceptée
npm run ecrans -- a1b2c3d   # ou avec un autre commit
```

`scripts/ecrans.mjs` capture douze écrans, en clair et en sombre, à 360 × 640 et 400 × 800, avec une personne fictive et une heure figée. La référence est recapturée à chaque fois depuis git, par le même Chrome : aucune image n'est dans le dépôt. Chaque écart donne une image avant, après et différence dans `ecrans/`. Il faut Chrome (`CHROME=/chemin` s'il n'est pas trouvé).

GitHub Actions fait la même chose à chaque push (`ecrans.yml`) : la liste est dans le résumé, les images dans l'artefact `ecrans`. Un écart met cette vérification en rouge, sans bloquer la publication, jusqu'à ce qu'un commit l'accepte. Ce commit contient une ligne qui commence par « Écrans acceptés » et vaut pour tout ce qui le précède :

```sh
git commit --allow-empty -m "Écrans acceptés"
```

N'accepter un écart qu'après avoir regardé les images. Un écran qui ne s'ouvre plus ne peut pas être accepté. Les fenêtres, les sous-pages et l'écran pendant l'effort ne sont pas capturés : les regarder avec `npm start`.

## Essai sur émulateur

`.github/workflows/android.yml` lance trois émulateurs en parallèle, sur le fichier qui sera publié, compilé une seule fois et signé avec une clé d'essai. Moins de 8 minutes en tout :

| Partie | Contenu |
|---|---|
| `1` et `2` | `scripts/smoke.mjs` pilote l'application : écrans, rappels, widget, séance, sortie GPS, sauvegarde… |
| `mise-a-jour` | La dernière version publiée est installée avec des données fictives, puis la nouvelle par-dessus. Toute donnée ou tout rappel perdu fait échouer l'essai. L'application télécharge ensuite la version publiée elle-même, jusqu'à la fenêtre d'installation |

- **L'essai suit les écrans.** Si un bouton ou un parcours change, chercher son sélecteur (`data-a`, `data-t`…) dans `scripts/smoke.mjs` et l'adapter dans le même commit.
- **Un essai rouge bloque la publication.** La page de l'exécution nomme le contrôle en échec ; le journal donne le détail, sur les lignes qui commencent par `KO`. « Re-run failed jobs » relance seulement la partie en échec. Les captures sont dans les artefacts `smoke-1`, `smoke-2` et `smoke-mise-a-jour`.
- **Une panne de GitHub** vue depuis l'émulateur avertit sans bloquer (`scripts/github.mjs`) ; un défaut de l'application fait échouer.
- Attendre un état avec `until` ou `voir`, pas avec une durée fixe. Avant d'écrire une liste d'essai de rappels ou de widget, appeler `figer` : sinon la page peut la remplacer par la sienne.
- Sur `main`, chaque commit est vérifié en entier, même quand plusieurs arrivent à la suite. Sur une branche, un nouveau push annule l'exécution précédente.

L'émulateur ne remplace pas un vrai téléphone : les positions GPS et les capteurs y sont simulés, et aucun espace en ligne n'y est essayé. Le lecteur de codes-barres de Google y répond « indisponible » : l'essai vérifie seulement que l'application reste ouverte.
