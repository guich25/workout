// Charge l'application entière dans Node, sans navigateur : la page est remplacée par un objet qui accepte tout.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
process.env.TZ = 'Europe/Paris';
const page = () => {
  const f = function () {}, trouve = {}, o = { innerHTML: '', textContent: '', className: '', value: '', open: false, hidden: true, isConnected: true, style: {}, dataset: {} };
  return new Proxy(f, {
    get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : k in o ? o[k] : (o[k] = k === 'then' ? undefined : page()),
    set: (_, k, v) => { o[k] = v; return true; },
    apply: (_, t, [k]) => typeof k === 'string' ? trouve[k] ??= page() : page(), construct: () => page(), // même sélecteur, même élément
  });
};
/** heure : date locale de départ ; memoire : contenu initial du stockage ; claude : compte simulé. */
export function app(heure = '2026-12-28T09:00:00', { memoire = {}, claude } = {}) {
  let t = +new Date(heure);
  class D extends Date { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } }
  const ecoute = {}, fenetre = {}, disque = { ...memoire }, doc = page();
  // Un même élément par identifiant ; `ecoute` garde ses écouteurs, pour simuler une touche.
  const par = {}; doc.getElementById = id => { if (!par[id]) { const e = par[id] = page(); e.ecoute = {}; e.addEventListener = (k, f) => { const avant = e.ecoute[k]; e.ecoute[k] = v => { avant?.(v); f(v); }; }; } return par[id]; };
  doc.hidden = false; doc.querySelectorAll = () => []; doc.addEventListener = (k, f) => { (ecoute[k] ??= []).push(f); }; doc.activeElement = null;
  const c = {
    document: doc, Date: D, console, Intl, URL, Blob, performance, crypto: globalThis.crypto, structuredClone,
    localStorage: { getItem: k => disque[k] ?? null, setItem: (k, v) => { if (c.plein) throw new Error('QuotaExceededError'); disque[k] = String(v); }, removeItem: k => { delete disque[k]; } },
    location: { hash: '' }, history: { replaceState() {} }, navigator: {}, devicePixelRatio: 1, innerWidth: 400, innerHeight: 800, scrollY: 0,
    matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    addEventListener: (k, f) => { (fenetre[k] ??= []).push(f); }, removeEventListener() {}, scrollTo() {}, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0,
    ResizeObserver: class { observe() {} }, MutationObserver: class { observe() {} }, IntersectionObserver: class { observe() {} unobserve() {} },
  };
  c.window = c; if (claude) c.claude = claude;
  vm.createContext(c);
  const html = readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => !/profil|corps-data/.test(s));
  vm.runInContext(scripts.map(s => readFileSync(new URL('../www/' + s, import.meta.url), 'utf8')).join('\n;\n') + '\n;globalThis.$$ = s => eval(s);', c);
  return { x: s => c.$$(s), c, disque, ecoute, fenetre, avancer: h => { t = +new Date(h); }, json: s => JSON.parse(c.$$(`JSON.stringify(${s})`)) };
}
/** Personne fictive, bilan fait. */
export const PROFIL = `Store.set(s => { s.p = { sexe: 'h', age: 40, taille: 175, poids: 75, cible: 70 }; s.poids = [{ d: ymd(), v: 75 }]; s.bilan = { d: ymd() }; s.start = mondayOf(ymd()); s.startAt = dt(s.start).setHours(0, 0, 0, 0); })`;
