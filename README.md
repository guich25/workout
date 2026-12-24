# Workout fractionné

Application d'entraînement qui répartit de courts blocs d'exercice, l'hydratation, les protéines et la créatine sur une journée de travail.

État actuel : maquette fonctionnelle en HTML, CSS et JavaScript, sans dépendance ni étape de build. L'application Android native reste à faire.

## Lancer

```sh
cp profil.example.js profil.js   # facultatif, préremplit ton profil
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Sans `profil.js`, l'application demande le profil au premier lancement.

`profil.js` est ignoré par git : n'y touche pas dans les commits, il contient des données de santé.

## Fichiers

| Fichier | Rôle |
|---|---|
| `data.js` | Exercices, semaine type, phases, aliments, sources |
| `program.js` | Planning du jour, prescription, progression, totaux |
| `player.js` | Séance guidée : rythme, séries, répétitions, repos |
| `figure.js` | Mannequin animé (cinématique inverse, SVG) |
| `store.js` | Stockage local et synchronisation privée sur claude.ai |
| `app.js`, `app.css` | Écrans et styles |

## Limites connues

- Pas de rappel quand l'application est fermée : il faudra la version Android native.
- La synchronisation entre appareils ne marche que dans l'artefact claude.ai. Ailleurs, les données restent dans le navigateur.
- Les choix d'exercices, de séries et d'horaires s'appuient sur les études citées dans `data.js`, sans garantie de résultat.
