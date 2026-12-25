"""Rendu réaliste des démonstrations avec Blender (Cycles), sans carte graphique.

  pip install bpy pillow numpy scipy opencv-python-headless OpenEXR      (Python 3.13)
  HD=hd python3 scripts/corps.py anny/anny/data/mpfb2 package/assets     corps détaillé
  node scripts/rendu/poses.cjs hd/poses.json                             poses, matériel et cadrage de l'application
  python scripts/rendu/rendu.py hd package/assets/textures sortie rdl 0,5,10 [grand côté] [échantillons]

Chaque image donne NOM-000.png (transparent) et NOM-000.npz : la part de chaque muscle visible, au quart de la taille.
"""
import json, math, os, pathlib, re, sys, time
import bpy, cv2, numpy as np, OpenEXR
from mathutils import Vector
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, zoom
from scipy.sparse import coo_matrix, diags
from scipy.spatial import ConvexHull

HD, TX, OUT = map(pathlib.Path, sys.argv[1:4]); NOM = sys.argv[4]; COTE = int(sys.argv[6]) if len(sys.argv) > 6 else 720; SPP = int(sys.argv[7]) if len(sys.argv) > 7 else 24
TX = TX.resolve(); OUT = OUT.resolve(); OUT.mkdir(parents=True, exist_ok=True)
F = json.loads((HD / 'poses.json').read_text()); L = F['liste'][NOM]; d = dict(np.load(HD / 'corps.npz')); assert json.loads((HD / 'os.json').read_text()) == F['os']
IMG = range(len(L['f'])) if len(sys.argv) < 6 or sys.argv[5] == '-' else [int(i) for i in sys.argv[5].split(',')]
DETAIL = float(os.environ.get('DETAIL', 1.))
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

# ---------- forme au repos : volumes du modèle, ramenés à des tours de membre plausibles, plus le seul détail des muscles ----------
Y = d['P'][:, 1]; ourlet, taille = float(d['ourlet']), float(d['taille']); ank = d['ank']; bras = abs(d['P'][:, 2]) > .4
AR = np.vstack([Q[:, [0, 1]], Q[:, [1, 2]], Q[:, [2, 3]], Q[:, [3, 0]]]); OS = F['os']; os_ = lambda n: H0[OS.index(n)]
def adoucir(v, n):
    M = coo_matrix((np.ones(2 * len(AR)), (np.r_[AR[:, 0], AR[:, 1]], np.r_[AR[:, 1], AR[:, 0]])), (len(v),) * 2).tocsr(); M = diags(1 / np.maximum(np.asarray(M.sum(1)).ravel(), 1)) @ M
    for _ in range(n): v = v * .3 + (M @ v) * .7
    return v
def coupe(P, a, u, s, r):                                     # contour convexe d'un membre : son tour et son centre
    t = (P - a) @ u - s; e = AR[(t[AR[:, 0]] * t[AR[:, 1]] < 0) & (P[AR[:, 0], 2] * a[2] > 0) & (np.linalg.norm(P[AR[:, 0]] - a - u * s, axis=1) < r)]; w = (t[e[:, 0]] / (t[e[:, 0]] - t[e[:, 1]]))[:, None]; p = P[e[:, 0]] * (1 - w) + P[e[:, 1]] * w
    x = np.cross(u, [0, 0, 1.] if abs(u[2]) < .8 else [1., 0, 0]); x /= np.linalg.norm(x); q = np.c_[(p - a) @ x, (p - a) @ np.cross(x, u)]; h = q[ConvexHull(q).vertices]; n = np.roll(h, -1, 0); l = np.linalg.norm(n - h, axis=1); c = ((h + n) / 2 * l[:, None]).sum(0) / l.sum()
    return l.sum(), a + u * s + x * c[0] + np.cross(x, u) * c[1]
# tours visés en mètres, du bas vers le haut de chaque segment : un choix, pour un homme sportif de cette taille
TOURS = {('foot', 'calf', .16): ((.04, .245), (.13, .222), (.30, .252), (.45, .312), (.60, .368), (.72, .388), (.82, .372), (.92, .352), (1., .368)), ('calf', 'thigh', .16): ((.08, .378), (.20, .412), (.35, .475), (.50, .525), (.68, .560)),
         ('hand', 'lowerarm', .10): ((.06, .170), (.20, .178), (.40, .215), (.60, .265), (.80, .292)), ('lowerarm', 'upperarm', .10): ((.10, .278), (.30, .315), (.45, .350), (.60, .372))}
ecart = d['PN'] - d['B0']; PLAT = ss(.0, .35, -normales(d['B0'])[:, 0]) * ss(.96, 1.02, Y) * (1 - ss(1.40, 1.47, Y)) * (1 - ss(.15, .20, abs(d['P'][:, 2])))   # dos : le creux du modèle est trop profond, le détail y est peint
B = d['B0'] + (ecart - adoucir(ecart, 120)) * (DETAIL * (1 - .85 * PLAT))[:, None]; dep = np.zeros_like(B)
for c in 'rl':
    for (bas, hau, r), prof in TOURS.items():
        a, b = os_(f'{bas}_{c}'), os_(f'{hau}_{c}'); lg = np.linalg.norm(b - a); u = (b - a) / lg; ts = np.array([t for t, _ in prof]); m = [coupe(B, a, u, t * lg, r) for t in ts]; k = np.array([v / q[0] for (_, v), q in zip(prof, m)]); C = np.array([q[1] for q in m])
        ax = a + np.outer(ts * lg, u); D = (np.array([coupe(d['B0'], a, u, t * lg, r)[1] for t in ts]) - ax) * [.9, 1, .4] if hau in ('calf', 'thigh') else C - ax   # jambe : sections recentrées sous le genou
        i = [j for j, n in enumerate(OS) if n in (f'{bas}_{c}', f'{hau}_{c}')]; w = d['W'][:, OS.index(f'{hau}_{c}')] / np.maximum(d['W'].sum(1), 1e-9); t = (B - a) @ u / lg
        kt = np.interp(t, ts, k); ce = np.stack([np.interp(t, ts, C[:, j]) for j in range(3)], 1); de = np.stack([np.interp(t, ts, (ax + D - C)[:, j]) for j in range(3)], 1); e = B - ce; e -= np.outer(e @ u, u); w = w * ss(-.06, .04, t); w = w * (1 - ss(.72, 1.05, t)) if hau in ('thigh', 'upperarm') else w; dep += (e * (kt - 1)[:, None] + de) * w[:, None]
B = B + dep
N0 = normales(B); lisse = adoucir(B, 5) - B; B = B + N0 * ((lisse * N0).sum(1) * ss(.98, 1.04, d['P'][:, 1]) * (1 - .45 * ss(1.24, 1.30, d['P'][:, 1])) * (1 - ss(1.36, 1.42, d['P'][:, 1])) * ~bras)[:, None]   # buste : arêtes trop vives entre les muscles
N0 = normales(B); sous = ss(ourlet + .004, ourlet + .026, Y) * ss(taille + .004, taille - .02, Y) * (abs(d['P'][:, 2]) < .32)
PEC = np.exp(-((d['P'][:, 1] - 1.275) / .048) ** 2 / 2 - ((abs(d['P'][:, 2]) - .08) / .062) ** 2 / 2) * ss(.1, .7, N0[:, 0]) * ~bras   # pectoraux : plus plats quand le bras monte devant le buste
def corps(f):
    M = [np.array(f['W'][OS.index(n)]).T for n in ('spine_03', 'upperarm_r', 'upperarm_l')]; av = M[0] @ [1, 0, 0]; v = []
    for m, c in zip(M[1:], 'rl'): u = os_('lowerarm_' + c) - os_('upperarm_' + c); v.append(ss(.25, .95, m @ (u / np.linalg.norm(u)) @ av))
    k = .010 + .018 * np.where(d['P'][:, 2] * os_('upperarm_r')[2] > 0, v[0], v[1]); return B - N0 * (sous * .013)[:, None] - np.outer(PEC * k, [1, 0, 0])
DOUBLURE = (abs(d['P'][Q][:, :, 2]).max(1) < .4) & (Y[Q].min(1) > ourlet + .012) & (Y[Q].max(1) < taille - .008) & ((abs(d['P'][Q][:, :, 2]).min(1) > .06) | (Y[Q].max(1) < ourlet + .10))   # corps couvert de tissu sous le short : sans elle, le jour passe par l'ouverture
# seules les flexions extrêmes ou vues par en dessous y gagnent ; ailleurs, la retouche creuserait trop l'entrejambe
TENDU = NOM.split('@')[0].rstrip('~!') in ('pike', 'pikeup', 'child', 'genoux', 'twist', 'bicycle', 'bridge', 'lsit', 'lsitg') or NOM in ('inch@d', 'deadbug@f', 'legraise@f')
def tendre(X, S, pose, n=60, chute=.09):                                 # hanche pliée : le tissu se tend entre les fesses au lieu de suivre le creux du corps
    R = lambda k: pose.M[OS.index(k)]; pli = max(float(np.arccos(np.clip((np.trace(R('pelvis').T @ R('thigh_' + c)) - 1) / 2, -1, 1))) for c in 'rl'); w = ss(.6, 1.3, pli)
    if w < .01 or not TENDU: return X
    w = (w * np.exp(-(S[:, 2] / .075) ** 2) * ss(ourlet + .02, ourlet + .10, S[:, 1]) * (1 - ss(taille - .09, taille - .04, S[:, 1])))[:, None]
    for _ in range(n): X = X + (adoucir(X, 1) - X) * w
    bas = sum(R('thigh_' + c) @ (os_('calf_' + c) - os_('thigh_' + c)) for c in 'rl'); bas = bas / max(np.linalg.norm(bas), .3) - R('pelvis')[:, 1]; bas = bas / max(np.linalg.norm(bas), .3); X = X + bas * (chute * np.exp(-(S[:, 2] / .05) ** 2) * (1 - ss(.86, .93, S[:, 1])))[:, None] * w   # l'entrejambe descend un peu entre les cuisses
    for _ in range(12): X = X + (adoucir(X, 1) - X) * w
    return X
def muscle(m):                                                # même découpage que l'application (corps.js, mask)
    o = np.zeros(len(B))
    for c, r, sens in m['z']:
        z = d['P'][:, 2]; q = np.clip((1.15 - np.sqrt(((d['P'][:, 0] - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2 + ((abs(z) - c[2]) / r[2]) ** 2)) / .4, 0, 1)
        if sens: q *= np.clip(N0[:, 0] * sens * 2.2 + .55, 0, 1)
        if m['s']: q *= np.clip(z * m['s'] / .02 + .5, 0, 1)
        o = np.maximum(o, q)
    return o
MUS = [muscle(m) for m in L['mus']]

# ---------- relief peint sur la peau, en mètres. Jambes : rotule, creux du genou, vastes, crête du tibia, jumeaux, tendons. Buste : abdominaux et dos ----------
def relief():
    p = d['pos'] * DM; X = np.stack([p[:, :, 2], p[:, :, 1] + Y.max() - d['pos'][:, :, 1][d['plein']].max() * DM, abs(p[:, :, 0])], -1); a, k, h = (os_(n + '_r') * [1, 1, np.sign(os_('calf_r')[2])] for n in ('foot', 'calf', 'thigh'))
    v = X - k; haut = v[:, :, 1] > 0; lh, lb = np.linalg.norm(h - k), np.linalg.norm(a - k); s = np.where(haut, v @ ((h - k) / lh), -(v @ ((a - k) / lb)))
    ts = np.array([-.35, -.25, -.12, -.06, 0, .06, .15, .30]); cx = np.interp(s, ts, [-.008, -.012, -.034, -.024, -.004, .008, .018, .030]); cz = np.interp(s, ts, [.008, .013, .014, .010, -.004, -.009, -.015, -.018])
    axe = k + np.where(haut, s / lh, 0)[:, :, None] * (h - k) + np.where(haut, 0, -s / lb)[:, :, None] * (a - k); r = np.interp(s, ts, [.034, .038, .060, .058, .058, .062, .070, .080]); f = np.arctan2(X[:, :, 2] - axe[:, :, 2] - cz, X[:, :, 0] - axe[:, :, 0] - cx); x = f * r; dos = (np.pi - abs(f)) * r; cote = np.sign(f)
    g = lambda u, c, l: np.exp(-((u - c) / l) ** 2 / 2); bande = lambda a, b, l=.02: ss(a - l, a + l, s) * (1 - ss(b - l, b + l, s)); H = np.zeros(s.shape)
    H += .0050 * (1 - ss(.55, 1.25, np.hypot(x / .025, (s - .016) / .029)))                                                                     # rotule
    H -= .0032 * (g(x, .037, .010) + g(x, -.037, .010)) * g(s, .004, .018) + .0030 * g(x, 0, .016) * g(s, .062, .012)                             # creux de chaque côté et au-dessus
    H += .0022 * g(x, 0, .008) * bande(-.052, -.020, .008) + .0032 * g(x, 0, .011) * g(s, -.060, .011)                                            # tendon rotulien et tubérosité du tibia
    H += .0062 * g(x, -.044, .016) * g(s, .064, .024) + .0042 * g(x, .044, .017) * g(s, .105, .034)                                               # vaste interne, vaste externe
    H -= .0024 * (g(x, -.022, .007) + g(x, .024, .007)) * bande(.09, .26) + .0024 * g(x, .078, .009) * bande(.03, .24)                            # sillons de la cuisse
    H += .0016 * g(x, -.004, .006) * bande(-.30, -.07) - .0014 * g(x, -.022, .010) * bande(-.30, -.08)                                            # crête et face interne du tibia
    H += np.where(cote < 0, .0040 * g(s, -.115, .042), .0030 * g(s, -.100, .038)) * g(dos, .034, .020) - .0032 * g(dos, 0, .007) * bande(-.18, -.06)   # jumeaux et leur séparation
    H -= .0028 * g(s, np.where(cote < 0, -.212, -.192), .012) * (1 - ss(.045, .075, dos))                                                         # bas des jumeaux
    H += .0024 * g(dos, 0, .007) * bande(-.36, -.25) - .0022 * g(dos, .020, .008) * bande(-.37, -.27)                                             # tendon d'Achille
    H += .0036 * g(dos, .033, .008) * bande(-.015, .10) - .0030 * g(dos, 0, .015) * g(s, .010, .024)                                              # tendons derrière le genou
    H *= 1 - ss(ourlet + .10, ourlet + .16, X[:, :, 1]); y, l = X[:, :, 1], X[:, :, 2]; e = lambda a, b, d_=.02: ss(a - d_, a + d_, y) * (1 - ss(b - d_, b + d_, y)); av = ss(.03, .07, X[:, :, 0]); bord = np.interp(y, [1., 1.06, 1.12, 1.2], [.044, .058, .060, .054])
    e_ = lambda u: ss(.08, .10, u) * (1 - ss(.145, .16, u))
    A = -.0034 * g(l, 0, .006) * e(1.10, 1.235) - .0032 * g(l, bord, .008) * e(1.02, 1.215); pli = 1 - ss(.75, 1.05, l / bord)                    # ligne blanche et bords des abdominaux
    for y0, q in ((1.214, .0022), (1.168, .0012), (1.116, .0030)): A -= q * g(y, y0 + .05 * l, .0065) * pli
    trap = (y - 1.13) * .48; D_ = -.0034 * g(l, 0, .007) * e(1.0, 1.40) + .0052 * g(l, .032, .016) * e(.98, 1.17, .035) - .0018 * g(l, .068, .011) * e(1.0, 1.15)   # sillon du dos et muscles qui le bordent
    D_ += .0034 * (1 - ss(-.010, .010, l - trap)) * e(1.15, 1.40) + .0042 * g(l, .112, .026) * g(y, 1.295, .034) - .0026 * g(l, .078, .009) * e(1.25, 1.35, .015)                # trapèze, muscles de l'omoplate et son bord
    D_ += .0046 * g(l, .115, .030) * g(y, 1.185, .050) - .0028 * g(y, 1.238 + .35 * (l - .11), .009) * e_(l) - .0022 * g(y, 1.05 + 1.0 * (l - .03), .008) * ss(.03, .045, l) * (1 - ss(.10, .115, l))   # grand dorsal
    R = (H + A * av + D_ * ss(.02, .05, -X[:, :, 0] - .005) * (1 - ss(.150, .175, l)))
    k = distance_transform_edt(~d['plein'], return_distances=False, return_indices=True); return gaussian_filter(R[k[0], k[1]], 1.)               # prolongé hors du dessin, sinon les coutures de la peau se voient
RELIEF = np.zeros((1024, 1024, 4), 'f4'); RELIEF[:, :, :3] = relief()[::-1, :, None] / .01 + .5; RELIEF[:, :, 3] = 1

# ---------- peau : la photo, unifiée, teintée sous les cheveux et la barbe ----------
rng, rb = np.random.default_rng(3), np.random.default_rng(5); plein = d['plein']; pos = d['pos']; ph = np.asarray(Image.open(TX / 'skin_young_caucasian_male.jpg').convert('RGB')) / 255.
p1 = np.asarray(Image.fromarray((ph * 255).astype('u1')).resize((1024, 1024), Image.LANCZOS)) / 255.; flou = lambda a, s: gaussian_filter(a * plein, s) / np.maximum(gaussian_filter(plein * 1., s), 1e-3)
x2 = lambda a: zoom(a, ph.shape[0] / 1024, order=1); haut = pos[:, :, 1][plein].max(); tete = np.clip((pos[:, :, 1] - (haut - 2.95)) / .4, 0, 1)
gain = np.stack([x2(1 + (c / np.maximum(flou(p1[:, :, i], 26), .2) - 1) * .75 * (1 - tete)) for i, c in enumerate((.80, .60, .475))], -1); PE = np.clip(ph * gain, 0, 1)
rouge = np.clip((PE[:, :, :1] / np.maximum(PE[:, :, 1:2], .05) - 1.42) / .3, 0, 1) * x2(tete)[:, :, None]; PE = np.clip(PE * (1 - rouge * np.array([.10, -.10, -.10])), 0, 1)
teinte = lambda P, m, k, c: P * (1 - m[:, :, None] * k) + np.array(c) * m[:, :, None] * k
PE = teinte(PE, x2(np.maximum(d['crane'], 0)), .55, [.16, .12, .10]); bruit = lambda e: (lambda g: g / g.std())(gaussian_filter(rb.normal(size=(1024, 1024)), e)); BARBE = ss(.42, .80, np.clip(d['barbe'], 0, 1) + .07 * bruit(2.2) + .05 * bruit(6)) * plein; PE = teinte(PE, x2(gaussian_filter(BARBE, 1.2)), .34, [.17, .12, .095])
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
p, n, W = semer(26000, BARBE); touffe('barbe', p, n, W, alea([.05, -.9, 0], len(p), .25), rng.uniform(.0028, .0062, len(p)), .000055, (.92, .42))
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

MAIN = d['W'][:, [i for i, n in enumerate(OS) if re.match('hand|index|middle|ring|pinky|thumb', n)]].sum(1) / np.maximum(d['W'].sum(1), 1e-9)
def habille(pose, f):
    W = d['W']; mus = {f'mus{i}': v for i, v in enumerate(MUS)}
    o = obj('corps', pose(corps(f), W), Q[d['peau']], d['U'], d['QU'][d['peau']], 2, {**mus, 'mat': .5 - .45 * CUIR, 'sss': .0010 - .0006 * np.maximum(ss(1.46, 1.52, B[:, 1]), MAIN)})
    m = Mat('peau', Subsurface_Weight=1., IOR=1.4, Coat_Weight=.04, Coat_Roughness=.28); m.b.inputs['Subsurface Radius'].default_value = (1, .42, .25); m.b.inputs['Subsurface Anisotropy'].default_value = .8; m.l(m.att('sss'), m.b.inputs['Subsurface Scale']); m.l(m.att('mat'), m.b.inputs['Specular IOR Level'])
    hs = m.n('ShaderNodeHueSaturation', Saturation=.84, Value=.60); m.l(m.img(PEAU).outputs[0], hs.inputs['Color']); uv = m.n('ShaderNodeTexCoord').outputs['Generated']; repos = m.n('ShaderNodeTexCoord').outputs['UV']
    pore = m.bruit('Noise', repos, Scale=300., Detail=7., Roughness=.65); maille = m.bruit('Voronoi', repos, Scale=1500.); tache = m.bruit('Noise', repos, Scale=16., Detail=4.)
    im = bpy.data.images.new('relief', 1024, 1024, float_buffer=True, is_data=True); im.pixels.foreach_set(RELIEF.ravel()); x = m.n('ShaderNodeTexImage'); x.image = im; x.interpolation = 'Cubic'
    dp = m.n('ShaderNodeDisplacement', Midlevel=.5, Scale=.01); m.l(x.outputs[0], dp.inputs['Height']); m.l(dp.outputs[0], next(q for q in m.t.nodes if q.type == 'OUTPUT_MATERIAL').inputs['Displacement']); m.m.displacement_method = 'BOTH'
    ra = m.n('ShaderNodeValToRGB'); ra.color_ramp.elements[0].color = (.62, .42, .36, 1); ra.color_ramp.elements[0].position = .32; ra.color_ramp.elements[1].position = .62; m.l(tache, ra.inputs[0])
    mx = m.n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mx.inputs[0].default_value = .30; m.l(hs.outputs[0], mx.inputs[6]); m.l(ra.outputs[0], mx.inputs[7]); m.l(mx.outputs[2], m.b.inputs['Base Color'])
    m.bosse((maille, .5, .0007), (pore, .55, .0016)); rr = m.n('ShaderNodeMapRange'); rr.inputs[3].default_value = .36; rr.inputs[4].default_value = .60; m.l(pore, rr.inputs[0]); m.l(rr.outputs[0], m.b.inputs['Roughness']); m.muscles(); o.data.materials.append(m.m)
    proxy = lambda n, sub=0, k=slice(None): obj(n, pose(d[n + '_P'], d[n + '_W']), d[n + '_Q'][k], d[n + '_U'], d[n + '_QU'][k], sub)
    m = Mat('oeil', Roughness=.05, Coat_Weight=1., Coat_Roughness=.02, Subsurface_Weight=.2, Subsurface_Scale=.003); t = m.img(TX / 'eyes_brown.png'); m.l(t.outputs[0], m.b.inputs['Base Color']); m.l(t.outputs[1], m.b.inputs['Alpha']); proxy('oeil', 1).data.materials.append(m.m)
    m = Mat('cils', Roughness=.6, Base_Color=(.01, .008, .006, 1)); m.l(m.img(TX / 'eyelashes_eyelashes01.png').outputs[1], m.b.inputs['Alpha']); proxy('cils').data.materials.append(m.m)
    # short
    S = d['S']; k = d['dans']; o = obj('short', tendre(pose(S, W, .8), S, pose), Q[k], d['U'], d['QU'][k], 2, {'ry': S[:, 1], 'rz': S[:, 2], 'rx': S[:, 0], 'an': np.arctan2(S[:, 2], S[:, 0]), **mus}); s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = .0022; s.offset = 1
    m = Mat('tissu', Base_Color=(.020, .022, .030, 1), Roughness=.82, Sheen_Weight=.35, Sheen_Roughness=.45); y = m.att('ry'); m.l(m.math('MULTIPLY', m.math('GREATER_THAN', y, ourlet), m.math('LESS_THAN', y, taille)), m.b.inputs['Alpha'])
    co = m.n('ShaderNodeCombineXYZ'); [m.l(m.att(a), co.inputs[i]) for i, a in enumerate(('rx', 'rz', 'ry'))]; mp = m.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, .55); m.l(co.outputs[0], mp.inputs[0]); trait = lambda v, c, l: m.math('MAXIMUM', m.math('SUBTRACT', 1., m.math('DIVIDE', m.math('ABSOLUTE', m.math('SUBTRACT', v, c), 0.), l)), 0.)
    ceint = m.math('GREATER_THAN', y, taille - .034); cotes = m.math('MULTIPLY', m.math('SINE', m.math('MULTIPLY', m.att('an'), 150.), 0.), ceint); cout = m.math('ADD', m.math('ADD', trait(y, taille - .035, .0022), trait(y, ourlet + .022, .0018)), m.math('MULTIPLY', trait(m.att('rx'), float(os_('thigh_r')[0]), .0022), m.math('LESS_THAN', y, taille - .035)))
    m.bosse((m.bruit('Voronoi', co.outputs[0], Scale=420.), .35, .0006), (m.bruit('Noise', mp.outputs[0], Scale=8., Detail=2., Distortion=.6), .8, .024), (cotes, .5, .0010), (cout, -.8, .0016)); m.muscles(.8); o.data.materials.append(m.m)
    m = Mat('doublure', Base_Color=(.020, .022, .030, 1), Roughness=.82); m.muscles(.8); obj('doublure', tendre(pose(corps(f) + N0 * (.003 - .015 * ss(ourlet + .10, ourlet + .17, Y))[:, None], W), S, pose), Q[DOUBLURE], None, None, 2, mus).data.materials.append(m.m)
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
    x, y = X - cx, Y_ - cy; ta = math.tan(FOV) * .9; dist = max((abs(x) / ta / ASP + Z).max(), (abs(y) / ta + Z).max())
    if NOM[-2:] in ('@f', '@d'): tb = math.tan(FOV) * .97; dist = max(dist, ((abs(x) + .075) / tb / ASP + Z).max(), ((abs(y) + .075) / tb + Z).max())   # membres pointés vers l'œil : leur épaisseur compte
    u, v = x / (dist - Z), y / (dist - Z); cx += (u.max() + u.min()) / 2 * dist; cy += (v.max() + v.min()) / 2 * dist
CIB = C0 + cR * cx + cU * cy; OEIL = CIB + dr * dist

def rendre(i):
    f = L['f'][i]; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; pose = Pose(f); V = lambda p: Vector(bl(np.array([p]))[0])
    habille(pose, f); materiel(f['o'])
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
