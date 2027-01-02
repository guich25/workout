# Décisions prises

Ce que l'application fait, et pourquoi. Relire la partie concernée avant de changer une règle.

## Principes

- **Sans source, pas de chiffre.** Une valeur tirée d'une étude la cite (`SRC`, `www/data.js`). Une valeur choisie est présentée comme un choix. Une valeur inconnue reste « Inconnu ».
- **Le passé ne change pas.** Un nouveau réglage, un nouveau cycle ou un nouvel exercice ne réécrit ni les jours passés ni un programme en place.
- **Rien ne sort de l'appareil sans une action de l'utilisateur**, sauf la synchronisation privée sur claude.ai.
- **Une erreur ne part jamais toute seule.** Le journal reste sur l'appareil, et c'est l'utilisateur qui copie.
- **Un avertissement n'est pas un avis médical.**

## Programme de la semaine avec une IA

L'application n'appelle aucune API. Elle copie un récap de la semaine et le format de réponse attendu (`workout-semaine-1`). La réponse collée est contrôlée : exercices connus, bornes, semaine, nombre de blocs. Les changements s'affichent avant d'être appliqués.

## Rythme

`RYTHMES` et `PHASES` (`www/data.js`) fixent le tempo des répétitions. Chaque phase alterne deux rythmes d'une séance à l'autre et la semaine allégée revient au rythme contrôlé. `program.js` en tire les durées de descente, de tenue et d'effort, les répétitions et le repos ; le lecteur cale l'animation et les bips dessus. Pour le cardio, c'est la cadence qui change. Une répétition ne dépasse pas 8 secondes. Les durées exactes et l'ordre des phases sont un choix de conception, pas le résultat d'une étude. Un exercice peut refuser un rythme (`sans`, dans `EXO`) : le régulier le remplace. L'avis exercice par exercice et ses sources sont dans [audit-durees.md](audit-durees.md).

## Cycle de 12 semaines

En semaine 12, l'écran du jour propose de refaire les tests, puis ouvre le bilan du cycle : départ et arrivée de chaque test et du poids (`Preuve.cycle`). Une mesure absente reste « Inconnu ». À partir de la semaine 13, ce bilan permet de commencer un nouveau cycle le jour même ; sinon le programme continue en phase Intensité. Les débuts de cycle s'ajoutent à `cycles`, et `start` reste le début du programme : `debutCycle(d)` donne le cycle d'un jour, donc les semaines passées ne changent pas.

## Dépense en kcal par minute

`MET` (`www/data.js`) contient les valeurs publiées par exercice ; `depense()` (`www/program.js`) les multiplie par le dernier poids connu, divisé par 60. Quand le geste n'est pas cité par la source, la catégorie utilisée est écrite sur la fiche. Un exercice absent de la table n'affiche aucun chiffre : ne pas en ajouter sans source. Seule la descente lente a un effet chiffré sur la dépense par minute, mesuré au développé couché ; la corde suit des paliers de cadence.

## Prévisions

`previ.js` donne toujours une fourchette. Le poids part de deux calculs publiés, puis la tendance des pesées prend le dessus. Les répétitions partent de gains moyens publiés (`GAIN`), réduits selon la part de blocs faits, puis se recentrent sur les tests. Une mesure sans étude trouvée attend deux tests. `programme()` rejoue les règles de progression jusqu'à la fin du cycle. Ne pas ajouter de gain sans source.

## Prises de traction

La fiche des tractions montre quatre prises. Les niveaux n'en utilisent que deux : les prises alternée et large se regardent, sans changer le niveau, la progression ni les données. Écartement mesuré entre les milieux des mains, rapporté à la distance entre les épaules :

| Prise | Paumes | Écartement | Source |
|---|---|---|---|
| Pronation | vers l'avant | 1,45 | 1,5 dans [Snarr et al., 2017](https://pubmed.ncbi.nlm.nih.gov/28828073/) |
| Supination | vers soi | 0,95 | largeur d'épaules environ dans [Prinold et Bull, 2016](https://pubmed.ncbi.nlm.nih.gov/26383875/) |
| Alternée | une de chaque côté | 1 | sens : [weighttraining.guide](https://weighttraining.guide/exercises/mixed-grip-pull-up), qui demande aussi d'échanger les mains ; écartement : un choix |
| Large | vers l'avant | 2 | 2, mais au tirage vertical, dans [Andersen et al., 2014](https://pubmed.ncbi.nlm.nih.gov/24662157/) |

Le pouce fait le tour de la barre : c'est un choix, d'autres prises existent.

## Récupération, défis, photos et musique

Un cycle cétogène fausse la balance : ses pesées et celles des 7 jours suivants sont retirées de la tendance, de la moyenne et de la preuve du mois (`Ceto.nets`). L'eau prévue vient d'une étude de 7 jours, puis des cycles passés. La graisse prévue reste celle du déficit, sans bonus.

La carte de récupération est une estimation d'après le temps passé, les séries et le ressenti. Un défi remplace les séries de son exercice par trois séances en boucle, calculées sur le dernier test. Les photos sont dans IndexedDB, réduites et sans données cachées ; elles ne vont ni dans la sauvegarde ni sur claude.ai. La musique est produite par le téléphone, sans fichier audio.

## Aliments et recettes

Les valeurs des aliments viennent de USDA FoodData Central, SR Legacy (domaine public), reprises du jeu de données TempoLife (tempolife.app, CC BY 4.0). Les recettes sont écrites pour ce projet.

Ces valeurs servent aux recettes. Les produits de l'onglet Manger viennent de la table Ciqual ([données](donnees.md#table-ciqual)), sauf le skyr et la whey, absents de la table : valeurs approchées. Le poids des portions courantes est un choix, modifiable produit par produit. Un centilitre compte pour 10 g, comme la table donne les boissons pour 100 g.

## Note des produits et déficit

- **Pas le Nutri-Score** : il compare des produits entre eux pour la santé en général. La note de A à E (`Manger.note`) répond à « est-ce que ça m'aide pour mon objectif ? ». Aucune étude ne valide une note par aliment ni ses seuils : les critères viennent d'études, les points sont un choix.
- **Perdre du gras** : densité des aliments solides et protéines d'abord. Une boisson sucrée perd trois points, un jus un seul, car les essais ne montrent pas de prise de poids avec le jus pur. Les fibres ne valent qu'un point, leur effet est petit.
- **Prendre du muscle** : les protéines. Les calories n'ajoutent ni n'enlèvent rien : aucun essai trouvé ne montre qu'un aliment dense aide.
- **Aucune note** avant 18 ans, pendant une grossesse, ou s'il manque une valeur nécessaire.
- **Déficit tenu** : la balance garde une fourchette d'au moins ± 350 kcal par jour, l'incertitude publiée pour 28 pesées quotidiennes. Un jour compte si les trois repas principaux sont notés avec leurs calories, ou passés. Il garde l'activité réglée ce jour-là, mais suit le dernier poids connu.
- **Huile scannée** : un liquide à plus de 300 kcal pour 100 ml est rangé en épicerie, proposé par 1 cl et noté comme un aliment. Le seuil est un choix. Un produit déjà enregistré ne change pas.
- **Calories du jour inconnues** : dès qu'un repas du jour n'a pas toutes ses calories, l'onglet Manger n'annonce plus ni calories restantes ni déficit. Il dit combien de repas sont concernés, et garde les protéines.

## Séances

- **Remplacements** : `real()` choisit un exercice possible selon le lieu du jour (`Lieu`), le matériel et les exclusions. `Adapte` ne change que la journée en cours.
- **Échauffement** : trois gestes de 30 s (`CHAUFFE`) si aucun bloc n'a été fait depuis 90 minutes. Il se désactive dans Réglages, « Séance et voix ».
- **Ressenti** : « Facile » et « Juste bien » font progresser, « Difficile, mais terminé » garde la dose, « Pas terminé » l'allège après correction des séries. Les anciennes réponses « Trop dur » restent dans l'historique.
- **Évolution** : dans Progrès, « Défis et records », toucher un record montre la meilleure série de chaque séance et les changements de variante.
- **Pause entre deux blocs** (`pauseEntre`) : dans une séance à plusieurs blocs, le repos du bloc fini quand le même muscle principal revient, une minute après du cardio, rien avant la mobilité. La durée annoncée la compte.
- **Séance interrompue** (`Player`, clé locale `workout.seance`) : la séance en cours est gardée sur l'appareil, hors de la sauvegarde et de la synchronisation. Elle se reprend le jour même. Enregistrer seulement les séries faites coche le bloc, sans ressenti : la prochaine dose ne change pas.
- **Exercices à choisir** : ceux marqués `choix` (pas de corde, gestes rapides, kettlebell) ne remplacent jamais d'office un exercice. Un programme déjà en place ne change donc pas quand la banque grandit.
- **Parcours** (`PARCOURS`) : autre répartition des blocs, à partir de la date du choix. Les jours passés ne changent pas.
- **Figures** (`FIGURES`, `Figure`) : une étape est validée par trois séries propres, suivies de la réponse « Facile » ou « Juste bien ». Un bloc coché ou une séance écourtée n'a pas de ressenti et ne valide rien : plusieurs étapes se font tête en bas. Les étapes se relisent dans l'historique, donc celle qu'une simple coche avait validée est à refaire. Les exercices marqués `avance` ne sont jamais proposés au hasard.
  - **Placement** (`Figure.du`) : la semaine se lit du lundi au dimanche, et un jour prend l'étape si elle y est possible (lieu, matériel, gênes, exclusions, journée adaptée ou courte), si la veille ne l'a pas et s'il en reste : trois par semaine au plus, une en semaine allégée. Elle remplace un bloc du même groupe, du même muscle si possible, et ouvre la journée. Un jour ne dépend que de lui et des jours d'avant. Une semaine adaptée par l'IA n'est pas modifiée.
  - **Pas de changement en cours de route** : l'étape d'un jour ne compte que les séances des jours d'avant, et le premier bloc fait fige la réponse dans `D.fig`. Une étape validée arrive donc au prochain jour prévu. Une étape manquée n'est pas reportée au lendemain.
  - **Ancienne règle** : les jours d'avant `state.figR` gardent le placement d'origine (lundi, mercredi, vendredi).
  - **Tête en bas** (`inv`) : ces figures ne commencent pas et ne sont pas placées tant que le bilan signale un point de santé sans accord du médecin.
  - Commencer la séance par l'exercice prioritaire et le refaire au moins deux fois par semaine viennent de la position de l'ACSM de 2026 (Réglages, Études et sécurité). Le maximum de trois, le jour d'écart, la semaine allégée, l'ordre et les seuils des étapes sont des choix.
- **Au temps** (`AuTemps`, `Guide`) : séances créées avec un travail, un repos, un repos après chaque bloc et des tours, gardées dans `state.perso` avec leurs blocs (`b`). Le repos d'après un bloc remplace celui d'entre deux exercices, et le dernier repos ne compte pas. Un exercice impossible est signalé, jamais remplacé. Les secondes faites vont dans `tps` ; `sets` reste vide pour un exercice compté en répétitions, qui ne gagne donc ni record ni progression.
- **Contre la montre** (`CIRCUITS`, `Chrono`) : quantités fixes, meilleur temps gardé dans `state.chrono`.

Les répartitions, seuils et gestes d'échauffement sont des choix de l'application, pas des résultats d'étude.

## Organisation du code

- **`www/` reste à plat.** Classer les fichiers dans des sous-dossiers a été examiné le 2 janvier 2027 et écarté : il faudrait changer `index.html`, les scripts de rendu et les tests, et la comparaison des écrans avec les anciens commits, sans rendre le code plus facile à trouver. Le tableau « Où modifier » d'[architecture](architecture.md) répond à ce besoin.
- **Pas de framework, pas d'étape de construction, peu de dépendances.** La page s'ouvre telle quelle, et l'application marche hors connexion.
