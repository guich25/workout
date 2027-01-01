// Séances : journée adaptée, lieux, exercices exclus, parcours, figures, séances créées et séances chronométrées.

/* ---------- Matériel, lieux et exercices exclus ---------- */
const LIEU0={bar:true,dipbars:true,armrest:true,kb:true,rope:true,banc:true};
// Les gestes qui demandent de la place autour de soi.
const PLACE=['rope','swing','inch','burpee','jack','high','climb'];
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
  const e=EXO[x],ok=z=>!EXO[z].avance&&EXO[z].kind!=='flow'&&possible(z,d)&&!pris.includes(z),K=Object.keys(EXO);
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
// Chaque étape est validée par trois séries propres du nombre demandé. L'ordre et les seuils sont un choix de l'application.
const FIGURES={
  traction:{n:'Traction stricte',g:'tirage',l:[['hang',0,30],['pullup',0,5],['pullup',1,5],['pullup',2,5],['pullup',2,8]]},
  archer:{n:'Pompe archer',g:'poussee',l:[['pushup',0,12],['pushup',1,12],['declin',0,12],['archer',0,8]]},
  pistol:{n:'Pistol squat',g:'jambes',l:[['goblet',0,15],['bulg',0,12],['pistolc',0,10],['pistol',0,5]]},
  poirier:{n:'Équilibre au mur',g:'poussee',l:[['pushup',1,12],['pike',0,10],['pikeup',0,8],['atr',0,30]]},
  equerre:{n:'Tenue en équerre',g:'abdos',l:[['knee',0,12],['lsitg',0,20],['lsitg',0,30],['lsit',0,15]]},
};
const Figure={
  fait:([x,l,n])=>allWork().some(w=>w.x===x&&w.lvl>=l&&!lutte(w.feel)&&(w.sets||[]).filter(v=>v>=n).length>=3),
  // Une étape réussie valide celles d'avant.
  etape(k){const l=FIGURES[k].l;for(let i=l.length-1;i>=0;i--)if(this.fait(l[i]))return i+1;return 0},
  courante(k=S().fig){if(!k||!FIGURES[k])return null;const c=k+'/'+Store.v;if(this.c===c)return this.m;const i=this.etape(k),e=FIGURES[k].l[i];this.c=c;return this.m=e?{k,i,x:e[0],lvl:e[1],but:e[2]}:null},
  // Trois jours par semaine, l'étape prend la place d'un bloc du même groupe.
  poser(d,l){const R=reg(d),c=this.courante(R.fig);if(!c||d<(R.figD||'')||![0,2,4].includes(wd(d))||l.includes(c.x)||real(c.x,d)!==c.x)return l;
    const i=l.findIndex(x=>EXO[x].g===FIGURES[c.k].g),r=[...l];if(i>=0)r[i]=c.x;else if(r.length>1)r[r.length-1]=c.x;else r.push(c.x);return r},
  texte([x,l,n]){const e=EXO[x];return`${e.n}${e.lvls.length>1&&e.lvls[l]!==e.n?`, ${e.lvls[l].replace(/ \(.*/,'').toLowerCase()}`:''} : 3 × ${n}${e.kind==='hold'?' s':''}${e.side?' par côté':''}`},
  // Choisir une figure règle le niveau de l'exercice de l'étape en cours.
  regler(){const c=this.courante();if(!c)return;const p=prog(c.x);if(p.lvl!==c.lvl)Store.set(s=>{s.prog[c.x]={lvl:c.lvl,reps:EXO[c.x].lo,slow:0}})},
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
  unite:(x,n)=>{const e=EXO[x];return x==='rope'?`${n} sauts`:e.kind==='hold'||e.kind==='flow'?`${n} s`:e.side?`${n} par côté`:`${n} répétitions`},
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
