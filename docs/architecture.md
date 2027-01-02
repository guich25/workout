# Architecture

Une seule base de code pour le navigateur et Android : du HTML, du CSS et du JavaScript, sans framework ni étape de construction. Capacitor copie `www/` tel quel dans l'application Android.

`www/index.html` charge les fichiers un par un avec des balises `<script>`, et l'ordre compte. Ce ne sont pas des modules : ce qu'un fichier déclare (`EXO`, `Store`, `plan`, `Native`…) est visible dans tous les suivants. Un nouveau fichier s'ajoute donc dans `index.html`, à la bonne place ; les tests le chargent alors tout seuls.

## Où modifier

| Pour changer | Aller dans |
|---|---|
| Un écran principal | `www/app.js` : `vJour`, `vPlan`, `vNutri`, `vProg`, `vMoi`. Les sous-pages sont dans `PAGES`, juste après |
| Une fenêtre du bas | La fonction `…Sheet` qui la dessine, dans `www/app.js`, `www/ecrans.js` ou `www/ceto.js` |
| L'effet d'un bouton | `ACT` du même fichier, aussi dans `www/bilan.js` : la clé est la valeur de `data-a` sur le bouton |
| La séance guidée | `www/player.js` |
| Les couleurs et la mise en page | `www/app.css` |
| Un exercice, son texte, ses durées | `EXO` dans `www/data.js`. Sa démonstration : `www/poses.js` et `www/erreurs.js`, puis [les images](demonstrations.md) |
| Une règle du programme | `www/program.js` : `plan` (actions du jour), `rx0` (dose), `nextProg` (progression) |
| Une donnée enregistrée | `newState` dans `www/store.js`, après avoir lu [données](donnees.md) |
| Le texte ou l'heure d'une action et de son rappel | `plan` dans `www/program.js`. Cycle cétogène : `Ceto.rappels` |
| Les autres rappels (pause, semaine, preuve du mois), et quels boutons apparaissent | `Native.build` dans `www/native.js`, champ `actes` pour les boutons |
| Le libellé et l'effet des boutons d'un rappel | `Alarmes.java` et `RappelReceiver.java` |
| Le widget | `Native.jour` pour la liste et les boutons, `ActionWidget.java` pour l'affichage, `res/values/strings.xml` pour les libellés |

## Chemin d'une action

Un toucher appelle `ACT[…]`, qui change les données par `Store.edit` (un jour) ou `Store.set` (le reste). `Store.mark` enregistre aussitôt sur l'appareil, puis prévoit la mise à jour des rappels (`Native.later`), de la sauvegarde (`Sauve.bientot`) et, sur claude.ai, l'envoi au compte. `App.render` redessine l'écran entier.

Passer toujours par `Store.edit` et `Store.set` : modifier `Store.state` directement saute l'enregistrement, les dates de synchronisation et les rappels.

## Fichiers

| Fichier | Rôle |
|---|---|
| `www/data.js` | Exercices, semaine type, phases, sources |
| `www/program.js` | Planning du jour, prescription, progression, totaux |
| `www/plus.js` | Journée chargée, « J'ai 5 minutes », sommeil, gênes, pauses debout, sauvegarde, voix |
| `www/previ.js` | Prévisions de poids, de répétitions et d'endurance |
| `www/suivi.js` | Récupération par muscle, défis, photos, musique |
| `www/mobile.js` | Agenda, code-barres, comptage par les capteurs |
| `www/seances.js` | Journée adaptée, lieux, charges, exclusions, parcours, figures, séances créées, au temps et contre la montre |
| `www/carnet.js` | Mensurations, activités, pas, bilan du mois, exercices personnels, ton du coach |
| `www/dehors.js` | Sorties par GPS, respiration guidée |
| `www/recettes.js` | Ingrédients, recettes, menu de la semaine, courses |
| `www/manger.js` | Onglet Manger : produits, note selon l'objectif, repas du jour, déficit tenu |
| `www/ciqual.js` | Table d'aliments générée par `scripts/ciqual.py`. 3 200 lignes : ne pas l'ouvrir en entier |
| `www/sante.js` | Échange avec Santé Connect |
| `www/ecrans.js` | Écrans du carnet, des sorties, de la respiration, des recettes et des exercices personnels |
| `www/bilan.js` | Bilan de départ guidé et programme qui en découle |
| `www/orga.js` | Planning qui se réorganise : réunions, retard, sommeil, blocs manqués |
| `www/preuve.js` | Preuve de progrès du mois : prévu contre réel |
| `www/player.js` | Séance guidée : rythme, séries, répétitions, repos |
| `www/poses.js` | Images clés et muscles de chaque démonstration 3D |
| `www/erreurs.js` | L'erreur la plus fréquente de chaque exercice, en 3D |
| `www/corps.js` | Squelette, cinématique inverse, muscles en surbrillance, rendu WebGL2 |
| `www/corps-data.js` | Corps 3D généré par `scripts/corps.py`. 1,1 Mo sur quelques lignes : ne pas l'ouvrir en entier |
| `www/rendu.js` | Démonstrations réalistes : image de l'instant, points déplacés entre deux images, muscles en surbrillance |
| `www/rendus/` | Images générées par `scripts/rendu`, un fichier par mouvement |
| `www/figure.js` | Choix entre les images réalistes, la 3D et un mannequin plat en SVG si WebGL2 manque |
| `www/coach.js` | Récap de la semaine à coller dans une IA, contrôle et application de sa réponse |
| `www/native.js` | Rappels Android, écran allumé, bouton retour |
| `android/app/src/main/java/` | Rappels avec boutons, voix, fichier de sauvegarde, écran allumé. Voir [Android](android.md) |
| `www/store.js` | Stockage local, synchronisation privée sur claude.ai. Voir [données](donnees.md) |
| `www/journal.js` | Journal des erreurs : `Journal.noter(où, erreur)` dans tout `catch` qui cacherait un défaut |
| `www/app.js`, `www/app.css` | Écrans et styles |
| `www/ceto.js` | Cycles cétogènes : plafond de glucides, suivi, comparaison, prévision de l'eau |
| `test/`, `android/app/src/test/` | Voir [tests](tests.md) |
| `scripts/` | `smoke.mjs`, `ecrans.mjs` : [tests](tests.md) ; `publier.sh`, `poids.mjs` : [publication](publication.md) ; `corps.py`, `traversees.cjs`, `rendu/` : [démonstrations](demonstrations.md) |
| `www/vendor/` | Fichiers externes copiés par `npm run vendor` |

## Fichiers générés

Ne pas les corriger à la main :

| Fichier | Produit par |
|---|---|
| `www/corps-data.js` | `scripts/corps.py` |
| `www/rendus/` | `scripts/rendu/` |
| `www/vendor/` | `npm run vendor` |
| `android/capacitor.settings.gradle`, `android/app/capacitor.build.gradle` | `npx cap sync android` |
