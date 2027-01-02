// Essai sur émulateur : pilote la WebView de l'application à publier par le protocole DevTools, ouvert sur les images d'émulateur même hors débogage, et vérifie rappels et stockage.
import { execFileSync } from 'node:child_process';
import { ADRESSE, juger } from './github.mjs';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { perdu } from './perdu.mjs';
const PKG = 'com.guich25.workout', OUT = 'smoke', PARTIE = process.argv[2];   // « 1 », « 2 » ou « mise-a-jour » : android.yml les lance en même temps ; sans rien, 1 puis 2
const APK = 'essai.apk', PRECEDENTE = 'precedente.apk';
mkdirSync(OUT, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 26 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (label, fn, tries = 40) => { for (let i = 0; i < tries * 5; i++) { try { const v = await fn(); if (v) return v; } catch {} await sleep(300); } throw new Error('Délai dépassé : ' + label); };
// Attend un état au plus « tries » fois 1,5 s, puis laisse le contrôle qui suit conclure.
const voir = (fn, tries = 10) => until('', fn, tries).catch(() => false);
const check = (label, ok, info = '') => { console.log(`${ok ? 'OK ' : 'KO '} ${label} ${info}`); if (!ok) { process.exitCode = 1; console.log(`::error title=Émulateur::${label}`); } };
process.on('uncaughtException', e => { console.log(`::error title=Émulateur::${String(e.message).split('\n')[0]}`); console.error(e); process.exit(1); });
// Écran d'Android ou d'une autre application : photo immédiate. Écran de la page : photo une fois la page au repos.
const photo = n => console.log('photo', n) || writeFileSync(`${OUT}/${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 26 }));
const shot = async n => { const t = await calme(); if (t > 4000) console.log(`${n} : page au repos après ${t} ms`); photo(n); };
let ws, seq = 0; const wait = new Map(), reseau = [];
async function attach() {
  const pid = await until('processus', () => adb('shell', 'pidof', PKG).trim());
  adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
  const page = await until('WebView', async () => (await (await fetch('http://127.0.0.1:9333/json')).json()).find(p => p.type === 'page'));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = m => { const d = JSON.parse(m.data); if (wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } else if (d.method) reseau.push(d); };
  await until('application', () => js('typeof Native === "object" && !!Native.LN').catch(() => false));
}
const js = async expression => {
  if (ws.readyState !== WebSocket.OPEN) throw new Error('Application fermée');   // plantage : ne pas attendre une minute par question
  const id = ++seq, r = await new Promise((res, rej) => { wait.set(id, res); setTimeout(() => { if (!wait.has(id)) return; console.log('sans réponse :', expression.slice(0, 160)); console.log(adb('logcat', '-d').split('\n').filter(l => /lowmemorykiller|am_kill|Killing|freez|chromium|Renderer|RenderProcess|ANR|FATAL|AndroidRuntime|OutOfMemory/i.test(l)).slice(-60).join('\n')); console.log(adb('shell', 'dumpsys meminfo ' + PKG + ' | head -40; free -m')); rej(new Error('DevTools muet')); }, 60000); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
  if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'Erreur JS');
  return r.result.result.value;
};
// Page au repos : plus de transition en cours et un dessin dans chaque image visible au premier plan, au plus 8 s.
const calme = () => js(`(async () => {
  const t0 = Date.now(), pause = ms => new Promise(f => setTimeout(f, ms)), zone = [document.querySelector('#player:not([hidden])'), document.querySelector('#sheet[open]'), document].find(Boolean);
  const temoin = new OffscreenCanvas(32, 32).getContext('2d', { willReadFrequently: true });   // lire le grand dessin lui-même ralentirait l'animation
  const vide = c => { const b = c.getBoundingClientRect(); if (!b.width || b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth || !c.checkVisibility()) return false; if (!c.getContext('2d')) return false; temoin.clearRect(0, 0, 32, 32); temoin.drawImage(c, 0, 0, 32, 32); return !temoin.getImageData(0, 0, 32, 32).data.some(Boolean); };
  do await pause(200); while (Date.now() - t0 < 8000 && (document.getAnimations().some(a => a.playState === 'running') || [...zone.querySelectorAll('canvas')].some(vide)));
  await pause(500); return Date.now() - t0; })()`);
// Liste d'essai de rappels : la page ne doit plus écrire la sienne. Une synchronisation déjà partie finirait après et la remplacerait : on l'attend.
const figer = async () => { console.log('synchronisation en cours :', await js('window.__sync = Native.sync; Native.sync = async () => {}; Native.busy')); await until('synchronisation finie', () => js('!Native.busy')); };
// Touche un bouton de la page dès qu'il existe.
const clic = async sel => { await until(sel, () => js(`!!document.querySelector('${sel}')`), 10); await js(`document.querySelector('${sel}').click()`); };
// Écran système : texte affiché et touche sur un élément par son libellé.
// Android tue parfois uiautomator quand la mémoire manque : on réessaie.
const ecran = () => { for (let i = 0; ; i++) { try { adb('shell', 'rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml'); break; } catch (e) { if (i > 3) throw e; } } return adb('shell', 'cat', '/sdcard/u.xml'); };
const toucher = re => { const m = [...ecran().matchAll(/<node [^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)].find(n => re.test(n[1]) || re.test(n[2])); if (!m) return false; adb('shell', 'input', 'tap', String((+m[3] + +m[5]) >> 1), String((+m[4] + +m[6]) >> 1)); return true; };
// Vrai toucher sur un élément de la page : la WebView commence sous la barre d'état.
const viser = async sel => {
  const r = await js(`(() => { const b = document.querySelector('${sel}').getBoundingClientRect(), k = devicePixelRatio; return { x: (b.x + b.width / 2) * k, y: (b.y + b.height / 2) * k }; })()`);
  const m = ecran().match(/class="android\.webkit\.WebView"[^>]*?bounds="\[(\d+),(\d+)\]/), x = Math.round(r.x + (m ? +m[1] : 0)), y = Math.round(r.y + (m ? +m[2] : 0));
  adb('shell', 'input', 'tap', String(x), String(y)); return `${x},${y} ${m ? 'WebView à ' + m[2] : 'WebView non trouvée'}`;
};
const alarmes = () => adb('shell', 'dumpsys', 'alarm').split('\n').filter(l => /^\s*(RTC_WAKEUP|RTC) #?\d*.*com\.guich25\.workout/.test(l)).length;
const focus = () => adb('shell', 'dumpsys', 'window').split('\n').find(l => /mCurrentFocus/.test(l)) || '';
const devant = () => focus().includes(PKG);
const voletFerme = () => voir(() => !/NotificationShade/.test(focus()));
const autoriser = () => { adb('shell', 'pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS'); adb('shell', 'appops', 'set', PKG, 'SCHEDULE_EXACT_ALARM', 'allow'); };
const start = () => adb('shell', 'am', 'start', '-W', '-n', `${PKG}/.MainActivity`);
// Quitter sans enregistrer : une séance laissée ouverte serait reprise par la suivante.
const quitter = () => js(`Player.back(); document.querySelector('#player [data-p=quitter]')?.click(); if (Player.shown) Player.back(); !Player.shown`);

// Il est toujours entre 10 h et 11 h au début : un essai qui passerait minuit chercherait aujourd'hui ce qui est noté hier. « Etc/GMT-3 » avance de 3 h sur UTC.
const decalage = (46 - new Date().getUTCHours()) % 24 - 12;
adb('shell', 'cmd', 'alarm', 'set-timezone', `Etc/GMT${decalage > 0 ? '-' : '+'}${Math.abs(decalage)}`);
// Le lanceur de l'émulateur plante parfois au démarrage : sa fenêtre d'erreur capterait nos touches.
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1');
adb('shell', 'am', 'broadcast', '-a', 'android.intent.action.CLOSE_SYSTEM_DIALOGS');
await voir(() => /launcher/i.test(focus()), 20);
console.log(adb('shell', 'dumpsys', 'webviewupdate').split('\n').find(l => /Current WebView/.test(l)));

// Nouvelle version installée par-dessus la dernière publiée, que android.yml télécharge et signe avec la clé d'essai. Données inventées.
if (PARTIE === 'mise-a-jour') {
if (!existsSync(PRECEDENTE)) console.log('Aucune version précédente : la mise à jour n’est pas essayée.');
else {
  adb('uninstall', PKG); adb('install', PRECEDENTE); autoriser(); start(); await attach();
  const [j, hier, avantHier] = JSON.parse(await js('JSON.stringify([0, -1, -2].map(n => addD(ymd(), n)))')), bloc = (x, sets) => ({ at: Date.now() - 864e5, x, lvl: 1, sets, side: 1, feel: 'good' });
  const avant = {
    etat: { bilan: true, p: { sexe: 'f', age: 41, taille: 168, poids: 66, cible: 62 }, poids: [{ d: avantHier, v: 66 }, { d: hier, v: 65.8 }, { d: j, v: 65.5 }], tests: [{ d: avantHier, pushup: 12, plank: 45 }], h: { start: 500, lunch: 740, end: 1100 }, pause: 45, voix: false },
    jours: { [avantHier]: { done: { b1: bloc('pushup', [10, 9]) } }, [hier]: { done: { b1: bloc('goblet', [12, 12]), w0: { at: Date.now() - 864e5 } } } } };
  await js(`{ const a = ${JSON.stringify(avant)}; Store.set(s => { Object.assign(s, a.etat); }); for (const d in a.jours) Store.edit(d, D => { Object.assign(D, a.jours[d]); }); }`);
  await until('rappels de la version précédente', () => js('Native.count > 20 && !Native.busy'), 20).catch(() => {});
  const ancienne = await js('Native.version'); await sleep(7000); // le stockage de la WebView écrit sur le disque avec retard
  adb('shell', 'input', 'keyevent', '3'); await voir(() => !devant()); const programmes = alarmes(); check('rappels programmés dans la version précédente', programmes > 20, programmes);
  adb('install', '-r', APK); await sleep(6000);
  const gardes = alarmes(); check('rappels conservés par la mise à jour', gardes > 20, `${programmes} avant, ${gardes} après`);
  adb('logcat', '-c'); start(); await attach(); await shot('36-mise-a-jour');
  const perte = perdu(avant, JSON.parse(await js('JSON.stringify({ etat: S(), jours: Store.days })')));
  check('données conservées par la mise à jour', !perte.length, perte.length ? 'perdu ou modifié : ' + perte.join(', ') : `${ancienne} vers ${await js('Native.version')}`);
  const erreurs = adb('logcat', '-d').split('\n').filter(l => /Uncaught|FATAL EXCEPTION/.test(l)).join('\n') || await js(`Store.alerte || Native.err || ''`);
  check('application ouverte sans erreur après la mise à jour', !erreurs && await js(`!document.querySelector('#sheet').open && !document.querySelector('.boot')`), erreurs);
  // Mise à jour depuis l'application : vrai fichier de la dernière version, vraie autorisation, jusqu'à la fenêtre d'installation d'Android. Seule la réponse de l'API est simulée, son quota étant partagé.
  const empreinte = createHash('sha256').update(readFileSync('workout.apk')).digest('hex');
  await js(`window.fetch = async () => new Response(JSON.stringify({ tag_name: 'v${ancienne}', assets: [{ name: 'workout.apk', size: 1, digest: 'sha256:${empreinte}' }] })); Native.version = '0.0.1'; document.querySelector('[data-t=moi]').click()`);
  await clic('[data-a=maj]'); await clic('#maj [data-a=majs]'); await clic('#maj [data-a=majdl]'); await until('explication', () => js(`!!document.querySelector('#maj [data-a=majaut]')`)); await shot('37-autorisation');
  await clic('#maj [data-a=majaut]'); await voir(() => /settings/i.test(focus())); await sleep(1000); photo('38-reglage-android');
  toucher(/Allow from this source/i); await sleep(1000); adb('shell', 'input', 'keyevent', '4'); await voir(devant);
  const vus = new Set(); let large = 0;
  const arrive = await voir(async () => { const e = await js(`[document.querySelector('#majb')?.style.width, document.querySelector('#majt')?.textContent].join(' ')`); if (!vus.has(e)) { vus.add(e); if (!large && parseFloat(e) > 20) { large = 1; photo('39-telechargement'); } } return /packageinstaller/i.test(focus()); }, 80);
  console.log('progression', [...vus].slice(0, 12).join(' | '));
  const question = arrive && await voir(() => /text="(Update|Install)"/i.test(ecran())); photo('40-installation');
  check('progression affichée', vus.size > 3, vus.size); check('Android demande de confirmer l’installation', question, `${focus()} ${await js(`document.querySelector('#maj')?.textContent`)}`);
  adb('shell', 'input', 'keyevent', '4'); await voir(devant); check('installation annulée : on peut la rouvrir', devant() && await js(`!!document.querySelector('#maj [data-a=majinst]')`)); await shot('41-rouvrir');
}
process.exit(process.exitCode || 0);
}

// Partie 1.
if (PARTIE !== '2') {
start(); await attach(); await voir(() => js(`document.querySelector('#sheet').open`)); await shot('1-profil');
check('profil demandé au premier lancement', await js(`document.querySelector('#sheet').open`));
// Bilan de départ : sept écrans, du but au programme. Rien n'est enregistré avant le dernier.
const suite = () => js(`document.querySelector('#fbil').requestSubmit()`);
await js(`document.querySelector('[data-k=but][data-v=gras]').click()`); await suite();
await js(`for (const [k, v] of Object.entries({ age: 40, taille: 175, poids: 75, cible: 73 })) document.getElementById('b-' + k).value = v`);
for (let i = 0; i < 5; i++) await suite();
check('rien enregistré avant la fin du bilan', !(await js('S().p.age'))); await shot('1b-programme');
await suite(); check('bilan terminé', await js(`!!S().bilan && S().p.age === 40 && !document.querySelector('#sheet').open`));
await shot('2-accueil');
await js('Store.set(s => { s.chauf = false; })'); await sleep(7000); // le stockage de la WebView écrit sur le disque avec retard
autoriser();
adb('shell', 'am', 'force-stop', PKG); start(); await attach();
check('profil conservé après fermeture forcée', (await js('Store.state.p.taille')) === 175);
check('notifications autorisées', await until('autorisation', () => js('Native.perm === "granted"'), 10).catch(() => false));
check('heure exacte autorisée', (await js('Native.exact')) === 'granted');
await until('rappels programmés', () => js('Native.count > 0'));
const n = await js('Native.R.attente().then(r => r.nombre)');
const alarms = alarmes();
check('rappels en attente', n > 20, `${n} dans l'application, ${alarms} alarmes vues par Android`);
const rac = adb('shell', 'cmd', 'shortcut', 'get-shortcuts', '--flags', '1', PKG) + adb('shell', 'dumpsys', 'shortcut');
console.log(rac.split('\n').filter(l => l.includes(PKG) || /id=/.test(l)).slice(0, 12).join('\n') || `aucun raccourci dans ${rac.length} caractères`, adb('logcat', '-d', '-s', 'ShortcutService:*', 'ShortcutParser:*').split('\n').slice(-8).join('\n')); check('raccourcis déclarés', ['eclair', 'eau', 'sortie', 'souffle'].every(i => new RegExp(`id="?${i}\\b`).test(rac)));
console.log(rac.split('\n').filter(l => /acte|rappel/.test(l)).slice(0, 4).join('\n'));
check('alarmes Android', alarms > 20);
check('erreur de rappel', !(await js('Native.err || ""')), await js('Native.err || "aucune"'));
await clic('[data-t=moi]'); await shot('3a-reglages');
// Mise à jour : version lue dans Android, vraie réponse de GitHub, puis lien de téléchargement ouvert hors de l'application.
check('version affichée', /versionName=(\S+)/.exec(adb('shell', 'dumpsys', 'package', PKG))?.[1] === await js('Native.version') && await js(`/Version \\d/.test(document.querySelector('[data-a=maj]').textContent)`), await js('Native.version'));
// L'émulateur n'a pas toujours le réseau dès son démarrage : on réessaie. Une panne de GitHub avertit sans bloquer, un défaut de l'application bloque (github.mjs).
ws.send(JSON.stringify({ id: ++seq, method: 'Network.enable' }));
const demander = async () => {
  reseau.length = 0; const cas = await js('Native.maj().then(r => r.cas)'); await sleep(300);
  const de = m => reseau.filter(d => d.method === 'Network.' + m).map(d => d.params), q = de('requestWillBeSent').find(p => p.type === 'Fetch'), suite = m => de(m).findLast(p => p.requestId === q?.requestId), echec = suite('loadingFailed');
  const vu = { url: q?.request.url, statut: suite('responseReceivedExtraInfo')?.statusCode ?? suite('responseReceived')?.response.status, bloque: echec?.blockedReason, cors: echec?.corsErrorStatus?.corsError, erreur: echec?.errorText };
  return { verdict: juger(vu, cas), cas, ...vu };
};
let github; await voir(async () => {
  github = await demander(); if (github.verdict === 'ok') return true;
  console.log('GitHub depuis la page :', JSON.stringify(github), '; depuis la machine :', await fetch(ADRESSE, { headers: { Origin: 'https://localhost' } }).then(r => `${r.status}, quota restant ${r.headers.get('x-ratelimit-remaining')}`, e => String(e.cause || e))); await sleep(1200);
  return [403, 429].includes(github.statut);   // quota sans jeton épuisé, partagé entre machines de GitHub Actions : insister n'y change rien
}, 5);
if (github.verdict === 'panne') console.log('::warning::GitHub ne répond pas à l’émulateur : la vraie réponse n’a pas été relue cette fois.');
check('GitHub répond à la page', github.verdict !== 'defaut', JSON.stringify(github));
ws.send(JSON.stringify({ id: ++seq, method: 'Network.disable' }));
// Version inventée : la fenêtre s'affiche, le fichier n'existe pas, et l'échec propose de réessayer ou de passer par le navigateur.
await js(`window.__f = fetch; window.fetch = async () => new Response('{"tag_name":"v99.0.0","assets":[{"name":"workout.apk","digest":"sha256:${'0'.repeat(64)}"}]}'); document.querySelector('[data-a=maj]').click()`); await voir(() => js(`!!document.querySelector('#maj button')`)); await shot('3c-mise-a-jour');
await js('void (window.fetch = window.__f)'); await viser('#maj button'); await voir(() => js(`!!document.querySelector('#maj [data-a=majok]')`)); await shot('3d-sauvegarde-avant');
check('sauvegarde proposée avant de télécharger', await js(`!!document.querySelector('#maj [data-a=majok]')`)); adb('shell', 'appops', 'set', PKG, 'REQUEST_INSTALL_PACKAGES', 'allow'); await clic('#maj [data-a=majdl]');
check('échec de la mise à jour expliqué', await voir(() => js(`!!document.querySelector('#maj .err')`), 20)); await shot('3e-echec'); adb('logcat', '-c'); await viser('#maj a'); await voir(() => /START u0.*VIEW.*github\.com/.test(adb('logcat', '-d')) && !devant());
check('navigateur en secours', /START u0.*VIEW.*github\.com/.test(adb('logcat', '-d')) && !devant(), adb('logcat', '-d').split('\n').find(l => /START u0/.test(l)));
start(); await voir(devant); check('page restée en place', await js(`!!document.querySelector('#maj a')`)); await js(`document.querySelector('#sheet').close()`);
await clic('[data-a=page][data-k=rappels]'); await until('page des rappels', () => js(`!!document.querySelector('#nt-b')`), 10); await js(`document.querySelector('#nt-b').closest('section').scrollIntoView()`); await shot('3-rappels');
check('aucune fenêtre au premier plan', await voir(devant));
await js(`Player.open(ymd(), 'essai', 'pushup'); Player._skip(99)`); // Pendant la préparation, retour ferme sans confirmation : attendre une répétition entière (8 s au plus), même sur un émulateur lent.
await until('première série', () => js('Player.active.i > 0 && Player.active.el > 8'), 60); await shot('4-seance');
check('écran gardé allumé', /KEEP_SCREEN_ON/.test(adb('shell', 'dumpsys', 'window', 'windows')));
const etat = () => js(`JSON.stringify({ ouvert: Player.shown, message: document.getElementById('toast').textContent, etape: document.getElementById('player').className })`);
console.log('avant retour', await etat());
adb('shell', 'input', 'keyevent', '4'); await voir(() => js(`!!document.querySelector('#player [data-p=quitter]')`)); const un = await etat();
check('premier retour propose de reprendre, enregistrer ou quitter', await js(`['reprendre', 'quitter'].every(a => document.querySelector('#player [data-p=' + a + ']'))`), un); await shot('5-retour');
adb('shell', 'input', 'keyevent', '4'); await voir(async () => /pl-work pz/.test(JSON.parse(await etat()).etape)); const deux = await etat();
check('second retour revient à la séance en pause', /pl-work pz/.test(JSON.parse(deux).etape), deux);
check('séance quittée', await quitter());
check('démonstration 3D', await js('FIG.d3'));
check('démonstration réaliste', await until('images', () => js("Rendu.charge('rdl'), Rendu.pret('rdl')"), 20).catch(() => false), await js('String(Rendu.ok)'));
await clic('#nav [data-t=plan]'); await clic('[data-a=page][data-k=biblio]'); await clic('[data-a=bg][data-k=jambes]'); await js(`document.querySelector('.lib').scrollIntoView()`); await shot('7-banque');
await clic('.lib [data-x=goblet]'); await shot('8-exercice');
await js(`Player.open(ymd(), 'essai', 'burpee'); Player._skip(99)`); await voir(() => js('Player.active.i > 0 && Player.active.el > 1')); await shot('9-burpees'); console.log('finesse 3D', await js('FIG.q')); await quitter();
await js('Native.test()'); adb('shell', 'input', 'keyevent', '3');
await until('rappel affiché application en arrière-plan', () => /Rappel d.essai/.test(adb('shell', 'dumpsys', 'notification', '--noredact')), 30)
  .then(() => check('rappel reçu application en arrière-plan', true), e => check(e.message, false));
adb('shell', 'cmd', 'statusbar', 'expand-notifications'); await voir(() => /Rappel d.essai/.test(ecran())); photo('6-notification');
adb('shell', 'cmd', 'statusbar', 'collapse'); await voletFerme();

const rangee = () => !/Essai du bouton/.test(adb('shell', 'dumpsys', 'notification', '--noredact').split('Archive')[0]);
// Bouton d'une notification : l'action est notée sans que l'application passe au premier plan.
start(); await sleep(2500);
await figer(); await js(`Native.R.programmer({ liste: [{ id: 4242, titre: 'Essai du bouton', corps: 'Boire 500 ml', actes: ['done', 'later'], extra: { d: ymd(), id: 'w0', ids: ['w0'] }, at: Date.now() + 9000 }] })`);
adb('shell', 'am', 'force-stop', 'com.android.launcher3'); adb('shell', 'input', 'keyevent', '3');
await until('notification avec boutons', () => /Essai du bouton/.test(adb('shell', 'dumpsys', 'notification', '--noredact')), 30)
  .then(() => check('notification avec boutons', true), e => check(e.message, false));
adb('shell', 'cmd', 'statusbar', 'expand-notifications'); await voir(() => /est fait/i.test(ecran())); photo('10-boutons');
const tape = await until('bouton', () => toucher(/est fait/i), 6).catch(() => false); await js('void (Native.sync = window.__sync)');
check('bouton « C’est fait » touché', tape); await voir(rangee);
adb('shell', 'cmd', 'statusbar', 'collapse'); await sleep(1500);
check('application restée fermée', !devant());
check('notification rangée', rangee());
start();
check('action reprise dans la page', await voir(() => js('!!Store.day(ymd()).done.w0')), await js('JSON.stringify(Object.keys(Store.day(ymd()).done))'));
await sleep(1500); // la reprise redessine la page et reprogramme les rappels

// Voix, journée chargée et séance courte.
console.log('voix française', await js('Voix.preparer().then(() => Voix.prete)'));
await js('App.render()'); await clic('[data-t=jour]'); await clic('[data-a=adapter]'); await shot('11-forme');
await clic('[data-a=eclair]'); await shot('12-cinq-minutes'); await js(`document.querySelector('#sheet').close()`);

// Sauvegarde dans un fichier choisi, puis tenue à jour.
await js(`window.__f = null; Native.Fichier.choisir({ nom: 'workout-essai.json', texte: Sauve.texte() }).then(e => { Sauve.etat = e; window.__f = 'ok'; }, e => { window.__f = 'erreur ' + e.message; }); 1`);
await voir(() => /text="(save|enregistrer)"[^>]*enabled="true"/i.test(ecran())); photo('13-fichier');
const enr = await until('bouton Enregistrer', () => toucher(/^(save|enregistrer)$/i), 8).catch(() => false);
await until('écriture', () => js('window.__f'), 10).catch(() => {});
check('sauvegarde écrite', (await js('window.__f')) === 'ok', `${enr} ${await js('JSON.stringify(Sauve.etat)')}`);
await js('Store.edit(ymd(), D => { D.done.w1 = { at: Date.now() }; })'); await js('Sauve.auto()');
const fichier = adb('shell', 'cat /sdcard/Download/workout-essai.json 2>/dev/null || true');
check('sauvegarde tenue à jour', /"w1"/.test(fichier), `${fichier.length} caractères`);
check('copie gardée dans l’application', await js(`Native.Fichier.copie().then(c => /"w1"/.test(c.texte) && !!Sauve.lire(c.texte))`));

// Prévisions, défis, erreur en 3D, récupération.
await js(`Store.set(s => { s.tests = [{ d: ymd(), pushup: 18, plank: 60, course: 2100 }]; s.defi = { k: 'pushup', but: 30, d: ymd() }; }); Store.edit(ymd(), D => { D.done.b1 = { at: Date.now() - 36e5, x: 'pushup', lvl: 1, sets: [10, 9], side: 1, feel: 'good' }; }); App.render(); document.querySelector('[data-t=prog]').click()`);
await shot('14-progres');
check('prévision des pompes', await js('Previ.test("pushup").v[0] > 18'), await js('JSON.stringify(Previ.test("pushup").v)'));
await clic('[data-a=page][data-k=recup]'); await js(`document.querySelector('.rec').scrollIntoView()`); await shot('15-recuperation');
await clic('[data-t=plan]');
await js(`{ const b = document.createElement('button'); b.dataset.a = 'exo'; b.dataset.x = 'goblet'; document.body.append(b); b.click(); b.remove(); document.querySelector('[data-a=faute]').click(); document.querySelector('.err').scrollIntoView(); }`); await shot('16-erreur');
await js(`document.querySelector('#sheet').close()`);

// Photos : gardées dans la base de l'appareil, puis ouverture de l'appareil photo.
await js(`window.__ph = null; { const c = document.createElement('canvas'); c.width = 900; c.height = 1200; c.getContext('2d').fillRect(0, 0, 900, 1200); c.toBlob(b => Photos.ajouter(b, ymd(), 'face').then(() => Photos.liste()).then(l => { window.__ph = l.length; }, e => { window.__ph = String(e); })); }`);
await voir(() => js('window.__ph !== null')); check('photo gardée sur le téléphone', (await js('window.__ph')) === 1, await js('window.__ph'));
await clic('[data-t=prog]'); await clic('[data-a=page][data-k=corps]'); await until('bouton de photo', () => js(`!!document.querySelector('[data-a=phadd]')`), 10); await calme();
await js(`document.querySelector('[data-a=phadd]').scrollIntoView({ block: 'center' })`);
await js(`window.__cl = []; document.addEventListener('click', e => window.__cl.push(e.target.textContent.slice(0, 30)), true)`); adb('logcat', '-c');
await calme(); const vise = await viser('[data-a=phadd]'); await voir(() => /camera/i.test(focus())); photo('17-appareil-photo');
console.log('touché', vise, await js('JSON.stringify(window.__cl)')); console.log(adb('logcat', '-d').split('\n').filter(l => /FileChooser|Capacitor|IMAGE_CAPTURE|START u0|FATAL|AndroidRuntime/.test(l)).slice(-15).join('\n'));
check('appareil photo ouvert', !devant(), focus());
adb('shell', 'input', 'keyevent', '4'); await voir(devant);

// Musique : la boucle avance pendant une série.
await js(`Store.set(s => { s.mus = true; s.voix = false; }); window.__n = 0; { const j = Musique.joue; Musique.joue = function () { window.__n++; return j.apply(this, arguments); }; } Player.open(ymd(), 'x1', 'pushup')`);
await voir(() => js('window.__n > 5'), 20); check('musique jouée', (await js('window.__n')) > 5 && !(await js('Musique.err')), `${await js('window.__n')} temps, ${await js('Musique.ac && Musique.ac.state')}`);
await quitter(); await js(`Store.set(s => { s.mus = false; s.defi = null; })`);

// Une série, le repos, la fin : chaque écran garde son gros bouton.
await js(`Store.set(s => { s.chauf = false; }); Player.open(ymd(), 'x9', 'pushup')`); await clic('#player [data-p=next]'); await voir(() => js('Player.active.i > 0 && Player.active.el > 1')); await shot('18-serie');
await clic('[data-p=fini]'); await voir(() => js(`!!document.querySelector('#adj')`)); await shot('19-repos'); check('repos corrigeable', await js(`!!document.querySelector('#adj') && !!document.querySelector('[data-p=more]')`));
for (let i = 0; i < 12 && !(await js(`!!document.querySelector('[data-feel]')`)); i++) { await js(`document.querySelector('[data-p=fini],footer [data-p=next]').click()`); await sleep(300); }
await shot('20-fin'); await clic('[data-feel=good]'); check('bloc enregistré', await voir(() => js('!!Store.day(ymd()).done.x9')));
await clic('[data-t=jour]'); await shot('21-jour-fait'); await clic('#nav [data-t=plan]'); await shot('22-semaine');

// Échauffement, séance contre la montre, journée adaptée.
await js(`for (const d in Store.days) Store.edit(d, D => { D.done = {}; }); Store.set(s => { s.chauf = true; }); Player.open(ymd(), 'x1', 'goblet')`); await shot('23-echauffement');
check('échauffement avant la séance', await js(`/Échauffement/.test(document.querySelector('#player header').textContent)`));
await quitter(); await js(`Store.set(s => { s.chauf = false; }); Chrono.open('silence', 0)`); await clic('[data-c=next]'); await shot('24-chrono');
for (let i = 0; i < 16; i++) { await js(`document.querySelector('[data-c=next]').click()`); await sleep(300); }
check('temps enregistré', (await js('S().chrono.length')) === 1, await js('JSON.stringify(S().chrono[0])')); await shot('25-temps'); await js('Chrono.back()');
await js(`Store.edit(ymd(), D => { D.type = 'tele'; D.ad = { bruit: 1, seul: 1 }; }); App.render()`);
check('journée adaptée', await js(`plan(ymd()).filter(s => s.type === 'work').every(s => !EXO[s.x].bruit && !EXO[s.x].kb && !EXO[s.x].need)`), await js(`plan(ymd()).filter(s => s.type === 'work').map(s => s.t).join(', ')`));
for (const sel of ['[data-t=plan]', '[data-a=page][data-k=biblio]', '[data-a=bib][data-k=fig]', '[data-a=fig][data-k=poirier]']) await clic(sel); await shot('26-figure'); await js(`document.querySelector('#sheet').close(); Store.edit(ymd(), D => { delete D.ad; delete D.type; })`);

// Open Food Facts : un vrai produit, un numéro absent, puis le lecteur de codes-barres.
const produit = await js(`Produit.chercher('3017624010701').then(o => JSON.stringify(o), e => 'erreur ' + (e.code || e.message))`);
check('produit trouvé dans Open Food Facts', /"g":\d/.test(produit) && /"k":\d/.test(produit), produit);
console.log('produit absent', await js(`Produit.chercher('00000000').then(o => JSON.stringify(o), e => 'erreur ' + (e.code || e.message))`));
const pid = () => adb('shell', `pidof ${PKG} || true`).trim(), avantLecteur = pid();
await js(`window.__sc = null; Native.ProduitP.scanner().then(r => { window.__sc = 'lu ' + r.code; }, e => { window.__sc = (e.code || '') + ' ' + e.message; }); 1`);
await sleep(3000); photo('18-lecteur'); check('application ouverte après le lecteur de codes-barres', pid() === avantLecteur, adb('logcat', '-d', '-s', 'AndroidRuntime:E').split('\n').filter(l => /FATAL|Caused by/.test(l)).join('\n'));
await voir(() => js('window.__sc'), 6); console.log('lecteur de codes-barres', await js('window.__sc'));
if (!devant()) { adb('shell', 'input', 'keyevent', '4'); await sleep(2000); }
if (!devant()) { start(); await sleep(2000); }

// Erreur dans un module Java : l'application se ferme, et le journal la montre à la réouverture, avec sa cause.
const avantPanne = pid(); await js(`void Native.R.retirer({ ids: ['x'] })`).catch(() => {}); check('application fermée par la panne', await voir(() => pid() !== avantPanne)); await sleep(1500); start(); await attach();
const panne = await voir(() => js(`Journal.etat.l.find(e => e.ou === 'Application fermée')?.t`)) || '';
check('panne gardée dans le journal', /^Workout \d.*Android/.test(panne) && /Caused by: org\.json\.JSONException[^]*RappelsPlugin\.java:\d/.test(panne), panne);
await js(`document.querySelector('[data-t=moi]').click()`); await clic('[data-a=page][data-k=journal]'); await shot('19-journal');

adb('shell', 'am', 'force-stop', PKG);
// Arrêt en pleine copie : le fichier est coupé et l'écriture notée comme entamée. L'ouverture le réécrit en entier.
// « run-as » est refusé hors débogage : « su » existe sur l'émulateur. « cat » garde le propriétaire du fichier.
const PREFS = `/data/data/${PKG}/shared_prefs/sauvegarde.xml`;
adb('shell', `su 0 sed 's#<string name="uri">\\(.*\\)</string>#&<string name="entame">\\1</string>#' ${PREFS} > /data/local/tmp/prefs.xml && su 0 sh -c 'cat /data/local/tmp/prefs.xml > ${PREFS}'`);
adb('shell', `printf '{"v":1,' > /sdcard/Download/workout-essai.json`);
check('copie interrompue simulée', adb('shell', `su 0 cat ${PREFS}`).includes('name="entame"') && adb('shell', 'cat /sdcard/Download/workout-essai.json') === '{"v":1,');
start(); await attach();
check('copie interrompue réécrite', await until('réécriture', () => { const o = JSON.parse(adb('shell', 'cat /sdcard/Download/workout-essai.json')); return !!o.state && !!o.days; }, 10).catch(() => false), await js('JSON.stringify(Sauve.etat)'));
}

// Partie 2, sur un autre émulateur : ses données de départ sont posées sans repasser par le bilan.
if (PARTIE !== '1') {
if (PARTIE === '2') {
  autoriser(); start(); await attach();
  await js(`Store.set(s => { Object.assign(s, { bilan: true, chauf: false, voix: false, p: { ...s.p, age: 40, taille: 175, poids: 75, cible: 73 }, poids: [{ d: ymd(), v: 75 }] }); }); Store.edit(addD(ymd(), -1), D => { D.done = { b1: { at: Date.now() - 864e5, x: 'pushup', lvl: 1, sets: [10, 9], side: 1, feel: 'good' } }; }); document.querySelector('#sheet').close(); App.render()`);
  await until('rappels programmés', () => js('Native.count > 0 && !Native.busy'));
}
// Agenda : un rendez-vous de deux heures repousse les actions qui tombent dedans.
adb('shell', 'pm', 'grant', PKG, 'android.permission.READ_CALENDAR');
const dans = (h, m) => js(`dt(addD(ymd(), 1)).setHours(${h}, ${m}, 0, 0)`);
const debut = await dans(10, 0), fin = await dans(12, 0);
adb('shell', `content insert --uri 'content://com.android.calendar/calendars?caller_is_syncadapter=true&account_name=essai&account_type=LOCAL' --bind account_name:s:essai --bind account_type:s:LOCAL --bind name:s:essai --bind calendar_displayName:s:essai --bind calendar_access_level:i:700 --bind ownerAccount:s:essai --bind visible:i:1 --bind sync_events:i:1`);
const cal = (adb('shell', 'content query --uri content://com.android.calendar/calendars --projection _id:account_name').match(/_id=(\d+), account_name=essai/) || [])[1];
const evenement = (a, b, plus) => adb('shell', `content insert --uri content://com.android.calendar/events --bind calendar_id:i:${cal} --bind title:s:Essai --bind dtstart:l:${a} --bind dtend:l:${b} --bind eventTimezone:s:UTC ${plus}`);
evenement(debut, fin, '--bind availability:i:0'); evenement(await dans(14, 0), await dans(15, 0), '--bind availability:i:1');
await js(`Store.edit(addD(ymd(), 1), D => { D.type = 'tele'; })`);
check('agenda activé', await js('Agenda.activer()'), `calendrier ${cal}`);
const creneaux = await js(`JSON.stringify(Agenda.jour(addD(ymd(), 1)))`);
check('seul le rendez-vous occupé est lu', creneaux === '[[600,720]]', creneaux);
check('actions décalées', await js(`plan(addD(ymd(), 1)).every(s => s.k === 'desk' || s.time < 600 || s.time >= 720) && plan(addD(ymd(), 1)).some(s => s.prevu != null)`));
await js('Agenda.arreter()');

// Planning : une réunion saisie à la main libère son créneau, et le bilan du mois garde les prévisions notées.
await js(`Store.set(s => { s.reu = [{ d: addD(ymd(), 1), a: 600, b: 720 }]; }); App.render()`);
check('réunion saisie évitée', await js(`plan(addD(ymd(), 1)).filter(s => s.type === 'work').every(s => s.time + duree(s) <= 600 || s.time >= 720)`), await js(`plan(addD(ymd(), 1)).filter(s => s.type === 'work').map(s => hm(s.time)).join(' ')`));
await js(`Store.set(s => { s.reu = []; }); document.querySelector('[data-t=jour]').click(); Ecrans.ACT.mois({ dataset: {} })`); await shot('33-preuve');
check('preuve du mois', await js(`/Prévu contre réel/.test(document.querySelector('#sheet').textContent)`), await js('JSON.stringify(S().prevu || null)')); await js(`document.querySelector('#sheet').close()`);

// Manger : chercher un produit, l'ajouter à un repas, voir le déficit.
await js(`document.querySelector('[data-t=nutri]').click()`); await clic('[data-a=mgrep][data-r=f1]');
await js(`{ const i = document.querySelector('#mgq'); i.value = 'lentille verte'; i.dispatchEvent(new Event('input', { bubbles: true })); }`); await shot('40-produits');
await clic('[data-a=mgvoir][data-k=c20587]'); check('fiche d’un produit notée', await js(`!!document.querySelector('.fip.nA')`)); await shot('41-produit'); await clic('[data-a=mgok]');
check('produit ajouté au déjeuner', await js(`Store.day(ymd()).food.some(f => f.id === 'c20587' && f.r === 'f1' && f.k === 250)`)); await shot('42-manger');
check('jauge remplie sur toute sa hauteur', await js(`document.querySelector('.jauge span').offsetHeight`) === 112, await js(`document.querySelector('.jauge span').offsetHeight + ' px, ' + navigator.userAgent.match(/Chrome.[0-9]+/)`));
await clic('.jauge'); check('déficit affiché', await js(`!!document.querySelector('.grf')`)); await shot('43-deficit'); await js('App.back()');

// Cycle cétogène : lancé, noté, rappel du soir programmé, puis retiré.
await js(`Store.set(s => { s.ceto = { max: 40, l: [{ d: ymd(), fin: addD(ymd(), 6), max: 40 }] }; }); document.querySelector('[data-t=nutri]').click(); Ceto.ACT.glu({ dataset: { v: 18 } })`); await shot('34-ceto');
check('glucides du cycle', await js(`/encore 22 g/.test(document.querySelector('.ceto').textContent)`)); check('rappels de glucides', await js(`Native.build().filter(n => n.extra.ceto).length`) === 6);
await js(`Ceto.ACT.cycle({ dataset: { d: ymd() } })`); await shot('35-cycle'); await js(`document.querySelector('#sheet').close(); Store.set(s => { s.ceto.l = []; }); Ceto.ACT.gluno()`);

// Capteur de mouvement : Android transmet bien l'accélération à la page.
await js(`Player.open(ymd(), 'x1', 'goblet')`); await clic('[data-p=cap]'); await sleep(1500);
adb('emu', 'sensor', 'set', 'acceleration', '0:9.81:0'); await sleep(1500); await js('Player._skip(99)'); await sleep(1200);
for (let i = 0; i < 3; i++) { adb('emu', 'sensor', 'set', 'acceleration', '0:1:9.7'); await sleep(1300); adb('emu', 'sensor', 'set', 'acceleration', '0:9.81:0'); await sleep(1300); }
check('flexions comptées', (await js('Capteur.n')) === 3, `${await js('Capteur.n')} flexions, ${await js('Capteur.vu')} mesures`); await shot('19-capteurs');
await quitter();
await js(`Player.open(ymd(), 'x1', 'pushup')`); await clic('[data-p=cap]'); await sleep(1500); await js('Player._skip(99)'); await sleep(1000);
for (let i = 0; i < 3; i++) { adb('emu', 'sensor', 'set', 'proximity', '0'); await sleep(700); adb('emu', 'sensor', 'set', 'proximity', '8'); await sleep(700); }
check('pompes comptées', (await js('Capteur.n')) === 3, `${await js('Capteur.n')} pompes, ${await js('Capteur.vu')} mesures`);
await quitter();

// Sortie par GPS : positions simulées, écran éteint, puis application arrêtée en pleine sortie.
for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'ACTIVITY_RECOGNITION']) adb('shell', 'pm', 'grant', PKG, 'android.permission.' + p);
adb('shell', 'settings', 'put', 'secure', 'location_mode', '3');
let pas0 = 0; const position = () => adb('emu', 'geo', 'fix', String(4.85 + pas0 * 4 / 77680), '45.75', '200', '10', '7.8');
const courir = async n => { for (let i = 0; i < n; i++) { pas0++; const t = Date.now(); position(); await sleep(Math.max(0, 1000 - (Date.now() - t))); } };
position(); const depart = await js(`Sortie.partir('course', 'libre', null)`); check('sortie démarrée', depart === '', depart);
// Le GPS de l'émulateur met quelques secondes à donner son premier point : la course ne part qu'ensuite.
await voir(() => { position(); return js('Native.TrajetP.etat({ depuis: 0 }).then(e => e.precision >= 0)'); });
await courir(25); await js('1'); await sleep(1200); const d1 = await js('Sortie.etat.e.distance'); await shot('27-sortie');
check('distance mesurée', d1 > 60 && d1 < 115, `${Math.round(d1)} m pour 100 m, précision ${await js('Sortie.etat.e.precision')}`);
check('notification de sortie', /Course/.test(adb('shell', 'dumpsys', 'notification', '--noredact').split('\n').filter(l => /android.title/.test(l)).join()));
adb('shell', 'input', 'keyevent', '223'); await courir(25); adb('shell', 'input', 'keyevent', '224'); adb('shell', 'wm', 'dismiss-keyguard');
let d2; await voir(async () => (d2 = await js('Native.TrajetP.etat({ depuis: 0 }).then(e => e.distance)')) - d1 > 60); check('mesure écran éteint', d2 - d1 > 60, `${Math.round(d2)} m`);
adb('shell', 'am', 'force-stop', PKG); start(); await attach(); await until('sortie retrouvée', () => js('Sortie.on'));
const repris = JSON.parse(await js('JSON.stringify({ en: Sortie.etat.e.en, vivante: Sortie.etat.e.vivante, d: Sortie.etat.e.distance })'));
check('sortie retrouvée après un arrêt', repris.en === 'pause' && !repris.vivante && repris.d > d2 - 20, JSON.stringify(repris)); await shot('28-sortie-interrompue');
await clic('[data-r=reprendre]'); await sleep(2500); await courir(15);
let d3; await voir(async () => (d3 = await js('Sortie.etat.e.distance')) - repris.d > 25); check('sortie reprise', d3 - repris.d > 25, `${Math.round(d3)} m`);
await clic('[data-r=pause]'); await clic('[data-r=fin]'); await until('bilan de la sortie', () => js(`!!document.querySelector('[data-r=garder]')`), 10); await shot('29-sortie-bilan');
await clic('[data-r=garder]');
check('sortie enregistrée', await voir(() => js('(Store.day(ymd()).act || []).length === 1 && !Sortie.cours')), await js('Activite.texte(Store.day(ymd()).act[0])'));
check('positions effacées', await voir(async () => (await js('Native.TrajetP.etat({ depuis: 0 }).then(e => e.en)')) === 'rien'));

// Compteur de pas : dépend de la version des services Google Play.
console.log('pas', await js('Pas.activer().then(e => e || "actif")'), await js('JSON.stringify(Pas.etat)'));

// Santé Connect : la fenêtre d'accès d'Android, puis un échange réel avec les accès donnés.
const hc = JSON.parse(await js('Native.SanteP.etat().then(e => JSON.stringify(e))')); check('Santé Connect présent', hc.possible, JSON.stringify(hc));
await js('void (window.__d = Native.SanteP.demander())'); await voir(() => /health|permission/i.test(focus()) && /text="[^"]/.test(ecran())); photo('32-sante-acces'); adb('shell', 'input', 'keyevent', '4'); await sleep(2000);
for (let i = 0; i < 2 && await js('document.visibilityState') === 'hidden'; i++) { adb('shell', 'input', 'keyevent', '4'); await sleep(2000); }
for (const p of ['READ_WEIGHT', 'READ_SLEEP', 'READ_RESTING_HEART_RATE', 'READ_EXERCISE', 'READ_DISTANCE', 'WRITE_WEIGHT', 'WRITE_HYDRATION', 'WRITE_EXERCISE', 'WRITE_DISTANCE']) adb('shell', 'pm', 'grant', PKG, 'android.permission.health.' + p);
const relie = await js('Sante.activer().catch(e => String(e))'); await sleep(2500);
check('échange avec Santé Connect', relie === true && !(await js('Sante.etat.echec')), `${relie}, ${await js('JSON.stringify(Object.values(Sante.etat.ecrits).map(e => e.type))')}`);
await js('Store.edit(ymd(), D => { D.eau = []; })'); await sleep(3500); check('effacement dans Santé Connect', !(await js('Sante.etat.echec')) && !(await js(`Object.values(Sante.etat.ecrits).some(e => e.type === 'eau' && /eau-/.test(e.h) && !(Object.keys(Store.day(ymd()).done).some(i => i[0] === 'w')))`)));
console.log(adb('logcat', '-d', '-s', 'Capacitor/Sante:*', 'HealthConnectManager:*').split('\n').slice(-6).join('\n'));

// Raccourcis de l'icône et respiration.
const eau0 = await js('totals(ymd()).eau'); adb('shell', `am start -a android.intent.action.VIEW -n ${PKG}/.MainActivity --es acte eau`);
check('raccourci eau', await voir(async () => (await js('totals(ymd()).eau')) === eau0 + 500));
await js(`Souffle.open('calme', 3)`); await sleep(2000); await shot('30-respiration'); await js('Souffle.back()'); await clic('[data-t=jour]'); await clic('[data-a=bouge]'); await shot('31a-bouger'); check('bouger en plein écran', await js(`document.querySelector('#sheet').className === 'plein' && !!document.querySelector('#sheet [data-a=ecgo]')`)); await js(`document.querySelector('.act2').scrollIntoView({ block: 'center' })`); await shot('31-bouger'); await js(`document.querySelector('#sheet').close()`);

const AJOUTER = /^(add automatically|add to home screen|ajouter( automatiquement| à l.écran d.accueil)?)$/i;
// Widget : ajout depuis l'application, puis action cochée sur l'écran d'accueil sans l'ouvrir.
console.log('widget', await js('Native.R.widget({ ajouter: true }).then(r => JSON.stringify(r))')); await voir(() => [...ecran().matchAll(/text="([^"]*)"/g)].some(t => AJOUTER.test(t[1]))); photo('20-widget-ajout');
console.log('ajout', await until('bouton Ajouter', () => toucher(AJOUTER), 8).catch(() => false));
let poses = 0; await voir(async () => (poses = await js('Native.R.widget({}).then(r => r.nombre)')) === 1);
check('widget posé', poses === 1, String(poses));
await js(`{ const p = Native.jour; Native.jour = function (...a) { return p.apply(this, a); }; const R = Native.R; Native.R = new Proxy({}, { get: (_, k) => k === 'programmer' ? async o => { if (o.jour.length > 4) await new Promise(f => setTimeout(f, 2000)); return R.programmer(o); } : (...a) => R[k](...a) }); } 0`); await js('void (Native.forcee = Native.sync(), Native.forcee)'); console.log('synchronisation en cours :', await js('Native.sync = async () => {}; Native.busy'));
// Deux rappels groupés portent le numéro de l'action du widget : un geste sur elle doit laisser sonner l'autre action.
await js(`{ const d = addD(ymd(), 1), at = dt(d).setHours(9, 0, 0, 0), groupe = (id, ids) => ({ id, titre: 'Groupe', corps: 'Essai', actes: ['done', 'later'], extra: { d, id: ids[0], ids }, at }), reste = (id, a) => ({ id, titre: 'Reste', corps: 'Essai', actes: ['done', 'later'], extra: { d, id: a, ids: [a] }, at: at + 36e6 });
  Native.R.programmer({ liste: [groupe(4343, ['w2', 'w4']), groupe(4344, ['w3', 'w5'])], jour: [reste(4345, 'w4'), reste(4346, 'w5'), { id: 4343, titre: 'Boire un essai', corps: 'Bouteille 1', actes: ['done', 'later'], extra: { d: addD(ymd(), 1), id: 'w2', ids: ['w2'] }, at: Date.now() + 6e5 }, { id: 4344, titre: 'Action suivante', corps: 'Essai', actes: ['go', 'later'], extra: { d: addD(ymd(), 1), id: 'w3', ids: ['w3'] }, at: dt(addD(ymd(), 1)).setHours(9, 0, 0, 0) }] }) }`);
adb('shell', 'input', 'keyevent', '3'); await sleep(3000); const groupes = alarmes();
for (let i = 0; i < 3 && !/Boire un essai/.test(ecran()); i++) { adb('shell', 'input', 'swipe', '900', '1200', '150', '1200', '250'); await sleep(1500); }
photo('21-widget'); check('widget affiché', /Boire un essai/.test(ecran()));
console.log('coché', toucher(/est fait/i)); check('widget passé à la suite', await voir(() => /Action suivante/.test(ecran()))); photo('22-widget-apres'); check('l’autre action du rappel garde son alarme', groupes >= 2 && alarmes() === groupes, `${groupes} puis ${alarmes()}`);
console.log('reporté', toucher(/30 min/i)); check('action de demain reportée de 9 h à 9 h 30 sur le widget', await voir(() => /Demain à 09:30/.test(ecran()))); check('rappel reporté en plus de l’autre action', alarmes() === groupes + 1, `${groupes} puis ${alarmes()}`); check('application restée derrière', !devant());
start(); check('action du widget reprise', await voir(() => js(`!!Store.day(addD(ymd(), 1)).done.w2`))); check('report du widget repris à la même heure', await voir(() => js(`(Store.day(addD(ymd(), 1)).shift || {}).w3 === 570`)), await js(`JSON.stringify(Store.day(addD(ymd(), 1)).shift)`));
adb('shell', 'am', 'force-stop', PKG); start(); await attach(); await until('rappels programmés', () => js('Native.count > 20 && !Native.busy'), 20).catch(e => check(e.message, false));

// Mise à jour de l'application : les rappels sont reprogrammés sans l'ouvrir.
adb('shell', 'input', 'keyevent', '3'); await voir(() => !devant()); const coupees = alarmes();
adb('install', '-r', APK); await sleep(6000);
check('rappels repris après une mise à jour', alarmes() > 20, `${coupees} avant, ${alarmes()} après`);
}
process.exit(process.exitCode || 0);
