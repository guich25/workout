// Sorties mesurées par le GPS (Android) et respiration guidée. Les deux s'affichent dans l'écran de séance.

/* ---------- Sorties ---------- */
const SORTIES={
  libre:{n:'Libre',d:'Sans objectif'},
  dist:{n:'Distance',d:'La voix prévient à l’arrivée'},
  temps:{n:'Durée',d:'La voix prévient à la fin'},
  frac:{n:'Fractionné',d:'8 fois 1 min vite et 1 min lente',e:[[300,'Échauffement. Trottine cinq minutes.','Échauffement'],...Array.from({length:8},(_,i)=>[[60,`Vite, une minute. ${i+1} sur 8.`,`Vite, ${i+1} sur 8`],[60,'Lentement, une minute.','Récupération']]).flat(),[300,'Retour au calme. Trottine ou marche cinq minutes.','Retour au calme']]},
  court:{n:'30/30',d:'10 fois 30 s vite et 30 s lentes',e:[[300,'Échauffement. Trottine cinq minutes.','Échauffement'],...Array.from({length:10},(_,i)=>[[30,`Vite. ${i+1} sur 10.`,`Vite, ${i+1} sur 10`],[30,'Lentement.','Récupération']]).flat(),[300,'Retour au calme. Trottine ou marche cinq minutes.','Retour au calme']]},
  test:{n:'Test de 12 min',d:'La plus grande distance possible',e:[[720,'Test de douze minutes. Trouve une allure que tu peux tenir jusqu’au bout.','Test'],[180,'Test terminé. Marche trois minutes.','Récupération']]},
};
const Sortie=(()=>{
  const el=document.getElementById('player');let C=null,timer=0,cours=false;
  const reg=()=>C.e&&C.e.reglages||{},etp=()=>reg().etapes||[];
  // Ouvre l'écran sur la sortie en cours, y compris après un arrêt de l'application.
  async function reprise(){if(!Native.TrajetP||Player.shown)return false;const e=await Native.TrajetP.etat({depuis:0});cours=['cours','pause','fini'].includes(e.en);if(!cours)return false;ouvrir(e);return true}
  async function partir(k,mode,but){
    const d=await Native.TrajetP.demander();if(!d.accord)return'Il me faut la position précise pour mesurer ta sortie. Tu peux l’autoriser dans les réglages Android de l’application.';
    if(!d.gps)return'La localisation du téléphone est coupée. Active-la, puis réessaie.';
    const m=SORTIES[mode],vm={marche:4,course:9,velo:25}[k];
    try{await Native.TrajetP.demarrer({reglages:{k,mode,nom:ACTIVITES[k].n,vmax:vm,voix:Voix.mode==='voix',...(m.e?{etapes:m.e.map(([s,dit,n])=>({s,dit,n}))}:{}),...(but?{but}:{})}})}catch(e){return'Android n’a pas pu démarrer le suivi. Réessaie.'}
    cours=true;ouvrir(await Native.TrajetP.etat({depuis:0}));return''}
  function ouvrir(e){C={e,p:e.points,d:ymd()};Native.awake(true);el.hidden=false;document.body.classList.add('lock');if(e.en==='fini')bilan();else{draw();boucle()}}
  async function lire(){const e=await Native.TrajetP.etat({depuis:C.p.length});if(!C)return;C.p.push(...e.points);C.e=e}
  function boucle(){clearTimeout(timer);timer=setTimeout(async()=>{if(!C||C.fin)return;try{await lire()}catch(e){}if(!C||C.fin)return;const k=C.e.en+C.e.etape+C.e.vivante;if(k!==C.k)draw();else peindre();boucle()},1000)}
  // Allure des 200 derniers mètres.
  function allure(){const p=C.p,z=p[p.length-1];if(!z)return null;let i=p.length-1;while(i>0&&z[3]-p[i][3]<200)i--;const d=z[3]-p[i][3];return d>40&&C.e.actif-z[0]<20?(z[0]-p[i][0])/d*1000:null}
  const rythme=s=>s==null||!isFinite(s)||s>3600?'–':reg().k==='velo'?`${num((3600/s).toFixed(1))} km/h`:`${Math.floor(s/60)}:${pad(Math.round(s)%60)} /km`;
  function draw(){const e=C.e,r=reg(),q=etp()[e.etape],pz=e.en==='pause';C.k=e.en+e.etape+e.vivante;
    el.className='pl-'+(pz?'rest':'work');
    el.innerHTML=`<header><button class="ib" data-r="close" aria-label="Quitter">${App.ico('x')}</button><div><strong>${r.nom||'Sortie'}</strong><span>${SORTIES[r.mode]?SORTIES[r.mode].n:''}</span></div><span class="ib"></span></header><div class="dots">${etp().map((_,i)=>`<i class="${i<e.etape?'on':i===e.etape?'cur':''}"></i>`).join('')}</div>
      <div class="stage trace">${trace(C.p)}</div>
      <div class="read">${q?`<div class="cue">${App.esc(q.n)}</div>`:''}<div class="big" id="rk"></div><div class="trois"><div><b id="rt"></b><span>${q?'Reste':'Temps'}</span></div><div><b id="ra"></b><span>${r.k==='velo'?'Vitesse':'Allure'}</span></div><div><b id="rc"></b><span>kcal estimées</span></div></div><p class="tip" id="rg"></p></div>
      <footer>${pz?'<button class="ib" data-r="fin" aria-label="Terminer la sortie">'+App.ico('check')+'</button><button class="go" data-r="reprendre">Reprendre</button>':'<button class="go" data-r="pause">Pause</button>'}</footer>`;peindre()}
  function peindre(){const g=i=>document.getElementById(i),e=C.e;if(!g('rk'))return;const q=etp()[e.etape];
    g('rk').innerHTML=`${num((e.distance/1000).toFixed(2))}<small>km</small>`;g('rt').textContent=mmss(q?e.reste:e.actif);g('ra').textContent=rythme(allure());g('rc').textContent=Activite.kcal(reg().k,0,e.actif/60,e.distance/1000)??'–';
    const but=reg().but,m=e.en==='pause'?(e.vivante?'En pause. Touche la coche pour terminer.':'La sortie a été interrompue par le téléphone. Reprends, ou touche la coche pour terminer.'):e.signal<0||e.signal>15?'Recherche du GPS. Reste dehors, à l’écart des bâtiments.':e.precision>30?`Signal faible, précision de ${Math.round(e.precision)} m : la distance attend un meilleur signal.`:but?(but.m?`Objectif : ${num(but.m/1000)} km`:`Objectif : ${Math.round(but.s/60)} min`):'Tu peux verrouiller le téléphone, la mesure continue.';
    if(g('rg').textContent!==m)g('rg').textContent=m;
    const s=el.querySelector('.trace');if(s&&C.p.length!==C.n){C.n=C.p.length;s.innerHTML=trace(C.p)}}
  // Tracé en mètres autour du départ : aucune coordonnée n'est gardée.
  const metres=p=>{if(!p.length)return[];const[,a,b]=p[0],k=111320*Math.cos(a*Math.PI/180);return p.map(q=>[Math.round((q[2]-b)*k),Math.round((q[1]-a)*111320)])};
  const reduire=(l,n=150)=>l.length<=n?l:Array.from({length:n},(_,i)=>l[Math.round(i*(l.length-1)/(n-1))]);
  function dessin(m){if(m.length<2)return'<p class="tip">Le tracé apparaîtra ici.</p>';const X=m.map(p=>p[0]),Y=m.map(p=>-p[1]),x0=Math.min(...X),y0=Math.min(...Y),w=Math.max(60,Math.max(...X)-x0),h=Math.max(60,Math.max(...Y)-y0),s=Math.max(w,h),P=m.map((p,i)=>`${X[i]-x0+(s-w)/2},${Y[i]-y0+(s-h)/2}`),z=P[P.length-1].split(','),a=P[0].split(',');
    return`<svg viewBox="${-s*.06} ${-s*.06} ${s*1.12} ${s*1.12}" role="img" aria-label="Tracé de la sortie, sans fond de carte"><polyline points="${P.join(' ')}"/><circle class="dep" cx="${a[0]}" cy="${a[1]}" r="${s*.022}"/><circle class="arr" cx="${z[0]}" cy="${z[1]}" r="${s*.032}"/></svg>`}
  const trace=p=>dessin(reduire(metres(p)));
  async function finir(){clearTimeout(timer);const e=await Native.TrajetP.terminer();await lire().catch(()=>{});if(!C)return;C.e={...C.e,...e};bilan()}
  function bilan(){clearTimeout(timer);C.fin=true;const e=C.e,r=reg(),km=e.distance/1000,t12=r.mode==='test'&&e.bornes.length?Math.round(e.bornes[0]):null;Native.awake(false);
    C.o={k:r.k,sec:Math.round(e.actif),km:Math.round(km*1000)/1000,kcal:Activite.kcal(r.k,0,e.actif/60,km)||0,at:Date.now(),gps:1,mode:r.mode,sp:e.km.map((v,i)=>Math.round(v-(i?e.km[i-1]:0))),tr:reduire(metres(C.p),100)};C.t12=t12;
    const vite=C.o.sp.length?Math.min(...C.o.sp):0;
    el.className='pl-end';el.innerHTML=`<header><button class="ib" data-r="jeter" aria-label="Quitter sans enregistrer">${App.ico('x')}</button><div><strong>${r.nom||'Sortie'}</strong><span>${SORTIES[r.mode]?SORTIES[r.mode].n:''}</span></div><span class="ib"></span></header><div class="stage trace">${dessin(C.o.tr)}</div>
      <div class="read"><div class="big">${num(km.toFixed(2))}<small>km</small></div><div class="trois"><div><b>${mmss(e.actif)}</b><span>Temps</span></div><div><b>${km>.05?rythme(e.actif/km):'–'}</b><span>${r.k==='velo'?'Vitesse':'Allure'}</span></div><div><b>${C.o.kcal||'–'}</b><span>kcal estimées</span></div></div>
      ${t12?`<p class="tip">Distance du test : ${t12.toLocaleString('fr-FR')} m en 12 minutes. Elle sera ajoutée à tes tests.</p>`:''}${C.o.sp.length?`<ol class="kms">${C.o.sp.slice(0,42).map((v,i)=>`<li><span>${i+1}</span><i style="width:${Math.max(18,vite/v*100)}%"></i><b>${mmss(v)}</b></li>`).join('')}</ol>`:''}</div>
      <footer><button class="go" data-r="garder">Enregistrer</button></footer>`}
  async function garder(){const o=C.o,t=C.t12,d=C.d;if(o.sec<30||o.km<.05){App.toast('Sortie trop courte : rien n’a été enregistré.');return jeter()}
    Activite.noter(d,o);if(t)Store.set(s=>{const D=(s.tests=s.tests||[]).find(x=>x.d===d);if(D)D.course=t;else s.tests.push({d,course:t})});await Native.TrajetP.oublier().catch(()=>{});cours=false;fermer();App.toast('Sortie enregistrée.')}
  async function jeter(){await Native.TrajetP.oublier().catch(()=>{});cours=false;fermer()}
  function fermer(){clearTimeout(timer);Native.awake(false);C=null;el.hidden=true;document.body.classList.remove('lock');App.render()}
  // Quitter l'écran ne coupe pas la mesure ; après le bilan, une seconde touche abandonne la sortie.
  function back(){if(!C)return;if(!C.fin){fermer();App.toast('La mesure continue. Retrouve-la depuis Aujourd’hui.');return}if(C.ask)return jeter();C.ask=1;App.toast('Touche encore pour quitter sans enregistrer.');setTimeout(()=>{if(C)C.ask=0},4000)}
  el.addEventListener('click',async ev=>{const b=ev.target.closest('[data-r]');if(!b||!C)return;const a=b.dataset.r;
    if(a==='close'||a==='jeter')back();
    if(a==='pause'||a==='reprendre'){try{await Native.TrajetP[a]();await lire()}catch(e){App.toast('Android a refusé de reprendre le suivi. Vérifie l’autorisation de position.')}if(C&&!C.fin)draw()}
    if(a==='fin')finir();if(a==='garder')garder()});
  return{partir,reprise,ouvrir,jeter,back,dessin,get on(){return!!C},get cours(){return cours},get etat(){return C}};
})();

/* ---------- Respiration ---------- */
// Étapes [consigne, secondes, taille du cercle à la fin]. Les durées sont un choix, l'effet mesuré porte sur la respiration guidée en général.
const SOUFFLES={
  calme:{n:'Respiration lente',d:'5 s à l’inspiration, 5 s à l’expiration, six cycles par minute',c:[['Inspire',5,1],['Expire',5,0]]},
  long:{n:'Expiration longue',d:'4 s à l’inspiration, 6 s à l’expiration',c:[['Inspire',4,1],['Expire',6,0]]},
  carre:{n:'Respiration carrée',d:'Quatre temps de 4 s, avec deux pauses',c:[['Inspire',4,1],['Garde l’air',4,1],['Expire',4,0],['Reste vide',4,0]]},
};
const Souffle=(()=>{
  const el=document.getElementById('player');let C=null,raf=0;
  function open(k,min){C={k,q:SOUFFLES[k],dur:min*60,s:-3,run:true,last:performance.now(),i:-1};C.cy=C.q.c.reduce((a,e)=>a+e[1],0);C.dur=Math.max(C.cy,Math.round(C.dur/C.cy)*C.cy);Native.awake(true);el.hidden=false;document.body.classList.add('lock');Voix.preparer();draw();boucle()}
  function boucle(){cancelAnimationFrame(raf);const f=()=>{if(!C||C.fin)return;const n=performance.now(),d=Math.min(1.5,(n-C.last)/1000);C.last=n;if(C.run)C.s+=d;if(C.s>=C.dur)return fini();peindre();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
  function draw(){el.className='pl-prep';el.innerHTML=`<header><button class="ib" data-z="close" aria-label="Quitter">${App.ico('x')}</button><div><strong>${C.q.n}</strong><span id="zt"></span></div><span class="ib"></span></header><div class="dots"></div>
      <div class="stage"><div class="bulle"><i id="zb"></i><div><b id="zl"></b><span id="zn"></span></div></div></div><div class="read"><p class="tip">Assis, épaules relâchées. Respire par le nez si tu peux. Si la tête te tourne, reprends ta respiration normale.</p></div>
      <footer><button class="go" data-z="pause">${C.run?'Pause':'Reprendre'}</button></footer>`;C.i=-1;peindre()}
  function peindre(){const g=i=>document.getElementById(i);if(!g('zb'))return;g('zt').textContent=`${mmss(Math.max(0,C.dur-Math.max(0,C.s)))} restantes`;
    if(C.s<0){g('zl').textContent='Installe-toi';g('zn').textContent=Math.ceil(-C.s);g('zb').style.transform='scale(.45)';return}
    let t=C.s%C.cy,i=0;while(t>=C.q.c[i][1])t-=C.q.c[i++][1];const[l,n,z]=C.q.c[i],av=C.q.c[(i+C.q.c.length-1)%C.q.c.length][2],u=t/n,v=av+(z-av)*(.5-.5*Math.cos(Math.PI*u)),tour=Math.floor(C.s/C.cy)*9+i;
    if(tour!==C.i){C.i=tour;g('zl').textContent=l;if(C.run){if(Voix.mode==='voix'&&Voix.prete)Voix.dire(l);else Player.bip(z?520:390,160);try{navigator.vibrate&&navigator.vibrate(z===av?20:40)}catch(e){}}}
    g('zn').textContent=Math.max(1,Math.ceil(n-t));g('zb').style.transform=`scale(${matchMedia('(prefers-reduced-motion:reduce)').matches?(z?1:.45):.45+.55*v})`}
  function noter(){const sec=Math.round(Math.min(C.s,C.dur));if(sec>=30)Store.edit(ymd(),D=>{(D.souffle=D.souffle||[]).push({k:C.k,sec,at:Date.now()})});return sec>=30}
  function fini(){C.fin=true;C.s=C.dur;noter();Voix.dire(ton('fin'));fermer();App.toast('Respiration enregistrée.')}
  function fermer(){cancelAnimationFrame(raf);Native.awake(false);C=null;el.hidden=true;document.body.classList.remove('lock');App.render()}
  function back(){if(!C)return;Voix.taire();const ok=C.s>0&&noter();fermer();if(ok)App.toast('Respiration enregistrée.')}
  el.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b||!C)return;if(b.dataset.z==='close')back();else{C.run=!C.run;C.last=performance.now();if(!C.run)Voix.taire();b.textContent=C.run?'Pause':'Reprendre'}});
  return{open,back,_plus(n){if(C)C.s+=n},get on(){return!!C}};
})();
