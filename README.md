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
| `www/figure.js` | Mannequin animé (cinématique inverse, SVG) |
| `www/native.js` | Rappels Android, écran allumé, bouton retour |
| `www/store.js` | Stockage local, synchronisation privée sur claude.ai |
| `www/app.js`, `www/app.css` | Écrans et styles |
| `www/vendor/` | Fichiers externes copiés par `npm run vendor` |

## Limites connues

- Les rappels sont programmés 7 jours à l'avance et renouvelés à chaque ouverture ou modification.
- L'application Android garde ses données sur le téléphone. Elle ne se synchronise pas avec l'artefact claude.ai : utiliser Profil, « Copier une sauvegarde », puis « Restaurer ».
- Les choix d'exercices, de séries et d'horaires s'appuient sur les études citées dans `www/data.js`, sans garantie de résultat.
