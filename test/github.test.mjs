// Essai Android : scripts/github.mjs sépare une panne de GitHub d'un défaut de l'application.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADRESSE, juger } from '../scripts/github.mjs';

const verdict = (vu, cas = 'reseau') => juger({ url: ADRESSE, ...vu }, cas);

test('réponse de GitHub : lue par l’application, elle est bonne', () => {
  for (const cas of ['ajour', 'neuve']) assert.equal(verdict({ statut: 200 }, cas), 'ok');
});
test('réponse de GitHub : une panne extérieure ne bloque pas', () => {
  for (const statut of [403, 429, 500, 503]) for (const cas of ['illisible', 'reseau']) assert.equal(verdict({ statut, cors: cas === 'reseau' && 'MissingAllowOriginHeader' }, cas), 'panne');
  for (const erreur of ['net::ERR_NAME_NOT_RESOLVED', 'net::ERR_CONNECTION_RESET', 'net::ERR_ABORTED']) assert.equal(verdict({ erreur }), 'panne');
});
test('réponse de GitHub : un défaut de l’application bloque, même pendant une panne', () => {
  assert.equal(juger({ url: undefined }, 'reseau'), 'defaut');   // aucune demande partie
  assert.equal(verdict({ url: ADRESSE.replace('api.', 'apis.'), erreur: 'net::ERR_NAME_NOT_RESOLVED' }), 'defaut');
  assert.equal(verdict({ url: ADRESSE.replace('workout', 'autre'), statut: 503 }), 'defaut');
  assert.equal(verdict({ statut: 404 }, 'aucune'), 'defaut');
  assert.equal(verdict({ statut: 200 }, 'illisible'), 'defaut');
  assert.equal(verdict({ statut: 200, cors: 'MissingAllowOriginHeader' }), 'defaut');
  assert.equal(verdict({ bloque: 'csp', erreur: 'net::ERR_BLOCKED_BY_CSP' }), 'defaut');
  assert.equal(verdict({ cors: 'HeaderDisallowedByPreflightResponse', erreur: 'net::ERR_FAILED' }), 'defaut');
});
