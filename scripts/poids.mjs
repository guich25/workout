// Affiche le poids de l'APK et l'écart avec la dernière release publiée ; avertit sans bloquer.
//   node scripts/poids.mjs <apk>
import { spawnSync } from 'node:child_process';
import { appendFileSync, statSync } from 'node:fs';
const SEUIL = 5e6;   // octets, à ajuster
const mo = (o, signDisplay = 'auto') => (o / 1e6).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay }) + ' Mo';

const poids = statSync(process.argv[2]).size;
let avant;
try {
  const { tagName, assets } = JSON.parse(spawnSync('gh', ['release', 'view', '--json', 'tagName,assets'], { encoding: 'utf8', timeout: 30_000, stdio: ['ignore', 'pipe', 'inherit'] }).stdout);
  avant = { tagName, size: assets.find(a => a.name === 'workout.apk').size };
} catch { /* GitHub ne répond pas, ou release sans APK */ }
// L'APK compilé n'est pas encore signé : la signature ajoute environ 0,1 Mo.
const ecart = avant && poids - avant.size;
const texte = `Poids de l'application : ${mo(poids)}` + (avant ? `, soit ${mo(ecart, 'exceptZero')} par rapport à ${avant.tagName} (${mo(avant.size)}).` : ' (dernière release illisible, comparaison impossible).');
console.log((ecart > SEUIL ? '::warning::' : '') + texte);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, texte + '\n');
