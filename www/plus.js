// Autour du programme : forme du jour, journée chargée, séance courte, pauses debout, sauvegarde et voix.
const SOMMEIL=['Mauvais','Moyen','Bon'];
const ZONES={epaule:'Épaule',poignet:'Poignet ou coude',dos:'Bas du dos',genou:'Genou',cheville:'Cheville'};
// Exercices écartés quand une zone est gênée. Choix prudent, pas un avis médical.
const GENE=Object.fromEntries(Object.entries({
  epaule:'rope swing pushup dips press pullup row closep pike thruster floorp halo hang side superman tap bear inch burpee climb jack scissor altfoot swingkick boxer offstep twister skijump buttkick skier brow gcurl triext crushp declin archer pikeup atr hspu',
  poignet:'rope swing pushup dips press pullup row closep pike thruster floorp halo hang side tap bear inch burpee climb march rdl twist scissor altfoot swingkick boxer offstep twister skijump buttkick slrdl brow gcurl triext crushp declin archer pikeup atr hspu lsitg lsit',
  dos:'swing goblet rdl row press thruster halo superman twist legraise knee bicycle inch burpee march jsquat twister slunge popsquat slrdl brow gcurl triext crushp lsitg lsit',
  genou:'rope swing goblet lunge bulg jsquat thruster wallsit burpee jack high climb inch squat fentes scissor altfoot swingkick boxer offstep twister skijump buttkick slunge skier popsquat sprint slrdl pistolc pistol',
  cheville:'rope jack burpee jsquat high calf lunge bulg climb march inch squat fentes scissor altfoot swingkick boxer offstep twister skijump buttkick slunge skier popsquat sprint slrdl pistolc pistol'}).map(([k,v])=>[k,v.split(' ')]));
const gene=(d,x)=>[...(Store.day(d).mal||[]),...(reg(d).fragile||[])].find(z=>GENE[z]&&GENE[z].includes(orig(x)));
// Remplace un exercice gênant par un autre du même groupe musculaire, sinon par un exercice au sol, sinon par la mobilité. Renvoie null, bloc retiré, quand elle est déjà au programme.
function menage(d,x,pris=[]){if(!gene(d,x)&&Adapte.va(d,x))return x;const e=EXO[x],ok=y=>real(y,d)===y&&!EXO[y].avance&&!EXO[y].choix&&!gene(d,y)&&Adapte.va(d,y)&&!pris.includes(y)&&!EXO[y].bruit;
  return Object.keys(EXO).filter(y=>e.mus&&EXO[y].mus===e.mus).find(ok)||['deadbug','bridge','plank','goblet'].find(ok)||(pris.includes('mob')||!Adapte.va(d,'mob')?null:'mob')}
// Journée chargée ou deux mauvaises nuits : n blocs, d'abord de force et sur des muscles différents. Les blocs déjà faits comptent.
function essentiels(d,l,n=2){const D=Store.day(d).done||{},g=l.filter(b=>D['b'+b.i]),mus=new Set(g.map(b=>EXO[b.x].mus));
  for(const tour of[b=>EXO[b.x].kind==='reps'&&!mus.has(EXO[b.x].mus),b=>EXO[b.x].kind!=='flow',()=>true])for(const b of l)if(g.length<n&&!g.includes(b)&&tour(b)){g.push(b);mus.add(EXO[b.x].mus)}
  return l.filter(b=>g.includes(b))}
// Effet du sommeil et de la journée chargée sur le nombre de séries ou de tours.
function allege(d,n,tours){const D=Store.day(d);if(tours&&Ceto.souple(d))n=Math.max(3,n-2);if(D.som===0)n=tours?Math.max(3,Math.round(n*.7)):Math.max(1,n-1);if(D.court)n=Math.min(n,tours?5:2);return n}

/* ---------- J'ai 5 minutes ---------- */
const ZONES_S={haut:['Haut du corps',['poussee','tirage']],bas:['Bas du corps',['jambes']],tronc:['Abdos',['abdos']],souffle:['Souffle',['cardio']]};
// Pause en secondes entre un bloc fini, de dose r, et le bloc y enchaîné : après le cardio, ou quand le même muscle revient. Rien avant la mobilité.
const pauseEntre=(r,y)=>{const e=r.e,n=EXO[y];return n.kind==='flow'?0:e.g==='cardio'?60:e.mus&&e.mus===n.mus?r.on?r.off:r.rest:0};
const Eclair={
  // Durée d'une suite de blocs : travail, 20 s de mise en place par bloc et pauses.
  total:l=>l.reduce((a,r,i)=>a+r.sec+20+(i?pauseEntre(l[i-1],r.x):0),0),
  // coupe une prescription pour qu'elle tienne dans un temps donné ; null si même une série dépasse
  coupe(r,sec,max=99){const un=r.on?r.on+r.off:r.e.kind==='flow'?0:(r.side||1)*(r.ph?r.reps*r.one:r.reps)+((r.side||1)-1)*10+r.rest,moins=r.on?r.off:r.rest;
    if(!un)return r.sec+8<=sec?r:null;const n=Math.min(r.sets,max,Math.floor((sec-8+moins)/un));return n<1||r.on&&n<Math.min(3,r.sets)?null:{...r,sets:n,sec:n*un-moins}},
  // Aucun bloc depuis 90 minutes : on propose l'échauffement.
  froid(){return!allWork().some(w=>EXO[w.x]&&EXO[w.x].kind!=='flow'&&w.at&&Date.now()-w.at<54e5)},
  dernier(){const o={};for(const w of allWork()){const m=EXO[w.x]&&EXO[w.x].mus;if(m)o[m]=Math.max(o[m]||0,w.at||+dt(w.d))}return o},
  propose(min,{calme=false,seul=false,tour=0,zone=''}={}){
    const d=ymd(),fin=this.dernier(),out=[],mus=new Set();let reste=min*60;
    const libre=x=>(!calme||!EXO[x].bruit)&&(!seul||!EXO[x].kb&&!EXO[x].need)&&!gene(d,x)&&!EXO[x].avance&&real(x)===x&&(!zone||ZONES_S[zone][1].includes(EXO[x].g));
    const prevus=plan(d).filter(s=>s.type==='work'&&!s.done&&!s.skip&&libre(s.x)).map(s=>({x:s.x,id:s.id,why:`Prévu à ${hm(s.time)}`,t:-1}));
    const pris=new Set(prevus.map(p=>p.x)),jour=x=>{const m=EXO[x].mus;if(!m)return'Pour le souffle';if(!fin[m])return`${MUS[m]} : pas encore travaillés`;const h=(Date.now()-fin[m])/36e5;return`${MUS[m]} : ${h<20?'déjà travaillés aujourd’hui':h<44?'travaillés hier':`au repos depuis ${Math.round(h/24)} jours`}`};
    const autres=Object.keys(EXO).filter(x=>libre(x)&&!pris.has(x)&&EXO[x].kind!=='flow').map(x=>({x,why:jour(x),t:EXO[x].mus?fin[EXO[x].mus]||0:Date.now()-2*864e5})).sort((a,b)=>a.t-b.t);
    const l=[...prevus,...autres],k=l.length?tour*2%l.length:0;
    for(const p of[...l.slice(k),...l.slice(0,k)]){const m=EXO[p.x].mus||EXO[p.x].g;if((zone?out.filter(q=>(EXO[q.x].mus||EXO[q.x].g)===m).length>1:mus.has(m))||out.length>=(min>15?6:4))continue;const pause=out.length?pauseEntre(out[out.length-1].r,p.x):0,r=this.coupe(rx(p.x,d),reste-pause,min<=5?3:99);if(!r)continue;out.push({...p,r});mus.add(m);reste-=r.sec+20+pause;if(reste<75)break}
    return out},
};

/* ---------- Pauses debout ---------- */
// Le téléphone ne sait pas si tu es assis : le rappel compte le temps depuis le dernier bloc, la dernière pause ou le bureau debout.
function pauses(d){
  const D=Store.day(d),{start:a,lunch:l,end:z}=S().h,N=S().pause||60,ty=dayType(d);if(ty!=='tele'&&ty!=='bureau')return[];
  const min=t=>{const x=new Date(t);return x.getHours()*60+x.getMinutes()},m=[[l,l+45]];
  for(const s of plan(d))if(!s.skip&&(effort(s)||s.k==='desk')){const t=s.done&&s.done.at?min(s.done.at):s.time;m.push([t,t+(s.k==='desk'?45:Math.round(s.r.sec/60))])}
  for(const t of D.pause||[])m.push([min(t),min(t)]);
  m.sort((x,y)=>x[0]-y[0]);const out=[],B=Agenda.jour(d);let t=a;
  for(let k=0;t<z&&k<40;k++){const n=m.find(x=>x[1]>t&&x[0]<=t+N+10);if(n){t=n[1];continue}t=Agenda.libre(B,t+N,2);if(t<z&&!m.some(x=>x[0]<=t+10&&x[1]>=t))out.push(t)}
  return out}

/* ---------- Sauvegarde ---------- */
const Sauve={etat:null,timer:0,pause:reglage('workout-pause',{on:false}),
  // Données perdues ici : le fichier garde la bonne copie, et Santé Connect ne doit pas prendre ce vide pour des suppressions.
  suspendre(){this.pause.garder({on:true});Sante.garder({ecrits:{}})},
  texte:()=>JSON.stringify({v:1,quand:new Date().toISOString(),state:Store.state,days:Store.days}),
  nom:()=>`workout-${ymd()}.json`,
  // Une appli vide n'écrase jamais une bonne sauvegarde.
  utile:()=>Store.state.poids.length>1||Object.values(Store.days).some(d=>Object.keys(d.done||{}).length),
  // Aucun texte de l'application ne contient « < » : une balise venue d'un fichier est retirée.
  lire(t){let o;try{o=JSON.parse(t,(k,v)=>typeof v==='string'?v.replace(/</g,''):v)}catch(e){return null}const p=o&&o.state;return p&&p.p&&typeof p.p==='object'&&Array.isArray(p.poids)&&o.days&&typeof o.days==='object'?o:null},
  restaurer(o){const jour=/^\d{4}-\d\d-\d\d$/;
    for(const d of new Set([...Object.keys(Store.days),...Object.keys(o.days).filter(d=>jour.test(d))]))Store.edit(d,D=>{for(const k in D)delete D[k];Object.assign(D,o.days[d]||{});D.done=D.done||{}});
    Store.set(s=>{for(const k in s)delete s[k];Object.assign(s,newState(),o.state)},true)},
  resume(o){const n=Object.values(o.days).reduce((a,d)=>a+Object.values(d.done||{}).filter(v=>v&&v.x).length,0);const u=(k,m)=>`${k} ${m}${k>1?'s':''}`;return`${u(Object.keys(o.days).length,'jour')}, ${u(n,'bloc')} et ${u(o.state.poids.length,'pesée')}${o.quand&&!isNaN(new Date(o.quand))?`, enregistrés le ${new Date(o.quand).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}`:''}`},
  telecharger(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([this.texte()],{type:'application/json'}));a.download=this.nom();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},
  // Android : le fichier choisi une fois est tenu à jour tout seul.
  bientot(){if(!this.etat||!this.etat.choisi)return;clearTimeout(this.timer);this.timer=setTimeout(()=>this.auto(),8000)},
  async auto(){clearTimeout(this.timer);if(!Native.Fichier||!this.etat||!this.etat.choisi||this.pause.etat.on||!this.utile())return;try{this.etat=await Native.Fichier.ecrire({texte:this.texte()});return true}catch(e){this.etat={...this.etat,echec:true};Journal.noter('Sauvegarde',e)}},
  // Écrit les dernières données maintenant ; un espace en ligne trop lent compte comme une copie pas à jour.
  async ajour(){let t;try{return await Promise.race([this.auto(),new Promise(r=>{t=setTimeout(r,15000)})])}finally{clearTimeout(t)}},
};

/* ---------- Coach vocal ---------- */
const ACCENTS={CA:'accent canadien',BE:'accent belge',CH:'accent suisse'};
const Voix={prete:null,liste:[],choix:'',web:reglage('workout.voix',{id:''}),
  // voix : consignes parlées et bips ; bips : bips seuls ; muet
  get mode(){return S().son?S().voix===false?'bips':'voix':'muet'},
  suivant(){const m=this.mode;Store.set(s=>{s.son=m!=='bips';s.voix=m==='muet'});this.taire();return this.mode},
  async preparer(){if(this.mode!=='voix'||this.prete!=null)return;
    if(Native.VoixP){this.prete=false;try{const r=await Native.VoixP.preparer();this.prete=r.prete;this.choix=r.choix||'';this.liste=(r.voix||[]).map((v,i)=>({id:v.id,n:`Voix ${i+1}${ACCENTS[v.pays]?`, ${ACCENTS[v.pays]}`:''}`}))}catch(e){}}
    else if(this.prete=!!window.speechSynthesis)await this.lire()},
  // Navigateur : la liste arrive parfois après coup. Les voix naturelles passent devant.
  async lire(){const s=speechSynthesis,bien=v=>/natural|neural|premium|enhanced|google/i.test(v.name);
    if(!s.getVoices().length)await new Promise(r=>{s.addEventListener?.('voiceschanged',r,{once:true});setTimeout(r,1000)});
    const l=s.getVoices().filter(v=>/^fr/i.test(v.lang)).sort((a,b)=>/FR$/i.test(b.lang)-/FR$/i.test(a.lang)||bien(b)-bien(a));
    this.liste=l.map(v=>({id:v.voiceURI,n:v.name}));this.choix=l.some(v=>v.voiceURI===this.web.etat.id)?this.web.etat.id:l.length?l[0].voiceURI:''},
  async choisir(id){this.choix=id;if(Native.VoixP)await Native.VoixP.choisir({id});else this.web.garder({id})},
  dire(t,suite=false){if(this.mode!=='voix'||!this.prete||!t)return;this.dit=t;Musique.baisse(.5+t.length*.065);
    if(Native.VoixP){Native.VoixP.parler({texte:t,suite}).catch(()=>{});return}
    try{if(!suite)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=1.05;const v=speechSynthesis.getVoices().find(v=>v.voiceURI===this.choix);if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}},
  taire(){if(Native.VoixP&&this.prete)Native.VoixP.taire().catch(()=>{});else try{speechSynthesis.cancel()}catch(e){}},
};
