// Publication d'une version : scripts/publier.sh avec de faux outils GitHub et Android. Rien ne part sur le réseau.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/publier.sh', import.meta.url));
const CERTIFICAT = '9fa351bbe731662600617dd361cd908e5335db6b525854ed23017d5b1d26431b';
const CLES = { SIGNATURE_CLE: Buffer.from('fausse clé').toString('base64'), SIGNATURE_MOT_DE_PASSE: 'essai' };
/** releases : lignes « tag estLaDerniere » ; avant : versionCode de la dernière ; panne : commande GitHub qui échoue ; commits et cartes : réponses de GitHub, filtrées par le vrai jq. */
const publier = (quoi, { nom = '0.17.0', code = 19, releases = '', avant = '', tag = '', panne = 'aucune', certificat = CERTIFICAT, signe = 0, commits = [], cartes = [], apk = `versionCode='${code}' versionName='${nom}'`, cles = CLES } = {}) => {
  const d = mkdtempSync(join(tmpdir(), 'publier-')), outils = join(d, 'sdk/build-tools/36.0.0');
  for (const p of [outils, join(d, 'android/app'), join(d, 'bin')]) mkdirSync(p, { recursive: true });
  const outil = (p, t) => { writeFileSync(p, '#!/bin/bash\n' + t); chmodSync(p, 0o755); };
  writeFileSync(join(d, 'android/app/build.gradle'), `android {\n        versionCode ${code}\n        versionName "${nom}"\n}\n`); writeFileSync(join(d, 'entree.apk'), 'apk');
  writeFileSync(join(d, 'compare.json'), JSON.stringify({ base_commit: { commit: { committer: { date: '2027-01-01T22:00:00Z' } } }, commits: commits.map(message => ({ commit: { message } })) })); writeFileSync(join(d, 'issues.json'), JSON.stringify(cartes));
  outil(join(d, 'bin/gh'), `case "$*" in *'${panne}'*) exit 1;; 'release list'*) printf '%s' '${releases}';; *matching-refs*) echo '${tag}';; *contents*) echo '        versionCode ${avant}';; */compare/*|*/issues?*) q=$2; [[ $2 == --paginate ]] && q=$3; f=\${q#repos/guich25/workout/}; f=\${f%%[/?]*}; echo "$q" >> ${d}/lus; jq -r "\${@: -1}" ${d}/$f.json;; 'release create'*) echo "$*" >> ${d}/cree;; *) exit 2;; esac`);
  outil(join(outils, 'zipalign'), ''); outil(join(outils, 'aapt2'), `echo "package: name='com.guich25.workout' ${apk} platform"`);
  outil(join(outils, 'apksigner'), `[[ $1 == sign ]] && exit ${signe}; echo 'Signer #1 certificate SHA-256 digest: ${certificat}'`);
  const r = spawnSync(SCRIPT, [quoi === 'verifier' ? quoi : 'entree.apk'], { cwd: d, encoding: 'utf8', env: { PATH: `${d}/bin:${process.env.PATH}`, ANDROID_HOME: join(d, 'sdk'), GITHUB_OUTPUT: join(d, 'sortie'), GITHUB_SHA: 'abc', GH_REPO: 'guich25/workout', SIGNATURE_CLE: '', SIGNATURE_MOT_DE_PASSE: '', ...cles } });
  const lire = f => existsSync(join(d, f)) ? readFileSync(join(d, f), 'utf8').trim() : '', o = { ok: r.status === 0, dit: r.stdout + r.stderr, sortie: lire('sortie'), cree: lire('cree'), lus: lire('lus') };
  rmSync(d, { recursive: true }); return o;
};
const SUITE = { releases: 'v0.17.0 true\n', avant: 19 };

test('publication : une nouvelle version est signée et publiée une fois', () => {
  for (const o of [{}, { ...SUITE, nom: '0.18.0', code: 20 }, { releases: 'v0.9.0 true\n', avant: 9, nom: '0.10.0', code: 10 }]) {
    assert.equal(publier('verifier', o).sortie, 'publier=true'); const r = publier('apk', o);
    assert.ok(r.ok, r.dit); assert.match(r.cree, new RegExp(`^release create v${o.nom || '0.17.0'} .*/workout\\.apk --target abc --latest`));
  }
});
test('publication : une version déjà publiée, ou celle installée à la main, ne bouge pas', () => {
  for (const o of [SUITE, { nom: '0.16.0', code: 18 }, { ...SUITE, nom: '0.16.0', code: 18 }]) {
    const v = publier('verifier', o), r = publier('apk', o); assert.ok(v.ok && r.ok); assert.equal(v.sortie, 'publier=false'); assert.equal(r.cree, '');
  }
});
test('publication : version mal numérotée, signature en échec ou GitHub en panne, rien ne part', () => {
  for (const [o, dit] of [[{ code: 18 }, /doit dépasser/], [{ ...SUITE, nom: '0.18.0' }, /doit dépasser/], [{ nom: '0.15.0' }, /plus ancienne/], [{ nom: '0.17' }, /illisible/], [{ tag: 'refs/tags/v0.17.0' }, /existe sans release/], [{ panne: 'release list' }], [{ panne: 'matching-refs' }], [{ ...SUITE, nom: '0.18.0', code: 20, panne: 'contents' }]]) {
    const v = publier('verifier', o); assert.ok(!v.ok, JSON.stringify(o)); assert.equal(v.sortie, ''); if (dit) assert.match(v.dit, dit);
  }
  for (const [o, dit] of [[{ signe: 1 }, /signature a échoué/], [{ certificat: 'ab12' }, /pas la clé/], [{ certificat: '' }, /pas la clé/], [{ apk: "versionCode='18' versionName='0.16.0'" }, /ne correspond pas/], [{ cles: { SIGNATURE_CLE: 'YQ==' } }, /Il manque/], [{ cles: { ...CLES, SIGNATURE_CLE: '%%' } }, /base64/]]) {
    const r = publier('apk', o); assert.ok(!r.ok, JSON.stringify(o)); assert.equal(r.cree, ''); assert.match(r.dit, dit);
  }
});
test('publication : sans secrets, un avertissement et rien de publié', () => {
  const r = publier('apk', { cles: {} }); assert.ok(r.ok); assert.equal(r.cree, ''); assert.match(r.dit, /::warning::.*secrets de signature/);
});

const TEXTE = 'À installer par-dessus la version précédente : tes données sont conservées.';
const carte = (number, title, label, plus = {}) => ({ number, title, labels: [{ name: label }], state_reason: 'completed', closed_at: '2027-01-01T23:00:00Z', ...plus });
const NEUVE = { ...SUITE, nom: '0.18.0', code: 20, commits: ['Une phrase\n\nCloses #31\nCloses #32', 'Autre\n\nRefs #5', 'Sans carte, voir #40'], cartes: [carte(31, 'Ne pas perdre de mesure', 'bug'), carte(32, 'Voir mes progrès', 'enhancement')] };
const notes = o => { const r = publier('apk', o); assert.ok(r.ok, r.dit); assert.equal(r.cree.match(/^release create/gm).length, 1); return { ...r, texte: r.cree.split('--notes ')[1] }; };
test('notes de version : les cartes terminées depuis la version précédente, nouveautés puis corrections', () => {
  const r = notes(NEUVE);
  assert.equal(r.texte, `## Nouveautés\n\n- Voir mes progrès (#32)\n\n## Corrections\n\n- Ne pas perdre de mesure (#31)\n\n${TEXTE}`);
  assert.match(r.lus, /compare\/v0\.17\.0\.\.\.abc/);
  assert.equal(notes({ ...NEUVE, cartes: [NEUVE.cartes[0]] }).texte, `## Corrections\n\n- Ne pas perdre de mesure (#31)\n\n${TEXTE}`);
});
test('notes de version : ni carte non citée, ni carte abandonnée ou terminée avant, ni pull request', () => {
  const cartes = [carte(40, 'Non citée', 'bug'), carte(5, 'Terminée avant', 'bug', { closed_at: '2027-01-01T21:00:00Z' }), carte(31, 'Abandonnée', 'bug', { state_reason: 'not_planned' }), carte(32, 'Une pull request', 'bug', { pull_request: {} })];
  assert.equal(notes({ ...NEUVE, cartes }).texte, TEXTE);
  assert.equal(notes({ ...NEUVE, commits: ['Rien'] }).texte, TEXTE);
});
test('notes de version : une panne de GitHub laisse le texte habituel et une seule publication', () => {
  for (const panne of ['/compare/', '/issues?']) { const r = notes({ ...NEUVE, panne }); assert.equal(r.texte, TEXTE); assert.match(r.dit, /::warning::/); }
});
test('notes de version : un titre de carte n’est ni exécuté, ni mis en forme, ni une mention', () => {
  const r = notes({ ...NEUVE, cartes: [carte(31, 'Voir `$(echo PIRATE)` <img src=x> [ici](http://x) "a" \'b\' @quelqu_un\n## Faux', 'bug')] });
  assert.ok(r.texte.includes('- Voir \\`$(echo PIRATE)\\` \\<img src=x\\> \\[ici\\](http://x) "a" \'b\' @\u200bquelqu\\_un ## Faux (#31)\n'), r.texte);
});
