/* ---------- Santé Connect ---------- */
// Échange avec les autres applications du téléphone, à partir d'Android 14. Les réglages restent sur ce téléphone.
const Sante={__proto__:reglage('workout-sante',{on:false,possible:false,accords:[],vus:{},ecrits:{}}),file:null,
  peut(p){return this.etat.on&&this.etat.accords.includes(p)},
  async activer(){const e=await Native.SanteP.demander();if(!e.accords.length){this.garder({...e,on:false});return false}
    this.garder({...e,on:true,depuis:this.etat.depuis||ymd(),echec:false});await this.lire();await this.ecrire();return true},
  arreter(){this.garder({on:false,echec:false})},
  // Dernier échange, qui retire là-bas ce que l'application y a écrit ces sept derniers jours, puis l'appareil oublie tout. Sans la coupure, la prochaine lecture ramènerait des mesures. Rend false si Santé Connect a refusé.
  async effacer(){await this.file;this.garder({echec:false});await this.ecrire();const{possible,accords,echec}=this.etat;this.oublier();this.garder({possible,accords});return!echec},
  async lire(){if(!Native.SanteP)return;const e=await Native.SanteP.etat().catch(()=>null);if(!e)return;this.garder({possible:!!e.possible,accords:e.accords||[]});if(!this.etat.on||!this.etat.accords.length)return;
    try{this.ranger(await Native.SanteP.lire({debut:+dt(addD(ymd(),-28)).setHours(0,0,0,0)}));this.garder({lu:Date.now(),echec:false})}catch(x){this.garder({echec:true})}},
  // Un enregistrement n'est repris qu'une fois : ce que tu effaces ici ne revient pas. Ta propre saisie passe toujours avant.
  ranger(r){const vus={...this.etat.vus},lim=Date.now()-40*864e5,neuf=o=>{if(vus[o.id])return false;vus[o.id]=o.t||o.b;return true},jour=t=>ymd(new Date(t)),bon=d=>d>=S().start&&d<=ymd();
    for(const k in vus)if(vus[k]<lim)delete vus[k];
    const P=(r.poids||[]).filter(neuf).filter(o=>o.kg>=30&&o.kg<=300).sort((a,b)=>a.t-b.t),aj=[];
    for(const o of P){const d=jour(o.t);if(bon(d)&&!S().poids.some(p=>p.d===d)&&!aj.some(p=>p.d===d))aj.push({d,v:Math.round(o.kg*10)/10,hc:1,t:o.t})}
    if(aj.length){Store.set(s=>{s.poids=[...s.poids,...aj.map(({d,v,hc})=>({d,v,hc}))].sort((a,b)=>a.d<b.d?-1:1)});for(const o of aj)Store.edit(o.d,D=>{D.done.kg={at:o.t};if(D.skip)delete D.skip.kg})}
    // Nuit : durée totale des sessions finies ce jour-là, sans compter deux fois celles qui se recouvrent. Les siestes de moins de 2 h sont ignorées.
    const N={};for(const s of(r.sommeil||[]).filter(s=>s.b-s.a>=72e5))(N[jour(s.b)]=N[jour(s.b)]||[]).push([s.a,s.b]);
    for(const d in N){let fin=0,m=0;for(const[a,b]of N[d].sort((a,b)=>a[0]-b[0])){m+=Math.max(0,b-Math.max(a,fin));fin=Math.max(fin,b)}m=Math.round(m/6e4);if(bon(d)&&m<=1080&&Store.day(d).dodo!==m)Store.edit(d,D=>{D.dodo=m})}
    const C={};for(const o of(r.coeur||[]).sort((a,b)=>a.t-b.t))C[jour(o.t)]=o.n;for(const d in C)if(bon(d)&&C[d]>=25&&C[d]<=150&&Store.day(d).fc!==C[d])Store.edit(d,D=>{D.fc=C[d]});
    // Une activité déjà notée à la main le même jour, de même durée à 20 % près, n'est pas doublée.
    for(const o of(r.seances||[]).filter(neuf)){const d=jour(o.a),sec=Math.round((o.b-o.a)/1e3),km=o.m>=50&&ACTIVITES[o.k].km?Math.round(o.m/10)/100:null;if(!bon(d)||sec<60||sec>54e3||(Store.day(d).act||[]).some(a=>a.k===o.k&&Math.abs(a.sec-sec)<=sec*.2))continue;
      Activite.noter(d,{k:o.k,i:0,sec,kcal:Activite.kcal(o.k,0,sec/60,km)||0,at:o.b,hc:1,...(km?{km}:{})})}
    this.garder({vus})},
  // Ce qui doit se trouver dans Santé Connect pour les sept derniers jours, à partir de l'activation.
  liste(){const l=[],t0=Date.now(),e=this.etat,put=(p,id,type,a,b,o)=>{if(!this.peut(p)||!(b<=t0))return;l.push({id,type,a,b:Math.max(b,a+1000),...o})};
    for(let i=6;i>=0;i--){const d=addD(ymd(),-i);if(d<(e.depuis||ymd()))continue;const D=Store.day(d),dn=D.done||{},w=S().poids.find(p=>p.d===d&&!p.hc);
      if(w)put('WRITE_WEIGHT','kg-'+d,'poids',0,dn.kg&&ymd(new Date(dn.kg.at))===d?dn.kg.at:+dt(d),{n:w.v});
      const eau=[...(D.eau||[]).map(x=>[x.at,x.v]),...Object.entries(dn).filter(([id])=>id[0]==='w'&&id!=='walk').map(([,x])=>[x.at,500])];
      for(const[at,n]of eau)if(at){let id='eau-'+at;while(l.some(o=>o.id===id))id+='+';put('WRITE_HYDRATION',id,'eau',at-6e4,at,{n})}
      // Une séance au temps part en une fois, sans le détail de ses exercices.
      for(const[id,x]of Object.entries(dn))if((x.sea||x.x&&EXO[x.x]&&!x.par)&&x.at){const s=Math.max(60,x.sec||60)*1000;put('WRITE_EXERCISE',`bloc-${d}-${id}`,'seance',x.at-s,x.at,{k:!x.sea&&EXO[x.x].kind==='flow'?'autre':'force',titre:x.sea?x.n:EXO[x.x].n})}
      for(const a of D.act||[])if(!a.hc&&a.at){const s=a.sec*1000,b=ymd(new Date(a.at))===d?a.at:+dt(d)+s;put('WRITE_EXERCISE','act-'+a.at,'seance',b-s,b,{k:a.k,titre:ACTIVITES[a.k].n});if(a.km)put('WRITE_DISTANCE','km-'+a.at,'distance',b-s,b,{n:Math.round(a.km*1000)})}}
    return l},
  // Seules les différences partent ; ce qui a été annulé ici est effacé là-bas.
  async ecrire(){if(!Native.SanteP||!this.etat.on||!this.etat.possible)return;if(this.file)return this.file;
    return this.file=(async()=>{const av=this.etat.ecrits,l=this.liste(),ap={},plus=[],lim=ymd(new Date(Date.now()-6*864e5));
      for(const o of l){const h=JSON.stringify(o);ap[o.id]={h,type:o.type,d:ymd(new Date(o.b))};if(!av[o.id]||av[o.id].h!==h)plus.push({...o,v:Date.now()})}
      const moins=Object.entries(av).filter(([id,x])=>!ap[id]&&x.d>=lim).map(([id,x])=>({id,type:x.type}));
      if(!plus.length&&!moins.length)return;
      try{await Native.SanteP.ecrire({ajouts:plus,retraits:moins});this.garder({ecrits:ap,echec:false})}catch(e){this.garder({echec:true})}})().finally(()=>{this.file=null})},
  duree:m=>`${Math.floor(m/60)} h ${pad(m%60)}`,
  box(){const e=this.etat;if(!Native.on)return'';if(!e.possible)return'<section class="card"><h2>Autres applications</h2><div class="line set"><span><b>Santé Connect</b><small>Absent de ce téléphone. Il est intégré à Android depuis la version 14.</small></span></div></section>';
    const n={READ_WEIGHT:'poids',READ_SLEEP:'sommeil',READ_RESTING_HEART_RATE:'cœur au repos',READ_EXERCISE:'activités'},l=e.accords.filter(a=>n[a]).map(a=>n[a]),m={WRITE_WEIGHT:'pesées',WRITE_HYDRATION:'eau',WRITE_EXERCISE:'séances'},k=e.accords.filter(a=>m[a]).map(a=>m[a]);
    return`<section class="card"><h2>Autres applications</h2><label class="sw"><input type="checkbox" id="hcon" ${e.on?'checked':''}><span><b>Santé Connect</b><small>${!e.on?'Reprend le poids, le sommeil, le cœur au repos et les activités que d’autres applications y ont enregistrés, et y ajoute tes pesées, ton eau et tes séances. L’échange se fait dans le téléphone.':e.echec?'Le dernier échange a échoué. Vérifie les accès dans Santé Connect.':`${l.length?`Lit : ${l.join(', ')}.`:'Ne lit rien.'} ${k.length?`Écrit : ${k.join(', ')}.`:'N’écrit rien.'}`}</small></span></label>${e.on?'<div class="act"><button class="gh" data-a="hcv">Gérer les accès</button></div>':''}</section>`},
  carte(){const J=Array.from({length:7},(_,i)=>addD(ymd(),i-6)),D=J.map(d=>Store.day(d)),n=D.map(x=>x.dodo||0),f=D.map(x=>x.fc).filter(Boolean),moy=l=>l.reduce((a,b)=>a+b,0)/l.length,av=Array.from({length:28},(_,i)=>Store.day(addD(ymd(),i-34)).fc).filter(Boolean),N=n.filter(Boolean);
    if(!N.length&&!f.length)return'';const mx=Math.max(540,...n);
    return`<section class="card"><h2>Sommeil et cœur</h2>${N.length?`<div class="wk pas">${J.map((d,i)=>`<div><b>${n[i]?this.duree(n[i]).replace(' h ',':'):'–'}</b><i style="height:${Math.max(2,n[i]/mx*90)}px"></i><span>${fr(d,{weekday:'short'})}</span></div>`).join('')}</div><p class="hint">${this.duree(Math.round(moy(N)))} par nuit en moyenne, sur ${N.length} nuit${N.length>1?'s':''} relevée${N.length>1?'s':''}.</p>`:''}${f.length?`<div class="line set"><span><b>Cœur au repos</b><small>${av.length>=7?`Moyenne des 4 semaines d’avant : ${Math.round(moy(av))} par minute`:'Moyenne des 7 derniers jours'}</small></span><b>${Math.round(moy(f))} par min</b></div>`:''}<p class="hint">Mesures reprises de Santé Connect. Leur précision dépend de l’appareil qui les a prises.</p></section>`},
};
