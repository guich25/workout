// Règles qui peuvent faire perdre des données ou donner un mauvais conseil. Lancer : npm test
import vm from 'node:vm';
import { inflateSync } from 'node:zlib';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { app, PROFIL } from './app.mjs';

const pret = (h, o) => { const a = app(h, o); a.x(PROFIL); return a; };

test('tous les écrans se dessinent', () => {
  const a = pret(); a.x('Store.set(s => { s.tour = [{ d: ymd(), v: 88 }]; })');
  for (const t of ['jour', 'plan', 'nutri', 'prog', 'moi']) { a.c.location.hash = '#' + t; a.x('App.boot()'); }
});

test('progression : trop dur allège, facile avance, le niveau change au plafond', () => {
  const a = pret(), p = (feel, reps, lvl = 1) => a.json(`nextProg('pushup', [${reps}, ${reps}], '${feel}', { lvl: ${lvl}, reps: ${reps}, slow: 0 })`), hi = a.x('EXO.pushup.hi');
  assert.equal(p('good', 10).reps, 11); assert.equal(p('easy', 10).reps, 12); assert.equal(p('hard', 10).reps, 9);
  assert.equal(p('good', hi, 0).lvl, 1);
});

test('progression : une tenue ne descend jamais sous 5 s, même « plus facile » ou en semaine allégée', () => {
  const a = pret(), tenues = a.json("Object.keys(EXO).filter(x => EXO[x].kind === 'hold')");
  const dur = (x, d) => a.json(`(() => { const r = rx('${x}', ${d}), n = saveWork(${d}, 'b1', '${x}', Array(r.sets).fill(r.reps), 'hard', 60); return [n.reps, rx('${x}', ${d}).reps]; })()`);
  a.x("Store.set(s => { s.prog.plank = { lvl: 0, reps: 20, slow: 0 }; })");
  assert.deepEqual([1, 2, 3, 4].map(() => dur('plank', 'ymd()')[0]), [15, 10, 5, 5]);
  for (const x of tenues) for (let i = 0; i < 20; i++) assert.ok(Math.min(...dur(x, 'ymd()')) >= 5, x);
  a.x("Store.edit(ymd(), D => { D.ad = { dif: -1 }; })"); assert.deepEqual(dur('plank', 'ymd()'), [5, 5]);
  assert.equal(a.x('(weekNo(addD(ymd(), 21)) - 1) % 4'), 3); assert.deepEqual(dur('plank', 'addD(ymd(), 21)'), [5, 5]);
  // Durée d'une seconde déjà enregistrée par une version précédente : relevée dès l'affichage.
  a.x("Store.edit(ymd(), D => { delete D.ad; }); Store.set(s => { s.prog.plank = { lvl: 0, reps: 1, slow: 0 }; })");
  assert.equal(a.x("rx('plank').reps"), 5); assert.deepEqual(dur('plank', 'ymd()'), [5, 5]);
  // En répétitions, le minimum reste 1.
  assert.equal(a.x("nextProg('pushup', [1], 'hard', { lvl: 0, reps: 1, slow: 0 }).reps"), 1);
  assert.equal(a.x("nextProg('pushup', [3], 'hard', { lvl: 0, reps: 3, slow: 0 }).reps"), 2);
});

test('difficulté du jour : la prochaine dose part de la dose prévue, pas de la dose adaptée', () => {
  const suite = (x, dif, feel = 'good', avant = '') => {
    const a = pret(); a.x(`Store.set(s => { s.prog.${x} = { lvl: 0, reps: 40, slow: 0 }; }); ${avant}; Store.edit(ymd(), D => { D.ad = { dif: ${dif} }; })`);
    const r = a.json(`rx('${x}')`); a.x(`saveWork(ymd(), 'b1', '${x}', Array(${r.sets}).fill(${r.reps}), '${feel}', 60)`);
    return { fait: r.reps, apres: a.x(`prog('${x}').reps`) };
  };
  for (const x of ['plank', 'side']) for (const [dif, fait] of [[0, 40], [-1, 30], [1, 48]]) {
    assert.deepEqual(suite(x, dif), { fait, apres: 45 }, `${x}, difficulté ${dif}`);
    assert.equal(suite(x, dif, 'easy').apres, 50); assert.equal(suite(x, dif, 'hard').apres, 35);
  }
  // La durée imposée par une semaine adaptée reste la base, comme les jours sans réglage de difficulté.
  const ia = "Store.set(s => { s.sem = { [mondayOf(ymd())]: { ex: { plank: { repetitions: 25, series: 4 } } } }; })";
  for (const [dif, fait] of [[0, 25], [-1, 19], [1, 30]]) assert.deepEqual(suite('plank', dif, 'good', ia), { fait, apres: 30 });
  // Un défi en cours impose sa durée, sans toucher à la base.
  const defi = "Store.set(s => { s.tests = [{ d: ymd(), plank: 100 }]; s.defi = { k: 'plank', but: 120, d: ymd() }; })";
  for (const [dif, fait] of [[0, 50], [-1, 38], [1, 60]]) assert.deepEqual(suite('plank', dif, 'good', defi), { fait, apres: 45 });
});

test('ressenti : « difficile, mais terminé » garde la dose, « pas terminé » allège comme « trop dur »', () => {
  const a = pret(), p = (x, feel, from, sets = [1]) => a.json(`nextProg('${x}', ${JSON.stringify(sets)}, '${feel}', ${JSON.stringify(from)})`);
  const hi = a.x('EXO.pushup.hi');
  for (const [x, from] of [['pushup', { lvl: 1, reps: 10, slow: 1 }], ['pushup', { lvl: 1, reps: hi, slow: 2 }], ['pushup', { lvl: 1, reps: 2, slow: 0 }], ['plank', { lvl: 0, reps: 40, slow: 0 }], ['rope', { lvl: 1, reps: 0, slow: 0 }]]) {
    assert.deepEqual(p(x, 'tough', from, [99, 99]), from, x); assert.deepEqual(p(x, 'partial', from), p(x, 'hard', from), x);
  }
  assert.equal(p('pushup', 'partial', { lvl: 1, reps: 10 }).reps, 9); assert.equal(p('plank', 'partial', { lvl: 0, reps: 40 }).reps, 35); assert.equal(p('rope', 'partial', { lvl: 1 }).lvl, 0);
  // Un défi garde aussi la dose de base, pas celle du jour.
  a.x("Store.set(s => { s.prog.pushup = { lvl: 1, reps: 12, slow: 0 }; s.tests = [{ d: ymd(), pushup: 30 }]; s.defi = { k: 'pushup', but: 40, d: ymd() }; }); saveWork(ymd(), 'x1', 'pushup', [15, 15], 'tough', 60)");
  assert.deepEqual(a.json("prog('pushup')"), { lvl: 1, reps: 12, slow: 0 });
});

test('ressenti : figure, récupération et récap distinguent les réponses, « trop dur » garde son sens', () => {
  const a = pret('2026-12-29T18:00:00'), pose = (feel, sets = [12, 12, 12]) => a.x(`Store.edit(ymd(), D => { D.done.b0 = { at: Date.now() - 36e5, x: 'pushup', lvl: 1, sets: ${JSON.stringify(sets)}, side: 1, feel: ${JSON.stringify(feel)}, sec: 200 }; })`);
  const repos = () => a.x('Recup.etat().pec.h'), recap = () => a.x('Coach.recap(mondayOf(ymd()), addD(mondayOf(ymd()), 7), {})').split('\n').find(l => l.includes('Pompes [niveau 1]'));
  pose('good'); assert.ok(a.x("Figure.fait(['pushup', 1, 12])")); const h = repos();
  for (const [f, texte] of [['hard', 'trop dur'], ['tough', 'difficile, mais terminé'], ['partial', 'pas terminé']]) { pose(f); assert.ok(!a.x("Figure.fait(['pushup', 1, 12])"), f); assert.equal(repos(), h + 12, f); assert.match(recap(), new RegExp('ressenti ' + texte + '$')); }
  // Les séries corrigées comptent pour ce qu'elles sont : le record ne dépasse pas ce qui a été fait.
  pose('partial', [9, 7, 0]); assert.equal(a.x("Defi.record('pushup')"), 9);
});

test('décocher rend la progression d’avant', () => {
  const a = pret(); const av = a.json("prog('pushup')");
  a.x("saveWork(ymd(), 'b1', 'pushup', [20, 20], 'easy', 60)"); assert.notDeepEqual(a.json("prog('pushup')"), av);
  a.x("undo(ymd(), 'b1')"); assert.deepEqual(a.json("prog('pushup')"), av);
});

// Charges du matériel et progression d'un exercice avec charge.
const charges = (kg, prog) => { const a = pret(); a.c.q = { kg, prog }; a.x('Store.set(s => { s.chauf = false; if (q.kg) s.eq.kg = q.kg; if (q.prog) s.prog.goblet = q.prog; })'); return a; };
const bloc = (a, sets, feel, kg = null) => a.x(`saveWork(ymd(), 'b1', 'goblet', [${sets}], '${feel}', 60, undefined, rx('goblet', ymd(), ${kg}))`), fait = a => a.json("Store.day(ymd()).done.b1");

test('charges : l’ancien poids unique devient la première, la liste est triée et sans doublon', () => {
  const a = charges(16, { lvl: 0, reps: 14, slow: 1 });
  assert.deepEqual(a.json('Charge.liste()'), [16]); assert.match(a.x('rxText(rx("goblet"))'), /^\d × \d+, 16 kg$/);
  const ajouter = v => { a.c.document.getElementById('ich').value = v; a.ecoute.submit[0]({ preventDefault() {}, target: { id: 'fch', dataset: {} } }); };
  for (const v of ['20,5', '12', '16', '0', '90', 'abc']) ajouter(v);
  assert.deepEqual(a.json('S().eq.kg'), [12, 16, 20.5]);
  // La progression acquise reste celle de l'ancienne charge.
  assert.deepEqual(a.json('(r => [r.kg, r.base])(rx("goblet"))'), [16, 14]);
  const b = app(); b.c.t = charges(16, { lvl: 0, reps: 14, slow: 1 }).x('Sauve.texte()'); b.x('Sauve.restaurer(Sauve.lire(t))');
  assert.deepEqual(b.json('Charge.liste()'), [16]); assert.equal(b.x('rx("goblet").base'), 14);
  assert.deepEqual(charges().json('Charge.liste()'), [15]); assert.deepEqual(charges(['x" a', 20, null, 12]).json('Charge.liste()'), [12, 20]);
});

test('charge : enregistrée avec les séries, celle choisie compte, décocher rend celle d’avant', () => {
  const a = charges([12, 16, 20], { lvl: 0, reps: 12, slow: 0, kg: 16 }), av = a.json('S().prog.goblet');
  bloc(a, '12, 12, 12', 'good'); assert.equal(fait(a).kg, 16); assert.deepEqual(a.json('S().prog.goblet'), { lvl: 0, reps: 13, slow: 0, kg: 16 });
  a.x("undo(ymd(), 'b1')"); assert.deepEqual(a.json('S().prog.goblet'), av);
  // Plus lourd choisi pour ce bloc : bas de la fourchette, et la suite part de là.
  assert.equal(a.x('rx("goblet", ymd(), 20).base'), 8); bloc(a, '8, 8, 8', 'good', 20); assert.equal(fait(a).kg, 20); assert.deepEqual(a.json('S().prog.goblet'), { lvl: 0, reps: 9, slow: 0, kg: 20 });
  a.x("undo(ymd(), 'b1')"); assert.deepEqual(a.json('S().prog.goblet'), av);
  bloc(a, '12, 12, 12', 'good', 12); assert.deepEqual(a.json('S().prog.goblet'), { lvl: 0, reps: 13, slow: 0, kg: 12 });
  a.x("saveWork(ymd(), 'b2', 'pushup', [8, 8], 'good', 60)"); assert.ok(!('kg' in a.json('{ ...Store.day(ymd()).done.b2, ...S().prog.pushup }')));
  a.x("saveWork(ymd(), 'b3', 'goblet', [12], null)"); assert.equal(a.x('Store.day(ymd()).done.b3.kg'), 12); // coché sans séance
});

test('charge : en haut de la fourchette, la suivante avec moins de répétitions ; sans plus lourd, rien ne change', () => {
  const p = (kg, reps, feel, l = [12, 16, 20], slow = 0) => { const a = charges(l, { lvl: 0, reps, slow, kg }); bloc(a, [reps, reps, reps], feel); return a.json('S().prog.goblet'); };
  assert.deepEqual(p(12, 20, 'good'), { lvl: 0, reps: 8, slow: 0, kg: 16 }); assert.deepEqual(p(12, 20, 'good', [12, 16], 1), { lvl: 0, reps: 8, slow: 0, kg: 16 });
  // La plus lourde : la descente ralentit deux fois, puis le haut de la fourchette.
  assert.deepEqual(p(20, 20, 'good'), { lvl: 0, reps: 14, slow: 1, kg: 20 }); assert.deepEqual(p(20, 20, 'good', [20], 2), { lvl: 0, reps: 20, slow: 2, kg: 20 });
  // Trop dur en bas de la fourchette : plus léger s'il y en a.
  assert.deepEqual(p(16, 8, 'hard'), { lvl: 0, reps: 14, slow: 0, kg: 12 }); assert.deepEqual(p(12, 8, 'hard'), { lvl: 0, reps: 7, slow: 0, kg: 12 });
});

test('charge retirée : la plus proche en dessous, sinon plus lourd avec moins de répétitions', () => {
  const r = l => charges(l, { lvl: 0, reps: 15, slow: 1, kg: 16 }).json('(r => [r.kg, r.base])(rx("goblet"))');
  assert.deepEqual(r([8, 12, 20]), [12, 15]); assert.deepEqual(r([20, 24]), [20, 8]); assert.deepEqual(r([]), [15, 15]);
  const a = charges([20], { lvl: 0, reps: 15, slow: 1, kg: 16 }); for (const t of ['jour', 'plan', 'nutri', 'prog', 'moi']) { a.c.location.hash = '#' + t; a.x('App.boot()'); } a.x('App.essayer()');
  assert.ok(a.json('Previ.exercices()').length);
});

test('charge : changée avant de commencer, annoncée et gardée à la reprise', () => {
  const a = charges([12, 16], { lvl: 0, reps: 12, slow: 0, kg: 12 }), el = a.c.document.getElementById('player'); el.querySelector = () => null;
  const touche = p => el.ecoute.click({ target: { closest: q => q === '[data-p]' ? { dataset: { p }, setAttribute() {} } : null } });
  a.x("Player.open(ymd(), 'b1', 'goblet')"); assert.match(el.innerHTML, /12 kg/); touche('kgplus'); assert.match(el.innerHTML, /16 kg/); assert.equal(a.x('Player.active.r.kg'), 16);
  const avant = a.json('Player.active'); touche('kgplus'); assert.equal(a.x('Player.active.r.kg'), 16);
  a.c.q = { ...avant, i: 1 }; a.x("Player.reprendre(q)"); assert.equal(a.x('Player.active.r.kg'), 16);
  for (let i = 0; i < 20 && a.x('!!Player.active'); i++) touche('next'); a.x('App.toast = t => { globalThis.dit = t; }');
  el.ecoute.click({ target: { closest: q => q === '[data-feel]' ? { dataset: { feel: 'good' } } : null } }); assert.equal(fait(a).kg, 16);
});

// Séance ouverte dans la page simulée : `touche` appuie sur un bouton, `finir` passe toutes les étapes.
const branche = a => {
  const el = a.c.document.getElementById('player'), touche = p => el.ecoute.click({ target: { closest: q => q === '[data-p]' ? { dataset: { p }, setAttribute() {} } : null } });
  el.querySelector = q => q === '[data-p=close]' ? { click: () => touche('close') } : /data-i/.test(q) ? { focus() {} } : null;
  return { a, el, touche, arret() { a.x('Player.reprendre(undefined, 1)'); return el.innerHTML; }, vue: () => a.c.document.querySelector('#view').innerHTML, ecoute: k => a.ecoute[k].forEach(f => f()), ouvert: () => a.x('Player.shown'), finir() { for (let i = 0; i < 99 && a.x('!!Player.active'); i++) touche('next'); assert.match(el.className, /pl-end/); } };
};
const seance = x => {
  const a = app('2026-12-28T09:00:00'); a.x(PROFIL);
  const s = branche(a);
  a.x(`App.toast = t => { globalThis.dit = t; }; Store.set(s => { s.chauf = false; }); Player.open(ymd(), 'essai', '${x}')`);
  return s;
};
test('bloc terminé : une seule touche ne ferme pas l’écran de ressenti', () => {
  for (const x of ['pushup', ...app().json(`Object.keys(EXO).filter(k => EXO[k].kind === 'flow').slice(0, 1)`)]) {
    const s = seance(x); s.finir(); const ecran = s.el.innerHTML;
    s.a.x('Player.back()');
    assert.ok(s.ouvert(), x + ' : le bloc est perdu dès la première touche'); assert.equal(s.el.innerHTML, ecran);
    assert.match(s.a.c.dit, /Touche encore/);
    s.a.avancer('2026-12-28T09:00:05'); s.touche('close'); assert.ok(s.ouvert(), 'le délai de 4 secondes est passé');
    s.a.avancer('2026-12-28T09:00:08'); s.touche('close'); assert.ok(!s.ouvert());
    assert.equal(s.a.x(`Object.keys(Store.day(ymd()).done || {}).length`), 0);
  }
  // Une première touche pendant la dernière série ne compte pas pour l'écran de ressenti.
  const s = seance('pushup'); s.touche('next'); s.touche('close'); assert.ok(s.ouvert()); s.finir(); s.touche('close'); assert.ok(s.ouvert());
  // Une fois le ressenti donné, le bloc est enregistré et l'écran se ferme sans rien demander.
  s.el.ecoute.click({ target: { closest: q => q === '[data-feel]' ? { dataset: { feel: 'good' } } : null } });
  assert.ok(!s.ouvert()); assert.ok(s.a.x(`Store.day(ymd()).done.essai`));
});
const repond = (s, feel) => s.el.ecoute.click({ target: { closest: q => q === '[data-feel]' ? { dataset: { feel } } : null } });
const corrige = (s, p, i) => s.el.ecoute.click({ target: { closest: q => q === '[data-p]' ? { dataset: { p, i: String(i) } } : null } });
test('pas terminé : chaque série se corrige avant d’enregistrer, en répétitions, en secondes ou en tours', () => {
  for (const [x, pas] of [['pushup', 1], ['plank', 5]]) {
    const s = seance(x), dose = s.a.x(`rx('${x}').reps`), n = s.a.x(`rx('${x}').sets`), av = s.a.json(`prog('${x}')`); s.finir();
    for (const t of ['Facile', 'Juste bien', 'Difficile, mais terminé', 'Pas terminé']) assert.ok(s.el.innerHTML.includes(t), x + t);
    s.touche('non'); assert.ok(s.ouvert()); assert.equal(s.a.x(`Object.keys(Store.day(ymd()).done || {}).length`), 0);
    assert.equal(s.el.innerHTML.split('data-p="plus"').length - 1, n); assert.ok(!s.el.innerHTML.includes('data-feel="good"'));
    for (let i = 0; i < n; i++) for (let v = 0; v < dose / pas; v++) corrige(s, 'plus', i);
    corrige(s, 'minus', n - 1); repond(s, 'partial');
    const w = s.a.json('Store.day(ymd()).done.essai'); assert.equal(w.feel, 'partial'); assert.deepEqual(w.sets, [...Array(n - 1).fill(dose), dose - pas]); assert.equal(w.nx.reps, av.reps - pas);
  }
  const s = seance('rope'), { on, sets } = s.a.json("rx('rope')"); s.finir(); s.touche('non'); assert.equal(s.el.innerHTML.split('data-p="plus"').length - 1, 1);
  for (let i = 0; i < 4; i++) corrige(s, 'plus', 0); corrige(s, 'minus', 0); repond(s, 'partial');
  assert.deepEqual(s.a.json('Store.day(ymd()).done.essai.sets'), Array.from({ length: sets }, (_, i) => i < 3 ? on : 0));
});
test('pas terminé : au premier niveau de cardio, les tours baissent, puis remontent avant le niveau', () => {
  const a = pret(), bloc = feel => { a.x(`saveWork(ymd(), 'essai', 'rope', [30], '${feel}', 60)`); return [a.x("rx('rope').sets"), a.x("prog('rope').lvl")]; };
  const depart = a.x("rx('rope').sets"); assert.deepEqual(bloc('partial'), [depart - 2, 0]); a.x("undo(ymd(), 'essai')"); assert.equal(a.x("rx('rope').sets"), depart);
  bloc('partial'); assert.deepEqual(bloc('tough'), [depart - 2, 0]); for (let i = 0; i < 6; i++) bloc('partial'); assert.deepEqual(bloc('partial'), [3, 0]);
  for (let i = 0; i < 3; i++) bloc('good'); assert.deepEqual(bloc('good'), [depart, 0]); assert.deepEqual(bloc('easy'), [depart, 1]);
});

test('pas terminé : on peut changer de réponse, et un défi à la corde se corrige en secondes', () => {
  const s = seance('pushup'); s.finir(); s.touche('non'); s.touche('non'); assert.ok(s.el.innerHTML.includes('data-feel="tough"')); repond(s, 'tough');
  assert.equal(s.a.json('Store.day(ymd()).done.essai').feel, 'tough'); assert.match(s.a.c.dit, /même dose/);
  const c = seance('pushup'); c.a.x("Store.set(s => { s.tests = [{ d: ymd(), corde: 100 }]; s.defi = { k: 'corde', but: 180, d: ymd() }; }); Player.open(ymd(), 'defi', 'rope')"); c.finir(); c.touche('non');
  const avant = c.a.json("rx('rope')"); assert.ok(avant.defi); corrige(c, 'plus', 0); repond(c, 'partial'); assert.deepEqual(c.a.json('Store.day(ymd()).done.defi.sets').slice(0, 2), [5, 0]);
});
// Séance interrompue : `couper` ferme l'application sans prévenir et la rouvre à l'heure dite, avec la même mémoire.
const ressenti = (s, feel) => s.el.ecoute.click({ target: { closest: q => q === '[data-feel]' ? { dataset: { feel } } : null } });
const jour = (a, id = 'essai') => a.json(`Store.day(ymd()).done.${id} || null`), pas = a => a.json('Player.active');
const couper = (s, heure) => { const b = branche(app(heure, { memoire: s.a.disque })); b.a.x('App.boot()'); return b; };
test('croix après une série : reprendre, enregistrer les séries faites ou quitter', () => {
  const s = seance('pushup'), n = s.a.x('Player.active.r.sets'); s.touche('next');
  s.touche('fini'); s.touche('close');
  for (const t of ['Reprendre', 'Enregistrer les séries faites', 'Quitter sans enregistrer']) assert.ok(s.el.innerHTML.includes(t), t);
  s.ecoute('visibilitychange'); assert.ok(s.el.innerHTML.includes('Quitter sans enregistrer'), 'le choix reste affiché');
  s.touche('reprendre'); assert.ok(s.ouvert()); assert.equal(pas(s.a).i, 2);
  s.a.x('Player.back()'); s.a.x('Player.back()'); assert.ok(s.ouvert(), 'revenir en arrière depuis le choix rend la séance'); assert.ok(!s.el.innerHTML.includes('Quitter sans enregistrer'));
  const avant = s.a.json("prog('pushup')"), reps = s.a.x('Player.active.r.reps');
  s.touche('next'); s.touche('fini'); s.touche('close'); s.touche('garder'); assert.ok(!s.ouvert());
  assert.deepEqual(jour(s.a).sets, [reps, reps].slice(0, n)); assert.equal(jour(s.a).feel, null);
  assert.deepEqual(s.a.json("prog('pushup')"), avant); assert.equal(s.a.x('Player.reprise'), null);
  assert.equal(s.a.x("allWork().filter(w => w.x === 'pushup').length"), 1); s.a.x('App.essayer()');
  const q = seance('pushup'); q.touche('next'); q.touche('fini'); q.touche('close'); q.touche('quitter');
  assert.ok(!q.ouvert()); assert.equal(jour(q.a), null); assert.equal(couper(q, '2026-12-28T09:10:00').a.x('Player.reprise'), null);
});
test('croix sans rien de fait : la séance se ferme sans poser de question', () => {
  const s = seance('pushup'); s.touche('close'); assert.ok(!s.ouvert());
});
test('séries partielles : la série en cours compte dès une répétition, un seul côté ne compte pas', () => {
  const s = seance('pushup'), un = s.a.x('Player.active.r.one'), reps = s.a.x('Player.active.r.reps');
  s.touche('next'); s.touche('fini'); s.touche('next'); s.a.x(`Player._skip(${un * 2.2})`); s.touche('close'); s.touche('garder');
  assert.deepEqual(jour(s.a).sets, [reps, 2]);
  const c = seance('lunge'); c.touche('next'); c.touche('fini'); c.touche('close');
  assert.ok(!c.el.innerHTML.includes('Enregistrer')); assert.ok(c.el.innerHTML.includes('Quitter sans enregistrer')); c.touche('reprendre');
  c.touche('next'); c.a.x('Player._skip(Player.active.r.one * 3.2)'); c.touche('close'); c.touche('garder'); assert.deepEqual(jour(c.a).sets, [3]);
  const m = seance('mob'); m.touche('next'); m.a.x('Player._skip(12)'); m.touche('next'); m.touche('close'); m.touche('garder'); assert.deepEqual(jour(m.a).sets, [12]);
});
// Dose d'un exercice dans un rythme imposé, comme le fait une semaine adaptée.
const auRythme = (a, x, ry, d = 'ymd()') => a.json(`withOv(mondayOf(${d}), { ex: { ${x}: { rythme: '${ry}' } } }, () => rx('${x}', ${d}))`);
test('dips : jamais de pause en bas, et le programme enregistré ne bouge pas', () => {
  const a = pret(); a.x("Store.set(s => { s.prog.dips = { lvl: 1, reps: 10, slow: 1 }; })"); const prog = a.json('S().prog');
  for (const ry of ['controle', 'regulier', 'dynamique', 'lent', 'pause']) assert.ok(auRythme(a, 'dips', ry).ph.every(p => p[2] !== p[3]), ry);
  assert.deepEqual(auRythme(a, 'dips', 'controle').ph, [['Descends', 4, 0, 1], ['Pousse', 1.5, 1, 0]]);
  const p = auRythme(a, 'dips', 'pause'), r = auRythme(a, 'dips', 'regulier'); assert.equal(p.cle, 'regulier'); assert.deepEqual([p.ph, p.reps, p.rest], [r.ph, r.reps, r.rest]);
  // Douze semaines du programme, et non une semaine adaptée.
  const J = a.json("Array.from({ length: 84 }, (_, i) => addD(S().start, i)).filter(d => blocs(d).includes('dips')).map(d => rx('dips', d))"); assert.ok(J.length > 12);
  for (const q of J) { assert.notEqual(q.cle, 'pause'); assert.ok(!q.ph.some(p => p[0] === 'Tiens')); }
  assert.ok(auRythme(a, 'pikeup', 'pause').ph.some(p => p[0] === 'Tiens' && p[1] === 2), 'les autres exercices gardent leur pause');
  assert.doesNotMatch(auRythme(a, 'dips', 'controle').ry.d, /3 s et courte pause/, 'la fiche n’annonce pas une pause qui n’existe pas');
  assert.match(a.x('JSON.stringify(SRC)'), /36293792/);
  assert.deepEqual(a.json('S().prog'), prog);
});
test('dips : l’IA sait quels rythmes éviter, et une ancienne semaine adaptée avec une pause reste lisible', () => {
  const a = pret(), lun = '2027-01-04', m = `'${lun}'`;
  assert.match(a.x(`Coach.recap('2026-12-28', ${m})`), /- dips : .*sans le rythme pause/);
  const base = a.json(`Coach.base(${m})`), lire = ry => { a.c.t = JSON.stringify({ ...base, exercices: { dips: { rythme: ry } } }); return a.json(`Coach.read(t, ${m})`); };
  assert.match(lire('pause').err.join(), /rythme inconnu/); assert.equal(lire('controle').err, undefined);
  a.x(`Store.set(s => { s.sem[${m}] = { ex: { dips: { rythme: 'pause' } } }; })`); assert.equal(a.x(`rx('dips', ${m}).cle`), 'regulier');
});
test('dips commencés avec une pause, avant la mise à jour : la séance reprend telle quelle', () => {
  const s = seance('dips'); s.touche('next'); s.touche('fini'); const k = 'workout.seance', g = JSON.parse(s.a.disque[k]);
  Object.assign(g.s.r, { cle: 'pause', reps: 4, one: 6, ph: [['Descends', 3, 0, 1], ['Tiens', 2, 1, 1], ['Pousse', 1, 1, 0]] }); s.a.disque[k] = JSON.stringify(g);
  const b = couper(s, '2026-12-28T09:20:00'); b.a.x('Player.reprendre()'); const r = pas(b.a).r; assert.deepEqual([r.cle, r.reps, r.ph.length], ['pause', 4, 3]);
  b.finir(); ressenti(b, 'good'); assert.equal(jour(b.a).ry, 'pause');
});
test('burpees : 4 s par répétition dans la démonstration, même dose et même progression', () => {
  const a = pret(); a.x("Store.set(s => { s.prog.burpee = { lvl: 1, reps: 0, slow: 0 }; })");
  assert.equal(Math.round(a.x('EXO.burpee.ph.reduce((t, p) => t + p[1], 0)') * 10) / 10, 4);
  const r = a.json("rx('burpee')"); assert.deepEqual([r.lvl, r.on, r.off], [1, 30, 30]); assert.deepEqual(a.json("prog('burpee')"), { lvl: 1, reps: 0, slow: 0 });
  // Le mouvement passe toujours par les mêmes positions : les images calculées servent telles quelles.
  assert.deepEqual(a.json('EXO.burpee.ph.map(p => [p[2], p[3]])'), [[1, 2], [2, 4], [4, 2], [2, 1], [1, 0], [0, 1]]);
  assert.match(a.x('JSON.stringify(SRC)'), /31666896/);
});
test('relevés de genoux, relevés de jambes et superman : jamais en dynamique, à répétitions égales', () => {
  const a = pret(), prog = a.json('S().prog');
  for (const x of ['knee', 'legraise', 'superman']) {
    const v = auRythme(a, x, 'dynamique'), r = auRythme(a, x, 'regulier'); assert.equal(v.cle, 'regulier', x); assert.deepEqual([v.ph, v.reps, v.rest], [r.ph, r.reps, r.rest], x);
    assert.ok(auRythme(a, x, 'pause').ph.some(p => p[2] === p[3] && p[1] === 2), x + ' garde sa pause');
    assert.deepEqual(a.json(`Array.from({ length: 84 }, (_, i) => rx('${x}', addD(S().start, i)).cle)`).filter(c => c === 'dynamique'), []);
    assert.match(a.x("Coach.recap('2026-12-28', '2027-01-04')"), new RegExp(`- ${x} : .*sans le rythme dynamique`));
  }
  for (const x of ['deadbug', 'pushup']) assert.equal(auRythme(a, x, 'dynamique').cle, 'dynamique');
  assert.deepEqual(a.json('S().prog'), prog); assert.match(a.x('JSON.stringify(SRC)'), /25111163/);
});
test('chaise et gainage : la fiche prévient que la tension monte, avec sa source', () => {
  const a = pret(); for (const x of ['wallsit', 'plank']) assert.match(a.x(`EXO.${x}.err`), /fait monter la tension.*avis médical/, x);
  assert.match(a.x('JSON.stringify(SRC)'), /41252651/); assert.deepEqual(a.json("['wallsit', 'plank'].map(x => [EXO[x].lo, EXO[x].hi, EXO[x].start])"), [[20, 90, 30], [20, 75, 30]]);
});
test('rythmes et phases : les textes disent ce que l’application fait, et les études de 2025 sont citées', () => {
  const a = pret(), e = a.x('JSON.stringify(SRC)'); assert.doesNotMatch(a.x('RYTHMES.pause.d'), /plus dur/); assert.match(a.x('RYTHMES.pause.d'), /mi-répétition/);
  assert.doesNotMatch(a.x('PHASES[2].d'), /Même volume/); assert.match(a.x('PHASES[2].d'), /15 à 20 % de répétitions en moins/);
  assert.deepEqual(a.json("PHASES[2].ry.map(k => Math.round(100 - RYTHMES[k].k * 100))").sort(), [15, 20]);
  assert.match(e, /42709703/); assert.match(e, /40692176/); assert.doesNotMatch(e, /paraît la plus favorable/);
});
test('application fermée en pleine séance : reprise le jour même, à la même étape et à la même dose', () => {
  const s = seance('pushup'); s.touche('next'); s.touche('fini'); s.touche('minus'); s.touche('next');
  const av = pas(s.a); s.a.x('Store.set(s => { s.prog.pushup = { lvl: 2, reps: 5, slow: 0 }; s.eq = { calme: true }; }); Store.edit(ymd(), D => { D.court = 1; D.som = 0; })');
  const b = couper(s, '2026-12-28T11:00:00'); assert.ok(b.a.x('!!Player.reprise')); assert.match(b.vue(), /data-a="reprise"/);
  b.a.x('Player.reprendre()'); const ap = pas(b.a);
  assert.deepEqual([ap.i, ap.log, ap.spent, ap.x, ap.id], [av.i, av.log, av.spent, av.x, av.id]);
  assert.deepEqual(ap.r, av.r); b.finir(); ressenti(b, 'good');
  assert.equal(jour(b.a).lvl, av.r.lvl); assert.equal(b.a.x('Player.reprise'), null);
  // Repos dépassé depuis longtemps : il reste dix secondes avant la série suivante.
  const p = seance('pushup'); p.touche('next'); p.touche('fini'); const w = couper(p, '2026-12-28T12:00:00'); w.a.x('Player.reprendre()'); assert.equal(pas(w.a).dur - pas(w.a).el, 10);
  // Cardio : la cadence des tours revient aussi.
  const c = seance('rope'); c.touche('next'); c.a.x('Player._skip(20)'); c.touche('next'); const r = couper(c, '2026-12-28T09:01:00'); r.a.x('Player.reprendre()'); r.touche('next'); r.finir();
});
test('application fermée : le lendemain, bloc coché ou mémoire abîmée, aucune reprise', () => {
  const s = seance('pushup'); s.touche('next'); s.touche('fini');
  assert.equal(couper(s, '2026-12-29T07:00:00').a.x('Player.reprise'), null);
  const b = couper(s, '2026-12-28T10:00:00'); b.a.x("saveWork(ymd(), 'essai', 'pushup', [9], null, 60)"); assert.equal(b.a.x('Player.reprise'), null); b.a.x('Player.reprendre()'); assert.ok(!b.ouvert());
  const cle = 'workout.seance', bon = s.a.disque[cle], casse = f => { const o = JSON.parse(bon); f(o.s); return JSON.stringify(o); };
  for (const t of ['{', '[]', '{"s":4}', '{"s":{}}', casse(q => { q.x = 'inconnu'; }), casse(q => { q.i = 99; }), casse(q => { q.i = -1; }), casse(q => { q.log = [1]; }), casse(q => { q.log[0] = '<b>'; }), casse(q => { q.r = null; }), casse(q => { delete q.r.reps; })]) {
    s.a.disque[cle] = t; const c = couper(s, '2026-12-28T10:00:00'); assert.equal(c.a.x('Player.reprise'), null, t); assert.doesNotMatch(c.vue(), /data-a="reprise"/);
  }
  const p = seance('pushup'); p.a.c.plein = true; p.touche('next'); p.touche('fini'); p.finir(); ressenti(p, 'good'); assert.ok(jour(p.a));
  const e = seance('pushup'); e.touche('next'); e.touche('fini'); e.a.x("Player.oublier()"); assert.equal(couper(e, '2026-12-28T10:00:00').a.x('Player.reprise'), null);
});
test('application fermée sur l’écran de ressenti : les séries et leurs corrections reviennent', () => {
  const s = seance('pushup'); s.touche('next'); while (s.a.x('!!Player.active')) s.touche(s.a.x("Player.active.i % 2") ? 'fini' : 'next');
  s.el.ecoute.click({ target: { closest: q => q === '[data-p]' ? { dataset: { p: 'minus', i: '0' } } : null } });
  const b = couper(s, '2026-12-28T10:00:00'); b.a.x('Player.reprendre()'); assert.match(b.el.innerHTML, /Comment c’était/); ressenti(b, 'good');
  const l = jour(b.a).sets; assert.equal(l[0], l[1] - 1);
});
test('séance à plusieurs blocs interrompue : la suite est gardée, sans les blocs cochés entre-temps', () => {
  const s = seance('pushup'); s.touche('close');
  s.a.x("Player.open(ymd(), 'u1', 'pushup', null, { series: 1, suite: [{ d: ymd(), id: 'u2', x: 'goblet', series: 1 }, { d: ymd(), id: 'u3', x: 'row', series: 2 }, { d: ymd(), id: 'u4', x: 'plank', series: 1 }] })");
  s.finir(); ressenti(s, 'good'); // le deuxième bloc s'ouvre, rien n'y est encore fait
  const b = couper(s, '2026-12-28T09:10:00'); b.a.x("saveWork(ymd(), 'u3', 'row', [8], null, 60); Player.reprendre()");
  assert.match(couper(s, '2026-12-28T09:10:00').arret(), /Rien n’est encore fait/);
  assert.equal(pas(b.a).x, 'goblet'); assert.equal(pas(b.a).r.sets, 1); b.finir(); ressenti(b, 'good'); assert.equal(pas(b.a).x, 'plank');
});
test('autre séance lancée pendant qu’une attend : les séries en attente sont enregistrées, pas perdues', () => {
  const s = seance('pushup'); s.touche('next'); s.touche('fini'); const b = couper(s, '2026-12-28T09:10:00');
  b.a.x("App.toast = () => {}; Player.open(ymd(), 'autre', 'goblet')"); b.touche('close'); assert.ok(b.a.x('!!Player.reprise'), 'rien de fait : la première attend toujours');
  b.a.x("Player.open(ymd(), 'autre', 'goblet')"); b.touche('next'); b.touche('fini'); assert.equal(jour(b.a).sets.length, 1); assert.equal(b.a.x('Player.active.id'), 'autre');
  const c = couper(s, '2026-12-28T09:10:00'); c.a.x("Player.open(ymd(), 'essai', 'pushup')"); assert.equal(pas(c.a).i, 2, 'le même bloc reprend où il en était');
});
test('pause entre deux blocs : même muscle ou après le cardio, jamais avant la mobilité', () => {
  const a = pret(), p = (x, y) => a.x(`pauseEntre(rx('${x}'), '${y}')`);
  assert.equal(p('pushup', 'dips'), a.x("rx('pushup').rest")); assert.ok(p('pushup', 'dips') > 0);
  assert.equal(p('bicycle', 'plank'), a.x("rx('bicycle').off"), 'intervalle hors cardio');
  assert.equal(p('rope', 'pushup'), 60); assert.equal(p('burpee', 'rope'), 60);
  for (const [x, y] of [['pushup', 'row'], ['pushup', 'mob'], ['rope', 'mob'], ['mob', 'pushup'], ['calf', 'hang'], ['pushup', 'rope']]) assert.equal(p(x, y), 0, x + ' puis ' + y);
});
test('pause entre deux blocs : affichée après le ressenti, passée, allongée, reprise après une fermeture', () => {
  const ouvrir = (x, y) => { const s = seance('pushup'); s.touche('close'); s.a.x(`globalThis.voix = []; Voix.dire = t => voix.push(t); Voix.preparer = () => ({ then: f => f() }); Store.set(s => { s.chauf = true; });
    Player.open(ymd(), 'u1', '${x}', null, { series: 1, suite: [{ d: ymd(), id: 'u2', x: '${y}', series: 1 }] })`); s.finir(); ressenti(s, 'good'); return s; };
  const s = ouvrir('pushup', 'dips'), nom = s.a.x("variante(EXO.dips, rx('dips').lvl).n"); assert.match(s.el.className, /pl-rest/);
  assert.ok(s.el.innerHTML.includes(nom)); assert.match(s.el.innerHTML, /Passer la pause/); assert.match(s.el.innerHTML, /data-p="more"/);
  const dit = s.a.json('voix').pop(); assert.match(dit, /^Pause, \d+ secondes\. Ensuite : /); assert.ok(dit.includes(s.a.x('EXO.dips.n')));
  assert.equal(s.a.json('Player.active.o.chauffe').length, 0, 'pas d’échauffement en plus de la pause');
  s.touche('more'); const dur = pas(s.a).dur; assert.equal(dur, s.a.x("rx('pushup').rest") + 15);
  const b = couper(s, '2026-12-28T09:00:20'); b.a.x('Player.reprendre()'); const q = pas(b.a); assert.equal(q.x, 'dips'); assert.equal(q.dur, dur); assert.equal(q.el, 20, 'le temps passé hors de l’application compte');
  s.touche('next'); assert.match(s.el.className, /pl-prep/); s.finir(); assert.equal(pas(s.a), null);
  for (const [x, y] of [['pushup', 'row'], ['rope', 'mob']]) assert.match(ouvrir(x, y).el.className, /pl-prep/, x + ' puis ' + y);
  const z = ouvrir('pushup', 'dips'); z.touche('close'); assert.ok(!z.ouvert());
});
test('« J’ai 5 minutes » : la durée compte les pauses et reste dans le temps choisi', () => {
  const a = pret(); let pauses = 0;
  for (const min of [3, 5, 10, 15, 20, 30]) for (const zone of ['', 'haut', 'bas', 'tronc', 'souffle']) for (let tour = 0; tour < 12; tour++) {
    const l = a.json(`Eclair.propose(${min}, { zone: '${zone}', tour: ${tour} }).map(p => ({ sec: p.r.sec, x: p.x }))`), e = `Eclair.propose(${min}, { zone: '${zone}', tour: ${tour} }).map(p => p.r)`;
    const t = a.x(`Eclair.total(${e})`), p = a.x(`(l => l.reduce((n, r, i) => n + (i ? pauseEntre(l[i - 1], r.x) : 0), 0))(${e})`); pauses += p;
    assert.equal(t, l.reduce((n, r) => n + r.sec + 20, 0) + p); assert.ok(!l.length || a.x(`mins(${t})`) <= min, `${min} min ${zone} ${tour} : ${t} s`);
  }
  assert.ok(pauses > 0);
});
test('réunion : aucun bloc dedans, et chacun garde son créneau', () => {
  const a = pret(); a.x('Store.set(s => { s.reu = [{ d: addD(ymd(), 1), a: 600, b: 780 }]; })');
  const W = a.json("plan(addD(ymd(), 1)).filter(s => s.type === 'work').map(s => [s.time, s.time + duree(s)])");
  assert.equal(W.length, 5);
  for (const [x, y] of W) assert.ok(y <= 600 || x >= 780, `${x}-${y}`);
  for (let i = 1; i < W.length; i++) assert.ok(W[i][0] >= W[i - 1][1]);
});

test('agenda : l’heure reste juste le jour du changement d’heure', () => {
  const a = pret('2027-03-26T09:00:00');
  a.x("Agenda.garder({ on: true, l: [{ a: +new Date('2027-03-28T10:00'), b: +new Date('2027-03-28T11:00') }, { a: +new Date('2027-03-27T23:00'), b: +new Date('2027-03-28T01:00') }] })");
  assert.deepEqual(a.json("Agenda.jour('2027-03-28')"), [[0, 60], [600, 660]]);
});

test('bloc en retard : replacé aujourd’hui, puis reporté', () => {
  const a = pret('2026-12-28T08:00:00'); a.avancer('2026-12-28T11:00:00'); a.x('App.render()');
  const b0 = a.json("plan(ymd()).find(s => s.id === 'b0')"); assert.equal(b0.cause, 'tard'); assert.ok(b0.time > 660);
  a.avancer('2026-12-28T22:30:00'); a.x('App.render()');
  assert.ok(a.x("Object.keys(Store.day(ymd()).rpt || {}).length") > 0);
});

// Jour commencé à 8 h ; `heure` : heure fixée à la main pour b0, puis premier passage en retard à 11 h 30.
const retardB0 = heure => {
  const a = pret('2026-12-28T08:00:00'), fixer = m => a.x(`Store.edit(ymd(), D => { (D.shift = D.shift || {}).b0 = ${m}; })`), b0 = () => a.json("plan(ymd()).find(s => s.id === 'b0')"), origine = b0().time;
  const passer = h => { const avant = b0().time; a.avancer('2026-12-28T' + h); a.x('Orga.passe()'); return b0().time !== avant; };
  if (heure) fixer(heure); assert.ok(passer('11:30:00')); assert.equal(b0().cause, 'tard');
  return { a, b0, fixer, passer, origine, annuler: () => a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: 'orgnon' } }) } }) };
};
test('planning d’origine : l’heure fixée à la main revient, même après deux déplacements ou un report', () => {
  const un = retardB0(600); un.annuler(); assert.equal(un.b0().time, 600);
  const deux = retardB0(600); assert.ok(deux.passer('14:30:00')); deux.annuler(); assert.equal(deux.b0().time, 600);
  const trois = retardB0(600); trois.passer('22:30:00'); assert.ok(trois.b0().rpt); trois.annuler(); assert.equal(trois.b0().time, 600); assert.ok(!trois.b0().rpt);
});
test('planning d’origine : la dernière heure fixée à la main l’emporte', () => {
  const a = retardB0(600); a.fixer(800); a.annuler(); assert.equal(a.b0().time, 800);
  const b = retardB0(600); b.fixer(800); assert.ok(b.passer('15:00:00')); b.annuler(); assert.equal(b.b0().time, 800);
});
test('planning d’origine : sans heure fixée, ou jour déplacé par une ancienne version, l’heure prévue par l’application', () => {
  const a = retardB0(); a.annuler(); assert.equal(a.b0().time, a.origine);
  const b = retardB0(600); b.a.x('Store.edit(ymd(), D => { D.org = { t: D.org.t, n: D.org.n }; })'); b.annuler(); assert.equal(b.b0().time, b.origine);
  const c = retardB0(); c.a.x('Store.edit(ymd(), D => { D.org = { t: D.org.t, n: D.org.n }; })'); c.fixer(800); assert.ok(c.passer('15:00:00')); c.annuler(); assert.equal(c.b0().time, 800);
});

test('bloc déplacé : tous les écrans citent l’heure fixée à la main, sinon l’heure d’origine', () => {
  const textes = r => { r.a.x('App.render()'); return [r.a.x("Orga.changements(ymd()).join(' ')"), r.a.x("document.querySelector('#view').innerHTML")]; };
  const dit = (r, h) => { const H = r.a.x(`hm(${h})`), [change, vue] = textes(r); assert.equal(r.b0().prevu, h); assert.ok(change.includes(`au lieu de ${H}, pas fait`), change); assert.ok(vue.includes(`éplacé de ${H}`), H); };
  const a = retardB0(600); dit(a, 600); assert.ok(a.passer('14:30:00')); dit(a, 600);
  const c = retardB0(600); c.fixer(800); assert.equal(c.b0().prevu, undefined); assert.ok(c.passer('15:00:00')); dit(c, 800);
  const b = retardB0(); dit(b, b.origine); assert.ok(b.passer('14:30:00')); dit(b, b.origine);
});

// Touche « Dans 30 min » puis « Annuler » sur un bloc du jour.
const reporterPuisAnnuler = (a, id) => {
  const bloc = () => a.json(`plan(ymd()).find(s => s.id === '${id}')`), avant = bloc();
  a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: 'later', id, d: a.x('ymd()'), m: '30' } }) } });
  assert.equal(bloc().time, Math.max(a.x('nowM()'), avant.time) + 30);
  a.c.document.querySelector('#toast').querySelector('button').onclick(); assert.deepEqual(bloc(), avant);
};
test('report annulé : le bloc placé automatiquement s’écarte encore d’une réunion', () => {
  const a = pret('2026-12-28T08:00:00'), t = a.x("plan(ymd()).find(s => s.id === 'b2').time"); reporterPuisAnnuler(a, 'b2');
  a.x(`Orga.reunion({ d: ymd(), a: ${t}, b: ${t} + 60 })`);
  const b = a.json("plan(ymd()).find(s => s.id === 'b2')"), fin = b.time + a.x("duree(plan(ymd()).find(s => s.id === 'b2'))");
  assert.ok(fin <= t || b.time >= t + 60, `${b.time}-${fin}`); assert.equal(b.cause, 'rdv'); assert.equal(b.prevu, t);
});
test('report annulé : l’heure fixée à la main revient', () => {
  const a = pret('2026-12-28T08:00:00'); a.x("Store.edit(ymd(), D => { D.shift = { b2: 700 }; })"); reporterPuisAnnuler(a, 'b2');
  assert.equal(a.x("Store.day(ymd()).shift.b2"), 700);
});
test('report annulé : un bloc déplacé pour retard ou réunion garde son heure d’origine et sa raison', () => {
  const a = pret('2026-12-28T08:00:00'); a.avancer('2026-12-28T11:00:00'); a.x('App.render()');
  assert.equal(a.x("plan(ymd()).find(s => s.id === 'b0').cause"), 'tard'); reporterPuisAnnuler(a, 'b0');
  const r = pret('2026-12-28T08:00:00'), t = r.x("plan(ymd()).find(s => s.id === 'b2').time"); r.x(`Orga.reunion({ d: ymd(), a: ${t}, b: ${t} + 60 })`);
  assert.equal(r.x("plan(ymd()).find(s => s.id === 'b2').cause"), 'rdv'); reporterPuisAnnuler(r, 'b2');
});

// Jour 1 : passe les blocs choisis. Jour 2 : premier affichage. `aVenir` : blocs ajoutés à partir d'une date.
const passer = (a, filtre) => a.x(`for (const s of plan(ymd()).filter(s => s.type === 'work' && (${filtre}))) Store.edit(ymd(), D => { (D.skip = D.skip || {})[s.id] = 1; })`);
const lendemain = filtre => { const a = pret('2026-12-28T07:00:00'); passer(a, filtre); a.avancer('2026-12-29T07:00:00'); a.x('Orga.passe()'); return a; };
const aVenir = (a, d) => a.json(`[0, 1, 2, 3, 4].flatMap(i => Store.day(addD('${d}', i)).rep || [])`);

test('bloc passé volontairement : pas replacé le lendemain, un bloc manqué si', () => {
  const [{ id }] = aVenir(lendemain('false'), '2026-12-29'), reste = aVenir(lendemain(`s.id === '${id}'`), '2026-12-29');
  assert.ok(reste.length > 0); assert.ok(reste.every(q => q.id !== id));
  assert.deepEqual(aVenir(lendemain('true'), '2026-12-29'), []);
});

test('bloc déjà replacé puis passé : il ne revient pas', () => {
  const a = lendemain('false'); assert.ok(a.x('plan(ymd()).some(s => s.rep)'));
  const avant = aVenir(a, '2026-12-30'); passer(a, 'true');
  a.avancer('2026-12-30T07:00:00'); a.x('Orga.passe()');
  assert.deepEqual(aVenir(a, '2026-12-30'), avant);
});

// Compte simulé : `docs` est ce qu'il contient, `recu()` livre une lecture, `coupe()` une panne.
const compte = docs => { const z = { docs, claude: { use: async n => n === 'user' ? { id: async () => 'u1' } : { collection: () => ({ doc: k => ({ set: async v => { docs[k] = JSON.parse(JSON.stringify(v)); } }), onSnapshot: (ok, non) => { z.coupe = non; z.recu = () => ok({ metadata: { fromCache: false }, docs: Object.entries(docs).map(([id, v]) => ({ id, data: () => v })) }); } }) } } }; return z; };

test('compte : une connexion en panne n’efface pas ce qui y est plus récent', async () => {
  const ancien = pret(); const memoire = { 'workout.v1': JSON.stringify({ ...JSON.parse(ancien.disque['workout.v1']), synced: true }) };
  const etat = JSON.parse(memoire['workout.v1']).state, h = +new Date('2026-12-28T12:00:00');
  const z = compte({ state: { ...etat, u: h, poids: [...etat.poids, { d: '2026-12-29', v: 74 }] }, 'd-2026-12-28': { u: h, done: { b0: { at: h, x: 'rope', sets: [30], lvl: 0 } }, eau: [{ v: 500, at: 1 }] } });
  const a = app('2026-12-28T15:00:00', { memoire, claude: z.claude }); await new Promise(r => setImmediate(r));
  z.coupe(); a.x('App.render()'); a.x("Store.edit('2026-12-28', D => { D.done.crea = { at: 1 }; })"); z.recu(); await a.x('Store.pump()');
  assert.deepEqual(Object.keys(z.docs['d-2026-12-28'].done).sort(), ['b0', 'crea']);
  assert.equal(z.docs['d-2026-12-28'].eau.length, 1); assert.equal(z.docs.state.poids.length, 2);
});

// Deux appareils déjà synchronisés sur le même compte, avec une pesée commune de la veille. Ils relisent le compte quand le test appelle `lire`.
const deux = async () => {
  const docs = {}, a0 = pret(); a0.x("Store.set(s => { s.poids = [{ d: addD(ymd(), -1), v: 76 }]; s.tour = []; })");
  const ouvrir = async (heure, memoire) => { const z = compte(docs), a = app(heure, { memoire, claude: z.claude }); await new Promise(r => setImmediate(r));
    a.envoyer = async () => { await new Promise(r => setImmediate(r)); await a.x('Store.pump()'); }; a.lire = async h => { a.avancer('2026-12-28T' + h); z.recu(); await a.envoyer(); }; return a; };
  const A = await ouvrir('2026-12-28T09:00:00', a0.disque); await A.lire('09:00:00'); const B = await ouvrir('2026-12-28T09:00:00', a0.disque); await B.lire('09:00:00');
  return { docs, A, B, ouvrir };
};
const fixe = (a, h, s) => { a.avancer('2026-12-28T' + h); a.x(s); }, pesees = a => a.json('S().poids.map(z => z.v)');
const PESER = 'Store.set(s => { s.poids.push({ d: ymd(), v: 74 }); s.tour.push({ d: ymd(), v: 90 }); })', EAU = 'Store.set(s => { s.t.eau = 3000; })', OTER = 'Store.set(s => { s.poids = s.poids.filter(z => z.v !== 76); })';

test('compte : pesée et tour de taille en attente gardés malgré un réglage plus récent ailleurs', async () => {
  for (const ferme of [false, true]) {
    let { A, B, ouvrir } = await deux();
    fixe(B, '10:00:00', PESER); fixe(A, '11:00:00', EAU); await A.envoyer();
    if (ferme) B = await ouvrir('2026-12-28T12:00:00', B.disque); // page fermée avant l'envoi
    await B.lire('12:00:00'); await A.lire('12:00:00');
    for (const a of [A, B]) { assert.deepEqual(pesees(a), [76, 74]); assert.deepEqual(a.json('S().tour.map(z => z.v)'), [90]); assert.equal(a.x('S().t.eau'), 3000); }
  }
});

test('compte : réunir les mesures garde le passé des réglages retenus, sans rien y ajouter', async () => {
  for (const ecrase of [false, true]) { // B relit le compte, ou l'écrase sans l'avoir relu
    const { A, B } = await deux(), hier = s => `Store.set(s => { s.start = addD(ymd(), -7); }); Store.set(s => { ${s} })`;
    fixe(B, '10:00:00', hier('s.t.eau = 1000;') + ';' + PESER); fixe(A, '11:00:00', hier('s.t.eau = 3000; s.t.crea = 0;')); const av = A.json('S().avant || null');
    assert.ok(av && av.length); await A.envoyer(); if (ecrase) { await B.envoyer(); await A.lire('12:00:00'); } await B.lire('12:00:00'); await A.lire('12:00:00');
    for (const a of [A, B]) { assert.deepEqual(a.json('S().avant'), av); assert.deepEqual([a.x('S().t.eau'), a.x('S().t.crea')], [3000, 0]); assert.deepEqual(pesees(a), [76, 74]); }
  }
});

test('compte : une version plus ancienne envoyée par-dessus n’emporte aucune mesure', async () => {
  const { docs, A, B } = await deux();
  fixe(B, '10:00:00', PESER); fixe(A, '11:00:00', EAU + ';Store.set(s => { s.poids.unshift({ d: addD(ymd(), -2), v: 77 }); })');
  await A.envoyer(); await B.envoyer(); // B écrase le compte sans l'avoir relu
  await A.lire('12:00:00'); await B.lire('12:00:00');
  for (const a of [A, B]) { assert.deepEqual(pesees(a), [77, 76, 74]); assert.equal(a.x('S().t.eau'), 3000); }
  const u = docs.state.u; await A.lire('12:00:00'); await B.lire('12:00:00'); assert.equal(docs.state.u, u);
});

test('compte : une pesée supprimée ailleurs ne revient pas', async () => {
  let { A, B } = await deux(); // B a une autre pesée en attente
  fixe(B, '10:00:00', PESER); fixe(A, '11:00:00', OTER); await A.envoyer(); await B.lire('12:00:00'); await A.lire('12:00:00');
  for (const a of [A, B]) assert.deepEqual(pesees(a), [74]);
  ({ A, B } = await deux()); // ajoutée et envoyée par B, puis supprimée sur A
  fixe(B, '10:00:00', PESER); await B.envoyer(); await A.lire('10:30:00'); fixe(A, '11:00:00', 'Store.set(s => { s.poids.pop(); })'); await A.envoyer(); await B.lire('12:00:00');
  for (const a of [A, B]) assert.deepEqual(pesees(a), [76]);
});

test('compte : une suppression ou une correction en attente n’est pas annulée', async () => {
  for (const [s, v] of [[OTER, []], ['Store.set(s => { s.poids[0].v = 75.5; })', [75.5]]]) {
    const { A, B } = await deux();
    fixe(B, '10:00:00', s); fixe(A, '11:00:00', EAU); await A.envoyer(); await B.lire('12:00:00'); await A.lire('12:00:00');
    for (const a of [A, B]) { assert.deepEqual(pesees(a), v); assert.equal(a.x('S().t.eau'), 3000); }
  }
});

// Données de la version précédente : pas de date par valeur, mais la dernière version commune (« lu »).
const ancienne = (a, lu) => { const r = JSON.parse(a.disque['workout.v1']), nu = ({ quand, ...o }) => o; r.state = nu(r.state); for (const d in r.days) r.days[d] = nu(r.days[d]); delete r.lu; return { 'workout.v1': JSON.stringify({ ...r, ...(lu ? { lu } : {}) }) }; };

test('compte : sans version commune enregistrée, aucune mesure n’est perdue', async () => {
  const { A, B, ouvrir } = await deux(); fixe(B, '10:00:00', PESER); fixe(A, '11:00:00', EAU); await A.envoyer();
  const C = await ouvrir('2026-12-28T12:00:00', ancienne(B)); await C.lire('12:00:00'); await A.lire('12:00:00');
  for (const a of [A, C]) assert.deepEqual(pesees(a), [76, 74]);
});

// Mensurations : plusieurs mesures par date, réunies une par une.
const noter = o => `Mesures.noter(ymd(), ${JSON.stringify(o)})`, mens = a => a.json('S().mens'), J = '2026-12-28';
const deuxMens = async o => { const z = await deux(); fixe(z.A, '09:10:00', noter(o)); await z.A.envoyer(); await z.B.lire('09:20:00'); assert.deepEqual(mens(z.B), [{ d: J, ...o }]); return z; };
const reunis = async (A, B, docs, attendu) => {
  await B.lire('12:00:00'); await A.lire('12:00:00'); for (const a of [A, B]) assert.deepEqual(mens(a), attendu);
  const avant = JSON.stringify(docs.state); for (const h of ['12:01:00', '12:02:00']) { await B.lire(h); await A.lire(h); } assert.equal(JSON.stringify(docs.state), avant, 'plus aucun renvoi');
};

test('compte : mensuration en attente gardée malgré un réglage plus récent ailleurs', async () => {
  const { docs, A, B } = await deux(); fixe(B, '10:00:00', noter({ bras: 35 })); fixe(A, '11:00:00', EAU); await A.envoyer();
  await reunis(A, B, docs, [{ d: J, bras: 35 }]); for (const a of [A, B]) assert.equal(a.x('S().t.eau'), 3000);
});

test('compte : deux mensurations du même jour sont réunies, et une correction suit à côté d’un ajout', async () => {
  for (const ecrase of [false, true]) { // B relit le compte, ou l'écrase sans l'avoir relu
    const { docs, A, B } = await deux(); fixe(B, '10:00:00', noter({ cuisse: 55 })); fixe(A, '11:00:00', noter({ bras: 35 })); await A.envoyer(); if (ecrase) { await B.envoyer(); await A.lire('11:30:00'); }
    await reunis(A, B, docs, [{ d: J, bras: 35, cuisse: 55 }]);
  }
  const { docs, A, B } = await deuxMens({ bras: 35 }); fixe(B, '10:00:00', noter({ bras: 36 })); fixe(A, '11:00:00', noter({ cuisse: 55 })); await A.envoyer();
  await reunis(A, B, docs, [{ d: J, bras: 36, cuisse: 55 }]);
});

test('compte : une mensuration supprimée ne revient pas, et une entrée vidée disparaît', async () => {
  const VIDER = 'Store.set(s => { s.mens = []; })';
  let { docs, A, B } = await deuxMens({ bras: 35, cuisse: 55 }); fixe(A, '11:00:00', VIDER); await A.envoyer(); await reunis(A, B, docs, []);
  ({ docs, A, B } = await deuxMens({ bras: 35 })); fixe(B, '10:00:00', VIDER); fixe(A, '11:00:00', EAU); await A.envoyer(); await reunis(A, B, docs, []); // suppression en attente
  ({ docs, A, B } = await deuxMens({ bras: 35 })); fixe(B, '10:00:00', noter({ cuisse: 55 })); fixe(A, '11:00:00', VIDER); await A.envoyer(); await reunis(A, B, docs, [{ d: J, cuisse: 55 }]);
});

test('compte : l’ordre de saisie des mensurations ne provoque aucun renvoi', async () => {
  const { docs, A, B } = await deuxMens({ cuisse: 55, bras: 35 }), u = docs.state.u;
  await reunis(A, B, docs, [{ d: J, bras: 35, cuisse: 55 }]); assert.equal(docs.state.u, u);
});

test('compte : mensurations gardées avec les données d’une version précédente', async () => {
  const { docs, A, B, ouvrir } = await deuxMens({ bras: 35 }); fixe(B, '10:00:00', noter({ cuisse: 55 })); fixe(A, '11:00:00', noter({ hanches: 95 })); await A.envoyer();
  const C = await ouvrir('2026-12-28T12:00:00', ancienne(B, { u: +new Date('2026-12-28T09:10:00'), poids: B.json('S().poids'), tour: [] })); // version commune enregistrée sans les mensurations
  await reunis(A, C, docs, [{ d: J, bras: 35, cuisse: 55, hanches: 95 }]);
  const z = await deux(); fixe(z.B, '10:00:00', 'Store.set(s => { delete s.mens; })'); fixe(z.A, '11:00:00', noter({ bras: 35 })); await z.A.envoyer(); await reunis(z.A, z.B, z.docs, [{ d: J, bras: 35 }]);
});

test('compte : « Tout effacer » vide les mensurations partout, et annuler une suppression ne retire pas une mesure reçue entre-temps', async () => {
  const toucher = async (a, action, d) => { a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: action, d } }) } }); await new Promise(r => setImmediate(r)); };
  let { docs, A, B } = await deuxMens({ bras: 35 }); B.avancer('2026-12-28T11:00:00'); await toucher(B, 'reset2'); await B.envoyer(); await A.lire('11:30:00'); await reunis(A, B, docs, []);
  ({ docs, A, B } = await deuxMens({ bras: 35 })); B.avancer('2026-12-28T11:00:00'); await toucher(B, 'mensdel', J); assert.deepEqual(mens(B), []); await B.envoyer();
  await A.lire('11:00:01'); fixe(A, '11:00:02', noter({ cuisse: 55 })); await A.envoyer(); await B.lire('11:00:03');
  B.avancer('2026-12-28T11:00:04'); B.x("document.querySelector('#toast').querySelector('button')").onclick(); await B.envoyer(); await A.lire('11:30:00');
  await reunis(A, B, docs, [{ d: J, bras: 35, cuisse: 55 }]);
});

test('compte : une mesure corrigée ou supprimée, envoyée sans avoir relu le compte, n’est pas annulée', async () => {
  const PREMIER = `Store.set(s => { s.tour = [{ d: addD(ymd(), -1), v: 92 }]; });${noter({ bras: 35 })}`, valeurs = a => [pesees(a), a.json('S().tour.map(z => z.v)'), a.json('S().mens.map(z => z.bras)')];
  for (const [s, attendu] of [['s.poids[0].v = 73; s.tour[0].v = 90; s.mens[0].bras = 36;', [[73], [90], [36]]], ['s.poids = []; s.tour = []; s.mens = [];', [[], [], []]]])
    for (const ordre of ['AB', 'BA']) for (const encore of [false, true]) {
      const { docs, A, B } = await deux(), lire = async h => { for (const n of ordre) await ({ A, B })[n].lire(h); };
      fixe(A, '09:10:00', PREMIER); await A.envoyer(); await B.lire('09:20:00'); await A.lire('09:20:00');
      fixe(B, '10:00:00', `Store.set(s => { ${s} })`); fixe(A, '11:00:00', EAU); await A.envoyer(); await B.envoyer(); // B écrase le compte sans l'avoir relu
      if (encore) { fixe(B, '11:10:00', 'Store.set(s => { s.pause = 90; })'); await B.envoyer(); }
      await lire('12:00:00'); await lire('12:01:00');
      for (const a of [A, B]) { assert.deepEqual(valeurs(a), attendu); if (!encore) assert.equal(a.x('S().t.eau'), 3000); }
      const fin = JSON.stringify(docs); await lire('12:02:00'); assert.equal(JSON.stringify(docs), fin, 'plus aucun renvoi');
    }
});

test('compte : correction, ajout et suppression en attente dans les données d’une version précédente', async () => {
  for (const [s, v] of [['s.poids[0].v = 73;', [73]], ['s.poids.push({ d: ymd(), v: 74 });', [76, 74]], ['s.poids = [];', []]]) {
    const { docs, A, B, ouvrir } = await deux(), { u, poids, tour, mens } = B.json('S()');
    fixe(B, '10:00:00', `Store.set(s => { ${s} })`); fixe(A, '11:00:00', EAU); await A.envoyer(); delete docs.state.quand;
    const C = await ouvrir('2026-12-28T12:00:00', ancienne(B, { u, poids, tour, mens })); await C.lire('12:00:00'); await A.lire('12:00:00');
    for (const a of [A, C]) { assert.deepEqual(pesees(a), v); assert.equal(a.x('S().t.eau'), 3000); }
  }
  const { docs, A, B, ouvrir } = await deux(), { u, poids, tour, mens } = B.json('S()'); // supprimée ailleurs par une version précédente
  fixe(A, '11:00:00', OTER); await A.envoyer(); delete docs.state.quand;
  const C = await ouvrir('2026-12-28T12:00:00', ancienne(B, { u, poids, tour, mens })); await C.lire('12:00:00'); assert.deepEqual(pesees(C), []);
});

// Journées et tests de niveau : B a une saisie en attente, A enregistre ensuite. Chaque cas est joué en relisant ou non le compte avant l'envoi, page fermée ou non, dans les deux ordres.
const journee = a => a.json(`Store.day('${J}')`), EAU250 = 'Store.edit(ymd(), D => { (D.eau = D.eau || []).push({ v: 250, at: Date.now() }); })', BLOC = "saveWork(ymd(), 'b1', 'pushup', [10, 9], 'good', 60)";
const partout = async (avant, enB, enA, verifier) => {
  for (const ecrase of [false, true]) for (const ferme of [false, true]) for (const ordre of ['AB', 'BA']) {
    let { docs, A, B, ouvrir } = await deux(); if (avant) { fixe(A, '09:10:00', avant); await A.envoyer(); await B.lire('09:20:00'); await A.lire('09:20:00'); }
    fixe(B, '10:00:00', enB); fixe(A, '11:00:00', enA); await A.envoyer(); if (ecrase) await B.envoyer();
    if (ferme) B = await ouvrir('2026-12-28T11:30:00', B.disque);
    for (const h of ['12:00:00', '12:01:00']) for (const n of ordre) await ({ A, B })[n].lire(h);
    for (const a of [A, B]) verifier(a);
    const fin = JSON.stringify(docs); for (const a of [B, A]) await a.lire('12:02:00'); assert.equal(JSON.stringify(docs), fin, 'plus aucun renvoi');
  }
};

test('compte : test de niveau en attente gardé, avec son effet sur le programme, malgré un réglage changé ailleurs', async () => {
  const TEST = 'Store.set(s => { const c = { pushup: 20 }; s.tests.push({ d: ymd(), ...c }); s.cal = { ...s.cal, ...c, d: ymd() }; Bilan.regler(s.prog, c); })';
  const t = app(); t.x(PROFIL); t.x(TEST); const niveau = t.json('S().prog.pushup'); assert.ok(niveau);
  await partout('', TEST, EAU, a => { assert.deepEqual(a.json('S().tests'), [{ d: J, pushup: 20 }]); assert.deepEqual(a.json('S().prog.pushup'), niveau); assert.deepEqual(a.json('S().cal'), { pushup: 20, d: J }); assert.equal(a.x('S().t.eau'), 3000); });
  await partout('', TEST, 'Store.set(s => { s.tests.push({ d: ymd(), plank: 60 }); })', a => assert.deepEqual(a.json('S().tests'), [{ d: J, plank: 60, pushup: 20 }])); // deux tests du même jour
});

test('compte : bloc en attente et eau ajoutée ailleurs le même jour, réunis une seule fois', async () => {
  await partout(EAU250, BLOC, EAU250, a => { const D = journee(a); assert.equal(D.done.b1.x, 'pushup'); assert.deepEqual(D.eau.map(z => z.v), [250, 250]); });
  await partout('', EAU250 + ';Store.edit(ymd(), D => { D.som = 2; D.food = [{ n: "Œuf", g: 6, at: 1 }]; })', EAU250, a => { const D = journee(a); assert.equal(D.eau.length, 2); assert.equal(D.som, 2); assert.equal(D.food.length, 1); });
});

test('compte : une action décochée ou une saisie retirée ne revient pas', async () => {
  const sans = a => { const D = journee(a); assert.ok(!('b1' in D.done)); assert.ok(D.done.crea); assert.deepEqual((D.eau || []).length, 0); };
  const RETIRER = "undo(ymd(), 'b1'); Store.edit(ymd(), D => { D.eau.pop(); })", AUTRE = 'Store.edit(ymd(), D => { D.done.crea = { at: 1 }; })';
  await partout(BLOC + ';' + EAU250, RETIRER, AUTRE, sans); await partout(BLOC + ';' + EAU250, AUTRE, RETIRER, sans);
  await partout(BLOC, "undo(ymd(), 'b1')", 'Store.edit(ymd(), D => {})', a => assert.deepEqual(journee(a).done, {}));
});

test('compte : « Tout effacer » et une restauration l’emportent sur les journées reçues avant', async () => {
  const VIDER = 'for (const d in Store.days) Store.edit(d, D => { for (const k in D) delete D[k]; D.done = {}; })';
  await partout(BLOC + ';' + EAU250, EAU, VIDER, a => assert.deepEqual([journee(a).done, journee(a).eau], [{}, undefined]));
  await partout(BLOC + ';globalThis.copie = Sauve.texte()', EAU, `Store.edit(ymd(), D => { delete D.done.b1; }); ${EAU250}; Sauve.restaurer(Sauve.lire(copie))`, a => { assert.ok(journee(a).done.b1); assert.equal(journee(a).eau, undefined); });
});

test('compte : premier contact d’un appareil déjà rempli, tout est réuni et le programme du compte reste', async () => {
  const { docs, A, ouvrir } = await deux(); fixe(A, '09:10:00', BLOC + ';' + EAU250 + ';Store.set(s => { s.prog.pullup = { lvl: 1, reps: 7, slow: 0 }; s.tests.push({ d: ymd(), pullup: 9 }); })'); await A.envoyer();
  const neuf = pret('2026-12-28T10:00:00'); neuf.x('Store.set(s => { s.prog.pullup = { lvl: 0, reps: 3, slow: 0 }; s.tests.push({ d: ymd(), plank: 40 }); s.poids = [{ d: ymd(), v: 74 }]; })'); neuf.x(EAU250 + ';Store.edit(ymd(), D => { D.done.crea = { at: 1 }; })');
  const C = await ouvrir('2026-12-28T10:05:00', neuf.disque); await C.lire('10:05:00'); await A.lire('10:06:00');
  for (const a of [A, C]) { assert.deepEqual(Object.keys(journee(a).done).sort(), ['b1', 'crea']); assert.equal(journee(a).eau.length, 2); assert.equal(a.x('S().prog.pullup.reps'), 7); assert.deepEqual(a.json('S().tests'), [{ d: J, plank: 40, pullup: 9 }]); assert.deepEqual(pesees(a), [76, 74]); }
});

test('compte : journées enregistrées par une version précédente', async () => {
  const { docs, A, B, ouvrir } = await deux(), k = 'd-' + J, lu = B.json('S()');
  fixe(A, '09:10:00', BLOC + ';' + EAU250); await A.envoyer(); await B.lire('09:20:00');
  for (const x in docs) delete docs[x].quand;
  let C = await ouvrir('2026-12-28T10:00:00', ancienne(B, lu)); await C.lire('10:00:00'); assert.ok(journee(C).done.b1); assert.equal(journee(C).eau.length, 1);
  C = await ouvrir('2026-12-28T10:00:00', ancienne(B, lu)); // le compte a reçu de l'eau d'une version précédente, et C coche avant de l'avoir lu
  docs[k] = { ...docs[k], u: +new Date('2026-12-28T09:30:00'), eau: [...docs[k].eau, { v: 500, at: 5 }] }; delete docs[k].quand; fixe(C, '10:00:00', 'Store.edit(ymd(), D => { D.done.crea = { at: 1 }; })');
  C = await ouvrir('2026-12-28T10:05:00', C.disque); await C.lire('10:05:00'); assert.deepEqual(Object.keys(journee(C).done).sort(), ['b1', 'crea']); assert.equal(journee(C).eau.length, 2);
  C = await ouvrir('2026-12-28T11:00:00', ancienne(B, lu)); docs[k] = { u: +new Date('2026-12-28T10:30:00'), done: {} }; // décoché ailleurs par une version précédente
  await C.lire('11:00:00'); assert.deepEqual(journee(C).done, {});
});

test('sauvegarde : aller-retour identique, fichier abîmé refusé, balises retirées', () => {
  const a = pret(); a.x("saveWork(ymd(), 'b1', 'pushup', [10, 9], 'good', 60)"); const t = a.x('Sauve.texte()');
  const b = app(); b.c.t = t; b.x('Sauve.restaurer(Sauve.lire(t))');
  assert.deepEqual(b.json("Store.day('2026-12-28').done"), a.json("Store.day('2026-12-28').done")); assert.equal(b.x('S().poids[0].v'), 75);
  for (const x of ['', '{', '[]', '{"state":{}}']) { b.c.t = x; assert.equal(b.x('Sauve.lire(t)'), null); }
  b.c.t = t.replace('"cible":70', '"cible":"<img onerror=1>"'); assert.ok(!b.x('JSON.stringify(Sauve.lire(t))').includes('<'));
});

test('stockage : copie illisible mise de côté, mémoire pleine signalée', () => {
  const a = app(undefined, { memoire: { 'workout.v1': '{"state":{"po' } }); a.x(PROFIL);
  assert.equal(a.disque['workout.v1.illisible'], '{"state":{"po'); assert.match(a.x("document.querySelector('#toast').innerHTML"), /illisibles\. Restaure ta dernière sauvegarde depuis Réglages, « Mes données »/);
  a.c.plein = true; a.x('Store.set(() => {})'); assert.equal(a.x('Store.plein'), true);
  a.c.plein = false; a.x('Store.set(() => {})'); assert.equal(a.x('Store.plein'), false);
});

// Application Android simulée : `appels` retient ce qui part dans le fichier de sauvegarde et dans Santé Connect.
const telephone = async (memoire, fichier = {}) => {
  const a = app(undefined, { memoire }), appels = { fichier: [], sante: [] }, rien = a.x("document.createElement('a')"), pause = () => new Promise(r => setImmediate(r));
  const garder = (nom, o) => { appels.fichier.push(JSON.parse(o.texte)); return { choisi: true, nom, quand: 1 }; };
  const modules = {
    Fichier: { etat: async () => ({ choisi: true, nom: 'ancien.json', quand: 1 }), ecrire: async o => garder('ancien.json', o), choisir: async o => garder('nouveau.json', o), oublier: async () => {}, copie: async () => ({}) },
    Sante: { etat: async () => ({ possible: true, accords: ['WRITE_WEIGHT', 'WRITE_HYDRATION', 'WRITE_EXERCISE'] }), lire: async () => ({}), ecrire: async o => { appels.sante.push(JSON.parse(JSON.stringify(o))); } },
  };
  Object.assign(modules.Fichier, fichier);
  a.c.capacitorExports = { registerPlugin: n => modules[n] || rien }; a.c.document.head.append = s => s.onload();
  a.x('Native.on = true'); await a.x('Native.init()'); await pause();
  const touche = async (action, k) => { a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: action, k } }) } }); await pause(); };
  return { ...a, appels, touche,
    restaurer: async t => { for (const f of a.ecoute.change) f({ target: { id: 'fsv', dataset: {}, files: [{ text: async () => t }] } }); await pause(); await touche('restok'); },
    annuler: () => a.x("document.querySelector('#toast').querySelector('button')").onclick(),
    // Ce que les minuteries lancent après chaque saisie.
    echange: async () => { appels.fichier.length = appels.sante.length = 0; await a.x('Sauve.auto()'); await a.x('Sante.ecrire()'); },
    retraits: () => appels.sante.flatMap(o => o.retraits.map(r => r.id)) };
};
// Un téléphone qui a déjà écrit une pesée, de l'eau et une séance dans Santé Connect ; `bon` est sa sauvegarde.
const relie = async () => {
  const a = pret(); a.x("saveWork(ymd(), 'b1', 'pushup', [10, 9], 'good', 60); Store.edit(ymd(), D => { D.eau = [{ v: 250, at: Date.now() - 1e6 }]; D.done.kg = { at: Date.now() - 1e6 }; }); Sante.garder({ on: true, possible: true, depuis: '2026-12-01', accords: ['WRITE_WEIGHT', 'WRITE_HYDRATION', 'WRITE_EXERCISE'] })");
  const t = await telephone(a.disque); await t.echange(); assert.ok(t.appels.sante[0].ajouts.length >= 3); assert.equal(t.appels.fichier.length, 1);
  return { t, bon: t.x('Sauve.texte()'), casse: { ...t.disque, 'workout.v1': '{"state":{"po' } };
};
const COCHE = "Store.edit(ymd(), D => { D.done.crea = { at: Date.now() }; })";

test('données illisibles : ni le fichier de sauvegarde ni Santé Connect ne perdent rien, même après un redémarrage', async () => {
  const { casse } = await relie(), a = await telephone(casse);
  await a.echange(); a.x(COCHE); await a.echange();
  assert.deepEqual(a.appels.fichier, []); assert.deepEqual(a.retraits(), []);
  const b = await telephone(a.disque); b.x(COCHE); await b.echange();
  assert.deepEqual(b.appels.fichier, []); assert.deepEqual(b.retraits(), []);
  assert.match(b.x('Store.alerte'), /pause/); b.c.location.hash = '#moi'; b.x('App.boot()');
  const vue = () => b.x("document.querySelector('#view').innerHTML"); assert.match(vue(), /Copie automatique en pause/);
  await b.touche('page', 'donnees'); assert.match(vue(), /ancien\.json.* est restée intacte/);
});

test('données illisibles : restaurer relance la sauvegarde, annuler la remet en pause', async () => {
  const { casse, bon } = await relie(), a = await telephone(casse); a.x(COCHE);
  await a.restaurer(bon); await a.echange();
  assert.ok(a.appels.fichier[0].days['2026-12-28'].done.b1); assert.deepEqual(a.retraits(), []);
  a.annuler(); await a.echange(); assert.deepEqual(a.appels.fichier, []); assert.deepEqual(a.retraits(), []);
});

test('copie interrompue : à la réouverture, le fichier est réécrit en entier, même si les données sont illisibles', async () => {
  const { t, casse } = await relie(), etat = async () => ({ choisi: true, nom: 'ancien.json', quand: 1, interrompue: true });
  for (const disque of [t.disque, casse]) {
    let fois = 0; const a = await telephone(disque, { etat, reparer: async () => { fois++; return { choisi: true, nom: 'ancien.json', quand: 2 }; } });
    assert.equal(fois, 1); assert.equal(a.x('Sauve.etat.quand'), 2); assert.deepEqual(a.appels.fichier, []);
  }
  const b = await telephone(casse, { etat, reparer: async () => { throw new Error('hors ligne'); } });
  b.c.location.hash = '#moi'; b.x('App.boot()'); await b.touche('page', 'donnees'); const vue = b.x("document.querySelector('#view').innerHTML");
  assert.match(vue, /peut-être incomplète/); assert.doesNotMatch(vue, /restée intacte/);
  let fois = 0; await telephone(t.disque, { reparer: async () => { fois++; } }); assert.equal(fois, 0);
});

test('copie gardée sur le téléphone : proposée dans « Restaurer », et elle remet les données', async () => {
  const { casse, bon } = await relie(), a = await telephone(casse, { copie: async () => ({ texte: bon }) }), vue = () => a.x("document.querySelector('#sheet').innerHTML");
  await a.touche('import'); assert.match(vue(), /data-a="copie"/);
  await a.touche('copie'); assert.match(vue(), /Restaurer cette sauvegarde/); await a.touche('restok');
  assert.ok(a.x("Store.day('2026-12-28').done.b1")); assert.equal(a.x('Sauve.pause.etat.on'), false);
  for (const copie of [async () => ({}), async () => { throw new Error('illisible'); }]) {
    const b = await telephone(casse, { copie }); await b.touche('import');
    const v = b.x("document.querySelector('#sheet').innerHTML"); assert.match(v, /id="fsv"/); assert.doesNotMatch(v, /data-a="copie"/);
  }
});

test('nouveau fichier : une appli vide ou en pause ne remplace pas la copie gardée sur le téléphone', async () => {
  const { t, casse } = await relie();
  for (const [disque, garder] of [[t.disque, true], [casse, false], [{}, false]]) {
    let recu; const a = await telephone(disque, { choisir: async o => { recu = o; return { choisi: true, nom: 'nouveau.json', quand: 1 }; } });
    await a.touche('sauve'); assert.equal(recu.garder, garder);
  }
});

test('données illisibles : un nouveau fichier ou « Tout effacer » lève la pause, seul l’effacement ôte la copie mise de côté', async () => {
  const { casse } = await relie();
  for (const k of ['sauve', 'reset2']) {
    const a = await telephone(casse); a.x(COCHE); await a.touche(k); assert.equal(a.x('Sauve.pause.etat.on'), false);
    if (k === 'sauve') { await a.echange(); assert.equal(a.appels.fichier.length, 1); assert.deepEqual(a.retraits(), []); }
    assert.equal(a.disque['workout.v1.illisible'], k === 'sauve' ? '{"state":{"po' : undefined);
  }
});

// Base des photos simulée : `panne` fait échouer chaque opération, comme un stockage abîmé.
const basePhotos = (l, panne) => ({ open() {
  const q = {}, magasin = { getAll: () => ({ result: [...l] }), clear: () => { if (!panne) l.length = 0; return {}; } };
  q.result = { transaction() { const t = { objectStore: () => magasin, error: new Error('panne') }; queueMicrotask(() => panne ? t.onabort() : t.oncomplete()); return t; } };
  queueMicrotask(() => q.onsuccess()); return q;
} });
const TRACES = "Agenda.garder({ on: true, l: [{ a: 1, b: 2 }] }); Produit.garder({ code: '3017620422003', n: 'Pâte' }); Pas.garder({ on: true, depuis: '2026-12-01' }); Sante.garder({ vus: { z: Date.now() } }); Voix.web.garder({ id: 'fr-1' })";

test('tout effacer : photos, agenda, produits, pas, Santé Connect et sortie GPS quittent l’appareil', async () => {
  const { t } = await relie(), photos = [{ id: 1, d: '2026-12-01', v: 'face' }]; let sorties = 0;
  t.x(TRACES); t.c.indexedDB = basePhotos(photos); t.x('Native').TrajetP = { oublier: async () => { sorties++; } };
  await t.touche('reset'); const q = t.x("document.querySelector('#sheet').innerHTML"); assert.match(q, /photos/); assert.match(q, /que sur cet appareil/); assert.equal(photos.length, 1);
  await t.echange(); await t.touche('reset2');
  assert.deepEqual(photos, []); assert.equal(sorties, 1);
  for (const k of ['agenda', 'produits', 'pas']) assert.equal(t.disque['workout-' + k], undefined, k);
  assert.deepEqual(JSON.parse(t.disque['workout-sante']), { on: false, possible: true, accords: ['WRITE_WEIGHT', 'WRITE_HYDRATION', 'WRITE_EXERCISE'], vus: {}, ecrits: {} });
  assert.equal(JSON.parse(t.disque['workout.voix']).id, 'fr-1');
  // Comme avant : ce que l’application a écrit ces sept derniers jours est retiré de Santé Connect, une seule fois.
  assert.equal(t.appels.sante.length, 1); assert.ok(t.retraits().includes('kg-2026-12-28')); await t.echange(); assert.deepEqual(t.appels.sante, []);
  assert.match(t.x("document.querySelector('#toast').innerHTML"), /Données effacées/);
});

test('tout effacer : un échec est annoncé, le reste est effacé quand même', async () => {
  const { t } = await relie(), photos = [{ id: 1 }]; t.x(TRACES); t.c.indexedDB = basePhotos(photos, true); t.x('Native').SanteP.ecrire = async () => { throw new Error('refus'); };
  await t.touche('reset2'); assert.equal(photos.length, 1); assert.deepEqual(t.json('S().poids'), []); assert.equal(t.disque['workout-produits'], undefined);
  const vue = t.x("document.querySelector('#sheet').innerHTML"); assert.match(vue, /photos n’ont pas pu être effacées/); assert.match(vue, /Santé Connect/);
  assert.doesNotMatch(t.x("document.querySelector('#toast').innerHTML"), /Données effacées/); assert.deepEqual(t.json('Sante.etat.ecrits'), {});
});

test('« Tout effacer » pendant une copie : le fichier reste oublié quand la copie se termine', async () => {
  const { t } = await relie(), F = t.x('Native.Fichier'); let fini, oublie;
  F.ecrire = () => new Promise(r => { fini = r; }); F.oublier = () => new Promise(r => { oublie = r; });
  const copie = t.x('Sauve.auto()'); await t.touche('reset2');
  fini({ choisi: true, nom: 'ancien.json', quand: 2 }); await copie; oublie(); await new Promise(r => setImmediate(r));
  assert.ok(!t.x('Sauve.etat.choisi'));
});

test('ancienne copie illisible déjà réglée : la sauvegarde automatique continue', async () => {
  const { t } = await relie(), a = await telephone({ ...t.disque, 'workout.v1.illisible': '{"state":{"po' });
  a.x(COCHE); await a.echange(); assert.equal(a.appels.fichier.length, 1);
});

test('Santé Connect : une pesée supprimée ici est retirée là-bas', async () => {
  const { t } = await relie(); t.x('Store.set(s => { s.poids = []; })'); await t.echange();
  assert.deepEqual(t.retraits(), ['kg-2026-12-28']);
});

// Un jour plus tard : `heure` est l'heure prévue hier pour une action.
const HIER = '2026-12-28', apres = (a, h = '2026-12-29T07:30:00') => { a.avancer(h); a.x('App.render()'); return id => a.x(`(s => dt('${HIER}').setHours(0, s.time, 0, 0))(plan('${HIER}').find(s => s.id === '${id}'))`); };

test('coché après coup : chaque action d’hier prend l’heure prévue hier', async () => {
  const t = await telephone(pret('2026-12-28T07:00:00').disque), prevu = apres(t), ids = t.json(`plan('${HIER}').filter(s => s.id !== 'kg' && !s.pre).map(s => s.id)`), at = {};
  for (const id of ids) { at[id] = prevu(id); t.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: 'chk', d: HIER, id } }) } }); }
  const D = t.json(`Store.day('${HIER}').done`); assert.ok(ids.some(i => i[0] === 'b') && ids.includes('w1') && ids.includes('f1') && ids.includes('desk'));
  for (const id of ids) assert.equal(D[id]?.at, at[id], id);
  assert.ok(ids.every(id => t.x(`ymd(new Date(${D[id].at}))`) === HIER));
});

test('coché après coup : récupération et Santé Connect partent de l’heure prévue', () => {
  const a = pret('2026-12-28T07:00:00'), at = apres(a)('b0'), now = +new Date('2026-12-29T07:30:00');
  a.x(`App.geste('done', { d: '${HIER}', ids: ['b0'] }, ${now})`);
  // Même récupération que si le bloc avait été coché hier, à l'heure prévue.
  const b = pret('2026-12-28T07:00:00'); b.avancer(at); b.x(`App.geste('done', { d: '${HIER}', ids: ['b0'] }, ${at})`); b.avancer(now);
  const R = a.json('Recup.etat()'); assert.ok(Object.keys(R).length); assert.deepEqual(R, b.json('Recup.etat()'));
  assert.equal(a.x('Eclair.froid()'), true);
  a.x("Sante.garder({ on: true, possible: true, depuis: '2026-12-01', accords: ['WRITE_EXERCISE'] })");
  assert.equal(a.json('Sante.liste()').find(o => o.id === `bloc-${HIER}-b0`).b, at);
});

test('coché dans la journée, ou séance guidée : l’heure réelle', () => {
  const a = pret('2026-12-28T07:00:00'), tape = +new Date('2026-12-28T20:12:00'), now = +new Date('2026-12-29T07:30:00'); a.avancer('2026-12-28T11:07:00');
  a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: 'chk', d: HIER, id: 'b0' } }) } }); assert.equal(a.x(`Store.day('${HIER}').done.b0.at`), +new Date('2026-12-28T11:07:00'));
  apres(a); // notification touchée hier soir, traitée ce matin
  a.x(`App.geste('done', { d: '${HIER}', ids: ['b1', 'w2'] }, ${tape})`); assert.deepEqual(a.json(`['b1', 'w2'].map(i => Store.day('${HIER}').done[i].at)`), [tape, tape]);
  const clic = (q, dataset) => a.c.document.getElementById('player').ecoute.click({ target: { closest: z => z === q ? { dataset } : null } });
  a.x(`Player.open('${HIER}', 'b2', plan('${HIER}').find(s => s.id === 'b2').x)`); for (let i = 0; i < 99 && a.x('!!Player.active'); i++) clic('[data-p]', { p: 'next' });
  clic('[data-feel]', { feel: 'good' });
  assert.equal(a.x(`Store.day('${HIER}').done.b2.at`), now);
});

test('notification de la veille touchée après minuit : rangée à l’heure prévue la veille', () => {
  const a = pret('2026-12-28T07:00:00'), prevu = apres(a, '2026-12-29T00:10:00'), at = [prevu('b4'), prevu('f3')];
  a.x(`App.geste('done', { d: '${HIER}', ids: ['b4', 'f3'] }, Date.now())`); assert.deepEqual(a.json(`['b4', 'f3'].map(i => Store.day('${HIER}').done[i].at)`), at);
});

test('cocher à l’écran ou depuis une notification, à la même heure : mêmes données, aujourd’hui et pour la veille', () => {
  for (const heure of ['2026-12-28T20:12:00', '2026-12-29T07:30:00']) for (const id of ['b0', 'f1', 'w1']) {
    const [ecran, notif] = [a => a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: 'chk', d: HIER, id } }) } }), a => a.x(`App.geste('done', { d: '${HIER}', ids: ['${id}'] }, Date.now())`)].map(coche => {
      const a = pret('2026-12-28T07:00:00'); a.x(`Store.edit('${HIER}', D => { D.skip = { ${id}: 1 }; })`); apres(a, heure); coche(a); return a.json(`({ jour: Store.day('${HIER}'), prog: S().prog })`);
    });
    assert.ok(ecran.jour.done[id].at, `${heure} ${id}`); assert.ok(!ecran.jour.skip[id]); assert.deepEqual(notif, ecran, `${heure} ${id}`);
  }
});

const envoyer = (a, id, dataset, champs) => { for (const k in champs) a.c.document.getElementById(k).value = champs[k]; a.ecoute.submit[0]({ preventDefault() {}, target: { id, dataset } }); };
for (const [moyen, id, saisir] of [
  ['« + 500 ml »', 'w0', a => a.x('App.eau()')],
  ['le formulaire de repas', 'f1', a => envoyer(a, 'ffood', { id: 'f1', d: a.x('ymd()') }, { mg: '30', mk: '500' })],
  ['la pesée', 'kg', a => envoyer(a, 'fkg', {}, { ikg: '74,5' })],
  ['une pesée lue dans Santé Connect', 'kg', a => a.x("Store.set(s => { s.poids = []; }); Sante.ranger({ poids: [{ id: 'balance', kg: 74.5, t: Date.now() }] })")],
  ['la fin d’une séance', 'b0', a => a.x("saveWork(ymd(), 'b0', plan(ymd()).find(s => s.id === 'b0').x, [5], 'good', 60)")],
]) test(`action passée puis enregistrée avec ${moyen} : plus « passé », comptée dans le score`, () => {
  const a = pret('2026-12-28T12:00:00'), action = () => a.json(`plan(ymd()).find(s => s.id === '${id}')`), score = () => a.json('score(ymd())');
  a.x(`Store.edit(ymd(), D => { D.skip = { ${id}: 1 }; })`); const avant = score(); assert.ok(action().skip);
  saisir(a); assert.ok(action().done); assert.equal(action().skip, false, 'encore marquée « passé »');
  assert.deepEqual([score().n, score().of], [avant.n + 1, avant.of + 1]);
});

test('eau ajoutée puis annulée : « passé » revient seulement si l’action l’était', () => {
  for (const passe of [true, false]) {
    const a = pret('2026-12-28T12:00:00'); if (passe) a.x('Store.edit(ymd(), D => { D.skip = { w0: 1 }; })');
    const avant = a.json('score(ymd())'); a.x('App.eau()'); a.x("document.querySelector('#toast').querySelector('button')").onclick();
    const w = a.json("plan(ymd()).find(s => s.id === 'w0')"); assert.ok(!w.done); assert.equal(w.skip, passe); assert.deepEqual(a.json('score(ymd())'), avant);
  }
});

test('Santé Connect : deux bouteilles à la même heure restent deux enregistrements', () => {
  const a = pret('2026-12-28T07:00:00'); a.x(`Store.edit('${HIER}', D => { D.shift = { w0: 600, w1: 600, w2: 600 }; })`); apres(a);
  a.x(`App.geste('done', { d: '${HIER}', ids: ['w0', 'w1', 'w2'] }, Date.now()); Sante.garder({ on: true, possible: true, depuis: '2026-12-01', accords: ['WRITE_HYDRATION'] })`);
  const l = a.json('Sante.liste()'); assert.equal(l.length, 3); assert.equal(new Set(l.map(o => o.id)).size, 3); assert.equal(l[0].id, 'eau-' + l[0].b);
});

test('calories : jamais sous la dépense au repos, aucun régime conseillé sans déficit', () => {
  const a = pret(); a.x("Store.set(s => { s.p = { sexe: 'f', age: 70, taille: 150, poids: 45, cible: 44 }; s.poids = [{ d: ymd(), v: 45 }]; s.t.act = 1.2; s.t.deficit = 500; })");
  assert.ok(a.x('kcalT()') >= a.x('bmr()') - 5);
  a.x('Store.set(s => { s.t.deficit = 0; })'); assert.equal(a.x('deficit()'), 0);
});

test('réponse d’une IA : le programme prévu passe, le reste est refusé', () => {
  const a = pret(), lire = o => { a.c.t = typeof o === 'string' ? o : JSON.stringify(o); return a.json("Coach.read(t, '2027-01-04')"); }, base = () => a.json("Coach.base('2027-01-04')");
  assert.ok(!lire(base()).err); assert.ok(lire('bonjour').err);
  let o = base(); o.jours.lundi = ['pushup', 'inconnu']; assert.ok(lire(o).err);
  o = base(); o.exercices.pushup.repetitions = 500; assert.ok(lire(o).err);
  o = base(); o.jours.lundi = ['constructor']; assert.ok(lire(o).err);
});

test('réponse d’une IA : guillemets, accolades et espaces insécables dans les textes ou autour', () => {
  const a = pret(), lire = t => { a.c.t = t; return a.json("Coach.read(t, '2027-01-04')"); }, base = a.json("Coach.base('2027-01-04')"), json = bilan => JSON.stringify({ ...base, bilan }, null, 1);
  const garde = (t, bilan) => { const r = lire(t); assert.ok(!r.err, String(r.err)); assert.equal(r.ov.bilan, bilan); }, courbes = t => t.replace(/"([^"]*)"/g, '“$1”');
  for (const b of ['Semaine « solide », dos “en forme”.', 'Garde {ceci}, pas } ni {. Liste [a ,] puis « b ».', 'Il a dit "bravo" \\ et « encore ».', 'Dors\u00a07\u202fh.']) {
    garde(json(b), b); garde('Mes choix {résumés} : « moins », “mieux”.\n```json\n' + json(b) + '\n```\nÀ {bientôt} !', b);
    garde(json(b).replace(/\n /g, '\n\u00a0'), b); garde(json(b).replace(/\n}$/, ',\n}'), b);
  }
  garde(courbes(json('Rien à dire.')), 'Rien à dire.'); garde(courbes(json('Semaine « solide ».')).replace(/\n /g, '\n\u202f'), 'Semaine « solide ».');
  garde(json('Rien à dire.').replace(/"([^"]*)"/g, '«$1»'), 'Rien à dire.');
  garde(json('Ancienne.') + '\nCorrigé :\n' + courbes(json('Nouvelle.')), 'Nouvelle.');
  assert.ok(lire(json('Coupée « ici ».').slice(0, -2)).err);
});

test('réponse d’une IA : le récap dit les charges, et ses répétitions gardent celle du moment', () => {
  const a = charges([12, 16, 20.5], { lvl: 0, reps: 20, slow: 0, kg: 16 }); bloc(a, '20, 20, 20', 'good'); a.x("Store.set(s => { s.prog.goblet = { lvl: 0, reps: 18, slow: 0, kg: 16 }; })");
  const r = a.x("Coach.recap('2026-12-28', '2027-01-04')"); assert.match(r, /Squat goblet, 16 kg/); assert.match(r, /de 12, 16 ou 20,5 kg/); assert.match(r, /- goblet : .*Charge prévue : 16 kg/);
  const o = a.json("Coach.base('2027-01-04')"); o.exercices.goblet = { ...o.exercices.goblet, niveau: 0, repetitions: 20, charge: 40 }; a.c.t = JSON.stringify(o);
  assert.equal(a.x("globalThis.lu = Coach.read(t, '2027-01-04'), lu.err"), undefined); a.x("Coach.apply('2027-01-04', lu.ov)"); a.avancer('2027-01-04T09:00:00');
  // Passé à 20,5 kg dans la semaine : les 20 répétitions demandées restent à 16 kg, la suite vient la semaine d'après.
  bloc(a, '20, 20, 20', 'good'); assert.equal(a.x('S().prog.goblet.kg'), 20.5); assert.deepEqual(a.json("['2027-01-07', '2027-01-11'].map(d => (r => [r.kg, r.base])(rx('goblet', d)))"), [[16, 20], [20.5, 8]]);
});

test('bilan de départ : aucun profil sans programme ni exercice impossible', () => {
  const a = pret();
  for (const kb of [0, 1]) for (const bar of [0, 1]) for (const calme of [0, 1]) for (const zone of ['', 'dos', 'genou', 'epaule', 'poignet']) for (const nb of [2, 5]) {
    a.x(`Store.set(s => { s.eq = { kb: !!${kb}, bar: !!${bar}, dipbars: false, armrest: false, rope: false, calme: !!${calme} }; s.fragile = '${zone}' ? ['${zone}'] : []; s.parc = [{ d: s.start, k: 'equilibre', nb: ${nb} }]; })`);
    for (let i = 0; i < 5; i++) {
      const W = a.json(`plan(addD(mondayOf(ymd()), ${7 + i})).filter(s => s.type === 'work').map(s => ({ x: s.x, n: s.r.sets, ok: possible(s.x), g: !!gene(ymd(), s.x), b: EXO[s.x].bruit }))`);
      assert.ok(W.length > 0 && W.length <= nb); for (const s of W) assert.ok(s.ok && !s.g && s.n > 0 && !(calme && s.b), JSON.stringify([kb, bar, calme, zone, nb, s]));
    }
  }
});

test('bilan de départ : la fin situe le test de niveau dans la page de Réglages où il est', () => {
  const a = pret(); a.x("document.getElementById = () => null; App.open = h => { globalThis.vu = h; }; Bilan.open(); while (!vu.includes('Lancer mon programme')) Bilan.FORMS.fbil()");
  const page = a.x('vu').match(/Le test de niveau, dans Réglages, « (.+?) », affinera/); assert.ok(page, a.x('vu').slice(-400));
  a.x("location.hash = '#moi'; App.boot(); document.querySelector('#view').innerHTML = ''"); a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: 'page', k: 'toi' } }) } });
  const v = a.x("document.querySelector('#view').innerHTML"); assert.ok(v.includes(page[1])); assert.match(v, /data-a="cal">Test de niveau/);
});

test('preuve du mois : la prévision notée ne bouge plus', () => {
  const a = pret('2026-12-01T09:00:00'); a.x('App.render()'); const v = a.json("S().prevu['2026-12'].poids");
  a.x("Store.set(s => { s.poids.push({ d: '2026-12-10', v: 70 }); })"); a.avancer('2026-12-11T09:00:00'); a.x('App.render()');
  assert.deepEqual(a.json("S().prevu['2026-12'].poids"), v);
});

// Une semaine de télétravail entièrement faite, puis la page rouverte le lundi suivant.
const semaineFaite = () => { const a = pret('2026-12-28T07:00:00');
  for (let i = 0; i < 5; i++) { a.avancer(`${a.x(`addD('2026-12-28', ${i})`)}T20:00:00`); a.x("for (const s of plan(ymd())) if (s.type === 'work') saveWork(ymd(), s.id, s.x, [s.r.reps || 30], null, 60)"); }
  a.avancer('2027-01-04T09:00:00'); return a; };
const SEM = "Preuve.blocs(Array.from({ length: 7 }, (_, i) => addD('2026-12-28', i)))";
// Tout ce qui se voit d'un jour : actions, heures, exercices, séries et score.
const JOUR = d => `({ score: score(${d}), plan: plan(${d}).map(s => [s.id, s.time, s.x, s.s, !!s.done, !!s.pre]) })`;

test('passé : changer le type des journées ne touche pas une semaine finie', () => {
  const a = semaineFaite(), av = a.json(SEM); assert.ok(av.faits >= 25);
  a.x("Store.set(s => { s.types = s.types.map(() => 'bureau'); })");
  assert.deepEqual(a.json(SEM), av);
  for (const n of [0, 1, 7]) assert.equal(a.x(`plan(addD(ymd(), ${n})).filter(s => s.type === 'work' && !s.rep).length`), 2);
});

test('passé : aucun réglage ne change les jours d’avant, tous valent dès aujourd’hui', () => {
  const R = {
    eau: 's.t.eau = 1000', creatine: 's.t.crea = 0', proteines: 's.t.prot = 1', poids: 's.p.poids = 60', horaires: 's.h.start = 600', types: "s.types = s.types.map(() => 'leger')",
    materiel: 's.eq.calme = true; s.eq.bar = false', exclusion: "s.hors = ['rope', 'pushup', 'goblet']", zone: "s.fragile = ['genou']", auto: 's.auto = false',
    figure: "s.fig = 'equerre'; s.figD = ymd()", defi: "s.defi = { k: 'pushup', but: 50, d: addD(ymd(), -7) }", lieu: "s.lieux = [{ n: 'Bureau', bureau: true, eq: { rope: false, bar: false, kb: false } }]",
    exercice: "s.exos[0].off = true", ia: "s.sem = { ...s.sem, [mondayOf(ymd())]: { j: Array(7).fill(['mob']), ex: {} } }", parcours: "s.parc = [{ d: ymd(), k: 'doux', nb: 3 }]",
  };
  for (const [n, r] of Object.entries(R)) {
    const a = pret('2026-12-28T07:00:00');
    a.x("Exos.creer({ id: 'u1', n: 'Perso', base: 'goblet', start: 10, sets: 3, rest: 60 }); Store.set(s => { s.tests = [{ d: ymd(), pushup: 20 }]; s.types[2] = 'bureau'; s.sem = { [ymd()]: { j: [null, ['u1', 'rope'], null, null, null, null, null], ex: {} } }; })");
    a.x("for (const i of [1, 2, 3]) Store.edit(addD(ymd(), i), D => { D.som = 0; })");
    a.avancer('2027-01-01T07:00:00');
    const P = "[1, 2, 3, 4].map(i => " + JOUR('addD(ymd(), -i)') + ')', T = `[0, 3, 5].map(i => ${JOUR('addD(ymd(), i)')})`, pa = a.json(P), auj = a.json(T);
    a.x(`Store.set(s => { ${r}; })`);
    assert.deepEqual(a.json(P), pa, n);
    if (!['exercice', 'auto', 'defi'].includes(n)) assert.notDeepEqual(a.json(T), auj, `${n} : sans effet aujourd’hui`);
  }
});

test('passé : plusieurs changements, page rouverte ou restée ouverte après minuit, chaque jour garde les siens', () => {
  const a = pret('2026-12-28T07:00:00'), eau = (b, d) => b.x(`plan('${d}').filter(s => s.type === 'water').length`), regle = (b, v) => b.x(`Store.set(s => { s.t.eau = ${v}; })`);
  a.avancer('2026-12-30T23:50:00'); regle(a, 1000); assert.equal(eau(a, '2026-12-30'), 2);
  a.avancer('2026-12-31T00:10:00'); for (const v of [4000, 3000, 1500]) regle(a, v);
  assert.equal(a.json('S().avant').length, 2);
  const b = app('2027-01-05T09:00:00', { memoire: a.disque }); regle(b, 500);
  assert.deepEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-04', '2027-01-05'].map(d => eau(b, d)), [5, 5, 2, 3, 3, 1]);
});

test('passé : après un changement, un jour se coche encore et un bloc manqué revient', () => {
  const a = pret('2026-12-28T07:00:00'); a.avancer('2026-12-29T07:00:00'); const S0 = a.json("score('2026-12-28')");
  a.x("Store.set(s => { s.types = s.types.map(() => 'repos'); s.types[1] = 'tele'; })");
  a.x("saveWork('2026-12-28', 'b4', 'plank', [30], null, 60)"); assert.deepEqual(a.json("score('2026-12-28')"), { ...S0, n: 1, r: 1 / S0.of });
  a.x("undo('2026-12-28', 'b4')"); assert.deepEqual(a.json("score('2026-12-28')"), S0);
  a.x('Orga.passe()'); assert.equal(a.x("plan('2026-12-29').find(s => s.rep).rep"), '2026-12-28');
});

test('passé : semaine adaptée en cours de route, le récap part du programme actuel', () => {
  const a = pret('2026-12-28T07:00:00'); a.avancer('2026-12-30T07:00:00'); const lundi = a.json("rx('pushup', '2026-12-28').sets");
  a.x("Coach.apply('2026-12-28', { j: Array(7).fill(null), ex: { pushup: { series: 6 } } })");
  assert.equal(a.x("rx('pushup', '2026-12-28').sets"), lundi); assert.equal(a.x("rx('pushup', ymd()).sets"), 6);
  assert.equal(a.x("Coach.base('2026-12-28').exercices.pushup.series"), 6);
});

test('passé : gardé par la sauvegarde et le compte ; restaurer ne mélange pas deux passés', async () => {
  const a = semaineFaite(), av = a.json(SEM); a.x("Store.set(s => { s.types = s.types.map(() => 'bureau'); })");
  const b = app('2027-01-04T09:00:00'); b.x(PROFIL); b.x("Store.set(s => { s.start = '2026-12-01'; s.t.eau = 1000; })"); b.c.t = a.x('Sauve.texte()'); b.x('Sauve.restaurer(Sauve.lire(t))');
  assert.deepEqual(b.json(SEM), av); assert.deepEqual(b.json('S().avant'), a.json('S().avant'));
  const docs = { state: a.json('S()') }; for (const [d, v] of Object.entries(a.json('Store.days'))) docs['d-' + d] = v;
  const z = compte(docs), e = app('2027-01-04T09:00:00', { claude: z.claude }); await new Promise(r => setImmediate(r)); z.recu();
  assert.deepEqual(e.json(SEM), av);
});

test('passé : le bilan du mois compare l’eau à l’objectif de chaque jour', () => {
  const a = pret('2026-12-28T07:00:00'); a.x("Store.edit(ymd(), D => { D.eau = [{ v: 2500, at: 1 }]; D.food = [{ g: 140 }]; })"); a.avancer('2026-12-29T07:00:00');
  const M = "(m => [m.eau, m.prot])(Mois.calc('2026-12'))"; assert.deepEqual(a.json(M), [1, 1]);
  a.x('Store.set(s => { s.t.eau = 4000; s.t.prot = 2.2; })'); assert.deepEqual(a.json(M), [1, 1]);
});

// Programme commencé un lundi, tests et pesées au début, blocs faits en semaine 11, puis la page rouverte `jours` jours après le début.
const DEB = '2027-01-04', finCycle = (jours, h = '09:00') => { const a = pret(`${DEB}T07:00:00`), d = a.x(`addD('${DEB}', ${jours})`);
  a.x("Store.set(s => { s.cal = { d: ymd(), pushup: 12 }; s.tests = [{ d: ymd(), pushup: 12, pullup: 0 }]; s.prog.pushup = { lvl: 1, reps: 14, slow: 0 }; for (let i = 1; i < 5; i++) s.poids.push({ d: addD(ymd(), i), v: 75 + i / 10 }); })");
  for (const i of [70, 72]) { a.avancer(`${a.x(`addD('${DEB}', ${i})`)}T20:00:00`); a.x("for (const s of plan(ymd())) if (s.type === 'work') saveWork(ymd(), s.id, s.x, [s.r.reps || 30], null, 60)"); }
  a.avancer(`${d}T${h}:00`); return a; };
const touche12 = (a, k) => { for (const f of a.ecoute.click) f({ target: { closest: () => ({ dataset: { a: k } }) } }); return a.x("document.querySelector('#view').innerHTML"); };
const commencer = a => touche12(a, 'nvcycle'), bilan12 = a => touche12(a, 'bilan12');
const jourVu = a => { a.c.location.hash = '#jour'; a.x('App.boot()'); return a.x("document.querySelector('#view').innerHTML"); };

test('cycle : la semaine 12 propose les tests une seule fois, puis le bilan ; le nouveau cycle attend la semaine 13', () => {
  assert.doesNotMatch(jourVu(finCycle(76)), /Refais tes tests|Bilan du cycle/);
  const a = finCycle(77); assert.equal(jourVu(a).match(/data-a="cal"/g)?.length, 1); assert.doesNotMatch(jourVu(a), /Bilan du cycle/);
  assert.doesNotMatch(bilan12(a), /data-a="nvcycle"/);
  a.x('Store.set(s => { s.tests.push({ d: ymd(), pushup: 20 }); })'); assert.doesNotMatch(jourVu(a), /data-a="cal"/); assert.match(jourVu(a), /data-a="bilan12"/);
  const b = finCycle(100); assert.match(jourVu(b), /data-a="bilan12"/); assert.match(bilan12(b), /data-a="nvcycle"/); assert.equal(b.x('phaseOf(weekNo(ymd())).n'), 'Intensité');
});

test('cycle : le bilan montre départ et arrivée, et ce qui manque reste inconnu', () => {
  const a = finCycle(85), l = () => Object.fromEntries(a.json('Preuve.cycle(ymd())').l.map(q => [q.n, [q.a && q.a.v, q.b && q.b.v]]));
  assert.deepEqual(l(), { Pompes: [12, null], Tractions: [0, null], Dips: [null, null], Gainage: [null, null], 'Corde sans pause': [null, null], 'Course de 12 minutes': [null, null], Poids: [75.2, null] });
  a.x(`Store.set(s => { s.tests.push({ d: '2027-02-15', pushup: 40 }, { d: addD(ymd(), -3), pushup: 20, plank: 90 }); s.poids.push({ d: '2027-03-23', v: 73 }, { d: '2027-03-25', v: 72 }, { d: '2027-03-28', v: 60 }); s.ceto = { max: 40, l: [{ d: '2027-03-26', fin: '2027-03-29', max: 40 }] }; })`);
  const m = l(); assert.deepEqual([m.Pompes, m.Tractions, m.Gainage, m.Poids], [[12, 20], [0, null], [null, 90], [75.2, 72.5]]);
  const h = bilan12(a); assert.match(h, /12 → 20/); assert.match(h, /Inconnu → 90 s/);
  commencer(a); assert.deepEqual(l(), { ...Object.fromEntries(Object.keys(m).map(k => [k, [null, null]])), Pompes: [20, null], Gainage: [90, null], Poids: [72, null] });
  a.avancer('2027-04-20T09:00:00'); assert.match(bilan12(a), /12 → 20/);
});

test('cycle : en commencer un repart en semaine 1 sans rien changer aux jours passés, et s’annule', () => {
  for (const [jours, nom] of [[84, 'lundi'], [86, 'mercredi'], [90, 'dimanche']]) {
    const a = finCycle(jours); a.x("Store.edit(ymd(), D => { D.done.w0 = { at: Date.now() }; }); App.render()");
    const P = `Array.from({ length: ${jours} }, (_, i) => addD('${DEB}', i)).map(d => ({ d, w: weekNo(d), ph: phaseOf(weekNo(d)).n, rx: ['pushup', 'goblet', 'rope', 'plank'].map(x => { const r = rx(x, d); return [r.sets, r.reps, r.cle, r.cad]; }), j: ${JOUR('d')} }))`;
    const R = "[Preuve.calc('2027-02'), Preuve.calc('2027-03').force0, Preuve.blocs(Array.from({ length: 35 }, (_, i) => addD(ymd(), i - 35))), Previ.assidu(), S().start, S().startAt]";
    const passe = a.json(P), reste = a.json(R), prog = a.json('S().prog'), jrs = a.json('Store.days'), avant = a.json('[weekNo(ymd()), Previ.fin()]');
    commencer(a);
    assert.deepEqual(a.json(P), passe, nom); assert.deepEqual(a.json(R), reste, nom); assert.deepEqual(a.json('S().prog'), prog); assert.deepEqual(a.json('Store.days'), jrs);
    assert.deepEqual(a.json('[weekNo(ymd()), phaseOf(weekNo(ymd())).n]'), [1, 'Bases']); assert.equal(a.x('plan(ymd()).some(s => s.pre)'), false);
    // Semaines calées sur le lundi : la 4e est allégée, du lundi au dimanche, comme au premier départ.
    const lun = a.x(`mondayOf(ymd())`); for (const [n, w] of [[7, 2], [21, 4], [27, 4], [28, 5], [77, 12], [83, 12], [84, 13]]) assert.equal(a.x(`weekNo(addD('${lun}', ${n}))`), w, `${nom} + ${n}`);
    for (const n of [21, 27]) assert.equal(a.x(`rx('pushup', addD('${lun}', ${n})).cle`), 'controle');
    assert.equal(a.x('Previ.fin()'), a.x(`addD('${lun}', 83)`)); assert.ok(a.json('Previ.exercices()').length);
    a.x("document.querySelector('#toast').querySelector('button').onclick()"); assert.deepEqual(a.json('[weekNo(ymd()), Previ.fin()]'), avant);
  }
});

test('cycle : sans nouveau cycle, tout continue ; une ancienne sauvegarde et la date de début gardent leur sens', () => {
  const a = finCycle(100); a.x('Store.set(s => { delete s.cycles; })');
  const b = app('2027-04-14T09:00:00', { memoire: a.disque }); assert.equal(b.x('weekNo(ymd())'), 15); assert.equal(b.x('weekNo("2026-12-01")'), 1); assert.equal(b.x('Previ.fin()'), '2027-05-12');
  const date = (x, v) => { for (const f of x.ecoute.change) f({ target: { id: 'start', value: v, dataset: { set: 'start' } } }); return x.json('[S().start, S().cycles]'); };
  assert.deepEqual(date(b, '2027-04-12'), ['2027-04-12', []]); assert.equal(b.x('weekNo(ymd())'), 1);
  // Avec un nouveau cycle, la date modifiée est la sienne ; placée avant le premier début, elle remplace tout.
  commencer(a); assert.deepEqual(date(a, '2027-04-05'), [DEB, ['2027-04-05']]); assert.equal(a.x('weekNo(ymd())'), 2);
  assert.deepEqual(date(a, '2026-12-28'), ['2026-12-28', []]);
});

test('rappels : un numéro par action, tous à venir', () => {
  const a = pret(), l = a.json('Native.build()'); assert.ok(l.length > 20);
  assert.equal(new Set(l.map(n => n.id)).size, l.length); const t = +new Date('2026-12-28T09:00:00'); for (const n of l) assert.ok(n.at > t);
});

test('rappels : une action en erreur dans la file ne fait pas perdre les suivantes', async () => {
  const a = pret(), traces = [], quand = +new Date('2026-12-28T08:30:00'), fait = id => ({ acte: 'done', extra: { d: '2026-12-28', ids: [id] }, quand });
  const [un, trois] = a.json("plan(ymd()).filter(s => s.type !== 'work' && s.id !== 'kg' && !s.done).map(s => s.id)");
  a.c.console = { error: (...m) => traces.push(m) }; a.c.actions = [fait(un), { acte: 'done', extra: { d: '2026-12-28', ids: 5 }, quand }, fait(trois)];
  a.x('Native.R = { vider: async () => ({ actions }) }; App.modeChanged = () => { rendu = true; }'); await a.x('Native.vider()');
  const D = a.json('Store.day(ymd()).done'); assert.equal(D[un].at, quand); assert.equal(D[trois]?.at, quand);
  assert.equal(traces.length, 1); assert.equal(a.x('Journal.etat.l[0].ou'), 'Notification, done'); assert.equal(a.c.rendu, true);
});

test('rappels : une action en erreur dans une notification groupée ne fait pas perdre les autres', async () => {
  const a = pret(), traces = [], quand = +new Date('2026-12-28T08:30:00');
  const ids = a.json("plan(ymd()).filter(s => s.type !== 'work' && s.id !== 'kg' && !s.done).slice(0, 3).map(s => s.id)"); assert.equal(ids.length, 3);
  a.c.console = { error: (...m) => traces.push(m) }; a.c.actions = [{ acte: 'done', extra: { d: '2026-12-28', ids }, quand }];
  a.x("let premier = true; const edit = Store.edit; Store.edit = function (...l) { if (premier) { premier = false; throw Error('essai'); } return edit.apply(this, l); }; Native.R = { vider: async () => ({ actions }) }; App.modeChanged = () => {}");
  await a.x('Native.vider()'); const D = a.json('Store.day(ymd()).done');
  assert.deepEqual(ids.map(id => D[id]?.at), [undefined, quand, quand]);
  assert.equal(traces.length, 1); assert.equal(a.x('Journal.etat.l[0].ou'), 'Notification, done ' + ids[0]); assert.equal(traces[0][1].message, 'essai');
});

// File d'une notification du 28 : boutons touchés à l'heure donnée, application visible ou non.
const filer = () => { const a = pret(), dits = []; a.c.dits = dits; a.c.syncs = 0;
  a.x('App.toast = t => { dits.push(t); }; App.modeChanged = () => {}; Native.later = () => { syncs++; }; Native.R = { vider: async () => ({ actions: actions.splice(0) }) }');
  const ids = a.json("plan(ymd()).filter(s => s.type !== 'work' && s.id !== 'kg' && !s.done).map(s => s.id)");
  return { a, dits, ids, vider: (...l) => { a.c.actions = l.map(([acte, id, h]) => ({ acte, extra: { d: '2026-12-28', ids: [id] }, quand: +new Date(h) })); return a.x('Native.vider()'); } }; };

test('rappels : « Dans 30 min » touché après minuit ne reporte rien et le dit une seule fois', async () => {
  const { a, dits, ids, vider } = filer(); a.avancer('2026-12-29T00:10');
  await vider(['later', ids[0], '2026-12-29T00:08'], ['later', ids[1], '2026-12-29T00:09'], ['later', 'pause', '2026-12-29T00:09']);
  assert.equal(dits.length, 1); assert.match(dits[0], /journée était finie.*rien n’a été reporté/); assert.equal(a.c.syncs, 1); // le rappel reprogrammé par Android est retiré
  assert.equal(a.x("Store.day('2026-12-28').shift"), undefined); await vider(); assert.equal(dits.length, 1);
});

test('rappels : le message du report après minuit attend que l’application soit visible', async () => {
  const { a, dits, ids, vider } = filer(); a.avancer('2026-12-29T00:10'); a.x('document.hidden = true');
  await vider(['later', ids[0], '2026-12-29T00:08']); assert.equal(dits.length, 0);
  a.x('document.hidden = false'); a.ecoute.visibilitychange.forEach(f => f()); assert.equal(dits.length, 1);
});

test('rappels : pas de message si l’action est cochée ensuite, ni pour un report dans la journée', async () => {
  const { a, dits, ids, vider } = filer(); a.avancer('2026-12-29T08:00');
  await vider(['later', ids[0], '2026-12-29T00:08'], ['done', ids[0], '2026-12-29T00:38']); assert.equal(dits.length, 0);
  await vider(['later', ids[1], '2026-12-28T20:00']); assert.equal(dits.length, 0); assert.equal(a.json("Store.day('2026-12-28').shift")[ids[1]], 1230);
});

// Action w2 prévue à cette heure, puis « Dans 30 min » touché ; at : heure du rappel programmé par Android, absente des gestes notés par une version antérieure.
const widget = (d, prevue) => { const a = pret('2026-12-28T12:00:00'); a.x(`Store.edit('${d}', D => { D.shift = { w2: toMin('${prevue}') }; }); Native.R = { vider: async () => ({ actions: actions.splice(0) }) }; App.modeChanged = () => {}`);
  return async (...l) => { a.c.actions = l.map(([quand, at]) => ({ acte: 'later', extra: { d, ids: ['w2'] }, quand: +new Date(quand), ...(at && { at: +new Date(at) }) })); await a.x('Native.vider()'); return a.x(`hm(plan('${d}').find(s => s.id === 'w2').time)`); }; };

test('widget : « Dans 30 min » part de l’heure prévue si elle est à venir, sinon de l’heure du geste', async () => {
  const H = a => `2026-12-28T${a}`, D = a => `2026-12-29T${a}`, h = (x, y) => app().x(`hm(${x * 60 + y})`);
  for (const avecAt of [true, false]) { const g = (quand, at) => [quand, avecAt && at];
    assert.equal(await widget('2026-12-29', '09:00')(g(H('21:00'), D('09:30'))), h(9, 30));
    assert.equal(await widget('2026-12-28', '10:15')(g(H('07:00'), H('10:45'))), h(10, 45));
    assert.equal(await widget('2026-12-28', '10:15')(g(H('10:20'), H('10:50'))), h(10, 50));
    assert.equal(await widget('2026-12-29', '23:40')(g(H('21:00'), D('23:55'))), h(23, 55)); // jamais sur le jour suivant
    assert.equal(await widget('2026-12-28', '23:40')(g(H('23:57'), D('00:27'))), h(23, 55)); }
});

test('widget : l’heure enregistrée est celle du rappel Android, même si le bouton est touché deux fois', async () => {
  const H = a => `2026-12-28T${a}`, h = (x, y) => app().x(`hm(${x * 60 + y})`);
  assert.equal(await widget('2026-12-28', '10:15')([H('07:00:00'), H('10:45')], [H('07:00:01'), H('10:45')]), h(10, 45)); // avant que le widget se redessine
  assert.equal(await widget('2026-12-28', '10:15')([H('07:00'), H('10:45')], [H('07:05'), H('11:15')]), h(11, 15)); // second report voulu
});

const EMPREINTE = 'sha256:' + 'ab'.repeat(32);
// Réponse de GitHub simulée ; `appels` compte les vérifications. Sans numéro de version, c'est la réponse elle-même qui est donnée.
// `copie` : le fichier de sauvegarde du téléphone ; null, aucun n'est choisi.
const verifier = async (reponse, installee = '0.16.0', copie = { ecrire: async () => ({ choisi: true, nom: 'moi.json', quand: new Date('2026-12-28T10:00').getTime() }) }) => {
  const a = pret(), appels = []; a.c.AbortSignal = AbortSignal; a.x(`Native.on = true; Native.version = '${installee}'; Store.edit(ymd(), D => { D.done.crea = { at: Date.now() }; })`);
  a.c.copie = copie; a.x('Native.Fichier = copie; Sauve.etat = { choisi: !!copie.ecrire }');
  a.c.fetch = async (u, o) => { appels.push([u, o]); if (reponse instanceof Error) throw reponse; return typeof reponse === 'string' ? { ok: true, status: 200, json: async () => ({ tag_name: reponse, assets: [{ name: 'workout.apk', size: 62.7e6, digest: EMPREINTE, browser_download_url: 'https://ailleurs.example/x.apk' }] }) } : reponse; };
  a.x("location.hash = '#moi'; App.boot()"); assert.equal(appels.length, 0, 'rien ne part sans toucher le bouton');
  const dit = () => a.x("document.querySelector('#maj').innerHTML"), touche = async x => { a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: x } }) } }); await new Promise(r => setImmediate(r)); return dit(); };
  await touche('maj'); return { a, appels, touche, dit: dit() };
};
test('mise à jour : seule une version plus récente se télécharge, depuis le dépôt', async () => {
  for (const [dispo, moi] of [['v0.17.0', '0.16.0'], ['v0.16.0', '0.9.0'], ['v1.0.0', '0.16.9'], ['v0.16.10', '0.16.9']]) {
    const r = await verifier(dispo, moi); assert.ok(r.dit.includes(moi) && r.dit.includes(dispo.slice(1)), r.dit); assert.match(r.dit, /Environ 63 Mo/);
    assert.match(r.dit, /data-a="majdl"/); assert.doesNotMatch(r.dit, /ailleurs/);
    assert.equal(r.appels.length, 1); assert.equal(r.appels[0][0], 'https://api.github.com/repos/guich25/workout/releases/latest'); assert.ok(!JSON.stringify(r.appels[0][1]).includes('uthorization'));
  }
  for (const [dispo, moi] of [['v0.16.0', '0.16.0'], ['v0.9.0', '0.16.0'], ['v0.16.0', '1.0.0']]) { const r = await verifier(dispo, moi); assert.match(r.dit, /à jour/); assert.doesNotMatch(r.dit, /majdl|majs/); }
});
test('mise à jour : les notes de la version se lisent avant le téléchargement, en texte simple', async () => {
  const avec = body => verifier({ ok: true, status: 200, json: async () => ({ tag_name: 'v0.17.0', body, assets: [{ name: 'workout.apk', size: 62.7e6, digest: EMPREINTE }] }) });
  let r = await avec('## Nouveautés\r\n\r\n- Voir mes \\*progrès\\* (#32)\r\n\r\n## Corrections\n\n- Garder \\<img src=x onerror=alert(1)\\> @\u200bmoi (#31)\n\nÀ installer par-dessus.');
  assert.match(r.dit, /<h3>Nouveautés<\/h3><ul class="cues"><li>Voir mes \*progrès\*<\/li><\/ul><h3>Corrections<\/h3><ul class="cues"><li>Garder &lt;img src=x onerror=alert\(1\)(>|&gt;) @\u200bmoi<\/li><\/ul>/);
  assert.doesNotMatch(r.dit, /<img|par-dessus\./); assert.ok(r.dit.indexOf('Corrections') < r.dit.indexOf('majdl'));
  for (const body of [undefined, null, 12, 'À installer par-dessus la version précédente.']) { r = await avec(body); assert.match(r.dit, /majdl/); assert.doesNotMatch(r.dit, /<h3>|<ul/); }
});
const LIEN = 'href="https://github.com/guich25/workout/releases/download/v0.17.0/workout.apk"', DIRECT = 'data-a="majdl"';
test('mise à jour : une sauvegarde automatique à jour est datée, et le téléchargement est direct', async () => {
  const ecrits = [], r = await verifier('v0.17.0', '0.16.0', { ecrire: async o => { ecrits.push(JSON.parse(o.texte)); return { choisi: true, nom: '<moi>.json', quand: new Date('2026-12-28T10:00').getTime() }; } });
  assert.equal(ecrits.length, 1); assert.ok(Object.values(ecrits[0].days).some(d => d.done.crea)); // les dernières données, écrites à la recherche
  assert.match(r.dit, /Sauvegarde à jour le 28 décembre à 10:00 dans <b>&lt;moi&gt;\.json<\/b>/); assert.ok(r.dit.includes(DIRECT)); assert.doesNotMatch(r.dit, /majs/);
});
test('mise à jour : sans sauvegarde à jour, une seule question avant de télécharger', async () => {
  const choix = async () => ({ choisi: true, nom: 'neuf.json', quand: new Date('2026-12-28T10:05').getTime() });
  for (const copie of [{ choisir: choix }, { choisir: choix, ecrire: async () => { throw new Error('ECHEC'); } }]) {
    const r = await verifier('v0.17.0', '0.16.0', copie); assert.match(r.dit, /data-a="majs"[^>]*>Mettre à jour</); assert.doesNotMatch(r.dit, /majdl|Sauvegarde à jour/);
    const q = await r.touche('majs'); assert.match(q, /data-a="majok"/); assert.match(q, /Continuer sans sauvegarder/); assert.ok(q.includes(DIRECT));
    const fini = await r.touche('majok'); assert.match(fini, /Sauvegarde à jour le 28 décembre à 10:05 dans <b>neuf\.json/); assert.ok(fini.includes(DIRECT)); assert.doesNotMatch(fini, /sans sauvegarder/);
  }
});
test('mise à jour : copie automatique en pause, la question est posée et le fichier n’est pas touché', async () => {
  let ecrits = 0; const r = await verifier('v0.17.0', '0.16.0', { ecrire: async () => { ecrits++; return { choisi: true, quand: 1 }; } }); assert.equal(ecrits, 1);
  r.a.x('Sauve.pause.garder({ on: true })'); assert.match(await r.touche('maj'), /data-a="majs"/); assert.equal(ecrits, 1);
});
test('mise à jour : une sauvegarde qui échoue est dite, une sauvegarde annulée ne change rien', async () => {
  for (const [code, dit] of [['ECHEC', /n’a pas pu être écrite/], ['ANNULE', /^(?!.*pas pu être écrite)/s]]) {
    const r = await verifier('v0.17.0', '0.16.0', { choisir: async () => { throw Object.assign(new Error(code), { code }); } }); await r.touche('majs');
    const x = await r.touche('majok'); assert.match(x, dit); assert.match(x, /data-a="majok"/); assert.match(x, /sans sauvegarder/); assert.ok(!r.a.x("document.querySelector('#toast').className")); // il cacherait le bouton assert.doesNotMatch(x, /Sauvegarde à jour/);
  }
});
test('mise à jour : hors connexion, sans version publiée ou réponse illisible, un message clair', async () => {
  const json = v => ({ ok: true, status: 200, json: async () => v });
  for (const [x, dit] of [[new TypeError('Failed to fetch'), /connexion/], [{ ok: false, status: 404 }, /Aucune version/], [{ ok: false, status: 403 }, /réponse inattendue/], [{ ok: true, status: 200, json: async () => { throw new SyntaxError(); } }, /réponse inattendue/],
    [json(null), /réponse inattendue/], [json({}), /réponse inattendue/], [json({ tag_name: 'v0.17.0', assets: [] }), /réponse inattendue/], [json({ tag_name: 'v0.17.0', assets: [{ name: 'workout.apk', size: 1 }] }), /réponse inattendue/], ['v0.17', /réponse inattendue/], ['v9.9.9/../<img>', /réponse inattendue/]]) {
    const r = await verifier(x); assert.match(r.dit, dit); assert.doesNotMatch(r.dit, /href|img|majdl/);
  }
});
// Téléchargement par le module Android, simulé : `avancer` envoie une avance, `finir` et `rater` concluent.
const telecharger = async (ok = true) => {
  const r = await verifier('v0.17.0'), faits = [], pas = {}; r.a.c.console = { ...console, error() {} }; let avancer;
  r.a.c.P = { autorise: async () => ({ ok }), autoriser: async () => { faits.push('autoriser'); ok = pas.accord; }, installer: async () => { faits.push('installer'); }, annuler: async () => { faits.push('annuler'); },
    addListener: async (_, f) => { avancer = (fait, total) => f({ fait, total }); return { remove() { faits.push('fin'); } }; },
    telecharger: o => { faits.push({ ...o }); return new Promise((f, j) => { pas.finir = f; pas.rater = code => j(Object.assign(new Error(code), { code })); }); } };
  r.a.x('Native.MajP = P'); const laisser = () => new Promise(f => setImmediate(f));
  return { ...r, faits, pas, avancer: (...x) => avancer(...x), finir: async () => { pas.finir(); await laisser(); }, rater: async c => { pas.rater(c); await laisser(); }, vu: () => r.a.x("document.querySelector('#maj').innerHTML") };
};
test('mise à jour intégrée : les étapes avancent, puis Android demande de confirmer', async () => {
  const r = await telecharger(); await r.touche('majdl'); assert.deepEqual(r.faits, [{ version: '0.17.0', empreinte: EMPREINTE }]);
  for (const t of ['Sauvegarde', 'Téléchargement', 'Vérification', 'Installation']) assert.ok(r.vu().includes(t), t); assert.match(r.vu(), /role="progressbar"/);
  r.avancer(29e6, 58e6); assert.equal(r.a.x("document.querySelector('#majb').style.width"), '50%'); assert.equal(r.a.x("document.querySelector('#majt').textContent"), '29 sur 58 Mo');
  await r.finir(); assert.deepEqual(r.faits.slice(1), ['fin', 'installer']); assert.match(r.vu(), /data-a="majinst"/); await r.touche('majinst'); assert.equal(r.faits.filter(f => f === 'installer').length, 2);
});
test('mise à jour intégrée : une sauvegarde passée n’est pas cochée comme faite', async () => {
  const r = await verifier('v0.17.0', '0.16.0', {}); r.a.c.P = { autorise: async () => ({ ok: true }), addListener: async () => ({ remove() {} }), telecharger: () => new Promise(() => {}) }; r.a.x('Native.MajP = P');
  await r.touche('majs'); assert.match(await r.touche('majdl'), /Sans sauvegarde/);
});
test('mise à jour intégrée : l’autorisation d’Android est expliquée avant, et un refus ne télécharge rien', async () => {
  const r = await telecharger(false); assert.match(await r.touche('majdl'), /autoris[\s\S]*data-a="majaut"/); assert.deepEqual(r.faits, []);
  r.pas.accord = false; await r.touche('majaut'); assert.deepEqual(r.faits, ['autoriser']); assert.match(r.vu(), /majaut/);
  r.pas.accord = true; await r.touche('majaut'); await r.touche('rien'); assert.equal(r.faits.at(-1).version, '0.17.0');
});
test('mise à jour intégrée : un échec se dit, se note, se réessaie, et le navigateur reste en secours', async () => {
  for (const [code, dit] of [['RESEAU', /connexion/], ['VERIF', /n’est pas celui/]]) {
    const r = await telecharger(); await r.touche('majdl'); await r.rater(code); assert.match(r.vu(), dit); assert.ok(r.vu().includes(DIRECT) && r.vu().includes(LIEN)); assert.ok(!r.faits.includes('installer')); assert.equal(r.a.x('Journal.etat.l[0].ou'), 'Mise à jour');
  }
});
test('mise à jour intégrée : fermer la fenêtre arrête le téléchargement, sans ouvrir l’installation plus tard', async () => {
  const r = await telecharger(); await r.touche('majdl'); r.a.x("{ const q = document.querySelector; document.querySelector = s => s === '#majb' ? null : q.call(document, s); }");
  r.avancer(1e6, 58e6); assert.ok(r.faits.includes('annuler')); await r.finir(); assert.ok(!r.faits.includes('installer'));
});
test('mise à jour : le bouton et la version n’existent que dans l’application Android', () => {
  const a = pret(), page = () => { a.x("location.hash = '#moi'; App.boot()"); return a.x("document.querySelector('#view').innerHTML"); };
  assert.doesNotMatch(page(), /mises à jour/); a.x("Native.on = true; Native.version = '0.16.0'"); assert.match(page(), /Vérifier les mises à jour.*Version 0\.16\.0/);
});

// Quatre semaines stables à 75 kg, puis un cycle de 7 jours qui fait tomber la balance.
const cycle = () => { const a = app('2027-02-10T12:00'); a.x(PROFIL);
  a.x("Store.set(s => { s.start = '2027-01-04'; s.poids = []; s.tour = [{ d: '2027-02-01', v: 88 }]; for (let i = 0; i < 30; i++) { const d = addD('2027-01-08', i); s.poids.push({ d, v: d <= '2027-02-01' ? 75 : 75 - Math.min(2, .5 * (dt(d) - dt('2027-02-01')) / 864e5) }); } s.tour.push({ d: '2027-02-08', v: 86 }); s.ceto = { max: 40, l: [{ d: '2027-02-01', fin: '2027-02-07', max: 40 }] }; })");
  return a; };

test('cétogène : le cycle et la semaine de reprise ne faussent pas la tendance', () => {
  const a = cycle(); assert.equal(a.x('avg7()'), 75); assert.ok(Math.abs(a.x('trend()')) < .01);
  assert.deepEqual(['2027-02-01', '2027-02-02', '2027-02-14', '2027-02-15'].map(d => a.x(`Ceto.faussee('${d}')`)), [false, true, true, false]);
  a.x('Store.set(s => { s.ceto.l = []; })'); assert.ok(a.x('trend()') < -.2);
});

test('cétogène : écarts du cycle, reprise mesurée au bon moment', () => {
  const a = cycle(); let m = a.json('Ceto.mesures(Ceto.liste()[0])'); assert.equal(m.kg.a, 75); assert.equal(m.kg.f, 73); assert.equal(m.kg.r, null); assert.deepEqual([m.cm.a, m.cm.f], [88, 86]);
  assert.equal(a.x("Ceto.etat('2027-02-04').j"), 4); assert.equal(a.x("Ceto.etat('2027-02-10').phase"), 'reprise'); assert.equal(a.x("Ceto.etat('2027-02-15').phase"), null);
  a.x("Store.set(s => { s.poids.push({ d: '2027-02-12', v: 74 }, { d: '2027-02-16', v: 74.6 }, { d: '2027-02-17', v: 74.4 }); })"); m = a.json('Ceto.mesures(Ceto.liste()[0])'); assert.equal(m.kg.r, 74.5);
});

test('cétogène : la prévision annonce l’eau, puis la rend', () => {
  const a = app('2027-02-10T12:00'); a.x(PROFIL); a.x("Store.set(s => { s.ceto = { max: 40, l: [{ d: '2027-02-10', fin: '2027-02-16', max: 40 }] }; })");
  const p = a.json('Ceto.prevoir(Ceto.liste()[0])'); assert.ok(p.fin[1] < p.apres[1] && p.fin[0] < p.apres[0] - 1, JSON.stringify(p));
  assert.deepEqual(a.json("Ceto.eau('2027-02-10')"), [0, 0]); assert.deepEqual(a.json("Ceto.eau('2027-02-24')"), [0, 0]);
  const b = cycle(), q = b.json('Ceto.perte()'); assert.equal(q.n, 1); assert.ok(q.part > 0 && q.part < 1);
});

test('cétogène : refusé aux mineurs, aux points de santé et aux poids trop bas ; corde allégée le deuxième jour', () => {
  const a = cycle(); assert.equal(a.x('Ceto.refus()'), ''); const r = f => { a.x(`Store.set(s => { ${f} })`); return a.x('Ceto.refus()'); };
  assert.ok(r('s.p.age = 16')); assert.equal(r('s.p.age = 30'), ''); assert.ok(r('s.medic = 1')); assert.ok(r("s.medic = 0; s.bilan = { sante: ['enceinte'] }")); assert.ok(r('s.bilan = null; s.p.taille = 215'));
  a.x('Store.set(s => { s.p.taille = 175; })'); const n = d => a.x(`rx('rope', '${d}').sets`); assert.equal(n('2027-02-01'), n('2027-02-02') + 2); assert.equal(n('2027-02-08') , a.x("EXO.rope.rounds"));
});

const AJOUTS = ['scissor', 'altfoot', 'swingkick', 'boxer', 'offstep', 'twister', 'skijump', 'buttkick', 'slunge', 'skier', 'popsquat', 'sprint', 'slrdl', 'brow', 'gcurl', 'triext', 'crushp'];
test('banque : chaque exercice a sa fiche, sa pose, ses muscles, son matériel et une dose jouable', () => {
  const a = pret();
  assert.deepEqual(AJOUTS.filter(x => !a.x(`'${x}' in EXO`)), []);
  const l = a.json(`Object.entries(EXO).flatMap(([x, e]) => { const poses = e.poses || [e.pose], non = []; if (!e.n || !e.cue.length || !e.err || !e.lvls.length || !GRP[e.g] || e.mus && !MUS[e.mus]) non.push('fiche');
    for (const p of e.kind === 'flow' ? e.flow.map(f => f[1]) : poses) { const P = P3[p]; if (!P) { non.push('pose ' + p); continue; } if (!P.m.length) non.push('muscles ' + p); if (!POSE[p]) non.push('mannequin plat ' + p);
      if (e.kind !== 'flow') { const fin = ((P.K || [0, 1]).length - 1) / (P.pas || 1); if (!!P.kb !== !!e.kb) non.push('kettlebell'); if (!!P.rope !== (e.need === 'rope')) non.push('corde'); if (P.rope && (!e.bpm || !e.bruit || P.K && P.K.length !== 2 * P.rope + 1)) non.push('sauts'); for (const f of e.ph || []) if (f[2] > fin || f[3] > fin) non.push('phase ' + f[0]);
        for (let s = 0; s < 3; s += .05) { const q = Player.sample(rx(x), s, { boucle: 1 }); if (!(q.t > -1e-9 && q.t < fin + 1e-9)) { non.push('instant ' + s); break; } FIG.svg(p, q.t, q.spin).includes('NaN') && non.push('dessin'); } } }
    if (e.kind === 'interval' && e.iv.length !== e.lvls.length || e.kind === 'reps' && !(e.lo <= e.start && e.start <= e.hi && e.ph)) non.push('dose'); return non.map(n => x + ' : ' + n); })`);
  assert.deepEqual(l, []);
  assert.deepEqual(a.json("Object.keys(EXO).filter(x => EXO[x].need === 'rope' && !PLACE.includes(x))"), []); assert.equal(a.x("Circuit.unite('boxer', 50)"), '50 sauts');
  // en l'air au milieu de chaque saut, quand la corde passe sous les pieds
  assert.deepEqual(a.json("[0, .5, 1, 1.5].map(x => Saut.t(P3.boxer, x))"), [0, 1, 2, 3]); assert.ok(a.json("[0, .25, .5, .75, .9].map(x => [Saut.t(P3.rope, x), Saut.t({ ...P3.rope, K: [0, 1] }, x)])").every(([u, v]) => u === v && u <= 1)); assert.ok(Math.abs(a.x('Saut.x(P3.boxer, Saut.t(P3.boxer, 1.3))') - 1.3) < 1e-9);
});

test('banque : les exercices ajoutés ne changent pas un programme déjà en place', () => {
  const vue = (a, eq, zone, hors) => { a.x(`Store.set(s => { s.eq = { kb: true, bar: true, dipbars: true, armrest: true, rope: true, ...${JSON.stringify(eq)} }; s.fragile = ${JSON.stringify(zone)}; s.hors = ${JSON.stringify(hors)}; })`);
    return a.json(`['equilibre', 'souffle'].map(k => { Parcours.choisir(k); return [0, 1, 2, 3, 4, 5, 6].map(i => plan(addD(ymd(), i)).filter(s => s.type === 'work').map(s => s.x + ' ' + s.s)); })`); };
  const neuf = pret(), vieux = pret(); vieux.x(`for (const x of ${JSON.stringify(AJOUTS)}) delete EXO[x]`);
  for (const eq of [{}, { kb: false }, { rope: false }, { bar: false, dipbars: false }, { calme: true }, { petit: true }, { rope: false, petit: true, calme: true }]) for (const zone of [[], ...Object.keys(neuf.json('ZONES')).map(z => [z])]) for (const hors of [[], ['rope', 'row', 'pushup', 'rdl']])
    assert.deepEqual(vue(neuf, eq, zone, hors), vue(vieux, eq, zone, hors), JSON.stringify([eq, zone, hors]));
  const courte = a => { vue(a, {}, [], []); return a.json('[5, 15].map(m => Eclair.propose(m).map(p => p.x))'); }; assert.deepEqual(courte(neuf), courte(vieux));
});

test('démonstrations réalistes : chaque mouvement a ses images, complètes et avec ses muscles', () => {
  const a = pret(), D = new URL('../www/rendus/', import.meta.url);
  // les suites attendues, telles que l'application les demande (voir scripts/rendu/poses.cjs)
  const suites = a.json(`(() => { const az = n => P3[n].az ?? 38, loin = (x, y) => Math.abs(((x - y + 540) % 360) - 180) > .6, l = [['corps@f', 'corps'], ['corps@d', 'corps']];
    for (const n in P3) { if (n === 'corps' || n.endsWith('!')) continue; l.push([n, n]); const e = FAUTE[n]; if (e) { l.push([n + '!', n]); if (loin(e.az ?? az(n), az(n))) l.push([n + '@e', n]); } if (P3[n].alt) l.push([n + '~', n]);
      for (const [v, x] of [['p', 0], ['f', 90], ['d', -90]]) if (loin(x, az(n))) { l.push([n + '@' + v, n]); if (P3[n].alt && v === 'p') l.push([n + '~@p', n]); } } return l; })()`);
  const manque = suites.map(([n]) => n).filter(n => !existsSync(new URL(n.replace('~', '_m').replace('!', '_e').replace('@', '-') + '.js', D))); assert.deepEqual(manque, []);
  for (const [n, p] of suites) {
    const o = JSON.parse(readFileSync(new URL(n.replace('~', '_m').replace('!', '_e').replace('@', '-') + '.js', D), 'utf8').replace(/^[^,]+,/, '').replace(/\);\s*$/, '')), autre = n.includes('~');
    assert.equal(o.t[0], 0, n); assert.ok(o.t.every((t, i) => !i || t > o.t[i - 1]), n); if (!o.c) assert.equal(inflateSync(Buffer.from(o.f, 'base64')).length, (o.t.length - 1) * 2 * (o.w >> 3) * (o.h >> 3), n); if (!o.c) assert.equal(o.t.at(-1), a.x(`(P3['${p}'].K || [0, 1]).length - 1`), n);
    for (const k of p === 'corps' ? ['pec', 'dos', 'qua', 'fes', 'mol'] : n.endsWith('!') ? a.json(`FAUTE['${p}'].z`) : a.json(`[P3['${p}'], ...Object.values(P3['${p}'].par || {})].flatMap(q => [...(q.m || []), ...(q.s || [])])`)) assert.ok(o.k.includes(autre ? k.replace(/\.[rl]$/, c => c === '.r' ? '.l' : '.r') : k), `${n} ${k}`);
  }
});

test('le premier du mois s’écrit « 1er »', () => {
  const a = pret(), f = d => a.x(`fr('${d}', { day: 'numeric', month: 'long' })`); assert.equal(f('2027-01-01'), '1er janvier'); assert.equal(f('2027-01-11'), '11 janvier'); assert.equal(a.x("fr('2027-01-01', { month: 'long', year: 'numeric' })"), 'janvier 2027');
});

// Placement des mains attendu pour chaque variante des tractions, dans l'ordre des niveaux.
const LARGE = /Mains un peu plus écartées que les épaules, paumes vers l’extérieur, face à l’avant[.<]/, MAINS = [LARGE, /Mains à largeur d’épaules, paumes vers l’intérieur, face à toi[.<]/, LARGE];
test('tractions : la position des mains est lue et dite avant la première série, selon la variante', () => {
  for (const [lvl, attendu] of MAINS.entries()) {
    const a = pret(), el = a.c.document.getElementById('player'); a.x(`globalThis.dits = []; Voix.dire = t => { dits.push(t); }; Store.set(s => { s.chauf = true; s.prog.pullup = { lvl: ${lvl}, reps: 5, slow: 0 }; }); Player.open(ymd(), 'essai', 'pullup')`);
    el.ecoute.click({ target: { closest: q => q === '[data-p]' ? { dataset: { p: 'sansch' }, setAttribute() {} } : null } });
    assert.match(el.innerHTML, attendu); assert.match(el.innerHTML, /Abaisse les épaules/);
    const dit = a.json('dits').at(-1); assert.match(dit, attendu); assert.ok(dit.search(attendu) < dit.indexOf('série'), 'les mains passent avant le nombre de séries');
  }
});

test('tractions : la fiche donne la position des mains de la variante actuelle, les autres exercices ne changent pas', () => {
  const a = pret(), fiche = x => a.x(`App.exo('${x}'); document.querySelector('#sheet').innerHTML`);
  a.x("for (const p of ['pullup', 'pullupS', 'hang', 'row']) delete P3[p]"); // le corps 3D n'est pas chargé ici : la fiche se dessine sans ses muscles
  for (const [lvl, attendu] of MAINS.entries()) { a.x(`Store.set(s => { s.prog.pullup = { lvl: ${lvl}, reps: 5, slow: 0 }; })`); assert.match(fiche('pullup'), attendu); }
  for (const x of ['hang', 'row']) assert.doesNotMatch(fiche(x), /paumes vers|undefined/);
  // Un exercice personnel peut demander une autre prise : on ne lui invente pas la sienne.
  a.x("globalThis.perso = Exos.creer({ n: 'Tractions prise serrée', base: 'pullup', sets: 3, start: 5, rest: 90 }); Exos.poser()"); assert.doesNotMatch(fiche(a.x('perso')), /paumes vers|undefined/); assert.match(fiche(a.x('perso')), /prise serrée/);
});

// La démonstration et le texte doivent rester d'accord : x devant, paume (an, bn) vers l'avant ou vers soi, a[2] écart du poignet au milieu du corps.
test('tractions : le texte suit la démonstration', () => {
  const a = pret(), P = a.json('["pullup", "pullupS", "pullupA", "pullupL"].map(k => [P3[k].A, P3[k].B].map(f => [f.an[0], (f.bn || f.an)[0], f.a[2]]))');
  assert.deepEqual(P.map(([A, B]) => [A[0], A[1], B[0], B[1]]), [[1, 1, 1, 1], [-1, -1, -1, -1], [1, -1, 1, -1], [1, 1, 1, 1]]);
  const [pro, sup, alt, large] = P.map(([A]) => A[2]); assert.ok(pro > alt && pro > sup && large > pro * 1.3);
});

test('tractions : la fiche montre les quatre prises et leur consigne, sans changer les niveaux', () => {
  const a = pret(); a.x("for (const p in P3) if (p !== 'corps') delete P3[p]; App.exo('pullup')");
  const html = a.x("document.querySelector('#sheet').innerHTML"); for (const t of ['Pronation', 'Supination', 'Alternée', 'Large']) assert.ok(html.includes('>' + t + '</button>'), t);
  const zone = a.c.document.getElementById('fiche'); let montre = 'pullup';
  const vue = k => { a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: 'prise', x: montre, k } }) } }); montre = k; return zone.innerHTML; };
  assert.match(vue('pullupA'), /data-k="pullupA" aria-pressed="true"[^]*une paume face à l’avant, l’autre face à toi/); assert.match(vue('pullupL'), /data-k="pullupL" aria-pressed="true"[^]*nettement plus écartées/); assert.match(vue('pullup'), LARGE);
  assert.deepEqual(a.json('EXO.pullup.poses'), ['pullup', 'pullupS', 'pullup']); assert.equal(a.x("rx('pullup').pose"), 'pullup'); assert.equal(a.x("EXO.pullup.lvls.length"), 3);
});

// Le corps 3D réel, peau comprise : distance de chaque partie de la main à la surface de la barre, en millimètres.
test('tractions : les mains entourent la barre, du bon côté et à la bonne largeur', () => {
  const c = { window: {}, document: {}, atob }; vm.createContext(c);
  vm.runInContext(['corps-data', 'poses', 'corps', 'erreurs'].map(f => readFileSync(new URL(`../www/${f}.js`, import.meta.url), 'utf8')).join('\n') + ';globalThis.r = { Corps, CORPS, P3 }', c);
  const { Corps, CORPS, P3 } = c.r, os = CORPS.os, n = CORPS.n, b = Buffer.from(CORPS.b, 'base64'), J = b.subarray(n * 9), W = b.subarray(n * 14), ix = Object.fromEntries(os.map((o, i) => [o[0], i])), parts = {};
  for (let i = 0; i < n; i++) { const k = [0, 1, 2, 3].reduce((m, j) => W[i * 4 + j] > W[i * 4 + m] ? j : m, 0), q = os[J[i * 4 + k]][0].match(/^(hand|index|middle|ring|pinky|thumb)(_0[123])?_([rl])$/); if (q) (parts[q[1] + (q[2] || '') + q[3]] ??= []).push(i); }
  const tourne = (T, k, v) => [0, 1, 2].map(r => T.P[k][r] + [0, 1, 2].reduce((s, j) => s + T.W[k][j][r] * (v[j] - os[k][2 + j]), 0));
  const peau = (T, i) => { const o = [0, 0, 0], v = [0, 1, 2].map(j => b.readInt16LE(i * 6 + j * 2) * CORPS.k); for (let j = 0; j < 4; j++) { const w = W[i * 4 + j] / 255; if (w) tourne(T, J[i * 4 + j], v).forEach((x, r) => o[r] += x * w); } return o; };
  const Y = 2.285, R = .016, loin = (T, p) => 1000 * Math.min(...parts[p].map(i => { const q = peau(T, i); return Math.hypot(q[0], q[1] - Y) - R; }));
  // sens des paumes (droite, gauche) et distance entre les mains rapportée à celle des épaules
  const ATTENDU = { pullup: [1, 1, 1.3, 1.6], pullupS: [-1, -1, .9, 1.05], pullupA: [1, -1, .9, 1.1], pullupL: [1, 1, 1.9, 2.1] }, epaules = 2 * os[ix.upperarm_r][4];
  for (const [nom, [d, g, min, max]] of Object.entries(ATTENDU)) for (const p of [nom, nom + '!']) for (const t of [0, .25, .5, .75, 1]) {
    const T = Corps.solve(Corps.frame(p, t)), os_ = k => T.P[ix[k]], ou = `${p} ${t}`, large = (os_('middle_01_r')[2] - os_('middle_01_l')[2]) / epaules; assert.ok(large > min && large < max, `${ou} écart ${large}`);
    for (const [s, sens] of [['r', d], ['l', g]]) {
      const bout = f => tourne(T, ix[f + '_03_' + s], os[ix[f + '_03_' + s]].slice(5)), m = loin(T, 'hand' + s); assert.ok(m > -6 && m < 4, `${ou} ${s} paume ${m}`);
      for (const f of ['index', 'middle', 'ring', 'pinky']) {
        const l = [1, 2, 3].map(i => loin(T, `${f}_0${i}${s}`)); assert.ok(Math.min(...l) > -9 && Math.max(...l) < 4, `${ou} ${s} ${f} ${l}`);
        assert.ok(os_(`${f}_01_${s}`)[0] * sens < -.016 && bout(f)[0] * sens > .016, `${ou} ${s} ${f} : d'un côté de la barre à l'autre`);
      }
      const l = Math.min(loin(T, 'thumb_02' + s), loin(T, 'thumb_03' + s)), q = bout('thumb'); assert.ok(l > -4 && l < 5, `${ou} ${s} pouce ${l}`); assert.ok(q[0] * sens > .03 && os_('thumb_02_' + s)[1] < Y - R, `${ou} ${s} pouce : il passe sous la barre et se referme devant`);
      const poignet = os_('hand_' + s), coude = os_('lowerarm_' + s), v = (a, b) => a.map((x, i) => x - b[i]), u = v(poignet, coude), w = v(os_('middle_01_' + s), poignet), angle = Math.acos(u.reduce((x, y, i) => x + y * w[i], 0) / Math.hypot(...u) / Math.hypot(...w)) * 180 / Math.PI;
      if (p === nom) assert.ok(angle < 40, `${ou} ${s} poignet plié de ${angle}°`);
    }
  }
});

test('voix du coach : la française naturelle d’abord, et le choix est gardé', async () => {
  const a = pret(); let dit; const v = (name, lang) => ({ name, lang, voiceURI: name });
  a.c.speechSynthesis = { getVoices: () => [v('English', 'en-US'), v('Québec', 'fr-CA'), v('Basique', 'fr-FR'), v('Denise Natural', 'fr-FR')], cancel() {}, speak: u => { dit = u.voice?.name; } };
  a.c.SpeechSynthesisUtterance = class {};
  await a.x('Voix.preparer()'); assert.deepEqual(a.json('Voix.liste.map(v => v.n)'), ['Denise Natural', 'Basique', 'Québec']);
  a.x("Voix.dire('Repos.')"); assert.equal(dit, 'Denise Natural');
  await a.x("Voix.choisir('Basique')"); a.x("Voix.dire('Repos.')"); assert.equal(dit, 'Basique');
  a.x('Voix.choix = ""'); await a.x('Voix.lire()'); assert.equal(a.x('Voix.choix'), 'Basique');
});

test('ton du coach : le test fait entendre les quatre phrases et garde le ton choisi', async () => {
  const a = pret(), dit = []; a.c.speechSynthesis = { getVoices: () => [{ name: 'Denise', lang: 'fr-FR', voiceURI: 'd' }], cancel() { dit.length = 0; }, speak: u => dit.push(u.t) };
  a.c.SpeechSynthesisUtterance = class { constructor(t) { this.t = t; } };
  await a.x("App.tester('direct')"); assert.equal(a.x('S().ton'), 'direct'); assert.deepEqual(dit, a.json('Object.keys(QUAND).map(k => TONS.direct[k])'));
  await a.x("App.tester('doux')"); assert.deepEqual(dit, a.json('Object.keys(QUAND).map(k => TONS.doux[k])')); // le ton d'avant est coupé
  for (const k of a.json("Object.keys(TONS.sobre).filter(k => k !== 'n' && k !== 'd')")) assert.ok(a.json('QUAND')[k], k);
  dit.length = 0; a.x('Store.set(s => { s.voix = false; })'); await a.x("App.tester('sobre')"); assert.deepEqual(dit, []); assert.match(a.x("document.querySelector('#sheet').innerHTML"), /coupé/);
});

test('variante : nommée quand elle change l’exercice, celle du jour où il a été fait', () => {
  const a = pret('2026-12-29T10:40:00'), n = (x, l) => a.json(`variante(EXO.${x}, ${l})`);
  assert.deepEqual(n('pullup', 0), { n: 'Tractions négatives', d: 'Monte avec un appui' }); assert.equal(n('rope', 1).n, 'Corde à sauter'); assert.equal(n('squat', 0).n, 'Squats'); assert.equal(n('mob', 0).n, 'Mobilité');
  a.x("Store.set(s => { s.startAt = 0; s.prog.pullup = { lvl: 1, reps: 5, slow: 0 }; }); Store.edit(ymd(), D => { D.add = { x1: { time: 700, x: 'pullup' }, x2: { time: 800, x: 'pullup' } }; D.done.x1 = { at: 1, x: 'pullup', lvl: 0, sets: [5], side: 1 }; })");
  assert.deepEqual(a.json("plan(ymd()).filter(s => s.plus).map(s => s.t)"), ['Tractions négatives', 'Tractions en supination']);
});

test('progrès : « Ça marche » jamais quand une mesure va contre l’objectif', () => {
  const a = pret(); a.x('Store.set(s => { s.p.cible = 76; s.poids = [{ d: ymd(), v: 82 }]; })');
  const c = (f, t, tour = 0) => a.x(`Preuve.conclusion(${f}, ${t}, ${tour})`);
  assert.match(c(10, -0.4), /^Ça marche/);
  for (const [f, t] of [[null, -0.4], [10, null]]) assert.match(c(f, t), /^Bon début/);
  for (const [f, t, tour] of [[10, -0.9], [10, 0], [10, 0.3], [-5, -0.4], [0, null], [2, -0.4], [10, -0.4, 5]]) assert.doesNotMatch(c(f, t, tour), /Ça marche|Bon début/);
  assert.equal(c(null, null), 'Encore trop tôt pour juger');
  a.x('Store.set(s => { s.p.cible = 82.3; })'); assert.match(c(10, 0), /^Ça marche/);
  a.x(`Store.set(s => { s.p.cible = null; s.bilan = { but: 'gras' }; })`); assert.doesNotMatch(c(10, 0.7), /Ça marche/);
  a.x(`Store.set(s => { s.bilan = { but: 'muscle' }; })`); assert.doesNotMatch(c(null, 0.7), /Ça marche|Bon début/);
});

test('progrès : aucun gain de force annoncé après le retour à une variante plus facile', () => {
  const a = pret(), f = lvls => a.x(`(() => { Store.set(s => { s.days = {}; }); ${JSON.stringify(lvls)}.forEach(([lvl, n], i) => Store.edit(addD(ymd(), i - 9), D => { D.done.b0 = { at: 1, x: 'pushup', lvl, sets: [n], side: 1, feel: 'good', sec: 60 }; })); return Preuve.force(addD(ymd(), -28), ymd()).moy; })()`);
  assert.ok(f([[1, 8], [1, 10], [1, 12]]) > 0);
  assert.equal(f([[1, 8], [1, 10], [1, 12], [0, 7], [0, 6]]), null);
});

// Touche un record de l'écran Progrès et rend le panneau ouvert. `l` : [jours avant aujourd'hui, variante, séries, ressenti].
const evolution = (x, l) => { const a = pret('2026-12-29T18:00:00');
  a.x(`${JSON.stringify(l)}.forEach(([j, lvl, sets, feel, kg], i) => Store.edit(addD(ymd(), -j), D => { D.done['x' + i] = { at: i + 1, x: '${x}', lvl, sets, side: 1, feel, sec: 60, kg }; })); location.hash = '#prog'; App.boot(); document.querySelector('#view').innerHTML = ''`);
  const touche = o => a.ecoute.click[0]({ target: { closest: () => ({ dataset: o }) } }), html = q => a.x(`document.querySelector('${q}').innerHTML`);
  touche({ a: 'page', k: 'defis' }); assert.ok(html('#view').includes(`data-a="evo" data-x="${x}"`)); touche({ a: 'evo', x }); return html('#sheet'); };
test('évolution : courbe de la meilleure série, changement de variante nommé, séances avec leur ressenti', () => {
  const h = evolution('pushup', [[9, 0, [18, 15], 'easy'], [6, 0, [20, 16], 'good'], [3, 1, [8, 7], 'hard'], [1, 1, [9, 8], 'tough'], [1, 1, [10, 6], 'partial'], [0, 1, [11, 9], null]]);
  assert.equal(h.split('class="pt"').length - 1, 6); assert.equal(h.split('stroke-dasharray').length - 1, 1); assert.match(h, />Niveau 2</);
  assert.equal(h.match(/class="ln" d="([^"]+)"/)[1].split('M').length - 1, 2);
  assert.match(h, /aria-label="Meilleure série par séance, 6 séances : 18 le 20 décembre, 11 le 29 décembre, maximum 20\. Pompes à partir du 26 décembre\."/);
  const l = h.split('<li>').slice(1); assert.equal(l.length, 6);
  for (const [i, t] of [['29 décembre', '11, 9', 'Ressenti non indiqué'], ['28 décembre', '10, 6', 'Pas terminé'], ['28 décembre', '9, 8', 'Difficile, mais terminé'], ['26 décembre', '8, 7', 'Trop dur'], ['23 décembre', '20, 16', 'Pompes sur les genoux. Juste bien']].entries()) for (const m of t) assert.ok(l[i].includes(m), m);
});
test('évolution : une charge plus lourde coupe la courbe et se lit, une charge inconnue le reste', () => {
  const h = evolution('goblet', [[9, 0, [15], 'good'], [6, 0, [18], 'good', 16], [3, 0, [20], 'good', 16], [1, 0, [8], 'good', 20]]);
  assert.equal(h.split('stroke-dasharray').length - 1, 2); assert.match(h, />20 kg</); assert.match(h, /changement de charge/); assert.match(h, /Charge inconnue\. Juste bien/); assert.match(h, /20 kg\. Juste bien/);
});
test('évolution : une seule séance, pas de courbe ; une tenue se lit en secondes ; valeurs égales', () => {
  const un = evolution('plank', [[2, 0, [40, 35], 'good']]); assert.doesNotMatch(un, /<svg viewBox="0 0 330/); assert.match(un, /40, 35 s/); assert.match(un, /27 décembre/);
  for (const v of [40, 0]) { const h = evolution('plank', [[3, 0, [50], 'good'], [2, 0, [v], 'good'], [1, 0, [v], 'good']]); assert.doesNotMatch(h, /NaN|Infinity/); assert.match(h, /en secondes/); assert.doesNotMatch(h, /stroke-dasharray/); }
  assert.doesNotMatch(evolution('plank', [[2, 0, [40], 'good'], [1, 0, [40], 'good']]), /NaN|Infinity/);
});

test('records, mois et preuve : deux charges ne se comparent pas, une charge inconnue le reste', () => {
  const a = pret('2026-12-28T09:00:00'); a.x("Store.set(s => { s.start = '2026-10-05'; s.startAt = 0; s.eq.kg = [16, 20]; })");
  const note = l => l.forEach(([d, kg, n], i) => { a.c.q = { at: 1, x: 'goblet', lvl: 0, sets: [n], side: 1, feel: 'good', sec: 60, ...(kg ? { kg } : {}) }; a.x(`Store.edit('${d}', D => { D.done.g${i} = q; })`); });
  note([['2026-11-10', 0, 18], ['2026-11-12', 16, 14], ['2026-12-10', 16, 15], ['2026-12-12', 20, 8]]);
  a.c.location.hash = '#prog'; a.x('App.boot()');
  assert.deepEqual(a.json('Charge.groupes(allWork()).map(([k, l]) => [k, l.length])'), [[20, 1], [16, 2], [0, 1]]);
  assert.deepEqual(a.json("Mois.calc('2026-12').rec"), [{ x: 'goblet', b: 15, o: 14, kg: 16 }]);
  const f = () => a.json("Preuve.force('2026-10-05', ymd())");
  assert.equal(f().moy, null); assert.ok(f().l[0].dur); assert.equal(f().l[0].kg, 20);
  note([['2026-12-13', 20, 8], ['2026-12-14', 20, 10], ['2026-12-15', 20, 10]]); assert.ok(f().moy > 0);
});

test('restauration : une séance sans liste est refusée', () => {
  const a = pret(); a.x(`Store.set(s => { s.perso = [{ id: 'z', n: 'Ma séance' }]; })`);
  assert.throws(() => a.x('App.essayer()'));
});

// Séances au temps de la carte, avec des exercices de la banque.
const AU_TEMPS = `
  const corde = { id: 1, n: 'Corde et HIIT', on: 20, off: 0, pause: 30, t: 1, l: [], b: ['Corde', 'HIIT', 'Corde', 'HIIT', 'Corde', 'HIIT'].map(n => ({ n, l: (n === 'Corde' ? ['rope', 'rope', 'rope'] : ['jack', 'climb', 'high']).map(x => ({ x })) })) };
  const kettle = { id: 2, n: 'Kettlebell', on: 40, off: 20, pause: 20, t: 2, l: [], b: [{ n: '', l: [{ x: 'swing' }, { x: 'goblet' }, { x: 'lunge', cote: 'd' }, { x: 'lunge', cote: 'g' }, { x: 'press', cote: 'd' }, { x: 'press', cote: 'g' }, { x: 'row' }, { x: 'goblet' }, { x: 'plank' }, { x: 'pushup' }] }] };
  Store.set(s => { s.perso = [{ id: 3, n: 'Ancienne', l: [{ x: 'pushup', s: 3, n: 10 }], c: false, t: 3 }, corde, kettle]; s.chauf = false; });`;
const auTemps = () => { const a = pret(); a.x(AU_TEMPS); return a; };
const guide = a => { const el = a.c.document.getElementById('player'); return { el, touche: g => el.ecoute.click({ target: { closest: q => q === '[data-g]' ? { dataset: { g } } : null } }) }; };

test('séance au temps : la durée affichée est celle du guidage, sans repos après le dernier exercice', () => {
  const a = auTemps();
  assert.equal(a.x('AuTemps.duree(S().perso[1])'), 6 * 3 * 20 + 5 * 30); assert.equal(a.x('AuTemps.duree(S().perso[2])'), 2 * 10 * 60 - 20);
  assert.match(a.x('AuTemps.resume(S().perso[2])'), /^19 min 40, 10 exercices, 2 tours$/);
  for (const [i, sec, n] of [[1, 510, 18], [2, 1180, 20]]) {
    a.x(`Guide.open(S().perso[${i}]); Guide._avance(8)`);
    a.x(`for (let t = 0; t < ${sec} * 4 - 1; t++) Guide._avance(.25)`); assert.ok(a.x('!Guide.etat.fin'), 'fini trop tôt');
    a.x('Guide._avance(.25)'); assert.ok(a.x('Guide.etat.fin')); assert.equal(a.x('Object.keys(Guide.etat.fait).length'), n); assert.equal(a.x('Math.round(Guide.etat.s)'), sec);
    a.x('Guide.back()'); assert.ok(!a.x('Player.shown'));
  }
});

test('séance au temps : bloc, tour, côté et exercice suivant affichés ; pause, passer, revenir', () => {
  const a = auTemps(), { el, touche } = guide(a);
  a.x('Guide.open(S().perso[1])'); touche('next'); assert.match(el.innerHTML, /Bloc 1 sur 6, Corde/); assert.match(el.innerHTML, /Ensuite : corde à sauter</);
  touche('next'); touche('next'); assert.match(el.innerHTML, /après 30 s de repos/); touche('next'); assert.match(el.className, /pl-rest/); assert.match(el.innerHTML, /Bloc 2 sur 6, HIIT/);
  touche('back'); assert.match(el.className, /pl-work/); assert.equal(a.x('Guide.etat.i'), 3);
  a.x('Guide._avance(12)'); touche('back'); assert.equal(a.x('Guide.etat.i'), 3); assert.equal(a.x('Guide.etat.el'), 0);
  touche('pause'); assert.ok(!a.x('Guide.etat.run')); touche('pause'); assert.ok(a.x('Guide.etat.run')); touche('close');
  const b = auTemps(), g = guide(b); let vu; b.c.vu = o => { vu = o; }; b.x('FIG.draw = (el, p, t, o) => vu(o)');
  b.x('Guide.open(S().perso[2]); Guide._avance(8 + 4 * 60 + 1)'); assert.match(g.el.innerHTML, /Développé kettlebell, côté droit/); assert.match(g.el.innerHTML, /Tour 1 sur 2/); const droit = vu.mir; assert.ok(vu.cote);
  b.x('Guide._avance(60)'); assert.match(g.el.innerHTML, /côté gauche/); assert.notEqual(vu.mir, droit);
});

test('séance au temps : les secondes comptent, sans record de répétitions, défi, figure ni progression', () => {
  const a = auTemps(), lire = () => a.json(`[S().prog, Defi.record('pushup'), Previ.exercices(), Object.keys(FIGURES).map(k => Figure.etape(k)), rx('pushup').sets, rx('pushup').reps, Mois.calc(ymd().slice(0, 7)).rec]`);
  a.x(`saveWork(addD(ymd(), -1), 'x1', 'pushup', [8, 8], null, 60); Store.set(s => { s.tests = [{ d: addD(ymd(), -3), pushup: 15 }]; s.defi = { k: 'pushup', but: 30, d: addD(ymd(), -3) }; })`);
  const avant = lire(); a.x(`AuTemps.noter(ymd(), 't1', S().perso[2], AuTemps.prevus(S().perso[2]), 1180)`); assert.deepEqual(lire(), avant);
  const W = a.json(`allWork().filter(w => w.tps)`), p = W.find(w => w.x === 'press');
  assert.deepEqual(p.tps, [40, 40, 40, 40]); assert.deepEqual(p.sets, []); assert.equal(p.sec, 160); assert.deepEqual(W.find(w => w.x === 'plank').sets, [40, 40]);
  assert.ok(a.x(`Recup.etat().del.v`) > 0); assert.equal(a.x(`Mois.calc(ymd().slice(0, 7)).mus.epa`), 4);
  assert.match(a.x(`Coach.recap(mondayOf(ymd()), mondayOf(ymd()))`), /Développé kettlebell.* : 40, 40, 40, 40 s de travail au temps/); a.x('App.essayer()');
});

test('séance au temps quittée avant la fin : rien de perdu sans le demander, le travail fait peut être gardé', () => {
  const a = auTemps(), { el, touche } = guide(a), fait = () => a.json('Object.values(Store.day(ymd()).done || {})');
  a.x('Guide.open(S().perso[1]); Player.back()'); assert.ok(!a.x('Player.shown'), 'rien de fait : on sort');
  a.x('Guide.open(S().perso[1]); Guide._avance(8 + 20 + 12)'); a.x('Player.back()'); assert.ok(a.x('Player.shown')); assert.match(el.innerHTML, /32 s de travail/); assert.equal(fait().length, 0);
  a.x('Player.back()'); assert.match(el.className, /pl-work/); touche('close'); touche('garder'); assert.ok(!a.x('Player.shown'));
  assert.deepEqual(fait().find(v => v.x === 'rope').tps, [20, 12]); assert.equal(fait().find(v => v.sea).sec, 32);
  a.x('Guide.open(S().perso[1]); Guide._avance(8 + 20)'); touche('close'); touche('jeter'); assert.equal(fait().length, 2);
});

test('séance au temps ajoutée à une journée : au planning, lancée de là, cochée à la fin, décochée en entier', () => {
  const a = auTemps(); a.x(`Store.edit(ymd(), D => { D.add = { a0: { sea: 2, time: 1200 } }; })`);
  const s = () => a.json(`plan(ymd()).find(s => s.id === 'a0')`); assert.equal(s().t, 'Kettlebell'); assert.equal(s().r.sec, 1180); assert.equal(s().time, 1200); assert.ok(!s().done);
  assert.ok(a.json('Native.build()').find(n => n.extra.id === 'a0').actes.includes('go'));
  a.x(`Guide.open(S().perso[2], ymd(), 'a0'); Guide._avance(8 + 1180); Guide.back()`); assert.equal(s().done.sec, 1180);
  const liste = `Sante.garder({ on: true, possible: true, accords: ['WRITE_EXERCISE'], depuis: ymd() }); Sante.liste().filter(o => o.type === 'seance').length`; assert.equal(a.x(liste), 1);
  a.x(`undo(ymd(), 'a0')`); assert.ok(!s().done); assert.equal(a.x('allWork().length'), 0);
  a.x(`App.geste('done', { d: ymd(), id: 'a0' }, Date.now())`); assert.equal(s().done.sec, 1180); assert.equal(a.x(`allWork().find(w => w.x === 'press').sec`), 160);
  // Séance supprimée ensuite : le jour fait reste, le jour à venir ne montre plus rien.
  a.x(`Store.edit(addD(ymd(), 1), D => { D.add = { a0: { sea: 2, time: 1200 } }; }); Store.set(s => { s.perso = []; })`); assert.equal(s().t, 'Kettlebell'); assert.equal(a.x(`plan(addD(ymd(), 1)).some(s => s.id === 'a0')`), false); a.x('App.essayer()');
});

test('séance au temps : exercice impossible signalé, jamais remplacé', () => {
  const a = auTemps(), { el } = guide(a); assert.equal(a.x('AuTemps.alerte(S().perso[1], ymd())'), '');
  a.x(`Store.set(s => { s.eq.rope = false; s.hors = ['jack']; })`); assert.match(a.x('AuTemps.alerte(S().perso[1], ymd())'), /corde à sauter, jumping jacks/);
  a.x('Guide.open(S().perso[1])'); assert.match(el.innerHTML, /Rien n’est remplacé/); a.x('Guide._avance(9)'); assert.match(el.innerHTML, /<div class="cue">Corde à sauter/);
});

test('séance au temps : bornes vérifiées, sauvegarde relue à l’identique, anciennes séances intactes', () => {
  const a = auTemps(), ok = m => a.x(`{ const p = clone(S().perso[2]); ${m}; AuTemps.valide(p) }`);
  assert.ok(ok('')); assert.ok(ok('p.off = 0; p.pause = 0'));
  for (const m of ['p.on = 4', 'p.on = 601', 'p.on = "40"', 'p.off = -5', 'p.t = 0', 'p.t = 21', 'p.pause = null', 'p.b = []', 'p.b = 3', 'p.b[0].l = []', 'p.b[0].l[0].x = "inconnu"', 'p.b[0].l[0].x = "constructor"', 'p.b[0].l[0].x = "mob"', 'p.b[0].l[0].cote = "x"', 'p.b[0].n = 2', 'p.b[0].l = Array(61).fill({ x: "rope" })']) assert.ok(!ok(m), m);
  const o = a.x('Sauve.texte()'), b = pret(); b.c.o = o; b.x('Sauve.restaurer(Sauve.lire(o)); App.essayer()'); assert.deepEqual(b.json('S().perso'), a.json('S().perso'));
  b.x('Store.set(s => { s.perso[1].on = 9999; })'); assert.throws(() => b.x('App.essayer()'));
  // Un même exercice d'un seul côté : à droite, puis à gauche.
  assert.deepEqual(a.json(`AuTemps.neuve([{ x: 'press' }, { x: 'press' }, { x: 'rope' }]).b[0].l`), [{ x: 'press', cote: 'd' }, { x: 'press', cote: 'g' }, { x: 'rope' }]);
});

test('muscles du jour : deux blocs voisins n’ont pas le même nom, et le corps montre le bon côté', () => {
  const a = pret();
  assert.deepEqual(a.json("Muscle.noms(['pullup', 'row', 'rope', 'mob'])"), ['Dos', 'Biceps', 'Souffle', 'Souplesse']);
  assert.equal(a.x("Muscle.dos(['pullup'])"), true); assert.equal(a.x("Muscle.dos(['pushup'])"), false);
  for (const x of a.json('Object.keys(EXO)')) assert.ok(a.x(`Muscle.fini('${x}')`).length > 10, x);
});

/* Figures : 2026-12-28 est un lundi, première semaine du programme. */
const figures = (h = '2026-12-28T07:00:00', o) => { const a = pret(h, o); a.x('Orga.passe()'); return a; };
const SEMAINE = (n = 7, de = 0) => `[...Array(${n})].map((_, i) => blocs(addD('2026-12-28', i + ${de})))`;
const places = (a, n = 7, de = 0) => a.json(`[...Array(${n})].map((_, i) => addD('2026-12-28', i + ${de})).filter(d => Figure.du(d))`);
const faire = (a, d, x, lvl, sets, feel = 'good') => a.x(`Store.set(s => { s.prog['${x}'] = { lvl: ${lvl}, reps: ${Math.max(...sets)}, slow: 0 }; }); saveWork('${d}', 'b' + blocs('${d}').indexOf('${x}'), '${x}', ${JSON.stringify(sets)}, '${feel}', 60)`);

test('figure : l’étape remplace un bloc du même groupe, ouvre la journée et ne l’allonge pas', () => {
  for (const k of ['traction', 'archer', 'pistol', 'poirier', 'mains', 'equerre']) {
    const a = figures(), avant = a.json(SEMAINE()); a.x(`Figure.commencer('${k}')`);
    const apres = a.json(SEMAINE()), P = places(a), x = a.x('Figure.courante().x'), g = a.x('EXO[Figure.courante().x].g');
    assert.ok(P.length >= 2 && P.length <= 3, k);
    apres.forEach((l, i) => {
      assert.equal(l.length, avant[i].length, k); if (!P.includes(a.x(`addD('2026-12-28', ${i})`))) return assert.deepEqual(l, avant[i], k);
      assert.equal(l[0], x, k); const sorti = avant[i].filter(y => !l.includes(y)); assert.ok(sorti.length <= 1 && sorti.every(y => a.x(`EXO['${y}'].g`) === g), k);
    });
  }
});

test('figure : jamais deux jours de suite, trois fois par semaine au plus, une seule en semaine allégée', () => {
  for (const types of ["s.types.map(() => 'tele')", "['bureau', 'tele', 'tele', 'tele', 'tele', 'tele', 'tele']", "['tele', 'tele', 'repos', 'tele', 'tele', 'leger', 'repos']"]) {
    const a = figures(); a.x(`Store.set(s => { s.types = ${types}; s.parc = [{ d: ymd(), k: 'corps', nb: 5 }]; }); Figure.commencer('mains')`);
    const P = places(a, 28); assert.ok(P.length > 3);
    P.forEach((d, i) => assert.ok(!i || a.x(`addD('${P[i - 1]}', 1)`) < d, `${types} ${d}`));
    for (let w = 0; w < 4; w++) assert.ok(places(a, 7, 7 * w).length <= (w === 3 ? 1 : 3)); assert.equal(places(a, 7, 21).length, 1);
  }
});

test('figure : lieu, gêne, matériel, exclusion, journée courte et point de santé écartent l’étape', () => {
  const place = r => { const a = figures(); a.x(`Figure.commencer('mains'); ${r}`); return places(a); };
  const libre = ['2026-12-28', '2026-12-30', '2027-01-01'];
  assert.deepEqual(place(''), libre);
  for (const z of ['epaule', 'poignet']) assert.deepEqual(place(`Store.set(s => { s.fragile = ['${z}']; })`), [], z);
  assert.deepEqual(place("Store.set(s => { s.medic = 1; })"), []); assert.deepEqual(place("Store.set(s => { s.hors = ['pike']; })"), []);
  // Un jour écarté ne compte pas : le premier jour possible ensuite prend l'étape.
  assert.deepEqual(place("Store.edit('2026-12-28', D => { D.mal = ['poignet']; })"), libre.slice(1));
  assert.deepEqual(place("Store.edit('2026-12-28', D => { D.court = true; })"), libre.slice(1));
  // Sans kettlebell ni barre, rien ne change pour une étape au poids du corps ; sans barre, la traction disparaît.
  const b = figures(); b.x("Figure.commencer('traction')"); assert.ok(places(b).length); b.x("Store.set(s => { s.eq.bar = false; })"); assert.deepEqual(places(b), []);
  // Peu de place autour de soi : pas de pompes sur les mains.
  const c = figures(); assert.deepEqual(c.json("['atr', 'hspu'].map(x => [Adapte.va(ymd(), x), (Store.edit(ymd(), D => { D.ad = { place: true }; }), Adapte.va(ymd(), x)), (Store.edit(ymd(), D => { delete D.ad; }), 1)])"), [[true, false, 1], [true, false, 1]]);
  assert.deepEqual(c.json("['epaule', 'poignet'].map(z => ['declin', 'archer', 'pikeup', 'atr', 'hspu'].every(x => GENE[z].includes(x)))"), [true, true]);
});

test('figure : les jours annoncés avant de confirmer sont ceux qui arrivent, sans rien enregistrer', () => {
  const a = figures(), etat = () => a.json('[Store.state, Store.days, Store.v]'), e = etat(), s = a.json(SEMAINE()), J = a.json("Figure.essai('mains')");
  assert.deepEqual(etat(), e); assert.deepEqual(a.json(SEMAINE()), s);
  a.x("Figure.commencer('mains')"); assert.deepEqual(J.map(j => j[0]), places(a)); J.forEach(([d, x]) => assert.ok(!a.json(`blocs('${d}')`).includes(x)));
});

test('figure : les jours passés et la journée commencée ne bougent pas quand on commence, change ou arrête', () => {
  const a = figures(); a.avancer('2026-12-30T10:00:00'); a.x("saveWork(ymd(), 'b1', blocs(ymd())[1], [10, 10, 10], 'good', 60)");
  const avant = a.json(SEMAINE(3)); a.x("Figure.commencer('mains')");
  assert.deepEqual(a.json(SEMAINE(3)), avant); assert.deepEqual(places(a), ['2026-12-31'].filter(d => places(a).includes(d)).concat('2027-01-01'));
  a.avancer('2027-01-01T09:00:00'); faire(a, '2027-01-01', 'pike', 0, [10, 10, 10]);
  const vendredi = a.json(SEMAINE(5)); assert.equal(vendredi[4][0], 'pike');
  a.x("Figure.commencer('equerre')"); assert.deepEqual(a.json(SEMAINE(5)), vendredi);
  a.x('Figure.arreter()'); assert.deepEqual(a.json(SEMAINE(5)), vendredi);
});

test('figure : arrêter rend les exercices habituels et garde les étapes', () => {
  const a = figures(), avant = a.json(SEMAINE(7, 7)); a.x("Figure.commencer('mains')"); faire(a, '2026-12-28', 'pike', 0, [10, 10, 10]);
  assert.notDeepEqual(a.json(SEMAINE(7, 7)), avant); a.x('Figure.arreter()');
  assert.deepEqual(a.json(SEMAINE(7, 7)), avant); assert.equal(a.x("Figure.etape('mains')"), 1);
});

test('figure : une étape validée garde la journée en cours, la suivante arrive au prochain jour', () => {
  const a = figures(); a.x("Figure.commencer('mains')"); const jour = a.json('blocs(ymd())'); faire(a, '2026-12-28', 'pike', 0, [10, 10, 10]);
  assert.deepEqual(a.json('blocs(ymd())'), jour); assert.equal(a.x("blocs('2026-12-30')[0]"), 'pikeup');
  a.x("undo(ymd(), 'b0')"); assert.equal(a.x("blocs('2026-12-30')[0]"), 'pike'); assert.equal(a.x('Store.day(ymd()).fig'), undefined);
  // Pas terminé ou deux séries : rien n'avance.
  for (const [s, f] of [[[10, 10], 'good'], [[10, 10, 10], 'tough'], [[10, 10, 10], 'partial']]) { faire(a, '2026-12-28', 'pike', 0, s, f); assert.equal(a.x("Figure.etape('mains')"), 0, f); assert.equal(a.x("blocs('2026-12-30')[0]"), 'pike'); a.x("undo(ymd(), 'b0')"); }
});

test('figure : cocher le bloc ne valide pas l’étape, répondre « Facile » ou « Juste bien » la valide', () => {
  const a = figures('2027-01-04T07:00:00'); a.x("Store.set(s => { s.start = '2026-12-28'; }); Figure.commencer('mains'); Store.set(s => { s.prog.pike = { lvl: 0, reps: 12, slow: 0 }; }); App.boot()");
  const coche = () => a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: 'chk', d: a.x('ymd()'), id: 'b0' } }) } }), fait = () => a.json('Store.day(ymd()).done.b0 || null');
  coche(); assert.deepEqual([fait().x, fait().sets, fait().feel], ['pike', [11, 11, 11], null]); assert.equal(a.x("Figure.etape('mains')"), 0); assert.equal(a.x("blocs('2027-01-06')[0]"), 'pike');
  assert.doesNotMatch(a.x("document.querySelector('#toast').innerHTML"), /validée/);
  a.ecoute.click[0]({ target: { closest: () => ({ dataset: { a: 'fig', k: 'mains' } }) } }); assert.match(a.x("document.querySelector('#sheet').innerHTML"), /« Facile » ou « Juste bien »[\s\S]*Cocher le bloc ne suffit pas/);
  coche(); for (const f of ['easy', 'good']) { faire(a, '2027-01-04', 'pike', 0, [12, 12, 12], f); assert.equal(a.x("Figure.etape('mains')"), 1, f); a.x("undo(ymd(), 'b0')"); }
});

test('figure : une étape plus dure du même exercice règle sa variante, et l’annulation la rend', () => {
  const a = figures(); a.x("Store.set(s => { s.h.start = 480; }); Figure.commencer('traction')"); a.avancer('2026-12-29T09:00:00');
  a.x("saveWork('2026-12-28', 'x', 'hang', [30, 30, 30], 'good', 60)"); assert.equal(a.x("blocs('2026-12-29')[0]"), 'pullup');
  faire(a, '2026-12-29', 'pullup', 0, [5, 5, 5]); assert.equal(a.x("prog('pullup').lvl"), 1); a.x("undo('2026-12-29', 'b0')"); assert.equal(a.x("prog('pullup').lvl"), 0);
});

test('figure : une ancienne sauvegarde garde ses jours passés et suit la nouvelle règle dès aujourd’hui', () => {
  // Version précédente : ni `figR`, ni étape gardée dans la journée. L'étape prenait le lundi, le mercredi et le vendredi.
  const a = pret('2026-12-28T07:00:00'); a.x("Store.set(s => { s.fig = 'poirier'; s.figD = ymd(); })"); a.avancer('2026-12-31T07:00:00');
  const avant = a.json(SEMAINE(3)), b = app('2026-12-31T07:00:00', { memoire: a.disque }); assert.deepEqual(avant[0], ['rope', 'pushup', 'goblet', 'dips', 'plank']);
  b.x('Orga.passe()'); assert.deepEqual(b.json(SEMAINE(3)), avant); assert.equal(b.x('S().figR'), '2026-12-31'); assert.equal(b.x('Figure.courante().k'), 'poirier'); assert.ok(places(b, 7, 3).length);
  // Journée déjà commencée : la règle attend demain.
  a.avancer('2027-01-01T09:00:00'); a.x("saveWork(ymd(), 'b0', blocs(ymd())[0], [10], 'good', 60)"); const l = a.json('blocs(ymd())'), c = app('2027-01-01T10:00:00', { memoire: a.disque }); c.x('Orga.passe()');
  assert.deepEqual(c.json('blocs(ymd())'), l); assert.equal(c.x('S().figR'), '2027-01-02');
});

test('figure : une étape manquée revient à son prochain jour, pas le lendemain', () => {
  const a = figures(); a.x("Figure.commencer('mains')"); a.avancer('2026-12-29T07:00:00'); a.x('Orga.passe()');
  assert.ok(a.x("plan(ymd()).some(s => s.rep)")); assert.ok(!a.x("plan(ymd()).some(s => s.x === 'pike')")); assert.equal(a.x("blocs('2026-12-30')[0]"), 'pike');
});

test('figure : la fin de séance montre l’étape validée et la suivante, ou ce qu’il manque', () => {
  // Première semaine : deux séries seulement. La suivante en prévoit trois. fait : répétitions corrigées, série par série.
  const debut = (jour, dose = 12) => {
    const a = figures(jour + 'T07:00:00'); a.x(`Store.set(s => { s.start = '2026-12-28'; s.startAt = +dt(s.start); s.chauf = false; }); Figure.commencer('mains'); Store.set(s => { s.prog.pike = { lvl: 0, reps: ${dose}, slow: 0 }; }); App.toast = t => { globalThis.dit = t; }; Player.open(ymd(), 'b0', blocs(ymd())[0])`);
    return branche(a);
  };
  const fin = (jour, fait, feel, dose) => {
    const s = debut(jour, dose), bouton = i => s.el.ecoute.click({ target: { closest: q => q === '[data-p]' ? { dataset: { p: 'plus', i: String(i) }, setAttribute() {} } : null } });
    s.finir(); fait.forEach((n, i) => { while (n--) bouton(i); }); repond(s, feel); return s;
  };
  const ok = fin('2027-01-04', [10, 10, 11], 'good'); assert.match(ok.el.innerHTML, /Étape 1 validée[\s\S]*Étape suivante[\s\S]*Pompes piquées, pieds surélevés[\s\S]*Prochaine fois : mercredi 6 janvier/);
  assert.equal(ok.a.x("Figure.etape('mains')"), 1); assert.match(ok.a.x("App.figPal('mains', Figure.etape('mains'))"), /1 étape sur 5/); ok.touche('suite'); assert.ok(!ok.ouvert());
  assert.match(fin('2027-01-04', [10, 8, 7], 'good').el.innerHTML, /Pas encore validée[\s\S]*1 série sur 3 à 10 répétitions\. Il en manque 2/);
  assert.match(fin('2027-01-04', [10, 10, 10], 'tough').el.innerHTML, /Pas encore validée[\s\S]*sans lutter/);
  assert.match(fin('2027-01-04', [5, 5, 5], 'good', 6).el.innerHTML, /Aucune série à 10 répétitions\. La dose du jour est de \d/);
  assert.match(fin('2026-12-28', [10, 10], 'good').el.innerHTML, /La dose du jour n’en prévoit que 2/);
  // Séance écourtée : trois séries au bon nombre, sans ressenti. Elle est gardée, l'étape attend.
  const arret = debut('2027-01-04'); for (const p of ['next', 'fini', 'next', 'fini', 'next']) arret.touche(p);
  arret.a.x('Player._skip(Player.active.r.one * 10.2)'); arret.touche('close'); arret.touche('garder'); assert.ok(!arret.ouvert());
  assert.deepEqual(arret.a.json("[Store.day(ymd()).done.b0.sets.filter(n => n >= 10).length, Store.day(ymd()).done.b0.feel, Figure.etape('mains')]"), [3, null, 0]); assert.doesNotMatch(arret.a.c.dit, /validée/);
  // Une séance sans rapport avec la figure se ferme comme avant.
  const a = figures(); a.x("Figure.commencer('mains'); Store.set(s => { s.chauf = false; }); App.toast = t => { globalThis.dit = t; }; Player.open(ymd(), 'x1', 'plank')"); const s = branche(a); s.finir(); repond(s, 'good'); assert.ok(!s.ouvert());
});
