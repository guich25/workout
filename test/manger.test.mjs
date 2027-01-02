// Onglet Manger : produits, note, repas du jour, déficit. Lancer : npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { app, PROFIL } from './app.mjs';

const pret = (h, o) => { const a = app(h, o); a.x(PROFIL); return a; };
const PROD = "{ n: 'Jus maison', r: 'b', u: 'cl', k: 40, p: 1, s: 8, f: null, m: [['Mug', 30]] }";

test('table Ciqual : chaque produit courant existe, aucune valeur vide ne devient zéro', () => {
  const a = pret(), vin = a.json("Manger.produit('c5214')");
  assert.equal(vin.f, null); assert.equal(vin.r, 'a');
  a.x("Manger.ACT.mgrep({ dataset: { r: 'f2' } })"); a.x("App.essayer()");
  const l = a.json('Manger.trouver()'); assert.ok(l.length > 55); assert.ok(l.every(p => p.n && p.m.length && p.m[0][1] > 0));
  for (const l of a.x('CIQUAL').split('\n')) { const c = l.split('|'); assert.equal(c.length, 8, l); assert.ok(+c[3] <= 900 && +c[4] <= 100, l); }
});

test('recherche : accents, apostrophe et œ sans importance', () => {
  const a = pret(), q = t => a.json(`(Manger.F.q = ${JSON.stringify(t)}, Manger.trouver().slice(0, 5).map(p => p.id))`);
  assert.equal(q("jus d'orange")[0], 'c2070'); assert.equal(q('oeuf dur')[0], 'c22010'); assert.ok(q('creme brulee').length); assert.deepEqual(q('zzzz'), []);
});

test('recherche : un aliment se trouve au singulier comme au pluriel', () => {
  const a = pret(), q = t => a.json(`(Manger.F.q = ${JSON.stringify(t)}, Manger.trouver().slice(0, 3).map(p => p.n))`);
  const premier = { bananes: 'Banane', avocats: 'Avocat', oranges: 'Orange', kiwis: 'Kiwi', oeufs: 'Œuf dur', 'œufs': 'Œuf dur', noix: 'Noix' };
  for (const k in premier) assert.equal(q(k)[0], premier[k], k);
  for (const [k, r] of [['yaourts', /^Yaourt nature/], ['concombres', /^Concombre/], ['pois', /^Pois /], ['ananas', /^Ananas/], ['maïs', /^Maïs/]]) assert.match(q(k)[0] || '', r, k);
  a.x("Store.set(s => { s.fav = [{ n: 'Banane et skyr', g: 16, k: 200 }]; }); Manger.F.ray = 'fav'; Manger.F.q = 'bananes'"); assert.match(a.x('Manger.PAGES.produits.v()'), /Banane et skyr/);
});

test('note : elle suit l’objectif, et se tait sans les valeurs nécessaires', () => {
  const a = pret(), n = (id, but) => a.json(`(Manger.note(Manger.produit('${id}'), '${but}') || {}).l || null`);
  const gras = { c36018: 'A', c20587: 'A', skyr: 'A', c13034: 'B', c15000: 'C', c2070: 'D', c17270: 'D', c31074: 'D', c5214: 'D', c18018: 'E', c18060: 'B' };
  for (const k in gras) assert.equal(n(k, 'gras'), gras[k], k);
  assert.equal(n('c15000', 'muscle'), 'B'); assert.equal(n('c9104', 'muscle'), 'C'); // les calories ne sont ni un bonus ni un malus
  assert.equal(a.x('Manger.objectif()'), 'gras'); a.x("Store.set(s => { s.t.deficit = 0; s.bilan.but = 'muscle'; })"); assert.equal(a.x('Manger.objectif()'), 'muscle');
  assert.equal(a.x("Manger.note({ u: 'cl', r: 'b', k: 40, p: 0, s: null, f: 0 }, 'gras')"), null); assert.equal(a.x("Manger.note({ u: 'g', r: 'e', k: null, p: 3 }, 'gras')"), null);
  for (const s of ["s.p.age = 16", "s.p.age = 30; s.bilan.sante = ['enceinte']"]) { a.x(`Store.set(s => { ${s}; })`); assert.equal(a.x('Manger.objectif()'), null); a.x('App.essayer()'); }
});

test('ajouter un aliment coche son repas, compte une fois, et tout s’annule', () => {
  const a = pret('2026-12-28T12:40:00'), t = () => a.json('totals(ymd())'), f1 = () => a.json('Store.day(ymd()).done.f1 || null');
  a.x("Store.edit(ymd(), D => { D.done.f1 = { at: 1, g: 40 }; })"); assert.equal(t().prot, 40);
  a.x("globalThis.undo = Manger.ajouter([{ n: 'Poulet', id: 'c36018', q: 150, u: 'g', g: 45.2, k: 212 }], 'f1')"); assert.deepEqual([t().prot, t().kcal], [45, 212]);
  a.x('undo()'); assert.deepEqual([t().prot, t().kcal], [40, 0]);
  a.x("Store.edit(ymd(), D => { D.done = {}; }); Manger.ACT.mgrep({ dataset: { r: 'f1' } }); Manger.ACT.mgplus({ dataset: { k: 'c36018' } })"); assert.equal(f1().l, 1);
  assert.equal(a.json('Store.day(ymd()).food').length, 1); a.x('Manger.ACT.mgret({ dataset: { i: 0 } })'); assert.equal(f1(), null);
});

test('repas saisi à la main : ses chiffres restent comptés avec l’aliment ajouté, et l’annulation les rend', () => {
  const a = pret('2026-12-28T12:40:00'), t = () => { const { prot, kcal } = a.json('totals(ymd())'); return [prot, kcal]; }, j = () => a.json('Store.day(ymd())');
  const saisir = (g, k) => a.x(`Store.edit(ymd(), D => { D.food = []; D.done.f1 = { at: Date.now() - 60000, g: ${g}, k: ${k} }; })`), skyr = () => a.x("globalThis.undo = Manger.ajouter([{ n: 'Skyr', g: 15, k: 90 }], 'f1')");
  saisir(45, 600); const fait = j().done.f1; skyr(); assert.deepEqual(t(), [60, 690]); assert.match(a.x('Manger.vue()'), /690 kcal<\/small>[^]*Saisi à la main[^]*Skyr/);
  a.x('undo()'); assert.deepEqual([t(), j().food, j().done.f1], [[45, 600], [], fait]);
  skyr(); skyr(); assert.deepEqual(t(), [75, 780]); // la saisie n'est reprise qu'une fois
  for (let i = 0; i < 3; i++) a.x('Manger.ACT.mgret({ dataset: { i: 0 } })'); assert.deepEqual([t(), j().done.f1], [[0, 0], undefined]);
  saisir(30, 0); skyr(); assert.deepEqual([t(), j().food[0].k], [[45, 90], null]); // calories laissées vides : inconnues
});

test('annuler un ajout ou un retrait : seul l’aliment bouge, ce qui est coché entre-temps reste', () => {
  const a = pret('2026-12-28T12:40:00'), j = () => a.json('Store.day(ymd())'), annule = () => a.c.document.querySelector('#toast').querySelector('button').onclick();
  const eau = id => a.x(`Store.edit(ymd(), D => { D.done.${id} = { at: Date.now() }; })`), noms = () => (j().food || []).map(f => f.n);
  a.x("Store.edit(ymd(), D => { D.skip = { f1: 1 }; }); Manger.ACT.mgrep({ dataset: { r: 'f1' } }); Manger.ACT.mgplus({ dataset: { k: 'c36018' } })"); eau('w0'); annule();
  assert.deepEqual([noms(), !!j().done.w0, !!j().done.f1, j().skip], [[], true, false, { f1: 1 }]);
  a.x("Store.edit(ymd(), D => { D.done.f1 = { at: 1, g: 30 }; }); globalThis.undo = Manger.ajouter([{ n: 'Riz', g: 5, k: 200 }], 'f1')"); eau('w1'); a.x('undo()');
  assert.deepEqual([noms(), !!j().done.w1, j().done.f1], [[], true, { at: 1, g: 30 }]);
  a.x("Store.edit(ymd(), D => { D.done = {}; }); Manger.ajouter([{ n: 'Riz', g: 5, k: 200 }], 'f1')"); a.avancer('2026-12-28T12:41:00'); a.x("Manger.ajouter([{ n: 'Skyr', g: 15, k: 90 }], 'f2')"); a.avancer('2026-12-28T12:42:00'); a.x("Manger.ajouter([{ n: 'Thon', g: 26, k: 115 }], 'f3')");
  const avant = j(); a.x('Manger.ACT.mgret({ dataset: { i: 1 } })'); assert.equal(j().done.f2, undefined); eau('w2'); annule();
  assert.deepEqual([j().food, j().done.f2, !!j().done.w2], [avant.food, avant.done.f2, true]);
});

test('centilitres et pièces : la quantité devient la bonne valeur', () => {
  const a = pret(), f = () => a.json('Store.day(ymd()).food').pop();
  a.x("Manger.ACT.mgplus({ dataset: { k: 'c2070' } })"); assert.deepEqual([f().q, f().u, f().k], [20, 'cl', 91]);
  a.x("Manger.ACT.mgplus({ dataset: { k: 'c22010' } })"); assert.deepEqual([f().q, f().u, f().k], [55, 'g', 74]);
  a.x("Manger.F.id = 'c2070'; Manger.F.m = 0; Manger.F.n = 1; Manger.ACT.mgm({ dataset: { k: 3 } }); Manger.ACT.mgn({ dataset: { k: 1 } }); Manger.ACT.mgok()"); assert.deepEqual([f().q, f().u, f().k], [25, 'cl', 114]);
});

test('étiquette : rien n’est enregistré si une valeur est fausse, un champ vide reste inconnu', () => {
  const a = pret(), sai = o => { for (const k in o) a.c.document.getElementById(k).value = o[k]; };
  a.x("Manger.F.q = 'Granola'; Manger.ACT.mgneuf()"); sai({ mgnom: 'Granola', mgr: 'e', 'mg-k': '4500', 'mg-p': '9,5', 'mg-s': '', 'mg-f': '7' });
  a.x('Manger.FORMS.fmg()'); assert.deepEqual(a.json('S().prods'), {});
  sai({ 'mg-k': '450' }); a.x('Manger.FORMS.fmg()'); const [p] = Object.values(a.json('S().prods')); assert.deepEqual([p.n, p.k, p.p, p.s, p.f], ['Granola', 450, 9.5, null, 7]);
  a.x("Manger.ACT.mged()"); sai({ mgnom: 'Granola', mgr: 'e', 'mg-k': '450', 'mg-p': '9,5', 'mg-s': '60', 'mg-f': '40' }); a.x('Manger.FORMS.fmg()'); assert.equal(Object.values(a.json('S().prods'))[0].s, null);
  a.x("Manger.ACT.mgu({ dataset: { k: 'cl' } })"); assert.deepEqual(a.json('Manger.F.ed.m'), [['Portion', 10]]); a.x("Manger.ACT.mgu({ dataset: { k: 'g' } })"); assert.deepEqual(a.json('Manger.F.ed.m'), [['Portion', 100]]);
});

test('code-barres : produit complet ajouté, sinon étiquette à recopier', () => {
  const a = pret(); a.x("Manger.scanne('3017620422003', { n: 'Soda', m: 'X', k: 42, g: 0, s: 10.6, f: 0, u: 'cl', q: 330 })");
  assert.deepEqual(a.json('S().prods.b3017620422003.m'), [['Portion', 33]]); assert.equal(a.x("Manger.note(Manger.produit('b3017620422003'), 'gras').l"), 'E');
  a.x("Manger.scanne('96385074', { n: 'Sans valeurs', k: null, g: 3 })"); assert.equal(a.x("S().prods.b96385074"), undefined); assert.equal(a.x('Manger.F.ed.id'), 'b96385074');
});

test('code-barres : une huile vendue en litres va en épicerie, par 1 cl, notée comme un aliment', () => {
  const a = pret(), scan = (c, o) => { a.x(`Manger.scanne('${c}', ${JSON.stringify({ u: 'cl', s: 0, f: 0, ...o })})`); return a.json(`Manger.produit('b${c}')`); }, note = c => a.x(`Manger.note(Manger.produit('b${c}'), 'gras').l`);
  const huile = scan('1', { n: 'Huile d’olive', k: 824, g: 0 }); assert.deepEqual([huile.r, huile.u, huile.m], ['e', 'cl', [['', 1]]]); assert.equal(note('1'), a.x("Manger.note(Manger.produit('c17270'), 'gras').l"));
  a.x('Manger.ACT.mgok()'); assert.equal(a.json('Store.day(ymd()).food')[0].k, 82);
  assert.deepEqual(scan('2', { n: 'Huile', k: 824, g: 0, q: 15 }).m, [['Portion', 1.5]]);
  for (const [c, n, k, g, s] of [['3', 'Jus de raisin', 68, 0.2, 16], ['4', 'Soda', 42, 0, 10.6], ['5', 'Lait entier', 65, 3.3, 4.8]]) { const p = scan(c, { n, k, g, s }); assert.deepEqual([p.r, p.u, p.m], ['b', 'cl', [['', 20]]], n); }
});

test('un produit abîmé ou hostile, venu d’une sauvegarde, ne casse rien', () => {
  const a = pret(); a.x(`Store.set(s => { s.prods = { px: { n: '<img src=x>', k: '<b>', p: -3, m: 'non' }, py: { u: 'cl' } }; }); Store.edit(ymd(), D => { D.food = [{ n: '<i>', id: 'px', q: '<b>', k: '<u>', g: 2, at: 1 }, { n: 'x', id: '__proto__', g: 1 }]; })`);
  assert.deepEqual([a.json("Manger.produit('px')").k, a.json("Manger.produit('px')").m], [null, [['', 100]]]); a.x('App.essayer()'); assert.doesNotMatch(a.x('Manger.vue()'), /<img src=x|<u>|<b><\/b>,/);
});

test('ancienne sauvegarde : aliments et favoris restent, rangés au repas le plus proche', () => {
  const a = pret('2026-12-28T20:00:00'); a.x("Store.set(s => { delete s.prods; s.fav = [{ n: 'Bol du matin', g: 30, k: 0 }]; }); Store.edit(ymd(), D => { D.food = [{ n: 'Thon', g: 26, k: 115, at: +new Date('2026-12-28T12:20:00') }]; })");
  const v = a.x('Manger.vue()'); assert.ok(v.indexOf('Thon') > v.indexOf('Déjeuner</h2>') && v.indexOf('Thon') < v.indexOf('Collation</h2>'));
  a.x("Manger.ACT.mgrep({ dataset: { r: 'f3' } })"); a.x("Manger.ACT.mgfav({ dataset: { i: 0 } })"); assert.equal(a.json('Store.day(ymd()).food').length, 2); assert.equal(a.x('totals(ymd()).prot'), 56); a.x('App.essayer()');
});

test('deux appareils : leurs produits sont réunis, une suppression tient', () => {
  const r = (l, c) => { const a = pret(); a.c.r = c; a.c.l = l; return Object.keys(a.json('Store.reunir(r, l, true).prods || {}')).sort(); };
  const a = pret(); a.x(`Store.set(s => { s.prods = { pa: ${PROD} }; })`); const un = a.json('Store.vue(S())');
  a.avancer('2026-12-28T10:00:00'); a.x(`Store.set(s => { s.prods = { pa: ${PROD}, pb: ${PROD} }; })`); const deux = a.json('Store.vue(S())');
  a.avancer('2026-12-28T11:00:00'); a.x('Store.set(s => { delete s.prods.pa; })'); const trois = a.json('Store.vue(S())');
  assert.deepEqual(r(un, deux), ['pa', 'pb']); assert.deepEqual(r(deux, un), ['pa', 'pb']); assert.deepEqual(r(deux, trois), ['pb']); assert.deepEqual(r(trois, un), ['pb']);
});

test('déficit : seuls les jours complets comptent, et la balance garde sa fourchette', () => {
  const a = pret('2026-12-28T09:00:00'); a.x("Store.set(s => { s.start = '2026-11-02'; })");
  const jour = (n, food, done = {}) => a.x(`Store.edit(addD(ymd(), -${n}), D => { D.food = ${JSON.stringify(food)}; D.done = ${JSON.stringify(done)}; })`), f = (r, k) => ({ n: 'x', id: 'c9104', g: 10, k, r, at: 1 });
  jour(1, [f('f0', 400), f('f1', 800), f('f3', 700)]); jour(2, [f('f0', 400), f('f1', 800)]); jour(3, [f('f0', 400), f('f1', 800), f('f3', null)]); jour(4, [f('f1', 800), f('f3', 700)]); a.x("Store.edit(addD(ymd(), -4), D => { D.skip = { f0: 1 }; })");
  jour(5, [f('f0', 400), f('f1', 800), f('f3', 700)], { f2: { at: 1, g: 20 } }); // collation cochée sans calories
  const b = a.json('Manger.bilan()'), dep = a.x('bmr() * S().t.act'); assert.equal(b.n, 2); assert.equal(b.J[27].v, Math.round(dep - 1900)); assert.equal(b.bal, null);
  a.x("Store.set(s => { s.poids = Array.from({ length: 28 }, (_, i) => ({ d: addD(ymd(), i - 27), v: 78 - i * 0.05 })); })"); const c = a.json('Manger.bilan().bal');
  assert.ok(Math.abs(c.v - 385) < 1); assert.ok(c.haut - c.v > 349.9 && c.v - c.bas > 349.9); a.x('App.essayer()');
});

test('déficit : changer l’activité ne réécrit pas les jours passés', () => {
  const a = pret('2026-12-28T09:00:00'), v = () => a.json('Manger.bilan().J').slice(-3).map(j => j.v), aliments = "D.food = ['f0', 'f1', 'f3'].map(r => ({ n: 'x', id: 'c9104', g: 10, k: 600, r, at: 1 }));";
  a.x(`Store.set(s => { s.start = '2026-11-02'; }); for (let i = 1; i < 4; i++) Store.edit(addD(ymd(), -i), D => { ${aliments} })`);
  const avant = v(), dep = act => Math.round(a.x('bmr()') * act - 1800); assert.deepEqual(avant, Array(3).fill(dep(1.5)));
  a.x('Store.set(s => { s.t.act = 1.3; })'); assert.deepEqual(v(), avant); a.x(`Store.edit(ymd(), D => { ${aliments} })`);
  a.avancer('2026-12-29T09:00:00'); assert.deepEqual(v(), [dep(1.5), dep(1.5), dep(1.3)]);
  // Sauvegarde d'une version précédente : aucun réglage passé noté.
  const b = pret('2026-12-29T09:00:00'); b.c.r = { state: { ...a.json('S()'), avant: undefined }, days: a.json('Store.days') }; b.x('Sauve.restaurer(r)');
  assert.deepEqual(b.json('Manger.bilan().J').slice(-3).map(j => j.v), Array(3).fill(dep(1.3))); assert.match(b.x('Manger.PAGES.deficit.v()'), /class="grf"/);
});

test('titre : calories et protéines restantes, jamais un déficit inventé', () => {
  const a = pret(); assert.match(a.x('Manger.vue()'), /<h1>Encore [\d\s\u202f]+ kcal et \d+ g de protéines<\/h1>/);
  const k = a.x('kcalT()'); a.x(`Store.edit(ymd(), D => { D.food = [{ n: 'x', id: 'c9104', g: 200, k: ${k} + 100, r: 'f1', at: 1 }]; })`); assert.match(a.x('Manger.vue()'), /<h1>100 kcal prises sur ton déficit<\/h1>/);
  a.x('Store.set(s => { s.t.deficit = 0; })'); assert.doesNotMatch(a.x('Manger.vue()'), /class="def"/);
  a.x('Store.set(s => { s.p.taille = null; })'); a.x('App.essayer()');
});

test('titre : sans les calories de tous les repas, aucun reste ni déficit annoncé', () => {
  const a = pret('2026-12-28T20:00:00'), v = () => a.x('Manger.vue()').replace(/[\u202f\u00a0]/g, ' '), fiche = () => a.x("Manger.F.id = 'c13005', Manger.PAGES.produit.v()");
  const promet = /Encore [\d ]+ kcal|reste entier|il en reste|un peu moins|class="def"/;
  assert.match(v(), promet); assert.match(fiche(), /Après : encore/);
  a.x("Store.edit(ymd(), D => { D.done = { f0: { at: 1, g: 28 }, f1: { at: 1, g: 42 }, f2: { at: 1, g: 28, k: 300 } }; })");
  assert.doesNotMatch(v(), promet); assert.match(v(), /<h1>Encore \d+ g de protéines<\/h1><p>2 repas sans calories/); assert.doesNotMatch(fiche(), /Après :|class="def"/);
  a.x("Store.edit(ymd(), D => { D.done = {}; D.food = [1, 2].map(at => ({ n: 'x', g: 99, k: null, r: 'f1', at })); })"); assert.match(v(), /<h1>Protéines : cible atteinte<\/h1><p>1 repas sans calories/);
  a.x("Store.edit(ymd(), D => { D.food.push({ n: 'y', g: 1, k: kcalT() + 100, r: 'f3', at: 3 }); })"); assert.match(v(), /<h1>Au moins 100 kcal au-dessus de ta cible<\/h1><p>1 repas sans calories/); assert.doesNotMatch(v(), promet);
});
