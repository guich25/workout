// Prévisions : poids, répétitions maximales, endurance. Toujours une fourchette, jamais une promesse.
// Départ : études ou calcul publié. Ensuite, les mesures réelles prennent le dessus à mesure qu'elles s'accumulent.
const TESTS={pushup:['Pompes','répétitions'],pullup:['Tractions','répétitions'],dips:['Dips','répétitions'],plank:['Gainage','s'],corde:['Corde sans pause','s'],course:['Course de 12 minutes','m']};
/* Gain moyen observé, en % : [bas, haut] ramené à la durée de l'étude en semaines. Un test absent n'a pas d'étude trouvée. */
const GAIN={
  pushup:{v:[28,57],sem:12,d:'Deux groupes militaires : +28 % en 10 semaines et +57 % en 12 semaines, avec bien plus d’entraînement que toi.'},
  pullup:{v:[0,21],sem:10,d:'Une seule étude trouvée : +21 % en 10 semaines chez des cadets. Le bas à zéro est mon choix, par prudence.'},
  course:{v:[0,10.5],sem:8,d:'Corde à sauter 8 semaines : environ +10,5 % de VO2max. Le bas à zéro est mon choix, car ton volume est différent.'},
};
const Previ={
  // Fin du cycle de 12 semaines, ou 4 semaines plus loin quand il est terminé.
  fin(){const f=addD(mondayOf(debutCycle(ymd())),83);return f>addD(ymd(),13)?f:addD(ymd(),28)},
  jours(d){return(dt(d)-dt(ymd()))/864e5},
  // Combine deux estimations : la plus précise pèse le plus.
  mele(a,b){if(!a||!b)return a||b;const p=1/a.e**2,q=1/b.e**2;return{m:(a.m*p+b.m*q)/(p+q),e:Math.sqrt(1/(p+q)),part:q/(p+q)}},
  // Part des blocs faits sur les 28 derniers jours, null avant 10 jours de recul.
  assidu(){let n=0,o=0,j=0;for(let i=1;i<=28;i++){const d=addD(ymd(),-i);if(d<S().start)break;j++;for(const s of plan(d))if(s.type==='work'&&!s.pre&&!s.plus){o++;if(s.done)n++}}return j>=10&&o?n/o:null},

  // Pente mesurée sur 28 jours et son incertitude, en kg par semaine.
  pente(){const t=trend();if(t==null)return null;const a=Ceto.nets(S().poids).filter(v=>dt(v.d)>=dt(addD(ymd(),-28))),X=a.map(v=>dt(v.d)/6048e5),mx=X.reduce((p,c)=>p+c)/a.length,my=a.reduce((p,c)=>p+c.v,0)/a.length;
    const r=a.reduce((p,c,i)=>p+(c.v-my-t*(X[i]-mx))**2,0)/(a.length-2),se=Math.sqrt(r/X.reduce((p,c)=>p+(c-mx)**2,0));return{m:t,e:Math.max(.08,se*1.5),n:a.length}},
  poids(){
    const cur=avg7(),but=S().p.cible,b=bmr();if(!cur)return{manque:'Il me faut au moins une pesée.'};
    if(!b)return{manque:'Il me faut ton âge et ta taille pour estimer ta dépense.'};
    // Bas : règle de Hall (24 kcal par jour valent 1 kg à terme, la moitié en un an). Haut : 7 700 kcal par kg. Dépense connue à 5 % près.
    const D=deficit(),inc=b*S().t.act*.05,lent=-(D-inc)/24/2/52.18,vite=-(D+inc)*7/7700,avant={m:(lent+vite)/2,e:Math.abs(lent-vite)/3},mes=this.pente(),r=this.mele(avant,mes);
    const bas=r.m-1.5*r.e,haut=r.m+1.5*r.e,fin=this.fin(),sem=this.jours(fin)/7,stop=v=>but&&but<cur&&v<but?but:v;
    const quand=p=>but&&but<cur&&p<-.02?Math.ceil((cur-but)/-p*7):null;
    return{cur,but,fin,sem,rate:[bas,haut],v:[stop(cur+bas*sem),stop(cur+haut*sem)],date:[quand(bas),quand(haut)],mes,part:r.part||0,a:v=>({b:stop(cur+bas*v/7),h:stop(cur+haut*v/7)})}},

  tests(k){return(S().tests||[]).filter(t=>t[k]>0).sort((a,b)=>a.d<b.d?-1:1)},
  // Prévision d'un test maximal : gain relatif par semaine tiré des études, corrigé par l'écart entre les tests.
  test(k,fin=this.fin()){
    const T=this.tests(k),G=GAIN[k],hold=k==='plank'||k==='corde',E=EXO[k];if(!T.length)return{k,manque:'test'};
    const z=T[T.length-1],fait=k in EXO?allWork().filter(w=>w.x===k&&w.d>z.d&&w.lvl===(E.lvls.length>1?Math.max(1,E.lvls.length-1):0)).flatMap(w=>w.sets):[],cur=Math.max(z[k],...fait);
    const as=this.assidu(),f=as==null?1:Math.min(1,as);
    let a=null,larg=0;if(G){const[l,h]=G.v.map(v=>v/100/G.sem*f);a={m:(l+h)/2,e:Math.max(.02,(l+h)/2)};larg=Math.max(.004,(h-l)/3)}
    // Mesure : il faut deux tests à deux semaines d'écart. L'erreur d'un test est prise à 1,5 répétition, ou 5 % pour une durée ou une distance.
    let b=null;const p=T.find(t=>(dt(z.d)-dt(t.d))/864e5>=14);if(p){const w=(dt(z.d)-dt(p.d))/6048e5,er=hold||k==='course'?.05*z[k]:1.5;b={m:(z[k]-p[k])/p[k]/w,e:Math.max(.004,er*1.4/p[k]/w)}}
    // Les réponses individuelles varient beaucoup : la moyenne des études pèse donc peu face à tes tests. Tes tests déplacent la fourchette sans l'élargir.
    const r=this.mele(a,b);if(!r)return{k,cur,manque:'second',d:z.d};if(larg)r.e=larg;
    // Sans mesure personnelle, le gain n'est pas prolongé au-delà de la durée de l'étude. Course : VO2max = 22,351 × km − 11,288 (Bandyopadhyay 2014, d'après Cooper).
    const sem=this.jours(fin)/7,h=b?sem:Math.min(sem,G.sem),gain=q=>{const v=k==='course'?((cur-505)*(1+q*h)+505):cur*(1+q*h);return Math.max(0,v)};
    let lo=gain(r.m-1.5*r.e),hi=gain(r.m+1.5*r.e);const ar=k==='course'?v=>Math.round(v/10)*10:Math.round;lo=ar(lo);hi=Math.max(lo,ar(hi));
    return{k,cur,taux:[r.m-1.5*r.e,r.m+1.5*r.e],v:[lo,hi],part:r.part||0,etude:!!G,d:z.d,fin}},

  // Rejoue les règles du programme jusqu'à la fin. r : part des séances qui font progresser. Plafond : 85 % du maximum prévu.
  programme(r){
    const sim={},acc={},vu={},fin=this.fin(),m={pushup:1,pullup:1,dips:1,plank:1};for(const k in m)m[k]=this.test(k).v;
    for(let d=addD(ymd(),1);d<=fin;d=addD(d,1))for(const x of blocs(d)){const e=EXO[x];if(e.kind==='flow'||!e.start)continue;const s=sim[x]||(sim[x]=Charge.prog(x));vu[x]=(vu[x]||0)+1;acc[x]=(acc[x]||0)+r;
      if(acc[x]<1)continue;acc[x]--;const n=nextProg(x,[999],'good',s),haut=e.lvls.length>1?s.lvl>0:true;
      if(m[x]&&haut&&n.lvl===s.lvl&&n.reps>s.reps&&n.reps>Math.max(s.reps,m[x][1]*.85))continue;sim[x]=n}
    return{sim,vu}},
  exercices(){
    const as=this.assidu(),f=as==null?1:as,bas=this.programme(.5*f),haut=this.programme(f);
    return Object.keys(haut.sim).map(x=>({x,n:haut.vu[x],now:Charge.prog(x),a:bas.sim[x],b:haut.sim[x]})).sort((p,q)=>q.n-p.n)},
  // Minutes d'effort de cardio prévues sur une semaine.
  cardio(d){let s=0;for(let i=0;i<7;i++){const q=addD(mondayOf(d),i);for(const x of blocs(q)){const r=EXO[x].g==='cardio'&&rx(x,q);if(r&&r.on)s+=r.on*r.sets}}return s/60},
};
