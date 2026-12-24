// Écrans et interactions.
const IC={x:'M6 6l12 12M18 6L6 18',check:'M5 12.500l4.500 4.500L19 7.500',minus:'M6 12h12',plus:'M6 12h12M12 6v12',next:'M6 5l9 7-9 7zM18 5v14',prev:'M18 5l-9 7 9 7zM6 5v14',son:'M4 9.500h3l5-4v13l-5-4H4zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',mute:'M4 9.500h3l5-4v13l-5-4H4zM16 9.500l5 5M21 9.500l-5 5',voix:'M4 5h16v11h-9l-4.500 4v-4H4zM8 9.500h8M8 12.500h5',star:'M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z',
 jour:'M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800M12 8.500a3.500 3.500 0 1 0 0 7a3.500 3.500 0 0 0 0-7',plan:'M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4',nutri:'M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 12.500V21M17 21v-8c-2 0-3-2-3-5s1.500-5 3-5z',prog:'M4 19h16M6 15l4-4.500 3.500 3L19 7',moi:'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6',
 water:'M12 3.500c3.500 4.200 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0c0-3 2-5.800 5.500-10z',food:'M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 12.500V21M17 21v-8c-2 0-3-2-3-5s1.500-5 3-5z',crea:'M8 3h8M9.500 3v5L5 18.500Q4.500 21 7 21h10q2.500 0 2-2.500L14.500 8V3M7.500 15h9',habit:'M5 5h14v14H5zM9 12l2.200 2.200L15.500 10',work:'M9.500 8.500C7.500 3.500 16.500 3.500 14.500 8.500M12 8.500a6 6 0 1 0 0 12a6 6 0 0 0 0-12'};
const ico=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hm=m=>{m=((m%1440)+1440)%1440;return`${pad(Math.floor(m/60))}:${pad(m%60)}`};
const toMin=v=>{const[a,b]=v.split(':');return+a*60+ +b};
const kg=v=>v==null?'–':num(v.toFixed(1));
const fr=(d,o)=>dt(d).toLocaleDateString('fr-FR',o);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const nowM=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const App=(()=>{
const $=s=>document.querySelector(s),view=$('#view'),sheet=$('#sheet');
const TABS=[['jour','Aujourd’hui'],['plan','Programme'],['nutri','Nutrition'],['prog','Progrès'],['moi','Profil']];
let tab='jour',sel=ymd(),month=ymd().slice(0,7),today=ymd(),sig='',sheetCtx=null;
const ready=()=>{const p=S().p;return p.poids&&p.taille&&p.age};

function toast(t,undoFn){const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>${undoFn?'<button>Annuler</button>':''}`;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',4500);if(undoFn)e.querySelector('button').onclick=()=>{undoFn();e.className='';render()}}

/* ---------- Aujourd'hui ---------- */
const state=(s,d)=>s.done?'done':s.skip?'skip':d<today?'miss':d>today?'fut':s.pre?'pre':s.time<nowM()-90?'late':s.time<=nowM()?'now':'fut';
function row(s,d){const st=state(s,d),lab={late:'À rattraper',now:'Maintenant',skip:'Passé',pre:'Avant ton départ',miss:'Non fait'}[st]||'';
  return `<li class="row ${st} t-${s.type}"><time>${hm(s.time)}</time><button class="open" data-a="slot" data-id="${s.id}" data-d="${d}"><i>${ico(s.type)}</i><span><b>${s.t}</b><small>${lab?`<em>${lab}</em> `:''}${doneText(s)||s.s}</small></span></button><button class="chk" data-a="chk" data-id="${s.id}" data-d="${d}" aria-pressed="${!!s.done}" aria-label="${s.done?'Décocher':'Cocher'} ${s.t}" ${d>today?'disabled':''}>${ico('check')}</button></li>`}
function doneText(s){const x=s.done;if(!x)return'';if(x.x){const e=EXO[x.x];return e.kind==='reps'?`${x.sets.join(', ')} répétitions${x.side>1?' par côté':''}`:`${mins(x.sec)} min`}if(s.type==='food')return`${Math.round(x.g||0)} g de protéines`;return''}
function ring(r,l,v,u,c){return `<div class="stat"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/><circle class="${c}" cx="40" cy="40" r="34" pathLength="100" style="stroke-dashoffset:${100-100*Math.min(1,r)}"/></svg><b>${v}</b><span>${l}</span><small>${u}</small></div>`}
function pick(p){const n=nowM(),o=p.filter(s=>!s.done&&!s.skip&&!s.pre),past=o.filter(s=>s.time<=n);return past.filter(s=>s.time>n-90).pop()||past.filter(s=>s.type==='work').pop()||o.find(s=>s.time>n)||past.pop()}
function hero(p){
  const s=pick(p),w=weekNo(today),ph=phaseOf(w);
  const top=`<header class="top"><strong>${cap(fr(today,{weekday:'long',day:'numeric',month:'long'}))}</strong><span>Semaine ${w}, ${ph.n.toLowerCase()}</span></header>`;
  if(!s){const tm=plan(addD(today,1)),f=tm.find(z=>z.type==='work');
    const nb=score(today);
    return `<section class="hero">${top}<div class="hb"><div class="pic">${FIG.tag('reach',0,'anim')}</div><div class="ht"><p>${nb.of?'Journée bouclée':'Tu démarres demain'}</p><h1>${f?`${f.t} demain à ${hm(f.time)}`:'Repos demain'}</h1><div class="act">${S().cal?`<button class="go" data-a="slot" data-id="b0" data-d="${today}" ${p.some(z=>z.id==='b0')?'':'hidden'}>Faire un bloc maintenant</button>`:`<button class="go" data-a="cal">Faire le test de départ</button>`}</div></div></div></section>`}
  const n=nowM(),dl=s.time-n,when=dl>0?(dl<60?`Dans ${dl} min`:`À ${hm(s.time)}`):dl>-90?'Maintenant':'À rattraper',T=totals(today);
  if(s.type==='work')vus[s.r.pose]=s.r;const pic=s.type==='work'?FIG.tag(s.r.pose,0,'anim'):s.type==='water'||s.type==='crea'?SCENE.water(Math.min(1,.25+T.eau/S().t.eau*.75)):s.type==='food'?SCENE.food():s.k==='desk'?SCENE.desk():s.k==='walk'?FIG.tag('reach',0,'anim'):SCENE.scale();
  const spec=s.type==='work'?(s.r.on?`<dl><div><dt>Tours</dt><dd>${s.r.sets}</dd></div><div><dt>Saute</dt><dd>${s.r.on} s</dd></div><div><dt>Repos</dt><dd>${s.r.off} s</dd></div></dl>`:s.r.e.kind==='flow'?`<dl><div><dt>Mouvements</dt><dd>${s.r.sets}</dd></div><div><dt>Durée</dt><dd>${mins(s.r.sec)} min</dd></div></dl>`:`<dl><div><dt>Séries</dt><dd>${s.r.sets}</dd></div><div><dt>${s.r.ph?(s.r.side>1?'Par côté':'Répétitions'):'Tenue'}</dt><dd>${s.r.reps}${s.r.ph?'':' s'}</dd></div><div><dt>Repos</dt><dd>${s.r.rest} s</dd></div></dl>`):`<p class="sub">${s.s}</p>`;
  return `<section class="hero">${top}<div class="hb"><div class="pic">${pic}</div><div class="ht"><p>${when}</p><h1>${s.t}</h1>${spec}${s.r&&s.r.ph?`<p class="sub">Rythme ${s.r.ry?'':': '}${tempoText(s.r)}</p>`:''}<div class="act">${s.type==='work'?`<button class="go" data-a="start" data-id="${s.id}" data-d="${today}">Commencer</button>`:`<button class="go" data-a="chk" data-id="${s.id}" data-d="${today}">C’est fait</button>`}<button class="gh" data-a="later" data-id="${s.id}" data-d="${today}" data-m="30">Dans 30 min</button></div></div></div></section>`}
function vJour(){
  const p=plan(today),T=totals(today),sc=score(today),g=protT(),t=S().t,grp=[['Matin',0,S().h.lunch-20],['Après-midi',S().h.lunch-20,S().h.end-20],['Soir',S().h.end-20,1e4]];
  return hero(p)+`<div class="wrap"><section class="stats" aria-label="Bilan du jour">${ring(sc.r,'Actions',`${sc.n}/${sc.of}`,'cochées','c1')}${ring(T.eau/t.eau,'Eau',num(T.eau/1000)+' L',`sur ${num(t.eau/1000)} L`,'c2')}${ring(g?T.prot/g:0,'Protéines',T.prot+' g',g?`sur ${g} g`:'à régler','c3')}</section>
  ${S().cal?'':`<button class="note" data-a="cal"><b>Règle le programme à ton niveau</b><span>Je ne connais pas encore tes maximums. Un test de 10 minutes ajuste pompes, tractions, dips et gainage.</span></button>`}
  ${Native.on&&Native.perm!=='granted'?`<button class="note" data-a="ask"><b>Active les rappels</b><span>Android a besoin de ton accord pour t’avertir à l’heure de chaque action.</span></button>`:''}
  ${wd(today)===6&&!(S().sem||{})[addD(today,1)]&&S().start<=today?`<button class="note" data-a="ai"><b>Prépare la semaine prochaine</b><span>Copie ton récap dans ton IA, puis colle sa réponse pour adapter ton programme.</span></button>`:''}
  ${rapide(p)}
  ${formeCard(p)}
  ${typeBar(today)}
  <div class="days">${grp.map(([n,a,b])=>{const l=p.filter(s=>s.time>=a&&s.time<b);return l.length?`<section><h2>${n}</h2><ol class="tl">${l.map(s=>row(s,today)).join('')}</ol></section>`:''}).join('')}</div></div>`}
// Raccourcis du jour : séance courte, journée chargée, pause debout quand elle est due.
function rapide(p){const c=!!Store.day(today).court,n=nowM(),{start:a,end:z}=S().h,due=n>a&&n<z&&S().nt.s!==false&&assis()>=(S().pause||60);
  return `<div class="act raps"><button class="gh" data-a="eclair">J’ai 5 minutes</button><button class="gh" data-a="court" aria-pressed="${c}">Journée chargée</button></div>${c?'<p class="hint">Programme réduit à deux blocs de force, deux séries au plus. Eau, créatine et repas ne changent pas.</p>':''}
  ${due?`<div class="note"><b>Lève-toi 2 minutes</b><span>Aucune pause notée depuis ${assis()} min.</span><button class="gh" data-a="pause">C’est fait</button></div>`:''}`}
// minutes écoulées depuis la dernière action qui met debout
function assis(){const D=Store.day(today),n=nowM(),{start:a,lunch:l}=S().h,m=t=>{const x=new Date(t);return x.getHours()*60+x.getMinutes()},v=[a,...(D.pause||[]).map(m),...Object.entries(D.done||{}).filter(([k,x])=>x.x||k==='desk'||k==='walk').map(([k,x])=>m(x.at)+(k==='desk'?45:0))];if(n>=l)v.push(Math.min(n,l+45));return n-Math.max(...v.filter(x=>x<=n+45))}
let formeOuv=false;
function formeCard(p){const D=Store.day(today),mal=D.mal||[],ch=p.filter(s=>s.gene),chg=[...ch.map(s=>`${EXO[s.x].n.toLowerCase()} à la place de ${EXO[s.de].n.toLowerCase()}`),...(D.court?[]:blocs(today).filter((x,i)=>gene(today,x)&&!p.some(s=>s.id==='b'+i)).map(x=>`sans ${EXO[x].n.toLowerCase()}`))];
  if(D.som!=null&&!formeOuv)return `<button class="note" data-a="forme"><b>Sommeil ${SOMMEIL[D.som].toLowerCase()}${mal.length?`, gêne : ${mal.map(z=>ZONES[z].toLowerCase()).join(', ')}`:', aucune gêne'}</b><span>${[D.som===0?'Une série de moins par exercice aujourd’hui.':'',chg.length?cap(chg.join(', '))+'.':''].filter(Boolean).join(' ')||'Programme inchangé. Touche pour modifier.'}</span></button>`;
  return `<section class="card forme"><h2>Comment tu te sens ?</h2><p class="lab" id="lsom">Ton sommeil</p><div class="seg three" role="group" aria-labelledby="lsom">${[2,1,0].map(i=>`<button data-a="som" data-k="${i}" aria-pressed="${D.som===i}">${SOMMEIL[i]}</button>`).join('')}</div>
  <p class="lab" id="lmal">Une gêne quelque part ?</p><div class="chips" role="group" aria-labelledby="lmal">${Object.entries(ZONES).map(([k,v])=>`<button data-a="mal" data-k="${k}" aria-pressed="${mal.includes(k)}">${v}</button>`).join('')}</div>${mal.length?`<p class="hint">${chg.length?cap(chg.join(', '))+'. ':'Aucun bloc à changer. '}C’est un choix prudent, pas un avis médical. En cas de douleur vive ou qui dure, ne t’entraîne pas dessus et consulte.</p>`:''}${D.som!=null?'<div class="act"><button class="gh" data-a="formeok">Terminé</button></div>':''}</section>`}
let EC={min:5,calme:false,seul:false,tour:0};
function eclairSheet(){const l=Eclair.propose(EC.min,EC),tot=l.reduce((a,p)=>a+p.r.sec+20,0);EC.l=l;
  open(`<h2>J’ai ${EC.min} minutes</h2><div class="seg" role="group" aria-label="Temps disponible">${[3,5,10,15].map(m=>`<button data-a="ecmin" data-k="${m}" aria-pressed="${EC.min===m}">${m} min</button>`).join('')}</div>
  <div class="chips"><button data-a="ecopt" data-k="calme" aria-pressed="${EC.calme}">Sans saut ni bruit</button><button data-a="ecopt" data-k="seul" aria-pressed="${EC.seul}">Sans matériel</button></div>
  ${l.length?`<ol class="ecl">${l.map(p=>`<li>${FIG.tag(p.r.pose,EXO[p.x].st??(p.x==='rope'?.3:.75))}<span><b>${EXO[p.x].n}</b><small>${rxText(p.r)}, ${mins(p.r.sec)} min</small><small>${p.why}</small></span></li>`).join('')}</ol><p class="hint">Environ ${mins(tot)} min. Les muscles les plus reposés passent en premier. Un bloc déjà prévu aujourd’hui sera coché.</p><div class="act stick"><button class="go" data-a="ecgo">Commencer</button><button class="gh" data-a="ecautre">Autre proposition</button></div>`:'<p>Rien ne tient dans ce temps avec ces choix. Ajoute quelques minutes ou enlève un filtre.</p>'}`)}
/* ---------- Semaine avec une IA ---------- */
let loop=null,answer='';
const loops=()=>{const m=mondayOf(today);return[[addD(m,-7),m],[m,addD(m,7)]]};
function curLoop(){const l=loops();if(loop==null)loop=wd(today)<=1&&S().start<l[0][1]&&!(S().sem||{})[l[0][1]]?0:1;return l[loop]}
const sd=(d,o={day:'numeric',month:'long'})=>fr(d,o);
function aiCard(){const m=mondayOf(today),n=addD(m,7),s=S().sem||{},l=[m,n].filter(k=>s[k]);
  return `<section class="card ai"><h2>Adapter avec ton IA</h2><p>Copie le récap de ta semaine dans l’IA de ton choix, puis colle sa réponse ici. Rien ne change sans ton accord.</p><div class="act"><button class="go" data-a="ai">Préparer la semaine</button></div>${l.map(k=>`<div class="line set"><span><b>Semaine du ${sd(k)} adaptée</b><small>Validée le ${new Date(s[k].at).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}</small></span><button class="gh" data-a="aiview" data-m="${k}">Voir</button></div>`).join('')}</section>`}
function aiSheet(){const[a,b]=curLoop(),L=loops();
  open(`<h2>Préparer la semaine du ${sd(b)}</h2>${S().start<L[0][1]?`<div class="seg two2" role="group" aria-label="Semaine à préparer">${L.map((x,i)=>`<button data-a="ailoop" data-i="${i}" aria-pressed="${i===loop}">${i?'Semaine prochaine':'Cette semaine'}</button>`).join('')}</div>`:''}
  <h3>Copie ton récap</h3><p class="hint">Il couvre la semaine du ${sd(a)}${a===mondayOf(today)&&wd(today)<5?', encore en cours':''}.</p>
  <label class="fd"><span>Ton commentaire : fatigue, douleur, contraintes à venir</span><textarea id="ainote" rows="3" maxlength="1500" data-m="${a}">${esc((S().notes||{})[a]||'')}</textarea></label>
  <label class="sw"><input type="checkbox" id="aiperso" ${S().aiPerso!==false?'checked':''}><span><b>Inclure mon profil et mes mesures</b><small>Âge, taille, poids et tour de taille partiront dans l’IA où tu colles le récap</small></span></label>
  <div class="act"><button class="go" data-a="aicopy">Copier le récap</button>${Native.on?'<button class="gh" data-a="aishare">Partager</button>':''}</div>
  <details id="aiprev"><summary>Voir ce qui sera copié</summary><pre id="aitxt"></pre></details>
  <h3>Colle la réponse de l’IA</h3><textarea id="aians" rows="5" aria-label="Réponse de l’IA" placeholder="Colle ici toute la réponse">${esc(answer)}</textarea><div id="aierr" role="alert"></div>
  <div class="act"><button class="go" data-a="airead">Vérifier la réponse</button></div>`,{ai:1})}
const aiText=()=>{const[a,b]=curLoop();return Coach.recap(a,b,{note:document.getElementById('ainote')?.value??(S().notes||{})[a],perso:document.getElementById('aiperso')?.checked!==false})};
function keepNote(){const t=document.getElementById('ainote');if(!t)return;const p=document.getElementById('aiperso').checked;if(((S().notes||{})[t.dataset.m]||'')!==t.value||(S().aiPerso!==false)!==p)Store.set(s=>{s.notes={...s.notes,[t.dataset.m]:t.value};s.aiPerso=p});const q=document.getElementById('aians');if(q)answer=q.value}
let prop=null;
function aiDiff(mon,r,done){
  const A=k=>blocs(addD(mon,k)),B=k=>withOv(mon,r.ov,()=>blocs(addD(mon,k))),nm=x=>EXO[x].n,used=new Set();let base;
  // Pour une semaine déjà adaptée, « avant » est le programme de base.
  const before=f=>withOv(mon,done?null:ovOf(mon),f);base=JOURS.map((_,k)=>before(()=>A(k)));const next=JOURS.map((_,k)=>B(k));next.flat().concat(base.flat()).forEach(x=>used.add(x));
  const days=JOURS.map((j,k)=>{const same=base[k].join()===next[k].join(),gone=base[k].filter(x=>!next[k].includes(x));return`<li class="${same?'same':''}"><b>${cap(j)}</b><span>${next[k].map(x=>base[k].includes(x)?nm(x):`<ins>${nm(x)}</ins>`).join(', ')||'Aucun bloc'}${gone.length?`<br><del>${gone.map(nm).join(', ')}</del>`:''}</span></li>`}).join('');
  const ex=[...used].filter(x=>Coach.lim(x)&&next.flat().includes(x)).map(x=>{const f=q=>q.on?`${q.on} s / ${q.off} s`:`${rxText(q)}, repos ${q.rest} s${q.ry?`, rythme ${q.ry.n.toLowerCase()}`:''}`,g=q=>EXO[x].lvls.length>1&&!q.on?`${q.name}, `:'',a=before(()=>rx(x,mon)),b=withOv(mon,r.ov,()=>rx(x,mon)),ta=g(a)+f(a),tb=g(b)+f(b);return[ta===tb,`<li class="${ta===tb?'same':''}"><b>${nm(x)}</b><span>${ta===tb?tb:`<del>${ta}</del><br><ins>${tb}</ins>`}</span></li>`]}).sort((a,b)=>a[0]-b[0]).map(z=>z[1]).join('');
  const LA=before(()=>load(mon)),LB=load(mon,r.ov);
  open(`<h2>Semaine du ${sd(mon)}</h2>${done?'':'<p>Voici ce que propose ton IA. Rien n’est encore appliqué.</p>'}
  ${(r.warn||[]).length?`<div class="err"><b>À vérifier avant d’accepter</b><ul>${r.warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div>`:''}
  ${r.ov.bilan?`<h3>Son bilan</h3><p>${esc(r.ov.bilan)}</p>`:''}${r.ov.conseils&&r.ov.conseils.length?`<h3>Ses conseils</h3><ul class="cues">${r.ov.conseils.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}
  <h3>Tes journées</h3><ul class="diff">${days}</ul>${r.ov.j.some(x=>!x)?'<p class="hint">Les jours passés, ou déjà entamés, ne changent pas.</p>':''}
  <h3>Tes séries</h3><ul class="diff">${ex}</ul>
  <h3>Séries par muscle</h3><ul class="diff">${Object.keys(MUS).map(k=>`<li class="${LA[k]===LB[k]?'same':''}"><b>${MUS[k]}</b><span>${LA[k]===LB[k]?LB[k]:`<del>${LA[k]}</del> <ins>${LB[k]}</ins>`}</span></li>`).join('')}</ul>
  <div class="act stick">${done?`<button class="gh" data-a="aidrop" data-m="${mon}">Revenir au programme de base</button>`:'<button class="go" data-a="aiok">Appliquer</button><button class="gh" data-a="ai">Refuser</button>'}</div>`)}

const typeBar=d=>`<div class="seg" role="group" aria-label="Type de journée">${Object.entries(TYPES).map(([k,v])=>`<button data-a="type" data-d="${d}" data-k="${k}" aria-pressed="${dayType(d)===k}">${v}</button>`).join('')}</div>`;

/* ---------- Programme ---------- */
function vPlan(){
  const w=weekNo(today),m0=dt(month+'-01'),first=addD(month+'-01',-wd(month+'-01')),last=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate(),n=Math.ceil((wd(month+'-01')+last)/7)*7,start=S().start;
  let c='';for(let i=0;i<n;i++){const d=addD(first,i),out=d.slice(0,7)!==month,r=d<=today&&d>=start?score(d).r:0;c+=`<button data-a="sel" data-d="${d}" class="${out?'out ':''}${d===today?'tod ':''}${d===sel?'sel':''}" aria-label="${fr(d,{weekday:'long',day:'numeric',month:'long'})}${r?', '+Math.round(r*100)+' % fait':''}"><i style="height:${Math.round(r*100)}%"></i><b>${+d.slice(8)}</b></button>`}
  const p=plan(sel),mv=sel>=start?p:p.filter(s=>s.done);
  return `<header class="head"><h1>Programme</h1><p>12 semaines, ${w>12?'cycle terminé, tu continues sur la dernière phase':`semaine ${w} en cours`}</p></header><div class="wrap two"><div>
  <section class="card"><div class="cm"><button class="ib" data-a="mon" data-n="-1" aria-label="Mois précédent">${ico('prev')}</button><h2>${cap(fr(month+'-01',{month:'long',year:'numeric'}))}</h2><button class="ib" data-a="mon" data-n="1" aria-label="Mois suivant">${ico('next')}</button></div><div class="cal"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span>${c}</div><p class="hint">Le remplissage montre la part d’actions cochées.</p></section></div>
  <div><section class="card"><h2>${cap(fr(sel,{weekday:'long',day:'numeric',month:'long'}))}</h2>${sel>=today?typeBar(sel):''}${sel<start&&!mv.length?`<p class="hint">Avant le début de ton programme.</p>`:`<ol class="tl">${mv.map(s=>row(s,sel)).join('')}</ol>`}</section>
  ${aiCard()}
  <section class="card"><h2>Les trois phases</h2>${PHASES.map(h=>`<div class="phase ${phaseOf(w)===h?'on':''}"><b>${h.n}<small>Semaines ${h.a} à ${h.b}</small></b><div class="bar"><i style="width:${Math.max(0,Math.min(1,(w-h.a+wd(today)/7)/4))*100}%"></i></div><p>${h.d}</p><p class="ry">${h.ry.map(k=>`<b>${RYTHMES[k].n}.</b> ${RYTHMES[k].d}`).join('<br>')}<br><b>Cardio.</b> ${h.cad<1?`Cadence réduite de ${Math.round(100-h.cad*100)} %.`:h.cad>1?`Cadence augmentée de ${Math.round(h.cad*100-100)} %, un tour sur deux encore plus rapide.`:'Cadence de base.'}</p></div>`).join('')}</section>
  <section class="card"><h2>Banque d’exercices</h2>${bank()}</section></div></div>`}

const BF={g:'',seul:false,calme:false};
function bank(){const l=Object.keys(EXO).filter(x=>{const e=EXO[x];return(!BF.g||e.g===BF.g)&&(!BF.seul||!e.kb&&!e.need)&&(!BF.calme||!e.bruit)&&real(x)===x});
  return `<div class="chips" role="group" aria-label="Filtrer les exercices">${[['','Tous'],...Object.entries(GRP)].map(([k,v])=>`<button data-a="bg" data-k="${k}" aria-pressed="${BF.g===k}">${v}</button>`).join('')}</div><div class="chips"><button data-a="bf" data-k="seul" aria-pressed="${BF.seul}">Sans matériel</button><button data-a="bf" data-k="calme" aria-pressed="${BF.calme}">Sans saut ni bruit</button></div>
  <p class="hint">${l.length} exercice${l.length>1?'s':''}. Touche-en un pour le faire maintenant ou l’ajouter à une journée.</p><div class="lib">${l.map(x=>{const r=rx(x);return`<button data-a="exo" data-x="${x}">${FIG.tag(r.pose,EXO[x].st??(x==='rope'?.3:.75))}<b>${EXO[x].n}</b><small>${rxText(r)}</small>${refKg()?`<small>${kcalText(depense(r))||'kcal/min : pas de valeur publiée'}</small>`:''}</button>`}).join('')}</div>`}

/* ---------- Nutrition ---------- */
function vNutri(){
  const T=totals(today),t=S().t,g=protT(),k=kcalT(),D=Store.day(today),p=plan(today),meals=p.filter(s=>s.type==='food'),nb=Math.round(t.eau/250);
  return `<header class="head"><h1>Nutrition du jour</h1><p>${g?`${g} g de protéines, ${num(t.eau/1000)} L d’eau, ${num(t.crea)} g de créatine`:'Complète ton profil pour calculer tes cibles'}</p></header><div class="wrap two"><div>
  <section class="card water"><h2>Hydratation</h2><div class="fig2"><b>${num(T.eau/1000)} L</b><span>sur ${num(t.eau/1000)} L de boissons</span></div><div class="cups" aria-hidden="true">${Array.from({length:nb},(_,i)=>`<i class="${T.eau>=(i+1)*250?'on':''}"></i>`).join('')}</div><div class="act"><button class="go" data-a="eau" data-v="500">+ 500 ml</button><button class="gh" data-a="eau" data-v="250">+ 250 ml</button>${(D.eau||[]).length?`<button class="gh" data-a="eauundo">Retirer le dernier</button>`:''}</div></section>
  <section class="card"><h2>Créatine</h2><div class="line"><span><b>${num(t.crea)} g de monohydrate</b><small>${T.crea?'Prise aujourd’hui':'Pas encore prise'}. ${creaDays()} sur les 7 derniers jours.</small></span><button class="chk big" data-a="chk" data-id="crea" data-d="${today}" aria-pressed="${T.crea}" aria-label="Créatine prise">${ico('check')}</button></div><p class="hint">L’heure importe peu, la régularité compte. La balance peut monter un peu au début : regarde aussi ton tour de taille.</p></section>
  <section class="card"><h2>Calories</h2>${k?`<div class="fig2"><b>${k.toLocaleString('fr-FR')} kcal</b><span>cible estimée par jour</span></div><p class="hint">Dépense au repos estimée à ${Math.round(bmr()).toLocaleString('fr-FR')} kcal, multipliée par ${num(t.act)}, moins ${t.deficit} kcal. C’est une estimation : ta courbe de poids sur 2 à 3 semaines dira si elle est juste.</p>${T.kcal?`<p>${T.kcal.toLocaleString('fr-FR')} kcal notées aujourd’hui, uniquement pour les aliments où tu as saisi une valeur.</p>`:''}`:'<p>Il me manque ta taille, ton poids ou ton âge.</p>'}</section></div>
  <div><section class="card"><h2>Protéines</h2><div class="fig2"><b>${T.prot} g</b><span>${g?(T.prot>=g?'cible atteinte':`encore ${g-T.prot} g à répartir`):''}</span></div><div class="bar thick"><i style="width:${g?Math.min(100,T.prot/g*100):0}%"></i></div>
  <ol class="tl">${meals.map(s=>row(s,today)).join('')}</ol>
  <h3>Ajouter un aliment</h3><div class="foods">${(S().fav||[]).map((f,i)=>`<button class="fav" data-a="fav" data-i="${i}"><b>${ico('star')}${esc(f.n)}</b><small>${num(f.g)} g${f.k?`, ${num(f.k)} kcal`:''}</small></button>`).join('')}${FOODS.map((f,i)=>`<button data-a="food" data-i="${i}"><b>${f[0]}</b><small>environ ${f[1]} g</small></button>`).join('')}<button data-a="foodx"><b>Autre aliment</b><small>saisir les valeurs</small></button></div>
  ${(D.food||[]).length?`<ul class="log">${D.food.map((f,i)=>`<li><span>${esc(f.n)}</span><b>${esc(num(f.g))} g</b><button class="ib" data-a="fooddel" data-i="${i}" aria-label="Supprimer ${esc(f.n)}">${ico('x')}</button></li>`).join('')}</ul><div class="act"><button class="gh" data-a="favday">Garder comme repas favori</button></div>`:''}${(S().fav||[]).length?'<div class="act"><button class="gh" data-a="favs">Modifier mes favoris</button></div>':''}<p class="hint">Valeurs approchées : vérifie l’étiquette de tes produits. Coche un repas ou ajoute ses aliments, pas les deux.</p></section></div></div>`}
const creaDays=()=>Array.from({length:7},(_,i)=>addD(today,-i)).filter(d=>Store.day(d).done.crea).length;

/* ---------- Progrès ---------- */
function vProg(){
  const st=S(),a=st.poids,cur=avg7(),s0=a.length?a[0].v:null,tr=trend(),W=allWork(),ws=weekSets(today),bmi=cur&&st.p.taille?cur/(st.p.taille/100)**2:null;
  const tot=x=>W.filter(v=>v.x===x).reduce((p,c)=>p+c.sets.reduce((q,r)=>q+r,0)*(c.side||1),0),best=x=>Math.max(0,...W.filter(v=>v.x===x).flatMap(v=>v.sets));
  const rec=Object.keys(EXO).filter(x=>EXO[x].kind==='reps'||EXO[x].kind==='hold').map(x=>[x,best(x),tot(x)]).filter(r=>r[1]);
  const steps=[['Premier bloc',W.length,1],['Blocs terminés',W.length,W.length<25?25:W.length<100?100:300],['Jours actifs de suite',streak(),streak()<7?7:streak()<30?30:100],['Pompes cumulées',tot('pushup'),tot('pushup')<500?500:tot('pushup')<2000?2000:10000],['Tractions cumulées',tot('pullup'),tot('pullup')<100?100:1000],['Minutes de corde',Math.round(tot('rope')/60),tot('rope')<6000?100:1000]];
  const weeks=Array.from({length:8},(_,i)=>addD(mondayOf(today),-7*(7-i))).filter(d=>addD(d,6)>=st.start).map(d=>{let n=0,o=0;for(let i=0;i<7;i++){const q=addD(d,i);if(q>=st.start&&q<=today){const s=score(q);n+=s.n;o+=s.of}}return[d,o?n/o:0]});
  return `<header class="head"><h1>Progrès</h1><p>${s0==null?'Ajoute ta première pesée':cur!==s0?`${cur<s0?'−':'+'}${kg(Math.abs(cur-s0))} kg depuis le début, en moyenne sur 7 jours`:'Ton point de départ est posé'}</p></header><div class="wrap two"><div>
  <section class="card"><h2>Poids</h2><div class="trio"><div><b>${kg(cur)}</b><span>kg, moyenne 7 jours</span></div><div><b>${kg(st.p.cible)}</b><span>kg, objectif</span></div><div><b>${bmi?num(bmi.toFixed(1)):'–'}</b><span>IMC</span></div></div>
  <div id="chart" class="chart"></div><p class="hint" id="tipw">Points : pesées. Pointillé : estimation avec un déficit de ${st.t.deficit} kcal par jour, soit ${num(kgWeek().toFixed(2))} kg par semaine. Ce n’est pas une promesse.</p>
  <form id="fkg" class="inl"><label for="ikg">Pesée du jour, en kg</label><input id="ikg" inputmode="decimal" autocomplete="off" placeholder="${a.length?kg(a[a.length-1].v):'en kg'}"><button class="go">Enregistrer</button></form>
  ${a.length>1?`<details><summary>Toutes les pesées</summary><ul class="log">${a.slice().reverse().map(v=>`<li><span>${fr(v.d,{day:'numeric',month:'long'})}</span><b>${kg(v.v)} kg</b><button class="ib" data-a="kgdel" data-d="${v.d}" aria-label="Supprimer la pesée du ${v.d}">${ico('x')}</button></li>`).join('')}</ul></details>`:''}</section>
  <section class="card advice"><h2>Ajustement conseillé</h2><p>${advice(tr,cur)}</p></section>
  <section class="card"><h2>Tour de taille</h2><p>${st.tour.length?`<b>${kg(st.tour[st.tour.length-1].v)} cm</b> le ${fr(st.tour[st.tour.length-1].d,{day:'numeric',month:'long'})}${st.tour.length>1?`, ${num((st.tour[st.tour.length-1].v-st.tour[0].v).toFixed(1))} cm depuis la première mesure`:''}.`:'Aucune mesure pour l’instant.'}</p><form id="fcm" class="inl"><label for="icm">Au nombril, en cm, une fois par semaine</label><input id="icm" inputmode="decimal" autocomplete="off"><button class="go">Enregistrer</button></form><p class="hint">Si tu perds du gras en gagnant du muscle, la balance bouge peu alors que la taille diminue.</p></section></div>
  <div><section class="card"><h2>Séries de la semaine</h2><div class="mus">${Object.keys(MUS).map(k=>`<div><span>${MUS[k]}</span><b>${ws[k].f} sur ${ws[k].p}</b><div class="bar"><i style="width:${ws[k].p?Math.min(100,ws[k].f/ws[k].p*100):0}%"></i></div></div>`).join('')}</div></section>
  <section class="card"><h2>Régularité</h2><div class="wk">${weeks.map(([d,r])=>`<div><b>${Math.round(r*100)} %</b><i style="height:${Math.max(2,r*90)}px"></i><span>${+d.slice(8)}<br>${fr(d,{month:'short'})}</span></div>`).join('')}</div><p class="hint">Part d’actions cochées, par semaine commençant à la date indiquée.</p></section>
  <section class="card"><h2>Paliers</h2>${steps.map(([n,v,m])=>`<div class="step ${v>=m?'ok':''}"><span>${n}</span><b>${v.toLocaleString('fr-FR')} / ${m.toLocaleString('fr-FR')}</b><div class="bar"><i style="width:${Math.min(100,v/m*100)}%"></i></div></div>`).join('')}</section>
  <section class="card"><h2>Records</h2>${rec.length?`<ul class="log">${rec.map(([x,b,t])=>`<li><span>${EXO[x].n}</span><b>${b}${EXO[x].kind==='hold'?' s':''}</b><small>${t.toLocaleString('fr-FR')} au total</small></li>`).join('')}</ul>`:'<p class="hint">Ta meilleure série de chaque exercice s’affichera ici après ton premier bloc.</p>'}</section></div></div>`}
function advice(t,cur){if(t==null)return'Pèse-toi au moins 5 fois sur 2 semaines. Avant cela, les variations d’eau cachent la tendance et tout conseil serait du hasard.';
  const p=-t/cur*100;if(t<-.7||p>1)return`Tu perds ${num(Math.abs(t).toFixed(2))} kg par semaine. C’est rapide : remonte de 100 à 200 kcal par jour pour protéger le muscle.`;
  if(t<-.1)return`Tu perds ${num(Math.abs(t).toFixed(2))} kg par semaine. Garde les mêmes portions.`;
  return`Ton poids est stable (${t>0?'+':'−'}${num(Math.abs(t).toFixed(2))} kg par semaine). Si ton tour de taille ne baisse pas non plus, retire environ 100 kcal par jour.`}
function chart(){const el=$('#chart');if(!el)return;const W=el.clientWidth,H=200,a=S().poids,goal=S().p.cible,L=34,R=10,T=14,B=24;if(!W||!a.length){el.innerHTML='';return}
  const x0=dt(a[0].d)/864e5,end=Math.max(dt(addD(S().start,84))/864e5,dt(today)/864e5),lk=refKg(),lx=dt(a[a.length-1].d)/864e5,proj=Math.max(goal||0,lk-kgWeek()*(end-lx)/7);
  const vs=[...a.map(v=>v.v),proj,goal||proj],lo=Math.floor(Math.min(...vs)-.6),hi=Math.ceil(Math.max(...vs)+.6),X=v=>L+(v-x0)/(end-x0||1)*(W-L-R),Y=v=>T+(hi-v)/(hi-lo)*(H-T-B),st=hi-lo>6?2:1;let s='';
  for(let v=lo;v<=hi;v+=st)s+=`<line class="gl" x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
  if(goal)s+=`<line class="gg" x1="${L}" x2="${W-R}" y1="${Y(goal)}" y2="${Y(goal)}"/><text class="gt" x="${L+6}" y="${Y(goal)-6}">Objectif ${kg(goal)} kg</text>`;
  const k=kgWeek(),xe=k?Math.min(end,lx+(lk-proj)/k*7):end;s+=`<line class="pj" x1="${X(lx)}" y1="${Y(lk)}" x2="${X(xe)}" y2="${Y(proj)}"/>`;
  const P=a.map(v=>[X(dt(v.d)/864e5),Y(v.v),v]);if(P.length>1)s+=`<path class="ln" d="M${P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')}"/>`;
  if(P.length<20)s+=P.map(p=>`<circle class="pt" cx="${p[0]}" cy="${p[1]}" r="4.500"/>`).join('');else{const p=P[P.length-1];s+=`<circle class="pt" cx="${p[0]}" cy="${p[1]}" r="4.500"/>`}
  s+=`<text x="${L}" y="${H-5}">${fr(a[0].d,{day:'numeric',month:'short'})}</text><text x="${W-R}" y="${H-5}" text-anchor="end">${new Date(end*864e5).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</text><g id="hv"></g>`;
  el.innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="Courbe de poids, dernière pesée ${kg(lk)} kg, objectif ${kg(goal)} kg">${s}</svg>`;
  el.onpointermove=e=>{const x=e.clientX-el.getBoundingClientRect().left,p=P.reduce((b,c)=>Math.abs(c[0]-x)<Math.abs(b[0]-x)?c:b),tx=Math.min(W-62,Math.max(62,p[0]));$('#hv').innerHTML=`<line class="gg" x1="${p[0]}" x2="${p[0]}" y1="${T}" y2="${H-B}"/><rect x="${tx-60}" y="0" width="120" height="24" rx="6"/><text class="tt" x="${tx}" y="16" text-anchor="middle">${fr(p[2].d,{day:'numeric',month:'short'})} : ${kg(p[2].v)} kg</text>`};el.onpointerleave=()=>{$('#hv').innerHTML=''}}

/* ---------- Profil ---------- */
const fld=(id,l,v,o='')=>`<label class="fd"><span>${l}</span><input id="${id}" data-set="${id}" value="${v??''}" ${o||'inputmode="decimal"'} autocomplete="off"></label>`;
function vMoi(){const s=S(),J=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'],md={cloud:'Synchronisé en privé sur ton compte Claude, sur tous tes appareils.',local:Native.on?'Enregistré uniquement sur ce téléphone.':'Enregistré uniquement dans ce navigateur pour l’instant.',err:'La synchronisation ne répond pas. Tes données restent dans ce navigateur et repartiront ensuite.'}[Store.mode];
  return `<header class="head"><h1>Profil et réglages</h1><p id="mode">${md}</p></header><div class="wrap two"><div>
  <section class="card"><h2>Toi</h2><div class="grid"><label class="fd"><span>Sexe</span><select id="p-sexe" data-set="p-sexe"><option value="h" ${s.p.sexe==='h'?'selected':''}>Homme</option><option value="f" ${s.p.sexe==='f'?'selected':''}>Femme</option></select></label>${fld('p-age','Âge',s.p.age)}${fld('p-taille','Taille, cm',s.p.taille)}${fld('p-poids','Poids de départ, kg',s.p.poids&&num(s.p.poids))}${fld('p-cible','Objectif, kg',s.p.cible&&num(s.p.cible))}</div><p class="hint">L’objectif de départ est une proposition, à toi de le changer.</p><button class="gh" data-a="cal">${s.cal?'Refaire le test de niveau':'Faire le test de niveau'}</button></section>
  <section class="card"><h2>Cibles</h2><div class="grid">${fld('t-prot','Protéines, g par kg',num(s.t.prot))}${fld('t-eau','Eau, ml',s.t.eau)}${fld('t-crea','Créatine, g',num(s.t.crea))}${fld('t-deficit','Déficit, kcal (500 max)',s.t.deficit)}<label class="fd wide"><span>Activité quotidienne</span><select id="t-act" data-set="t-act">${[[1.4,'Très assis (1,4)'],[1.5,'Assis, avec les blocs (1,5)'],[1.6,'Assis, blocs et marche (1,6)'],[1.7,'Actif (1,7)']].map(o=>`<option value="${o[0]}" ${o[0]==s.t.act?'selected':''}>${o[1]}</option>`).join('')}</select></label></div></section>
  <section class="card"><h2>Horaires</h2><div class="grid">${fld('h-start','Début du travail',hm(s.h.start),'type="time"')}${fld('h-lunch','Déjeuner',hm(s.h.lunch),'type="time"')}${fld('h-end','Fin du travail',hm(s.h.end),'type="time"')}${fld('start','Début du programme',s.start,'type="date"')}</div>${J.map((j,i)=>`<label class="fd rowf"><span>${j}</span><select id="ty-${i}" data-set="ty-${i}">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${s.types[i]===k?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}</section></div>
  <div>${remind()}<section class="card"><h2>Matériel</h2><p class="hint">Kettlebell 15 kg, corde, tapis et bureau assis debout sont pris en compte. Précise ta chaise romaine :</p>${[['bar','Barre de traction','sinon rowing kettlebell'],['dipbars','Barres à dips','sinon pompes'],['armrest','Appuis pour les avant-bras','sinon dead bug au tapis']].map(e=>`<label class="sw"><input type="checkbox" id="eq-${e[0]}" data-set="eq-${e[0]}" ${s.eq[e[0]]?'checked':''}><span><b>${e[1]}</b><small>${e[2]}</small></span></label>`).join('')}<label class="fd rowf"><span>Son pendant la séance</span><select id="voixsel">${[['voix','Coach vocal et bips'],['bips','Bips seuls'],['muet','Aucun son']].map(([k,l])=>`<option value="${k}" ${Voix.mode===k?'selected':''}>${l}</option>`).join('')}</select></label></section>
  <section class="card"><h2>Ce que disent les études</h2><p>Aucun programme ne garantit un résultat. Celui-ci s’appuie sur ces travaux, avec leurs limites. Le choix des exercices, des séries et des horaires reste le mien.</p><div class="src">${SRC.map(r=>`<details><summary>${r.t}</summary><p>${r.q}</p><p><b>Dans l’application.</b> ${r.u}</p><a href="${r.l}" target="_blank" rel="noopener">${r.c}</a></details>`).join('')}</div></section>
  <section class="card"><h2>Sécurité</h2><p>Arrête-toi en cas de douleur vive, de douleur dans la poitrine, de vertige ou d’essoufflement anormal, et consulte. Demande un avis médical avant de commencer si tu as un problème cardiaque, rénal, articulaire ou un traitement en cours.</p></section>
  <section class="card"><h2>Tes données</h2>${sauveBox()}<div class="act"><button class="gh" data-a="import">Restaurer</button><button class="gh" data-a="export">Copier en texte</button><button class="gh" data-a="reset">Tout effacer</button></div></section></div></div>`}

function sauveBox(){if(!Native.on)return`<p>Une sauvegarde contient tes séances, pesées, repas et réglages. Garde-la ailleurs que sur cet appareil.</p><div class="act"><button class="go" data-a="sauve">Télécharger une sauvegarde</button></div>`;
  const e=Sauve.etat||{},q=e.quand&&new Date(e.quand).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
  return e.choisi?`<p>${e.echec?`<b>La dernière copie a échoué.</b> Choisis un nouveau fichier.`:`Copie automatique dans <b>${esc(e.nom||'le fichier choisi')}</b>, à jour le ${q}.`}</p><div class="act"><button class="${e.echec?'go':'gh'}" data-a="sauve">Changer de fichier</button></div>`:`<p>Tes données ne sont que sur ce téléphone. Choisis une fois un fichier, sur le téléphone ou dans ton espace en ligne : l’application le tiendra à jour toute seule.</p><div class="act"><button class="go" data-a="sauve">Choisir le fichier de sauvegarde</button></div>`}
function remind(){if(!Native.on)return'';const n=S().nt,ok=Native.perm==='granted';
  return `<section class="card"><h2>Rappels</h2><p>${ok?`${Native.count} rappels programmés sur les 7 prochains jours.`:'Les notifications ne sont pas autorisées.'}</p>${ok&&Native.exact!=='granted'?'<p class="hint">Android peut retarder les rappels. Autorise les alarmes pour les recevoir à l’heure.</p>':''}<div class="act">${ok?'<button class="gh" data-a="ntest">Envoyer un essai</button>':'<button class="go" data-a="ask">Autoriser</button>'}${ok&&Native.exact!=='granted'?'<button class="go" data-a="exact">Rappels à l’heure exacte</button>':''}</div>${[['b','Blocs d’exercice',''],['w','Eau',''],['c','Créatine',''],['f','Repas et protéines',''],['h','Pesée, bureau debout et marche',''],['s','Pause debout pendant le travail','Le téléphone ne sait pas si tu es assis : il compte le temps depuis ton dernier bloc ou ta dernière pause.'],['r','Récap du dimanche','']].map(e=>`<label class="sw"><input type="checkbox" id="nt-${e[0]}" data-set="nt-${e[0]}" ${(n[e[0]]??true)?'checked':''}><span><b>${e[1]}</b>${e[2]?`<small>${e[2]}</small>`:''}</span></label>`).join('')}<label class="fd rowf"><span>Pause debout toutes les</span><select id="pause" data-set="pause">${[30,45,60,90,120].map(m=>`<option value="${m}" ${m===(S().pause||60)?'selected':''}>${m} min</option>`).join('')}</select></label></section>`}

/* ---------- Panneaux ---------- */
function open(html,ctx){sheetCtx=ctx||null;sheet.innerHTML=`<button class="ib cl" data-a="shut" aria-label="Fermer">${ico('x')}</button>${html}`;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
const shut=()=>{keepNote();sheet.close();sheet.innerHTML='';sheetCtx=null};
const spec=r=>`<dl class="spec"><div><dt>${r.on?'Tours':'Séries'}</dt><dd>${r.sets}</dd></div>${r.e.kind==='flow'?'':`<div><dt>${r.on?'Effort':r.ph?(r.side>1?'Par côté':'Répétitions'):'Tenue'}</dt><dd>${r.on?r.on+' s':r.reps+(r.ph?'':' s')}</dd></div><div><dt>Repos</dt><dd>${r.on?r.off:r.rest} s</dd></div>`}<div><dt>Durée</dt><dd>${mins(r.sec)} min</dd></div></dl>`;
let lent=false;const vus={};
const muscles=p=>{const m=typeof P3!=='undefined'&&P3[p];if(!m)return'';const l=k=>Corps.names(m[k]||[]).join(', ');return`<p class="musc"><b>Travaille surtout :</b> ${l('m')}.${m.s&&m.s.length?` <b>Aident aussi :</b> ${l('s')}.`:''}</p>`};
// dépense par minute, rythme par rythme, avec l'origine du chiffre
function kcalBox(r){const m=MET[r.x],li=(a,b)=>`<li><span>${a}</span><b>${b}</b></li>`;if(!m)return`<h3>Dépense estimée</h3><p class="hint">Je n’ai trouvé aucune valeur publiée pour cet exercice. Aucun chiffre n’est donc affiché.</p>`;
  if(!refKg())return'<h3>Dépense estimée</h3><p class="hint">Renseigne ton poids dans Profil pour voir les kcal par minute.</p>';
  let l,n;if(m.cad){l=m.cad.map(c=>li(c[2],kcalText(kcalMin(c[1]))));n=`Valeurs publiées pour la corde. Ta cadence du jour : ${r.bpm}${r.vite?`, puis ${Math.round(r.e.bpm*r.cadence(1))} un tour sur deux`:''}.`}
  else{const v=kcalText(kcalMin(m.v)),non=['controle','dynamique','pause'].map(k=>RYTHMES[k].n);
    l=r.ry?[li(RYTHMES.regulier.n,v),li(RYTHMES.lent.n,kcalText(kcalMin(m.v,LENT.min))),li(non[0]+', '+non.slice(1).join(', ').toLowerCase(),'non mesuré')]:[li('Pendant l’effort',v)];
    n=`${m.c?`Ce geste n’est pas cité dans le répertoire utilisé : c’est la valeur d’une catégorie proche (${m.c}).`:'Valeur publiée pour ce geste.'} ${m.n||''}${r.ry?` La descente lente dépense environ ${Math.round(100-LENT.min*100)} % de moins par minute, mais un tiers de plus par série à répétitions égales. C’est mesuré au développé couché seulement.${['controle','dynamique','pause'].includes(r.cle)?` Ton rythme du jour, « ${r.ry.n.toLowerCase()} », n’a pas été mesuré : la séance affiche la valeur du rythme régulier.`:''}`:r.on&&r.cad?' Aucune valeur trouvée selon la cadence.':''}`}
  return`<h3>Dépense estimée</h3><ul class="kcal">${l.join('')}</ul><p class="hint">Pour ${num(refKg())} kg. ${n} Sources dans Profil.</p>`}
const exoBody=r=>{vus[r.pose]=r;return`<div class="spic">${FIG.tag(r.pose,0,'anim')}<p class="phl" aria-hidden="true"></p></div>${FIG.d3?`<div class="chips vues" role="group" aria-label="Angle de la démonstration">${[['','3/4'],['0','Profil'],['90','Face'],['-90','Dos']].map(([k,l])=>`<button data-a="vue" data-k="${k}" data-x="${r.pose}">${l}</button>`).join('')}<button data-a="lent" aria-pressed="${lent}">Ralenti</button></div>`:''}<h2>${r.e.n}</h2>${muscles(r.pose)}<p class="var">${r.name===r.e.n?'':r.name+'. '}${r.ph?`Rythme ${r.ry?'':': '}${tempoText(r)}.${r.ry?` ${r.ry.d}`:''}`:r.bpm?`Cadence de ${r.bpm} sauts par minute${r.vite?', un tour sur deux plus rapide':''}.`:r.vite?'Un tour sur deux plus rapide.':''}</p>${spec(r)}${kcalBox(r)}<ul class="cues">${r.e.cue.map(c=>`<li>${c}</li>`).join('')}</ul><p class="err"><b>À éviter.</b> ${r.e.err}</p>`};
function slotSheet(d,id){const s=plan(d).find(z=>z.id===id);if(!s)return;const fut=d>today,tm=`<label class="fd rowf"><span>Heure ${d===today?'aujourd’hui':'ce jour-là'}</span><input type="time" id="stime" data-id="${id}" data-d="${d}" value="${hm(s.time)}"></label>`;
  const more=`${s.plus&&!s.done?`<button class="gh" data-a="rmadd" data-id="${id}" data-d="${d}">Retirer</button>`:s.done?`<button class="gh" data-a="chk" data-id="${id}" data-d="${d}">Décocher</button>`:s.skip?`<button class="gh" data-a="skip" data-id="${id}" data-d="${d}">Remettre au programme</button>`:`<button class="gh" data-a="skip" data-id="${id}" data-d="${d}">Passer</button>`}`;
  if(s.type==='work'){const alt=Object.keys(GRP).sort((a,b)=>(b===EXO[s.x].g)-(a===EXO[s.x].g)).map(g=>[GRP[g],Object.keys(EXO).filter(x=>EXO[x].g===g&&x!==s.x&&real(x)===x)]);
    open(exoBody(s.r)+`<div class="act">${fut||s.done?'':`<button class="go" data-a="start" data-id="${id}" data-d="${d}">Commencer</button><button class="gh" data-a="chk" data-id="${id}" data-d="${d}">Déjà fait</button>`}${more}</div>${s.done?'':tm+(s.plus?'':`<label class="fd rowf"><span>Remplacer par</span><select id="sswap" data-id="${id}" data-d="${d}"><option value="">Garder ${s.t.toLowerCase()}</option>${alt.map(([g,l])=>l.length?`<optgroup label="${g}">${l.map(x=>`<option value="${x}">${EXO[x].n}</option>`).join('')}</optgroup>`:'').join('')}</select></label>`)}`);return}
  if(s.type==='food'){open(`<h2>${s.t}</h2><p>${s.s}.</p><form id="ffood" data-id="${id}" data-d="${d}"><div class="grid">${`<label class="fd"><span>Protéines, g</span><input id="mg" inputmode="decimal" value="${s.done?Math.round(s.done.g):s.g||''}"></label><label class="fd"><span>Calories, facultatif</span><input id="mk" inputmode="decimal" value="${s.done&&s.done.k||''}"></label>`}</div><div class="act">${fut?'':'<button class="go">Enregistrer</button>'}${more}</div></form>${tm}`);return}
  if(id==='kg'){open(`<h2>Pesée</h2><p>${s.s}.</p>${fut?'':`<form id="fkgs" data-d="${d}"><label class="fd"><span>Poids, kg</span><input id="skg" inputmode="decimal" autocomplete="off" placeholder="${kg(refKg())}"></label><div class="act"><button class="go">Enregistrer</button>${more}</div></form>`}${tm}`);return}
  open(`<h2>${s.t}</h2><p>${s.s}.</p><div class="act">${fut||s.done?'':`<button class="go" data-a="chk" data-id="${id}" data-d="${d}">C’est fait</button>`}${more}</div>${s.done?'':tm}`)}
function calSheet(){const c=S().cal||{};open(`<h2>Test de départ</h2><p>Échauffe-toi 5 minutes, puis fais une série maximale propre de chaque exercice, avec 3 minutes de repos entre deux. Arrête dès que la technique se dégrade. Laisse vide ce que tu ne testes pas.</p><form id="fcal"><div class="grid">${[['pushup','Pompes'],['pullup','Tractions'],['dips','Dips'],['plank','Gainage, secondes']].map(([k,l])=>`<label class="fd"><span>${l}</span><input id="c-${k}" inputmode="numeric" value="${c[k]??''}" autocomplete="off"></label>`).join('')}</div><p class="hint">Tes séries démarrent à environ 65 % de ton maximum, pour garder quelques répétitions en réserve.</p><div class="act"><button class="go">Régler mon programme</button></div></form>`)}
function onboard(){const p=S().p;open(`<h2>Ton profil</h2><p>Ces valeurs servent à calculer tes cibles. Elles restent privées.</p><form id="fob"><div class="grid"><label class="fd"><span>Sexe</span><select id="o-sexe"><option value="h">Homme</option><option value="f" ${p.sexe==='f'?'selected':''}>Femme</option></select></label>${[['age','Âge'],['taille','Taille, cm'],['poids','Poids, kg'],['cible','Objectif, kg']].map(([k,l])=>`<label class="fd"><span>${l}</span><input id="o-${k}" inputmode="decimal" value="${p[k]??''}" autocomplete="off"></label>`).join('')}</div><div class="act"><button class="go">Commencer</button><button type="button" class="gh" data-a="import">Restaurer une sauvegarde</button></div></form>`)}

/* ---------- Actions ---------- */
const val=(s,a,b)=>{const v=parseFloat(String(s).replace(',','.'));return isFinite(v)&&v>=a&&v<=b?v:null};
function check(d,id){
  const s=plan(d).find(z=>z.id===id);if(!s||d>today)return;
  if(s.done){const old=clone(s.done);undo(d,id);toast('Décoché.',()=>{Store.edit(d,D=>{D.done[id]=old});if(old.feel)Store.set(z=>{z.prog[old.x]=old.nx})});return}
  if(id==='kg')return slotSheet(d,id);
  if(s.type==='work'){const r=s.r;saveWork(d,id,s.x,Array(r.sets).fill(r.on||r.reps||0),null,r.sec)}
  else Store.edit(d,D=>{D.done[id]=s.type==='food'?{at:Date.now(),g:s.g}:{at:Date.now()};if(D.skip)delete D.skip[id]});
  toast(`${s.t} : coché.`,()=>undo(d,id))}
function weigh(d,v){Store.set(s=>{s.poids=s.poids.filter(z=>z.d!==d);s.poids.push({d,v});s.poids.sort((a,b)=>a.d<b.d?-1:1)});Store.edit(d,D=>{D.done.kg={at:Date.now()}});toast(`${kg(v)} kg enregistrés.`)}
const ACT={
  tab:b=>{tab=b.dataset.t;history.replaceState(null,'','#'+tab);render();view.scrollTo?.(0,0);scrollTo(0,0)},
  slot:b=>slotSheet(b.dataset.d,b.dataset.id),shut,cal:calSheet,
  chk:b=>{check(b.dataset.d,b.dataset.id);if(sheet.open&&b.dataset.id!=='kg')shut();render()},
  start:b=>{const s=plan(b.dataset.d).find(z=>z.id===b.dataset.id);shut2();Player.open(b.dataset.d,s.id,s.x)},
  later:b=>{const{d,id,m}=b.dataset,s=plan(d).find(z=>z.id===id),o=s.time;Store.edit(d,D=>{(D.shift=D.shift||{})[id]=Math.min(1435,Math.max(nowM(),s.time)+ +m)});render();toast(`${s.t} reporté.`,()=>Store.edit(d,D=>{D.shift[id]=o}))},
  skip:b=>{const{d,id}=b.dataset;Store.edit(d,D=>{D.skip=D.skip||{};if(D.skip[id])delete D.skip[id];else D.skip[id]=1});shut();render()},
  type:b=>{const{d,k}=b.dataset;Store.edit(d,D=>{D.type=k});render()},
  sel:b=>{sel=b.dataset.d;month=sel.slice(0,7);render()},
  mon:b=>{const m=dt(month+'-01');m.setMonth(m.getMonth()+ +b.dataset.n);month=ymd(m).slice(0,7);render()},
  exo:b=>{const x=b.dataset.x,r=rx(x);open(exoBody(r)+`<div class="act"><button class="go" data-a="free" data-x="${x}">Faire maintenant</button></div><form id="fadd" data-x="${x}"><h3>Ajouter à une journée</h3><div class="grid"><label class="fd"><span>Jour</span><select id="ad">${Array.from({length:7},(_,i)=>addD(today,i)).map((d,i)=>`<option value="${d}">${i?cap(fr(d,{weekday:'long',day:'numeric'})):'Aujourd’hui'}</option>`).join('')}</select></label><label class="fd"><span>Heure</span><input type="time" id="at" value="${hm(Math.min(1425,Math.ceil((nowM()+10)/15)*15))}"></label></div><div class="act"><button class="gh">Ajouter</button></div></form>`)},
  rmadd:b=>{const{id,d}=b.dataset,o=Store.day(d).add[id];Store.edit(d,D=>{delete D.add[id]});shut();render();toast('Bloc retiré.',()=>Store.edit(d,D=>{D.add[id]=o}))},
  vue:b=>FIG.turn(b.dataset.x,b.dataset.k===''?null:+b.dataset.k),lent:b=>{lent=!lent;b.setAttribute('aria-pressed',lent)},
  bg:b=>{BF.g=b.dataset.k;render()},bf:b=>{BF[b.dataset.k]=!BF[b.dataset.k];render()},
  free:b=>{shut2();Player.open(today,'x'+Date.now(),b.dataset.x)},
  eau:b=>{const v=+b.dataset.v,n=v===500&&plan(today).find(s=>s.type==='water'&&!s.done);if(n)Store.edit(today,D=>{D.done[n.id]={at:Date.now()}});else Store.edit(today,D=>{(D.eau=D.eau||[]).push({v,at:Date.now()})});render();toast(`${v} ml ajoutés.`,()=>Store.edit(today,D=>{if(n)delete D.done[n.id];else D.eau.pop()}))},
  eauundo:()=>{Store.edit(today,D=>{D.eau.pop()});render()},
  food:b=>{const f=FOODS[b.dataset.i];Store.edit(today,D=>{(D.food=D.food||[]).push({n:f[0],g:f[1],k:f[2],at:Date.now()})});render();toast(`${f[0]} : ${f[1]} g de protéines.`,()=>Store.edit(today,D=>{D.food.pop()}))},
  foodx:()=>open(`<h2>Autre aliment</h2><form id="ffx"><label class="fd"><span>Nom</span><input id="xn" maxlength="60"></label><div class="grid"><label class="fd"><span>Protéines, g</span><input id="xg" inputmode="decimal"></label><label class="fd"><span>Calories, facultatif</span><input id="xk" inputmode="decimal"></label></div><label class="sw"><input type="checkbox" id="xf"><span><b>Garder en favori</b><small>Il s’ajoutera ensuite en un geste</small></span></label><div class="act"><button class="go">Ajouter</button></div></form>`),
  fav:b=>{const f=S().fav[+b.dataset.i];Store.edit(today,D=>{(D.food=D.food||[]).push({n:f.n,g:f.g,k:f.k||0,at:Date.now()})});render();toast(`${f.n} : ${num(f.g)} g de protéines.`,()=>Store.edit(today,D=>{D.food.pop()}))},
  favday:()=>open(`<h2>Nouveau repas favori</h2><p>Regroupe des aliments notés aujourd’hui pour les ajouter ensuite en un geste.</p><form id="ffav"><label class="fd"><span>Nom du repas</span><input id="fn" maxlength="60" autocomplete="off"></label>${Store.day(today).food.map((f,i)=>`<label class="sw"><input type="checkbox" id="fa${i}" checked><span><b>${esc(f.n)}</b><small>${esc(num(f.g))} g de protéines</small></span></label>`).join('')}<div class="act"><button class="go">Enregistrer</button></div></form>`),
  favs:()=>open(`<h2>Mes repas favoris</h2><ul class="log">${S().fav.map((f,i)=>`<li><span>${esc(f.n)}</span><b>${esc(num(f.g))} g</b><button class="ib" data-a="favdel" data-i="${i}" aria-label="Supprimer ${esc(f.n)}">${ico('x')}</button></li>`).join('')}</ul>`),
  favdel:b=>{const i=+b.dataset.i,o=S().fav[i];Store.set(s=>{s.fav.splice(i,1)});S().fav.length?ACT.favs():shut();render();toast(`${o.n} supprimé.`,()=>Store.set(s=>{s.fav.splice(i,0,o)}))},
  court:()=>{Store.edit(today,D=>{if(D.court)delete D.court;else D.court=1});render();const c=Store.day(today).court;toast(c?'Programme réduit pour aujourd’hui.':'Programme complet rétabli.')},
  som:b=>{formeOuv=!!(Store.day(today).mal||[]).length||formeOuv;Store.edit(today,D=>{D.som=+b.dataset.k});render()},
  mal:b=>{const k=b.dataset.k;formeOuv=true;Store.edit(today,D=>{const m=new Set(D.mal||[]);m.has(k)?m.delete(k):m.add(k);D.mal=[...m]});render()},
  forme:()=>{formeOuv=true;render()},formeok:()=>{formeOuv=false;render()},
  pause:()=>{Store.edit(today,D=>{(D.pause=D.pause||[]).push(Date.now())});render();toast('Pause notée.',()=>Store.edit(today,D=>{D.pause.pop()}))},
  eclair:()=>{EC.tour=0;eclairSheet()},ecmin:b=>{EC.min=+b.dataset.k;EC.tour=0;eclairSheet()},ecopt:b=>{EC[b.dataset.k]=!EC[b.dataset.k];EC.tour=0;eclairSheet()},ecautre:()=>{EC.tour++;eclairSheet()},
  ecgo:()=>{const t=Date.now(),l=EC.l.map((p,i)=>({d:today,id:p.id||'x'+(t+i),x:p.x,series:p.r.sets}));shut2();Player.open(l[0].d,l[0].id,l[0].x,null,{series:l[0].series,suite:l.slice(1)})},
  fooddel:b=>{Store.edit(today,D=>{D.food.splice(+b.dataset.i,1)});render()},
  kgdel:b=>{Store.set(s=>{s.poids=s.poids.filter(z=>z.d!==b.dataset.d)});render()},
  sauve:async()=>{if(!Native.on){Sauve.telecharger();toast('Sauvegarde téléchargée. Si rien ne s’enregistre, utilise « Copier en texte ».');return}
    try{Sauve.etat=await Native.Fichier.choisir({nom:Sauve.nom(),texte:Sauve.texte()});render();toast('Sauvegarde enregistrée.')}catch(e){if(e&&e.code!=='ANNULE')toast('L’écriture a échoué. Essaie un autre emplacement.')}},
  export:async()=>{const j=Sauve.texte();try{await navigator.clipboard.writeText(j);toast('Sauvegarde copiée. Colle-la dans une note.')}catch(e){open(`<h2>Sauvegarde</h2><p>Copie ce texte et garde-le dans une note.</p><textarea id="bk" readonly rows="8">${esc(j)}</textarea>`)}},
  import:()=>open(`<h2>Restaurer une sauvegarde</h2><p>Elle remplacera toutes les données actuelles de cet appareil.</p><label class="fd"><span>Fichier de sauvegarde</span><input type="file" id="fsv" accept=".json,application/json,text/plain"></label><form id="fimp"><label class="fd"><span>Ou colle le texte copié</span><textarea id="imp" rows="4"></textarea></label><div class="act"><button class="gh">Lire ce texte</button></div></form>`),
  restok:()=>{const avant=JSON.parse(Sauve.texte());Sauve.restaurer(aRest);aRest=null;shut();render();toast('Sauvegarde restaurée.',()=>Sauve.restaurer(avant))},
  ai:()=>{prop=null;aiSheet()},
  ailoop:b=>{keepNote();loop=+b.dataset.i;aiSheet()},
  aicopy:async()=>{keepNote();const t=aiText();try{await navigator.clipboard.writeText(t);toast('Récap copié. Colle-le dans ton IA.')}catch(e){document.getElementById('aiprev').open=true;document.getElementById('aitxt').textContent=t;toast('Copie refusée. Sélectionne le texte affiché.')}},
  aishare:async()=>{keepNote();try{await Native.share(aiText())}catch(e){}},
  airead:()=>{keepNote();const[,b]=curLoop(),r=Coach.read(answer,b),z=document.getElementById('aierr');if(r.err){z.innerHTML=`<div class="err"><b>Réponse refusée, rien n’a changé</b><ul>${r.err.slice(0,8).map(e=>`<li>${esc(e)}</li>`).join('')}</ul><button class="gh" data-a="aifix">Copier ces erreurs pour l’IA</button></div>`;z.scrollIntoView({block:'nearest'});prop={err:r.err};return}prop={mon:b,...r};aiDiff(b,prop)},
  aifix:async()=>{const t='Ta réponse n’a pas pu être lue. Corrige ces points et renvoie le bloc JSON complet :\n'+prop.err.map(e=>'- '+e).join('\n');try{await navigator.clipboard.writeText(t);toast('Erreurs copiées. Colle-les dans ton IA.')}catch(e){toast('Copie refusée par le navigateur.')}},
  aiok:()=>{const{mon,ov}=prop,old=(S().sem||{})[mon];Coach.apply(mon,ov);answer='';prop=null;shut();tab='plan';sel=mon>today?mon:today;month=sel.slice(0,7);render();toast(`Semaine du ${sd(mon)} mise à jour.`,()=>old?Coach.apply(mon,old):Coach.drop(mon))},
  aiview:b=>{const m=b.dataset.m;aiDiff(m,{ov:S().sem[m]},true)},
  aidrop:b=>{const m=b.dataset.m,o=S().sem[m];Coach.drop(m);shut();render();toast('Programme de base rétabli.',()=>Coach.apply(m,o))},
  ask:async()=>{const p=await Native.ask();toast(p==='granted'?'Rappels activés.':'Refusé. Tu peux les autoriser dans les réglages Android de l’application.')},
  exact:()=>Native.askExact(),
  ntest:async()=>{await Native.test();toast('Rappel d’essai dans 10 secondes. Tu peux verrouiller le téléphone.')},
  reset:()=>open(`<h2>Tout effacer ?</h2><p>Séances, pesées et réglages seront supprimés sur tous tes appareils. Un fichier de sauvegarde déjà enregistré ne sera pas effacé.</p><div class="act"><button class="go" data-a="reset2">Effacer définitivement</button><button class="gh" data-a="shut">Annuler</button></div>`),
  reset2:()=>{if(Native.Fichier){Native.Fichier.oublier();Sauve.etat={}}const n=newState();for(const d in Store.days)Store.edit(d,D=>{for(const k in D)delete D[k];D.done={}});Store.set(s=>{for(const k in s)delete s[k];Object.assign(s,n)});shut();render();toast('Données effacées.')},
};
let aRest=null;
function relire(t){const o=Sauve.lire(t);if(!o)return toast('Ce n’est pas une sauvegarde valide.');aRest=o;open(`<h2>Restaurer cette sauvegarde ?</h2><p>Elle contient ${Sauve.resume(o)}. Les données actuelles de cet appareil seront remplacées.</p><div class="act"><button class="go" data-a="restok">Restaurer</button><button class="gh" data-a="shut">Annuler</button></div>`)}
const shut2=()=>{if(sheet.open)shut()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&ACT[b.dataset.a]){ACT[b.dataset.a](b);return}if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)shut()}});
document.addEventListener('toggle',e=>{if(e.target.id==='aiprev'&&e.target.open)document.getElementById('aitxt').textContent=aiText()},true);
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=i=>document.getElementById(i).value,bad=m=>toast(m);
  if(f.id==='fkg'||f.id==='fkgs'){const n=val(v(f.id==='fkg'?'ikg':'skg'),30,300);if(!n)return bad('Entre un poids entre 30 et 300 kg.');weigh(f.dataset.d||today,n);shut2()}
  if(f.id==='fcm'){const n=val(v('icm'),40,200);if(!n)return bad('Entre une mesure entre 40 et 200 cm.');Store.set(s=>{s.tour=s.tour.filter(z=>z.d!==today);s.tour.push({d:today,v:n})});toast('Mesure enregistrée.')}
  if(f.id==='ffood'){const{id,d}=f.dataset,g=val(v('mg'),0,400);if(g==null)return bad('Indique les protéines en grammes.');Store.edit(d,D=>{D.done[id]={at:Date.now(),g,k:val(v('mk'),0,9000)||0}});shut();toast('Repas enregistré.')}
  if(f.id==='ffx'){const g=val(v('xg'),0,400);if(g==null)return bad('Indique les protéines en grammes.');Store.edit(today,D=>{(D.food=D.food||[]).push({n:v('xn').trim()||'Aliment',g,k:val(v('xk'),0,9000)||0,at:Date.now()})});if(document.getElementById('xf').checked)Store.set(s=>{(s.fav=s.fav||[]).push({n:v('xn').trim()||'Aliment',g,k:val(v('xk'),0,9000)||0})});shut()}
  if(f.id==='ffav'){const n=v('fn').trim();if(!n)return bad('Donne un nom à ce repas.');const T=(Store.day(today).food||[]).filter((_,i)=>document.getElementById('fa'+i).checked);if(!T.length)return bad('Choisis au moins un aliment.');Store.set(s=>{(s.fav=s.fav||[]).push({n,g:Math.round(T.reduce((a,x)=>a+(+x.g||0),0)*10)/10,k:Math.round(T.reduce((a,x)=>a+(+x.k||0),0))})});shut();toast(`${n} ajouté à tes favoris.`)}
  if(f.id==='fcal'){const c={};for(const k of['pushup','pullup','dips','plank']){const n=val(v('c-'+k),0,600);if(n!=null)c[k]=Math.round(n)}if(!Object.keys(c).length)return bad('Entre au moins un résultat.');
    Store.set(s=>{s.cal={...c,d:today};const put=(x,m,l)=>{const E=EXO[x];s.prog[x]={lvl:l,reps:Math.max(E.kind==='hold'?15:1,Math.min(E.hi,Math.round(m*.65))),slow:0}};
      if('pushup'in c)c.pushup<8?s.prog.pushup={lvl:0,reps:8,slow:0}:put('pushup',c.pushup,1);
      if('pullup'in c)c.pullup<4?s.prog.pullup={lvl:0,reps:3,slow:0}:put('pullup',c.pullup,c.pullup<9?1:2);
      if('dips'in c)c.dips<5?s.prog.dips={lvl:0,reps:5,slow:0}:put('dips',c.dips,1);
      if('plank'in c)put('plank',c.plank,0)});shut();toast('Programme réglé à ton niveau.')}
  if(f.id==='fob'){const p={sexe:v('o-sexe'),age:val(v('o-age'),14,100),taille:val(v('o-taille'),120,230),poids:val(v('o-poids'),30,300),cible:val(v('o-cible'),30,300)};if(!p.age||!p.taille||!p.poids)return bad('Il me faut ton âge, ta taille et ton poids.');Store.set(s=>{s.p=p;if(!s.poids.length)s.poids=[{d:today,v:p.poids}]});shut()}
  if(f.id==='fadd'){const d=v('ad'),m=v('at')&&toMin(v('at'));if(m===''||m==null)return bad('Choisis une heure.');const used=Store.day(d).add||{},id=Array.from({length:8},(_,i)=>'a'+i).find(i=>!used[i]);if(!id)return bad('Huit blocs ajoutés au maximum par jour.');if(new Date(+dt(d).setHours(0,m,0,0))<Date.now()-6e4)return bad('Cette heure est déjà passée.');Store.edit(d,D=>{(D.add=D.add||{})[id]={x:f.dataset.x,time:m}});shut();toast(`${EXO[f.dataset.x].n} ajouté à ${hm(m)}.`,()=>Store.edit(d,D=>{delete D.add[id]}))}
if(f.id==='fimp')return relire(v('imp'));
  render()});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='fsv'){if(t.files[0])t.files[0].text().then(relire);return}
  if(t.id==='voixsel'){Store.set(s=>{s.son=t.value!=='muet';s.voix=t.value==='voix'});toast('Réglage enregistré.');return}
  if(t.id==='stime'&&t.value){const{id,d}=t.dataset;Store.edit(d,D=>{(D.shift=D.shift||{})[id]=toMin(t.value)});render();toast('Heure modifiée.');return}
  if(t.id==='sswap'&&t.value){const{id,d}=t.dataset;Store.edit(d,D=>{(D.swap=D.swap||{})[id]=t.value});render();slotSheet(d,id);return}
  const k=t.dataset.set;if(!k)return;const lim={'p-age':[14,100],'p-taille':[120,230],'p-poids':[30,300],'p-cible':[30,300],'t-prot':[.8,2.2],'t-eau':[1000,4000],'t-crea':[0,5],'t-deficit':[0,500],'t-act':[1.2,2]};
  const[a,b]=k.split('-');let bad='';
  if(lim[k]){const n=val(t.value,...lim[k]);if(n==null)bad=`Valeur attendue entre ${num(lim[k][0])} et ${num(lim[k][1])}.`;else Store.set(s=>{s[a][b]=n})}
  else if(k==='p-sexe')Store.set(s=>{s.p.sexe=t.value});
  else if(a==='h'){const m=t.value&&toMin(t.value),h={...S().h,[b]:m};if(!t.value||h.start+120>h.lunch||h.lunch+180>h.end)bad='Garde au moins 2 h avant le déjeuner et 3 h après.';else Store.set(s=>{s.h[b]=m})}
  else if(k==='start'){if(t.value)Store.set(s=>{s.start=t.value;s.startAt=Math.min(s.startAt,+dt(t.value).setHours(0,0,0,0))})}
  else if(a==='ty')Store.set(s=>{s.types[+b]=t.value});else if(a==='nt')Store.set(s=>{s.nt={...s.nt,[b]:t.checked}});else if(a==='eq')Store.set(s=>{s.eq[b]=t.checked});else if(k==='pause')Store.set(s=>{s.pause=+t.value});
  toast(bad||'Réglage enregistré.');if(bad)render()});

/* ---------- Android ---------- */
function back(){if(sheet.open)shut();else if(Player.shown)Player.back();else if(tab!=='jour'){tab='jour';render()}else return false;return true}
function notif(act,x){
  if(x.recap){if(!Player.active){shut2();tab='plan';render();loop=1;aiSheet()}return}
  if(!x.d||Player.active)return;today=ymd();tab='jour';const ids=(x.ids||[x.id]).filter(i=>plan(x.d).some(s=>s.id===i&&!s.done));
  if(x.id==='pause'){render();ACT.pause();return}
  if(act==='later'){Store.edit(x.d,D=>{D.shift=D.shift||{};for(const i of ids)D.shift[i]=Math.min(1435,nowM()+30)});render();toast('Reporté de 30 minutes.');return}
  if(act==='done'){for(const i of ids){const s=plan(x.d).find(z=>z.id===i);if(i!=='kg')Store.edit(x.d,D=>{D.done[i]=s.type==='food'?{at:Date.now(),g:s.g}:{at:Date.now()}})}render();toast('C’est coché.');if(ids.includes('kg'))slotSheet(x.d,'kg');return}
  shut2();render();const s=plan(x.d).find(z=>z.id===x.id);if(!s)return;if(act==='go'&&s.type==='work'&&!s.done)Player.open(x.d,s.id,s.x);else slotSheet(x.d,x.id)}
// Action faite sans ouvrir l'application, depuis une notification : même effet que dans l'écran, à l'heure où elle a été faite.
function geste(act,x,quand){if(!x.d||!/^\d{4}-\d\d-\d\d$/.test(x.d))return;const t=new Date(quand),m=t.getHours()*60+t.getMinutes();
  if((x.ids||[]).includes('pause')){if(act==='done')Store.edit(x.d,D=>{(D.pause=D.pause||[]).push(quand)});return}
  for(const id of x.ids||[x.id]){const s=plan(x.d).find(z=>z.id===id);if(!s||s.done)continue;
    if(act==='later'){if(ymd(t)===x.d)Store.edit(x.d,D=>{(D.shift=D.shift||{})[id]=Math.min(1435,m+30)});continue}
    if(act!=='done'||id==='kg')continue;
    if(s.type==='work'){const r=s.r;saveWork(x.d,id,s.x,Array(r.sets).fill(r.on||r.reps||0),null,r.sec);Store.edit(x.d,D=>{D.done[id].at=quand})}
    else Store.edit(x.d,D=>{D.done[id]=s.type==='food'?{at:quand,g:s.g}:{at:quand};if(D.skip)delete D.skip[id]})}}
const modeChanged=()=>{if(!sheet.open&&!Player.active&&!typing())render()};

/* ---------- Rendu ---------- */
function render(){today=ymd();
  view.innerHTML={jour:vJour,plan:vPlan,nutri:vNutri,prog:vProg,moi:vMoi}[tab]();view.dataset.tab=tab;
  $('#nav').innerHTML=TABS.map(([k,l])=>`<button data-a="tab" data-t="${k}" ${k===tab?'aria-current="page"':''}>${ico(k)}<span>${l}</span></button>`).join('');
  if(tab==='prog')chart();sig=mk()}
const mk=()=>ymd()+plan(ymd()).map(s=>state(s,ymd())).join()+(pick(plan(ymd()))||{}).id+Math.floor(nowM());
const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');
setInterval(()=>{if(tab==='jour'&&!sheet.open&&!Player.active&&!typing()&&mk()!==sig){if(sel===today)sel=ymd();render()}},15000);
const rm=matchMedia('(prefers-reduced-motion:reduce)');let lastT=0;
const anim=n=>{requestAnimationFrame(anim);if(document.hidden)return;FIG.stills();if(Player.active||n-lastT<30)return;const dt=Math.min(.1,(n-lastT)/1000);lastT=n;
  document.querySelectorAll('.fig.anim').forEach(el=>{const bx=el.getBoundingClientRect();if(!bx.width||bx.bottom<0||bx.top>innerHeight||sheet.open&&!sheet.contains(el))return;
    const p=el.dataset.pose,r=vus[p]||{e:Object.values(EXO).find(z=>z.pose===p||(z.poses||[]).includes(p))||{kind:'hold'},pose:p},s=el._s=(el._s||0)+(rm.matches?0:dt*(lent&&sheet.contains(el)?.35:1)),m=typeof P3!=='undefined'&&P3[p]||0,cap=el.parentNode.querySelector('.phl');
    if(!r.ph&&r.e.kind==='reps')r.ph=r.e.ph;const q=Player.sample(r,s,{boucle:1}),o=FIG.live(p,q);FIG.draw(el,p,q.t,{...o,...cap?{pad:.8,up:.055}:{},mir:!!m.alt&&q.rep%2===1});
    if(cap){const n=q.ph+'|';if(cap.dataset.p!==n&&(q.ph||cap.dataset.p==null)){cap.dataset.p=n;cap.innerHTML=q.ph+(o.w?`<small>${FIG.mus(o.w)}</small>`:'')}}})};
new ResizeObserver(()=>{if(tab==='prog')chart()}).observe(view);
Store.onChange=k=>{if(k==='data'&&!sheet.open&&!Player.active&&!typing())render();else if(tab==='moi'&&!typing())render()};
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS.some(t=>t[0]===h)&&h!==tab){tab=h;render()}});
function boot(d){Store.load();const h=location.hash.slice(1);tab=TABS.some(t=>t[0]===(d&&d.tab||h))?(d&&d.tab||h):'jour';render();requestAnimationFrame(anim);
  if(d&&d.player)Player.open(d.player.d,d.player.id,d.player.x,d.player);else if(!ready())onboard();Store.connect();Native.init().catch(e=>console.error(e))}
return{boot,render,toast,back,notif,geste,modeChanged,get tab(){return tab}}})();
{const hot=window.claude&&claude.hot;hot?.snapshot?.(()=>({tab:App.tab,player:Player.active}));if(hot?.ready)hot.ready(App.boot);else App.boot(hot?.data)}
