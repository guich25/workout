// Séances : journée adaptée, lieux, exercices exclus, parcours, figures, séances créées et séances chronométrées.

/* ---------- Matériel, lieux et exercices exclus ---------- */
const LIEU0={bar:true,dipbars:true,armrest:true,kb:true,rope:true,banc:true};
// Les gestes qui demandent de la place autour de soi.
const PLACE=['rope','swing','inch','burpee','jack','high','climb','slunge','skier','popsquat','sprint','atr','hspu'];
for(const x in EXO)if(EXO[x].need==='rope'&&x!=='rope')PLACE.push(x);
const Lieu={
  // Lieu d'un jour : choisi pour ce jour, sinon celui réglé pour ce type de journée, sinon le premier.
  liste(d=ymd()){const s=reg(d);return[{n:'Maison',eq:s.eq},...(s.lieux||[])]},
  du(d){const l=this.liste(d),D=Store.day(d),k=D.lieu??(dayType(d)==='bureau'?l.findIndex(x=>x.bureau):-1);return l[k]?k:0},
  eq(d){return{...LIEU0,...this.liste(d)[this.du(d)].eq}},
};
/* ---------- Charges ---------- */
// Kettlebells et haltères, communs à tous les lieux. `eq.kg` est une liste ; une donnée plus ancienne contient un seul poids.
const Charge={
  liste(eq=S().eq){const l=[...new Set([].concat(eq.kg).map(Number).filter(v=>v>0))].sort((a,b)=>a-b);return l.length?l:[15]},
  // Les répétitions de départ des exercices sont prévues pour 15 kg : la charge la plus proche sert de départ.
  depart:l=>l.reduce((a,b)=>Math.abs(b-15)<Math.abs(a-15)?b:a),
  // La progression déjà acquise reste attachée à la charge d'avant le changement.
  regler(s,l){const k=this.depart(this.liste(s.eq));for(const x in s.prog)if(EXO[x]&&EXO[x].kb&&!s.prog[x].kg)s.prog[x].kg=k;s.eq.kg=l},
  ajouter:(l,v)=>[...new Set([...l,Math.round(v*100)/100])].sort((a,b)=>a-b),
  // Progression d'un exercice à la charge kg, sinon à celle proposée. o : semaine adaptée. Une charge qui n'est plus là laisse sa place à la plus proche en dessous ; plus lourd que prévu, on repart du bas de la fourchette.
  prog(x,kg,o={}){const e=EXO[x],p=prog(x),s={...p,lvl:o.niveau??p.lvl,reps:o.repetitions??p.reps};if(!e.kb)return s;
    const l=this.liste(),de=o.kg||p.kg||this.depart(l),k=kg||l.filter(v=>v<=de).pop()||l[0];return{...s,kg:k,...(k>de?{reps:Math.min(e.lo,s.reps),slow:0}:{})}},
  // Blocs d'un même exercice par charge, la plus lourde d'abord ; 0 : charge inconnue, ou exercice sans charge.
  groupes(W){const o={};for(const w of W)(o[w.kg||0]=o[w.kg||0]||[]).push(w);return Object.entries(o).map(([k,l])=>[+k,l]).sort((a,b)=>b[0]-a[0])},
  texte:(x,kg)=>!EXO[x].kb?'':kg?`, ${num(kg)} kg`:', charge inconnue',
  puces:(l,a)=>l.length?`<div class="chips kgs" role="group" aria-label="Tes charges">${l.map(v=>`<button type="button" ${a} data-v="${v}" aria-label="Retirer ${num(v)} kg">${num(v)} kg${App.ico('x')}</button>`).join('')}</div>`:'',
};
const BANC=['declin','pistolc','pikeup','bulg'];
// Un exercice est possible si le lieu a son matériel et s'il n'est pas exclu.
const orig=x=>EXO[x].base||x;
function possible(x,d=ymd()){const e=EXO[x],q=Lieu.eq(d),R=reg(d);return!(R.exos||[]).some(p=>p.id===x&&p.off)&&!(R.hors||[]).includes(x)&&!(e.need&&q[e.need]===false)&&!(e.kb&&q.kb===false)&&!(x==='rope'&&q.rope===false)&&!(BANC.includes(orig(x))&&q.banc===false)&&!(e.bruit&&q.calme)&&!(PLACE.includes(orig(x))&&q.petit)}
// Remplaçant : la variante prévue, puis le même groupe et le même muscle, puis le même groupe, sinon la mobilité. Sans bruit de préférence.
function real(x,d=ymd(),pris=[]){const vu=[];let y=x;while(y&&!vu.includes(y)){if(possible(y,d)&&!pris.includes(y))return y;vu.push(y);y=EXO[y].alt}
  const e=EXO[x],ok=z=>!EXO[z].avance&&!EXO[z].choix&&EXO[z].kind!=='flow'&&possible(z,d)&&!pris.includes(z),K=Object.keys(EXO);
  const L=K.filter(ok).sort((a,b)=>!!EXO[a].bruit-!!EXO[b].bruit);
  return L.find(z=>EXO[z].g===e.g&&EXO[z].mus===e.mus)||L.find(z=>e.mus&&EXO[z].mus===e.mus)||L.find(z=>EXO[z].g===e.g)||'mob'}

/* ---------- Adapter la journée ---------- */
// ad : bruit, seul (sans matériel), place, sans [zones], dif (-1, 0, 1), tour (autre séance)
const Adapte={
  de:d=>Store.day(d).ad||{},
  actif(d){const a=this.de(d);return!!(a.bruit||a.seul||a.place||(a.sans||[]).length||a.dif||a.tour)},
  va(d,x){const a=this.de(d),e=EXO[x];return!(a.bruit&&e.bruit||a.seul&&(e.kb||e.need||x==='rope')||a.place&&PLACE.includes(orig(x))||(a.sans||[]).includes(e.g))},
  // Autre séance : un autre exercice du même groupe, dans l'ordre de la banque.
  autre(d,x){const t=this.de(d).tour||0,e=EXO[x];if(!t||e.kind==='flow')return x;const l=Object.keys(EXO).filter(y=>EXO[y].g===e.g&&EXO[y].kind!=='flow'&&!EXO[y].avance&&real(y,d)===y);return l.length?l[(Math.max(0,l.indexOf(x))+t)%l.length]:x},
  dose(d,r){const k=this.de(d).dif;if(!k)return r;if(r.on){const n=Math.max(3,r.sets+(k>0?2:-2));return{...r,sets:n,sec:n*(r.on+r.off)-r.off}}
    if(r.e.kind==='flow')return r;const e=r.e,v=Math.max(e.kind==='hold'?5:1,Math.round(r.reps*(k>0?1.2:.75))),n=k<0?Math.max(1,r.sets-1):r.sets,u=e.kind==='hold'?v:v*r.one;
    return{...r,reps:v,sets:n,sec:n*r.side*u+n*(r.side-1)*10+(n-1)*r.rest}},
};

/* ---------- Parcours ---------- */
const Parcours={
  // Le parcours choisi vaut à partir de sa date : les jours passés gardent le leur.
  du(d){return((S().parc||[]).filter(p=>p.d<=d&&PARCOURS[p.k]).pop()||{k:'equilibre'}).k},
  // Blocs par jour de télétravail, choisis au bilan de départ.
  nb(d){return((S().parc||[]).filter(p=>p.d<=d).pop()||{}).nb||5},
  semaine(d){return PARCOURS[this.du(d)].w||WEEK},
  choisir(k,nb=this.nb(ymd())){const d=ymd();Store.set(s=>{s.parc=[...(s.parc||[]).filter(p=>p.d<d),{d,k,nb}]})},
};

/* ---------- Figures ---------- */
// Chaque étape est validée par trois séries propres du nombre demandé. L'ordre et les seuils sont un choix de l'application. inv : tête en bas.
const FIGURES={
  traction:{n:'Traction stricte',g:'tirage',l:[['hang',0,30],['pullup',0,5],['pullup',1,5],['pullup',2,5],['pullup',2,8]]},
  archer:{n:'Pompe archer',g:'poussee',l:[['pushup',0,12],['pushup',1,12],['declin',0,12],['archer',0,8]]},
  pistol:{n:'Pistol squat',g:'jambes',l:[['goblet',0,15],['bulg',0,12],['pistolc',0,10],['pistol',0,5]]},
  poirier:{n:'Équilibre au mur',g:'poussee',inv:1,l:[['pushup',1,12],['pike',0,10],['pikeup',0,8],['atr',0,30]]},
  mains:{n:'Pompes sur les mains contre un mur',g:'poussee',inv:1,l:[['pike',0,10],['pikeup',0,8],['atr',0,30],['hspu',0,3],['hspu',0,8]]},
  equerre:{n:'Tenue en équerre',g:'abdos',l:[['knee',0,12],['lsitg',0,20],['lsitg',0,30],['lsit',0,15]]},
};
const Figure={
  MAX:3,LEGERE:1, // séances par semaine, et en semaine allégée
  reussi:([x,l,n],w)=>!w.tps&&w.x===x&&w.lvl>=l&&!lutte(w.feel)&&(w.sets||[]).filter(v=>v>=n).length>=3,
  // av : seulement ce qui était fait avant ce jour. Une étape validée ne change donc ni les jours passés, ni la journée en cours.
  fait(e,av){return allWork().some(w=>(!av||w.d<av)&&this.reussi(e,w))},
  // Une étape réussie valide celles d'avant.
  etape(k,av){return this.garde(`${k} ${av}`,()=>{const l=FIGURES[k].l;for(let i=l.length-1;i>=0;i--)if(this.fait(l[i],av))return i+1;return 0})},
  courante(k=S().fig,av){if(!k||!FIGURES[k])return null;const i=this.etape(k,av),e=FIGURES[k].l[i];return e?{k,i,x:e[0],lvl:e[1],but:e[2]}:null},
  // Calculs gardés jusqu'au prochain enregistrement.
  garde(cle,f){const m=this.m,j=ymd();if(!m||m.v!==Store.v||m.t!==TRY||m.j!==j)this.m={v:Store.v,t:TRY,j,o:{}};const o=this.m.o;return cle in o?o[cle]:o[cle]=f()},

  /* Placement : le premier jour possible de la semaine, puis jamais deux jours de suite. Un jour ne dépend que de lui et des jours d'avant : changer demain ne déplace rien hier. */
  // Exercice de l'étape placée le jour d, ou null. `D.fig` : réponse gardée dès le premier bloc fait, 0 pour « aucune ».
  du(d){return this.garde(d,()=>{const D=Store.day(d),R=reg(d);if(D.fig!=null)return D.fig||null;if(!R.fig||d<(R.figD||''))return null;
    const c=this.courante(R.fig,d),l=prevus(d),V=iaDu(d);if(!c)return null;
    if(V||this.ancien(d))return l.includes(c.x)?c.x:null;
    if(D.court||Orga.dur(d)||R.medic&&FIGURES[c.k].inv||!possible(c.x,d)||gene(d,c.x)||!Adapte.va(d,c.x)||!l.some(x=>EXO[x].g===EXO[c.x].g)||this.du(addD(d,-1)))return null;
    let n=0;for(let j=mondayOf(d);j<d;j=addD(j,1))if(this.du(j))n++;return n<((weekNo(d)-1)%4===3?this.LEGERE:this.MAX)?c.x:null})},
  // L'étape prend la place d'un bloc du même groupe, du même muscle si possible, et passe en premier. Une semaine adaptée garde son ordre.
  poser(d,l){const x=this.du(d);if(!x||iaDu(d)||this.ancien(d))return l;
    const g=l.filter(y=>EXO[y].g===EXO[x].g),y=g.find(y=>y===x)||g.find(y=>EXO[y].mus===EXO[x].mus)||g[0];return y?[x,...l.filter(z=>z!==y)]:l},
  // Jusqu'à la version 0.18, l'étape revenait toujours lundi, mercredi et vendredi : les jours d'avant `figR` gardent cette règle.
  ancien:d=>!!reg(d).fig&&d<(S().figR||'9'),
  poserAncien(d,l){const R=reg(d),c=this.courante(R.fig,d);if(!c||d<(R.figD||'')||![0,2,4].includes(wd(d))||l.includes(c.x)||real(c.x,d)!==c.x)return l;
    const i=l.findIndex(x=>EXO[x].g===FIGURES[c.k].g),r=[...l];if(i>=0)r[i]=c.x;else if(r.length>1)r[r.length-1]=c.x;else r.push(c.x);return r},
  passer(){if(S().fig&&!S().figR){const d=ymd();Store.set(s=>{s.figR=this.touche(d)?addD(d,1):d})}},
  // Jour dont un bloc est fait, passé, déplacé ou remplacé : ses blocs sont désignés par leur rang, la liste ne doit plus bouger.
  touche(d){const D=Store.day(d);return[D.done,D.skip,D.shift,D.swap,(D.org||{}).t].some(o=>Object.keys(o||{}).some(k=>/^b\d/.test(k)))},
  // Jours à figer avant de commencer une figure : { jour: étape en place, ou 0 }. Les autres se recalculent.
  figer(){const o={},t=ymd();for(const d in Store.days)if(d>=t)o[d]=this.touche(d)?this.du(d)||0:null;return o},

  // Après la fin du travail, la figure commence demain.
  debut:()=>addD(ymd(),nowM()>S().h.end?1:0),
  commencer(k){const f=this.figer(),d=this.debut();for(const j in f)if((Store.day(j).fig??null)!==f[j])Store.edit(j,D=>{if(f[j]==null)delete D.fig;else D.fig=f[j]});
    Store.set(s=>{s.fig=k;s.figD=d;s.figR=s.figR||ymd()});this.regler()},
  // La journée commencée se termine comme prévu ; les étapes validées viennent de l'historique, elles restent.
  arreter(){const t=ymd();for(const d in Store.days)if(d>=t&&Store.day(d).fig!=null&&!(d===t&&Object.keys(Store.day(d).done).some(k=>/^b\d/.test(k))))Store.edit(d,D=>{delete D.fig});Store.set(s=>{s.fig=null})},
  // Ce que donnerait la figure k, sans rien enregistrer : [jour, exercice remplacé] sur sept jours.
  essai(k){const o=Store.state,v=Store.v,J=Store.days,d=ymd(),avant=i=>blocs(addD(d,i)),A=[0,1,2,3,4,5,6].map(avant),f=this.figer();
    Store.days={...J};for(const j in f){Store.days[j]={...J[j]};if(f[j]==null)delete Store.days[j].fig;else Store.days[j].fig=f[j]}
    Store.state={...o,fig:k,figD:this.debut(),figR:o.figR||d};Store.v=(v||0)+1e6;try{return this.jours().map(j=>{const i=Math.round((dt(j)-dt(d))/864e5),B=avant(i);return[j,A[i].find(x=>!B.includes(x))||null]})}finally{Store.state=o;Store.v=v;Store.days=J}},
  jours(de=ymd(),n=7){return Array.from({length:n},(_,i)=>addD(de,i)).filter(d=>this.du(d)&&!Store.day(d).done['b0'])},
  // Prochain jour où la figure revient, en toutes lettres.
  prochain(){const c=this.courante(),d=c&&this.jours(ymd(),14).find(j=>this.du(j)===c.x);return d?d===ymd()?'aujourd’hui':d===addD(ymd(),1)?'demain':fr(d,{weekday:'long',day:'numeric',month:'long'}):null},

  // Après une séance de x, notée w, de dose r : étape validée, ou ce qu'il manque. avant : `suivi()` pris juste avant d'enregistrer.
  suivi(){const k=S().fig;return k&&FIGURES[k]?{k,n:this.etape(k)}:null},
  suite(avant,x,w,r){if(!avant)return null;const{k,n}=avant,m=this.etape(k),e=FIGURES[k].l[n];if(m>n)return{ok:1,k,n:m};return e&&e[0]===x?{k,n,manque:this.manque(e,w,r)}:null},
  gagne(avant){const s=this.suite(avant);return s?` Étape ${s.n} sur ${FIGURES[s.k].l.length} validée.`:''},
  manque([x,l,n],w,r){const e=EXO[x],u=e.kind==='hold'?' s':' répétitions',b=w.sets.filter(v=>v>=n).length;
    if(w.lvl<l)return`Cette étape se valide avec la variante « ${e.lvls[l].toLowerCase()} ».`;
    if(b>=3)return'Tes trois séries y sont. Il reste à les refaire sans lutter.';
    return`${b?`${b} série${b>1?'s':''} sur 3`:'Aucune série'} à ${n}${u}${e.side?' par côté':''}. ${r.sets<3?`La dose du jour n’en prévoit que ${r.sets} : l’étape se valide avec trois.`:r.reps<n?`La dose du jour est de ${r.reps} : elle monte quand une séance se passe bien.`:`Il en manque ${3-b}.`}`},
  texte([x,l,n]){const e=EXO[x];return`${e.n}${e.lvls.length>1&&e.lvls[l]!==e.n?`, ${e.lvls[l].replace(/ \(.*/,'').toLowerCase()}`:''} : 3 × ${n}${e.kind==='hold'?' s':''}${e.side?' par côté':''}`},
  // Choisir une figure règle le niveau de l'exercice de l'étape en cours.
  regler(){const c=this.courante();if(!c)return;const p=prog(c.x);if(p.lvl!==c.lvl)Store.set(s=>{s.prog[c.x]={lvl:c.lvl,reps:EXO[c.x].lo,slow:0}})},
  // Étape réussie : si la suivante est une variante plus dure du même exercice, la progression y passe.
  monter(x,w,nx){const c=w.feel&&this.courante(),s=c&&c.x===x&&this.reussi([x,c.lvl,c.but],w)&&FIGURES[c.k].l[c.i+1];return s&&s[0]===x&&nx.lvl<s[1]?{...nx,lvl:s[1],reps:EXO[x].lo,slow:0}:nx},
};

/* ---------- Séances contre la montre ---------- */
// Quantités fixes, pour comparer un temps à l'autre. n : répétitions, secondes pour une tenue, sauts pour la corde.
const CIRCUITS={
  etages:{n:'Quatre étages',d:'Kettlebell et poids du corps',t:4,l:[['swing',15],['pushup',10],['goblet',10],['climb',20]]},
  descente:{n:'La descente',d:'Poids du corps, avec sauts',t:1,l:[10,8,6,4,2].flatMap(n=>[['burpee',n],['jsquat',n]])},
  silence:{n:'Sans un bruit',d:'Au tapis, sans matériel ni saut',t:4,l:[['pushup',8],['bridge',15],['legraise',10],['deadbug',10]]},
  corde:{n:'Corde et kettlebell',d:'Souffle et jambes',t:5,l:[['rope',100],['goblet',10],['row',8]]},
  barre:{n:'Barre et barres',d:'À la chaise romaine',t:5,l:[['pullup',4],['dips',6],['knee',8]]},
};
const VERSIONS=[['Découverte',.6],['Normale',1],['Renforcée',1.4]];
const Circuit={
  tout(){return{...CIRCUITS,...Object.fromEntries((S().perso||[]).filter(p=>p.c).map(p=>['p'+p.id,{n:p.n,d:'Ta séance',t:p.t||3,l:p.l.map(q=>[q.x,q.n||10]),perso:p.id}]))}},
  // Suite d'exercices dosée ; un exercice impossible ici est remplacé.
  etapes(k,v=1){const c=this.tout()[k],o=[];for(let t=0;t<c.t;t++)for(const[x,n]of c.l){const y=real(x);o.push({x:y,t,n:Math.max(1,Math.round(n*(c.perso?1:VERSIONS[v][1])))})}return o},
  remplace(k){return[...new Set(this.tout()[k].l.map(q=>q[0]))].filter(x=>real(x)!==x)},
  temps(k,v){return(S().chrono||[]).filter(c=>c.k===k&&c.v===v)},
  record(k,v){const l=this.temps(k,v);return l.length?l.reduce((a,b)=>b.s<a.s?b:a):null},
  unite:(x,n)=>{const e=EXO[x];return e.need==='rope'?`${n} sauts`:e.kind==='hold'||e.kind==='flow'?`${n} s`:e.side?`${n} par côté`:`${n} répétitions`},
};
const mmss=s=>`${Math.floor(s/60)}:${pad(Math.floor(s%60))}`;
const Chrono=(()=>{
  const el=document.getElementById('player');let C=null,raf=0;
  const ecart=()=>{const b=C.best&&C.best.sp&&C.best.sp[C.i-1];return b==null||!C.i?null:C.sp[C.i-1]-b};
  function open(k,v){const c=Circuit.tout()[k];if(!c)return;C={k,v,c,l:Circuit.etapes(k,v),i:-1,s:0,run:true,last:performance.now(),t:8,sp:[],best:Circuit.record(k,v),d:ymd()};
    Native.awake(true);el.hidden=false;document.body.classList.add('lock');Voix.preparer().then(()=>{if(C&&C.i<0)Voix.dire(`${c.n}. Prépare ${EXO[C.l[0].x].n}.`)});draw();boucle()}
  const cours=()=>C.l[Math.max(0,C.i)];
  function boucle(){cancelAnimationFrame(raf);const f=()=>{if(!C||C.fin)return;const n=performance.now(),dt=Math.min(1.5,(n-C.last)/1000);C.last=n;
      if(C.run){if(C.i<0){C.t-=dt;if(C.t<=0){C.i=0;C.deb=0;Player.bip(880,200);dire();draw()}}else C.s+=dt;C.a=(C.a||0)+dt}
      peindre();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
  function dire(){const q=cours();Voix.dire(`${EXO[q.x].n}, ${Circuit.unite(q.x,q.n).replace(/ s$/,' secondes')}`)}
  function draw(){const q=cours(),e=EXO[q.x],r=C.r=rx(q.x),nx=C.l[C.i+1],pre=C.i<0;
    el.className='pl-'+(pre?'prep':'work');
    el.innerHTML=`<header><button class="ib" data-c="close" aria-label="Quitter la séance">${App.ico('x')}</button><div><strong>${App.esc(C.c.n)}</strong><span>${C.c.t>1?`Tour ${q.t+1} sur ${C.c.t}`:`Exercice ${Math.max(0,C.i)+1} sur ${C.l.length}`}</span></div><span class="ib"></span></header>
      <div class="dots">${C.l.map((_,i)=>`<i class="${i<C.i?'on':i===C.i?'cur':''}"></i>`).join('')}</div>
      <div class="stage">${FIG.tag(r.pose,0,'pf')}</div>
      <div class="read"><div class="big" id="chr"></div><div class="cue">${e.n}</div><p class="chq">${Circuit.unite(q.x,q.n)}${r.kg?`, ${num(r.kg)} kg`:''}</p><p class="tip" id="che">${pre?'À ton rythme, sans pause imposée. La technique passe avant le temps.':ecart()!=null?`${mmss(Math.abs(ecart()))} ${ecart()<=0?'d’avance sur':'de retard sur'} ton record`:nx?`Ensuite : ${EXO[nx.x].n.toLowerCase()}, ${Circuit.unite(nx.x,nx.n)}`:'Dernier exercice'}</p></div>
      <footer><button class="ib" data-c="back" aria-label="Exercice précédent" ${C.i<1?'disabled':''}>${App.ico('prev')}</button><button class="go" data-c="next">${pre?'Partir':nx?'Fait, suivant':'Terminer'}</button><button class="ib" data-c="pause" aria-label="${C.run?'Pause':'Reprendre'}">${App.ico(C.run?'pause':'next')}</button></footer>`;peindre()}
  function peindre(){const b=document.getElementById('chr');if(!b)return;const t=C.i<0?`${Math.ceil(C.t)}<small>s</small>`:mmss(C.s);if(b.innerHTML!==t)b.innerHTML=t;
    const c=el.querySelector('.pf');if(c&&(C.run||!c.dataset.ok)){const q=Player.sample(C.r,C.a||0,{boucle:1}),m=typeof P3!=='undefined'&&P3[C.r.pose]||0;FIG.draw(c,C.r.pose,q.t,{...FIG.live(C.r.pose,q),pad:.84,up:.02,mir:!!m.alt&&q.rep%2===1});c.dataset.ok=1}}
  function suivant(){if(C.i<0){C.t=0;return}C.sp[C.i]=C.s;if(C.i===C.l.length-1)return fini();C.i++;Player.bip(760,90);draw();dire()}
  function fini(){C.fin=true;cancelAnimationFrame(raf);const s=Math.round(C.s*10)/10,b=C.best,rec=!b||s<b.s;Player.bip(880,250);
    Store.set(z=>{z.chrono=[...(z.chrono||[]),{k:C.k,v:C.v,d:C.d,s,sp:C.sp.map(x=>Math.round(x*10)/10)}].slice(-200)});
    // Chaque exercice compte dans le suivi des muscles et des totaux ; la corde et les intervalles sont notés en secondes.
    const T={};C.l.forEach((q,i)=>{const z=T[q.x]=T[q.x]||{sets:[],sec:0},u=C.sp[i]-(C.sp[i-1]||0);z.sec+=u;z.sets.push(EXO[q.x].kind==='interval'?Math.max(1,Math.round(u)):q.n)});
    const at=Date.now();Object.entries(T).forEach(([x,z],i)=>{saveWork(C.d,'x'+(at+i),x,z.sets,null,z.sec)});
    Voix.dire(rec&&b?'Nouveau record !':ton('fin'));
    el.className='pl-end';el.innerHTML=`<header><button class="ib" data-c="close" aria-label="Fermer">${App.ico('x')}</button><div><strong>${App.esc(C.c.n)}</strong><span>${C.c.perso?'':VERSIONS[C.v][0]}</span></div><span class="ib"></span></header>
      <div class="stage">${FIG.tag(cours().x?rx(cours().x).pose:'reach',0)}</div><div class="read"><div class="big">${mmss(s)}</div><div class="cue">${!b?'Premier temps enregistré':rec?`Record battu de ${mmss(b.s-s)}`:`${mmss(s-b.s)} de plus que ton record`}</div><p class="tip">${C.c.t>1?'Tours : '+Array.from({length:C.c.t},(_,t)=>{const n=C.c.l.length;return mmss(C.sp[(t+1)*n-1]-(t?C.sp[t*n-1]:0))}).join(', ')+'.':''} Séance ajoutée à ta journée.</p></div><footer>${S().chauf===false?'':'<button class="ch2" data-c="calme">Retour au calme</button>'}<button class="go" data-c="close">Terminé</button></footer>`;FIG.stills()}
  function fermer(){Native.awake(false);Voix.taire();cancelAnimationFrame(raf);C=null;el.hidden=true;document.body.classList.remove('lock');App.render()}
  function back(){if(!C)return;if(C.fin||C.i<0||C.ask)return fermer();C.ask=1;C.run=false;draw();App.toast('Touche encore la croix pour quitter sans enregistrer.');setTimeout(()=>{if(C)C.ask=0},4000)}
  el.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b||!C)return;const a=b.dataset.c;
    if(a==='close')back();if(a==='next'){C.run=true;C.last=performance.now();suivant()}
    if(a==='back'&&C.i>0){C.i--;C.sp.length=C.i;draw()}
    if(a==='pause'){C.run=!C.run;C.last=performance.now();draw()}
    if(a==='calme'){const d=C.d;fermer();Player.open(d,'x'+Date.now(),'calme')}});
  document.addEventListener('visibilitychange',()=>{if(C&&!C.fin&&!document.hidden){const n=performance.now();if(C.run&&C.i>=0)C.s+=Math.max(0,(n-C.last)/1000);C.last=n}});
  return{open,back,_plus(n){if(C)C.s+=n},get on(){return!!C},get etat(){return C}};
})();

/* ---------- Séances au temps ---------- */
const enMin=s=>s<60?`${s} s`:`${Math.floor(s/60)} min${s%60?` ${pad(s%60)}`:''}`;
// Une séance au temps a des blocs : b [{n, l:[{x, cote}]}], cote « d », « g » ou absent. En secondes : on, travail ; off, repos ; pause, repos après un bloc, qui remplace off. t : tours.
const AuTemps={
  BORNES:{on:[5,600],off:[0,300],pause:[0,600],t:[1,20]},BLOCS:20,EXOS:60,DUREES:[0,5,10,15,20,25,30,35,40,45,50,55,60,75,90,105,120,150,180,240,300,600],
  valide(p){const B=p&&p.b;return!!p&&Number.isFinite(p.id)&&typeof p.n==='string'&&Object.entries(this.BORNES).every(([k,[a,b]])=>Number.isInteger(p[k])&&p[k]>=a&&p[k]<=b)&&Array.isArray(B)&&B.length>0&&B.length<=this.BLOCS&&
    B.every(b=>b&&typeof b.n==='string'&&Array.isArray(b.l)&&b.l.length>0&&b.l.every(q=>q&&Object.hasOwn(EXO,q.x)&&EXO[q.x].kind!=='flow'&&[undefined,'d','g'].includes(q.cote)))&&B.reduce((n,b)=>n+b.l.length,0)<=this.EXOS},
  de(id){return(S().perso||[]).find(p=>p.id===id&&this.valide(p))||null},
  // Un exercice d'un seul côté commence à droite ; remis une seconde fois, il passe à gauche.
  ligne(x,A){if(!EXO[x].side)return{x};const a=A.b.flatMap(b=>b.l).filter(q=>q.x===x).pop();return{x,cote:a&&a.cote==='d'?'g':'d'}},
  neuve(l=[]){const A={on:40,off:20,pause:20,t:1,b:[{n:'',l:[]}]};for(const q of l)if(EXO[q.x].kind!=='flow')A.b[0].l.push(this.ligne(q.x,A));return A},
  // Le dernier repos ne compte pas : la séance finit avec le dernier exercice.
  etapes(p){const o=[];for(let t=0;t<p.t;t++)p.b.forEach((b,i)=>b.l.forEach((q,j)=>{o.push({k:'work',dur:p.on,x:q.x,cote:q.cote||'',b:i,t,deb:!j});const r=j<b.l.length-1?p.off:p.pause;if(r)o.push({k:'rest',dur:r,b:i,t})}));
    if(o.length&&o[o.length-1].k==='rest')o.pop();return o},
  exos:p=>[...new Set(p.b.flatMap(b=>b.l.map(q=>q.x)))],
  duree(p){return this.etapes(p).reduce((a,s)=>a+s.dur,0)},
  bloc:(b,i)=>b.n||`Bloc ${i+1}`,
  resume(p){const n=p.b.reduce((a,b)=>a+b.l.length,0),u=(k,m)=>`${k} ${m}${k>1?'s':''}`;return[enMin(this.duree(p)),p.b.length>1&&u(p.b.length,'bloc'),u(n,'exercice'),p.t>1&&u(p.t,'tour')].filter(Boolean).join(', ')},
  // Exercices impossibles ce jour-là : la séance les garde, on prévient seulement.
  alerte(p,d){const l=this.exos(p).filter(x=>!possible(x,d)||gene(d,x)).map(x=>EXO[x].n.toLowerCase());return l.length?`Ton matériel, tes exclusions ou ta gêne du jour ne vont pas avec : ${l.join(', ')}. Rien n’est remplacé, passe ce que tu ne peux pas faire.`:''},
  prevus(p){return this.etapes(p).filter(s=>s.k==='work').map(s=>({x:s.x,s:s.dur}))},
  // faits : [{x, s}]. Une ligne par exercice, sans ressenti ni charge (elle n'est pas demandée), et une pour la séance, qui coche l'action du jour.
  noter(d,id,p,faits,sec,at=dateDe(d,id)){const T={};for(const f of faits)(T[f.x]=T[f.x]||[]).push(f.s);
    Object.entries(T).forEach(([x,tps],i)=>{const k='x'+(at+i);saveWork(d,k,x,EXO[x].kind==='reps'?[]:tps,null,tps.reduce((a,b)=>a+b,0),at);Store.edit(d,D=>{Object.assign(D.done[k],{tps,par:id,side:1,ry:null,kg:undefined})})});
    Store.edit(d,D=>{D.done[id]={at,sea:p.id,n:p.n,sec:Math.round(sec)};if(D.skip)delete D.skip[id]})},
};
const Guide=(()=>{
  const el=document.getElementById('player');let G=null,raf=0;
  const cur=()=>G.l[G.i],suiv=()=>G.l.slice(G.i+1).find(s=>s.k==='work'),nom=s=>EXO[s.x].n+(s.cote?`, côté ${s.cote==='g'?'gauche':'droit'}`:''),
    ou=s=>`${G.p.b.length>1?`Bloc ${s.b+1} sur ${G.p.b.length}${G.p.b[s.b].n?`, ${G.p.b[s.b].n}`:''}`:G.p.b[0].n||`Exercice ${G.l.slice(0,G.l.indexOf(s)+1).filter(q=>q.k==='work'&&q.t===s.t).length} sur ${G.p.b[0].l.length}`}${G.p.t>1?`. Tour ${s.t+1} sur ${G.p.t}`:''}`;
  function open(p,d=ymd(),id='t'+Date.now()){if(!AuTemps.valide(p))return;G={p,d,id,l:[{k:'prep',dur:8},...AuTemps.etapes(p)],i:0,el:0,s:0,run:true,last:performance.now(),fait:{}};
    Native.awake(true);el.hidden=false;document.body.classList.add('lock');Voix.preparer().then(()=>{if(G&&!G.i&&G.el<2)dire()});draw();boucle()}
  // Le reste d'une étape passe à la suivante : la séance dure exactement le temps annoncé.
  function avance(dt){while(G&&!G.fin&&dt>0){const r=Math.min(dt,cur().dur-G.el);G.el+=r;if(G.i)G.s+=r;dt-=r;if(G.el>cur().dur-1e-6)aller(G.i+1)}}
  function boucle(){cancelAnimationFrame(raf);const f=()=>{if(!G||G.fin)return;const n=performance.now(),dt=Math.min(1.5,(n-G.last)/1000);G.last=n;if(G.run)avance(dt);if(!G||G.fin)return;peindre();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
  const note=()=>{if(cur().k==='work')G.fait[G.i]=Math.round(Math.min(G.el,cur().dur))};
  const faits=()=>Object.entries(G.fait).filter(([,s])=>s>0).map(([i,s])=>({x:G.l[i].x,s}));
  function aller(n){note();G.i=n;G.el=0;G.tick=-1;if(n>=G.l.length)return fini();const w=cur().k==='work';Player.bip(w?880:440,180);navigator.vibrate?.(w?[80,60,80]:200);draw();dire()}
  // Revient au début de l'exercice, ou au précédent si on vient de commencer.
  function recule(){let n=G.i;if(cur().k!=='work'||G.el<=2){const a=G.l.findLastIndex((s,i)=>i<G.i&&s.k==='work');if(a>=0)n=a}for(const k in G.fait)if(k>=n)delete G.fait[k];G.i=n;G.el=0;G.tick=-1;draw();dire()}
  function dire(){if(!G.run)return;const s=cur(),n=suiv();Voix.dire(s.k==='prep'?`${G.p.n}. Prépare-toi : ${nom(n)}.`:s.k==='rest'?`Repos, ${s.dur} secondes. Ensuite, ${nom(n)}.`:`${s.deb&&G.p.b.length>1&&G.p.b[s.b].n?`${G.p.b[s.b].n}. `:''}${nom(s)}.`)}
  function draw(){
    if(G.ask)return quitter();const s=cur(),n=suiv(),v=s.k==='work'?s:n,r=G.r=rx(v.x,G.d),rep=s.k==='rest',pre=s.k==='prep',al=pre?AuTemps.alerte(G.p,G.d):'',q=EXO[v.x].cue[v.t%EXO[v.x].cue.length];
    el.className=`sn gd pl-${s.k}${rep?' lg':''}${G.run?'':' pz'}`;
    el.innerHTML=`<header><button class="ib" data-g="close" aria-label="Quitter la séance">${App.ico('x')}</button><div><strong>${App.esc(G.p.n)}</strong><span>${App.esc(ou(v))}</span></div></header>
      ${rep?`<div class="vide"><i id="niv"></i><div id="big" class="big"></div></div><div class="read"><div class="ens"><div><span>Repos. Ensuite</span><h2>${nom(n)}</h2><p>${q}.</p></div>${FIG.tag(r.pose,0,'pf')}</div></div>`
      :`<i id="niv"></i><div class="stage">${FIG.tag(r.pose,0,'pf')}</div><div class="read"><div class="cue">${nom(v)}</div><div class="cpt"><div id="big" class="big"></div><span>s</span></div><p class="tip">${pre?al||'Prépare-toi.':n?`Ensuite : ${nom(n).toLowerCase()}${G.l[G.i+1].k==='rest'?`, après ${enMin(G.l[G.i+1].dur)} de repos`:''}`:'Dernier exercice'}</p></div>`}
      <footer><button class="ib" data-g="back" aria-label="Revenir en arrière" ${pre?'disabled':''}>${App.ico('prev')}</button><button class="go" data-g="${pre?'next':'pause'}">${pre?'Commencer':G.run?'Pause':'Reprendre'}</button><button class="ib" data-g="next" aria-label="${rep?'Passer le repos':'Passer l’exercice'}" ${pre?'disabled':''}>${App.ico('next')}</button></footer>`;peindre()}
  function peindre(){const big=document.getElementById('big'),niv=document.getElementById('niv');if(!big||G.ask)return;const s=cur(),w=s.k==='work',left=Math.max(0,s.dur-G.el),c=Math.ceil(left),txt=c>=60||s.k==='rest'?mmss(c):String(c),n=suiv(),direct=n&&G.l[G.i+1]===n,calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
    if(G.run&&c!==G.tick){if(c<=3&&c>0)Player.bip(520,70);const t=w&&direct?c===6&&s.dur>=15?`Ensuite, ${nom(n)}.`:'':c===10&&s.dur>=20?w?ton('dix'):'Dix secondes.':'';if(t)Voix.dire(t)}G.tick=c;
    if(big.textContent!==txt){const a=big.dataset.l;big.textContent=txt;if(a!=txt.length){big.dataset.l=txt.length;big.style.transform='';const k=big.clientWidth/big.scrollWidth;if(k<1)big.style.transform=`scale(${k})`}}
    niv.style.transform=`translateY(${100*(1-left/s.dur)*(niv.parentNode===el?.6:1)}%)`;
    const f=el.querySelector('.pf');if(f&&(G.run||!f.dataset.ok)){const p=G.r.pose,m=typeof P3!=='undefined'&&P3[p]||0,cote=(w?s:n).cote,q=Player.sample(G.r,G.el,{boucle:1,fixe:!w});if(calme){q.t=q.tl=Math.round(q.t);q.br=.3}
      FIG.draw(f,p,q.t,{...FIG.live(p,q,{e:w?G.el/s.dur:0,fx:w?1:.35}),pad:.84,up:.02,cote:!!cote,mir:cote?cote==='g'!==!!m.gauche:!!m.alt&&q.rep%2===1});f.dataset.ok=1}}
  const fin=(h,t,b)=>{const X=[...new Set(faits().map(f=>f.x))];el.className='sn pl-end';el.innerHTML=`<header><button class="ib" data-g="close" aria-label="${G.fin?'Fermer':'Revenir à la séance'}">${App.ico('x')}</button><div><strong>${App.esc(G.p.n)}</strong></div></header><div class="stage">${Muscle.corps(Muscle.poids(X),Muscle.dos(X),'','Muscles travaillés')||FIG.tag(rx(X[0]).pose,0)}</div><div class="fin"><h2 class="gros">${h}</h2><p>${t}</p>${b}</div>`;Muscle.peindre(el,G.fin?600:0)};
  const bilan=()=>{const F=faits();return`${enMin(F.reduce((a,f)=>a+f.s,0))} de travail, ${F.length} passage${F.length>1?'s':''} sur ${G.l.filter(s=>s.k==='work').length}.`};
  function quitter(){fin('Arrêter ici ?',bilan(),'<button class="go" data-g="garder">Enregistrer et quitter</button><button class="gh" data-g="reprendre">Reprendre la séance</button><button class="gh" data-g="jeter">Quitter sans enregistrer</button>')}
  function garder(){AuTemps.noter(G.d,G.id,G.p,faits(),G.s)}
  function fini(){if(!faits().length){fermer();return App.toast('Aucun exercice fait : rien n’est enregistré.')}
    G.fin=true;cancelAnimationFrame(raf);garder();Player.bip(880,250);navigator.vibrate?.([120,80,240]);Voix.dire(ton('fin'));
    fin('Séance terminée',`${bilan()} Ajoutée à ta journée.`,`<button class="go" data-g="close">Terminé</button>${S().chauf===false?'':'<button class="gh" data-g="calme">Retour au calme</button>'}`)}
  function fermer(){Native.awake(false);Voix.taire();cancelAnimationFrame(raf);G=null;el.hidden=true;document.body.classList.remove('lock');App.render()}
  // La croix et le bouton retour d'Android mettent en pause et demandent quoi garder ; un second appui revient à la séance.
  function back(){if(!G)return;if(G.fin)return fermer();if(G.ask){G.ask=0;return draw()}note();if(!faits().length)return fermer();G.ask=1;G.run=false;Voix.taire();draw()}
  el.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b||!G)return;const a=b.dataset.g;
    if(a==='close')back();else if(a==='next')aller(G.i+1);else if(a==='back')recule();
    else if(a==='pause'||a==='reprendre'){G.ask=0;G.run=!G.run;G.last=performance.now();if(!G.run)Voix.taire();draw()}
    else if(a==='garder'){garder();fermer();App.toast('Ce que tu as fait est enregistré.')}else if(a==='jeter')fermer();
    else if(a==='calme'){const d=G.d;fermer();Player.open(d,'x'+Date.now(),'calme')}});
  // Écran quitté : le repos continue, un exercice attend ton retour.
  document.addEventListener('visibilitychange',()=>{if(!G||G.fin)return;if(document.hidden){G.parti=Date.now();return}const g=(Date.now()-(G.parti||Date.now()))/1000;G.last=performance.now();if(!G.run)return;if(cur().k==='rest')avance(Math.max(0,Math.min(g,cur().dur-G.el-.01)));else if(g>2){G.run=false;draw()}});
  return{open,back,_avance(s){if(G)avance(s)},get on(){return!!G},get etat(){return G}};
})();
