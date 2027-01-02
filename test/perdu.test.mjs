// Essai de mise à jour : la comparaison de scripts/perdu.mjs doit voir toute donnée perdue ou abîmée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { perdu } from '../scripts/perdu.mjs';

const avant = () => ({ etat: { p: { age: 40, taille: 175 }, poids: [{ d: '2027-01-01', v: 75 }, { d: '2027-01-02', v: 74.5 }], voix: false }, jours: { '2027-01-01': { done: { b1: { sets: [10, 9] } } } } });
const apres = fn => { const o = avant(); fn(o); return perdu(avant(), o); };

test('mise à jour : rien ne manque, et un champ ajouté par la nouvelle version est accepté', () => {
  assert.deepEqual(apres(o => { o.etat.nouveau = 1; o.jours['2027-01-01'].quand = { b1: 2 }; }), []);
});
test('mise à jour : chaque donnée perdue ou abîmée est nommée', () => {
  assert.deepEqual(apres(o => { delete o.etat.p.age; }), ['etat.p.age']);
  assert.deepEqual(apres(o => { o.etat.poids.pop(); }), ['etat.poids.1.d', 'etat.poids.1.v']);
  assert.deepEqual(apres(o => { o.etat.voix = true; }), ['etat.voix']);
  assert.deepEqual(apres(o => { o.jours['2027-01-01'].done.b1.sets[1] = 0; }), ['jours.2027-01-01.done.b1.sets.1']);
  assert.deepEqual(apres(o => { o.jours = {}; }), ['jours.2027-01-01.done.b1.sets.0', 'jours.2027-01-01.done.b1.sets.1']);
});
