// Carnet : mensurations, autres activités, pas, bilan du mois, exercices personnels et ton du coach.

/* ---------- Mensurations ---------- */
const MENS={poitrine:['Poitrine','Bras relâchés, ruban à l’horizontale'],bras:['Bras','Au plus large, muscle relâché'],hanches:['Hanches','Au plus large des fesses'],cuisse:['Cuisse','Au plus large, debout']};
const Mesures={
  // Masse grasse estimée d'après la taille et le tour de taille : RFM, Woolcott et Bergman 2018.
  rfm(cm){const{taille,sexe}=S().p;return taille&&cm?64-20*taille/cm+(sexe==='f'?12:0):null},
  serie:k=>(S().mens||[]).filter(m=>m[k]!=null).map(m=>({d:m.d,v:m[k]})),
  noter(d,o){Store.set(s=>{const l=s.mens=s.mens||[],m=l.find(x=>x.d===d);if(m)Object.assign(m,o);else l.push({d,...o});l.sort((a,b)=>a.d<b.d?-1:1)})},
};

/* ---------- Autres activités ---------- */
// MET du Compendium 2024, par intensité. v : paliers [km/h minimum, MET] quand la vitesse est connue.
const ACTIVITES={
  marche:{n:'Marche',l:[['Lente',2.8],['Modérée',3.8],['Rapide',4.8]],v:[[0,2.8],[4.4,3.8],[5.6,4.8],[6.4,5.5]],km:1},
  course:{n:'Course à pied',l:[['Footing',7.5],['8 km/h',8.5],['10 km/h',9.3],['11 km/h',11],['13 km/h',12]],v:[[0,7.5],[8,8.5],[9.6,9.3],[11.2,11],[12.8,12]],km:1},
  velo:{n:'Vélo',l:[['Tranquille',3.5],['16 à 19 km/h',6.8],['19 à 22 km/h',8],['VTT',8.5]],v:[[0,3.5],[16,6.8],[19.3,8]],km:1},
  appart:{n:'Vélo d’appartement',l:[['En général',6.8]]},
  rameur:{n:'Rameur',l:[['Modéré',5],['Soutenu',7.3]],km:1},
  ellip:{n:'Vélo elliptique',l:[['Modéré',5]]},
  rando:{n:'Randonnée',l:[['Tranquille',5.3],['Soutenue',6]],km:1},
  natation:{n:'Natation',l:[['Longueurs tranquilles',5.8]],km:1},
  escalier:{n:'Escaliers',l:[['En général',6.8]]},
  foot:{n:'Football',l:[['Entre amis',7],['Match',9.5]]},
  tennis:{n:'Tennis',l:[['Modéré',6.8]]},
  badminton:{n:'Badminton',l:[['Loisir',5.5],['Match',7]]},
  basket:{n:'Basket',l:[['En général',7.5]]},
  escalade:{n:'Escalade',l:[['Voie ou montagne',8],['Bloc',8.8]]},
  ski:{n:'Ski alpin',l:[['Modéré',6.3]],km:1},
  danse:{n:'Danse',l:[['En général',3.8]]},
  yoga:{n:'Yoga',l:[['Hatha',2.3]]},
  pilates:{n:'Pilates',l:[['En général',2.8]]},
  jardin:{n:'Jardinage',l:[['Modéré',3.8]]},
  menage:{n:'Ménage',l:[['Modéré',3.3]]},
};
const Activite={
  met(k,i,min,km){const a=ACTIVITES[k];if(km&&min&&a.v){const h=km/(min/60);return a.v.filter(p=>h>=p[0]).pop()[1]}return(a.l[i]||a.l[0])[1]},
  kcal(k,i,min,km){const p=refKg();return p&&min?Math.round(this.met(k,i,min,km)*p*min/60):null},
  noter(d,o){Store.edit(d,D=>{(D.act=D.act||[]).push(o)})},
  toutes(){return Object.keys(Store.days).sort().flatMap(d=>(Store.days[d].act||[]).map((a,i)=>({...a,d,i})))},
  allure(sec,km){const s=Math.round(sec/km);return`${Math.floor(s/60)}:${pad(s%60)}`},
  texte(a){return[`${mins(a.sec)} min`,a.km?`${num(a.km.toFixed(2))} km`:'',a.km&&(a.k==='course'||a.k==='marche')?`${this.allure(a.sec,a.km)} par km`:a.km?`${num((a.km/(a.sec/3600)).toFixed(1))} km/h`:'',a.kcal?`≈ ${a.kcal} kcal`:''].filter(Boolean).join(', ')},
  // Meilleures sorties : la plus longue, et la meilleure allure moyenne sur au moins un kilomètre.
  records(k){const l=this.toutes().filter(a=>a.k===k&&a.km>=1);return l.length?{long:l.reduce((a,b)=>b.km>a.km?b:a),vite:l.reduce((a,b)=>b.sec/b.km<a.sec/a.km?b:a)}:null},
};

/* ---------- Pas ---------- */
// Comptés par Android sur le téléphone. Dix jours au plus sont gardés par le système : l'application les recopie à chaque ouverture.
const Pas={cle:'workout-pas',c:null,
  get etat(){if(!this.c){try{this.c=JSON.parse(localStorage.getItem(this.cle))}catch(e){}this.c=this.c||{on:false}}return this.c},
  garder(o){this.c={...this.etat,...o};try{localStorage.setItem(this.cle,JSON.stringify(this.c))}catch(e){}},
  but:()=>S().t.pas||8000,
  async activer(){try{await Native.PasP.activer()}catch(e){return e&&e.code||'ECHEC'}this.garder({on:true,depuis:this.etat.depuis||ymd(),echec:false});await this.lire();return''},
  arreter(){if(Native.PasP)Native.PasP.arreter().catch(()=>{});this.garder({on:false,depuis:null})},
  async lire(){if(!Native.PasP||!this.etat.on)return;const n0=[this.etat.depuis,addD(ymd(),-9)].sort().pop();
    try{await Native.PasP.activer();const{jours}=await Native.PasP.lire({debut:dt(n0).setHours(0,0,0,0)});this.garder({lu:Date.now(),echec:false});
      // Midi de chaque tranche : juste même quand l'heure change pendant la période.
      for(const j of jours){const d=ymd(new Date(j.t+432e5));if(d<=ymd()&&j.n>(Store.day(d).pas||0))Store.edit(d,D=>{D.pas=j.n})}}
    catch(e){this.garder({echec:true})}},
};

/* ---------- Bilan du mois ---------- */
const Mois={
  jours(m){const f=dt(m+'-01'),n=new Date(f.getFullYear(),f.getMonth()+1,0).getDate();return Array.from({length:n},(_,i)=>addD(m+'-01',i)).filter(d=>d<=ymd()&&d>=S().start)},
  voisin(m,n){const f=dt(m+'-01');f.setMonth(f.getMonth()+n);return ymd(f).slice(0,7)},
  existe(m){return this.jours(m).some(d=>Store.days[d])||S().poids.some(p=>p.d.startsWith(m))},
  calc(m){const J=this.jours(m),W=allWork().filter(w=>w.d.startsWith(m)),A=Activite.toutes().filter(a=>a.d.startsWith(m)),T=J.map(totals),g=protT(),moy=l=>l.length?l.reduce((a,b)=>a+b,0)/l.length:null,
      P=S().poids.filter(p=>p.d.startsWith(m)),pas=J.map(d=>Store.day(d).pas).filter(n=>n>0),so=J.flatMap(d=>Store.day(d).souffle||[]);
    const mus={};for(const w of W){const k=EXO[w.x]&&EXO[w.x].mus;if(k)mus[k]=(mus[k]||0)+w.sets.filter(v=>v>0).length}
    const sc=J.map(score),of=sc.reduce((a,s)=>a+s.of,0);
    // Record du mois : meilleure série au-dessus de tout ce qui a été noté avant, sur la même variante.
    const rec=[];for(const x of new Set(W.map(w=>w.x))){const e=EXO[x];if(!e||e.kind==='flow'||e.kind==='interval')continue;const l=Math.max(...W.filter(w=>w.x===x).map(w=>w.lvl||0)),b=Math.max(...W.filter(w=>w.x===x&&(w.lvl||0)===l).flatMap(w=>w.sets)),av=allWork().filter(w=>w.x===x&&w.d<m+'-01'&&(w.lvl||0)===l).flatMap(w=>w.sets),o=av.length?Math.max(...av):null;if(o!=null&&b>o)rec.push({x,b,o})}
    return{jours:J.length,blocs:W.length,actifs:new Set([...W,...A].map(w=>w.d)).size,series:W.reduce((a,w)=>a+w.sets.filter(v=>v>0).length,0),min:Math.round(W.reduce((a,w)=>a+(w.sec||0),0)/60),faits:of?sc.reduce((a,s)=>a+s.n,0)/of:null,
      act:A.length,actMin:Math.round(A.reduce((a,x)=>a+x.sec,0)/60),km:A.reduce((a,x)=>a+(x.km||0),0),pas:moy(pas),pasJ:pas.length,eau:T.filter(t=>t.eau>=S().t.eau).length,prot:g?T.filter(t=>t.prot>=g).length:null,crea:T.filter(t=>t.crea).length,
      poids:P.length>1?[moy(P.slice(0,Math.min(3,P.length>>1)).map(p=>p.v)),moy(P.slice(-Math.min(3,P.length>>1)).map(p=>p.v))]:null,pesees:P.length,mus,rec:rec.sort((a,b)=>b.b/b.o-a.b/a.o).slice(0,5),souffle:Math.round(so.reduce((a,s)=>a+s.sec,0)/60)}},
};

/* ---------- Exercices personnels ---------- */
// Un exercice personnel reprend le geste d'un exercice de la banque : même démonstration, mêmes muscles, même rythme.
const Exos={
  poser(){for(const p of S().exos||[]){const b=EXO[p.base];if(!b)continue;const n=esc0(p.n),c=esc0(p.note||'');
      EXO[p.id]={...b,n,base:p.base,perso:1,avance:1,off:p.off,alt:p.base,sets:p.sets,lo:p.lo,hi:p.hi,start:p.start,rest:p.rest,lvls:[n],lvl0:0,poses:undefined,pose:(b.poses||[])[b.lvl0||0]||b.pose,cue:c?[c,...b.cue]:b.cue}}},
  creer(o){const id=o.id||'u'+Date.now().toString(36),h=EXO[o.base].kind==='hold',p={...o,id,lo:Math.max(h?5:1,Math.round(o.start*.6)),hi:Math.round(o.start*(h?2:1.8))};
    Store.set(s=>{const l=s.exos=s.exos||[],i=l.findIndex(x=>x.id===id);if(i>=0)l[i]=p;else l.push(p);delete s.prog[id]});return id},
  retirer(id,off){Store.set(s=>{s.exos.find(x=>x.id===id).off=off})},
};
// Les noms saisis passent dans des pages HTML et dans des attributs : pas de caractère spécial.
const esc0=s=>String(s).replace(/[<>&"]/g,'').replace(/'/g,'’').trim();

/* ---------- Ton du coach ---------- */
const TONS={
  sobre:{n:'Sobre',d:'Les consignes, rien de plus.',dix:'Encore dix secondes.',der:'Dernière',fin:'Terminé.',bloc:'Bloc terminé.'},
  doux:{n:'Encourageant',d:'Des mots calmes, sans pression.',dix:'Encore dix secondes, respire tranquillement.',der:'La dernière, prends ton temps',fin:'C’est fait, bien joué.',bloc:'Beau travail. Bloc terminé.'},
  direct:{n:'Direct',d:'Un ton de vestiaire, sans détour.',dix:'Dix secondes. Tu tiens.',der:'Dernière. Propre',fin:'Terminé. C’est dans la poche.',bloc:'Bloc plié.'},
};
const ton=k=>(TONS[S().ton]||TONS.sobre)[k];
