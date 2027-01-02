# Données et synchronisation

Ce sont des données de santé, et l'utilisateur n'en a souvent qu'un exemplaire. **Une ancienne sauvegarde doit toujours se restaurer, et une mise à jour ne doit rien perdre.**

## Ce qui est enregistré

Tout est dans `localStorage`, sous la clé `workout.v1` (`www/store.js`) :

| Partie | Contenu |
|---|---|
| `state` | Profil `p`, réglages, pesées `poids`, tours de taille `tour`, mensurations `mens`, tests de niveau `tests`, progression par exercice `prog`, produits à manger `prods`, cycles… La liste complète et les valeurs de départ sont dans `newState` |
| `days` | Un objet par jour (`2027-01-02`). `done` contient les actions faites, par identifiant : `b0` un bloc, `w0` l'eau, `f0` un repas, `crea` la créatine. S'y ajoutent `eau`, `food`, `act` (activités), `skip` (passées), `shift` (déplacées), `fig` (étape de figure de ce jour, `0` pour aucune, écrite au premier bloc fait), etc. |
| `synced`, `flou` | État de la synchronisation |

Un bloc fait garde l'exercice `x`, les séries `sets`, la charge `kg`, le niveau `lvl`, le ressenti `feel`, la durée `sec`, et la progression d'avant et d'après (`prev`, `nx`) pour pouvoir être décoché.

Un aliment noté (`food`) garde son nom, ses protéines `g` et ses calories `k` tels qu'ils étaient ce jour-là : modifier un produit ne change pas le passé. S'y ajoutent le produit `id`, la quantité `q`, l'unité `u` et le repas `r` ; les saisies anciennes n'ont pas ces champs. `k` vaut `null` quand les calories sont inconnues. Un repas dont les aliments sont notés compte par eux seuls : ils remplacent l'estimation d'un repas simplement coché (`g` sans `k`). Des chiffres tapés à la main (`g` et `k`) deviennent la première ligne de `food` au premier aliment ajouté, pour rester comptés ; `l: 1` dans `done` veut dire que le premier aliment l'a coché.

`state.prods` contient les produits créés, scannés (`b` + code-barres) ou corrigés (`c` + code Ciqual). Les autres viennent de `www/ciqual.js`.

Certaines données ne quittent pas l'appareil et ne sont pas dans la sauvegarde : les photos (IndexedDB, `workout-photos`) et les réglages créés par `reglage(…)` : agenda, pas, Santé Connect, voix du navigateur, pause de la copie, séance en cours et journal des erreurs. Les produits scannés restent aussi dans un cache local.

## Ajouter ou changer une donnée

- **Nouveau champ de `state`** : lui donner une valeur de départ dans `newState`. `load` et `restaurer` la reprennent pour les anciennes données, mais seulement au premier niveau : un champ ajouté dans `p`, `t`, `h`, `eq` ou `nt` y reste absent, et le code doit l'accepter.
- **Nouveau champ de jour** : l'écrire avec `Store.edit`, et accepter son absence partout où il est lu. La sauvegarde et la synchronisation le prennent toutes seules.
- **Champ renommé ou de forme différente** : convertir à la lecture, et ajouter un test avec une ancienne sauvegarde.
- **Réglage qui décide du contenu d'un jour** : l'ajouter à `DATES` ou à `CHAMPS` (`www/program.js`), sinon il change aussi les jours passés. Ceux-ci se lisent avec `reg(d)`.
- **Liste de `state` à réunir entre deux appareils** : l'ajouter à `PARTS`, `vue` et `etat`. Sinon, la version la plus récente remplace l'autre en entier.
- **Texte saisi ou reçu de l'extérieur** : l'échapper avec `esc` avant de l'afficher.

L'essai « mise à jour » sur émulateur compare les données avant et après ([tests](tests.md)).

## Synchronisation sur claude.ai

Quand la page tourne sur claude.ai, `Store.connect` la relie à un espace privé par compte. Rien n'est envoyé avant d'avoir relu le compte.

- **Réunis valeur par valeur** : tous les champs des jours et, dans `state`, les listes de `PARTS` (mesures, tests, progression, produits). Chaque valeur a une date de dernier changement, dans `quand` ; `Store.reunir` garde la plus récente, suppressions comprises. Dans un jour, les champs de `ENTIER` restent d'un bloc.
- **Gardés en entier, version la plus récente** : tout le reste de `state`, donc le profil, les réglages, les favoris, les courses, les lieux, les notes et les séances personnelles. Un changement fait sur l'autre appareil peut y être perdu.

Rien dans ce dépôt ne met à jour la page claude.ai. Avant de la remplacer, synchroniser tous les appareils.

## Sauvegarde

`Sauve` (`www/plus.js`) écrit un texte JSON avec `state` et `days`, et le relit. Une application vide n'écrase jamais une bonne sauvegarde.

`FichierPlugin.java` écrit la sauvegarde dans un fichier que l'on choisit une fois, puis le tient à jour. Si les données du téléphone deviennent illisibles, cette copie s'arrête jusqu'à une restauration ou le choix d'un nouveau fichier. Chaque copie est d'abord gardée entière dans l'application (`Copie.java`) : si Android arrête l'écriture, le fichier est réécrit à l'ouverture suivante, et « Restaurer » propose aussi cette copie. Désinstaller l'application l'efface. Le fichier contient des données de santé : il ne va pas dans le dépôt.

Si `workout.v1` est illisible, le texte est mis de côté sous `workout.v1.illisible` au lieu d'être écrasé.

## Table Ciqual

`www/ciqual.js` est généré : ne pas le modifier à la main. Source : Anses. 2025. Table de composition nutritionnelle des aliments Ciqual, <https://doi.org/10.57745/RDMHWY>, fichier du 3 novembre 2025, Licence Ouverte 2.0. La licence demande de citer la source et la version, et de ne pas laisser croire que l'Anses cautionne l'application : la mention est sous la liste des produits.

Pour une nouvelle version, télécharger le fichier Excel sur [ciqual.anses.fr](https://ciqual.anses.fr), lancer `python3 scripts/ciqual.py <fichier>` et changer la date dans le script et dans `www/manger.js`. Les codes des aliments servent d'identifiants : un code disparu doit rester lisible dans les jours passés.
