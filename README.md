# Workout fractionné

Application d'entraînement qui répartit de courts blocs d'exercice, l'hydratation, les protéines et la créatine sur une journée de travail. Une seule base de code en HTML, CSS et JavaScript, sans framework, qui tourne dans un navigateur et dans une application Android ([Capacitor](https://capacitorjs.com)).

## Installer sur un téléphone Android

[Télécharger la dernière version (APK, environ 58 Mo)](https://github.com/guich25/workout/releases/latest/download/workout.apk)

Ouvrir le lien dans Chrome, puis le fichier téléchargé, et autoriser l'installation depuis cette source quand Android le demande. Une mise à jour s'installe par-dessus la version précédente et garde les données ; désinstaller les efface.

## Lancer dans un navigateur

```sh
cp www/profil.example.js www/profil.js   # facultatif, préremplit ton profil
npm start
```

Puis ouvrir http://localhost:8000. Sans `profil.js`, l'application demande le profil au premier lancement.

`profil.js` contient des données de santé et le dépôt est public : il est ignoré par git, ne le force pas dans un commit.

## Compiler pour Android

Il faut Node 24, Java 21 et le SDK Android.

```sh
npm ci
npm run sync
cd android && ./gradlew assembleDebug
```

Attention : une compilation locale embarque ton `www/profil.js` s'il existe. À chaque push, GitHub Actions compile l'application sans profil et l'essaie sur un émulateur (`scripts/smoke.mjs`).

L'APK `release` sort non signé. Pour qu'une mise à jour s'installe sans perdre les données, elle doit être signée avec la même clé que la précédente. La clé ne va pas dans le dépôt.

## Voir les écrans modifiés

```sh
npm run ecrans              # compare avec la dernière version acceptée
npm run ecrans -- a1b2c3d   # ou avec un autre commit
```

`scripts/ecrans.mjs` capture huit écrans, en clair et en sombre, à 360 × 640 et 400 × 800, avec une personne fictive et une heure figée. La référence est recapturée à chaque fois depuis git, par le même Chrome : aucune image n'est dans le dépôt. Chaque écart donne une image avant, après et différence dans `ecrans/`. Il faut Chrome (`CHROME=/chemin` s'il n'est pas trouvé).

GitHub Actions fait la même chose à chaque push (`ecrans.yml`) : la liste est dans le résumé, les images dans l'artefact `ecrans`. Un écart met cette vérification en rouge, sans bloquer la publication, jusqu'à ce qu'un commit l'accepte. Ce commit contient une ligne qui commence par « Écrans acceptés » et vaut pour tout ce qui le précède :

```sh
git commit --allow-empty -m "Écrans acceptés"
```

## Publier une version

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

## Fichiers

| Fichier | Rôle |
|---|---|
| `www/data.js` | Exercices, semaine type, phases, aliments, sources |
| `www/program.js` | Planning du jour, prescription, progression, totaux |
| `www/plus.js` | Journée chargée, « J'ai 5 minutes », sommeil, gênes, pauses debout, sauvegarde, voix |
| `www/previ.js` | Prévisions de poids, de répétitions et d'endurance |
| `www/suivi.js` | Récupération par muscle, défis, photos, musique |
| `www/mobile.js` | Agenda, code-barres, comptage par les capteurs |
| `www/seances.js` | Journée adaptée, lieux, charges, exclusions, parcours, figures, séances créées, au temps et contre la montre |
| `www/carnet.js` | Mensurations, activités, pas, bilan du mois, exercices personnels, ton du coach |
| `www/dehors.js` | Sorties par GPS, respiration guidée |
| `www/recettes.js` | Aliments, recettes, menu de la semaine, courses |
| `www/sante.js` | Échange avec Santé Connect |
| `www/ecrans.js` | Écrans des trois fichiers précédents |
| `www/bilan.js` | Bilan de départ guidé et programme qui en découle |
| `www/orga.js` | Planning qui se réorganise : réunions, retard, sommeil, blocs manqués |
| `www/preuve.js` | Preuve de progrès du mois : prévu contre réel |
| `www/player.js` | Séance guidée : rythme, séries, répétitions, repos |
| `www/poses.js` | Images clés et muscles de chaque démonstration 3D |
| `www/erreurs.js` | L'erreur la plus fréquente de chaque exercice, en 3D |
| `www/corps.js` | Squelette, cinématique inverse, muscles en surbrillance, rendu WebGL2 |
| `www/corps-data.js` | Corps 3D généré par `scripts/corps.py` |
| `www/rendu.js` | Démonstrations réalistes : image de l'instant, points déplacés entre deux images, muscles en surbrillance |
| `www/rendus/` | Images générées par `scripts/rendu`, un fichier par mouvement |
| `www/figure.js` | Choix entre les images réalistes, la 3D et un mannequin plat en SVG si WebGL2 manque |
| `www/coach.js` | Récap de la semaine à coller dans une IA, contrôle et application de sa réponse |
| `www/native.js` | Rappels Android, écran allumé, bouton retour |
| `android/app/src/main/java/` | Rappels avec boutons, voix, fichier de sauvegarde, écran allumé |
| `www/store.js` | Stockage local, synchronisation privée sur claude.ai |
| `www/app.js`, `www/app.css` | Écrans et styles |
| `www/ceto.js` | Cycles cétogènes : plafond de glucides, suivi, comparaison, prévision de l'eau |
| `test/` | Règles vérifiées sans navigateur : `npm test` |
| `android/app/src/test/` | Calcul des sorties GPS, vérifié à chaque push : `./gradlew testDebugUnitTest` |
| `www/vendor/` | Fichiers externes copiés par `npm run vendor` |

## Programme de la semaine avec une IA

L'application n'appelle aucune API. Elle copie un récap de la semaine et le format de réponse attendu (`workout-semaine-1`). La réponse collée est contrôlée : exercices connus, bornes, semaine, nombre de blocs. Les changements s'affichent avant d'être appliqués.

## Rythme

`RYTHMES` et `PHASES` (`www/data.js`) fixent le tempo des répétitions. Chaque phase alterne deux rythmes d'une séance à l'autre et la semaine allégée revient au rythme contrôlé. `program.js` en tire les durées de descente, de tenue et d'effort, les répétitions et le repos ; le lecteur cale l'animation et les bips dessus. Pour le cardio, c'est la cadence qui change. Une répétition ne dépasse pas 8 secondes. Les durées exactes et l'ordre des phases sont un choix de conception, pas le résultat d'une étude. Un exercice peut refuser un rythme (`sans`, dans `EXO`) : le régulier le remplace. L'avis exercice par exercice et ses sources sont dans [docs/audit-durees.md](docs/audit-durees.md).

## Cycle de 12 semaines

En semaine 12, l'écran du jour propose de refaire les tests, puis ouvre le bilan du cycle : départ et arrivée de chaque test et du poids (`Preuve.cycle`). Une mesure absente reste « Inconnu ». À partir de la semaine 13, ce bilan permet de commencer un nouveau cycle le jour même ; sinon le programme continue en phase Intensité. Les débuts de cycle s'ajoutent à `cycles`, et `start` reste le début du programme : `debutCycle(d)` donne le cycle d'un jour, donc les semaines passées ne changent pas.

## Dépense en kcal par minute

`MET` (`www/data.js`) contient les valeurs publiées par exercice ; `depense()` (`www/program.js`) les multiplie par le dernier poids connu, divisé par 60. Quand le geste n'est pas cité par la source, la catégorie utilisée est écrite sur la fiche. Un exercice absent de la table n'affiche aucun chiffre : ne pas en ajouter sans source. Seule la descente lente a un effet chiffré sur la dépense par minute, mesuré au développé couché ; la corde suit des paliers de cadence.

## Prévisions

`previ.js` donne toujours une fourchette. Le poids part de deux calculs publiés, puis la tendance des pesées prend le dessus. Les répétitions partent de gains moyens publiés (`GAIN`), réduits selon la part de blocs faits, puis se recentrent sur les tests. Une mesure sans étude trouvée attend deux tests. `programme()` rejoue les règles de progression jusqu'à la fin du cycle. Ne pas ajouter de gain sans source.

## Récupération, défis, photos et musique

Un cycle cétogène fausse la balance : ses pesées et celles des 7 jours suivants sont retirées de la tendance, de la moyenne et de la preuve du mois (`Ceto.nets`). L'eau prévue vient d'une étude de 7 jours, puis des cycles passés. La graisse prévue reste celle du déficit, sans bonus.

La carte de récupération est une estimation d'après le temps passé, les séries et le ressenti. Un défi remplace les séries de son exercice par trois séances en boucle, calculées sur le dernier test. Les photos sont dans IndexedDB, réduites et sans données cachées ; elles ne vont ni dans la sauvegarde ni sur claude.ai. La musique est produite par le téléphone, sans fichier audio.

## Sorties, pas et recettes

`TrajetService.java` suit une sortie écran éteint et écrit chaque position dans un fichier privé, effacé à la fin. Si Android arrête l'application, la sortie se rejoue à la réouverture. `Trajet.java` calcule la distance avec un filtre de Kalman. Seul le dessin du trajet est gardé, en mètres autour du départ.

Les pas viennent de la [Recording API](https://developer.android.com/health-and-fitness/recording-api) des services Google Play, sans compte. Le système garde dix jours.

Les valeurs des aliments viennent de USDA FoodData Central, SR Legacy (domaine public), reprises du jeu de données TempoLife (tempolife.app, CC BY 4.0). Les recettes sont écrites pour ce projet.

## Santé Connect

À partir d'Android 14, `Sante.java` lit le poids, le sommeil, la fréquence cardiaque au repos et les activités des autres applications, et écrit les pesées, l'eau, les séances et les sorties. L'échange est désactivé par défaut et reste sur le téléphone. `ConfidentialiteActivity.java` est la page qu'Android ouvre depuis la demande d'accès.

## Rappels et sauvegarde sur Android

`Alarmes.java` garde la liste des rappels et les réveils. « C'est fait » et « Dans 30 min » sont notés sans ouvrir l'application, dans une file que la page relit à son ouverture. Les réveils sont remis en place après un redémarrage du téléphone ou une mise à jour.

`FichierPlugin.java` écrit la sauvegarde dans un fichier que l'on choisit une fois, puis le tient à jour. Si les données du téléphone deviennent illisibles, cette copie s'arrête jusqu'à une restauration ou le choix d'un nouveau fichier. Chaque copie est d'abord gardée entière dans l'application (`Copie.java`) : si Android arrête l'écriture, le fichier est réécrit à l'ouverture suivante, et « Restaurer » propose aussi cette copie. Désinstaller l'application l'efface. Le fichier contient des données de santé : il ne va pas dans le dépôt.

La voix est celle du téléphone. Sans voix française installée, l'application garde les bips.

## Séances

- **Remplacements** : `real()` choisit un exercice possible selon le lieu du jour (`Lieu`), le matériel et les exclusions. `Adapte` ne change que la journée en cours.
- **Échauffement** : trois gestes de 30 s (`CHAUFFE`) si aucun bloc n'a été fait depuis 90 minutes. Il se désactive dans Réglages, « Séance et voix ».
- **Ressenti** : « Facile » et « Juste bien » font progresser, « Difficile, mais terminé » garde la dose, « Pas terminé » l'allège après correction des séries. Les anciennes réponses « Trop dur » restent dans l'historique.
- **Évolution** : dans Progrès, « Défis et records », toucher un record montre la meilleure série de chaque séance et les changements de variante.
- **Pause entre deux blocs** (`pauseEntre`) : dans une séance à plusieurs blocs, le repos du bloc fini quand le même muscle principal revient, une minute après du cardio, rien avant la mobilité. La durée annoncée la compte.
- **Séance interrompue** (`Player`, clé locale `workout.seance`) : la séance en cours est gardée sur l'appareil, hors de la sauvegarde et de la synchronisation. Elle se reprend le jour même. Enregistrer seulement les séries faites coche le bloc, sans ressenti : la prochaine dose ne change pas.
- **Exercices à choisir** : ceux marqués `choix` (pas de corde, gestes rapides, kettlebell) ne remplacent jamais d'office un exercice. Un programme déjà en place ne change donc pas quand la banque grandit.
- **Parcours** (`PARCOURS`) : autre répartition des blocs, à partir de la date du choix. Les jours passés ne changent pas.
- **Figures** (`FIGURES`) : une étape est validée par trois séries propres. Les exercices marqués `avance` ne sont jamais proposés au hasard.
- **Au temps** (`AuTemps`, `Guide`) : séances créées avec un travail, un repos, un repos après chaque bloc et des tours, gardées dans `state.perso` avec leurs blocs (`b`). Le repos d'après un bloc remplace celui d'entre deux exercices, et le dernier repos ne compte pas. Un exercice impossible est signalé, jamais remplacé. Les secondes faites vont dans `tps` ; `sets` reste vide pour un exercice compté en répétitions, qui ne gagne donc ni record ni progression.
- **Contre la montre** (`CIRCUITS`, `Chrono`) : quantités fixes, meilleur temps gardé dans `state.chrono`.

Les répartitions, seuils et gestes d'échauffement sont des choix de l'application, pas des résultats d'étude.

## Fonctions propres au téléphone

- **Widget** (`ActionWidget.java`) : il lit la liste préparée par la page et se redessine à chaque action, à chaque rappel et toutes les 30 minutes.
- **Agenda** (`AgendaPlugin.java`) : seules les heures des rendez-vous occupés sont lues. Elles restent dans un cache local, hors sauvegarde, récap et synchronisation. L'heure d'origine de l'action est conservée dans `prevu`.
- **Code-barres** (`ProduitPlugin.java`) : lecteur des services Google Play, puis recherche dans [Open Food Facts](https://world.openfoodfacts.org) (licence ODbL). Seul le numéro est envoyé. Une valeur absente de la base reste vide.
- **Mises à jour** (`Native.maj`) : dans Réglages, un bouton compare la version installée à la dernière release GitHub, sans compte, et montre ses notes. Avant de télécharger, la sauvegarde automatique est réécrite ; sans sauvegarde à jour, l'application propose d'en enregistrer une. Rien n'est demandé tant qu'on ne le touche pas.
- **Capteurs** (`CapteurPlugin.java`, `CAPTE`) : comptage expérimental. Les seuils sont des choix, réglés sur des signaux simulés et jamais sur un vrai téléphone. Le compte est proposé, il ne remplace pas celui de la séance.

## Corps 3D

Le corps, la peau, les cheveux, les sourcils et les chaussures viennent de [MakeHuman](https://static.makehumancommunity.org/) (Data Collection AB, Joel Palmius, Jonas Hauquier), dont les données sont en CC0 1.0 (domaine public). Elles sont lues dans les paquets `anny` (PyPI) et `ara3d-data` (npm). `scripts/corps.py` règle la morphologie, accentue le relief des muscles, taille le short, cuit les textures de peau et de relief et calcule les ombres. Le visage ne reproduit celui de personne. `node scripts/traversees.cjs` mesure les membres qui se traversent ou passent sous le sol, pour chaque exercice.

## Démonstrations réalistes

Les images sont calculées à l'avance avec [Blender](https://www.blender.org) (moteur Cycles) à partir du même corps et des mêmes poses que la 3D. `scripts/rendu/poses.cjs` demande les poses et le cadrage au moteur de l'application, `rendu.py` calcule chaque image et la part visible de chaque muscle, `monte.py` les assemble en AVIF animé et transparent. Le téléphone affiche l'image qui correspond à l'instant du mouvement : le rythme et les muscles suivent donc la séance.

Un changement dans `scripts/rendu/` relance le calcul sur GitHub Actions (`rendus.yml`, 20 machines). Le résultat arrive dans la release brouillon `rendus-<branche>`, à placer dans `www/rendus/`. Après un changement de pose dans `www/poses.js`, il faut aussi relancer ce calcul. `FILTRE`, dans `rendus.yml`, limite le calcul à quelques mouvements : le fichier `vignettes.js` obtenu ne contient alors que les leurs, à ajouter à celles de `www/rendus/vignettes.js`.

Chaque mouvement est calculé sous son angle habituel, puis de profil, de face et de dos. L'erreur fréquente a ses propres images, et le bon geste est calculé sous le même angle pour les comparer. Un doigt qui glisse passe d'un angle au suivant : il n'y a pas d'image entre deux angles. La 3D ne sert plus que si une image manque ou si l'appareil n'a pas `ImageDecoder`.

## Limites connues

- Les rappels sont programmés 7 jours à l'avance et renouvelés à chaque ouverture ou modification.
- L'application Android garde ses données sur le téléphone. Elle ne se synchronise pas avec l'artefact claude.ai : utiliser la sauvegarde dans Réglages, « Mes données », puis « Restaurer ».
- Le téléphone ne sait pas si l'on est assis : le rappel de pause dépend du temps écoulé.
- Les gênes et le sommeil adaptent la séance selon des règles choisies pour l'application, pas selon un avis médical.
- Les choix d'exercices, de séries et d'horaires s'appuient sur les études citées dans `www/data.js`, sans garantie de résultat.
