"""Déplacement entre deux images voisines, pour passer de l'une à l'autre sans image fantôme (voir www/rendu.js).

  python scripts/rendu/flux.py www/rendus      ajoute le déplacement aux mouvements déjà assemblés

Champ « f » de chaque mouvement : pour chaque paire d'images, x puis y au huitième de la taille, en quarts de point plus 128, compressé (deflate).
"""
import base64, io, json, pathlib, re, sys, zlib
import cv2
import numpy as np
from PIL import Image

DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def gris(a):
    al = a[:, :, 3:] / 255.; return cv2.cvtColor((a[:, :, :3] * al + np.array([90, 150, 200]) * (1 - al)).astype('u1'), cv2.COLOR_RGB2GRAY)
def paire(A, B):                                              # déplacement vu depuis le milieu du trajet
    f, g = DIS.calc(A, B, None), DIS.calc(B, A, None); h, w = A.shape; y, x = np.mgrid[0:h, 0:w].astype('f4'); m = (f - g) / 2; lu = lambda q, s: cv2.remap(q, x + s * m[:, :, 0] / 2, y + s * m[:, :, 1] / 2, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    for _ in range(3): m = (lu(f, -1) - lu(g, 1)) / 2
    m = cv2.resize(cv2.GaussianBlur(m, (0, 0), 2), (w // 8, h // 8), interpolation=cv2.INTER_AREA); return np.clip(np.round(m * 4) + 128, 0, 255).astype('u1').transpose(2, 0, 1)
def flux(images):
    G = [gris(np.asarray(i)) for i in images]; return base64.b64encode(zlib.compress(np.stack([paire(a, b) for a, b in zip(G, G[1:])]).tobytes(), 9)).decode()

if __name__ == '__main__':
    for p in sorted(pathlib.Path(sys.argv[1]).glob('*.js')):
        r = re.match(r'(Rendu\.recu\("[^"]+",)(.*)\);\s*$', p.read_text(), re.S)
        if not r: continue
        o = json.loads(r[2])
        if o['c']: continue                                     # corde à sauter : trop rapide, une image à la fois
        im = Image.open(io.BytesIO(base64.b64decode(o['i']))); l = []
        for i in range(im.n_frames): im.seek(i); l.append(im.convert('RGBA'))
        o['f'] = flux(l); p.write_text(r[1] + json.dumps(o, separators=(',', ':')) + ');\n'); print(p.stem, len(l), len(o['f']) // 1024, 'Ko')
