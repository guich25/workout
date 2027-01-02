// Boucle hebdomadaire sans API : un récap à coller dans une IA, puis sa réponse vérifiée avant d'être appliquée.
const JOURS=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
const FEEL={easy:'facile',good:'juste bien',tough:'difficile, mais terminé',partial:'pas terminé',hard:'trop dur'};
const MAXB={tele:5,bureau:2,leger:2,repos:1};
const Coach={
  FORMAT:'workout-semaine-1',
  // Bornes acceptées pour un exercice. Tout ce qui en sort est refusé.
  lim(x){const e=EXO[x],n=e.lvls.length-1;if(e.kind==='flow')return null;if(e.kind==='interval')return{niveau:[0,n]};
    return{niveau:[0,n],series:[1,x==='swing'?8:6],repetitions:e.kind==='hold'?[10,Math.max(90,e.hi)]:[1,e.hi],repos:[30,180],...(this.rythme(x)?{rythme:['auto',...Object.keys(RYTHMES).filter(k=>!EXO[x].sans?.includes(k))]}:{})}},
  // Exercices dont le tempo peut changer : une descente freinée, sans saut.
  rythme:x=>EXO[x].kind==='reps'&&EXO[x].ecc!=null&&!EXO[x].bruit&&EXO[x].ph.length<4,
  // Programme prévu pour une semaine, au format attendu en réponse.
  base(mon){const jours={},ex={};for(let i=0;i<7;i++){const d=addD(mon,i);jours[JOURS[i]]=blocs(d);for(const x of jours[JOURS[i]])if(!ex[x]&&this.lim(x)){const r=withOv(mon,semDe(mon),()=>rx(x,d));ex[x]=r.on?{niveau:r.lvl}:{niveau:r.lvl,series:r.sets,repetitions:r.reps,repos:r.rest,...(r.cle?{rythme:'auto'}:{})}}}
    return{format:this.FORMAT,semaine:mon,bilan:'deux ou trois phrases sur ma semaine',jours,exercices:ex,conseils:['un conseil court']}},
  recap(src,mon,o={}){
    const s=S(),L=[],n1=v=>num(Math.round(v*10)/10),days=Array.from({length:7},(_,i)=>addD(src,i)).filter(d=>d>=s.start&&d<=ymd()),D=d=>fr(d,{weekday:'long',day:'numeric',month:'long'});
    L.push('Tu es mon coach sportif. Voici le récap de ma semaine d’entraînement, puis le programme prévu pour la semaine suivante. Adapte ce programme à mes résultats et à mon ressenti.','',
      'OBJECTIF',`Perdre du poids en gagnant du muscle, avec des blocs courts répartis dans la journée de travail.${o.perso&&s.p.cible?` Poids visé : ${kg(s.p.cible)} kg.`:''}`);
    if(s.defi)L.push('','DÉFI EN COURS',`${s.defi.but} ${DEFIS[s.defi.k].u} d’affilée. Record actuel : ${Defi.record(s.defi.k)}.`);
    if(o.perso)L.push('','PROFIL',`${s.p.sexe==='f'?'Femme':'Homme'}, ${s.p.age} ans, ${s.p.taille} cm, ${kg(refKg())} kg à la dernière pesée.`);
    L.push('',`SEMAINE ÉCOULÉE (à partir du ${fr(src,{day:'numeric',month:'long',year:'numeric'})}, semaine ${weekNo(addD(src,6))} du programme, phase ${phaseOf(weekNo(addD(src,6))).n.toLowerCase()})`);
    if(!days.length)L.push('Aucun jour enregistré.');
    let pr=0,dn=0;
    for(const d of days){const p=plan(d).filter(z=>z.type==='work'&&!z.pre),x=Object.entries(Store.day(d).done||{}).filter(([k,v])=>v.x&&k[0]==='x').map(([,v])=>v);
      const line=(v,q)=>{const e=EXO[v.x],r=v.tps?`${v.tps.join(', ')} s de travail au temps`:e.kind==='reps'?`${v.sets.join(', ')} répétitions${v.side>1?' par côté':''}${q?` (prévu ${rxText(q)})`:''}`:e.kind==='hold'?`${v.sets.join(', ')} s${v.side>1?' par côté':''}`:`${mins(v.sec)} min${v.feel==='partial'?`, tours de ${v.sets.join(', ')} s`:''}`;return`${e.n}${Charge.texte(v.x,v.kg)}${v.ry?`, rythme ${RYTHMES[v.ry].n.toLowerCase()}`:''}${e.lvls.length>1?` [niveau ${v.lvl}]`:''} : ${r}, ressenti ${v.feel?FEEL[v.feel]:'non indiqué'}`};
      const J=Store.day(d);L.push(`- ${cap(D(d))}, ${TYPES[dayType(d)].toLowerCase()}${J.court?', journée chargée (programme réduit)':''}${o.perso&&J.som!=null?`, sommeil ${SOMMEIL[J.som].toLowerCase()}`:''}${o.perso&&J.dodo?`, ${Sante.duree(J.dodo)} de sommeil mesurées`:''}${o.perso&&(J.mal||[]).length?`, gêne : ${J.mal.map(z=>ZONES[z].toLowerCase()).join(', ')}`:''}`);
      for(const z of p){if(d===ymd()&&!z.done&&!z.skip&&z.time>nowM()){L.push(`  - ${z.t} : prévu plus tard aujourd’hui`);continue}pr++;if(z.done){dn++;L.push('  - Fait. '+line(z.done))}else L.push(`  - ${z.skip?'Passé volontairement':'Non fait'}. ${z.t} (${rxText(z.r)})`)}
      for(const v of x)L.push('  - En plus. '+line(v))}
    L.push(`Blocs faits : ${dn} sur ${pr} prévus.`);
    const T=days.map(totals),av=k=>{const a=T.map(t=>t[k]).filter(Boolean);return a.length?[a.reduce((p,c)=>p+c,0)/a.length,a.length]:null},w=av('eau'),p=av('prot'),g=protT();
    L.push('','NUTRITION (seulement ce que j’ai noté, un jour absent n’est pas un zéro)',
      `Eau : ${w?`${n1(w[0]/1000)} L en moyenne sur ${w[1]} jours notés`:'non notée'}, cible ${num(s.t.eau/1000)} L.`,
      `Protéines : ${p?`${Math.round(p[0])} g en moyenne sur ${p[1]} jours notés`:'non notées'}${g&&o.perso?`, cible ${g} g`:''}.`,
      `Créatine : notée ${T.filter(t=>t.crea).length} jour(s) sur ${days.length}.`,...(o.perso?Ceto.recap(src,addD(mon,6)):[]));
    if(o.perso){const end=addD(src,6),mean=(a,b)=>{const z=s.poids.filter(v=>v.d>=a&&v.d<=b);return z.length?z.reduce((q,c)=>q+c.v,0)/z.length:null},c=mean(src,end),b=mean(addD(src,-7),addD(src,-1)),t=s.tour.filter(v=>v.d<=end).slice(-2);
      L.push('','MESURES',`Poids moyen de la semaine : ${c?kg(c)+' kg':'non mesuré'}. Semaine précédente : ${b?kg(b)+' kg':'non mesuré'}.`,`Tour de taille : ${t.length?t.map(v=>`${kg(v.v)} cm le ${fr(v.d,{day:'numeric',month:'long'})}`).join(', puis '):'non mesuré'}.`)}
    L.push('','MON COMMENTAIRE',(o.note||'').trim()||'Aucun commentaire.');
    const B=this.base(mon),ids=Object.keys(EXO).filter(x=>real(x)===x&&(!EXO[x].avance||EXO[x].perso||(Figure.courante()||{}).x===x));
    L.push('','EXERCICES AUTORISÉS (identifiant : nom, muscles, niveaux du plus facile au plus dur, bornes)',...ids.map(x=>{const e=EXO[x],l=this.lim(x);return`- ${x} : ${e.n}, ${`${GRP[e.g].toLowerCase()}${e.mus?`, compte pour ${MUS[e.mus].toLowerCase()}`:''}${e.bruit?', avec sauts':''}`}. ${l?e.lvls.map((v,i)=>`${i} = ${v}`).join(' ; ')+(l.series?`. series ${l.series.join(' à ')}, repetitions ${l.repetitions.join(' à ')}${e.kind==='hold'?' (en secondes)':e.side?' (par côté)':''}, repos ${l.repos.join(' à ')} s${e.sans?`, sans le rythme ${e.sans.join(' ni ')}`:''}`:'')+(e.kb?`. Charge prévue : ${num(rx(x,mon).kg)} kg`:''):'Rien à régler'}.`}),
      '','RYTHMES (champ "rythme", seulement là où il figure dans l’exemple)','- auto : le programme choisit et alterne selon la phase.',...Object.entries(RYTHMES).map(([k,v])=>`- ${k} : ${v.d}`),'',
      `Matériel : ${Bilan.materiel().join(', ')||'aucun'}, tapis.`,
      '','TYPE DE CHAQUE JOUR DE LA SEMAINE À PLANIFIER (nombre de blocs maximum)',...JOURS.map((j,i)=>{const t=dayType(addD(mon,i));return`- ${j} : ${TYPES[t].toLowerCase()}, ${MAXB[t]} au maximum`}),
      '','RÈGLES','- Appuie-toi seulement sur les données ci-dessus. Si une information te manque, dis-le au lieu de l’inventer.','- Change peu de choses à la fois : une ou deux répétitions, ou une série, par exercice. Allège ce qui était « trop dur », « pas terminé » ou non fait. Garde la même dose après « difficile, mais terminé ».','- Garde au moins deux jours par semaine pour les pectoraux, le dos et les cuisses, sauf si mon commentaire l’empêche.','- Si je signale une douleur, retire les exercices concernés et conseille-moi de consulter.','- Utilise uniquement les identifiants et les bornes ci-dessus.','- Les répétitions valent pour la charge prévue de chaque exercice. Commente la charge si besoin, mais ne l’ajoute pas au JSON : l’application la choisit.',
      '','RÉPONSE ATTENDUE','Explique tes choix en quelques phrases, puis termine par un seul bloc de code JSON, exactement dans ce format. L’exemple contient le programme prévu : modifie-le.','','```json',this.pretty(B),'```');
    return L.join('\n')},
  pretty(o){return JSON.stringify(o,null,1).replace(/\[\s+([^\[\]{}]*?)\s+\]/g,(_,a)=>'['+a.replace(/\s*\n\s*/g,' ')+']').replace(/\{\s+("niveau"[^{}]*?)\s+\}/g,(_,a)=>'{'+a.replace(/\s*\n\s*/g,' ')+'}')},
  extract(t){
    // Garde le dernier objet JSON complet qui porte notre format, quel que soit le texte autour.
    // À chaque accolade, le texte d'origine d'abord : ses guillemets “ ” et « » peuvent être du contenu. Sinon ils remplacent les guillemets droits. Un caractère pour un : les positions restent les mêmes.
    t=String(t);const essais=[t,t.replace(/[\u201c\u201d]/g,'"'),t.replace(/[\u201c\u201d\u00ab\u00bb]/g,'"')];let found=null;
    for(let i=0;i<t.length;i++){if(t[i]!=='{')continue;
      for(const e of essais){const j=this.fin(e,i);if(j<0)continue;
        // Hors des textes seulement : virgule en trop retirée, espace insécable remplacée.
        try{const o=JSON.parse(e.slice(i,j+1).replace(/"(?:\\.|[^"\\])*"|,(?=\s*[}\]])|[\u00a0\u202f]/g,m=>m[0]==='"'?m:m===','?'':' '));if(o&&(o.jours||o.format)){found=o;i=j;break}}catch(_){}}}
    return found},
  // Position de l'accolade qui ferme celle de i, sans compter celles des textes, ou -1.
  fin(t,i){let n=0,q=false;for(let j=i;j<t.length;j++){const c=t[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')n++;else if(c==='}'&&!--n)return j}return -1},
  // Renvoie {err:[…]} ou {ov, warn, bilan, conseils}. Rien n'est enregistré ici.
  read(text,mon){
    const o=this.extract(text),err=[],warn=[];
    if(!o)return{err:['Je ne trouve pas de bloc JSON complet dans ce texte. Copie toute la réponse de l’IA, jusqu’à la dernière accolade.']};
    if(o.format!==this.FORMAT)err.push(`Le champ "format" doit valoir "${this.FORMAT}".`);
    if(o.semaine!==mon)err.push(`Le champ "semaine" doit valoir "${mon}".`);
    const own=(a,k)=>Object.prototype.hasOwnProperty.call(a,k),obj=v=>v&&typeof v==='object'&&!Array.isArray(v),show=v=>String(typeof v==='object'?JSON.stringify(v):v).slice(0,40);
    const j=[],ex={};
    if(!obj(o.jours))err.push('Le champ "jours" manque.');else{
      for(const k of Object.keys(o.jours))if(!JOURS.includes(k))err.push(`Jour inconnu : "${show(k)}".`);
      JOURS.forEach((n,i)=>{const l=own(o.jours,n)?o.jours[n]:null,t=dayType(addD(mon,i));if(!Array.isArray(l)){err.push(`Le jour "${n}" doit contenir une liste, même vide.`);return}
        if(l.length>MAXB[t])err.push(`${cap(n)} : ${l.length} blocs, ${MAXB[t]} au maximum.`);
        const ok=l.filter(x=>typeof x==='string'&&own(EXO,x));l.filter(x=>!ok.includes(x)).forEach(x=>err.push(`${cap(n)} : exercice inconnu "${show(x)}".`));
        ok.filter(x=>real(x)!==x).forEach(x=>err.push(`${cap(n)} : ${EXO[x].n} demande un matériel que tu n’as pas.`));
        if(new Set(ok).size<ok.length)err.push(`${cap(n)} : le même exercice apparaît deux fois.`);j[i]=ok})}
    if(o.exercices!=null&&!obj(o.exercices))err.push('Le champ "exercices" doit être un objet.');
    else for(const x of Object.keys(o.exercices||{})){
      if(!own(EXO,x)){err.push(`Exercice inconnu "${show(x)}".`);continue}
      const l=this.lim(x),v=o.exercices[x],r={};if(!l)continue;if(!obj(v)){err.push(`${EXO[x].n} : valeurs illisibles.`);continue}
      for(const f in l){if(v[f]==null)continue;if(f==='rythme'){if(!l.rythme.includes(v.rythme))err.push(`${EXO[x].n} : rythme inconnu "${show(v.rythme)}".`);else if(v.rythme!=='auto')r.rythme=v.rythme;continue}const n=v[f];if(!Number.isInteger(n)||n<l[f][0]||n>l[f][1])err.push(`${EXO[x].n} : "${f}" vaut ${show(n)}, il faut un entier entre ${l[f][0]} et ${l[f][1]}.`);else r[f]=n}
      // Ces répétitions ont été choisies pour la charge du moment : elle est gardée avec elles.
      if(r.repetitions&&EXO[x].kb)r.kg=withOv(mon,semDe(mon),()=>rx(x,mon)).kg;
      if(Object.keys(r).length)ex[x]=r}
    if(err.length)return{err};
    // Les jours déjà passés, et aujourd'hui s'il est entamé, gardent leur programme.
    const keep=i=>{const d=addD(mon,i);return d<ymd()||d===ymd()&&Object.values(Store.day(d).done||{}).some(v=>v.x)};
    const ov={at:Date.now(),j:j.map((l,i)=>keep(i)?null:l),ex},avant=f=>withOv(mon,semDe(mon),f),A=avant(()=>load(mon)),B=load(mon,ov);
    for(const k in MUS)if(B[k]>A[k]*1.3&&B[k]-A[k]>=3)warn.push(`${MUS[k]} : ${A[k]} séries prévues, ${B[k]} proposées. La hausse est forte.`);
    for(const k of['pec','dos','jam'])if(A[k]&&!B[k])warn.push(`${MUS[k]} : plus aucune série cette semaine-là.`);
    for(const x in ex){const a=avant(()=>rx(x,mon)),b=withOv(mon,ov,()=>rx(x,mon));if(a.reps&&a.lvl===b.lvl&&b.reps*b.sets>a.reps*a.sets*1.5)warn.push(`${EXO[x].n} : ${rxText(a)} devient ${rxText(b)}. C’est un grand saut.`);if(b.lvl>a.lvl+1)warn.push(`${EXO[x].n} : la proposition saute un niveau de difficulté.`)}
    const txt=(v,n)=>typeof v==='string'?v.slice(0,n):'';
    return{ov:{...ov,bilan:txt(o.bilan,900),conseils:(Array.isArray(o.conseils)?o.conseils:[]).map(c=>txt(c,300)).filter(Boolean).slice(0,6)},warn,A,B}},
  apply(mon,ov){Store.set(s=>{s.sem={...s.sem,[mon]:ov}})},
  drop(mon){Store.set(s=>{s.sem={...s.sem};delete s.sem[mon]})},
};
