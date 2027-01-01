// Dépendances copiées dans www/vendor et poids de l'application : scripts/vendor.mjs et scripts/poids.mjs avec un faux GitHub.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = fileURLToPath(new URL('..', import.meta.url));
const dossier = t => { const d = mkdtempSync(join(tmpdir(), 'dependances-')); t.after(() => rmSync(d, { recursive: true })); return d; };

test('www/vendor correspond aux paquets installés', { skip: !existsSync(join(RACINE, 'node_modules')) && 'node_modules absent : « npm ci » pour vérifier www/vendor' }, t => {
  const d = dossier(t), r = spawnSync(process.execPath, ['scripts/vendor.mjs', d], { cwd: RACINE, encoding: 'utf8' }), vendor = join(RACINE, 'www/vendor');
  assert.equal(r.status, 0, r.stderr); assert.deepEqual(readdirSync(vendor).sort(), readdirSync(d).sort());
  for (const f of readdirSync(d)) assert.ok(readFileSync(join(vendor, f)).equals(readFileSync(join(d, f))), `www/vendor/${f} ne correspond plus au paquet installé : lancer « npm ci » puis « npm run vendor » et committer le résultat.`);
});

/** octets : poids de l'APK compilé ; gh : réponse du faux GitHub. */
const peser = (t, octets, gh) => {
  const d = dossier(t), resume = join(d, 'resume'); writeFileSync(join(d, 'app.apk'), Buffer.alloc(octets));
  writeFileSync(join(d, 'gh'), '#!/bin/bash\n' + gh); chmodSync(join(d, 'gh'), 0o755);
  const r = spawnSync(process.execPath, [join(RACINE, 'scripts/poids.mjs'), join(d, 'app.apk')], { encoding: 'utf8', env: { PATH: `${d}:${process.env.PATH}`, GITHUB_STEP_SUMMARY: resume } });
  assert.equal(r.status, 0, r.stderr); return { dit: r.stdout, resume: readFileSync(resume, 'utf8') };
};
const release = (size, name = 'workout.apk') => `echo '${JSON.stringify({ tagName: 'v0.17.0', assets: [{ name, size }] })}'`;

test('poids : le poids, celui de la dernière release et l’écart vont dans le résumé', t => {
  const plus = peser(t, 12_300_000, release(10_000_000)); assert.match(plus.resume, /12,3 Mo.*\+2,3 Mo.*v0\.17\.0.*10,0 Mo/); assert.doesNotMatch(plus.dit, /::warning::/);
  assert.match(peser(t, 9_000_000, release(10_000_000)).resume, /9,0 Mo.*-1,0 Mo/);
});
test('poids : avertissement au-delà de 5 Mo, sans bloquer', t => {
  assert.match(peser(t, 15_000_001, release(10_000_000)).dit, /^::warning::.*\+5,0 Mo/m);
  assert.doesNotMatch(peser(t, 15_000_000, release(10_000_000)).dit, /::warning::/);
});
test('poids : GitHub en panne ou release sans APK, le poids seul est affiché', t => {
  for (const gh of ['exit 1', 'echo panne', 'echo null', release(1, 'autre.zip')]) assert.match(peser(t, 12_300_000, gh).resume, /12,3 Mo.*comparaison impossible/);
});
