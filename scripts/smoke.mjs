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
  const id = ++seq, r = await new Promise((res, rej) => { wait.set(id, res); setTimeout(() => { if (!wait.has(id)) return; console.log('sans réponse :', expression.slice(0, 160)); console.log(adb('logcat', '-d').split('\n').filter(l => /lowmemorykiller|am_kill|Killing|freez|chromium|Renderer|RenderProcess|ANR|FATAL|AndroidRuntime|OutOfMemory/i.test(l)).slice(-60).join('\n')); console.log(adb('shell', 'dumpsys meminfo ' + PKG + ' | head -40; free -m')); rej(new Error('DevTools muet')); }, 60000); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
  if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'Erreur JS');
  return r.result.result.value;
};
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
const devant = () => new RegExp(PKG).test(adb('shell', 'dumpsys', 'window').split('\n').find(l => /mCurrentFocus/.test(l)) || '');
const start = () => adb('shell', 'am', 'start', '-W', '-n', `${PKG}/.MainActivity`);

// Le lanceur de l'émulateur plante parfois au démarrage : sa fenêtre d'erreur capterait nos touches.
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1');
adb('shell', 'am', 'broadcast', '-a', 'android.intent.action.CLOSE_SYSTEM_DIALOGS');
await sleep(15000);
console.log(adb('shell', 'dumpsys', 'webviewupdate').split('\n').find(l => /Current WebView/.test(l)));
start(); await attach(); await sleep(2000); shot('1-profil');
check('profil demandé au premier lancement', await js(`document.querySelector('#sheet').open`));
// Bilan de départ : sept écrans, du but au programme. Rien n'est enregistré avant le dernier.
const suite = () => js(`document.querySelector('#fbil').requestSubmit()`).then(() => sleep(500));
await js(`document.querySelector('[data-k=but][data-v=gras]').click()`); await suite();
await js(`for (const [k, v] of Object.entries({ age: 40, taille: 175, poids: 75, cible: 73 })) document.getElementById('b-' + k).value = v`);
for (let i = 0; i < 5; i++) await suite();
check('rien enregistré avant la fin du bilan', !(await js('S().p.age'))); await sleep(1000); shot('1b-programme');
await suite(); check('bilan terminé', await js(`!!S().bilan && S().p.age === 40 && !document.querySelector('#sheet').open`));
await sleep(1500); shot('2-accueil');
await js('Store.set(s => { s.chauf = false; })'); await sleep(7000); // le stockage de la WebView écrit sur le disque avec retard
adb('shell', 'pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS');
adb('shell', 'appops', 'set', PKG, 'SCHEDULE_EXACT_ALARM', 'allow');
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
check('alarmes Android', alarms > 20);
check('erreur de rappel', !(await js('Native.err || ""')), await js('Native.err || "aucune"'));
await js(`document.querySelector('[data-t=moi]').click()`); await sleep(1200); shot('3a-reglages');
// Mise à jour : version lue dans Android, vraie réponse de GitHub, puis lien de téléchargement ouvert hors de l'application.
check('version affichée', /versionName=(\S+)/.exec(adb('shell', 'dumpsys', 'package', PKG))?.[1] === await js('Native.version') && await js(`/Version \\d/.test(document.querySelector('[data-a=maj]').textContent)`), await js('Native.version'));
// L'émulateur n'a pas toujours le réseau dès son démarrage : on réessaie, et la cause est écrite.
const github = await until('réponse de GitHub', async () => { const r = await js('Native.maj().then(r => r.cas)'); if (r !== 'reseau') return r;
  console.log('GitHub injoignable', await js(`fetch('https://api.github.com/repos/guich25/workout/releases/latest').then(r => r.status, e => String(e)).then(x => [x, navigator.onLine, typeof AbortSignal.timeout, navigator.userAgent].join(' | '))`), adb('logcat', '-d').split('\n').filter(l => /chromium|net::|Capacitor\/Console/.test(l)).slice(-4).join('\n')); }, 20).catch(() => 'reseau');
check('GitHub répond à la page', github !== 'reseau', github);
await js(`window.__f = fetch; window.fetch = async () => new Response('{"tag_name":"v99.0.0","assets":[{"name":"workout.apk"}]}'); document.querySelector('[data-a=maj]').click()`); await sleep(1500); shot('3c-mise-a-jour');
await js('void (window.fetch = window.__f)'); await viser('#maj button'); await sleep(1500); shot('3d-sauvegarde-avant');
check('sauvegarde proposée avant de télécharger', await js(`!!document.querySelector('#maj [data-a=majok]')`)); adb('logcat', '-c'); await viser('#maj a'); await sleep(4000);
check('téléchargement ouvert hors de l’application', /START u0.*VIEW.*github\.com/.test(adb('logcat', '-d')) && !devant(), adb('logcat', '-d').split('\n').find(l => /START u0/.test(l)));
start(); await sleep(2500); check('page restée en place', await js(`!!document.querySelector('#maj a')`)); await js(`document.querySelector('#sheet').close()`);
await js(`document.querySelector('[data-a=page][data-k=rappels]').click()`); await sleep(800); await js(`document.querySelector('#nt-b').closest('section').scrollIntoView()`); await sleep(800); shot('3-rappels');
check('aucune fenêtre au premier plan', devant());
await js(`Player.open(ymd(), 'essai', 'pushup')`); // Pendant la préparation, retour ferme sans confirmation : attendre une répétition entière (8 s au plus), même sur un émulateur lent.
await until('première série', () => js('Player.active.i > 0 && Player.active.el > 8'), 60); shot('4-seance');
check('écran gardé allumé', /KEEP_SCREEN_ON/.test(adb('shell', 'dumpsys', 'window', 'windows')));
const etat = () => js(`JSON.stringify({ ouvert: Player.shown, message: document.getElementById('toast').textContent, etape: document.getElementById('player').className })`);
console.log('avant retour', await etat());
adb('shell', 'input', 'keyevent', '4'); await sleep(1200); const un = await etat();
check('premier retour propose de reprendre, enregistrer ou quitter', await js(`['reprendre', 'quitter'].every(a => document.querySelector('#player [data-p=' + a + ']'))`), un); shot('5-retour');
adb('shell', 'input', 'keyevent', '4'); await sleep(1200); const deux = await etat();
check('second retour revient à la séance en pause', /pl-work pz/.test(JSON.parse(deux).etape), deux);
// Quitter sans enregistrer : une séance laissée ouverte serait reprise par la suivante.
const quitter = () => js(`Player.back(); document.querySelector('#player [data-p=quitter]')?.click(); if (Player.shown) Player.back(); !Player.shown`);
check('séance quittée', await quitter());
check('démonstration 3D', await js('FIG.d3'));
check('démonstration réaliste', await until('images', () => js("Rendu.charge('rdl'), Rendu.pret('rdl')"), 20).catch(() => false), await js('String(Rendu.ok)'));
await js(`document.querySelector('#nav [data-t=plan]').click()`); await sleep(500); await js(`document.querySelector('[data-a=page][data-k=biblio]').click(); document.querySelector('[data-a=bg][data-k=jambes]').click(); document.querySelector('.lib').scrollIntoView()`); await sleep(6000); shot('7-banque');
await js(`document.querySelector('.lib [data-x=goblet]').click()`); await sleep(3500); shot('8-exercice');
await js(`Player.open(ymd(), 'essai', 'burpee')`); await sleep(11000); shot('9-burpees'); console.log('finesse 3D', await js('FIG.q')); await quitter();
await js('Native.test()'); adb('shell', 'input', 'keyevent', '3');
await until('rappel affiché application en arrière-plan', () => /Rappel d.essai/.test(adb('shell', 'dumpsys', 'notification', '--noredact')), 30)
  .then(() => check('rappel reçu application en arrière-plan', true), e => check(e.message, false));
adb('shell', 'cmd', 'statusbar', 'expand-notifications'); await sleep(5000); shot('6-notification');
adb('shell', 'cmd', 'statusbar', 'collapse'); await sleep(1000);

// Bouton d'une notification : l'action est notée sans que l'application passe au premier plan.
start(); await sleep(2500);
await js(`window.__sync = Native.sync; Native.sync = async () => {}; Native.R.programmer({ liste: [{ id: 4242, titre: 'Essai du bouton', corps: 'Boire 500 ml', actes: ['done', 'later'], extra: { d: ymd(), id: 'w0', ids: ['w0'] }, at: Date.now() + 9000 }] })`);
adb('shell', 'am', 'force-stop', 'com.android.launcher3'); adb('shell', 'input', 'keyevent', '3');
await until('notification avec boutons', () => /Essai du bouton/.test(adb('shell', 'dumpsys', 'notification', '--noredact')), 30)
  .then(() => check('notification avec boutons', true), e => check(e.message, false));
adb('shell', 'cmd', 'statusbar', 'expand-notifications'); await sleep(3000); shot('10-boutons');
const tape = await until('bouton', () => toucher(/est fait/i), 6).catch(() => false); await js('void (Native.sync = window.__sync)');
check('bouton « C’est fait » touché', tape); await sleep(2500);
adb('shell', 'cmd', 'statusbar', 'collapse'); await sleep(1500);
check('application restée fermée', !devant());
check('notification rangée', !/Essai du bouton/.test(adb('shell', 'dumpsys', 'notification', '--noredact').split('Archive')[0]));
start(); await sleep(3000);
check('action reprise dans la page', await js('!!Store.day(ymd()).done.w0'), await js('JSON.stringify(Object.keys(Store.day(ymd()).done))'));
await sleep(2500);

// Voix, journée chargée et séance courte.
console.log('voix française', await js('Voix.preparer().then(() => Voix.prete)'));
await js(`App.render(); document.querySelector('[data-t=jour]').click()`); await sleep(1500); await js(`document.querySelector('[data-a=adapter]').click()`); await sleep(1500); shot('11-forme');
await js(`document.querySelector('[data-a=eclair]').click()`); await sleep(3000); shot('12-cinq-minutes'); await js(`document.querySelector('#sheet').close()`);

// Sauvegarde dans un fichier choisi, puis tenue à jour.
await js(`window.__f = null; Native.Fichier.choisir({ nom: 'workout-essai.json', texte: Sauve.texte() }).then(e => { Sauve.etat = e; window.__f = 'ok'; }, e => { window.__f = 'erreur ' + e.message; }); 1`);
await sleep(5000); shot('13-fichier');
const enr = await until('bouton Enregistrer', () => toucher(/^(save|enregistrer)$/i), 8).catch(() => false);
await until('écriture', () => js('window.__f'), 10).catch(() => {});
check('sauvegarde écrite', (await js('window.__f')) === 'ok', `${enr} ${await js('JSON.stringify(Sauve.etat)')}`);
await js('Store.edit(ymd(), D => { D.done.w1 = { at: Date.now() }; })'); await js('Sauve.auto()');
const fichier = adb('shell', 'cat /sdcard/Download/workout-essai.json 2>/dev/null || true');
check('sauvegarde tenue à jour', /"w1"/.test(fichier), `${fichier.length} caractères`);
check('copie gardée dans l’application', await js(`Native.Fichier.copie().then(c => /"w1"/.test(c.texte) && !!Sauve.lire(c.texte))`));

// Prévisions, défis, erreur en 3D, récupération.
await js(`Store.set(s => { s.tests = [{ d: ymd(), pushup: 18, plank: 60, course: 2100 }]; s.defi = { k: 'pushup', but: 30, d: ymd() }; }); Store.edit(ymd(), D => { D.done.b1 = { at: Date.now() - 36e5, x: 'pushup', lvl: 1, sets: [10, 9], side: 1, feel: 'good' }; }); App.render(); document.querySelector('[data-t=prog]').click()`);
await sleep(4000); shot('14-progres');
check('prévision des pompes', await js('Previ.test("pushup").v[0] > 18'), await js('JSON.stringify(Previ.test("pushup").v)'));
await js(`document.querySelector('[data-a=page][data-k=recup]').click(); document.querySelector('.rec').scrollIntoView()`); await sleep(2500); shot('15-recuperation');
await js(`document.querySelector('[data-t=plan]').click()`); await sleep(1500);
await js(`{ const b = document.createElement('button'); b.dataset.a = 'exo'; b.dataset.x = 'goblet'; document.body.append(b); b.click(); b.remove(); document.querySelector('[data-a=faute]').click(); document.querySelector('.err').scrollIntoView(); }`); await sleep(7000); shot('16-erreur');
await js(`document.querySelector('#sheet').close()`);

// Photos : gardées dans la base de l'appareil, puis ouverture de l'appareil photo.
await js(`window.__ph = null; { const c = document.createElement('canvas'); c.width = 900; c.height = 1200; c.getContext('2d').fillRect(0, 0, 900, 1200); c.toBlob(b => Photos.ajouter(b, ymd(), 'face').then(() => Photos.liste()).then(l => { window.__ph = l.length; }, e => { window.__ph = String(e); })); }`);
await sleep(3000); check('photo gardée sur le téléphone', (await js('window.__ph')) === 1, await js('window.__ph'));
await js(`document.querySelector('[data-t=prog]').click(); document.querySelector('[data-a=page][data-k=corps]').click()`); await sleep(2500);
await js(`document.querySelector('[data-a=phadd]').scrollIntoView({ block: 'center' })`);
await js(`window.__cl = []; document.addEventListener('click', e => window.__cl.push(e.target.textContent.slice(0, 30)), true)`); adb('logcat', '-c');
await sleep(1500); const vise = await viser('[data-a=phadd]'); await sleep(8000); shot('17-appareil-photo');
console.log('touché', vise, await js('JSON.stringify(window.__cl)')); console.log(adb('logcat', '-d').split('\n').filter(l => /FileChooser|Capacitor|IMAGE_CAPTURE|START u0|FATAL|AndroidRuntime/.test(l)).slice(-15).join('\n'));
check('appareil photo ouvert', !devant(), adb('shell', 'dumpsys', 'window').split('\n').find(l => /mCurrentFocus/.test(l)));
adb('shell', 'input', 'keyevent', '4'); await sleep(2000);

// Musique : la boucle avance pendant une série.
await js(`Store.set(s => { s.mus = true; s.voix = false; }); window.__n = 0; { const j = Musique.joue; Musique.joue = function () { window.__n++; return j.apply(this, arguments); }; } Player.open(ymd(), 'x1', 'pushup')`);
await sleep(8000); check('musique jouée', (await js('window.__n')) > 5 && !(await js('Musique.err')), `${await js('window.__n')} temps, ${await js('Musique.ac && Musique.ac.state')}`);
await quitter(); await js(`Store.set(s => { s.mus = false; s.defi = null; })`);

// Une série, le repos, la fin : chaque écran garde son gros bouton.
await js(`Store.set(s => { s.chauf = false; }); Player.open(ymd(), 'x9', 'pushup')`); await sleep(2500); await js(`document.querySelector('[data-p=next]').click()`); await sleep(4000); shot('18-serie');
await js(`document.querySelector('[data-p=fini]').click()`); await sleep(3000); shot('19-repos'); check('repos corrigeable', await js(`!!document.querySelector('#adj') && !!document.querySelector('[data-p=more]')`));
for (let i = 0; i < 12 && !(await js(`!!document.querySelector('[data-feel]')`)); i++) { await js(`document.querySelector('[data-p=fini],footer [data-p=next]').click()`); await sleep(300); }
await sleep(3000); shot('20-fin'); await js(`document.querySelector('[data-feel=good]').click()`); await sleep(500); check('bloc enregistré', await js('!!Store.day(ymd()).done.x9'));
await js(`document.querySelector('[data-t=jour]').click()`); await sleep(3000); shot('21-jour-fait'); await js(`document.querySelector('#nav [data-t=plan]').click()`); await sleep(3000); shot('22-semaine');

// Échauffement, séance contre la montre, journée adaptée.
await js(`for (const d in Store.days) Store.edit(d, D => { D.done = {}; }); Store.set(s => { s.chauf = true; }); Player.open(ymd(), 'x1', 'goblet')`); await sleep(6000); shot('23-echauffement');
check('échauffement avant la séance', await js(`/Échauffement/.test(document.querySelector('#player header').textContent)`));
await quitter(); await js(`Store.set(s => { s.chauf = false; }); Chrono.open('silence', 0)`); await sleep(1000); await js(`document.querySelector('[data-c=next]').click()`); await sleep(5000); shot('24-chrono');
for (let i = 0; i < 16; i++) { await js(`document.querySelector('[data-c=next]').click()`); await sleep(300); }
check('temps enregistré', (await js('S().chrono.length')) === 1, await js('JSON.stringify(S().chrono[0])')); await sleep(1500); shot('25-temps'); await js('Chrono.back()');
await js(`Store.edit(ymd(), D => { D.type = 'tele'; D.ad = { bruit: 1, seul: 1 }; }); App.render()`);
check('journée adaptée', await js(`plan(ymd()).filter(s => s.type === 'work').every(s => !EXO[s.x].bruit && !EXO[s.x].kb && !EXO[s.x].need)`), await js(`plan(ymd()).filter(s => s.type === 'work').map(s => s.t).join(', ')`));
await js(`document.querySelector('[data-t=plan]').click(); document.querySelector('[data-a=page][data-k=biblio]').click(); document.querySelector('[data-a=bib][data-k=fig]').click(); document.querySelector('[data-a=fig][data-k=poirier]').click()`); await sleep(5000); shot('26-figure'); await js(`document.querySelector('#sheet').close(); Store.edit(ymd(), D => { delete D.ad; delete D.type; })`);

// Open Food Facts : un vrai produit, un numéro absent, puis le lecteur de codes-barres.
const produit = await js(`Produit.chercher('3017624010701').then(o => JSON.stringify(o), e => 'erreur ' + (e.code || e.message))`);
check('produit trouvé dans Open Food Facts', /"g":\d/.test(produit) && /"k":\d/.test(produit), produit);
console.log('produit absent', await js(`Produit.chercher('00000000').then(o => JSON.stringify(o), e => 'erreur ' + (e.code || e.message))`));
await js(`window.__sc = null; Native.ProduitP.scanner().then(r => { window.__sc = 'lu ' + r.code; }, e => { window.__sc = (e.code || '') + ' ' + e.message; }); 1`);
await sleep(9000); shot('18-lecteur'); console.log('lecteur de codes-barres', await js('window.__sc'));
if (!devant()) { adb('shell', 'input', 'keyevent', '4'); await sleep(2000); }
if (!devant()) { start(); await sleep(2000); }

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
await js(`Store.set(s => { s.reu = []; }); document.querySelector('[data-t=jour]').click(); Ecrans.ACT.mois({ dataset: {} })`); await sleep(1500); shot('33-preuve');
check('preuve du mois', await js(`/Prévu contre réel/.test(document.querySelector('#sheet').textContent)`), await js('JSON.stringify(S().prevu || null)')); await js(`document.querySelector('#sheet').close()`);

// Cycle cétogène : lancé, noté, rappel du soir programmé, puis retiré.
await js(`Store.set(s => { s.ceto = { max: 40, l: [{ d: ymd(), fin: addD(ymd(), 6), max: 40 }] }; }); document.querySelector('[data-t=nutri]').click(); Ceto.ACT.glu({ dataset: { v: 18 } })`); await sleep(1500); shot('34-ceto');
check('glucides du cycle', await js(`/encore 22 g/.test(document.querySelector('.ceto').textContent)`)); check('rappels de glucides', await js(`Native.build().filter(n => n.extra.ceto).length`) === 6);
await js(`Ceto.ACT.cycle({ dataset: { d: ymd() } })`); await sleep(1200); shot('35-cycle'); await js(`document.querySelector('#sheet').close(); Store.set(s => { s.ceto.l = []; }); Ceto.ACT.gluno()`);

// Capteur de mouvement : Android transmet bien l'accélération à la page.
await js(`Player.open(ymd(), 'x1', 'goblet')`); await sleep(1500); await js(`document.querySelector('[data-p=cap]').click()`); await sleep(1500);
adb('emu', 'sensor', 'set', 'acceleration', '0:9.81:0'); await sleep(1500); await js('Player._skip(99)'); await sleep(1200);
for (let i = 0; i < 3; i++) { adb('emu', 'sensor', 'set', 'acceleration', '0:1:9.7'); await sleep(1300); adb('emu', 'sensor', 'set', 'acceleration', '0:9.81:0'); await sleep(1300); }
check('flexions comptées', (await js('Capteur.n')) === 3, `${await js('Capteur.n')} flexions, ${await js('Capteur.vu')} mesures`); shot('19-capteurs');
await quitter();
await js(`Player.open(ymd(), 'x1', 'pushup')`); await sleep(1000); await js(`document.querySelector('[data-p=cap]').click()`); await sleep(1500); await js('Player._skip(99)'); await sleep(1000);
for (let i = 0; i < 3; i++) { adb('emu', 'sensor', 'set', 'proximity', '0'); await sleep(700); adb('emu', 'sensor', 'set', 'proximity', '8'); await sleep(700); }
check('pompes comptées', (await js('Capteur.n')) === 3, `${await js('Capteur.n')} pompes, ${await js('Capteur.vu')} mesures`);
await quitter(); await sleep(1500);

// Sortie par GPS : positions simulées, écran éteint, puis application arrêtée en pleine sortie.
for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'ACTIVITY_RECOGNITION']) adb('shell', 'pm', 'grant', PKG, 'android.permission.' + p);
adb('shell', 'settings', 'put', 'secure', 'location_mode', '3');
let pas0 = 0; const position = () => adb('emu', 'geo', 'fix', String(4.85 + pas0 * 4 / 77680), '45.75', '200', '10', '7.8');
const courir = async n => { for (let i = 0; i < n; i++) { pas0++; const t = Date.now(); position(); await sleep(Math.max(0, 1000 - (Date.now() - t))); } };
position(); const depart = await js(`Sortie.partir('course', 'libre', null)`); check('sortie démarrée', depart === '', depart);
await courir(25); await js('1'); await sleep(1200); const d1 = await js('Sortie.etat.e.distance'); shot('27-sortie');
check('distance mesurée', d1 > 60 && d1 < 115, `${Math.round(d1)} m pour 100 m, précision ${await js('Sortie.etat.e.precision')}`);
check('notification de sortie', /Course/.test(adb('shell', 'dumpsys', 'notification', '--noredact').split('\n').filter(l => /android.title/.test(l)).join()));
adb('shell', 'input', 'keyevent', '223'); await courir(25); adb('shell', 'input', 'keyevent', '224'); adb('shell', 'wm', 'dismiss-keyguard'); await sleep(2500);
const d2 = await js('Native.TrajetP.etat({ depuis: 0 }).then(e => e.distance)'); check('mesure écran éteint', d2 - d1 > 60, `${Math.round(d2)} m`);
adb('shell', 'am', 'force-stop', PKG); await sleep(3000); start(); await attach(); await until('sortie retrouvée', () => js('Sortie.on'));
const repris = JSON.parse(await js('JSON.stringify({ en: Sortie.etat.e.en, vivante: Sortie.etat.e.vivante, d: Sortie.etat.e.distance })'));
check('sortie retrouvée après un arrêt', repris.en === 'pause' && !repris.vivante && repris.d > d2 - 20, JSON.stringify(repris)); shot('28-sortie-interrompue');
await js(`document.querySelector('[data-r=reprendre]').click()`); await sleep(2500); await courir(15); await sleep(1500);
const d3 = await js('Sortie.etat.e.distance'); check('sortie reprise', d3 - repris.d > 25, `${Math.round(d3)} m`);
await js(`document.querySelector('[data-r=pause]').click()`); await sleep(1500); await js(`document.querySelector('[data-r=fin]').click()`); await sleep(2500); shot('29-sortie-bilan');
await js(`document.querySelector('[data-r=garder]').click()`); await sleep(1500);
check('sortie enregistrée', await js('(Store.day(ymd()).act || []).length === 1 && !Sortie.cours'), await js('Activite.texte(Store.day(ymd()).act[0])'));
check('positions effacées', (await js('Native.TrajetP.etat({ depuis: 0 }).then(e => e.en)')) === 'rien');

// Compteur de pas : dépend de la version des services Google Play.
console.log('pas', await js('Pas.activer().then(e => e || "actif")'), await js('JSON.stringify(Pas.etat)'));

// Santé Connect : la fenêtre d'accès d'Android, puis un échange réel avec les accès donnés.
const hc = JSON.parse(await js('Native.SanteP.etat().then(e => JSON.stringify(e))')); check('Santé Connect présent', hc.possible, JSON.stringify(hc));
await js('void (window.__d = Native.SanteP.demander())'); await sleep(6000); shot('32-sante-acces'); adb('shell', 'input', 'keyevent', '4'); await sleep(2000);
for (let i = 0; i < 2 && await js('document.visibilityState') === 'hidden'; i++) { adb('shell', 'input', 'keyevent', '4'); await sleep(2000); }
for (const p of ['READ_WEIGHT', 'READ_SLEEP', 'READ_RESTING_HEART_RATE', 'READ_EXERCISE', 'READ_DISTANCE', 'WRITE_WEIGHT', 'WRITE_HYDRATION', 'WRITE_EXERCISE', 'WRITE_DISTANCE']) adb('shell', 'pm', 'grant', PKG, 'android.permission.health.' + p);
await sleep(1500); const relie = await js('Sante.activer().catch(e => String(e))'); await sleep(2500);
check('échange avec Santé Connect', relie === true && !(await js('Sante.etat.echec')), `${relie}, ${await js('JSON.stringify(Object.values(Sante.etat.ecrits).map(e => e.type))')}`);
await js('Store.edit(ymd(), D => { D.eau = []; })'); await sleep(3500); check('effacement dans Santé Connect', !(await js('Sante.etat.echec')) && !(await js(`Object.values(Sante.etat.ecrits).some(e => e.type === 'eau' && /eau-/.test(e.h) && !(Object.keys(Store.day(ymd()).done).some(i => i[0] === 'w')))`)));
console.log(adb('logcat', '-d', '-s', 'Capacitor/Sante:*', 'HealthConnectManager:*').split('\n').slice(-6).join('\n'));

// Raccourcis de l'icône et respiration.
console.log(rac.split('\n').filter(l => /acte|rappel/.test(l)).slice(0, 4).join('\n'));
const eau0 = await js('totals(ymd()).eau'); adb('shell', `am start -a android.intent.action.VIEW -n ${PKG}/.MainActivity --es acte eau`); await sleep(2500);
check('raccourci eau', (await js('totals(ymd()).eau')) === eau0 + 500);
await js(`Souffle.open('calme', 3)`); await sleep(7000); shot('30-respiration'); await js('Souffle.back()'); await js(`document.querySelector('[data-t=jour]').click(); document.querySelector('[data-a=bouge]').click()`); await sleep(2500); shot('31a-bouger'); check('bouger en plein écran', await js(`document.querySelector('#sheet').className === 'plein' && !!document.querySelector('#sheet [data-a=ecgo]')`)); await js(`document.querySelector('.act2').scrollIntoView({ block: 'center' })`); await sleep(1500); shot('31-bouger'); await js(`document.querySelector('#sheet').close()`);

// Widget : ajout depuis l'application, puis action cochée sur l'écran d'accueil sans l'ouvrir.
console.log('widget', await js('Native.R.widget({ ajouter: true }).then(r => JSON.stringify(r))')); await sleep(5000); shot('20-widget-ajout');
console.log('ajout', await until('bouton Ajouter', () => toucher(/^(add automatically|add to home screen|ajouter( automatiquement| à l.écran d.accueil)?)$/i), 8).catch(() => false));
await sleep(4000); const poses = await js('Native.R.widget({}).then(r => r.nombre)').catch(() => 0);
check('widget posé', poses === 1, String(poses));
await js(`Native.sync = async () => {}; Native.R.programmer({ liste: [], jour: [{ id: 4343, titre: 'Boire un essai', corps: 'Bouteille 1', actes: ['done', 'later'], extra: { d: addD(ymd(), 1), id: 'w2', ids: ['w2'] }, at: Date.now() + 6e5 }, { id: 4344, titre: 'Action suivante', corps: 'Essai', actes: ['go', 'later'], extra: { d: addD(ymd(), 1), id: 'w3', ids: ['w3'] }, at: dt(addD(ymd(), 1)).setHours(9, 0, 0, 0) }] })`);
adb('shell', 'input', 'keyevent', '3'); await sleep(3000);
for (let i = 0; i < 3 && !/Boire un essai/.test(ecran()); i++) { adb('shell', 'input', 'swipe', '900', '1200', '150', '1200', '250'); await sleep(1500); }
shot('21-widget'); check('widget affiché', /Boire un essai/.test(ecran()));
console.log('coché', toucher(/est fait/i)); await sleep(2500); shot('22-widget-apres');
check('widget passé à la suite', /Action suivante/.test(ecran())); console.log('reporté', toucher(/30 min/i)); await sleep(2500); check('action de demain reportée de 9 h à 9 h 30 sur le widget', /Demain à 09:30/.test(ecran())); check('application restée derrière', !devant());
start(); await sleep(3500); check('action du widget reprise', await js(`!!Store.day(addD(ymd(), 1)).done.w2`)); check('report du widget repris à la même heure', await js(`(Store.day(addD(ymd(), 1)).shift || {}).w3 === 570`), await js(`JSON.stringify(Store.day(addD(ymd(), 1)).shift)`));
adb('shell', 'am', 'force-stop', PKG);
// Arrêt en pleine copie : le fichier est coupé et l'écriture notée comme entamée. L'ouverture le réécrit en entier.
adb('shell', `run-as ${PKG} sed -i 's#<string name="uri">\\(.*\\)</string>#&<string name="entame">\\1</string>#' shared_prefs/sauvegarde.xml`);
adb('shell', `printf '{"v":1,' > /sdcard/Download/workout-essai.json`);
check('copie interrompue simulée', adb('shell', `run-as ${PKG} cat shared_prefs/sauvegarde.xml`).includes('name="entame"') && adb('shell', 'cat /sdcard/Download/workout-essai.json') === '{"v":1,');
start(); await attach();
check('copie interrompue réécrite', await until('réécriture', () => { const o = JSON.parse(adb('shell', 'cat /sdcard/Download/workout-essai.json')); return !!o.state && !!o.days; }, 10).catch(() => false), await js('JSON.stringify(Sauve.etat)'));
await until('rappels programmés', () => js('Native.count > 20 && !Native.busy'), 20).catch(e => check(e.message, false));

// Mise à jour de l'application : les rappels sont reprogrammés sans l'ouvrir.
adb('shell', 'input', 'keyevent', '3'); await sleep(1500); const coupees = alarmes();
adb('install', '-r', 'android/app/build/outputs/apk/debug/app-debug.apk'); await sleep(6000);
check('rappels repris après une mise à jour', alarmes() > 20, `${coupees} avant, ${alarmes()} après`);
process.exit(process.exitCode || 0);
