// Bilan de départ : sept écrans de questions, puis un programme réglé pour la personne, son matériel et sa journée.
// Les niveaux, les seuils et les répartitions sont un choix de l'application, pas un protocole médical.
const Bilan=(()=>{
const BUTS={gras:['Perdre du gras','Garder du muscle en mangeant un peu moins','equilibre',300],muscle:['Prendre du muscle','Plus de blocs de force, sans déficit','muscle',0],souffle:['Avoir plus de souffle','Deux blocs de cardio par jour','souffle',0],reprise:['Reprendre en douceur','Peu de blocs, sans saut','doux',0]};
const SANTE={effort:'Douleur dans la poitrine, malaise ou essoufflement anormal à l’effort',coeur:'Problème de cœur, de tension ou de reins',traite:'Traitement en cours, ou opération récente',enceinte:'Grossesse, ou accouchement depuis moins de six mois'};
// Réponse affichée et maximum retenu pour régler les séries.
const MAX={pushup:['Pompes d’affilée',[['Aucune',0],['1 à 7',4],['8 à 15',11],['16 à 25',20],['Plus de 25',28]]],pullup:['Tractions d’affilée',[['Aucune',0],['1 à 3',2],['4 à 8',6],['9 ou plus',10]]],plank:['Gainage sans pause',[['Moins de 20 s',18],['20 à 45 s',32],['45 à 90 s',65],['Plus de 90 s',95]]]};
const MATOS=[['rope','Corde à sauter'],['kb','Kettlebell ou haltère'],['bar','Barre de traction'],['dipbars','Barres à dips'],['armrest','Appuis pour les avant-bras'],['banc','Chaise ou banc stable']];
const TITRES=['Ton but','Toi','Ta santé','Ton niveau','Ton matériel','Ta journée','Ton programme'];
const el=id=>document.getElementById('b-'+id),b1=v=>v==null?'':num(v);
let B=null;

/* ---------- Réglages tirés des réponses ---------- */
// Résultat maximal d'un test, ou estimation : les séries partent à environ 65 %.
function regler(prog,c){const put=(x,m,l)=>{const E=EXO[x];prog[x]={lvl:l,reps:Math.max(E.kind==='hold'?15:1,Math.min(E.hi,Math.round(m*.65))),slow:0}};
  if('pushup'in c)c.pushup<8?prog.pushup={lvl:0,reps:8,slow:0}:put('pushup',c.pushup,1);
  if('pullup'in c)c.pullup<4?prog.pullup={lvl:0,reps:3,slow:0}:put('pullup',c.pullup,c.pullup<9?1:2);
  if('dips'in c)c.dips<5?prog.dips={lvl:0,reps:5,slow:0}:put('dips',c.dips,1);
  if('plank'in c)put('plank',c.plank,0)}
const imc=(p,t)=>p/(t/100)**2;
// Point de santé signalé : reprise douce et aucun déficit tant qu'un médecin n'a pas donné son accord.
const alerte=()=>B.sante.length>0&&!B.accord;
function appliquer(s){const but=alerte()?'reprise':B.but,sensible=B.p.age<18||B.sante.includes('enceinte'),d=ymd(),kg=Charge.depart(Charge.liste(B.eq)),charge=Math.max(.6,Math.min(1.5,15/kg)),f=[.8,1,1.25][B.freq];
  Charge.regler(s,B.eq.kg);s.p={...B.p};s.eq={...s.eq,...B.eq};s.fragile=[...B.fragile];s.h={...B.h};s.types=[...B.types];s.medic=alerte()?1:0;
  if(!s.poids.some(z=>z.d===d)&&(!s.poids.length||s.poids[s.poids.length-1].v!==B.p.poids))s.poids=[...s.poids,{d,v:B.p.poids}];
  if(B.tour)s.tour=[...s.tour.filter(z=>z.d!==d),{d,v:B.tour}];
  s.t={...s.t,deficit:sensible||imc(B.p.poids,B.p.taille)<20?0:BUTS[but][3],...(sensible?{crea:0}:!s.t.crea?{crea:5}:{}),...(s.bilan?{}:{eau:B.p.sexe==='f'?2000:2500})};
  s.parc=[...(s.parc||[]).filter(p=>p.d<d),{d,k:BUTS[but][2],nb:B.nb}];
  // Les exercices jamais faits partent du niveau déclaré ; ceux qui ont une histoire la gardent.
  const faits=new Set(allWork().filter(w=>!w.tps).map(w=>w.x)),c={};for(const x in EXO){const e=EXO[x];if(faits.has(x)||e.kind==='flow'||e.perso)continue;
    if(e.kind==='interval'){s.prog[x]={lvl:B.freq===2&&!alerte()?1:0,reps:0,slow:0};continue}
    s.prog[x]={lvl:e.lvl0||0,reps:Math.max(e.lo,Math.min(e.hi,Math.round(e.start*f*(e.kb?charge:1)))),slow:0,...(e.kb?{kg}:{})}}
  for(const k in MAX)if(B.max[k]!=null&&!faits.has(k)&&!(s.tests||[]).some(t=>t[k]))c[k]=B.max[k];if('pushup'in c)c.dips=Math.round(c.pushup*.5);
  regler(s.prog,c);s.bilan={d,but:B.but,freq:B.freq,max:{...B.max},sante:[...B.sante],accord:B.accord}}
// Calcule sur une copie, sans rien enregistrer.
function essai(fn){const o=Store.state,v=Store.v;Store.state=clone(o);Store.v=(v||0)+1e6;try{appliquer(Store.state);return fn()}finally{Store.state=o;Store.v=v}}

/* ---------- Écrans ---------- */
const puce=(k,v,l,on)=>`<button type="button" data-a="bq" data-k="${k}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
const carte=(k,v,t,d,on)=>`<button type="button" class="prc" data-a="bq" data-k="${k}" data-v="${v}" aria-pressed="${on}"><b>${t}</b>${d?`<small>${d}</small>`:''}</button>`;
const champ=(id,l,v,o='inputmode="decimal"')=>`<label class="fd"><span>${l}</span><input id="b-${id}" ${o} autocomplete="off" value="${v??''}"></label>`;
const VUES=[
  ()=>`<p>Quelques questions, et le programme se règle sur toi. Rien ne quitte cet appareil${window.claude?' et ton compte Claude':''}.</p>${Object.entries(BUTS).map(([k,v])=>carte('but',k,v[0],v[1],B.but===k)).join('')}`,
  ()=>`<div class="grid"><label class="fd"><span>Sexe</span><select id="b-sexe"><option value="h">Homme</option><option value="f" ${B.p.sexe==='f'?'selected':''}>Femme</option></select></label>${champ('age','Âge',B.p.age)}${champ('taille','Taille, cm',B.p.taille)}${champ('poids','Poids, kg',b1(B.p.poids))}${champ('cible','Poids visé, facultatif',b1(B.p.cible))}${champ('tour','Tour de taille, cm, facultatif',b1(B.tour))}</div><p class="hint">Le sexe sert aux formules de dépense. Le tour de taille, au nombril, montre mieux que la balance si tu perds du gras.</p>`,
  ()=>`<p>Coche ce qui te concerne, ou passe à la suite.</p>${Object.entries(SANTE).filter(([k])=>k!=='enceinte'||B.p.sexe==='f').map(([k,l])=>carte('sante',k,l,'',B.sante.includes(k))).join('')}<p class="lab" id="lbf">Une zone fragile en permanence ?</p><div class="chips" role="group" aria-labelledby="lbf">${Object.entries(ZONES).map(([k,l])=>puce('fragile',k,l,B.fragile.includes(k))).join('')}</div>${alerte()?'<p class="hint">Demande l’avis d’un médecin avant de commencer. En attendant, le programme reste en reprise douce, sans saut.</p>':'<p class="hint">Les exercices qui sollicitent une zone cochée sont remplacés. C’est un choix prudent, pas un avis médical.</p>'}`,
  ()=>`<p class="lab" id="lbq">Tes trois derniers mois</p><div class="opts" role="group" aria-labelledby="lbq">${[['Presque pas de sport',''],['Une ou deux séances par semaine',''],['Trois séances ou plus par semaine','']].map((v,i)=>carte('freq',i,v[0],v[1],B.freq===i)).join('')}</div>${Object.entries(MAX).filter(([k])=>k!=='pullup'||B.eq.bar!==false).map(([k,[n,l]])=>`<p class="lab" id="lb-${k}">${n}</p><div class="chips" role="group" aria-labelledby="lb-${k}">${l.map(([t,v])=>puce('max-'+k,v,t,B.max[k]===v)).join('')}${puce('max-'+k,'','Je ne sais pas',B.max[k]==null)}</div>`).join('')}<p class="hint">Une estimation suffit. Le programme se corrige après chaque séance.</p>`,
  ()=>`<p>Touche ce que tu as sous la main. Sans rien, tout se fait au poids du corps.</p><div class="chips">${MATOS.map(([k,l])=>puce('eq',k,l,B.eq[k]!==false)).join('')}</div>${B.eq.kb!==false?`<p class="lab">Tes kettlebells et haltères</p>${Charge.puces(B.eq.kg,'data-a="bq" data-k="kgo"')}<div class="inl"><label for="b-kg">${B.eq.kg.length?'Ajouter un autre poids, en kg':'Poids, en kg'}</label><input id="b-kg" inputmode="decimal" autocomplete="off" value="${App.esc(B.kg??(B.eq.kg.length?'':15))}"><button type="button" class="gh" data-a="bq" data-k="kgp">Ajouter</button></div>`:''}<p class="lab">Chez toi</p><div class="chips">${puce('eq','calme','Pas de saut ni de bruit',!!B.eq.calme)}${puce('eq','petit','Peu de place',!!B.eq.petit)}</div><p class="hint">Sans barre ni charge, le dos travaille peu : le poids du corps offre peu d’exercices de tirage.</p>`,
  ()=>`<div class="grid">${champ('start','Début du travail',hm(B.h.start),'type="time"')}${champ('lunch','Déjeuner',hm(B.h.lunch),'type="time"')}${champ('end','Fin du travail',hm(B.h.end),'type="time"')}</div><p class="lab" id="lbn">Blocs par jour de télétravail</p><div class="seg" role="group" aria-labelledby="lbn">${[2,3,4,5].map(n=>puce('nb',n,n,B.nb===n)).join('')}</div><p class="hint">Un bloc dure de 3 à 10 minutes.</p>${JOURS.map((j,i)=>`<label class="fd rowf"><span>${cap(j)}</span><select id="b-j${i}">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${B.types[i]===k?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}`,
  ()=>{const m=mondayOf(ymd()),but=alerte()?'reprise':B.but,R=essai(()=>{const J=JOURS.map((_,i)=>plan(addD(m,i+7)).filter(s=>s.type==='work').map(s=>s.x)),vus=[...new Set(J.flat())].filter(x=>EXO[x].kind!=='flow').map(x=>rx(x,ymd())),p=Previ.poids();return{J,vus,vide:Object.keys(MUS).filter(k=>!J.flat().some(x=>EXO[x].mus===k)),kcal:kcalT(),prot:protT(),t:{...S().t},p}}),li=(a,b)=>`<li><span>${a}</span><b>${b}</b></li>`,nb=n=>n.toLocaleString('fr-FR');
    const pourquoi=[`Parcours « ${PARCOURS[BUTS[but][2]].n} » : ${PARCOURS[BUTS[but][2]].d}`,alerte()?'Reprise douce tant que tu n’as pas l’accord d’un médecin.':'',B.fragile.length?`Exercices remplacés pour ménager : ${B.fragile.map(z=>ZONES[z].toLowerCase()).join(', ')}.`:'',B.eq.calme?'Aucun saut.':'',B.freq===0?'Séries réduites pour redémarrer.':'',R.vide.length?`Avec ces choix, rien ne vise directement : ${R.vide.map(k=>MUS[k].toLowerCase()).join(', ')}.`:'',R.t.crea?'':'Pas de créatine : je n’ai pas de quoi la conseiller dans ton cas.',R.t.deficit?`Déficit de ${R.t.deficit} kcal par jour.`:'Aucun déficit calorique.'].filter(Boolean);
    return`<ul class="cues">${pourquoi.map(t=>`<li>${t}</li>`).join('')}</ul><h3>Ta semaine</h3><ul class="diff">${JOURS.map((j,i)=>`<li><b>${cap(j)}</b><span>${R.J[i].map(x=>EXO[x].n).join(', ')}</span></li>`).join('')}</ul><h3>Pour commencer</h3><ul class="log">${R.vus.slice(0,8).map(r=>li(r.name===r.e.n||r.e.lvls.length<2?r.e.n:`${r.e.n}<small> ${r.name}</small>`,rxText(r))).join('')}</ul><h3>Tes cibles du jour</h3><ul class="log">${li('Énergie',R.kcal?`${nb(R.kcal)} kcal`:'inconnue')}${li('Protéines',`${R.prot} g`)}${li('Eau',`${num(R.t.eau/1000)} L`)}</ul>${R.p.date&&R.p.date[0]!=null&&R.p.date[0]<=366?`<p>${kg(B.p.cible)} kg : au plus tôt vers le ${fr(addD(ymd(),R.p.date[0]),{day:'numeric',month:'long'})} si tu tiens le déficit. C’est une estimation, pas une promesse.</p>`:''}<p class="hint">Le choix des exercices et des séries est le mien. Le test de niveau, dans Réglages, « Toi et ton objectif », affinera les séries.</p>`},
];
const open=()=>{lireEtat();vue()};
function lireEtat(){const s=S();B={e:0,but:(s.bilan||{}).but||{muscle:'muscle',souffle:'souffle',doux:'reprise'}[Parcours.du(ymd())]||'gras',p:{...s.p,poids:refKg()},tour:null,sante:[...((s.bilan||{}).sante||[])],fragile:[...(s.fragile||[])],freq:(s.bilan||{}).freq??1,max:{pushup:null,pullup:null,plank:null,...(s.bilan||{}).max},eq:{rope:true,kb:true,banc:true,...s.eq,kg:s.eq.kg?Charge.liste():[]},h:{...s.h},types:[...s.types],nb:Parcours.nb(ymd()),accord:(s.bilan||{}).accord||0}}
function vue(){App.open(`<div class="etapes" role="img" aria-label="Étape ${B.e+1} sur ${TITRES.length}">${TITRES.map((_,i)=>`<i class="${i<=B.e?'on':''}"></i>`).join('')}</div><form id="fbil"><h2>${TITRES[B.e]}</h2>${VUES[B.e]()}<div class="act stick"><button class="go">${B.e===TITRES.length-1?'Lancer mon programme':'Continuer'}</button>${B.e?'<button type="button" class="gh" data-a="bprec">Retour</button>':S().bilan||S().p.age?'':'<button type="button" class="gh" data-a="import">Restaurer une sauvegarde</button>'}</div></form>`,{back:()=>B.e?prec():App.shut()})}
const prec=()=>{lire();B.e--;vue()};
// Recopie les champs de l'écran affiché. Renvoie un message si une valeur ne va pas.
function lire(){const v=id=>el(id)?el(id).value.trim():'',n=(id,a,b)=>App.val(v(id),a,b);
  if(el('age')){B.p={sexe:v('sexe'),age:n('age',14,100),taille:n('taille',120,230),poids:n('poids',30,300),cible:n('cible',30,300)};B.tour=n('tour',40,200);if(B.p.sexe!=='f')B.sante=B.sante.filter(k=>k!=='enceinte');
    if(!B.p.age||!B.p.taille||!B.p.poids)return'Il me faut ton âge, ta taille et ton poids.';if(v('cible')&&B.p.cible==null)return'Le poids visé n’est pas valable.';if(v('tour')&&B.tour==null)return'Le tour de taille doit être entre 40 et 200 cm.';
    const min=poidsMin(B.p.taille);if(B.p.cible&&B.p.cible<min)return`Ce poids visé te mettrait en maigreur. Choisis ${min} kg ou plus.`}
  if(el('kg')){B.kg=v('kg');if((B.kg||!B.eq.kg.length)&&!n('kg',1,60))return'Entre un poids entre 1 et 60 kg.'}
  if(el('start')){const h={start:v('start')&&toMin(v('start')),lunch:v('lunch')&&toMin(v('lunch')),end:v('end')&&toMin(v('end'))};JOURS.forEach((_,i)=>{B.types[i]=v('j'+i)});
    if(Object.values(h).includes('')||h.start+120>h.lunch||h.lunch+180>h.end)return'Garde au moins 2 h avant le déjeuner et 3 h après.';B.h=h}
  return''}
// Le poids saisi rejoint la liste : au bouton « Ajouter », ou en passant à la suite.
const garderKg=()=>{const n=el('kg')&&App.val(B.kg,1,60);if(n){B.eq.kg=Charge.ajouter(B.eq.kg,n);B.kg=null}};
const bascule=(l,v)=>l.includes(v)?l.filter(x=>x!==v):[...l,v];
const ACT={bilan:()=>open(),bprec:()=>prec(),medic:()=>{lireEtat();B.accord=1;Store.set(appliquer);App.render();App.toast('Programme remis sur ton but de départ.')},
  bq:b=>{const{k,v}=b.dataset,y=App.scroll(),m=lire();if(k==='kgp'){if(m||!B.kg)return App.toast(m||'Entre un poids entre 1 et 60 kg.');garderKg()}else if(k==='kgo'){B.eq.kg=B.eq.kg.filter(z=>z!==+v);if(!B.kg)B.kg=null}else if(k==='but')B.but=v;else if(k==='freq'||k==='nb')B[k]=+v;else if(k==='sante'||k==='fragile'){B[k]=bascule(B[k],v);if(k==='sante')B.accord=0}else if(k==='eq')B.eq[v]=v==='calme'||v==='petit'?!B.eq[v]:B.eq[v]===false;else B.max[k.slice(4)]=v===''?null:+v;vue();App.scroll(y)}};
const FORMS={fbil:()=>{const m=lire();if(m)return App.toast(m);garderKg();if(B.e<TITRES.length-1){B.e++;vue();return}Store.set(appliquer);App.shut();App.render();App.toast('Ton programme est prêt.')}};

return{open,regler,ACT,FORMS,
  // n blocs d'une journée : force et souffle d'abord, sur des muscles différents.
  reduire(r,n){if(r.length<=n)return r;const g=[],mus=new Set(),fort=x=>EXO[x].kind!=='flow'&&EXO[x].mus&&!mus.has(EXO[x].mus),cardio=x=>EXO[x].g==='cardio'&&!EXO[x].mus;
    for(const t of[fort,cardio,fort,fort,fort,x=>EXO[x].kind!=='flow',()=>true]){const x=g.length<n&&r.find(x=>!g.includes(x)&&t(x));if(x){g.push(x);mus.add(EXO[x].mus)}}return r.filter(x=>g.includes(x))},
  materiel(){const q={...LIEU0,...S().eq};return MATOS.filter(([k])=>q[k]!==false).map(([k,l])=>k==='kb'?`${l.toLowerCase()} de ${Charge.liste().map(num).join(', ').replace(/, (?=[^ ]+$)/,' ou ')} kg uniquement`:l.toLowerCase())}}})();
