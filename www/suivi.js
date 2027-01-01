// Suivi du corps et motivation : récupération par muscle, défis, photos, musique.

/* ---------- Récupération ---------- */
// Estimation tirée du temps passé et du travail noté, pas une mesure. 24 h, plus 6 h par série principale, 12 h si la séance était difficile ou pas terminée, 72 h au plus.
const Recup={
  poids(w){const e=EXO[w.x],n=e.kind==='interval'?w.sets.reduce((a,b)=>a+b,0)/180:w.sets.filter(v=>v>0).length*(w.side>1?1:1);return n},
  etat(now=Date.now()){const o={};
    for(const w of allWork()){const e=EXO[w.x];if(!e||e.kind==='flow')continue;const at=w.at||+dt(w.d),h=(now-at)/36e5;if(h<0||h>72)continue;const p=typeof P3!=='undefined'&&P3[(e.poses||[])[w.lvl]||e.pose];if(!p)continue;const n=this.poids(w);
      for(const[l,k]of[[p.m,1],[p.s,.4]])for(const q of l||[]){const m=q.split('.')[0],need=Math.min(72,(24+6*n+(lutte(w.feel)?12:0))*(k<1?.6:1)),v=1-h/need;if(v>0&&v>(o[m]?o[m].v:0))o[m]={v,h:Math.ceil(need-h)}}}
    return o},
};

/* ---------- Défis ---------- */
const DEFIS={pushup:{n:'Pompes d’affilée',u:'pompes',p:[10,20,30,40,50]},pullup:{n:'Tractions d’affilée',u:'tractions',p:[1,3,5,8,12]},dips:{n:'Dips d’affilée',u:'dips',p:[5,10,15,20,30]},plank:{n:'Gainage sans pause',u:'s de gainage',p:[60,90,120,180,240]},corde:{n:'Corde sans pause',u:'s de corde',p:[60,120,180,300,600]}};
const Defi={
  // Record : meilleur test, ou meilleure série faite dans la variante complète.
  record(k){const x=k==='corde'?'rope':k,E=EXO[x],bas=E.kind!=='interval'&&E.lvls.length>1?1:0;return Math.max(0,...(S().tests||[]).map(t=>t[k]||0),...allWork().filter(w=>w.x===x&&w.lvl>=bas).flatMap(w=>w.sets))},
  paliers(k){const r=this.record(k);return DEFIS[k].p.filter(v=>r>=v).length},
  niveau(){return 1+Object.keys(DEFIS).reduce((a,k)=>a+this.paliers(k),0)},
  // Trois séances en boucle : beaucoup de séries légères, moyennes, puis peu de séries proches du maximum. Une répétition de plus par semaine entre deux tests.
  SEANCES:[[5,.5],[4,.65],[3,.8]],
  seance(x,d){const f=reg(d).defi;if(!f||(f.k==='corde'?'rope':f.k)!==x||d<f.d)return null;const m=Previ.tests(f.k).pop();if(!m||this.record(f.k)>=f.but)return null;
    const n=allWork().filter(w=>w.x===x&&w.d>=f.d&&w.d<d).length,[s,p]=this.SEANCES[n%3],hold=EXO[x].kind!=='reps',sem=Math.max(0,Math.min(3,Math.floor((dt(d)-dt(m.d))/6048e5)));
    const q=m[f.k]*p;return{sets:s,reps:hold?Math.max(10,Math.round(q*(1+.03*sem)/5)*5):Math.max(1,Math.round(q)+(q>=4?sem:0)),n:n%3}},
  delai(k,but){const t=Previ.test(k);if(!t.taux)return null;const q=but/t.cur-1,s=v=>v>.0005?Math.ceil(q/v):null;return[s(t.taux[1]),s(t.taux[0])]},
};

/* ---------- Photos ---------- */
// Rangées dans IndexedDB, sur l'appareil seulement. Jamais dans la sauvegarde ni dans le récap.
const Photos={VUES:{face:'Face',profil:'Profil',dos:'Dos'},url:{},
  base(){return this._b||(this._b=new Promise((r,j)=>{const q=indexedDB.open('workout-photos',1);q.onupgradeneeded=()=>q.result.createObjectStore('p',{keyPath:'id',autoIncrement:true});q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}))},
  async op(mode,fn){const b=await this.base();return new Promise((r,j)=>{const t=b.transaction('p',mode),q=fn(t.objectStore('p'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)})},
  async liste(){return(await this.op('readonly',s=>s.getAll())).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.id-b.id)},
  // Réduite à 1 280 px : la position et les autres données cachées du fichier d'origine disparaissent.
  async ajouter(f,d,v){const i=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));if(!b)throw Error('image');return this.op('readwrite',s=>s.add({d,v,b}))},
  async oter(id){if(this.url[id]){URL.revokeObjectURL(this.url[id]);delete this.url[id]}return this.op('readwrite',s=>s.delete(id))},
  async vider(){await this.op('readwrite',s=>s.clear());for(const id in this.url)URL.revokeObjectURL(this.url[id]);this.url={}},
  src(p){return this.url[p.id]||(this.url[p.id]=URL.createObjectURL(p.b))},
};

/* ---------- Musique ---------- */
// Boucle jouée par le téléphone, sans fichier : le tempo tombe juste sur les répétitions ou sur les sauts.
const Musique={ac:null,k:null,ACC:[[57,60,64],[53,57,60],[48,55,64],[55,59,62]],
  get on(){return S().son&&!!S().mus},
  // battements par seconde pour l'étape en cours
  battue(s,r){if(s.k==='rest'||s.k==='prep')return{b:60/84,doux:1};if(s.jump&&r.e.bpm)return{b:60/(r.e.bpm*r.cadence(s.set))};
    const ph=s.k==='work'?r.ph:s.jump?r.e.ph:null;if(!ph)return{b:60/84,doux:s.flow?1:0};const one=ph.reduce((a,p)=>a+p[1],0)/(s.jump?r.cadence(s.set):1);let n=1;for(let i=1;i<=24;i++)if(Math.abs(60*i/one-112)<Math.abs(60*n/one-112))n=i;return{b:one/n}},
  bruit(){if(this._n)return this._n;const a=this.ac,b=a.createBuffer(1,a.sampleRate*.2,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return this._n=b},
  note(t,f,l,v,type='triangle',fin){const a=this.ac,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(fin)o.frequency.exponentialRampToValueAtTime(fin,t+l*.7);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(g).connect(this.bus);o.start(t);o.stop(t+l+.02)},
  coup(t,l,v,hz){const a=this.ac,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.bruit();f.type='highpass';f.frequency.value=hz;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+l);s.connect(f).connect(g).connect(this.bus);s.start(t);s.stop(t+l)},
  joue(n,t,b,doux){const h=m=>440*2**((m-69)/12),c=this.ACC[Math.floor(n/4)%4],q=n%4;
    if(q===0)for(const m of c)this.note(t,h(m+12),b*3.6,doux?.05:.035,'sine');
    if(doux){if(q%2===0)this.coup(t,.05,.025,7000);return}
    this.note(t,150,.22,.5,'sine',46);this.coup(t+b/2,.05,.06,8000);if(q%2)this.coup(t,.13,.13,1800);
    this.note(t+(q===3?b/2:0),h(c[0]-12),b*.45,.2);this.note(t+b/2,h(c[n%3]+12),b*.3,.06)},
  // appelée à chaque image : prépare les battements des 150 prochaines millisecondes
  suit(cle,el,s,r){if(!this.on)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!this.ac){this.ac=new A();this.bus=this.ac.createGain();this.bus.gain.value=.55;const c=this.ac.createDynamicsCompressor();this.bus.connect(c).connect(this.ac.destination)}
      if(this.ac.state==='suspended')this.ac.resume();const{b,doux}=this.battue(s,r);if(this.k!==cle){this.k=cle;this.n=Math.ceil(el/b-.02)}
      while(this.n*b<el+.15&&this.n*b<s.dur-.01){const t=this.ac.currentTime+Math.max(0,this.n*b-el);this.joue(this.n,t,b,doux);this.n++}}catch(e){this.err=e}},
  // baisse pendant une consigne parlée
  baisse(sec){if(!this.ac)return;const g=this.bus.gain,t=this.ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.16,t,.04);g.setTargetAtTime(.55,t+sec,.2)},
  stop(){this.k=null;if(this.ac)this.ac.suspend().catch(()=>{})},
};
