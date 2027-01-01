// Données : copie locale immédiate, puis synchronisation privée par compte quand la page tourne sur claude.ai.
const KEY='workout.v1', P0=window.PROFIL||{};
const pad=n=>String(n).padStart(2,'0');
const ymd=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const dt=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c,12)};
const addD=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return ymd(d)};
const wd=s=>(dt(s).getDay()+6)%7;
const clone=o=>JSON.parse(JSON.stringify(o));
// Réglage propre à cet appareil : ni synchronisé, ni sauvegardé.
const reglage=(cle,d)=>({c:null,
  get etat(){if(!this.c){try{this.c=JSON.parse(localStorage.getItem(cle))}catch(e){}this.c={...d,...this.c}}return this.c},
  garder(o){this.c={...this.etat,...o};try{localStorage.setItem(cle,JSON.stringify(this.c))}catch(e){}},
  oublier(){this.c=null;try{localStorage.removeItem(cle)}catch(e){}}});
const newState=()=>({u:0,startAt:Date.now(),start:ymd(),cycles:[],
  p:{sexe:P0.sexe||'h',age:P0.age||null,taille:P0.taille||null,poids:P0.poids||null,cible:P0.cible||null},
  t:{prot:1.8,eau:2500,crea:5,deficit:300,act:1.5},
  h:{start:540,lunch:750,end:1080},types:['tele','tele','tele','tele','tele','leger','repos'],
  eq:{bar:true,dipbars:true,armrest:true},nt:{b:true,w:true,c:true,f:false,h:false,r:true,s:true},pause:60,son:true,voix:true,fav:[],prog:{},sem:{},notes:{},cal:null,tests:[],defi:null,mus:false,hors:[],lieux:[],parc:[],fig:null,perso:[],chrono:[],chauf:true,mens:[],exos:[],courses:[],menu:null,ton:'sobre',
  poids:P0.poids?[{d:ymd(),v:P0.poids}]:[],tour:[]});
const Store={
  state:newState(),days:{},mode:'local',synced:false,col:null,dirty:new Set(),busy:false,timer:0,onChange(){},
  // Copie illisible : elle est mise de côté, sinon le premier enregistrement l'effacerait.
  load(){let t;try{t=localStorage.getItem(KEY);const r=JSON.parse(t);if(r&&r.state){this.state={...newState(),...r.state};this.days=r.days||{};this.synced=!!r.synced;this.lu=r.lu}else this.local()}catch(e){if(t){try{localStorage.setItem(KEY+'.illisible',t)}catch(e){}Sauve.suspendre();this.alerte='Les données de cet appareil sont illisibles. Restaure ta dernière sauvegarde depuis Profil.'}}Exos.poser()},
  local(){this.v=(this.v||0)+1;Exos.poser();try{localStorage.setItem(KEY,JSON.stringify({state:this.state,days:this.days,synced:this.synced,lu:this.lu}));this.plein=false}catch(e){this.plein=true}},
  day(d){return this.days[d]||{u:0,done:{}}},
  edit(d,fn){const x=clone(this.day(d));x.done=x.done||{};fn(x);x.u=Date.now();this.days[d]=x;this.mark('d-'+d)},
  // neuf : l'état entier est remplacé, avec son propre passé.
  set(fn,neuf){const x=clone(this.state);fn(x);if(!neuf)noterAvant(this.state,x);x.u=Date.now();this.state=x;this.mark('state')},
  mark(k){this.local();Native.later();Sauve.bientot();this.dirty.add(k);clearTimeout(this.timer);this.timer=setTimeout(()=>this.pump(),700)},
  body(k){return k==='state'?this.state:this.days[k.slice(2)]},
  async pump(){
    if(!this.col||!this.ready||this.busy)return;this.busy=true;let fails=0;
    while(this.dirty.size){const k=[...this.dirty][0],b=this.body(k);this.dirty.delete(k);if(!b)continue;
      try{await this.col.doc(k).set(clone(b));if(k==='state'){this.commun(b);this.local()}this.mode='cloud'}
      catch(e){this.dirty.add(k);this.mode='err';if(e&&(e.code==='unavailable'||e.code==='resource_exhausted')&&fails++<2){await new Promise(r=>setTimeout(r,2500+Math.random()*1500));continue}break}}
    this.busy=false;this.onChange('mode')},
  // Mesures de la dernière version commune à l'appareil et au compte : sans elles, une pesée ajoutée ici ressemble à une pesée supprimée ailleurs.
  commun(s){this.lu={u:s.u,poids:s.poids||[],tour:s.tour||[],mens:s.mens||[]}},
  // Une valeur par date ; pour les mensurations, une par date et par mesure, toujours dans le même ordre.
  valeurs:(s,f)=>f==='mens'?(s.mens||[]).flatMap(({d,...o})=>Object.keys(o).sort().filter(k=>o[k]!=null).map(k=>({d,k,v:o[k]}))):s[f]||[],
  mesures(r){const l=this.state,lu=this.lu||{},v=z=>z&&z.v,m={};
    for(const f of['poids','tour','mens']){const[R,L,C]=[r,l,lu].map(s=>new Map(this.valeurs(s,f).map(z=>[z.d+(z.k||''),z])));
      m[f]=[...new Set([...R.keys(),...L.keys()])].sort().map(d=>{const a=R.get(d),b=L.get(d),c=C.get(d);
        // Rien de changé ici : le compte décide, sauf s'il a été écrasé par une version plus ancienne que la commune.
        if(v(b)===v(c))return r.u<lu.u?b||a:a;
        if(v(a)===v(c))return b;
        return this.synced&&r.u<l.u?b||a:a||b}).filter(Boolean)}
    const e={};for(const{d,k,v}of m.mens)(e[d]=e[d]||{d})[k]=v;m.mens=Object.values(e);
    return m},
  take(docs){
    let ch=false;const seen=new Set(),avant=k=>!this.synced||!this.ready&&this.dirty.has(k),neuf=(a=[],b=[])=>[...a,...b.filter(x=>!a.some(y=>JSON.stringify(y)===JSON.stringify(x)))];
    for(const s of docs){const r=s.data(),k=s.id;if(!r)continue;seen.add(k);
      if(k==='state'){
        // Premier contact, ou saisie faite avant d'avoir reçu le compte : il fait foi. Sinon le plus récent l'emporte. Les mesures, elles, sont toujours réunies.
        const l=this.state,base=avant(k)||r.u>l.u?r:l,m=l.u?this.mesures(r):{},plat=(s,f)=>JSON.stringify(this.valeurs(s,f).map(z=>[z.d,z.k,z.v])),autre=Object.keys(m).some(f=>plat(m,f)!==plat(base,f));
        if(base===r||autre){this.state={...newState(),...clone({...base,...m})};if(autre)this.state.u=Math.max(Date.now(),r.u+1,l.u+1);ch=true}
        if(r.u<this.state.u)this.dirty.add('state');
        this.commun(r)}
      else if(k.startsWith('d-')){const d=k.slice(2),l=this.days[d];
        if(l&&avant(k)){this.days[d]={...clone(r),...l,done:{...r.done,...l.done},eau:neuf(r.eau,l.eau),food:neuf(r.food,l.food),glu:neuf(r.glu,l.glu),u:Date.now()};this.dirty.add(k);ch=true}
        else if(!l||r.u>l.u){this.days[d]=clone(r);ch=true}else if(r.u<l.u)this.dirty.add(k)}}
    if(!this.ready){if(!seen.has('state')&&this.state.u)this.dirty.add('state');for(const d in this.days)if(!seen.has('d-'+d))this.dirty.add('d-'+d)}
    this.ready=true;this.synced=true;this.mode='cloud';this.local();if(ch)Native.later();this.onChange(ch?'data':'mode');if(this.dirty.size)this.pump()},
  async connect(){
    if(!window.claude||!claude.use)return;
    try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);const id=db&&user?await user.id():null;if(!id){this.seul=true;return}
      this.col=db.collection('data/users/'+id);
      this.col.onSnapshot(s=>{if(!s.metadata.fromCache)this.take(s.docs)},()=>this.coupure());
    }catch(e){this.coupure()}},
  // Rien ne part vers le compte tant qu'on ne l'a pas relu : nouvel essai de plus en plus espacé.
  coupure(){this.ready=false;this.mode='err';this.onChange('mode');this.delai=Math.min(600,(this.delai||15)*2);setTimeout(()=>this.connect(),this.delai*1000)},
};
