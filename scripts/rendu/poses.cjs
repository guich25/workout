// Exporte les images à rendre : node scripts/rendu/poses.cjs sortie.json [exercice…]
// Les poses, le matériel et le cadrage viennent du moteur de l'application, pour que les deux rendus concordent.
const fs = require('fs'), vm = require('vm'), path = require('path'), W = path.join(__dirname, '../../www/');
const code = ['corps-data.js', 'data.js', 'poses.js', 'corps.js', 'erreurs.js'].map(f => fs.readFileSync(W + f, 'utf8')).join('\n')
  .replace('const api={paint', 'cube="boite";cyl="cylindre";ball="boule";const api={props,box,autre,MUSC,paint') + '\n;globalThis.Corps=Corps;globalThis.P3=P3;globalThis.EXO=EXO;globalThis.Saut=Saut;';
const c = { console, Math, atob, Uint8Array, document: { createElement: () => ({ getContext: () => null, addEventListener() {} }) }, Image: class {} };
c.window = c.globalThis = c; vm.createContext(c); vm.runInContext(code, c);
const { Corps, P3, EXO, Saut } = c, [, , out, ...noms] = process.argv, PAS = .04, LARGE = .056, D = Math.PI / 180;
const muscles = p => [...new Set([p, ...Object.values(p.par || {})].flatMap(q => [...(q.m || []), ...(q.s || [])]))];
// Un mouvement donne plusieurs suites d'images : « nom » (angle de l'exercice), « nom~ » (autre côté), « nom@p », « nom@f », « nom@d » (profil, face, dos),
// « nom! » (l'erreur à éviter) et « nom@e » (le bon geste sous l'angle de l'erreur). Face et dos de l'autre côté se déduisent en retournant l'image.
const ANGLES = { p: 0, f: 90, d: -90 }, liste = {}, ecart = (a, b) => Math.abs(((a - b + 540) % 360) - 180), angle = n => P3[n].az ?? 38;
function suite(cle, n, mir, az, pas) {
  const p = P3[n], K = (p.K || [0, 1]).length - 1, pose = t => Corps.frame(n, t, mir), pts = t => Corps.solve(pose(t)).P;
  // assez d'images pour qu'aucune articulation ne saute de plus de « pas » mètres entre deux
  let t = [0];
  if (p.rope) t = Array.from({ length: p.rope > 1 ? 12 * p.rope : 16 }, (_, i) => i / (p.rope > 1 ? 12 : 16));
  else { const fin = 400, cum = [0]; let a = pts(0); for (let i = 1; i <= fin; i++) { const b = pts(K * i / fin); cum.push(cum[i - 1] + Math.max(...b.map((q, j) => Math.hypot(...q.map((v, k) => v - a[j][k]))))); a = b }
    const N = n === 'corps' ? 2 : Math.max(pas > PAS ? 5 : 7, Math.min(52, Math.ceil(cum[fin] / pas) + 1)); t = Array.from({ length: N }, (_, i) => { const v = cum[fin] * i / (N - 1); let j = cum.findIndex(x => x >= v - 1e-9); if (j < 1) return cum[fin] ? 0 : K * i / (N - 1); return K * (j - 1 + (v - cum[j - 1]) / (cum[j] - cum[j - 1] || 1)) / fin }); t[N - 1] = K }
  // de dos, le mur cacherait tout ; de profil, le poteau de la barre cacherait les mains : ils ne sont pas dessinés
  const b = Corps.box(n), el = (p.el ?? 9) * D, dos = az === -90, profil = az === 0, mus = n === 'corps' ? Object.keys(Corps.MUSC) : muscles(p); az *= D;
  liste[cle] = { t, corde: p.rope ? 1 : 0, dir: [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], pts: b.pts, c: b.c,
    mus: mus.map(k => mir ? Corps.autre(k) : k).map(k => { const [m, s] = k.split('.'); return { k, z: Corps.MUSC[m], s: s === 'r' ? 1 : s === 'l' ? -1 : 0 } }),
    f: t.map(x => { const f = p.rope ? Corps.frame(n, Saut.t(p, x)) : pose(x), T = Corps.solve(f); return { W: T.W, P: T.P, o: Corps.props(p, f, T, x + .5).filter(([, M, C]) => !(dos && C[0] === .7 && C[1] === .69) && !(profil && p.gear === 'bar' && M[13] === 0 && M[14] === .8)).map(([m, M, C]) => ({ m, M, c: C })) } }) };
}
for (const n of noms.length ? noms : Object.keys(P3).filter(n => !n.endsWith('!'))) {
  if (n !== 'corps') { suite(n, n, false, angle(n), PAS); if (P3[n].alt) suite(n + '~', n, true, angle(n), PAS) }
  for (const v in ANGLES) if (n === 'corps' ? v !== 'p' : ecart(ANGLES[v], angle(n)) > .6) { suite(`${n}@${v}`, n, false, ANGLES[v], LARGE); if (P3[n].alt && v === 'p') suite(`${n}~@p`, n, true, 0, LARGE) }
  if (P3[n + '!']) { suite(n + '!', n + '!', false, angle(n + '!'), LARGE); if (ecart(angle(n + '!'), angle(n)) > .6) suite(n + '@e', n, false, angle(n + '!'), LARGE) }
}
fs.writeFileSync(out, JSON.stringify({ os: Corps.OS.map(o => o[0]), liste }));
// instants montrés en vignette dans la banque, et force de chaque muscle sur ces images
const vig = { _m: {} };
for (const [x, e] of Object.entries(EXO)) for (const p of new Set([e.pose, ...(e.poses || []), ...Object.keys(e.prises || {})])) if (liste[p]) { const t = x === 'rope' ? .3 : e.st ?? .75; (vig[p] ||= {})[t] = P3[p].rope ? Saut.x(P3[p], t) : t * (P3[p].pas || 1) }
for (const p in liste) if (P3[p]) { const w = Corps.work(p); vig._m[p] = Object.fromEntries([...w.s.map(k => [k, .42]), ...w.m.map(k => [k, 1])]) }
fs.writeFileSync(path.join(path.dirname(out), 'vignettes.json'), JSON.stringify(vig));
console.log(Object.entries(liste).map(([n, l]) => n + ':' + l.f.length).join(' '), 'total', Object.values(liste).reduce((a, l) => a + l.f.length, 0));
