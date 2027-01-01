// Preuve de progrès du mois : force, tour de taille, poids, et ce qui avait été prévu contre ce qui est arrivé.
const moyV=l=>l.reduce((a,b)=>a+b,0)/l.length;
const Preuve={
  dernier:m=>addD(Mois.voisin(m,1)+'-01',-1),
  // Prévisions notées une fois par mois et jamais retouchées ensuite. Une semaine au moins doit rester avant la fin du mois.
  figer(){const d=ymd();if(S().figeJ===d||!refKg())return;const m=d.slice(0,7),f=this.dernier(m),j=Previ.jours(f),o={...(S().prevu||{})[m]};
    if(j>=7){const P=o.poids?null:Previ.poids();if(P&&P.a){const a=P.a(j);o.poids={d,v:[a.b,a.h].map(x=>Math.round(x*10)/10)}}for(const k in TESTS)if(!o[k]){const t=Previ.test(k,f);if(t.v)o[k]={d,v:t.v}}}
    Store.set(s=>{s.figeJ=d;if(Object.keys(o).length)s.prevu={...s.prevu,[m]:o}})},
  // Écart entre les premières et les dernières pesées, trois au plus de chaque côté.
  poids(l){if(l.length<2)return null;const n=Math.min(3,l.length>>1);return[moyV(l.slice(0,n).map(p=>p.v)),moyV(l.slice(-n).map(p=>p.v))]},
  // Meilleure série de chaque séance, sur une même variante et à la même charge : les deux premières contre les deux dernières. Trois séances au moins. Revenu à une variante plus facile ou plus légère : aucun gain annoncé. Dès qu'une charge est connue, les séries sans charge ne comptent plus.
  force(a,b){const G={};for(const w of allWork()){const e=EXO[w.x];if(w.d<a||w.d>b||!e||!w.feel||e.kind!=='reps'&&e.kind!=='hold')continue;(G[w.x]=G[w.x]||[]).push(w)}
    const l=[];const cran=w=>(w.lvl||0)*1e3+(w.kg||0);for(const x in G){const W=G[x].some(w=>w.kg)?G[x].filter(w=>w.kg):G[x],n=Math.max(...W.map(cran)),Q=W.filter(w=>cran(w)===n),{lvl=0,kg}=Q[0],q=Q.map(w=>Math.max(...w.sets)),dur=n>Math.min(...W.map(cran));if(q.length<3){if(dur)l.push({x,lvl,kg,dur,b:q[q.length-1]});continue}if(cran(W[W.length-1])<n){l.push({x,lvl,kg,dur,b:q[q.length-1]});continue}const A=moyV(q.slice(0,2)),B=moyV(q.slice(-2));if(A>0)l.push({x,lvl,kg,a:Math.round(A),b:Math.round(B),p:B/A-1,dur})}
    const p=l.filter(q=>q.p!=null).map(q=>q.p);return{l:l.sort((q,r)=>!!r.dur-!!q.dur||(r.p||0)-(q.p||0)),moy:p.length?moyV(p):null,n:p.length}},
  // Blocs faits et prévus sur une liste de jours. Aujourd'hui, seuls les blocs déjà faits comptent.
  blocs(l){let faits=0,prevus=0;for(const d of l)for(const w of plan(d)){if(w.type!=='work'||w.pre||d===ymd()&&!w.done)continue;if(!w.rep&&!w.plus)prevus++;if(w.done)faits++}return{faits,prevus}},
  calc(m){const deb=m+'-01',fin=[this.dernier(m),ymd()].sort()[0],s=S(),T=Ceto.nets(s.tour).filter(t=>t.d<=fin),av=T.filter(t=>t.d<deb).pop(),du=T.filter(t=>t.d>=deb),t0=av||du[0],t1=du[du.length-1],P=Ceto.nets(s.poids).filter(p=>p.d<=fin);
    const{faits,prevus}=this.blocs(Mois.jours(m)),F=(s.prevu||{})[m]||{},moisP=P.filter(p=>p.d>=deb),pr=[];
    if(F.poids){const r=moisP.filter(p=>p.d>F.poids.d).slice(-3);pr.push({n:'Poids',u:' kg',f:F.poids,r:r.length?Math.round(moyV(r.map(p=>p.v))*10)/10:null,bas:1})}
    for(const k in TESTS)if(F[k]){const r=(s.tests||[]).filter(t=>t[k]>0&&t.d>F[k].d&&t.d<=fin).pop();pr.push({n:TESTS[k][0],u:TESTS[k][1]==='répétitions'?'':' '+TESTS[k][1],f:F[k],r:r?r[k]:null})}
    return{force:this.force(deb,fin),force0:this.force(s.start,fin),taille:t1&&t0!==t1?[t0.v,t1.v]:null,taille0:T.length>1?[T[0].v,T[T.length-1].v]:null,poids:this.poids(moisP),poids0:this.poids(P),prevus,faits,pr}},
  // Départ et arrivée du cycle qui contient le jour d. Départ : mesure la plus proche du début, à 4 semaines près. Arrivée : la dernière, à partir de la semaine 9. Sinon null. Le jour où un cycle suit l'autre compte pour les deux.
  cycle(d){const s=S(),deb=debutCycle(d),suiv=(s.cycles||[]).find(c=>c>deb&&c<=ymd()),fin=suiv||ymd(),ec=m=>Math.round(Math.abs(dt(m.d)-dt(deb))/864e5),
      bouts=l=>{l=l.filter(m=>m.d<=fin).sort((a,b)=>a.d<b.d?-1:1);return[l.filter(m=>ec(m)<=28).sort((a,b)=>ec(a)-ec(b))[0]||null,l.filter(m=>m.d>=addD(mondayOf(deb),56)).pop()||null]},
      P=Ceto.nets(s.poids),[a,b]=bouts(P),moy=(m,i,j)=>m&&{d:m.d,v:Math.round(moyV(P.filter(p=>p.d>=addD(m.d,i)&&p.d<=addD(m.d,j)).map(p=>p.v))*10)/10};
    return{deb,suiv,l:[...Object.entries(TESTS).map(([k,[n,u]])=>{const[a,b]=bouts((s.tests||[]).filter(t=>t[k]!=null).map(t=>({d:t.d,v:t[k]})));return{n,u:u==='répétitions'?'':' '+u,a,b}}),{n:'Poids',u:' kg',a:moy(a,0,6),b:moy(b,-6,0)}]}},
  // Ce qu'il reste à mesurer avant la fin du mois : [touche, nom].
  manque(m){const l=[];if(!Ceto.nets(S().tour).some(t=>t.d>=addD(this.dernier(m),-9)))l.push(['vtour','ton tour de taille']);if(!(S().tests||[]).some(t=>t.d>=addD(this.dernier(m),-9)))l.push(['cal','un test de force']);return l},

  /* ---------- Affichage ---------- */
  signe:(v,u,n=1)=>(v=+v.toFixed(n),`${v>0?'+':v<0?'−':''}${num(Math.abs(v).toFixed(n))}${u}`),
  ligne:q=>`<li><span>${variante(EXO[q.x],q.lvl).n}${Charge.texte(q.x,q.kg)}${q.dur?`<br><small>${q.kg?'Charge plus lourde':'Variante plus dure'} qu’en début de période</small>`:''}</span><b>${q.a!=null?`${q.a} → ${q.b}`:q.b}${EXO[q.x].kind==='hold'?' s':''}</b></li>`,
  // Quatre chiffres du mois, avec l'écart depuis le départ dessous.
  chiffres(c){const S1=(q,u)=>q?this.signe(Math.round((q[1]-q[0])*10)/10,u):null,li=(n,v,d,vide)=>`<div><dt>${n}</dt><dd>${v??`<i>${vide[0]}</i>`}</dd>${d?`<small>${d} depuis le départ</small>`:v==null?`<small>${vide[1]}</small>`:''}</div>`,pc=f=>f.moy==null?null:this.signe(Math.round(f.moy*100),' %',0);
    return`<dl class="preuve">${li('Force',pc(c.force),pc(c.force0),['Pas encore','Il faut trois séances du même exercice'])}${li('Tour de taille',S1(c.taille,' cm'),S1(c.taille0,' cm'),['Pas encore','Il faut deux mesures'])}${li('Poids',S1(c.poids,' kg'),S1(c.poids0,' kg'),['Pas encore','Il faut deux pesées'])}${li('Blocs faits',c.prevus?`${c.faits} sur ${c.prevus}`:null,'',['Aucun','Rien de prévu ce mois-ci'])}</dl>`},
  // Perte trop rapide pour protéger le muscle.
  vite:(t,cur)=>t<-.7||-t/cur*100>1,
  // « Ça marche » seulement si force et poids sont mesurés et que rien ne va contre l'objectif. Une seule bonne mesure : « Bon début ».
  // f : gain de force en %, t : kg par semaine, tour : écart du tour de taille en cm. Sous 5 % de force, 0,1 kg ou 1 cm, l'écart ne dit rien.
  conclusion(f,t,tour=0){if(f==null&&t==null)return'Encore trop tôt pour juger';
    const cur=avg7(),but=S().p.cible,gras=(S().bilan||{}).but==='gras',sens=(v,m)=>v>m?1:v<-m?-1:0,s=sens(t,.1),F=sens(f,4.9),vise=but?sens(but-cur,.5):gras?-1:null,vite=t!=null&&this.vite(t,cur),large=tour>=1&&vise===-1,
      poids=t==null||!vite&&(vise==null||s===vise),ok=poids&&!large&&(f==null?vise!=null:F>0);
    const l=[f!=null&&`ta force ${F>0?'monte':F<0?'baisse':'est stable'}`,t!=null&&`ton poids ${vite?'baisse trop vite':s?`${s>0?'monte':'baisse'}${but&&s===vise?' vers ton objectif':''}`:'est stable'}`].filter(Boolean).join(' et ')+(large?', mais ton tour de taille augmente':'');return ok?`${f==null||t==null?'Bon début':'Ça marche'} : ${l}`:cap(l)},
  // reg : part de blocs faits, de 0 à 1, et la période qu'elle couvre. La force se juge sur 28 jours, comme le poids.
  carte(reg,depuis){const T=Ceto.nets(S().tour).filter(q=>q.d>=addD(ymd(),-35)),g=this.force(addD(ymd(),-28),ymd()).moy,F=g==null?null:Math.round(g*100),t=trend(),cur=avg7(),li=(n,v,d)=>`<div><dt>${n}</dt><dd>${v??'–'}</dd><small>${d}</small></div>`;
    return`<section class="card"><h2>${this.conclusion(F,t,T.length>1?T[T.length-1].v-T[0].v:0)}</h2><dl class="preuve trois">${li('Force',F==null?null:this.signe(F,' %',0),F==null?'après 3 séances du même exercice':'sur 28 jours')}${li('Poids',t!=null?this.signe(t,' kg'):cur?`${kg(cur)} kg`:null,t!=null?'par semaine':/cycle|reprise/.test(Ceto.etat().phase)?'tendance en pause, cycle cétogène':'tendance après 5 pesées sur 2 semaines')}${li('Régularité',reg==null?null:`${Math.round(reg*100)} %`,`des blocs ${depuis}`)}</dl>${F==null&&t==null?'':'<div class="act"><button class="gh" data-a="mois">Bilan du mois</button></div>'}</section>`},
  barre(q){const[a,b]=q.f.v,r=q.r,vs=[a,b,...(r==null?[]:[r])],l=Math.min(...vs),h=Math.max(...vs),z=Math.max((h-l)*.25,.5),X=v=>((v-l+z)/(h-l+2*z)*100).toFixed(1);
    const dit=r==null?'Pas encore mesuré':r>=a&&r<=b?'Dans la fourchette':q.bas?r<a?'Plus bas que prévu':'Plus haut que prévu':r>b?'Mieux que prévu':'Moins que prévu',f=v=>num(v)+q.u;
    return`<div class="pvr"><p><b>${q.n}</b><span>${dit}</span></p><div class="pvb"><i style="left:${X(a)}%;width:${Math.max(2,X(b)-X(a))}%"></i>${r==null?'':`<u style="left:${X(r)}%"></u>`}</div><small>Prévu le ${fr(q.f.d,{day:'numeric',month:'long'})} : ${a===b?f(a):`${num(a)} à ${f(b)}`}. ${r==null?'':`Réel : ${f(r)}.`}</small></div>`},
  detail(m){const c=this.calc(m),man=m===ymd().slice(0,7)?this.manque(m):[],F=c.force.l.slice(0,6);
    return this.chiffres(c)+`<h3>Prévu contre réel</h3>${c.prevus?`<div class="pvr"><p><b>Blocs</b><span>${Math.round(c.faits/c.prevus*100)} %</span></p><div class="bar"><i style="width:${Math.min(100,c.faits/c.prevus*100)}%"></i></div><small>${c.faits} faits sur ${c.prevus} prévus.</small></div>`:''}${c.pr.map(q=>this.barre(q)).join('')}${c.pr.length?'':`<p>Aucune prévision n’a été notée ce mois-là. Elle se note en début de mois, avec une pesée et un test.</p>`}
    <h3>Force</h3>${F.length?`<ul class="log">${F.map(this.ligne).join('')}</ul><p class="hint">Meilleure série : deux premières séances contre deux dernières, à variante et charge égales. Une partie du gain vient de l’habitude du geste.</p>`:'<p>Il faut trois séances notées du même exercice pour comparer.</p>'}
    ${S().poids.some(p=>p.d.startsWith(m)&&Ceto.faussee(p.d))?'<p class="hint">Les mesures prises pendant un cycle cétogène et la semaine qui suit sont écartées : l’eau les fausse.</p>':''}${man.length?`<p class="hint">Pour compléter ce mois : ${man.map(q=>q[1]).join(' et ')}.</p>`:''}`},
};
