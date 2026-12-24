// Essai sur émulateur : pilote la WebView de l'application de débogage par le protocole DevTools et vérifie rappels et stockage.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const PKG = 'com.guich25.workout', OUT = 'smoke';
mkdirSync(OUT, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 26 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (label, fn, tries = 40) => { for (let i = 0; i < tries; i++) { try { const v = await fn(); if (v) return v; } catch {} await sleep(1500); } throw new Error('Délai dépassé : ' + label); };
const check = (label, ok, info = '') => { console.log(`${ok ? 'OK ' : 'KO '} ${label} ${info}`); if (!ok) process.exitCode = 1; };
const shot = n => writeFileSync(`${OUT}/${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 26 }));
let ws, seq = 0; const wait = new Map();
async function attach() {
  const pid = await until('processus', () => adb('shell', 'pidof', PKG).trim());
  adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
  const page = await until('WebView', async () => (await (await fetch('http://127.0.0.1:9333/json')).json()).find(p => p.type === 'page'));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = m => { const d = JSON.parse(m.data); if (wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } };
  await until('application', () => js('typeof Native === "object" && !!Native.LN').catch(() => false));
}
const js = async expression => {
  const id = ++seq, r = await new Promise((res, rej) => { wait.set(id, res); setTimeout(() => rej(new Error('DevTools muet')), 15000); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
  if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'Erreur JS');
  return r.result.result.value;
};
const start = () => adb('shell', 'am', 'start', '-W', '-n', `${PKG}/.MainActivity`);

// Le lanceur de l'émulateur plante parfois au démarrage : sa fenêtre d'erreur capterait nos touches.
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1');
adb('shell', 'am', 'broadcast', '-a', 'android.intent.action.CLOSE_SYSTEM_DIALOGS');
await sleep(15000);
console.log(adb('shell', 'dumpsys', 'webviewupdate').split('\n').find(l => /Current WebView/.test(l)));
start(); await attach(); await sleep(2000); shot('1-profil');
check('profil demandé au premier lancement', await js(`document.querySelector('#sheet').open`));
await js(`(() => { for (const [k, v] of Object.entries({ age: 40, taille: 175, poids: 75, cible: 73 })) document.getElementById('o-' + k).value = v; document.querySelector('#fob').requestSubmit(); })()`);
await sleep(1500); shot('2-accueil');
adb('shell', 'pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS');
adb('shell', 'appops', 'set', PKG, 'SCHEDULE_EXACT_ALARM', 'allow');
adb('shell', 'am', 'force-stop', PKG); start(); await attach();
check('profil conservé après fermeture forcée', (await js('Store.state.p.taille')) === 175);
check('notifications autorisées', await until('autorisation', () => js('Native.perm === "granted"'), 10).catch(() => false));
check('heure exacte autorisée', (await js('Native.exact')) === 'granted');
await until('rappels programmés', () => js('Native.count > 0'));
const n = await js('Native.LN.getPending().then(r => r.notifications.length)');
const alarms = adb('shell', 'dumpsys', 'alarm').split('\n').filter(l => /^\s*(RTC_WAKEUP|RTC) #?\d*.*com\.guich25\.workout/.test(l)).length;
check('rappels en attente', n > 20, `${n} dans l'application, ${alarms} alarmes vues par Android`);
check('alarmes Android', alarms > 20);
check('erreur de rappel', !(await js('Native.err || ""')), await js('Native.err || "aucune"'));
await js(`document.querySelector('[data-t=moi]').click()`); await sleep(800); await js(`document.querySelector('#nt-b').closest('section').scrollIntoView()`); await sleep(800); shot('3-rappels');
check('aucune fenêtre au premier plan', new RegExp(PKG).test(adb('shell', 'dumpsys', 'window').split('\n').find(l => /mCurrentFocus/.test(l)) || ''), '');
await js(`Player.open(ymd(), 'essai', 'pushup')`); await sleep(11000); shot('4-seance');
check('écran gardé allumé', /KEEP_SCREEN_ON/.test(adb('shell', 'dumpsys', 'window', 'windows')));
const etat = () => js(`JSON.stringify({ ouvert: Player.shown, message: document.getElementById('toast').textContent, etape: document.getElementById('player').className })`);
console.log('avant retour', await etat());
adb('shell', 'input', 'keyevent', '4'); await sleep(1200); const un = await etat();
check('premier retour demande confirmation', /Touche encore/.test(un), un); shot('5-retour');
adb('shell', 'input', 'keyevent', '4'); await sleep(1200); const deux = await etat();
check('second retour ferme la séance', JSON.parse(deux).ouvert === false, deux);
check('démonstration 3D', await js('FIG.d3'));
await js(`document.querySelector('#nav [data-t=plan]').click()`); await sleep(500); await js(`document.querySelector('.lib').scrollIntoView()`); await sleep(6000); shot('7-banque');
await js(`document.querySelector('.lib [data-x=goblet]').click()`); await sleep(3500); shot('8-exercice');
await js(`Player.open(ymd(), 'essai', 'burpee')`); await sleep(11000); shot('9-burpees'); console.log('finesse 3D', await js('FIG.q')); await js('Player.back()'); await sleep(300); await js('Player.back()');
await js('Native.test()'); adb('shell', 'input', 'keyevent', '3');
await until('rappel affiché application en arrière-plan', () => /Rappel d.essai/.test(adb('shell', 'dumpsys', 'notification', '--noredact')), 30)
  .then(() => check('rappel reçu application en arrière-plan', true), e => check(e.message, false));
adb('shell', 'cmd', 'statusbar', 'expand-notifications'); await sleep(5000); shot('6-notification');
process.exit(process.exitCode || 0);
