// Séance guidée : préparation, travail au rythme, repos, bilan.
const Player=(()=>{
  const el=document.getElementById('player');let P=null,raf=0,ac=null;
  // vitesse conservée quand deux phases vont dans le même sens, arrêt franc quand le mouvement s'inverse
  const allure=p=>(p[3]-p[2])/p[1];
  const glisse=(ph,i,u)=>{const p=ph[i],d=allure(p);if(!d)return 0;const lien=q=>{const v=allure(q);return v*d>0?2*v/(v+d):0},a=lien(ph[(i+ph.length-1)%ph.length]),b=lien(ph[(i+1)%ph.length]),v=u*u,w=v*u;return 3*v-2*w+a*(w-2*v+u)+b*(w-v)};
  function beep(f=660,ms=70,v=.16){if(!S().son)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+ms/1000);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+ms/1000)}catch(e){}}
  const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
  const phaseAt=(ph,one,s)=>{const rep=Math.floor(s/one+1e-6);let q=Math.max(0,s-rep*one);for(let i=0;i<ph.length;i++){if(q<ph[i][1]||i===ph.length-1){const f=Math.min(1,q/ph[i][1]);return{rep,i,f,t:ph[i][2]+(ph[i][3]-ph[i][2])*glisse(ph,i,f)}}q-=ph[i][1]}};
  // Où en est le mouvement à l'instant s : position, répétition, phase, souffle (inspire au retour, expire à l'effort).
  const DOUX=/^(Descends|Reviens|Retombe|Repose|Ramène$|Accompagne|Ferme)/,RETARD=.07;
  function sample(r,s,o={}){
    const e=r.e,p=o.pose||r.pose,v=r.cadence?r.cadence(o.set||0):1,onde=(w,x)=>.5+.5*Math.sin(x*w);
    if(o.fixe)return{t:0,tl:0,rep:0,ph:'',s,br:onde(1.7,s),fx:1};
    const C=typeof P3!=='undefined'&&P3[p];if(C&&C.rope){const w=e.bpm*v/60,x=s*w%C.rope,f=x%1,at=s=>Saut.t(C,s*w%C.rope);return{t:at(s),tl:at(Math.max(0,s-.05)),spin:x+.5,rep:Math.floor(s*w),ph:'',s,br:onde(2.6,s),fx:f<.2||f>.8?1:.5}}
    if(!o.flow&&(r.ph||e.ph)&&!(e.kind==='hold')){
      const ph=o.boucle&&e.kind!=='interval'?[...r.ph,['',.6,r.ph[0][2],r.ph[0][2]]]:r.ph||e.ph,k=e.kind==='interval'?v:1,one=ph.reduce((a,b)=>a+b[1],0),q=phaseAt(ph,one,s*k),l=phaseAt(ph,one,Math.max(0,s*k-RETARD*k)),forte=b=>b[0]&&b[2]!==b[3]&&!DOUX.test(b[0]);
      let br=forte(ph.find(b=>b[2]!==b[3]))?1:0;for(let i=0;i<=q.i;i++){const b=ph[i];if(!b[0]||b[2]===b[3])continue;const but=forte(b)?0:1;br=i<q.i?but:br+(but-br)*(q.f*q.f*(3-2*q.f))}
      return{t:q.t,tl:l.t,rep:q.rep,i:q.i,f:q.f,ph:ph[q.i][0],s,br:one/k<2?onde(2.6,s):br,fx:1}}
    const at=x=>p==='hipflex'?1-Math.exp(-Math.max(0,x)/1.6):.5-.5*Math.cos(x/(o.flow>1?o.flow:o.flow||e.kind==='flow'?5:p==='march'?2:3.5)*2*Math.PI);
    return{t:at(s),tl:at(s-RETARD),rep:0,ph:'',s,br:onde(1.7,s),fx:.88+.12*Math.sin(s*2.2)}}
  function steps(r,ch=[],pause=0){
    const o=[...(pause?[{k:'rest',entre:1,dur:pause,l:'Pause',pose:r.pose}]:[]),...ch.map(f=>({k:'hold',flow:f[4]||5,ch:1,dur:f[2],l:f[0],tip:f[3],pose:f[1]})),{k:'prep',dur:r.e.mains?12:8,l:'Prépare-toi',pose:r.pose}],e=r.e;
    if(e.kind==='flow'){e.flow.forEach((f,i)=>{if(i)o.push({k:'rest',dur:5,l:'Change de position',short:1,pose:f[1]});o.push({k:'hold',flow:f[4]||5,dur:f[2],l:f[0],tip:f[3],pose:f[1],set:i})});return o}
    for(let i=0;i<r.sets;i++){
      if(i)o.push({k:'rest',dur:r.on?r.off:r.rest,l:'Repos',pose:r.pose,adj:!r.on&&e.kind!=='hold',short:r.on?1:0});
      if(r.on)o.push({k:'hold',jump:1,dur:r.on,l:r.vite&&i%2?'Tour rapide':e.go||'Saute',pose:r.pose,set:i});
      else for(let s=0;s<r.side;s++){if(s)o.push({k:'rest',dur:10,l:'Change de côté',pose:r.pose,short:1});o.push(e.kind==='hold'?{k:'hold',dur:r.reps,l:e.pose==='march'?'Marche sur place':'Tiens la position',pose:r.pose,set:i,sd:r.side>1?(s?'côté droit':'côté gauche'):''}:{k:'work',dur:r.reps*r.one,pose:r.pose,set:i,sd:r.side>1?(s?'côté droit':'côté gauche'):''})}
    }
    return o}
  // Séance en cours, gardée sur cet appareil pour survivre à une fermeture par Android.
  const garde=reglage('workout.seance',{s:null}),meme=(a,b)=>a&&b&&a.d===b.d&&a.id===b.id;
  const photo=()=>({d:P.d,id:P.id,x:P.x,i:P.i,el:P.el,dur:(cur()||{}).dur,log:P.log,vu:P.vu,spent:P.spent,o:P.o,at:Date.now(),r:{...P.r,e:undefined,cadence:undefined}});
  // Rien n'est gardé avant le premier effort, sauf s'il reste des blocs à enchaîner. Une autre séance qui attendait est alors enregistrée.
  function garder(){if(!P.o.enchaine&&!meme(garde.etat.s,P)&&!compter(P).some(v=>v>0))return;
    if(!meme(garde.etat.s,P)){const a=lue();if(a&&faites(a).length){enregistrer(a,a.at);App.toast(`${EXO[a.x].n} : les séries faites sont enregistrées.`)}}
    garde.garder({s:photo()})}
  // Séance gardée, ou null si elle est d'un autre jour, déjà cochée ou illisible.
  function lue(s=garde.etat.s){try{const coche=q=>(Store.day(q.d).done||{})[q.id];if(!s||!EXO[s.x]||ymd(new Date(s.at))!==ymd()||coche(s))return null;
    const r={...s.r,e:EXO[s.x],cadence:cadence(s.r.cad,s.r.vite)},o={...s.o,suite:(s.o.suite||[]).filter(q=>EXO[q.x]&&!coche(q))},st=steps(r,o.chauffe,o.pause),z=st[s.i];
    return st.every(q=>q.dur>0)&&s.log.length===st[st.length-1].set+1&&[...s.log,s.i,s.el,s.spent].every(v=>Number.isFinite(v)&&v>=0)&&(z||s.i===st.length)?{...clone(s),r,o,st}:null}catch(e){return null}}
  // o : series, nombre de séries imposé ; suite, blocs à enchaîner ensuite ; pause, secondes de repos avant ce bloc ; at, séance à reprendre
  function open(d,id,x,at,o={}){
    if(!at&&meme(garde.etat.s,{d,id}))at=lue();
    if(at)P={...at,last:performance.now(),run:false,tick:-1,t0:Date.now()};
    else{const r0=rx(x,d),r=o.series&&r0.e.kind!=='flow'?Eclair.coupe(r0,1e6,o.series)||r0:r0,chauffe=o.chauffe??(S().chauf!==false&&r0.e.kind!=='flow'&&Eclair.froid()?CHAUFFE[CHAUFFE_G[r.e.g]]||[]:[]);
      P={o:{...o,chauffe},d,id,x,r,vu:[],st:steps(r,chauffe,o.pause),i:0,el:0,last:performance.now(),run:true,log:Array(r.sets).fill(0),tick:-1,t0:Date.now(),spent:0}}
    // Le repos a continué sans l'application, mais il en reste dix secondes pour se remettre en place. Une série reprend en pause.
    const s=cur();if(at&&s){s.dur=at.dur||s.dur;P.run=s.set==null;if(s.k==='rest')P.el=Math.max(P.el,Math.min(s.dur-10,P.el+(Date.now()-at.at)/1000));P.el=Math.min(s.dur-.01,P.el)}
    Native.awake(true);el.hidden=false;Voix.preparer().then(()=>{if(P&&P.i===0&&P.el<2)annonce()});document.body.classList.add('lock');if(s){draw();loop()}else{P.end=true;bilan()}el.querySelector('[data-p=pause]')?.focus()}
  function reprendre(s,arret){const a=lue(s);if(!a)return App.render();open(a.d,a.id,a.x,a);if(arret&&!P.end){P.choix=1;draw()}}
  function close(){if(meme(garde.etat.s,P))oublier();Native.awake(false);Capteur.fermer();Voix.taire();Musique.stop();cancelAnimationFrame(raf);P=null;el.hidden=true;document.body.classList.remove('lock');App.render()}
  const oublier=()=>garde.garder({s:null});
  const cur=()=>P.st[P.i];
  // Charge changée avant la première série : les répétitions et la suite des étapes suivent.
  function peser(n){const L=Charge.liste(),kg=n>0?L.find(v=>v>P.r.kg):L.filter(v=>v<P.r.kg).pop();if(!kg)return;const r=rx(P.x,P.d,kg);P.r=P.o.series?Eclair.coupe(r,1e6,P.o.series)||r:r;
    P.st=[...P.st.slice(0,P.i+1),...steps(P.r).slice(1)];cur().dur=P.el+15;draw();(el.querySelector(`[data-p=${n>0?'kgplus':'kgmoins'}]:not([disabled])`)||el.querySelector('[data-p^=kg]:not([disabled])'))?.focus();annonce()}
  function credit(full){const s=cur();if(s.set==null)return;
    if(P.cap){const n=Capteur.fin();if(n!=null)P.vu[s.set]={n,c:Capteur.cadence()}}
    P.log=compter(P,full)}
  // Séries de la séance q, celle en cours comprise.
  function compter(q,full){const s=q.st[q.i],l=[...q.log];if(!s||s.set==null)return l;
    const n=s.k==='work'?full?q.r.reps:Math.min(q.r.reps,Math.floor(q.el/q.r.one+.15)):full?s.dur:Math.round(q.el);l[s.set]=s.sd&&s.sd.includes('droit')?Math.min(l[s.set],n):n;return l}
  // Une série faite d'un seul côté ne compte pas : l'historique parle de répétitions « par côté ».
  function faites(q){const l=compter(q),z=q.st.slice(0,q.i+1).reverse().find(s=>s.set!=null);if(z&&z.sd&&z.sd.includes('gauche'))l[z.set]=0;return l.filter(v=>v>0)}
  const enregistrer=(q,at)=>saveWork(q.d,q.id,q.x,faites(q),null,q.spent,at,q.r);
  function go(n,full){credit(full);P.i=n;P.el=0;P.tick=-1;if(P.i>=P.st.length)return finish();const k=cur().k;beep(k==='rest'?440:880,180);buzz(k==='rest'?200:[80,60,80]);if(P.cap&&cur().set!=null)Capteur.debut();draw();annonce()}
  // Comptage par les capteurs : il propose un chiffre, sans jamais remplacer celui de la séance.
  async function capte(on){const q=P,ok=on&&await Capteur.ouvrir(P.x);if(P!==q||P.end){Capteur.fermer();return false}P.cap=ok;if(ok&&cur().k==='prep')cur().dur=P.el+15;if(!on)Capteur.fermer();P.poche=P.cap&&Capteur.sorte!=='sol';if(P.cap&&cur().set!=null)Capteur.debut();draw();return P.cap}
  const lu=i=>P.vu&&P.vu[i]?Capteur.texte(P.x,P.vu[i].n,P.vu[i].c):'';
  const mains=r=>r.e.mains?r.e.mains[r.pose]+'. ':'';
  // Coach vocal : ce qui change à chaque étape
  function annonce(){const s=cur(),r=P.r,e=r.e,rest=P.st.slice(P.i+1).find(q=>q.set!=null),n=q=>`${r.on?'Tour':'Série'} ${q.set+1} sur ${r.sets}`,cote=q=>q.sd?`, ${q.sd}`:'';
    if(s.k==='prep')Voix.dire(`${e.n}${r.kg?`, ${num(r.kg)} kilos`:''}. ${mains(r)}${r.on?`${r.sets} tours de ${r.on} secondes`:e.kind==='flow'?`${r.sets} mouvements`:`${r.sets} série${r.sets>1?'s':''} de ${r.reps} ${e.kind==='hold'?'secondes':'répétitions'}${r.side>1?' par côté':''}`}. ${r.ry?`Rythme ${r.ry.n.toLowerCase()}. `:''}${e.cue[0]}.`);
    else if(s.entre)Voix.dire(`Pause, ${Math.round(s.dur)} secondes. Ensuite : ${e.n}.`);
    else if(s.k==='rest')Voix.dire((q=>q&&lu(q.set)&&!s.short?`J’ai compté ${lu(q.set)}. `:'')(P.st[P.i-1])+(s.short&&!r.on?`${s.l}.`:r.on?'Repos.':`Repos, ${Math.round(s.dur)} secondes.`));
    else if(s.k==='hold')Voix.dire(s.flow?`${s.l}. ${s.tip||''}`:r.on?`${s.l} !`:`${n(s)}${cote(s)}. ${s.l}.`)}
  const parole=(k,t,suite)=>{if(P.dit!==k){P.dit=k;if(P.run)Voix.dire(t,suite)}};
  // Le compte se dit au début de chaque répétition ; les phases longues sont nommées sur les deux premières.
  function compte(q){const r=P.r,p=r.ph[q.i],n=q.rep+1;if(q.i===0)Voix.dire(n===r.reps&&n>2?ton('der'):n<3&&r.one>=3?`${n}, ${p[0].toLowerCase()}`:String(n));else if(n<3&&p[1]>=1)Voix.dire(p[0].toLowerCase())}
  function loop(){cancelAnimationFrame(raf);const f=()=>{if(!P||P.end)return;const n=performance.now(),dt=Math.min(1.5,(n-P.last)/1000);P.last=n;
      if(P.run){P.el+=cur().k==='rest'?Math.max(dt,0):dt;if(!cur().entre)P.spent+=dt;FIG.pace(dt);if(P.el>=cur().dur){go(P.i+1,true);if(!P||P.end)return}}
      if(P.run)Musique.suit(P.i+'/'+P.t0,P.el,cur(),P.r);paint();raf=requestAnimationFrame(f)};P.last=performance.now();raf=requestAnimationFrame(f)}
  function draw(){garder();if(P.choix)return choix();
    const s=cur(),r=P.r,L=Charge.liste(),nx=P.st.slice(P.i+1).find(q=>q.set!=null),work=s.k==='work'||s.k==='hold',prevSet=P.st.slice(0,P.i).reverse().find(q=>q.set!=null),repos=s.k==='rest'&&!s.short,gauche=s.sd&&s.sd.includes('gauche'),nom=variante(r.e,r.lvl).n,
      serie=`${r.e.kind==='flow'?'Mouvement':r.on?'Tour':'Série'} ${Math.min(r.sets,(work?s.set:nx?nx.set:r.sets-1)+1)} sur ${r.sets}`,
      capteur=P.cap?`<p class="capt" id="capt">${prevSet&&!work&&lu(prevSet.set)?`Capteur : ${lu(prevSet.set)}`:''}${s.adj&&prevSet&&P.vu[prevSet.set]&&P.vu[prevSet.set].n!==P.log[prevSet.set]?' <button data-p="capok">Utiliser</button>':''}</p>`:'',
      tip=s.k==='work'?'':s.k==='prep'&&P.cap?Capteur.POSE[Capteur.sorte]:s.k==='prep'?mains(r)+(r.kg&&Charge.liste().length<2?`Charge : ${num(r.kg)} kg. `:'')+(r.name===r.e.n?'':r.name+'. ')+(r.ry?`Rythme : ${r.ry.n.toLowerCase()}. `:'')+r.e.cue[0]+'.':s.tip||(s.short?'':s.jump&&r.e.bpm?`Cadence ${Math.round(r.e.bpm*r.cadence(s.set)/2)*2} sauts par minute, suis le bip.`:r.e.cue[(s.set||0)%r.e.cue.length]+'.'),
      // « fini » compte la série entière, « next » seulement ce qui a été tenu
      suite=s.k==='work'?['fini',gauche?'Côté terminé':'Série terminée']:s.ch?['next','Geste suivant']:s.k==='hold'?['next',s.flow?'Mouvement terminé':r.on?'Tour terminé':gauche?'Côté terminé':'Série terminée']:['next',s.entre?'Passer la pause':s.k==='prep'?'Commencer':'Reprendre'];
    el.className=`sn pl-${s.k==='hold'?'work':s.k}${repos?' lg':''}${P.run?'':' pz'}`;
    el.innerHTML=`<header><button class="ib" data-p="close" aria-label="Quitter la séance">${ico('x')}</button><div><strong>${s.entre?'Pause':repos?'Repos':nom}</strong><span>${s.ch?`Échauffement ${P.i+1}/${P.st.filter(q=>q.ch).length}`:s.entre?'Avant le bloc suivant':repos?nom:serie+(s.sd?', '+s.sd:'')}</span></div><details class="opt"><summary class="ib" aria-label="Son, musique, retour en arrière">${ico('plusieurs')}</summary><div><button data-p="son">${ico({voix:'voix',bips:'son',muet:'mute'}[Voix.mode])}Son : ${{voix:'voix et bips',bips:'bips seuls',muet:'coupé'}[Voix.mode]}</button><button data-p="mus" aria-pressed="${!!S().mus}">${ico('mus')}Musique : ${S().mus?'activée':'coupée'}</button><button data-p="back">${ico('prev')}Revenir à l’étape d’avant</button></div></details><button class="ib" data-p="pause" aria-label="${P.run?'Pause':'Relancer le chrono'}">${ico(P.run?'pause':'play')}</button></header>
      ${repos?`<div class="vide"><i id="niv"></i><div id="big" class="big"></div></div><div class="read">${s.adj&&prevSet?`<div class="adj"><span>Série ${prevSet.set+1}, répétitions faites</span><button data-p="minus" aria-label="Une répétition de moins">${ico('minus')}</button><output id="adj">${P.log[prevSet.set]}</output><button data-p="plus" aria-label="Une répétition de plus">${ico('plus')}</button></div>`:''}${capteur}<div class="ens"><div><span>Ensuite</span><h2>${s.entre?nom:serie}</h2><p>${s.entre?rxText(r):`${r.e.kind==='hold'?r.reps+' s':r.reps+' répétitions'}${r.side>1?' par côté':''}`}. ${r.e.cue[(nx?nx.set:0)%r.e.cue.length]}.</p></div>${FIG.tag(s.pose,0,'pf')}</div></div>`
      :`<i id="niv"></i><div class="stage">${FIG.tag(s.pose,0,'pf')}</div><div class="read"><div id="cue" class="cue">${s.l||''}</div><div class="cpt"><div id="big" class="big"></div>${s.k==='work'?`<span>sur ${r.reps}</span>`:'<span>s</span>'}</div>${s.k==='prep'&&r.kg&&L.length>1?`<div class="adj"><span>Charge, séries de ${r.reps}${r.ph?'':' s'}</span><button data-p="kgmoins" aria-label="Charge plus légère" ${r.kg<=L[0]?'disabled':''}>${ico('minus')}</button><output>${num(r.kg)} kg</output><button data-p="kgplus" aria-label="Charge plus lourde" ${r.kg>=L[L.length-1]?'disabled':''}>${ico('plus')}</button></div>`:''}${tip?`<p class="tip">${tip}</p>`:''}${s.ch?'<button class="capb" data-p="sansch">Passer l’échauffement</button>':''}${s.k==='prep'&&Capteur.peut(P.x)?`<button class="capb" data-p="cap" aria-pressed="${!!P.cap}">${ico('capt')}${P.cap?'Capteurs activés':'Compter avec le téléphone'}</button>`:''}${capteur}</div>`}
      <footer>${repos?'<button class="gh" data-p="more" aria-label="Ajouter 15 secondes de repos">+ 15 s</button>':''}<button class="go" data-p="${suite[0]}">${suite[1]}</button></footer>${P.poche?'<button class="poche" data-p="poche"><b>Écran verrouillé pour la poche</b><span>Appuie une seconde pour le libérer</span></button>':''}`;
    paint()}
  function paint(){
    const s=cur(),r=P.r,left=Math.max(0,s.dur-P.el),big=document.getElementById('big'),niv=document.getElementById('niv'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;if(!big)return;
    let q,txt;
    if(s.k==='work'){q=sample(r,Math.min(P.el,s.dur-.001));txt=String(q.rep+1);const key=q.rep*9+q.i;
      if(key!==P.tick){P.tick=key;P.sec=0;if(P.run){beep(q.i===0?760:r.ph[q.i][2]===r.ph[q.i][3]?520:620,55);compte(q)}document.getElementById('cue').textContent=q.ph}
      else{const n=Math.floor(q.f*r.ph[q.i][1]+.02);if(n>P.sec){P.sec=n;if(P.run&&q.f<.93)beep(400,28,.07)}}}
    else{const c=Math.ceil(left);txt=c>=60||big.parentNode.className==='vide'?`${Math.floor(c/60)}:${pad(c%60)}`:String(c);
      if(s.dur>=20&&left<=10.5&&left>9)parole(P.i+'f',s.k==='rest'?`Dix secondes. ${s.entre?`${r.e.n}. `:''}${r.on?'Tour':'Série'} ${(P.st.slice(P.i+1).find(z=>z.set!=null)||{set:0}).set+1} sur ${r.sets}.`:ton('dix'));
      else if((s.k==='hold'&&!s.flow&&s.dur>=20||s.k==='rest'&&s.dur>=40)&&P.el>s.dur*.4&&P.el<s.dur*.4+1.5)parole(P.i+'m',r.e.cue[(s.set??P.i)%r.e.cue.length]+'.');
      if(s.jump){q=sample(r,P.el,{set:s.set});const key=q.rep*9+(q.i||0);if(key!==P.tick){P.tick=key;if(P.run)beep(c<=3?880:q.i?520:r.e.ph?660:560,40,.1);if(q.ph)document.getElementById('cue').textContent=q.ph}}
      else{q=sample(r,P.el,{pose:s.pose,fixe:s.k!=='hold',flow:s.flow});if(c!==P.tick){P.tick=c;if(P.run&&c<=3&&c>0)beep(520,70)}}}
    if(big.textContent!==txt){const n=big.dataset.l;big.textContent=txt;if(n!=txt.length){big.dataset.l=txt.length;big.style.transform='';const k=big.clientWidth/big.scrollWidth;if(k<1)big.style.transform=`scale(${k})`}} // texte agrandi par Android : le chiffre reste entier
    // Le niveau suit le geste pendant une série, et se vide avec le temps le reste du temps.
    niv.style.transform=`translateY(${s.k==='work'?calme?15:q.t*30:100*(1-left/s.dur)*(niv.parentNode===el?.6:1)}%)`;
    if(P.cap&&s.set!=null){const c=document.getElementById('capt'),t=Capteur.vu?`Capteur : ${Capteur.texte(P.x,Capteur.n,Capteur.cadence())}`:'Capteur : aucun signal reçu';if(c&&c.textContent!==t)c.textContent=t}
    if(calme){q.t=q.tl=Math.round(q.t);q.br=.3}
    const c=el.querySelector('.pf');if(c&&(P.run||!c.dataset.ok||Rendu.ok&&!c._rendu||FIG.view[s.pose])){const m=typeof P3==='undefined'?0:P3[s.pose]||0,sd=s.sd||(s.flow?/côté/.test(s.l)?s.l:'':s.k!=='work'&&s.k!=='hold'&&(P.st.slice(P.i+1).find(z=>z.sd&&z.pose===s.pose)||{}).sd||''),dur=s.k==='work'||s.k==='hold',o=FIG.live(s.pose,q,{e:dur&&!s.flow?P.el/s.dur:0,fx:dur?1:.35});FIG.draw(c,s.pose,q.t,{...o,pad:.84,up:.02,cote:!!sd,mir:sd?sd.includes('gauche')!==!!m.gauche:!!m.alt&&q.rep%2===1});c.dataset.ok=1}}
  function finish(){
    P.end=true;P.run=false;P.ask=0;Musique.stop();beep(880,250);buzz([120,80,240]);Voix.dire(P.o.suite&&P.o.suite.length?`${ton('bloc')} Dis-moi comment c’était, puis on enchaîne.`:`${ton('fin')} Comment c’était ?`);
    Capteur.fermer();bilan()}
  // La croix après un premier effort : rien n'est perdu sans l'avoir choisi.
  function choix(){const r=P.r,l=faites(P),n=l.length,[un,des]={flow:['mouvement fait','mouvements faits'],interval:['tour fait','tours faits']}[r.e.kind]||['série faite','séries faites'];P.run=false;Voix.taire();Musique.stop();if(P.cap)Capteur.actif=false;
    el.className='sn pl-end';
    el.innerHTML=`<header><button class="ib" data-p="close" aria-label="Revenir à la séance">${ico('back')}</button><div><strong>${variante(r.e,r.lvl).n}</strong><span>Séance en pause</span></div></header>
      <div class="stage">${FIG.tag(r.pose,r.e.st||0)}</div><div class="fin"><h2 class="gros">Tu t’arrêtes là ?</h2><p>${n?`${n} ${n>1?des:un} sur ${r.sets}${r.e.kind==='reps'?` : ${n>1?`${l.slice(0,-1).join(', ')} et ${l[n-1]}`:l[0]} répétition${n>1||l[0]>1?'s':''}${r.side>1?' par côté':''}`:''}. ${(P.o.suite||[]).length?'Les blocs suivants ne seront pas lancés. ':''}`:compter(P).some(v=>v>0)?'Un seul côté est fait : il en faut deux pour enregistrer la série.':'Rien n’est encore fait dans ce bloc.'}</p>
      <button class="go" data-p="reprendre">Reprendre</button>${n?`<button class="gh" data-p="garder">Enregistrer les ${des}</button>`:''}<button class="gh" data-p="quitter">Quitter sans enregistrer</button></div>`;
    FIG.stills();el.querySelector('[data-p=reprendre]')?.focus()}
  // Réponse, puis sa description pour des répétitions, une tenue et du cardio.
  const REPONSES=[['easy','Facile','4 ou plus en réserve','je pouvais tenir bien plus','je pouvais parler'],['good','Juste bien','1 à 3 en réserve','encore quelques secondes','souffle court'],['tough','Difficile, mais terminé','j’ai lutté jusqu’au bout','j’ai lutté jusqu’au bout','j’ai lutté jusqu’au bout'],['partial','Pas terminé','j’ai coupé avant la fin','j’ai lâché avant la fin','j’ai dû m’arrêter']];
  // Hors défi, les tours se comptent entiers. Sinon chaque série se corrige, plus vite quand la dose est longue.
  const entiers=r=>r.on&&!r.defi,pas=(r,n=r.on||r.reps)=>r.e.kind==='reps'||n<=20?1:n>120?15:5;
  function series(){const r=P.r,l=P.log,T=entiers(r),p=pas(r),u=T?'Un tour':r.e.kind==='reps'?'Une répétition':p>1?`${p} secondes`:'Une seconde',li=(n,v,i,s)=>`<div class="adj"><span>${n}</span><button data-p="minus" data-i="${i}" aria-label="${u} de moins${s}">${ico('minus')}</button><output>${v}</output><button data-p="plus" data-i="${i}" aria-label="${u} de plus${s}">${ico('plus')}</button></div>`;
    return T?li('Tours complets',`${l.filter(v=>v>=r.on).length} sur ${r.sets}`,0,''):l.map((v,i)=>li(`${r.on?'Tour':'Série'} ${i+1}`,r.e.kind==='reps'?v:v+' s',i,`, ${r.on?'tour':'série'} ${i+1}`)).join('')}
  // Écran de fin : le muscle travaillé se colore. Les répétitions restent corrigeables, la dernière série comprise.
  function bilan(){garder();
    const r=P.r,e=r.e,flow=e.kind==='flow',l=P.log,u=e.kind==='reps'?'':' s',liste=l.length>1?`${l.slice(0,-1).join(', ')} et ${l[l.length-1]}`:l[0],suivant=(P.o.suite||[])[0],neuf=!P.vuFin;P.vuFin=1;
    const corps=Muscle.corps(Muscle.poids([P.x]),Muscle.dos([P.x]),'',`Muscles travaillés : ${Corps?Corps.names(Muscle.de(P.x,'m')).join(', '):''}`);
    el.className='sn pl-end';
    el.innerHTML=`<header><button class="ib" data-p="close" aria-label="Quitter sans enregistrer">${ico('x')}</button><div><strong>${variante(e,r.lvl).n}</strong><span>Terminé en ${mins(P.spent)} min</span></div></header>
      <div class="stage">${corps||FIG.tag(r.pose,e.st||0)}</div><div class="fin"><h2 class="gros">${Muscle.fini(P.x)}</h2><p>${e.kind==='flow'?`${r.sets} mouvements`:`${liste}${u}${r.side>1?' par côté':''}. ${l.every(n=>n===(r.on||r.reps))?'Comme prévu.':`Prévu : ${rxText(r)}.`}`}</p>
      ${flow||P.non?'':`<details class="corr" ${P.corr?'open':''}><summary>Corriger ${r.on?'les tours':'une série'}</summary>${series()}</details>`}
      ${P.vu.some(Boolean)?`<p class="capt">Capteur : ${l.map((_,i)=>lu(i)||'rien').join(' ; ')}${!r.on&&P.vu.every(Boolean)&&P.vu.some((v,i)=>v.n!==l[i])?' <button data-p="captot">Utiliser</button>':''}</p>`:''}
      ${flow?'<button class="go" data-feel="good">Enregistrer</button>':P.non?`<h3>Qu’as-tu vraiment fait ?</h3><div class="corr">${series()}</div><button class="go" data-feel="partial">Enregistrer</button>`:`<h3>Comment c’était ?</h3><div class="feels">${REPONSES.map(f=>`<button ${f[0]==='partial'?'data-p="non"':`data-feel="${f[0]}"`}><b>${f[1]}</b><span>${f[r.on?4:e.kind==='hold'?3:2]}</span></button>`).join('')}</div>`}
      <p class="note1">${flow?'':P.non?'<button data-p="non">Changer de réponse</button>':'Ta réponse enregistre, sauf « Pas terminé ».'}${suivant?` Ensuite : ${EXO[suivant.x].n.toLowerCase()}.`:''}</p></div>`;
    Muscle.peindre(el,neuf?600:0)}
  // Après l'exercice d'une figure : l'étape validée et la suivante, ou ce qu'il manque. Tout est déjà enregistré.
  function figure(F,dit,nx){const l=FIGURES[F.k].l,e=l[F.n],p=e&&Figure.prochain(),quand=p?` Prochaine fois : ${p}.`:'';
    el.innerHTML=`<header><button class="ib" data-p="close" aria-label="Fermer">${ico('x')}</button><div><strong>${FIGURES[F.k].n}</strong><span>${F.n} étape${F.n>1?'s':''} sur ${l.length}</span></div></header>
      <div class="stage">${FIG.tag(rx(e?e[0]:P.x).pose,0)}</div><div class="fin"><h2 class="gros">${!F.ok?'Pas encore validée':e?`Étape ${F.n} validée`:'Figure acquise'}</h2>${App.figPal(F.k,F.n)}
      ${F.ok?`<p>${Figure.texte(l[F.n-1])}.</p>${e?`<h3>Étape suivante</h3><p>${Figure.texte(e)}.${quand}</p>`:'<p>Toutes les étapes sont faites. Ta semaine reprend ses exercices habituels.</p>'}`:`<p>${Figure.texte(e)}.</p><h3>Ce qu’il manque</h3><p>${F.manque}${quand}</p>`}
      <button class="${nx?'go':'gh'}" data-p="suite">${nx?'Bloc suivant':'Terminé'}</button><p class="note1">${F.ok?'Enregistré.':dit}</p></div>`;FIG.stills();el.querySelector('[data-p=suite]')?.focus()}
  el.addEventListener('click',ev=>{
    const f=ev.target.closest('[data-feel]');
    if(f&&P){const q=P,av=Figure.suivi(),b=Charge.prog(q.x,q.r.kg),n=saveWork(q.d,q.id,q.x,q.log,f.dataset.feel,q.spent,Date.now(),q.r),nx=(q.o.suite||[])[0],F=Figure.suite(av,q.x,Store.day(q.d).done[q.id],q.r),e=EXO[q.x],apres=()=>{close();if(nx)open(nx.d,nx.id,nx.x,null,{series:nx.series,suite:q.o.suite.slice(1),enchaine:1,pause:pauseEntre(q.r,nx.x)})};
      const dit=(ovOf(q.d)||{}).ex?.[q.x]?'Enregistré. Ton IA le verra dans le prochain récap.':e.kind==='flow'?'Mobilité enregistrée.':f.dataset.feel==='tough'?'Enregistré. Prochaine fois : même dose.':n.kg!==b.kg?`Enregistré. Prochaine fois : ${num(n.kg)} kg, ${n.reps} ${e.kind==='hold'?'s':'répétitions'}.`:n.lvl>b.lvl?`Niveau supérieur : ${e.lvls[n.lvl]}.`:n.reps>b.reps?`Enregistré. Prochaine fois : ${n.reps} ${e.kind==='hold'?'s':'répétitions'}.`:n.slow>(b.slow||0)?'Enregistré. Prochaine fois : descente plus lente.':n.reps<b.reps||n.lvl<b.lvl||(n.moins||0)>(b.moins||0)?'Enregistré. La prochaine séance sera allégée.':'Enregistré.';
      if(F){P.apres=apres;figure(F,dit,nx)}else{apres();App.toast(dit)}return}
    const b=ev.target.closest('[data-p]');if(!b||!P)return;const a=b.dataset.p,s=!P.end&&cur();
    if(P.apres)return a==='suite'?P.apres():close();
    if(a==='reprendre'||P.choix&&a==='close'){P.choix=0;P.run=a==='reprendre';P.last=performance.now();if(P.cap&&s.set!=null)Capteur.actif=P.run;return draw()}
    if(a==='garder'){const av=Figure.suivi();enregistrer(P,Date.now());close();App.toast(`Enregistré. La prochaine séance ne change pas.${Figure.gagne(av)}`);return}
    if(a==='quitter')return close();
    if(a==='close'&&!P.end&&compter(P).some(v=>v>0)){P.choix=1;return draw()}
    if(a==='close'){if(P.i===0||s.ch||Date.now()-P.ask<4000)return close();P.ask=Date.now();P.run=false;if(!P.end)draw();App.toast('Touche encore la croix pour quitter sans enregistrer.');return}
    if(a==='pause'){P.run=!P.run;if(!P.run){Voix.taire();Musique.stop()}if(P.cap&&s.set!=null)Capteur.actif=P.run;beep(600,40);b.innerHTML=ico(P.run?'pause':'play');b.setAttribute('aria-label',P.run?'Pause':'Relancer le chrono');el.classList.toggle('pz',!P.run)}
    if(a==='fini')go(P.i+1,true);
    if(a==='next')go(P.i+1,false);
    if(a==='back'){P.i=Math.max(0,P.el>2?P.i:P.i-1);P.el=0;P.tick=-1;if(P.cap&&cur().set!=null)Capteur.debut();draw()}
    if(a==='sansch')go(P.st.findIndex(q=>q.k==='prep'),false);
    if(a==='kgplus'||a==='kgmoins')return peser(a==='kgplus'?1:-1);
    if(a==='more'){s.dur+=15;garder()}
    if(a==='cap'){const on=!P.cap;capte(on).then(ok=>App.toast(!on?'Comptage par les capteurs arrêté.':ok?`${Capteur.POSE[Capteur.sorte]} Fonction expérimentale : vérifie le compte.`:'Ce téléphone n’a pas le capteur nécessaire.'))}
    if(a==='capok'){const q=P.st.slice(0,P.i).reverse().find(z=>z.set!=null);P.log[q.set]=P.vu[q.set].n;draw()}
    if(a==='captot'){P.log=P.log.map((v,i)=>P.vu[i].n);bilan()}
    if(a==='mus'){const v=!S().mus;Store.set(s=>{s.mus=v;if(v)s.son=true});if(!v)Musique.stop();draw();App.toast(v?'Musique calée sur ton rythme.':'Musique coupée.')}
    if(a==='son'){if(S().mus)Musique.stop();const m=Voix.suivant();draw();Voix.preparer().then(()=>{App.toast({voix:Voix.prete?'Voix et bips.':'Aucune voix française trouvée sur cet appareil. Les bips restent actifs.',bips:'Bips seuls.',muet:'Son coupé.'}[m]);if(m==='voix')Voix.dire('Coach vocal activé.')})}
    if(a==='non'){P.non=!P.non;bilan();el.querySelector(P.non?'.corr button':'[data-p=non]')?.focus()}
    if(b.dataset.i){const i=+b.dataset.i,r=P.r,l=P.log,plus=a==='plus';P.corr=1;
      if(entiers(r)){const j=plus?l.findIndex(v=>v<r.on):l.findLastIndex(v=>v>=r.on);if(plus&&j>=0)l[j]=r.on;else if(j>=0)l.fill(0,j)}else l[i]=Math.max(0,l[i]+(plus?1:-1)*pas(r));bilan();el.querySelector(`[data-p=${a}][data-i="${i}"]`)?.focus();return}
    if(a==='minus'||a==='plus'){const q=P.st.slice(0,P.i).reverse().find(z=>z.set!=null);P.log[q.set]=Math.max(0,P.log[q.set]+(a==='plus'?1:-1));document.getElementById('adj').textContent=P.log[q.set];garder()}
  });
  // Verrou de poche : seul un appui long le retire.
  let appui=0;const lache=()=>clearTimeout(appui);
  el.addEventListener('pointerdown',e=>{if(!e.target.closest('.poche'))return;clearTimeout(appui);appui=setTimeout(()=>{if(!P)return;P.poche=false;buzz(60);el.querySelector('.poche')?.remove()},900)});
  for(const k of['pointerup','pointercancel','pointerleave'])el.addEventListener(k,lache);
  el.addEventListener('contextmenu',e=>{if(e.target.closest('.poche'))e.preventDefault()});
  document.addEventListener('visibilitychange',()=>{if(!P||P.end)return;if(document.hidden)P.away=Date.now(),garder(),Musique.stop();
    else{const s=cur(),g=(Date.now()-(P.away||Date.now()))/1000;P.last=performance.now();if(s.k==='rest')P.el=Math.min(s.dur-.01,P.el+g);else if(g>2){P.run=false;draw()}}});
  document.addEventListener('keydown',e=>{if(!P)return;if(e.key==='Escape')el.querySelector('[data-p=close]').click();if(e.key==='ArrowRight')el.querySelector('[data-p=next],[data-p=fini]')?.click()});
  return{open,steps,phaseAt,sample,bip:beep,get active(){return Chrono.on||Guide.on||Sortie.on||Souffle.on?{chrono:1}:P&&!P.end?photo():null},reprendre,oublier,get reprise(){return P?null:lue()},back(){if(Chrono.on)Chrono.back();else if(Guide.on)Guide.back();else if(Sortie.on)Sortie.back();else if(Souffle.on)Souffle.back();else el.querySelector('[data-p=close]')?.click()},get shown(){return!!P||Chrono.on||Guide.on||Sortie.on||Souffle.on},_skip(n){if(P)P.el=n}};
})();
