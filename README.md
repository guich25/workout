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

## Développer

```sh
npm ci
npm test
```

| Page | Contenu |
|---|---|
| [Architecture](docs/architecture.md) | Rôle des fichiers, où modifier quoi |
| [Données](docs/donnees.md) | Ce qui est enregistré, sauvegarde, synchronisation |
| [Android](docs/android.md) | Compilation, modules, rappels, widget, GPS, Santé Connect |
| [Tests](docs/tests.md) | Règles, captures des écrans, essai sur émulateur |
| [Publication](docs/publication.md) | Nouvelle version, clé de signature, dépendances |
| [Démonstrations](docs/demonstrations.md) | Corps 3D et images réalistes, sources et licences |
| [Décisions](docs/decisions.md) | Règles du programme, prévisions, séances |
| [Audit des durées](docs/audit-durees.md) | Durée de chaque exercice et études citées |

## Limites connues

- Les rappels s'arrêtent si l'application n'est pas ouverte pendant 7 jours.
- L'application Android garde ses données sur le téléphone. Elle ne se synchronise pas avec l'artefact claude.ai : utiliser la sauvegarde dans Réglages, « Mes données », puis « Restaurer ».
- Le téléphone ne sait pas si l'on est assis : le rappel de pause dépend du temps écoulé.
- Les gênes et le sommeil adaptent la séance selon des règles choisies pour l'application, pas selon un avis médical.
- Les choix d'exercices, de séries et d'horaires s'appuient sur les études citées dans `www/data.js`, sans garantie de résultat.
