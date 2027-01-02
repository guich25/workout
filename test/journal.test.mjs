// Journal des erreurs : ce qui y entre, ce qui en sort, et ce qui n'en part jamais.
import assert from 'node:assert/strict';
import test from 'node:test';
import { app, PROFIL } from './app.mjs';

const ouvrir = (o = {}) => {
  const a = app('2026-12-28T09:00:00', o); a.x(PROFIL);
  a.c.console = { ...console, error() {}, warn() {} }; a.c.navigator.userAgent = 'Android 15; Redmi';
  const copies = []; a.c.navigator.clipboard = { writeText: async t => { copies.push(t); } };
  const touche = async (action, d = {}) => { a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: action, ...d } }) } }); await new Promise(r => setImmediate(r)); };
  return { ...a, copies, touche, l: () => a.json('Journal.etat.l'), feuille: () => a.x("document.querySelector('#sheet').innerHTML"), dit: () => a.x("document.querySelector('#toast').innerHTML"),
    page() { a.c.location.hash = '#moi'; a.x('App.boot()'); return touche('page', { k: 'journal' }).then(() => a.x("document.querySelector('#view').innerHTML")); } };
};

test('une erreur de la page et une promesse refusée entrent dans le journal, la plus récente en premier', () => {
  const a = ouvrir();
  a.fenetre.error[0]({ error: new TypeError('x is not a function'), message: 'Uncaught' }); a.avancer('2026-12-28T09:01:00');
  a.fenetre.unhandledrejection[0]({ reason: { code: 'ECHEC', message: 'Écriture impossible' } });
  const l = a.l(); assert.equal(l.length, 2); assert.match(l[0].t, /ECHEC.*Écriture impossible/s); assert.match(l[1].t, /TypeError: x is not a function[\s\S]*at /);
  a.fenetre.error[0]({ message: 'ResizeObserver loop completed with undelivered notifications.' }); assert.equal(a.l().length, 2); // sans effet, signalé par Chrome
  const b = ouvrir({ memoire: a.disque }); assert.equal(b.l().length, 2);
});

test('une erreur répétée tient sur une ligne, une rafale n’écrit pas sans arrêt, et 30 erreurs au plus sont gardées', () => {
  const a = ouvrir(), noter = m => a.x(`Journal.noter('Essai', '${m}')`);
  noter('a'); noter('a'); assert.equal(a.l()[0].n, 1); a.avancer('2026-12-28T09:00:05'); noter('a'); noter('b'); noter('a'); assert.deepEqual(a.l().map(e => [e.t, e.n]), [['b', 1], ['a', 2]]);
  for (let i = 0; i < 40; i++) noter('e' + i); assert.equal(a.l().length, 30); assert.equal(a.l()[0].t, 'e39');
  noter('z'.repeat(50000)); assert.equal(a.l()[0].t.length, 12000);
  for (const v of ['null', 'undefined', '({})', '(() => { const o = {}; o.o = o; return o; })()']) assert.doesNotThrow(() => a.x(`Journal.noter('Essai', ${v})`));
});

test('une panne qui a fermé l’application est reprise à l’ouverture, annoncée, puis effacée côté Android', async () => {
  const a = ouvrir(), rendues = [];
  a.x('Native').JournalP = { lire: async () => ({ l: [{ quand: 1767000000000, t: 'java.lang.RuntimeException\nCaused by: java.lang.NullPointerException' }] }), effacer: async o => { rendues.push(o.quand); } };
  await a.x('Journal.reprendre()'); const [e] = a.l(); assert.equal(e.quand, 1767000000000); assert.match(e.t, /Caused by/); assert.deepEqual(rendues, [1767000000000]); assert.match(a.dit(), /Journal des erreurs/);
  a.x('Native').JournalP = { lire: async () => { throw new Error('absent'); } }; await a.x('Journal.reprendre()');
});

test('le journal se lit, se copie et se vide ; un texte d’erreur n’est jamais interprété', async () => {
  const a = ouvrir(); assert.match(await a.page(), /Aucune erreur/);
  a.x(`Journal.v = '0.18.0'; Journal.noter('Rappels', 'premiere <img src=x>')`); a.avancer('2026-12-28T10:00:00'); a.x(`Journal.noter('Sauvegarde', 'seconde')`);
  const vue = await a.page(); assert.ok(vue.indexOf('seconde') < vue.indexOf('premiere')); assert.doesNotMatch(vue, /<img/);
  await a.touche('jvoir', { i: 1 }); assert.match(a.feuille(), /premiere/); assert.doesNotMatch(a.feuille(), /<img/);
  await a.touche('jcopie'); assert.match(a.copies[0], /0\.18\.0[\s\S]*Redmi[\s\S]*premiere <img/); assert.doesNotMatch(a.copies[0], /seconde/);
  await a.touche('jtout'); assert.match(a.copies[1], /seconde[\s\S]*premiere/);
  a.c.navigator.clipboard.writeText = async () => { throw new Error('refus'); }; await a.touche('jtout'); assert.match(a.feuille(), /<textarea[^>]*readonly[\s\S]*seconde/);
  await a.touche('jvide'); assert.deepEqual(a.l(), []); a.x("document.querySelector('#toast').querySelector('button')").onclick(); assert.equal(a.l().length, 2);
});

test('le journal reste sur l’appareil, et « Tout effacer » l’efface', async () => {
  const a = ouvrir(); a.x(`Journal.noter('Essai', 'SECRET')`); assert.doesNotMatch(a.x('Sauve.texte()'), /SECRET/); assert.doesNotMatch(a.disque['workout.v1'], /SECRET/);
  await a.touche('reset2'); assert.deepEqual(a.l(), []); assert.equal(a.disque['workout-journal'], undefined);
});

test('un échec des rappels, de la copie automatique ou du lecteur laisse une trace', async () => {
  const a = ouvrir(); a.x('App.boot()'); const N = a.x('Native'), refus = async () => { throw Object.assign(new Error('refus'), { code: 'ECHEC' }); };
  N.LN = {}; N.R = { retirer: refus, programmer: refus }; await a.x('Native.sync()');
  N.Fichier = { ecrire: refus }; a.x(`Sauve.etat = { choisi: true }`); a.x(`Store.edit(ymd(), D => { D.done.crea = { at: 1 }; })`); await a.x('Sauve.auto()');
  N.ProduitP = { scanner: refus }; await a.touche('scan'); assert.deepEqual(a.l().map(e => e.ou).sort(), ['Lecteur de code-barres', 'Rappels', 'Sauvegarde']);
  N.ProduitP = { scanner: async () => { throw { code: 'ANNULE' }; } }; await a.touche('scan'); assert.equal(a.l().length, 3);
});
