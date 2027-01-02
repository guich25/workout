# Fabrique www/ciqual.js depuis le fichier officiel de l'Anses (docs/donnees.md, « Table Ciqual »).
# Lancer : python3 scripts/ciqual.py Table_Ciqual_2025_FR_2025_11_03.xlsx   (demande openpyxl)
import re, sys
from pathlib import Path
import openpyxl

CODE, NOM, GROUPE, SOUS = 6, 7, 3, 4
VALEURS = {10: 'Energie,', 15: 'Protéines,', 18: 'Sucres', 26: 'Fibres'}  # colonne : début attendu du titre
RAYON = {'viandes, oeufs, poissons': 'v', 'fruits, légumes': 'l', 'entrées et plats': 'p', 'produits laitiers': 'f', 'eaux et autres': 'b', 'aliments infantiles': None}


def valeur(v):
    """Vide si la table ne sait pas. « traces » et « < 0,5 » valent 0 ; une limite plus haute reste inconnue."""
    s = '' if v is None else str(v).strip().replace(',', '.')
    if s == 'traces':
        return '0'
    if s.startswith('<'):
        return '0' if float(s[1:]) <= .5 else ''
    return '%g' % round(float(s), 1) if re.fullmatch(r'\d+(\.\d+)?(e-?\d+)?', s) else ''


lignes = list(openpyxl.load_workbook(sys.argv[1], read_only=True, data_only=True)['composition nutritionnelle'].iter_rows(values_only=True))
for c, titre in VALEURS.items():
    assert re.sub(r'\s+', ' ', str(lignes[0][c])).startswith(titre), lignes[0][c]
out = []
for r in lignes[1:]:
    groupe, sous, nom = str(r[GROUPE] or ''), str(r[SOUS] or ''), re.sub(r'\s+', ' ', str(r[NOM])).strip().replace("'", '’')
    rayon = next((v for k, v in RAYON.items() if groupe.startswith(k)), 'e')
    v = [valeur(r[c]) for c in VALEURS]
    if rayon is None or sous in ('eaux', 'sels') or not v[0] or not v[1]:
        continue
    if sous == 'oeufs':
        rayon = 'f'
    if sous in ('légumineuses', 'fruits à coque et graines oléagineuses'):
        rayon = 'e'
    if sous == 'boisson alcoolisées':
        rayon = 'a'
    sec = re.search(r'poudre|moulu|lyophilis|concentré sucré', nom) and not re.search(r'prêt à boire|reconstitu', nom)
    unite = 'cl' if not sec and (rayon in 'ba' or sous == 'laits') else 'g'
    assert '|' not in nom and '`' not in nom and '\\' not in nom and '$' not in nom
    out.append('|'.join([str(r[CODE]), rayon, unite, *v, nom]))
Path(__file__).parent.parent.joinpath('www/ciqual.js').write_text('''// Généré par scripts/ciqual.py. Source : Anses. 2025. Table de composition nutritionnelle des aliments Ciqual,
// https://doi.org/10.57745/RDMHWY, fichier du 3 novembre 2025, Licence Ouverte 2.0. Extrait arrondi au dixième.
// code|rayon|unité|kcal|protéines|sucres|fibres|nom, pour 100 g. Vide : inconnu.
const CIQUAL=`''' + '\n'.join(out) + '`;\n', encoding='utf-8')
print(len(out), 'aliments')
