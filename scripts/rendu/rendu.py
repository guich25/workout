"""Rendu réaliste des démonstrations avec Blender (Cycles), sans carte graphique.

  pip install bpy pillow numpy scipy opencv-python-headless OpenEXR      (Python 3.13)
  HD=hd python3 scripts/corps.py anny/anny/data/mpfb2 package/assets     corps détaillé
  node scripts/rendu/poses.cjs hd/poses.json                             poses, matériel et cadrage de l'application
  python scripts/rendu/rendu.py hd package/assets/textures sortie rdl 0,5,10 [grand côté] [échantillons]

Chaque image donne NOM-000.png (transparent) et NOM-000.npz : la part de chaque muscle visible, au quart de la taille.
"""
import json, math, os, pathlib, sys, time
import bpy, cv2, numpy as np, OpenEXR
from mathutils import Vector
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom

HD, TX, OUT = map(pathlib.Path, sys.argv[1:4]); NOM = sys.argv[4]; COTE = int(sys.argv[6]) if len(sys.argv) > 6 else 720; SPP = int(sys.argv[7]) if len(sys.argv) > 7 else 32
TX = TX.resolve(); OUT = OUT.resolve(); OUT.mkdir(parents=True, exist_ok=True)
F = json.loads((HD / 'poses.json').read_text()); L = F['liste'][NOM]; d = dict(np.load(HD / 'corps.npz')); assert json.loads((HD / 'os.json').read_text()) == F['os']
IMG = range(len(L['f'])) if len(sys.argv) < 6 or sys.argv[5] == '-' else [int(i) for i in sys.argv[5].split(',')]
DM = .0985                                                    # un décimètre du modèle, en mètres de l'application
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
bl = lambda p: np.c_[p[:, 0], -p[:, 2], p[:, 1]]              # repère de l'application -> Blender
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)
Q, H0 = d['Q'], d['H']

# ---------- déformation : moitié linéaire, moitié quaternions duaux ----------
def quat(m):
    q = np.zeros(4); t = np.trace(m)
    if t > 0: s = math.sqrt(t + 1) * 2; q[:] = [(m[2, 1] - m[1, 2]) / s, (m[0, 2] - m[2, 0]) / s, (m[1, 0] - m[0, 1]) / s, s / 4]
    else: i = int(np.argmax(np.diag(m))); j, k = (i + 1) % 3, (i + 2) % 3; s = math.sqrt(1 + m[i, i] - m[j, j] - m[k, k]) * 2; q[i] = s / 4; q[j] = (m[j, i] + m[i, j]) / s; q[k] = (m[k, i] + m[i, k]) / s; q[3] = (m[k, j] - m[j, k]) / s
    return q / np.linalg.norm(q)
def qm(a, b): x, y, z, w = np.moveaxis(a, -1, 0); X, Y, Z, W = np.moveaxis(b, -1, 0); return np.stack([w * X + x * W + y * Z - z * Y, w * Y - x * Z + y * W + z * X, w * Z + x * Y - y * X + z * W, w * W - x * X - y * Y - z * Z], -1)
def rq(q, v): u = q[:, :3]; return v + 2 * np.cross(u, np.cross(u, v) + q[:, 3:] * v)
class Pose:
    def __init__(s, f):
        s.M = np.array(f['W']).transpose(0, 2, 1); s.t = np.array(f['P']) - np.einsum('bij,bj->bi', s.M, H0); s.R = np.array([quat(m) for m in s.M]); s.D = .5 * qm(np.c_[s.t, np.zeros(len(s.t))], s.R)
    def __call__(s, v, W, lin=.55):
        W = W / np.maximum(W.sum(1, keepdims=True), 1e-9); droit = np.einsum('nb,bij,nj->ni', W, s.M, v) + W @ s.t
        g = np.sign((s.R @ s.R.T)[W.argmax(1)]); g[g == 0] = 1; a = (W * g) @ s.R; b = (W * g) @ s.D; l = np.linalg.norm(a, axis=1, keepdims=True); a /= l; b /= l
        return droit * lin + (rq(a, v) + 2 * (a[:, 3:] * b[:, :3] - b[:, 3:] * a[:, :3] + np.cross(a[:, :3], b[:, :3]))) * (1 - lin)
def normales(P):
    n = np.zeros_like(P); f = np.cross(P[Q[:, 2]] - P[Q[:, 0]], P[Q[:, 3]] - P[Q[:, 1]])
    for j in range(4): np.add.at(n, Q[:, j], f)
    return unit(n)

# ---------- forme au repos : relief adouci sur le buste, mollets affinés, peau rentrée sous le short ----------
Y = d['P'][:, 1]; ourlet, taille = float(d['ourlet']), float(d['taille']); ank = d['ank']; bras = abs(d['P'][:, 2]) > .4
kb = (.46 * ss(taille, taille + .12, Y))[:, None]; B = d['PN'] * (1 - kb) + d['B0'] * kb
mol = ss(ank[1] + .05, ank[1] + .16, Y) * ss(ourlet - .10, ourlet - .16, Y) * ~bras
for g in (-1, 1):
    q = (d['P'][:, 2] * g > 0) & (mol > 0); b = np.linspace(Y[q].min(), Y[q].max(), 24); k = np.clip(np.digitize(Y[q], b) - 1, 0, 22)
    for j in (0, 2): c = np.array([B[q][k == t][:, j].mean() for t in range(23)]); B[q, j] -= (B[q, j] - np.interp(Y[q], (b[1:] + b[:-1]) / 2, c)) * mol[q] * .13
N0 = normales(B); sous = ss(ourlet + .004, ourlet + .026, Y) * ss(taille + .004, taille - .02, Y) * (abs(d['P'][:, 2]) < .32)
CORPS = B - N0 * (sous * .013)[:, None]
def muscle(m):                                                # même découpage que l'application (corps.js, mask)
    o = np.zeros(len(B))
    for c, r, sens in m['z']:
        z = d['P'][:, 2]; q = np.clip((1.15 - np.sqrt(((d['P'][:, 0] - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2 + ((abs(z) - c[2]) / r[2]) ** 2)) / .4, 0, 1)
        if sens: q *= np.clip(N0[:, 0] * sens * 2.2 + .55, 0, 1)
        if m['s']: q *= np.clip(z * m['s'] / .02 + .5, 0, 1)
        o = np.maximum(o, q)
    return o
MUS = [muscle(m) for m in L['mus']]

# ---------- peau : la photo, unifiée, teintée sous les cheveux et la barbe ----------
rng = np.random.default_rng(3); plein = d['plein']; pos = d['pos']; ph = np.asarray(Image.open(TX / 'skin_young_caucasian_male.jpg').convert('RGB')) / 255.
p1 = np.asarray(Image.fromarray((ph * 255).astype('u1')).resize((1024, 1024), Image.LANCZOS)) / 255.; flou = lambda a, s: gaussian_filter(a * plein, s) / np.maximum(gaussian_filter(plein * 1., s), 1e-3)
x2 = lambda a: zoom(a, ph.shape[0] / 1024, order=1); haut = pos[:, :, 1][plein].max(); tete = np.clip((pos[:, :, 1] - (haut - 2.95)) / .4, 0, 1)
gain = np.stack([x2(1 + (c / np.maximum(flou(p1[:, :, i], 26), .2) - 1) * .75 * (1 - tete)) for i, c in enumerate((.80, .60, .475))], -1); PE = np.clip(ph * gain, 0, 1)
rouge = np.clip((PE[:, :, :1] / np.maximum(PE[:, :, 1:2], .05) - 1.42) / .3, 0, 1) * x2(tete)[:, :, None]; PE = np.clip(PE * (1 - rouge * np.array([.10, -.10, -.10])), 0, 1)
teinte = lambda P, m, k, c: P * (1 - m[:, :, None] * k) + np.array(c) * m[:, :, None] * k
PE = teinte(PE, x2(np.maximum(d['crane'], 0)), .55, [.16, .12, .10]); PE = teinte(PE, np.clip(x2(d['barbe']), 0, 1) ** 1.4, .5, [.17, .12, .095])
# implantation des cheveux, repérée depuis les yeux
oeil = d['oeilpos'] / DM; ycr = pos[:, :, 1] - (oeil[1] - (d['P'][:, 1].max() / DM - haut)); zcr = pos[:, :, 2] - oeil[0]
bord = np.interp(zcr, [-2.2, -1.5, -1.15, -.85, -.62, -.35, .3], [-.62, -.42, -.12, .04, .10, .56, .68]); grain = gaussian_filter(rng.normal(size=ycr.shape), 6) * 1.2
oreille = gaussian_filter(((abs(pos[:, :, 0]) > .765) & (zcr > -1.15) & (zcr < -.6) & (ycr < .22) & plein) * 1., 3) > .15
CHEV = np.clip((ycr - bord + grain) / .09, 0, 1) * plein * (ycr > -1.2) * ~oreille
u = d['U'][d['QU']].reshape(-1, 2); CUIR = np.zeros(len(B)); np.maximum.at(CUIR, Q.ravel(), CHEV[np.clip(((1 - u[:, 1]) * 1024).astype(int), 0, 1023), np.clip((u[:, 0] * 1024).astype(int), 0, 1023)])
PE = teinte(PE, x2(gaussian_filter(CHEV, 5)), .9, [.075, .055, .045]); Image.fromarray((np.clip(PE, 0, 1) * 255).astype('u1')).save(HD / f'peau-{os.getpid()}.png'); PEAU = HD / f'peau-{os.getpid()}.png'
# chaussures : le motif et la couleur de la photo sont retirés
a = np.asarray(Image.open(TX / 'outfit_shoes06.jpg').convert('RGB')).copy(); z = np.zeros(a.shape[:2], 'u1'); z[804:855, 461:548] = 1; z &= (a.min(2) > 70).astype('u1'); a = cv2.inpaint(a, cv2.dilate(z, np.ones((9, 9), 'u1')), 7, cv2.INPAINT_TELEA)
bleu = (cv2.cvtColor(a, cv2.COLOR_RGB2HSV)[:, :, 1] > 90)[:, :, None]; CHAUSS = HD / f'chauss-{os.getpid()}.png'; Image.fromarray(np.clip(np.where(bleu, a.max(2)[:, :, None] * np.array([.62, .64, .68]), a), 0, 255).astype('u1')).save(CHAUSS)

# ---------- poils : racines réparties selon un masque de la photo ----------
TRI = np.vstack([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]); TU = np.vstack([d['QU'][:, [0, 1, 2]], d['QU'][:, [0, 2, 3]]]); AIRE = np.linalg.norm(np.cross(B[TRI[:, 1]] - B[TRI[:, 0]], B[TRI[:, 2]] - B[TRI[:, 0]]), axis=1)
def semer(n, masque):
    lire = lambda u: masque[np.clip(((1 - u[:, 1]) * 1024).astype(int), 0, 1023), np.clip((u[:, 0] * 1024).astype(int), 0, 1023)]
    w = AIRE * np.clip(lire(d['U'][TU].mean(1)), 0, 1); f = rng.choice(len(TRI), n * 2, p=w / w.sum()); b = rng.dirichlet((1, 1, 1), n * 2); g = np.nonzero(rng.random(n * 2) < lire((d['U'][TU[f]] * b[:, :, None]).sum(1)))[0][:n]; f, b = f[g], b[g][:, :, None]
    return (B[TRI[f]] * b).sum(1), unit((N0[TRI[f]] * b).sum(1)), (d['W'][TRI[f]] * b).sum(1)
alea = lambda k, n, s: np.asarray(k) + rng.normal(0, s, (n, 3))
TOUFFES = []
def touffe(nom, p, n, W, sens, long, rayon, coul, pts=5, courbe=.5):
    k = len(p); X = np.zeros((k, pts, 3)); X[:, 0] = p - n * .0006; v = unit(n * .6 + sens)
    for i in range(1, pts): X[:, i] = X[:, i - 1] + v * (long / (pts - 1))[:, None]; v = unit(v + (sens - n * .35) * courbe / (pts - 1) + rng.normal(0, .05, (k, 3)))
    TOUFFES.append((nom, X.reshape(-1, 3), np.repeat(W, pts, 0), np.tile(np.linspace(1, .25, pts), k) * np.repeat(rayon * rng.uniform(.75, 1.2, k), pts), pts, coul))
p, n, W = semer(60000, CHEV); yy = (p[:, 1] - d['oeilpos'][1]) / DM; zz = (p[:, 0] - d['oeilpos'][0]) / DM; dessus = ss(.45, 1.45, yy) * ss(-2.1, -.9, zz); avant = ss(-.9, -.1, zz); g = np.sign(p[:, 2])
sens = np.c_[-.85 * np.ones(len(p)), -.75 * (1 - dessus) + .10 * avant * dessus, g * .12 * (1 - dessus) + .32 * dessus] + np.stack([np.sin(p[:, 2] * 210 + k) * np.cos(p[:, 0] * 130 + 2 * k) for k in range(3)], 1) * .34 * dessus[:, None] + rng.normal(0, .10, (len(p), 3))
touffe('cheveux', p, n * (.5 + 1.15 * dessus)[:, None], W, sens * (1.15 - .35 * dessus)[:, None], (.0085 + .040 * dessus + .010 * avant * (dessus > .2)) * rng.uniform(.7, 1.12, len(p)), .000062, (.95, .30), 8, .9)
p, n, W = semer(20000, np.clip(d['barbe'] * 1.05, 0, 1) ** 1.5); touffe('barbe', p, n, W, alea([.05, -.9, 0], len(p), .25), rng.uniform(.0028, .0062, len(p)), .000055, (.92, .42))
p, n, W = semer(900, d['sourcils']); touffe('sourcils', p, n, W, np.c_[-.35 * np.ones(len(p)), .15 * np.ones(len(p)), np.sign(p[:, 2]) * 1.1] + rng.normal(0, .15, (len(p), 3)), rng.uniform(.005, .0085, len(p)), .00004, (.92, .3), 5, .7)
ax = abs(pos[:, :, 0]); p, n, W = semer(2600, np.clip((ax - 3.5) / .5, 0, 1) * np.clip((5.6 - ax) / .5, 0, 1) * plein); touffe('avant-bras', p, n, W, alea([.1, -.9, 0], len(p), .3), rng.uniform(.005, .012, len(p)), .000022, (.72, .5), 5, .7)
p, n, W = semer(3800, (ax < 3.4) * np.clip((pos[:, :, 1].min() + 7.2 - pos[:, :, 1]) / .8, 0, 1) * plein * (tete == 0)); touffe('jambes', p, n, W, alea([0, -.9, 0], len(p), .3), rng.uniform(.005, .013, len(p)), .000024, (.78, .45), 5, .7)

# ---------- scène ----------
class Mat:
    def __init__(s, nom, **k):
        s.m = bpy.data.materials.new(nom); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.b = s.n('ShaderNodeBsdfPrincipled'); s.l(s.b.outputs[0], s.n('ShaderNodeOutputMaterial').inputs[0])
        for a, v in k.items(): s.b.inputs[a.replace('_', ' ')].default_value = v
    def n(s, ty, **k):
        x = s.t.nodes.new(ty)
        for a, v in k.items(): setattr(x, a, v) if hasattr(x, a) else setattr(x.inputs[a.replace('_', ' ')], 'default_value', v)
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def img(s, f): x = s.n('ShaderNodeTexImage'); x.image = bpy.data.images.load(str(f), check_existing=True); x.interpolation = 'Cubic'; return x
    def att(s, n): return s.n('ShaderNodeAttribute', attribute_name=n).outputs['Fac']
    def math(s, op, a, b):
        x = s.n('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)): s.l(v, x.inputs[i]) if hasattr(v, 'node') else setattr(x.inputs[i], 'default_value', v)
        return x.outputs[0]
    def bruit(s, ty, co, **k): x = s.n('ShaderNodeTex' + ty, **k); s.l(co, x.inputs['Vector']); return x.outputs[0]
    def bosse(s, *l):                                         # reliefs cumulés : (hauteur, force, distance)
        n = None
        for h, f, dist in l:
            b = s.n('ShaderNodeBump', Strength=f, Distance=dist); s.l(h, b.inputs['Height'])
            if n: s.l(n, b.inputs['Normal'])
            n = b.outputs[0]
        s.l(n, s.b.inputs['Normal'])
    def muscles(s, k=1.):                                     # une sortie par muscle, mesurée pendant le rendu
        for i in range(len(MUS)):
            o = s.n('ShaderNodeOutputAOV'); o.aov_name = f'mus{i}'; s.l(s.math('MULTIPLY', s.att(f'mus{i}'), k), o.inputs['Value'])
def lien(o): bpy.context.scene.collection.objects.link(o); return o
def obj(nom, P, Q, U=None, QU=None, sub=0, attr={}, lisse=True):
    m = bpy.data.meshes.new(nom); u = np.unique(Q); ix = -np.ones(len(P), int); ix[u] = np.arange(len(u)); m.from_pydata(bl(P[u]).tolist(), [], [list(dict.fromkeys(f)) for f in ix[Q].tolist()])
    if U is not None: m.uv_layers.new(name='UV').data.foreach_set('uv', np.concatenate([U[qu[[f.index(x) for x in dict.fromkeys(f)]]] for f, qu in zip(Q.tolist(), QU)]).ravel())
    for k, v in attr.items(): m.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(v)[u].astype('f4'))
    if lisse: m.shade_smooth()
    o = lien(bpy.data.objects.new(nom, m))
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def tube(nom, P, r, mat, courbe=False):
    cu = bpy.data.curves.new(nom, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True; cu.resolution_u = 12; sp = cu.splines.new('NURBS' if courbe else 'POLY'); P = bl(np.array(P)); sp.points.add(len(P) - 1)
    for i, p in enumerate(P): sp.points[i].co = (*p, 1)
    if courbe: sp.use_endpoint_u = True; sp.order_u = 4
    cu.materials.append(mat); return lien(bpy.data.objects.new(nom, cu))

def matiere(c):
    k = tuple(c); obj_ = lambda m: m.n('ShaderNodeTexCoord').outputs['Object']
    if k == (.78, .78, .79): m = Mat('fer', Base_Color=(.30, .31, .32, 1), Metallic=1., Roughness=.36)
    elif k == (.93, .27, .10): m = Mat('corde', Base_Color=(.80, .09, .02, 1), Roughness=.45)
    elif k == (.70, .69, .67): m = Mat('mur', Base_Color=(.46, .45, .43, 1), Roughness=.9); m.bosse((m.bruit('Noise', obj_(m), Scale=160., Detail=5.), .15, .002))
    elif k == (.35, .36, .38): m = Mat('tapis', Base_Color=(.045, .048, .055, 1), Roughness=.85); m.bosse((m.bruit('Voronoi', obj_(m), Scale=170.), .35, .002))
    else: m = Mat('mousse', Base_Color=(.022, .023, .025, 1), Roughness=.42 if k == (.36, .37, .39) else .6, Coat_Weight=.25 if k == (.36, .37, .39) else 0.); m.bosse((m.bruit('Noise', obj_(m), Scale=420., Detail=3.), .25, .001))
    return m.m
def materiel(l):
    mats = {}; mat = lambda c: mats.setdefault(tuple(c), None) or mats.__setitem__(tuple(c), matiere(c)) or mats[tuple(c)]
    i = 0
    while i < len(l):
        q = l[i]; b = np.array(q['M']).reshape(4, 4); i += 1   # colonnes
        if q['m'] == 'boite':
            x = np.array([[a, b_, c] for a in (-.5, .5) for b_ in (-.5, .5) for c in (-.5, .5)]) @ b[:3, :3] + b[3, :3]; o = obj('boite', x, np.array([[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]), lisse=False); s = o.modifiers.new('b', 'BEVEL'); s.width = min(.008, np.linalg.norm(b[:3, :3], axis=1).min() * .3); s.segments = 3; o.data.materials.append(mat(q['c']))
        elif q['m'] == 'boule':                               # kettlebell : la fonte puis son anse, sept segments reliés en une courbe
            th = np.linspace(0, np.pi, 33); a = np.linspace(0, 2 * np.pi, 49)[:-1]; x = np.array([[math.sin(t) * .098 * math.cos(u), max(-math.cos(t) * .098, -.083), math.sin(t) * .098 * math.sin(u)] for t in th for u in a]) @ b[:3, :3] + b[3, :3]
            obj('boule', x, np.array([[t * 48 + j, (t + 1) * 48 + j, (t + 1) * 48 + (j + 1) % 48, t * 48 + (j + 1) % 48] for t in range(32) for j in range(48)])).data.materials.append(mat(q['c']))
            g = [np.array(p['M']).reshape(4, 4) for p in l[i:i + 7]]; i += 7; tube('anse', [g[0][3, :3]] + [s[3, :3] + s[1, :3] for s in g], .0155, mat(q['c']), True)
        elif tuple(q['c']) == (.93, .27, .10):                # corde : tous ses segments en une courbe
            g = [b]
            while i < len(l) and l[i]['c'] == q['c']: g.append(np.array(l[i]['M']).reshape(4, 4)); i += 1
            tube('corde', [g[0][3, :3]] + [s[3, :3] + s[1, :3] for s in g], .0045, mat(q['c']), True)
        else: tube('tube', [b[3, :3], b[3, :3] + b[1, :3]], float(np.linalg.norm(b[0, :3])), mat(q['c']))

def habille(pose):
    W = d['W']; mus = {f'mus{i}': v for i, v in enumerate(MUS)}
    o = obj('corps', pose(CORPS, W), Q[d['peau']], d['U'], d['QU'][d['peau']], 2, {**mus, 'mat': .5 - .45 * CUIR, 'sss': .0015 - .0010 * ss(1.46, 1.52, B[:, 1])})
    m = Mat('peau', Subsurface_Weight=1., IOR=1.4, Coat_Weight=.04, Coat_Roughness=.28); m.b.inputs['Subsurface Radius'].default_value = (1, .42, .25); m.b.inputs['Subsurface Anisotropy'].default_value = .8; m.l(m.att('sss'), m.b.inputs['Subsurface Scale']); m.l(m.att('mat'), m.b.inputs['Specular IOR Level'])
    hs = m.n('ShaderNodeHueSaturation', Saturation=.84, Value=.60); m.l(m.img(PEAU).outputs[0], hs.inputs['Color']); uv = m.n('ShaderNodeTexCoord').outputs['Generated']; repos = m.n('ShaderNodeTexCoord').outputs['UV']
    pore = m.bruit('Noise', repos, Scale=300., Detail=7., Roughness=.65); maille = m.bruit('Voronoi', repos, Scale=1500.); tache = m.bruit('Noise', repos, Scale=16., Detail=4.)
    ra = m.n('ShaderNodeValToRGB'); ra.color_ramp.elements[0].color = (.62, .42, .36, 1); ra.color_ramp.elements[0].position = .32; ra.color_ramp.elements[1].position = .62; m.l(tache, ra.inputs[0])
    mx = m.n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mx.inputs[0].default_value = .30; m.l(hs.outputs[0], mx.inputs[6]); m.l(ra.outputs[0], mx.inputs[7]); m.l(mx.outputs[2], m.b.inputs['Base Color'])
    m.bosse((maille, .5, .0007), (pore, .55, .0016)); rr = m.n('ShaderNodeMapRange'); rr.inputs[3].default_value = .36; rr.inputs[4].default_value = .60; m.l(pore, rr.inputs[0]); m.l(rr.outputs[0], m.b.inputs['Roughness']); m.muscles(); o.data.materials.append(m.m)
    proxy = lambda n, sub=0, k=slice(None): obj(n, pose(d[n + '_P'], d[n + '_W']), d[n + '_Q'][k], d[n + '_U'], d[n + '_QU'][k], sub)
    m = Mat('oeil', Roughness=.05, Coat_Weight=1., Coat_Roughness=.02, Subsurface_Weight=.2, Subsurface_Scale=.003); t = m.img(TX / 'eyes_brown.png'); m.l(t.outputs[0], m.b.inputs['Base Color']); m.l(t.outputs[1], m.b.inputs['Alpha']); proxy('oeil', 1).data.materials.append(m.m)
    m = Mat('cils', Roughness=.6, Base_Color=(.01, .008, .006, 1)); m.l(m.img(TX / 'eyelashes_eyelashes01.png').outputs[1], m.b.inputs['Alpha']); proxy('cils').data.materials.append(m.m)
    # short
    S = d['S']; k = d['dans']; o = obj('short', pose(S, W, .8), Q[k], d['U'], d['QU'][k], 2, {'ry': S[:, 1], 'rz': S[:, 2], 'rx': S[:, 0], **mus}); s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = .0022; s.offset = 1
    m = Mat('tissu', Base_Color=(.020, .022, .030, 1), Roughness=.82, Sheen_Weight=.35, Sheen_Roughness=.45); y = m.att('ry'); m.l(m.math('MULTIPLY', m.math('GREATER_THAN', y, ourlet), m.math('LESS_THAN', y, taille)), m.b.inputs['Alpha'])
    co = m.n('ShaderNodeCombineXYZ'); [m.l(m.att(a), co.inputs[i]) for i, a in enumerate(('rx', 'rz', 'ry'))]; mp = m.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, .35); m.l(co.outputs[0], mp.inputs[0])
    m.bosse((m.bruit('Voronoi', co.outputs[0], Scale=420.), .35, .0006), (m.bruit('Noise', mp.outputs[0], Scale=14., Detail=2., Distortion=1.2), .75, .016)); m.muscles(.8); o.data.materials.append(m.m)
    # chaussures, sans leur chaussette d'origine, puis chaussettes côtelées tirées de la peau
    c = d['chauss_U'][d['chauss_QU']].mean(1); m = Mat('chaussure', Roughness=.62); m.l(m.img(CHAUSS).outputs[0], m.b.inputs['Base Color']); m.bosse((m.bruit('Voronoi', m.n('ShaderNodeTexCoord').outputs['UV'], Scale=260.), .25, .0008)); proxy('chauss', 2, ~((c[:, 0] > .755) & (c[:, 1] < .155))).data.materials.append(m.m)
    c = B[Q]; h = ank[1] + .068; k = (abs(c[:, :, 2]).mean(1) < .4) & (c[:, :, 1].max(1) < h + .03) & (c[:, :, 1].min(1) > ank[1] - .02) & (c[:, :, 0].max(1) < ank[0] + .062)
    o = obj('chaussette', pose(B + N0 * .0035, W), Q[k], None, None, 2, {'ry': B[:, 1], 'an': np.arctan2(B[:, 2] - np.sign(B[:, 2]) * abs(ank[2]), B[:, 0] - ank[0])}); s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = .0018; s.offset = 1
    m = Mat('chaussette', Base_Color=(.72, .72, .73, 1), Roughness=.9, Sheen_Weight=.4); m.l(m.math('LESS_THAN', m.att('ry'), float(h)), m.b.inputs['Alpha']); m.bosse((m.math('SINE', m.math('MULTIPLY', m.att('an'), 46.), 0.), .6, .0012)); o.data.materials.append(m.m)
    for nom, X, w, r, pts, coul in TOUFFES:
        c = bpy.data.hair_curves.new(nom); c.add_curves([pts] * (len(X) // pts)); c.attributes['position'].data.foreach_set('vector', bl(pose(X, w)).astype('f4').ravel()); (c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT')).data.foreach_set('value', r.astype('f4')); lien(bpy.data.objects.new(nom, c))
        m = bpy.data.materials.new(nom); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); h = t.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'MELANIN'
        for a, v in {'Melanin': coul[0], 'Melanin Redness': coul[1], 'Roughness': .35, 'Radial Roughness': .45, 'Random Color': .25, 'Random Roughness': .15}.items(): h.inputs[a].default_value = v
        t.links.new(h.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); c.materials.append(m)

# ---------- cadrage de l'application : la plus petite distance qui garde tous les points ----------
FOV = math.radians(24) / 2; dr = np.array(L['dir']); cR = np.cross(-dr, [0, 1, 0]); cR /= np.linalg.norm(cR); cU = np.cross(cR, -dr); C0 = np.array(L['c']); pts = np.array(L['pts']) - C0; X, Y_, Z = pts @ cR, pts @ cU, pts @ dr
ASP = float(np.clip((np.ptp(X) + .12) / (np.ptp(Y_) + .12), .56, 1.7)); LW, LH = (COTE, round(COTE / ASP / 2) * 2) if ASP > 1 else (round(COTE * ASP / 2) * 2, COTE)
cx = cy = 0
for _ in range(4):
    x, y = X - cx, Y_ - cy; ta = math.tan(FOV) * .9; dist = max((abs(x) / ta / ASP + Z).max(), (abs(y) / ta + Z).max()); u, v = x / (dist - Z), y / (dist - Z); cx += (u.max() + u.min()) / 2 * dist; cy += (v.max() + v.min()) / 2 * dist
CIB = C0 + cR * cx + cU * cy; OEIL = CIB + dr * dist

def rendre(i):
    f = L['f'][i]; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; pose = Pose(f); V = lambda p: Vector(bl(np.array([p]))[0])
    habille(pose); materiel(f['o'])
    bas = -.0235 if any(q['c'] == [.35, .36, .38] for q in f['o']) else 0.; sol = bpy.data.meshes.new('sol'); sol.from_pydata([(-6, -6, bas), (6, -6, bas), (6, 6, bas), (-6, 6, bas)], [], [[0, 1, 2, 3]]); sol.materials.append(Mat('sol', Base_Color=(.4, .4, .4, 1), Roughness=.9).m); lien(bpy.data.objects.new('sol', sol)).is_shadow_catcher = True
    cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'VERTICAL'; cam.angle = 2 * FOV; o = lien(bpy.data.objects.new('c', cam)); o.location = V(OEIL); o.rotation_euler = (V(CIB) - V(OEIL)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
    vue = V([dr[0], 0, dr[2]]).normalized(); cote = Vector((-vue.y, vue.x, 0)); z = Vector((0, 0, 1)); cible = V(C0); ech = max(1., float(np.ptp(pts, 0).max()) / 1.75)
    for sens, tx, ty, w, coul, r in ((vue * .55 + cote * .95 + z * .95, .55, .55, 100, (1, .94, .87), 2.6), (vue * .8 - cote * 1.1 + z * .15, 1.6, 1.6, 11, (.86, .92, 1), 2.6), (-vue - cote * .95 + z * .75, .6, 1.7, 52, (.90, .95, 1), 2.4), (-vue + cote + z * .55, .35, 1.7, 55, (1, .96, .9), 2.4), (z + vue * .05, 1.6, 1.6, 22, (1, 1, 1), 2.4)):
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size = tx * ech; l.size_y = ty * ech; l.energy = w * ech ** 2; l.color = coul; o = lien(bpy.data.objects.new('l', l)); o.location = cible + sens.normalized() * r * ech; o.rotation_euler = (cible - o.location).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .6, .68, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .10
    S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 4
    R = S.render; R.film_transparent = True; R.resolution_x, R.resolution_y = LW, LH; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = -.15
    for k in range(len(MUS)): a = S.view_layers[0].aovs.add(); a.name = f'mus{k}'; a.type = 'VALUE'
    b = str(OUT / f'{NOM}-{i:03d}'); I = R.image_settings
    if MUS: I.media_type = 'MULTI_LAYER_IMAGE'; I.file_format = 'OPEN_EXR_MULTILAYER'; I.color_depth = '16'; R.filepath = b + '.exr'
    else: I.file_format = 'PNG'; I.color_mode = 'RGBA'; R.filepath = b + '.png'
    t = time.time(); bpy.ops.render.render(write_still=True)
    if MUS:
        I.media_type = 'IMAGE'; I.file_format = 'PNG'; I.color_mode = 'RGBA'; I.color_depth = '8'; bpy.data.images['Render Result'].save_render(b + '.png', scene=S)
        with OpenEXR.File(b + '.exr', separate_channels=True) as e: m = [next(next(iter(q.channels.values())).pixels for q in e.parts if q.name().endswith(f'.mus{k}')) for k in range(len(MUS))]
        np.savez_compressed(b + '.npz', m=np.stack([cv2.resize(np.clip(q.astype('f4'), 0, 1), (LW // 4, LH // 4), interpolation=cv2.INTER_AREA) * 255 for q in m]).astype('u1')); os.remove(b + '.exr')
    # l'ombre au sol s'efface vers les bords de l'image, le tapis tout au bord
    im = np.asarray(Image.open(b + '.png')).copy(); y, x = np.mgrid[0:LH, 0:LW]; e = ss(0, .32, np.minimum(np.minimum(x, LW - 1 - x) / LW, np.minimum(y, LH - 1 - y) / LH * 2)); al = im[:, :, 3] / 255; bord = np.minimum(np.minimum(x, LW - 1 - x), np.minimum(y, LH - 1 - y)) / COTE; im[:, :, 3] = im[:, :, 3] * np.maximum(e, ss(.75, .95, al)) * ss(0, .035, bord); im[im[:, :, 3] == 0] = 0; Image.fromarray(im).save(b + '.png')
    print('RENDU', NOM, i, f'{LW}x{LH}', round(time.time() - t, 1), 's', flush=True)
try:
    for i in IMG: rendre(i)
finally:
    PEAU.unlink(missing_ok=True); CHAUSS.unlink(missing_ok=True)
