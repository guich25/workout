"""Construit www/corps-data.js : le corps 3D des démonstrations.

Source : maillage, morphologies et poids de MakeHuman / MPFB2, sous licence CC0 1.0,
tels que livrés dans le paquet PyPI « anny » (dossier anny/data/mpfb2).

  pip download anny==0.6.2 --no-deps && unzip anny-*.whl -d anny
  pip install numpy trimesh embreex
  python3 scripts/corps.py anny/anny/data/mpfb2
"""
import base64, gzip, json, pathlib, sys
import numpy as np

src = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).resolve().parent.parent / 'www' / 'corps-data.js'

# --- maillage de base (décimètres ; x à gauche, y en haut, z devant)
V, groups, g = [], {}, None
for l in (src / '3dobjs/base.obj').read_text().splitlines():
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g = groups.setdefault(l[2:].strip(), [])
    elif l.startswith('f '): g.append([int(p.split('/')[0]) - 1 for p in l.split()[1:]])
V = np.array(V)

# --- morphologie : homme jeune, musclé, poids moyen
M = src / 'targets/macrodetails'
u = 'male-young-%smuscle-averageweight'
mix = [('caucasian-male-young', .34), ('african-male-young', .33), ('asian-male-young', .33),
       ('universal-' + u % 'average', .4), ('universal-' + u % 'max', .6),
       ('proportions/' + u % 'average' + '-idealproportions', .25), ('proportions/' + u % 'max' + '-idealproportions', .4)]
for name, k in mix:
    for l in gzip.open(M / (name + '.target.gz'), 'rt'):
        p = l.split()
        if len(p) == 4 and p[0] != '#': V[int(p[0])] += k * np.array([float(x) for x in p[1:]])

# --- squelette
rig = json.loads((src / 'rigs/standard/rig.game_engine.json').read_text())
rig = rig.get('bones', rig)
def joint(d):
    if d['strategy'] == 'CUBE': return V[sorted({i for f in groups[d['cube_name']] for i in f})].mean(0)
    if d['strategy'] == 'MEAN': return V[d['vertex_indices']].mean(0)
    return V[d['vertex_index']]
order = []
def visit(n):
    order.append(n)
    for c in rig:
        if rig[c]['parent'] == n: visit(c)
visit('pelvis')
heads = np.array([joint(rig[n]['head']) for n in order]); tails = np.array([joint(rig[n]['tail']) for n in order])

# --- poids : quatre os au plus par sommet
W = np.zeros((len(V), len(order)))
for n, l in json.loads((src / 'rigs/standard/weights.game_engine.json').read_text())['weights'].items():
    if n in order:
        for i, w in l: W[i, order.index(n)] = w

# --- faces : corps visible, plus le collant de MakeHuman coupé en short
body, tights = groups['body'], groups['helper-tights']
hip, knee = joint(rig['thigh_l']['head']), joint(rig['thigh_l']['tail'])
waist, hem = hip[1] + .75, hip[1] + (knee[1] - hip[1]) * .56
c = lambda f: V[f].mean(0)
short = [f for f in tights if hem - .3 < c(f)[1] < waist + .3 and abs(c(f)[0]) < 2.6]
# le corps garde sa peau sous le short (peinte en sombre par le shader) et s'arrête à la cheville : la chaussure prend la suite
ank = joint(rig['foot_l']['head'])
skin = [f for f in body if not (V[f][:, 1] < ank[1] - .12).all()]
eyes = groups['helper-l-eye'] + groups['helper-r-eye']
parts = [skin, short, eyes]

def normals(faces):
    N = np.zeros_like(V)
    for f in faces:
        q = V[f]; n = np.cross(q[2] - q[0], q[-1] - q[1])
        for i in f: N[i] += n
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
used, tris, nor, counts = {}, [], [], []
for faces, allf in zip(parts, [body, tights, eyes]):
    N = normals(allf); start = len(tris)
    for f in faces:
        ids = []
        for i in f:
            if i not in used: used[i] = len(used); nor.append(N[i])
            ids.append(used[i])
        for k in range(1, len(ids) - 1): tris += [ids[0], ids[k], ids[k + 1]]
    counts.append(len(tris) - start)
idx = np.array(list(used))

# --- chaussures : tronçons en super-ellipse ajustés au pied, de l'arrière vers l'avant
feet = sorted({i for f in body for i in f if V[i][1] < ank[1] + .1 and V[i][0] > 0})
F, sole = V[feet], V[feet][:, 1].min()
z0, z1 = F[:, 2].min() - .09, F[:, 2].max() + .13
stat = np.linspace(0, 1, 26); box = []
for t in stat:
    z = z0 + (z1 - z0) * t; q = F[abs(F[:, 2] - np.clip(z, z0 + .3, z1 - .42)) < .22]
    box.append([q[:, 0].min() - .05, q[:, 0].max() + .05, min(q[:, 1].max(), ank[1] + .25) + .07])
box = np.array(box); pad = np.vstack([box[:1]] * 3 + [box] + [box[-1:]] * 3)
box = sum(pad[k:k + len(box)] for k in range(7)) / 7
sv, st, seg = [], [], 28
for (x0, x1, y1), t in zip(box, stat):
    e = min(1, (1 - (1 - min(1, t / .13)) ** 2) ** .5 + .02, (1 - (1 - min(1, (1 - t) / .24)) ** 2.2) ** .45 + .02)
    top = sole - .03 + (y1 - sole) * (min(1, .35 + .65 * e) if t < .5 else .42 + .58 * e)
    for k in range(seg):
        a = 2 * np.pi * k / seg; cx, sy = np.cos(a), np.sin(a)
        px = np.sign(cx) * abs(cx) ** .8; py = np.sign(sy) * abs(sy) ** (.85 if sy > 0 else .35)
        flare = 1 + .05 * max(0, -sy)
        sv.append([(x0 + x1) / 2 + (x1 - x0) / 2 * e * px * flare, (sole - .03 + top) / 2 + (top - sole + .03) / 2 * py, z0 + (z1 - z0) * t])
sv = np.array(sv)
for r in range(len(stat) - 1):
    for k in range(seg):
        a, b_ = r * seg + k, r * seg + (k + 1) % seg; st += [[a, a + seg, b_ + seg, b_]]
st += [list(range(seg))[::-1], list(range(len(sv) - seg, len(sv)))]
def fit(faces, vs, sign):
    n = np.zeros_like(vs)
    for f in faces:
        m = np.cross(vs[f[1]] - vs[f[0]], vs[f[2]] - vs[f[0]])
        for i in f: n[i] += m
    return sign * n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
sn = fit(st, sv, 1)
if (sn * (sv - sv.mean(0))).sum() < 0: sn = -sn; st = [f[::-1] for f in st]
ball = joint(rig['ball_l']['head'])[2]
shoeV, shoeN, shoeW, shoeT = [], [], [], []
for m in (1, -1):
    base = len(shoeV) * len(sv); u = np.clip((sv[:, 2] - ball + .25) / .5, 0, 1); w_ = np.zeros((len(sv), len(order)))
    for name, k in (('foot', 1 - u), ('ball', u)): w_[:, order.index(name + ('_l' if m > 0 else '_r'))] = k
    shoeV.append(sv * [m, 1, 1]); shoeN.append(sn * [m, 1, 1]); shoeW.append(w_)
    for f in st:
        f = f if m > 0 else f[::-1]
        for k in range(1, len(f) - 1): shoeT += [base + f[0], base + f[k], base + f[k + 1]]
shoeV, shoeN, shoeW = map(np.vstack, (shoeV, shoeN, shoeW))
tris += [len(idx) + i for i in shoeT]; counts.append(len(shoeT)); nor += list(shoeN)

# --- cheveux courts : un léger volume sur le crâne
head = joint(rig['head']['head']); B = V[idx].copy(); NN = np.array(nor[:len(idx)])
k = np.clip((B[:, 1] - head[1] - .75 + .9 * np.clip(head[2] + .1 - B[:, 2], 0, 1.2)) / .5, 0, 1) * (abs(B[:, 0]) < .78)
B += NN * (k * .085)[:, None]
B = np.vstack([B, shoeV]); W = np.vstack([W[idx], shoeW])
swap = lambda a: np.stack([a[:, 2], a[:, 1], -a[:, 0]], 1)     # x devant, y en haut, z à droite
ground = B[:, 1].min()
P = B - [0, ground, 0]
P = swap(P) / 10; H = swap(heads - [0, ground, 0]) / 10; T = swap(tails - [0, ground, 0]) / 10
w = W; top = np.argsort(-w, 1)[:, :4]; tw = np.take_along_axis(w, top, 1)
assert (tw.sum(1) > .5).all(), 'sommet sans os'
tw = np.round(tw / tw.sum(1, keepdims=True) * 255).astype(int); tw[:, 0] += 255 - tw.sum(1)
# --- creux du corps : part du ciel visible à moins de 12 cm, dans la pose de repos
import trimesh
keep = np.array(tris[:counts[0]] + tris[counts[0] + counts[1]:]).reshape(-1, 3)   # sans le short, posé à même la peau
mesh = trimesh.Trimesh(P, keep, process=False)
PN = np.array(nor) @ np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]]); rng = np.random.default_rng(1); hit = np.zeros(len(P)); RAYS = 96
for _ in range(RAYS):
    d = rng.normal(size=(len(P), 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); d = d + PN * 1.02; d /= np.linalg.norm(d, axis=1, keepdims=True)
    o = P + PN * .0025; loc, ray, _t = mesh.ray.intersects_location(o, d, multiple_hits=False)
    hit[ray] += np.clip(1 - np.linalg.norm(loc - o[ray], axis=1) / .12, 0, 1)
ao = 1 - hit / RAYS
S = 16000
assert len(P) < 65536 and abs(P * S / 2).max() < 32767
b = b''.join([np.array(P * S / 2).round().astype('<i2').tobytes(), (np.array(nor) @ np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]]) * 127).round().astype('i1').tobytes(),
              top.astype('u1').tobytes(), (ao * 255).round().astype('u1').tobytes(), tw.astype('u1').tobytes(), np.array(tris).astype('<u2').tobytes()])
meta = {'n': len(P), 'tri': counts, 'oeil': swap(joint({'strategy': 'CUBE', 'cube_name': 'joint-r-eye'})[None] - [0, ground, 0])[0].__truediv__(10).round(4).tolist(), 'short': [round((hem - ground) / 10, 4), round((waist - ground) / 10, 4)], 'k': 2 / S, 'os': [[n, order.index(rig[n]['parent']) if rig[n]['parent'] in order else -1, *H[i].round(4).tolist(), *T[i].round(4).tolist()] for i, n in enumerate(order)]}
out.write_text('// Corps 3D issu de MakeHuman (CC0 1.0). Fichier généré par scripts/corps.py, ne pas modifier à la main.\nconst CORPS=' + json.dumps(meta, separators=(',', ':'), ensure_ascii=False)[:-1] + ',"b":"' + base64.b64encode(b).decode() + '"};\n')
print(meta['n'], 'sommets', sum(counts) // 3, 'triangles', out.stat().st_size, 'octets ; taille', P[:, 1].max())
for i, n in enumerate(order):
    if '_0' not in n or n[:5] == 'spine': print(n, H[i].round(3), T[i].round(3))
