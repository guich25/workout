# Démonstrations 3D et réalistes

`www/figure.js` choisit ce qui s'affiche : les images réalistes, sinon la 3D, sinon un mannequin plat.

## Corps 3D

Le corps, la peau, les cheveux, les sourcils et les chaussures viennent de [MakeHuman](https://static.makehumancommunity.org/) (Data Collection AB, Joel Palmius, Jonas Hauquier), dont les données sont en CC0 1.0 (domaine public). Elles sont lues dans les paquets `anny` (PyPI) et `ara3d-data` (npm). `scripts/corps.py` règle la morphologie, accentue le relief des muscles, taille le short, cuit les textures de peau et de relief et calcule les ombres. Le visage ne reproduit celui de personne. `node scripts/traversees.cjs` mesure les membres qui se traversent ou passent sous le sol, pour chaque exercice.

## Démonstrations réalistes

Les images sont calculées à l'avance avec [Blender](https://www.blender.org) (moteur Cycles) à partir du même corps et des mêmes poses que la 3D. `scripts/rendu/poses.cjs` demande les poses et le cadrage au moteur de l'application, `rendu.py` calcule chaque image et la part visible de chaque muscle, `monte.py` les assemble en AVIF animé et transparent. Le téléphone affiche l'image qui correspond à l'instant du mouvement : le rythme et les muscles suivent donc la séance.

Un changement dans `scripts/rendu/` relance le calcul sur GitHub Actions (`rendus.yml`, 20 machines). Le résultat arrive dans la release brouillon `rendus-<branche>`, à placer dans `www/rendus/`. Après un changement de pose dans `www/poses.js`, il faut aussi relancer ce calcul. `FILTRE`, dans `rendus.yml`, limite le calcul à quelques mouvements : le fichier `vignettes.js` obtenu ne contient alors que les leurs, à ajouter à celles de `www/rendus/vignettes.js`.

Chaque mouvement est calculé sous son angle habituel, puis de profil, de face et de dos. Ce qui cacherait le geste n'est pas dessiné : le mur de dos, le poteau de la barre de traction de profil. L'erreur fréquente a ses propres images, et le bon geste est calculé sous le même angle pour les comparer. Un doigt qui glisse passe d'un angle au suivant : il n'y a pas d'image entre deux angles. La 3D ne sert plus que si une image manque ou si l'appareil n'a pas `ImageDecoder`.

## Mains aux tractions

`barre:1`, dans une pose, ferme la main sur une barre de 32 mm (`BARRE`, `www/corps.js`) : quatre doigts par-dessus, pouce par-dessous, main penchée de 6° vers le pouce. `PRO` et `SUP`, dans `www/poses.js`, placent le poignet pour que la barre passe devant la paume, et non dans la main. Un test mesure, peau comprise, la distance à la barre, le sens des paumes et l'écartement des quatre prises. Les autres exercices ferment le poing avec `cu`, sans connaître l'objet tenu.

## Ajouter ou changer un mouvement

1. Écrire la pose dans `www/poses.js` et l'erreur fréquente dans `www/erreurs.js`.
2. Mesurer les traversées : `node scripts/traversees.cjs <pose>`.
3. Regarder le mouvement avec `npm start`.
4. Relancer le calcul des images depuis une branche : `rendus.yml` ne tourne jamais sur `main`, et seulement si un fichier de `scripts/rendu/` change (`flux.py` et `monte.py` exceptés). Il recrée le brouillon de la branche à chaque fois.
5. Placer le résultat dans `www/rendus/`, vignettes comprises.

Changer la durée d'un mouvement ne demande pas de recalcul : l'image suit le rythme de la séance.
