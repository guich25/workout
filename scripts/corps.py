"""Construit www/corps-data.js : le corps 3D des démonstrations.

Sources, toutes sous licence CC0 1.0 :
  - maillage, morphologies et poids de MakeHuman / MPFB2, livrés dans le paquet PyPI « anny » (dossier anny/data/mpfb2) ;
  - corps « male muscle », peau, yeux, sourcils, cheveux et chaussures de MakeHuman, livrés dans le paquet npm « ara3d-data » (dossier assets).

  pip download anny==0.6.2 --no-deps && unzip anny-*.whl -d anny
  npm pack ara3d-data@1.4.0 && tar xzf ara3d-data-*.tgz
  pip install numpy scipy pillow opencv-python-headless trimesh embreex
  python3 scripts/corps.py anny/anny/data/mpfb2 package/assets
"""
import base64, gzip, io, json, os, pathlib, struct, sys
import cv2, numpy as np, trimesh
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix

SRC, ARA = map(pathlib.Path, sys.argv[1:3])
OUT = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else pathlib.Path(__file__).resolve().parent.parent / 'www' / 'corps-data.js'
TEX = 1024
rng = np.random.default_rng(4)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# --- lecture (décimètres ; x à gauche, y en haut, z devant)
V, G, g = [], {}, None
for l in (SRC / '3dobjs/base.obj').read_text().splitlines():
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g = G.setdefault(l[2:].strip(), [])
    elif l.startswith('f '): g.append([int(p.split('/')[0]) - 1 for p in l.split()[1:]])
V = np.array(V)
def pack(f):
    b = gzip.decompress((ARA / f).read_bytes()); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); o = 8 + n; o += -o % 4
    t = {'Uint32Array': '<u4', 'Float32Array': '<f4', 'Uint16Array': '<u2', 'Uint8Array': 'u1', 'Int32Array': '<i4'}
    A = {a['name']: np.frombuffer(b, np.dtype(t[a['type']]), a['length'], o + a['offset']) for a in h['arrays']}
    r = A['refs'].reshape(-1, 3).astype(int); w = A['weights'].reshape(-1, 3); m = h['meta']
    s = np.array([abs(V[a][i] - V[b_][i]) / d for i, (a, b_, d) in enumerate(m['scale'])])
    return {'P': (V[r] * w[:, :, None]).sum(1) + A['offsets'].reshape(-1, 3) * s, 'Q': A['faceVerts'].reshape(-1, 4).astype(int), 'U': A['uvs'].reshape(-1, 2).astype(float), 'QU': A['faceUVs'].reshape(-1, 4).astype(int), 'W': (W0[r] * w[:, :, None]).sum(1).clip(0)}

# --- morphologie : homme très musclé et sec, mâchoire carrée
both = lambda l: [(n.replace('*', c), k) for n, k in l for c in 'lr']
u = 'macrodetails/universal-male-young-maxmuscle-'
MIX = [('macrodetails/caucasian-male-young', 1), (u + 'averageweight', .62), (u + 'minweight', .45), ('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions', .45),
       ('torso/torso-muscle-pectoral-incr', .6), ('torso/torso-muscle-dorsi-incr', .8), ('torso/torso-vshape-incr', .2), ('stomach/stomach-tone-incr', 1), ('buttocks/buttocks-volume-decr', .3),
       ('neck/neck-scale-horiz-incr', .55), ('neck/neck-back-scale-depth-incr', .45), ('neck/neck-scale-depth-incr', .3),
       ('head/head-square', .35), ('chin/chin-width-incr', .45), ('chin/chin-bones-incr', .4), ('chin/chin-prominent-incr', .25), ('head/head-age-incr', .3), ('head/head-scale-horiz-incr', .12), ('head/head-scale-vert-incr', .12), ('head/head-scale-depth-incr', .1), ('head/head-fat-decr', .3)]
MIX += both([('arms/*-upperarm-muscle-incr', .95), ('arms/*-upperarm-shoulder-muscle-incr', .45), ('arms/*-lowerarm-muscle-incr', .8), ('legs/*-upperleg-muscle-incr', .55), ('legs/*-lowerleg-muscle-incr', .35),
             ('arms/*-upperarm-fat-decr', .3), ('legs/*-upperleg-fat-decr', .4), ('cheek/*-cheek-bones-incr', .3), ('cheek/*-cheek-inner-decr', .35)])
for name, k in MIX:
    for l in gzip.open(SRC / 'targets' / (name + '.target.gz'), 'rt'):
        p = l.split()
        if len(p) == 4 and p[0] != '#': V[int(p[0])] += k * np.array([float(x) for x in p[1:]])

# --- squelette et poids
rig = json.loads((SRC / 'rigs/standard/rig.game_engine.json').read_text()); rig = rig.get('bones', rig)
def joint(d):
    if d['strategy'] == 'CUBE': return V[sorted({i for f in G[d['cube_name']] for i in f})].mean(0)
    if d['strategy'] == 'MEAN': return V[d['vertex_indices']].mean(0)
    return V[d['vertex_index']]
order = []
def visit(n):
    order.append(n)
    for c in rig:
        if rig[c]['parent'] == n: visit(c)
visit('pelvis')
heads = np.array([joint(rig[n]['head']) for n in order]); tails = np.array([joint(rig[n]['tail']) for n in order])
W0 = np.zeros((len(V), len(order)))
for n, l in json.loads((SRC / 'rigs/standard/weights.game_engine.json').read_text())['weights'].items():
    if n in order:
        for i, w in l: W0[i, order.index(n)] = w
J = lambda n, e='head': joint(rig[n][e])

# --- corps : relief musculaire accentué, dans la forme et plus encore dans les normales
def lisse(P, Q, n, k=.5):
    e = np.vstack([Q[:, [0, 1]], Q[:, [1, 2]], Q[:, [2, 3]], Q[:, [3, 0]]]); e = np.vstack([e, e[:, ::-1]])
    M = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(P), len(P))).tocsr(); M.data[:] = 1; d = np.asarray(M.sum(1)).ravel()[:, None]
    for _ in range(n): P = (1 - k) * P + k * (M @ P) / d
    return P
def normales(P, Q):
    N = np.zeros_like(P); n = np.cross(P[Q[:, 2]] - P[Q[:, 0]], P[Q[:, 3]] - P[Q[:, 1]])
    for j in range(4): np.add.at(N, Q[:, j], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
corps = pack('proxies/body_male_muscle_13290.pack'); Q, QU, UV = corps['Q'], corps['QU'], corps['U']; B = corps['P']
haut, bas = B[:, 1].max(), B[:, 1].min(); ank = J('foot_l')
zone = (ss(haut - 2.55, haut - 3.1, B[:, 1]) * ss(6.0, 5.2, abs(B[:, 0])) * ss(bas + 1.0, bas + 1.9, B[:, 1]))[:, None]
detail = (lisse(B, Q, 2) - lisse(B, Q, 16)) * zone
# épaule : le sillon entre deltoïde et bras est adouci
sh_, el_ = J('upperarm_l'), J('lowerarm_l'); t_ = ((np.abs(B) * [1, 0, 0] + B * [0, 1, 1] - sh_) @ (el_ - sh_)) / ((el_ - sh_) @ (el_ - sh_)); bras = ss(.12, .3, t_) * ss(.78, .55, t_) * (abs(B[:, 0]) > sh_[0] - .1)
ventre = ss(J('thigh_l')[1] + .6, J('thigh_l')[1] + 1.2, B[:, 1]) * ss(haut - 3.4, haut - 3.9, B[:, 1]) * ss(1.25, .85, abs(B[:, 0]))
fin = detail * (1.35 * (1 - .3 * bras) * (1 + .75 * ventre))[:, None]; detail *= (1 - .7 * bras)[:, None]
# bas du dos et flancs : le pli horizontal du modèle d'origine est effacé
ys = (B[:, 1] - bas) * .0985; pli = ss(1.0, 1.05, ys) * ss(1.20, 1.14, ys) * ss(.75, .25, B[:, 2]) * (abs(B[:, 0]) < 2.4)
detail *= (1 - .75 * pli)[:, None]; fin *= (1 - .75 * pli)[:, None]; bras = np.maximum(bras, pli)
T_ = B
for _ in range(22): T_ = lisse(lisse(T_, Q, 1, .6), Q, 1, -.63)      # lissage qui garde le volume
B = B + (T_ - B) * bras[:, None]
P = B + detail * .62; PN = B + fin
N = normales(P, Q)

# --- short : la peau du bassin, lissée et écartée du corps, tombant droit sur la cuisse
hip, knee = J('thigh_l'), J('calf_l'); taille, ourlet = hip[1] + .78, hip[1] + (knee[1] - hip[1]) * .60
fy = P[Q][:, :, 1].mean(1); fx = abs(P[Q][:, :, 0].mean(1)); jambe = fx < 3.0
ymx, ymn = P[Q][:, :, 1].max(1), P[Q][:, :, 1].min(1); dans = jambe & (ymn < taille + .25) & (ymx > ourlet - .25)   # le bord net est découpé au rendu
S = lisse(P, Q, 26); SN = normales(S, Q); k = ss(hip[1] + .1, ourlet, S[:, 1])
S = S + SN * (.15 + .19 * k)[:, None]
# le tissu reste au-dessus de la peau
corr = ((P - S) * SN).sum(1); S = S + SN * np.maximum(0, corr + .07)[:, None]; S = lisse(S, Q, 3, .4); corr = ((P - S) * SN).sum(1); S = S + SN * np.maximum(0, corr + .06 + .05 * k)[:, None]; SN = normales(S, Q)

# --- peau visible : sans le bassin ni les pieds
peau = ~(jambe & (fy < taille - .13) & (fy > ourlet + .30)) & ~(fy < ank[1] + .18)

# --- textures du corps, dans le dépliage de la peau
def subdiv(P, U, Q, QU):
    """Catmull-Clark : positions lissées, dépliage interpolé."""
    n = len(P); fp = P[Q].mean(1); E = np.stack([Q, np.roll(Q, -1, 1)], 2).reshape(-1, 2); Es = np.sort(E, 1); uq, inv = np.unique(Es, axis=0, return_inverse=True); inv = inv.ravel()
    fi = np.repeat(np.arange(len(Q)), 4); sf = np.zeros((len(uq), 3)); c = np.zeros(len(uq)); np.add.at(sf, inv, fp[fi]); np.add.at(c, inv, 1)
    mid = P[uq].mean(1); ep = np.where((c == 2)[:, None], (P[uq].sum(1) + sf) / 4, mid)
    val = np.zeros(n); F = np.zeros((n, 3)); R = np.zeros((n, 3)); ve = np.zeros(n); np.add.at(F, Q.ravel(), fp[fi]); np.add.at(val, Q.ravel(), 1)
    for j in (0, 1): np.add.at(R, uq[:, j], mid); np.add.at(ve, uq[:, j], 1)
    m = np.maximum(val, 1)[:, None]; vp = (F / m + 2 * R / np.maximum(ve, 1)[:, None] + (m - 3) * P) / m; vp = np.where((val == ve)[:, None], vp, P)
    X = np.vstack([vp, ep, fp]); ei = inv.reshape(-1, 4) + n; ci = np.arange(len(Q)) + n + len(uq)
    q = np.stack([np.stack([Q[:, j], ei[:, j], ci, ei[:, j - 1]], 1) for j in range(4)], 1).reshape(-1, 4)
    Uf = U[QU]; um = (Uf + np.roll(Uf, -1, 1)) / 2; uc = Uf.mean(1)
    u = np.stack([np.stack([Uf[:, j], um[:, j], uc, um[:, j - 1]], 1) for j in range(4)], 1).reshape(-1, 2)
    return X, u, q, np.arange(len(u)).reshape(-1, 4)
X, uu, q, qu = subdiv(PN, UV, Q, QU); X, uu, q, qu = subdiv(X, uu, q, qu); XN = normales(X, q)
R0, uu0, q0, _ = subdiv(P, UV, Q, QU); R0, *_ = subdiv(R0, uu0, q0, _)
T = np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); TU = np.vstack([qu[:, [0, 1, 2]], qu[:, [0, 2, 3]]])
plan = trimesh.Trimesh(np.c_[uu * TEX, np.zeros(len(uu))], TU, process=False)
yy, xx = np.mgrid[0:TEX, 0:TEX]; O = np.c_[xx.ravel() + .5, TEX - yy.ravel() - .5, np.full(TEX * TEX, 5.)]
loc, ray, tr = plan.ray.intersects_location(O, np.tile([0, 0, -1.], (len(O), 1)), multiple_hits=False)
bar = trimesh.triangles.points_to_barycentric(plan.triangles[tr], loc)
def cuire(A):
    o = np.zeros((TEX * TEX, A.shape[1])); o[ray] = (A[T[tr]] * bar[:, :, None]).sum(1); return o.reshape(TEX, TEX, -1)
plein = np.zeros(TEX * TEX, bool); plein[ray] = True; plein = plein.reshape(TEX, TEX)
unite = lambda a: a / np.maximum(np.linalg.norm(a, axis=2, keepdims=True), 1e-9)
pos = cuire(R0); nor = unite(cuire(XN)); geo = unite(cuire(normales(lisse(R0, q, 6), q)))
# le relief ne s'écarte jamais de plus de 33 degrés de la forme : au-delà, les creux deviennent des taches noires
cs = (nor * geo).sum(2, keepdims=True); tg = nor - geo * cs; sn = np.maximum(np.linalg.norm(tg, axis=2, keepdims=True), 1e-9); an = np.minimum(np.arctan2(sn, cs), np.radians(33)); nor = geo * np.cos(an) + tg / sn * np.sin(an)
# creux et bosses : distance signée au corps lissé, pour ombrer les sillons
lar = lisse(X, q, 40); cav = cuire((((X - lar) * XN).sum(1) / .06)[:, None])[:, :, 0]

img = np.asarray(Image.open(ARA / 'textures/skin_middleage_caucasian_male.jpg').convert('RGB').resize((TEX, TEX), Image.LANCZOS)) / 255.
x, y, z = pos[:, :, 0], pos[:, :, 1], pos[:, :, 2]; ax = abs(x)
# teinte ramenée à un hâle régulier : la photo a des jambes rouges et un ventre pâle
flou = lambda a, s: gaussian_filter(a * plein, s) / np.maximum(gaussian_filter(plein * 1., s), 1e-3)
corpsM = ss(haut - 2.7, haut - 3.2, y)
for c, but in enumerate((.74, .53, .405)):
    basse = flou(img[:, :, c], 22); img[:, :, c] = img[:, :, c] * (1 - corpsM * .8) + (img[:, :, c] - basse + but) * corpsM * .8
teteC = np.array([.74, .53, .405]) / np.maximum(img[(y > haut - 2.2) & (y < haut - 1.4) & (z > .9) & plein].mean(0), .1); img = img * (1 + (teteC - 1) * (1 - corpsM)[:, :, None] * .8)
rouge = np.clip(np.exp(-((y - knee[1]) / .5) ** 2) * (z > 0) + ss(4.7, 5.6, ax) * .6, 0, 1); img = img * (1 - rouge[:, :, None] * np.array([.0, .03, .03]))
img *= (1 + np.clip(cav, -1, 1) * .16 * corpsM)[:, :, None] * np.array([1, 1, 1]); img[:, :, 1:] *= (1 + np.clip(cav, -1, 0) * .06 * corpsM)[:, :, None]
IMGS = img.copy()
# poils : traits courts, orientés, sur la poitrine, le ventre et les avant-bras
def poils(n, masque, dirf, lg, force):
    o = np.zeros((TEX, TEX), np.float32); p = masque * plein; idx = rng.choice(TEX * TEX, n, p=(p / p.sum()).ravel())
    for i in idx:
        r, c = divmod(i, TEX); a = dirf(r, c) + rng.normal(0, .45); L = lg * rng.uniform(.6, 1.4); cv2.line(o, (int(c * 8), int(r * 8)), (int((c + np.cos(a) * L) * 8), int((r + np.sin(a) * L) * 8)), float(rng.uniform(.4, 1)), 1, cv2.LINE_AA, 3)
    return np.clip(o, 0, 1) * force * plein
nip = heads[order.index('spine_03')][1]
tors = (z > .3) * (ax < 1.5)
poit = tors * np.exp(-(ax / .62) ** 2) * np.exp(-((y - nip - 1.55) / .62) ** 2) + tors * np.exp(-(ax / .13) ** 2) * ss(taille - .2, taille + .3, y) * ss(nip + 1.3, nip + .8, y) * .8
avb = ss(3.7, 4.2, ax) * ss(5.6, 5.0, ax) * (y > ourlet + 1) * .8
bas_j = ss(knee[1] - .4, knee[1] - 1., y) * (ax < 3.4)
h = gaussian_filter(poils(1900, poit, lambda r, c: np.pi / 2, 4, .22) + poils(3200, avb, lambda r, c: np.pi / 2 + (.6 if c < TEX * .4 else -.6), 5, .15) * (ax < 5.0) + poils(3000, bas_j, lambda r, c: np.pi / 2, 5, .13), .45)
# barbe courte et tempes : traits serrés, pas de forme reconnaissable
oeil = joint({'strategy': 'CUBE', 'cube_name': 'joint-l-eye'}); bouche = oeil[1] - .665
face = z > oeil[2] - 1.45
joue = ss(.0, 1., (oeil[2] + .1 - z) / 1.2)
ligne = bouche + .10 + .55 * joue                       # la barbe remonte vers l'oreille
basb = bouche - .74 + .42 * joue
barbe = face * (y > haut - 2.75) * ss(ligne + .12, ligne - .12, y) * ss(basb - .16, basb + .16, y) * ss(oeil[2] - 1.25, oeil[2] - 1.0, z)
levres = np.exp(-((ax / .30) ** 4)) * np.exp(-((y - bouche + .02) / .095) ** 4) * (z > oeil[2]); barbe *= 1 - levres
moust = np.exp(-(ax / .34) ** 6) * np.exp(-((y - bouche - .16) / .075) ** 4) * (z > oeil[2]); barbe = np.clip(np.maximum(barbe, moust * .95), 0, 1)
hb = gaussian_filter(poils(16000, barbe + 1e-9, lambda r, c: 0, 2.6, 1.), .55)
noir = np.array([.115, .085, .070])
barbe *= 1 - ss(oeil[2] - .75, oeil[2] - .9, z) * ss(bouche - .12, bouche + .02, y)   # pas sur l'oreille
ombre = np.clip(barbe * .40 + hb * .50 * barbe, 0, .82); img = img * (1 - ombre[:, :, None]) + noir * ombre[:, :, None]
img = img * (1 - h[:, :, None]) + np.array([.20, .13, .10]) * h[:, :, None]
# sourcils : projetés sur la peau depuis leur bande transparente
s = pack('proxies/eyebrows_eyebrow009.pack'); st = np.vstack([s['Q'][:, [0, 1, 2]], s['Q'][:, [0, 2, 3]]]); su = np.vstack([s['QU'][:, [0, 1, 2]], s['QU'][:, [0, 2, 3]]])
sm = trimesh.Trimesh(s['P'], st, process=False); pix = np.argwhere(plein & (z > oeil[2] - .5) & (abs(y - oeil[1] - .2) < .5)); a, b_ = pix.T
l_, r_, t_ = sm.ray.intersects_location(pos[a, b_] - nor[a, b_] * .15, nor[a, b_], multiple_hits=False); bb = trimesh.triangles.points_to_barycentric(sm.triangles[t_], l_); uv_ = (s['U'][su[t_]] * bb[:, :, None]).sum(1)
br = np.asarray(Image.open(ARA / 'textures/eyebrows_eyebrow009.png').convert('RGBA')) / 255.; al = br[np.clip(((1 - uv_[:, 1]) * 512).astype(int), 0, 511), np.clip((uv_[:, 0] * 512).astype(int), 0, 511), 3]
m_ = np.zeros((TEX, TEX)); m_[a[r_], b_[r_]] = al; m_ = gaussian_filter(m_, .5); img = img * (1 - m_[:, :, None] * .9) + noir * m_[:, :, None] * .9
SOURC = m_.copy()
# cuir chevelu sombre sous les cheveux
cheveu = pack('proxies/hair_short01.pack')
crane = ss(oeil[1] + .75, oeil[1] + 1.0, y + np.clip(oeil[2] - .9 - z, 0, 1.6) * .75) * (y > oeil[1] - .5); img = img * (1 - crane[:, :, None] * .88) + noir * crane[:, :, None] * .88

def etale(a, n=10):
    """prolonge les couleurs hors du dépliage, pour des bords sans couture"""
    a = a.copy(); m = plein.copy()
    for _ in range(n):
        k = cv2.blur(m.astype(np.float32), (3, 3)); v = np.dstack([cv2.blur((a[:, :, c] * m).astype(np.float32), (3, 3)) for c in range(a.shape[2])]) / np.maximum(k, 1e-6)[:, :, None]; new = (k > 1e-6) & ~m; a[new] = v[new]; m |= new
    a[~m] = a[m].mean(0); return a
swap = lambda a: np.stack([a[..., 2], a[..., 1], -a[..., 0]], -1)      # x devant, y en haut, z à droite
def webp(a, q, **k): f = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255).round().astype('u1')).save(f, 'WEBP', quality=q, method=6, **k); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()

# --- chaussures : la basket blanche, sans ses motifs, semelle et lacets reteints
ch = pack('proxies/shoes_shoes05.pack')
sh = np.asarray(Image.open(ARA / 'textures/outfit_shoes05.jpg').convert('RGB')).copy(); hsv = cv2.cvtColor(sh, cv2.COLOR_RGB2HSV); z_ = np.zeros(sh.shape[:2], 'u1'); K = 1024 / 398
for x0, y0, x1, y1 in ((88, 226, 158, 296), (230, 212, 306, 292)):
    s_ = (slice(int(y0 * K), int(y1 * K)), slice(int(x0 * K), int(x1 * K))); z_[s_] |= (hsv[s_][:, :, 2] < 150).astype('u1')
s_ = (slice(int(198 * K), int(220 * K)), slice(int(174 * K), int(212 * K))); z_[s_] |= (hsv[s_][:, :, 1] > 60).astype('u1')
sh = cv2.inpaint(sh, cv2.dilate(z_, np.ones((7, 7), 'u1')), 5, cv2.INPAINT_TELEA); hsv = cv2.cvtColor(sh, cv2.COLOR_RGB2HSV); vert = (abs(hsv[:, :, 0].astype(int) - 55) < 25) & (hsv[:, :, 1] > 70); hsv[:, :, 0][vert] = 10; hsv[:, :, 1][vert] = 200
sh = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB)

# --- petite planche : cheveux (gauche), chaussures (droite), yeux (coin)
cl = lambda n: Image.open(ARA / 'textures' / n)
hr = np.asarray(cl('hair_short01.png').convert('RGBA').resize((512, 512), Image.LANCZOS)) / 255.; hr = hr.copy(); hr[:, :, :3] = np.clip(hr[:, :, :3] * np.array([1.25, 1.05, .92]) * 1.15 + .012, 0, 1)
pl = np.zeros((512, 1024, 4)); pl[:, :512] = hr; pl[:, 512:, :3] = np.asarray(Image.fromarray(sh).resize((512, 512), Image.LANCZOS)) / 255.; pl[:, 512:, 3] = 1
ey = np.asarray(cl('eyes_brown.png').convert('RGB').resize((128, 128), Image.LANCZOS)) / 255.; ey = ey.copy(); m_ = ey[:, :, 0] > ey[:, :, 1] * 1.6; ey[m_] = ey[m_] * np.array([.75, 1.5, 1.9]); pl[:128, 896:, :3] = ey

# --- assemblage : un sommet par couple position / dépliage
parts, L = [], []
def ajoute(P, N, W, Q, QU, U, garde=None):
    if garde is not None: Q, QU = Q[garde], QU[garde]
    k = Q.ravel().astype(np.int64) * (len(U) + 1) + QU.ravel(); uq, inv = np.unique(k, return_inverse=True); i, j = uq // (len(U) + 1), uq % (len(U) + 1); f = inv.reshape(-1, 4); base = sum(len(p[0]) for p in L)
    t = np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]) + base; L.append((P[i], N[i], W[i], U[j])); parts.append(t)
ajoute(P, N, corps['W'], Q, QU, UV, peau)
ajoute(S, SN, corps['W'], Q, QU, UV, dans)
o_ = pack('proxies/eyes_low-poly.pack'); ajoute(o_['P'], normales(o_['P'], o_['Q']), o_['W'], o_['Q'], o_['QU'], o_['U'] * [.125, .25] + [.875, .75])
# socquette : coupée juste au-dessus de la cheville
cy = ch['P'][ch['Q']][:, :, 1].mean(1); ajoute(ch['P'], normales(ch['P'], ch['Q']), ch['W'], ch['Q'], ch['QU'], ch['U'] * [.5, 1] + [.5, 0], cy < ank[1] + .55)
ajoute(cheveu['P'], normales(cheveu['P'], cheveu['Q']), cheveu['W'], cheveu['Q'], cheveu['QU'], cheveu['U'] * [.5, 1])
A, An, Aw, Au = (np.vstack([l[i] for l in L]) for i in range(4)); tris = np.vstack(parts)
# échelle et hauteur de cheville : celles sur lesquelles les poses de www/poses.js sont réglées
sol = A[:, 1].min(); ECH, CHV = .0985, .0745; c0 = (ank[1] - sol) * ECH
def vers(a):
    b = swap(a - [0, sol, 0]) * ECH; y = b[:, 1]; b[:, 1] = np.where(y < c0, y * CHV / c0, y - c0 + CHV); return b
A, An, H, Tl = vers(A), swap(An), vers(heads), vers(tails)
top = np.argsort(-Aw, 1)[:, :4]; tw = np.take_along_axis(Aw, top, 1); assert (tw.sum(1) > .3).all(), 'sommet sans os'
tw = np.round(tw / tw.sum(1, keepdims=True) * 255).astype(int); tw[:, 0] += 255 - tw.sum(1)

# --- version détaillée pour les rendus de scripts/rendu : HD=dossier python3 scripts/corps.py …
if os.environ.get('HD'):
    HD = pathlib.Path(os.environ['HD']); D = {}
    for n, f in dict(oeil='eyes_high-poly', cils='eyelashes_eyelashes01', chauss='shoes_shoes06').items():
        for k, v in pack(f'proxies/{f}.pack').items(): D[f'{n}_{k}'] = vers(v) if k == 'P' else v
    f4 = lambda a: a.astype('f4')
    D.update(P=vers(P), PN=vers(PN), B0=vers(corps['P']), Q=Q, QU=QU, U=UV, W=corps['W'], S=vers(S), dans=dans, peau=peau, taille=vers(np.array([[0, taille, 0]]))[0, 1], ourlet=vers(np.array([[0, ourlet, 0]]))[0, 1],
             plein=plein, pos=f4(pos), barbe=f4(barbe), crane=f4(crane), sourcils=f4(SOURC), H=vers(heads), oeilpos=vers(oeil[None])[0], ank=vers(ank[None])[0])
    np.savez(HD / 'corps.npz', **D); (HD / 'os.json').write_text(json.dumps(order)); sys.exit()

# --- creux du corps : part du ciel visible à moins de 12 cm, dans la pose de repos
mesh = trimesh.Trimesh(A, tris, process=False); hit = np.zeros(len(A)); RAYS = 96
for _ in range(RAYS):
    d = rng.normal(size=(len(A), 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); d = d + An * 1.02; d /= np.linalg.norm(d, axis=1, keepdims=True)
    o = A + An * .004; loc, ray, _t = mesh.ray.intersects_location(o, d, multiple_hits=False); hit[ray] += np.clip(1 - np.linalg.norm(loc - o[ray], axis=1) / .12, 0, 1)
ao = 1 - hit / RAYS; ao[-len(L[-1][0]):] = np.clip(ao[-len(L[-1][0]):] * 1.6, .35, 1)
E = 16000; assert len(A) < 65536 and abs(A * E / 2).max() < 32767 and Au.min() > -.001 and Au.max() < 1.001
b = b''.join([np.array(A * E / 2).round().astype('<i2').tobytes(), (An * 127).round().astype('i1').tobytes(), top.astype('u1').tobytes(), (ao * 255).round().astype('u1').tobytes(), tw.astype('u1').tobytes(), (np.clip(Au, 0, 1) * 65535).round().astype('<u2').tobytes(), tris.astype('<u2').tobytes()])
r4 = lambda a: np.round(a, 4).tolist()
meta = {'n': len(A), 'tri': [t.size for t in parts], 'short': r4(vers(np.array([[0, ourlet, 0], [0, taille, 0]]))[:, 1]), 'k': 2 / E,
        'os': [[n, order.index(rig[n]['parent']) if rig[n]['parent'] in order else -1, *r4(H[i]), *r4(Tl[i])] for i, n in enumerate(order)],
        'peau': webp(etale(img), 80), 'relief': webp(etale(swap(nor) * .5 + .5), 88), 'planche': webp(pl, 80, alpha_quality=80)}
OUT.write_text('// Corps 3D issu de MakeHuman (CC0 1.0). Fichier généré par scripts/corps.py, ne pas modifier à la main.\nconst CORPS=' + json.dumps(meta, separators=(',', ':'), ensure_ascii=False)[:-1] + ',"b":"' + base64.b64encode(b).decode() + '"};\n')
print(len(A), 'sommets', len(tris), 'triangles', OUT.stat().st_size // 1024, 'Ko ; taille', A[:, 1].max().round(3), {k: len(meta[k]) // 1024 for k in ('peau', 'relief', 'planche')}, 'corps', len(b) * 4 // 3072)
