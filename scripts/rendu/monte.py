"""Assemble les images rendues : python scripts/rendu/monte.py hd images www/rendus

Un fichier par mouvement (images et muscles en AVIF animé, transparent), chargé à la demande par www/rendu.js, et les vignettes de la banque d'exercices.
"""
import base64, io, json, pathlib, sys
import numpy as np
from PIL import Image
from flux import flux

HD, SRC, OUT = map(pathlib.Path, sys.argv[1:4]); OUT.mkdir(parents=True, exist_ok=True); L = json.loads((HD / 'poses.json').read_text())['liste']
VIG = json.loads((HD / 'vignettes.json').read_text()); b64 = lambda b: base64.b64encode(b).decode(); vig = {}; tot = 0
def avif(l, q, **k): b = io.BytesIO(); l[0].save(b, 'AVIF', save_all=True, append_images=l[1:], quality=q, speed=4, duration=33, **k); return b64(b.getvalue())
for n, l in L.items():
    f = [SRC / f'{n}-{i:03d}.png' for i in range(len(l['f']))]
    if not all(p.exists() for p in f): print('INCOMPLET', n, [i for i, p in enumerate(f) if not p.exists()]); continue
    im = [Image.open(p).convert('RGBA') for p in f]; m = [np.load(p.with_suffix('.npz'))['m'] for p in f]; w, h = im[0].size
    o = {'w': w, 'h': h, 't': [round(t, 4) for t in l['t']], 'c': l['corde'], 'f': '' if l['corde'] else flux(im), 'k': [q['k'] for q in l['mus']], 'i': avif(im, 60), 'm': avif([Image.fromarray(np.concatenate(list(q))) for q in m], 45)}
    if len(im) == 1: raise SystemExit(f'{n} : une seule image')
    s = f'Rendu.recu({json.dumps(n)},{json.dumps(o, separators=(",", ":"))});\n'; (OUT / f'{n.replace("~", "_m").replace("!", "_e").replace("@", "-")}.js').write_text(s); tot += len(s)
    for t in VIG.get(n, []):
        i = int(np.abs(np.array(l['t']) - (np.arcsin(t) / np.pi if l['corde'] else t)).argmin()); a = np.asarray(im[i]).astype('f4'); corps = (a[:, :, 3] > 200) & (a[:, :, :3].max(2) > 14); y, x = np.nonzero(corps); r = (max(x.min() - 8, 0), max(y.min() - 8, 0), min(x.max() + 9, w), min(y.max() + 9, h))
        g = np.zeros((h // 4, w // 4), 'f4'); forts = VIG['_m'].get(n, {})
        for q, v in zip(l['mus'], m[i]): g = np.maximum(g, v / 255. * forts.get(q['k'], 0))
        g = np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC))[:, :, None] * .62; lum = a[:, :, :3].max(2, keepdims=True); a[:, :, :3] = a[:, :, :3] * (1 - g) + np.minimum(lum * 1.25 + 18, 255) * np.array([1, .27, .08]) * g
        v = Image.fromarray(np.clip(a, 0, 255).astype('u1')).crop(r); v.thumbnail((300, 300), Image.LANCZOS); b = io.BytesIO(); v.save(b, 'WEBP', quality=78, alpha_quality=80, method=6); vig[f'{n}|{t}'] = b64(b.getvalue())
(OUT / 'vignettes.js').write_text('Rendu.vignettes(' + json.dumps(vig, separators=(',', ':')) + ');\n')
print(len(list(OUT.glob('*.js'))), 'fichiers', tot // 1024, 'Ko, vignettes', (OUT / 'vignettes.js').stat().st_size // 1024, 'Ko')
