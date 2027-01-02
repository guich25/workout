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
  eq:{bar:true,dipbars:true,armrest:true},nt:{b:true,w:true,c:true,f:false,h:false,r:true,s:true},pause:60,son:true,voix:true,fav:[],prods:{},prog:{},sem:{},notes:{},cal:null,tests:[],defi:null,mus:false,hors:[],lieux:[],parc:[],fig:null,perso:[],chrono:[],chauf:true,mens:[],exos:[],courses:[],menu:null,ton:'sobre',
  poids:P0.poids?[{d:ymd(),v:P0.poids}]:[],tour:[]});
const Store={
  state:newState(),days:{},mode:'local',synced:false,flou:[],col:null,dirty:new Set(),busy:false,timer:0,onChange(){},
  // Copie illisible : elle est mise de côté, sinon le premier enregistrement l'effacerait.
  load(){let t;try{t=localStorage.getItem(KEY);const r=JSON.parse(t);if(r&&r.state){this.state={...newState(),...r.state};this.days=r.days||{};this.synced=!!r.synced;this.flou=r.flou||[];this.ancien(r.lu)}else this.local()}catch(e){if(t){try{localStorage.setItem(KEY+'.illisible',t)}catch(e){}Sauve.suspendre();this.alerte='Les données de cet appareil sont illisibles. Restaure ta dernière sauvegarde depuis Réglages, « Mes données ».'}}Exos.poser()},
  local(){this.v=(this.v||0)+1;Exos.poser();try{localStorage.setItem(KEY,JSON.stringify({state:this.state,days:this.days,synced:this.synced,flou:this.flou}));this.plein=false}catch(e){this.plein=true}},
  day(d){return this.days[d]||{u:0,done:{}}},
  edit(d,fn){const x=clone(this.day(d));x.done=x.done||{};fn(x);x.quand=this.dater(this.day(d),x);x.u=Date.now();this.days[d]=x;this.mark('d-'+d)},
  // neuf : l'état entier est remplacé, avec son propre passé.
  set(fn,neuf){const x=clone(this.state);fn(x);if(!neuf)noterAvant(this.state,x);x.quand=this.dater(this.vue(this.state),this.vue(x));x.u=Date.now();this.state=x;this.mark('state')},
  mark(k){this.local();Native.later();Sauve.bientot();this.dirty.add(k);clearTimeout(this.timer);this.timer=setTimeout(()=>this.pump(),700)},
  body(k){return k==='state'?this.state:this.days[k.slice(2)]},
  async pump(){
    if(!this.col||!this.ready||this.busy)return;this.busy=true;let fails=0;
    while(this.dirty.size){const k=[...this.dirty][0],b=this.body(k);this.dirty.delete(k);if(!b)continue;
      try{await this.col.doc(k).set(clone(b));this.mode='cloud'}
      catch(e){this.dirty.add(k);this.mode='err';if(e&&(e.code==='unavailable'||e.code==='resource_exhausted')&&fails++<2){await new Promise(r=>setTimeout(r,2500+Math.random()*1500));continue}break}}
    this.busy=false;this.onChange('mode')},
  // Réunir deux versions : chaque valeur a sa clé (« done.b1 », « eau#<heure de saisie> », « poids.2026-12-28 ») et `quand` note la date de son dernier changement ici, suppression comprise. La plus récente l'emporte, clé par clé, même si un appareil a écrasé le compte sans l'avoir relu.
  // Sous la clé « _ » : la version d'avant ces dates, qui vaut pour toutes les clés sans date.
  ENTIER:['rep','org'], // un bloc replacé est désigné par son rang dans la liste : elle ne se mélange pas
  valeurs(o){const m={};for(const f in o){const v=o[f];if(f==='u'||f==='quand'||v===undefined)continue;
      if(!v||typeof v!=='object'||this.ENTIER.includes(f))m[f]=v;
      else if(Array.isArray(v))for(const z of v){let k=f+'#'+(z&&z.at||JSON.stringify(z));while(k in m)k+='#';m[k]=z}
      else for(const c in v)if(v[c]!=null)m[f+'.'+c]=v[c]}
    return m},
  // Même texte quel que soit l'ordre des champs.
  texte:v=>JSON.stringify(v,(k,z)=>z&&typeof z==='object'&&!Array.isArray(z)?Object.fromEntries(Object.entries(z).sort((a,b)=>a[0]<b[0]?-1:1)):z),
  dater(a,x,t=Date.now()){const A=this.valeurs(a),X=this.valeurs(x),q={...(a.quand||{_:a.u||0})};
    for(const k of Object.keys({...A,...X}))if(this.texte(A[k])!==this.texte(X[k]))q[k]=Math.max(t,(q[k]||0)+1);
    return q},
  // Réunis dans l'état : mesures, tests de niveau, progression de chaque exercice et produits à manger. Le reste des réglages suit la version la plus récente, avec son passé.
  PARTS:['poids','tour','mens','tests','cal','prog','prods'],
  vue(s){const o={u:s.u,quand:s.quand,cal:s.cal||{},prog:s.prog||{},prods:s.prods||{}};
    for(const f of['poids','tour'])o[f]=Object.fromEntries((s[f]||[]).map(z=>[z.d,z]));
    for(const f of['mens','tests'])o[f]=Object.fromEntries((s[f]||[]).flatMap(({d,...v})=>Object.keys(v).map(c=>[d+' '+c,v[c]])));
    return o},
  etat(s,o){const x={...s,quand:o.quand,prog:o.prog,prods:o.prods||{},cal:Object.keys(o.cal).length?o.cal:null};
    for(const f of['poids','tour'])x[f]=Object.values(o[f]);
    for(const f of['mens','tests']){const e={};for(const k in o[f]){const[d,c]=k.split(' ');(e[d]=e[d]||{d})[c]=o[f][k]}x[f]=Object.values(e)}
    return x},
  // État enregistré par une version précédente : `lu` était la dernière version commune avec le compte. Ce qui en diffère reste à envoyer. `flou` : ce qu'elle ne suivait pas, réuni sans rien retirer à la première lecture du compte.
  ancien(lu){const s=this.state;if(s.quand)return;
    s.quand=this.dater(this.vue({...s,...lu}),this.vue(s),s.u);this.flou=this.PARTS.filter(f=>!lu||!lu[f])},
  // r : le compte ; l : cet appareil ; fait : le compte décide quand aucune date ne tranche.
  reunir(r,l,fait){const base=fait?r:l,R=this.valeurs(r),L=this.valeurs(l),qr=r.quand||{_:r.u||0},ql=l.quand||{_:l.u||0},V={},q={_:Math.max(qr._,ql._)};
    for(const k of Object.keys({...R,...L,...qr,...ql}).sort()){if(k==='_')continue;
      // Jamais réunis jusqu'ici : rien ne dit qu'une valeur absente a été supprimée, celle qui existe date de sa version. Au premier contact, le programme du compte n'est pas remplacé par un bilan refait ici.
      const c=k.split('.')[0],vague=!this.synced||this.flou.includes(c),a=qr[k]||(vague&&k in R?qr._:0),b=ql[k]||(vague&&k in L?ql._:0),
        compte=!this.synced&&k in R&&(c==='prog'||c==='cal')||(a!==b?a>b:a||qr._===ql._?fait:qr._>ql._),z=compte?R:L;
      if(k in z)V[k]=z[k];if(a||b)q[k]=Math.max(a,b)}
    const x={u:base.u,quand:q};for(const f in base)if(base[f]&&typeof base[f]==='object'&&f!=='quand'&&!this.ENTIER.includes(f))x[f]=Array.isArray(base[f])?[]:{};
    for(const k in V){const[,f,s,c]=k.match(/^(\w+)([.#]?)(.*)$/s);if(!s)x[f]=V[k];else if(s==='#')(x[f]=x[f]||[]).push(V[k]);else(x[f]=x[f]||{})[c]=V[k]}
    const suite=(v,q)=>this.texte(Object.keys({...v,...q}).filter(k=>k!=='_').sort().map(k=>[k,v[k],q[k]||0])),n=suite(V,q);
    // Ni l'une ni l'autre telle quelle : la réunion devient la version la plus récente, à envoyer.
    if(n!==suite(fait?R:L,fait?qr:ql)||r.u===l.u&&n!==suite(R,qr))x.u=Math.max(Date.now(),r.u+1,l.u+1);
    return clone(x)},
  take(docs){
    let ch=false;const seen=new Set(),avant=k=>!this.synced||!this.ready&&this.dirty.has(k);
    for(const s of docs){const r=s.data(),k=s.id;if(!r)continue;seen.add(k);
      if(k==='state'){
        // Premier contact, ou saisie faite avant d'avoir reçu le compte : il fait foi pour les réglages. Sinon le plus récent l'emporte.
        const l=this.state,fait=avant(k)||r.u>l.u;
        if(l.u){const o=this.reunir(this.vue(r),this.vue(l),fait);if(fait||o.u!==l.u)ch=true;this.state=this.etat({...newState(),...clone(fait?r:l),u:o.u},o)}
        else{this.state={...newState(),...clone(r)};ch=true}
        if(r.u<this.state.u)this.dirty.add('state')}
      else if(k.startsWith('d-')){const d=k.slice(2),l=this.days[d];
        if(l&&r.u===l.u&&this.texte(r.quand)===this.texte(l.quand))continue; // même version : tout l'historique n'est pas comparé à chaque lecture
        if(l){const x=this.reunir(r,l,this.synced&&r.u>l.u);if(x.u!==l.u)ch=true;this.days[d]={...x,done:x.done||{}};if(r.u<x.u)this.dirty.add(k)}
        else{this.days[d]=clone(r);ch=true}}}
    if(!this.ready){if(!seen.has('state')&&this.state.u)this.dirty.add('state');for(const d in this.days)if(!seen.has('d-'+d))this.dirty.add('d-'+d)}
    this.ready=this.synced=true;this.flou=[];this.mode='cloud';this.local();if(ch)Native.later();this.onChange(ch?'data':'mode');if(this.dirty.size)this.pump()},
  async connect(){
    if(!window.claude||!claude.use)return;
    try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);const id=db&&user?await user.id():null;if(!id){this.seul=true;return}
      this.col=db.collection('data/users/'+id);
      this.col.onSnapshot(s=>{if(!s.metadata.fromCache)this.take(s.docs)},()=>this.coupure());
    }catch(e){this.coupure()}},
  // Rien ne part vers le compte tant qu'on ne l'a pas relu : nouvel essai de plus en plus espacé.
  coupure(){this.ready=false;this.mode='err';this.onChange('mode');this.delai=Math.min(600,(this.delai||15)*2);setTimeout(()=>this.connect(),this.delai*1000)},
};
