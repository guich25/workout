// Choix de la version de référence des captures (scripts/ecrans.mjs), dans un vrai dépôt git vide.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { reference } from '../scripts/ecrans.mjs';

test('captures : un écran changé reste signalé jusqu’à un commit « Écrans acceptés »', t => {
  const dir = mkdtempSync(join(tmpdir(), 'ecrans-')); t.after(() => rmSync(dir, { recursive: true }));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=Essai', '-c', 'user.email=essai@exemple.fr', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8' }).trim();
  const commit = m => { git('commit', '-q', '--allow-empty', '-m', m); return git('rev-parse', 'HEAD'); };
  git('init', '-q'); const debut = commit('Début'); commit('Autre');
  assert.equal(reference(dir).commit, git('rev-parse', 'HEAD^'), 'rien d’accepté : le commit précédent');
  const un = commit('Bouton vert\n\nÉcrans acceptés : bouton vert\nCloses #1');
  // Le commit qui accepte montre encore ce qu'il change, sans échouer.
  assert.deepEqual(reference(dir), { commit: git('rev-parse', 'HEAD^'), accepte: true });
  commit('Marge cassée'); commit('Cite « Écrans acceptés » sans rien accepter');
  assert.deepEqual(reference(dir), { commit: un, accepte: false });
  const deux = commit('Écrans acceptés'); assert.deepEqual(reference(dir), { commit: un, accepte: true });
  // Un changement pas encore dans un commit n'est pas couvert par l'accord du dernier.
  mkdirSync(join(dir, 'www')); writeFileSync(join(dir, 'www/app.css'), 'a{}');
  assert.deepEqual(reference(dir), { commit: deux, accepte: false });
  assert.deepEqual(reference(dir, debut), { commit: debut, accepte: false }, 'version demandée');
});
