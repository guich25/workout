// Règles du programme : planning du jour, prescription, progression, totaux.
const S=()=>Store.state;
// Réglages qui décident du contenu d'un jour. Quand l'un change, sa valeur d'avant est notée dans `avant` et reste celle des jours passés : { au: dernier jour concerné, s: { réglage: valeur } }.
// Ceux qui ont plusieurs champs sont suivis champ par champ (« t.eau »). `parc` n'y est pas : il porte déjà ses dates.
const DATES=['types','hors','lieux','fragile','fig','figD','auto','defi','exos','medic'],CHAMPS=['p','t','h','eq','sem'];
function noterAvant(a,s){const au=addD(ymd(),-1);if(au<a.start)return;
  const o={},note=(k,x,y)=>{if(JSON.stringify(x)!==JSON.stringify(y))o[k]=x??null};
  for(const k of DATES)note(k,a[k],s[k]);
  for(const k of CHAMPS)for(const c in{...a[k],...s[k]})note(k+'.'+c,(a[k]||{})[c],(s[k]||{})[c]);
  if(!Object.keys(o).length)return;
  const l=s.avant=s.avant||[],z=l[l.length-1];
  // Deuxième changement le même jour : la valeur de la veille est déjà notée, elle ne bouge plus.
  if(z&&z.au>=au)z.s={...o,...z.s};else l.push({au,s:o})}
// Réglages en vigueur un jour donné. Chaque enregistrement remplace l'état : le calcul est gardé jusque-là.
let regEtat=null,regJours={};
function reg(d){const s=S(),l=s.avant;if(!l||!l.length||l[l.length-1].au<d||d>=ymd())return s;
  if(regEtat!==s){regEtat=s;regJours={}}if(regJours[d])return regJours[d];
  const r={...s};for(let i=l.length-1;i>=0&&l[i].au>=d;i--)for(const k in l[i].s){const[a,c]=k.split('.');r[a]=c?{...r[a],[c]:l[i].s[k]}:l[i].s[k]}
  return regJours[d]=r}
const mondayOf=d=>addD(d,-wd(d));
// `start` : début du programme. `cycles` : débuts des cycles suivants, du plus ancien au plus récent. Un jour garde le cycle qui le contient.
const debutCycle=d=>[S().start,...(S().cycles||[])].filter((c,i)=>!i||c<=d).pop();
// Une semaine coupée par un nouveau cycle se nomme d'après son dimanche.
const weekNo=d=>Math.max(1,Math.round((dt(mondayOf(d))-dt(mondayOf(debutCycle(d))))/6048e5)+1);
const phaseOf=w=>PHASES[Math.min(2,Math.ceil(w/4)-1)];
const refKg=()=>{const a=S().poids;return a.length?a[a.length-1].v:S().p.poids};
// Au-delà d'un IMC de 27, les protéines se calculent sur le poids de cet IMC, pour ne pas grimper avec la masse grasse. Seuil choisi par l'application.
const protT=(d=ymd())=>{const{p:{poids:k,taille:h},t}=reg(d);return k?Math.round(Math.min(k,h?27*(h/100)**2:k)*t.prot/5)*5:null};
const bmr=()=>{const{sexe,age,taille}=S().p,k=refKg();return k&&age&&taille?10*k+6.25*taille-5*age+(sexe==='f'?-161:5):null};
// Le déficit ne fait jamais passer la cible sous la dépense au repos. Limite choisie par l'application.
const deficit=()=>{const b=bmr(),{deficit:v,act}=S().t;return b?Math.max(0,Math.min(v,Math.floor(b*(act-1)/10)*10)):v};
const kcalT=()=>{const b=bmr();return b?Math.round((b*S().t.act-deficit())/10)*10:null};
// Poids sous lequel l'IMC passe en maigreur (18,5).
const poidsMin=t=>Math.ceil(18.5*(t/100)**2);

const prog=x=>S().prog[x]||{lvl:EXO[x].lvl0||0,reps:EXO[x].start||0,slow:0};
const EXTRA=['goblet','pushup','pullup','row','dips'];
// Programme adapté d'une semaine (voir coach.js). withOv évalue une proposition sans l'enregistrer.
let TRY=null;
const ovOf=d=>{const m=mondayOf(d);return TRY&&TRY.mon===m?TRY.ov:(reg(d).sem||{})[m]||null};
// Adaptation actuelle d'une semaine, même si ses premiers jours ont suivi une version d'avant.
const semDe=mon=>(S().sem||{})[mon]||null;
function withOv(mon,ov,fn){const o=TRY;TRY={mon,ov};try{return fn()}finally{TRY=o}}
// Rythme du jour : la phase en propose deux, et chaque retour de l'exercice dans la semaine passe au suivant. Semaine allégée : contrôlé.
function rythme(x,d,easy,w){const e=EXO[x];if(!e.ph||e.ecc==null||e.bruit||e.kind!=='reps'||e.ph.length>3)return null;if(easy)return'controle';
  let n=0;const m=mondayOf(d);for(let c=m;c<d;c=addD(c,1))if(blocs(c).includes(x))n++;return phaseOf(w).ry[n%2]}
function tempo(e,cle,slow=0){
  const T=RYTHMES[cle],ph=e.ph.map((p,i)=>({p:[...p],r:i===e.ecc?'desc':p[2]===p[3]?'tenue':'eff'}));if(!T)return e.ph.map((p,i)=>i===e.ecc?[p[0],Math.max(p[1],Math.min(p[1]+slow,p[1]+8-e.ph.reduce((a,q)=>a+q[1],0))),p[2],p[3]]:p);
  if(T.tenue&&!e.sans?.includes('pause')&&!ph.some(q=>q.r==='tenue')){const z=ph[0].p[3];ph.splice(1,0,{p:['Tiens',T.tenue,z,z],r:'tenue'})}
  for(const q of ph){const p=q.p;if(q.r==='desc')p[1]=Math.max(p[1],T.desc||0)+(T.plus||0)+slow;
    if(q.r==='tenue'&&T.tenue!=null)p[1]=T.tenue?Math.max(p[1],T.tenue):0;if(q.r==='eff')p[1]=Math.max(p[1]*(T.eff||1),T.effMin||.5)}
  const l=ph.filter(q=>q.p[1]>0),tot=l.reduce((a,q)=>a+q.p[1],0),de=l.find(q=>q.r==='desc');if(tot>8&&de)de.p[1]=Math.max(2,de.p[1]-(tot-8));
  return l.map(q=>{q.p[1]=Math.round(q.p[1]*10)/10;return q.p})}
// kg : charge choisie pour ce bloc, sinon celle proposée.
function rx(x,d=ymd(),kg){return Adapte.dose(d,rx0(x,d,kg))}
// Cadence de chaque tour : un tour sur deux accélère quand la phase le demande.
const cadence=(c,vite)=>i=>c*(vite&&i%2?1.08:1);
function rx0(x,d,kg){
  const V=ovOf(d),o=V&&V.ex&&V.ex[x]||{},s=Charge.prog(x,kg,o),e=EXO[x],w=weekNo(d),easy=(w-1)%4===3,pi=PHASES.indexOf(phaseOf(w)),r={x,e,kg:s.kg,lvl:s.lvl,name:e.lvls[s.lvl]||e.n,pose:(e.poses||[])[s.lvl]||e.pose};
  const F=typeof Defi!=='undefined'&&!V?.ex?.[x]?Defi.seance(x,d):null;
  if(e.kind==='interval'){let[on,off]=e.iv[s.lvl];if(F){on=Math.min(600,F.reps);off=60}const c=e.g==='cardio'?easy?.9:phaseOf(w).cad:1,vite=e.g==='cardio'&&!easy&&pi===2,n=F?Math.max(1,F.sets-(easy?1:0)):allege(d,e.rounds-(s.moins||0),true);
    return{...r,on,off,defi:!!F,cad:c,vite,bpm:e.bpm&&Math.round(e.bpm*c/2)*2,cadence:cadence(c,vite),sets:n,sec:n*(on+off)-off}}
  if(e.kind==='flow')return{...r,sets:e.flow.length,sec:e.flow.reduce((a,f)=>a+f[2]+5,0)};
  let sets=e.sets+(pi>0&&EXTRA.includes(x)?1:0);if(easy||w===1)sets=Math.max(2,e.sets-1);if(F)sets=easy?F.sets-1:F.sets;sets=allege(d,o.series??sets);const rest=o.repos??(F?90:e.rest);
  if(e.kind==='hold'){const sd=e.side?2:1;s.reps=Math.max(5,s.reps);const t=F?F.reps:s.reps;return{...r,sets,reps:t,defi:!!F,base:s.reps,rest,side:sd,sec:sets*sd*t+sets*(sd-1)*10+(sets-1)*rest}};
  const ry=o.rythme||(F?'regulier':rythme(x,d,easy,w)),cle=e.sans?.includes(ry)?'regulier':ry,T=RYTHMES[cle],ph=tempo(e,cle,s.slow||0),reps=o.repetitions!=null?s.reps:(F?F.reps:T?Math.max(Math.min(e.lo,s.reps),Math.round(s.reps*T.k)):s.reps),pause=o.repos??(T&&T.repos?Math.max(rest,Math.min(90,rest+T.repos)):rest),one=ph.reduce((a,p)=>a+p[1],0),sd=e.side?2:1;
  return{...r,cle,ry:T,sets,reps,defi:!!F,base:s.reps,rest:pause,ph,one,side:sd,sec:sets*sd*reps*one+(sets*(sd-1))*10+(sets-1)*pause};
}
// Nom de la variante quand elle change l'exercice (« Tractions négatives »), et sa précision entre parenthèses.
function variante(e,lvl){const v=(e.lvls||[])[lvl]||'',[n,d]=v.split(' (');return e.lvls&&e.lvls.length>1&&n.startsWith(e.n.split(' ')[0])?{n,d:d?cap(d.replace(')','')):''}:{n:e.n,d:''}}
const mins=s=>Math.max(1,Math.round(s/60));
const num=v=>String(v).replace('.',',');
// Dépense estimée en kcal par minute d'exercice : [bas, haut], ou null sans valeur publiée ou sans poids.
const kcalMin=(met,f=1)=>{const k=refKg();return met&&k?[].concat(met).map(v=>v*f*k/60):null};
const palier=(m,bpm)=>m.cad.find(c=>bpm<=c[0])||m.cad[m.cad.length-1];
function depense(r,i=0){const m=MET[r.x];if(!m)return null;return m.cad?kcalMin(palier(m,Math.round(r.e.bpm*r.cadence(i)))[1]):kcalMin(m.v,r.cle==='lent'?LENT.min:1)}
const kcalText=v=>{if(!v)return'';const a=Math.round(v[0]),b=Math.round(v[v.length-1]);return`≈ ${a===b?a:`${a} à ${b}`} kcal/min`};
const rxText=r=>(r.kg?`${doseText(r)}, ${num(r.kg)} kg`:doseText(r));
const doseText=r=>r.on?`${r.sets} × ${r.on} s, ${r.off} s de repos`:r.e.kind==='flow'?`${r.sets} mouvements`:r.e.kind==='hold'?`${r.sets} × ${r.reps} s${r.side>1?' par côté':''}`:`${r.sets} × ${r.reps}${r.side>1?' par côté':''}`;
const tempoText=r=>(r.ry?r.ry.n.toLowerCase()+' : ':'')+r.ph.map(p=>`${p[0].toLowerCase()} ${num(p[1])} s`).join(', ');

// Ce qui se lance dans une journée : un bloc, ou une séance au temps entière.
const effort=s=>s.type==='work'||s.type==='seance';
const dayType=d=>Store.day(d).type||reg(d).types[wd(d)];
// Blocs choisis avec l'IA pour un jour, s'il y en a.
const iaDu=d=>{const V=ovOf(d);return V&&V.j&&V.j[wd(d)]||null};
// Blocs d'un jour avant la figure et le matériel : proposition validée si elle existe, sinon semaine type.
function prevus(d){
  const k=wd(d),ty=dayType(d),l=iaDu(d),P=Parcours.semaine(d),w=P[ty==='tele'?(k<5?k:(k-5)*2):k<5?k:0],reps=a=>a.filter(x=>EXO[x].kind==='reps').slice(0,2);
  let r;
  if(ty==='tele')r=l||w;else if(ty==='bureau')r=l?(l.length<=2?l:reps(l)):reps(w);else r=l&&l.length<=2?l:ty==='leger'?P[5]:P[6];
  if(!l&&ty==='tele'&&Figure.ancien(d))r=Figure.poserAncien(d,r);
  return l||ty!=='tele'?r.slice(0,5):Bilan.reduire(r,Parcours.nb(d))}
// Un exercice impossible ce jour-là laisse sa place à un autre qui n'est pas déjà au programme.
function blocs(d){const r=Figure.poser(d,prevus(d)),ok=r.filter(x=>possible(x,d)),out=[];for(const x of r){const y=ok.includes(x)?x:real(x,d,[...ok,...out]);if(!out.includes(y))out.push(y)}return out}
function load(mon,ov){const f=()=>{const o={};for(const k in MUS)o[k]=0;for(let i=0;i<7;i++){const d=addD(mon,i);for(const x of blocs(d))if(EXO[x].mus)o[EXO[x].mus]+=rx(x,d).sets}return o};return ov?withOv(mon,ov,f):f()}
function plan(d){
  const D=Store.day(d),bl=blocs(d),ty=dayType(d),{h:{start:a,lunch:l,end:z},t}=reg(d),out=[];
  const T=(D.org||{}).t||{},add=(id,time,type,o)=>{const m=D.shift&&D.shift[id],g=m==null?T[id]:null;out.push({id,time:m??g??time,type,fixe:m!=null||g!=null,...(g!=null&&!D.done[id]?{prevu:((D.org||{}).main||{})[id]??time,cause:'tard'}:{}),...o})};
  const pris=bl.slice(),wk=(i,time,x)=>{const sw=D.swap&&D.swap['b'+i],y=sw?real(sw,d):menage(d,Adapte.autre(d,x),pris);if(!y&&!D.done['b'+i])return;if(y!==x)pris.push(y);add('b'+i,time,'work',{x:y||x,...(y!==x&&!sw?{gene:gene(d,x)||'ad',de:x}:{})})};
  const garde=D.court||Orga.dur(d)?essentiels(d,bl.map((x,i)=>({x,i})),D.court?2:3).map(b=>b.i):bl.map((_,i)=>i),chaque=f=>bl.forEach((x,i)=>{if(garde.includes(i))wk(i,f(i),x)});
  if(!D.court||D.done.kg)add('kg',a-40,'habit',{t:'Pesée au réveil',s:'À jeun, après les toilettes',k:'scale'});
  if(t.crea)add('crea',a-30,'crea',{t:'Créatine',s:`${num(t.crea)} g dans un verre d’eau`});
  const wt=[a-30,a+105,l-15,l+150,z-30,z+100,l+60,a+45],n=Math.min(8,Math.round(t.eau/500));
  wt.slice(0,n).sort((x,y)=>x-y).forEach((m,i)=>add('w'+i,m,'water',{t:'Boire 500 ml',s:`Bouteille ${i+1} sur ${n}`}));
  const g=protT(d),ft=[['Petit-déjeuner',a-20,.2],['Déjeuner',l,.3],['Collation',l+210,.2],['Dîner',z+90,.3]];
  ft.forEach(([t,m,q],i)=>add('f'+i,m,'food',{t,g:g?Math.round(g*q):0,s:g?`Vise ${Math.round(g*q)} g de protéines`:'Une source de protéines'}));
  if(ty==='tele'){chaque(i=>[a,a+75,a+150,l+120,z-60][i]);if(!D.court||D.done.desk)add('desk',l+45,'habit',{t:'Bureau debout, 45 min',s:'Alterne assis et debout l’après-midi',k:'desk'})}
  if(ty==='bureau')chaque(i=>i?z+60:a-75);
  if(ty==='leger'||ty==='repos')chaque(i=>i?l+240:a+90);
  if((ty==='leger'||ty==='repos')&&(!D.court||D.done.walk))add('walk',l+90,'habit',{t:'Marche, 30 min',s:'Allure confortable',k:'walk'});
  // Blocs manqués un autre jour : ils disparaissent si l'original a été fait entre-temps.
  (D.rep||[]).forEach((q,i)=>{if(D.done['r'+i]||!(Store.day(q.d).done||{})[q.id])add('r'+i,l+165,'work',{x:real(menage(d,q.x,pris)||'mob',d),rep:q.d})});
  for(const id in D.add||{})if(D.add[id].sea){const f=D.done[id],p=AuTemps.de(D.add[id].sea);if(p||f)add(id,D.add[id].time,'seance',{p,plus:1,fixe:true,t:f?f.n:p.n,s:p?AuTemps.resume(p):'',r:{sec:f?f.sec:AuTemps.duree(p)}})}
    else add(id,D.add[id].time,'work',{x:real(D.add[id].x,d),plus:1,fixe:true,series:D.add[id].s});
  for(const s of out){s.done=D.done[s.id];s.skip=!!(D.skip&&D.skip[s.id]);s.rpt=!s.done&&(D.rpt||{})[s.id];
    if(s.type==='work'){const x=s.done&&s.done.x||s.x;if(x!==s.x)delete s.gene;s.x=x;s.r=rx(x,d);if(s.series)s.r=Eclair.coupe(s.r,1e6,s.series)||s.r;s.t=variante(EXO[x],s.done?s.done.lvl:s.r.lvl).n;s.s=`${s.r.defi?'Défi : ':s.id[0]==='b'&&Figure.du(d)===x?'Figure : ':''}${rxText(s.r)}, ${mins(s.r.sec)} min`}
  }
  if(d>=ymd())Agenda.decaler(d,out);
  for(const s of out)s.pre=!s.done&&dt(d).setHours(0,s.time,0,0)<S().startAt-6e5;
  return out.sort((x,y)=>x.time-y.time);
}
// Date d'une action : l'heure réelle le jour même ; cochée après coup, l'heure prévue ce jour-là.
function dateDe(d,id,at=Date.now()){const s=d<ymd(new Date(at))&&plan(d).find(z=>z.id===id);return s?dt(d).setHours(0,s.time,0,0):at}
const score=d=>{const p=plan(d).filter(s=>!s.pre&&!s.skip),n=p.filter(s=>s.done).length;return{n,of:p.length,r:p.length?n/p.length:0}};
function totals(d){const D=Store.day(d);let eau=0,prot=0,kcal=0;
  for(const v of D.eau||[])eau+=v.v;for(const f of D.food||[]){prot+=f.g||0;kcal+=f.k||0}
  const detail=new Set((D.food||[]).map(f=>f.r)); // un repas dont les aliments sont notés compte par eux, pas deux fois
  for(const id in D.done){const x=D.done[id];if(id[0]==='w'&&id!=='walk')eau+=500;if(id[0]==='f'&&!detail.has(id)){prot+=x.g||0;kcal+=x.k||0}}
  return{eau,prot:Math.round(prot),kcal:Math.round(kcal),crea:!!D.done.crea}}

// Progression : le ressenti et les répétitions faites décident de la prochaine séance.
// Réponses : easy, good, tough (difficile, mais terminé), partial (pas terminé). hard (trop dur) n'existe plus que dans l'historique, avec l'effet de partial.
const lutte=f=>f==='tough'||f==='partial'||f==='hard';
function nextProg(x,sets,feel,from){
  const e=EXO[x],s={slow:0,...Charge.prog(x,from&&from.kg),...from},but=s.but||s.reps;delete s.but;
  if(e.kind==='flow'||feel==='tough')return s;if(feel==='partial')feel='hard';
  // Au niveau le plus bas, c'est le nombre de tours qui baisse (moins), puis remonte avant le niveau.
  if(e.kind==='interval'){const m=s.moins||0;if(feel==='hard'){if(s.lvl>0)s.lvl--;else s.moins=Math.max(0,Math.min(e.rounds-3,m+2))}else if(m)s.moins=Math.max(0,m-2);else if(feel==='easy')s.lvl=Math.min(e.iv.length-1,s.lvl+1);if(!s.moins)delete s.moins;return s}
  const L=e.kb?Charge.liste():[],plus=L.find(v=>v>s.kg),moins=L.filter(v=>v<s.kg).pop(),step=e.kind==='hold'?5:1,ok=sets.length&&sets.every(v=>v>=but);
  if(feel==='hard'||!ok)s.reps-=(feel==='hard'?step:0);else s.reps+=feel==='easy'?2*step:step;
  if(s.reps>e.hi){if(s.lvl<e.lvls.length-1){s.lvl++;s.reps=e.lo;s.slow=0}else if(plus){s.kg=plus;s.reps=e.lo;s.slow=0}else if(e.ph&&e.ecc!=null&&s.slow<2){s.slow++;s.reps=Math.round((e.lo+e.hi)/2)}else s.reps=e.hi}
  if(s.reps<e.lo){if(moins&&feel==='hard'){s.kg=moins;s.reps=Math.round((e.lo+e.hi)/2);s.slow=0}else if(s.lvl>0){s.lvl--;s.reps=Math.round((e.lo+e.hi)/2)}else s.reps=Math.max(step,s.reps)}
  return s;
}
// r : dose réellement suivie, quand la séance a commencé avant un changement de réglage.
function saveWork(d,id,x,sets,feel,sec,at=dateDe(d,id),r=rx(x,d)){
  const prev=clone(prog(x)),nx=feel?Figure.monter(x,{x,sets,feel,lvl:r.lvl},nextProg(x,sets,feel,r.reps?{lvl:r.lvl,reps:r.base||r.reps,but:r.reps,kg:r.kg}:{lvl:r.lvl})):prev,fig=S().fig&&id[0]==='b'&&!Figure.ancien(d)?Figure.du(d)||0:null;
  Store.edit(d,D=>{if(fig!=null)D.fig=fig;D.done[id]={at,x,sets,kg:r.kg,lvl:r.lvl,ry:r.cle||null,side:r.side||1,feel:feel||null,sec:Math.round(sec||r.sec),prev,nx};if(D.skip)delete D.skip[id]});
  if(feel)Store.set(s=>{s.prog[x]=nx});
  return nx;
}
// par : exercice fait dans une séance au temps, qui part avec elle.
function undo(d,id){const x=Store.day(d).done[id];Store.edit(d,D=>{delete D.done[id];for(const k in D.done)if(D.done[k].par===id)delete D.done[k]});
  if(Store.day(d).fig!=null&&!Figure.touche(d))Store.edit(d,D=>{delete D.fig});
  if(x&&x.feel&&JSON.stringify(prog(x.x))===JSON.stringify(x.nx))Store.set(s=>{s.prog[x.x]=x.prev})}

function weekSets(d){const m=mondayOf(d),o={};for(const k in MUS)o[k]={p:0,f:0};
  for(let i=0;i<7;i++)for(const s of plan(addD(m,i)))if(s.type==='work'&&EXO[s.x].mus){const k=EXO[s.x].mus;if(!s.pre&&!s.skip&&!s.rpt)o[k].p+=s.done?s.done.sets.length:s.r.sets;if(s.done)o[k].f+=s.done.sets.length}
  return o}
let faitsV=-1,faits=[];
// Gardé jusqu'au prochain enregistrement : les écrans le demandent des dizaines de fois.
const allWork=()=>{if(faitsV!==Store.v){faitsV=Store.v;faits=tousFaits()}return faits};
// tps : secondes de travail d'une séance au temps. Un exercice compté en répétitions garde alors « sets » vide : ces secondes ne sont le record de rien.
const nbSeries=w=>(w.tps||w.sets).filter(v=>v>0).length;
const tousFaits=()=>Object.keys(Store.days).sort().flatMap(d=>Object.entries(Store.days[d].done||{}).filter(([,v])=>v.x).map(([id,v])=>({d,id,...v})));
function streak(){let d=ymd(),n=0;const good=x=>Object.values(Store.day(x).done||{}).some(v=>v.x);if(!good(d))d=addD(d,-1);while(good(d)){n++;d=addD(d,-1)}return n}
function trend(){const a=Ceto.nets(S().poids).filter(v=>dt(v.d)>=dt(addD(ymd(),-28)));if(a.length<5||(dt(a[a.length-1].d)-dt(a[0].d))<12*864e5)return null;
  const X=a.map(v=>dt(v.d)/864e5),mx=X.reduce((p,c)=>p+c)/a.length,my=a.reduce((p,c)=>p+c.v,0)/a.length;
  return a.reduce((p,c,i)=>p+(X[i]-mx)*(c.v-my),0)/X.reduce((p,c)=>p+(c-mx)**2,0)*7}
// Sans aucune pesée hors cycle cétogène, toutes servent.
const avg7=()=>{const n=Ceto.nets(S().poids),a=n.length?n:S().poids;if(!a.length)return null;const l=a[a.length-1].d,z=a.filter(v=>dt(v.d)>dt(addD(l,-7)));return z.reduce((p,c)=>p+c.v,0)/z.length};
