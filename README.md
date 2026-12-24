# Workout fractionné

Application d'entraînement qui répartit de courts blocs d'exercice, l'hydratation, les protéines et la créatine sur une journée de travail. Une seule base de code en HTML, CSS et JavaScript, sans framework, qui tourne dans un navigateur et dans une application Android ([Capacitor](https://capacitorjs.com)).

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

## Fichiers

| Fichier | Rôle |
|---|---|
| `www/data.js` | Exercices, semaine type, phases, aliments, sources |
| `www/program.js` | Planning du jour, prescription, progression, totaux |
| `www/player.js` | Séance guidée : rythme, séries, répétitions, repos |
| `www/poses.js` | Images clés et muscles de chaque démonstration 3D |
| `www/corps.js` | Squelette, cinématique inverse, muscles en surbrillance, rendu WebGL2 |
| `www/corps-data.js` | Corps 3D généré par `scripts/corps.py` |
| `www/figure.js` | Choix entre la 3D et un mannequin plat en SVG si WebGL2 manque |
| `www/coach.js` | Récap de la semaine à coller dans une IA, contrôle et application de sa réponse |
| `www/native.js` | Rappels Android, écran allumé, bouton retour |
| `www/store.js` | Stockage local, synchronisation privée sur claude.ai |
| `www/app.js`, `www/app.css` | Écrans et styles |
| `www/vendor/` | Fichiers externes copiés par `npm run vendor` |

## Programme de la semaine avec une IA

L'application n'appelle aucune API. Elle copie un récap de la semaine et le format de réponse attendu (`workout-semaine-1`). La réponse collée est contrôlée : exercices connus, bornes, semaine, nombre de blocs. Les changements s'affichent avant d'être appliqués.

## Rythme

`RYTHMES` et `PHASES` (`www/data.js`) fixent le tempo des répétitions. Chaque phase alterne deux rythmes d'une séance à l'autre et la semaine allégée revient au rythme contrôlé. `program.js` en tire les durées de descente, de tenue et d'effort, les répétitions et le repos ; le lecteur cale l'animation et les bips dessus. Pour le cardio, c'est la cadence qui change. Une répétition ne dépasse pas 8 secondes. Les durées exactes et l'ordre des phases sont un choix de conception, pas le résultat d'une étude.

## Dépense en kcal par minute

`MET` (`www/data.js`) contient les valeurs publiées par exercice ; `depense()` (`www/program.js`) les multiplie par le dernier poids connu, divisé par 60. Quand le geste n'est pas cité par la source, la catégorie utilisée est écrite sur la fiche. Un exercice absent de la table n'affiche aucun chiffre : ne pas en ajouter sans source. Seule la descente lente a un effet chiffré sur la dépense par minute, mesuré au développé couché ; la corde suit des paliers de cadence.

## Corps 3D

Le corps vient de [MakeHuman](https://static.makehumancommunity.org/), dont les données sont en CC0 1.0 (domaine public). `scripts/corps.py` règle la morphologie, ajoute short, chaussures et cheveux, calcule les ombres de contact, puis écrit `www/corps-data.js`. Les mouvements sont calculés à partir d'images clés posées à la main, ce ne sont pas des captures de mouvement. Les muscles mis en couleur sont une indication pédagogique, pas une mesure.

## Limites connues

- Les rappels sont programmés 7 jours à l'avance et renouvelés à chaque ouverture ou modification.
- L'application Android garde ses données sur le téléphone. Elle ne se synchronise pas avec l'artefact claude.ai : utiliser Profil, « Copier une sauvegarde », puis « Restaurer ».
- Les choix d'exercices, de séries et d'horaires s'appuient sur les études citées dans `www/data.js`, sans garantie de résultat.
