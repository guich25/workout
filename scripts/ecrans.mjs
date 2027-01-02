// Compare les captures des écrans avec celles de la dernière version acceptée. Lancer : npm run ecrans [-- commit]
// Aucune image dans le dépôt : les deux versions sont capturées ici, par le même Chrome. Accepter : un commit dont une ligne commence par « Écrans acceptés ».
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = fileURLToPath(new URL('..', import.meta.url)), OUT = 'ecrans', MAINTENANT = '2026-12-30T14:20:00+01:00';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const git = (dir, ...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' }).trim();

/** Version de référence. accepte : le dernier commit accepte ses propres différences, elles sont montrées sans échouer. */
export function reference(dir, demande) {
  if (demande) return { commit: git(dir, 'rev-parse', '--verify', '--end-of-options', demande + '^{commit}'), accepte: false };
  const acceptes = git(dir, 'log', '--grep=^Écrans acceptés', '--format=%H').split('\n'), tete = git(dir, 'rev-parse', 'HEAD');
  const accepte = acceptes[0] === tete && !git(dir, 'status', '--porcelain', '--', 'www');
  return { commit: (accepte ? acceptes[1] : acceptes[0]) || git(dir, 'rev-parse', 'HEAD^'), accepte };
}

// Personne fictive, au milieu de sa cinquième semaine.
function memoire() {
  const at = (d, h) => +new Date(`${d}T${h}:00+01:00`), jour = n => new Date(Date.UTC(2026, 11, 30 - n)).toISOString().slice(0, 10), days = {}, poids = [];
  for (let n = 30; n >= 0; n--) {
    const d = jour(n), fait = (x, h, reps) => ({ at: at(d, h), x, sets: [reps, reps, reps - 1], lvl: 0, side: 1, feel: 'good', sec: 240 });
    if (n % 3 === 0) poids.push({ d, v: 78 + Math.round(n + 4 * Math.sin(n)) / 20 });
    if (n % 7 === 5) continue; // un jour manqué par semaine
    days[d] = { u: 1, done: { b0: fait('pushup', '09:05', 12), b1: fait('goblet', '10:20', 10), w0: { at: at(d, '08:30') }, w1: { at: at(d, '10:45') }, crea: { at: at(d, '08:30') }, f0: { at: at(d, '08:40'), g: 28, k: 380 }, f1: { at: at(d, '12:45'), g: 42, k: 760 }, ...(n ? { f3: { at: at(d, '19:45'), g: 40, k: 700 + n % 5 * 90 } } : {}) }, eau: [{ v: 250, at: at(d, '13:30') }],
      food: [{ n: 'Skyr', g: 15, k: 95, at: at(d, '13:45') }, ...(n ? [] : [{ n: 'Lentilles cuites', id: 'c20587', q: 200, u: 'g', g: 20.2, k: 250, r: 'f1', at: at(d, '12:50') }, { n: 'Huile d’olive', id: 'c17270', q: 10, u: 'g', g: 0, k: 90, r: 'f1', at: at(d, '12:51') }])] };
  }
  return { synced: false, state: { u: 1, start: jour(30), startAt: at(jour(30), '00:00'), p: { sexe: 'h', age: 40, taille: 175, poids: 79.5, cible: 75 }, bilan: { d: jour(30) }, poids,
    tour: [{ d: jour(30), v: 92 }, { d: jour(2), v: 90 }], tests: [{ d: jour(30), pushup: 15, plank: 45 }, { d: jour(2), pushup: 20, plank: 60 }], son: false, voix: false, chauf: false }, days };
}
// Exécuté avant la page : heure et hasard figés, stockage inventé. Avec les animations réduites, une horloge arrêtée fige aussi la séance.
const figer = `{
  const t = ${+new Date(MAINTENANT)}, D = Date; let n = 1;
  window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } };
  performance.now = () => 1000; Math.random = () => (n = n * 16807 % 2147483647) / 2147483647;
  localStorage.setItem('workout.v1', ${JSON.stringify(JSON.stringify(memoire()))});
}`;
const onglet = t => `location.hash = '${t}'`, suite = `document.querySelector('#player footer .go').click()`;
const ECRANS = [
  ['jour', `App.tab === 'jour'`, ''], ['semaine', `App.tab === 'plan'`, onglet('plan')], ['manger', `App.tab === 'nutri'`, onglet('nutri')],
  ['produits', `!!document.querySelector('#mgl')`, `document.querySelector('[data-a=mgrep][data-r=f2]')?.click()`],
  ['produit', `!!document.querySelector('.fip')`, `document.querySelector('[data-a=mgvoir][data-k=c2070]')?.click()`],
  ['etiquette', `!!document.querySelector('#fmg')`, `document.querySelector('[data-a=mged]')?.click()`],
  ['deficit', `!!document.querySelector('.grf')`, `App.page?.('deficit')`],
  ['progres', `App.tab === 'prog'`, onglet('prog')], ['reglages', `App.tab === 'moi'`, onglet('moi')],
  ['preparation', `!!document.querySelector('#player.pl-prep')`, `Player.open(ymd(), 'essai', 'pushup')`],
  ['repos', `!!document.querySelector('#player.pl-rest')`, `${suite}; ${suite}`],
  ['fin', `!!document.querySelector('#player.pl-end')`, `for (let i = 0; i < 30 && !document.querySelector('#player.pl-end'); i++) ${suite}`],
];
const TAILLES = [[360, 640], [400, 800]], THEMES = { clair: 'light', sombre: 'dark' };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
async function servir(dossier) {
  const serveur = createServer((q, r) => {
    const f = resolve(dossier, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
    // profil.js contient de vraies données de santé : il n'est jamais servi.
    if (!f.startsWith(dossier + sep) || f.endsWith('profil.js') || !existsSync(f) || !extname(f)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
  });
  await new Promise(r => serveur.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${serveur.address().port}/index.html`, fermer: () => { serveur.close(); serveur.closeAllConnections(); } };
}

async function chrome(profil) {
  const p = spawn(process.env.CHROME || 'google-chrome-stable', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--no-first-run', '--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none', 'about:blank'], { stdio: 'ignore' });
  let arret; p.on('error', e => arret = e).on('exit', c => arret ??= Error('Chrome arrêté, code ' + c));
  const f = join(profil, 'DevToolsActivePort'); let adresse;
  for (let i = 0; !adresse?.[1]; i++) { if (arret || i > 150) { p.kill(); throw arret || Error('Chrome ne répond pas'); } await sleep(100); adresse = existsSync(f) && readFileSync(f, 'utf8').split('\n'); }
  const ws = new WebSocket(`ws://127.0.0.1:${adresse[0]}${adresse[1]}`), attente = new Map(); let seq = 0;
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = m => { const d = JSON.parse(m.data), a = attente.get(d.id); if (a) { attente.delete(d.id); d.error ? a[1](Error(d.error.message)) : a[0](d.result); } };
  ws.onclose = () => { for (const a of attente.values()) a[1](Error('Chrome s’est fermé')); };
  const cdp = (method, params = {}, sessionId) => new Promise((...a) => { attente.set(++seq, a); ws.send(JSON.stringify({ id: seq, method, params, sessionId })); });
  // Un contexte par page : chacune a son propre stockage.
  const page = async () => {
    const { browserContextId } = await cdp('Target.createBrowserContext'), { targetId } = await cdp('Target.createTarget', { url: 'about:blank', browserContextId, width: 400, height: 800 });
    const { sessionId } = await cdp('Target.attachToTarget', { targetId, flatten: true }), envoyer = (m, q) => cdp(m, q, sessionId);
    const js = async expression => { const r = await envoyer('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    return { envoyer, js };
  };
  return { page, fermer: async () => { const fin = new Promise(r => p.on('exit', r)); await cdp('Browser.close').catch(() => p.kill()); await fin; } };
}

// Tout est arrivé : polices, suites d'images demandées par l'écran, puis deux captures de suite identiques.
const PRET = `(async () => {
  await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  for (let s; (s = document.querySelectorAll('head > script[src^=rendus]')).length;) await Promise.all([...s].map(e => new Promise(r => { e.addEventListener('load', r); e.addEventListener('error', r); })));
  await Promise.all(performance.getEntriesByType('resource').map(e => e.name.match(/rendus\\/(?!vignettes)(.+)\\.js/)).filter(Boolean).map(m => Rendu.charge(m[1].replace('_m', '~').replace('_e', '!').replace('-', '@'))));
})()`;
// shortcut: la barre du bas cache toujours une bande de la page, ailleurs selon la taille ; capturer aussi le bas défilé si un écart passe inaperçu.
async function stable({ envoyer, js }) {
  let avant;
  for (let i = 0; i < 40; i++) {
    await js(PRET); await sleep(120);
    const h = await js('Math.max(innerHeight, document.body.classList.contains("lock") ? 0 : document.documentElement.scrollHeight)'), width = await js('innerWidth');
    const { data } = await envoyer('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } });
    if (data === avant) return data; avant = data;
  }
  throw Error('l’écran bouge encore');
}
// Les écrans d'une version, dans une taille et un thème. Un écran impossible à ouvrir vaut son erreur.
async function capturer(nav, url, [width, height], theme) {
  const p = await nav.page(), vues = {};
  await p.envoyer('Page.enable');
  await p.envoyer('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
  await p.envoyer('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await p.envoyer('Emulation.setTimezoneOverride', { timezoneId: 'Europe/Paris' }); await p.envoyer('Emulation.setLocaleOverride', { locale: 'fr-FR' });
  await p.envoyer('Page.addScriptToEvaluateOnNewDocument', { source: figer }); await p.envoyer('Page.navigate', { url });
  for (let i = 0; i < 100 && !(await p.js(`document.readyState === 'complete' && location.protocol === 'http:'`).catch(() => false)); i++) await sleep(100);
  for (const [nom, ouvert, ouvrir] of ECRANS) try {
    await p.js(`{ ${ouvrir}; }`); let ok; for (let i = 0; i < 20 && !(ok = await p.js(ouvert)); i++) await sleep(50);
    if (!ok) throw Error('écran non ouvert'); await p.js('scrollTo(0, 0); document.activeElement?.blur()'); vues[nom] = { png: await stable(p) };
  } catch (e) { vues[nom] = { erreur: e.message }; }
  return vues;
}

// Dans la page : pixels différents, et une image avant | après | écart (en rouge).
const COMPARER = async (a, b) => {
  const lire = async s => { if (!s) return new ImageData(1, 1); const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); };
  const A = await lire(a), B = await lire(b), w = Math.max(A.width, B.width), h = Math.max(A.height, B.height), E = new ImageData(w, h); let n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const lu = I => x < I.width && y < I.height ? (y * I.width + x) * 4 : -1, i = lu(A), j = lu(B), e = (y * w + x) * 4;
    const pareil = i >= 0 && j >= 0 && [0, 1, 2].every(k => Math.abs(A.data[i + k] - B.data[j + k]) <= 2), gris = j < 0 ? 255 : 200 + (B.data[j] + B.data[j + 1] + B.data[j + 2]) / 14;
    if (!pareil) n++; E.data.set(pareil ? [gris, gris, gris, 255] : [220, 0, 40, 255], e);
  }
  if (!n) return { n };
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w * 3 + 40; c.height = h + 30; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.font = '16px sans-serif';
  [A, B, E].forEach((I, k) => { g.fillStyle = '#000'; g.fillText(['Avant', 'Après', 'Écart'][k], k * (w + 20) + 4, 20); g.putImageData(I, k * (w + 20), 30); });
  return { n, png: c.toDataURL('image/png').split(',')[1] };
};

async function principal() {
  const { commit, accepte } = reference(RACINE, process.argv[2]), court = commit.slice(0, 7), dire = t => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n'); };
  const sortie = join(RACINE, OUT); rmSync(sortie, { recursive: true, force: true });
  if (!git(RACINE, 'status', '--porcelain', '--', 'www') && git(RACINE, 'rev-parse', 'HEAD:www') === git(RACINE, 'rev-parse', commit + ':www')) return dire(`Aucune différence : www/ est le même que dans ${court}.`);
  const tmp = mkdtempSync(join(tmpdir(), 'ecrans-')), fermer = [() => rmSync(tmp, { recursive: true, force: true, maxRetries: 5 })];
  try {
    // Index à part : celui du dépôt ne bouge pas.
    execFileSync('git', ['--work-tree=' + tmp, 'checkout', '-q', commit, '--', 'www'], { cwd: RACINE, env: { ...process.env, GIT_INDEX_FILE: join(tmp, 'index') } });
    const avant = await servir(join(tmp, 'www')); fermer.unshift(avant.fermer); const apres = await servir(join(RACINE, 'www')); fermer.unshift(apres.fermer);
    const nav = await chrome(join(tmp, 'chrome')); fermer.unshift(nav.fermer);
    const juge = await nav.page(), ecarts = []; mkdirSync(sortie);
    for (const taille of TAILLES) await Promise.all(Object.entries(THEMES).map(async ([theme, valeur]) => {
      const [A, B] = await Promise.all([avant, apres].map(s => capturer(nav, s.url, taille, valeur)));
      for (const [nom] of ECRANS) {
        const a = A[nom], b = B[nom], fichier = `${nom}-${theme}-${taille.join('x')}`;
        if (b.png) { mkdirSync(join(sortie, 'apres'), { recursive: true }); writeFileSync(join(sortie, 'apres', fichier + '.png'), b.png, 'base64'); }
        if (b.erreur) { ecarts.push(`${fichier} : ${b.erreur}`); process.exitCode = 1; continue; } // un écran cassé ne s'accepte pas
        if (a.png === b.png) continue;
        const r = await juge.js(`(${COMPARER})(${JSON.stringify(a.png || '')}, ${JSON.stringify(b.png)})`); if (!r.n) continue;
        writeFileSync(join(sortie, fichier + '.png'), r.png, 'base64'); ecarts.push(`${fichier}.png : ${a.erreur ? 'pas de capture avant, ' + a.erreur : r.n + ' points différents'}`);
      }
    }));
    if (!ecarts.length) return dire(`Aucune différence avec ${court} sur ${ECRANS.length * 4} captures.`);
    dire(`${ecarts.length} capture(s) sur ${ECRANS.length * 4} différente(s) de ${court}${accepte ? ', acceptées par ce commit' : ''} :\n\n${ecarts.sort().map(e => '- ' + e).join('\n')}\n\nAvant, après et écart : dossier ${OUT}/.${accepte ? '' : ' Changement voulu : git commit --allow-empty -m "Écrans acceptés", puis push.'}`);
    if (!accepte) process.exitCode = 1;
  } finally { for (const f of fermer) await f(); }
}
if (import.meta.main) await principal();
