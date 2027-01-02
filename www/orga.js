// Planning qui se réorganise : réunions, blocs manqués, mauvaises nuits. Les seuils sont un choix de l'application, pas ceux d'une étude.
const duree=s=>Math.ceil(s.r.sec/60)+2;
const Orga={
  RETARD:45,ECART:30,SOIR:2,LOIN:3,NUIT:[360,420],
  actif:d=>S().auto!==false&&!Store.day(d).orgNon,
  // Sur un compte synchronisé, on attend ses données : écrire avant effacerait ce qui a été coché sur un autre appareil.
  pret:()=>!(window.claude&&claude.use)||Store.ready||Store.seul||Store.mode==='err',
  // Deux nuits notées « Mauvais » de suite : trois blocs au lieu de cinq.
  dur:d=>reg(d).auto!==false&&Store.day(d).som===0&&Store.day(addD(d,-1)).som===0,
  // Heure libre la plus proche de t pour n minutes, entre lo et hi. null si la journée est pleine.
  place(B,pris,t,n,lo,hi){const e=this.ECART,ok=q=>!B.some(([a,b])=>q<b&&q+n>a)&&!pris.some(([a,b])=>q<b+e&&q+n>a-e);if(t>=lo&&t+n<=hi&&ok(t))return t;
    const c=Math.ceil(Math.max(t,lo)/5)*5;for(let k=0;k<=1440;k+=5){if(c+k+n<=hi&&ok(c+k))return c+k;if(c-k>=lo&&c-k+n<=hi&&ok(c-k))return c-k}return null},
  // Réunions et trois quarts d'heure de déjeuner.
  pris:d=>[...Agenda.jour(d),[S().h.lunch,S().h.lunch+45]],
  bornes(d,W){const h=S().h;return[Math.min(...W.map(s=>s.time)),Math.min(1290,Math.max(h.end+120,...W.map(s=>s.time+duree(s))))]},
  occupes:W=>W.map(s=>{const t=s.done&&s.done.at?new Date(s.done.at):null,a=t?t.getHours()*60+t.getMinutes()-duree(s):s.time;return[a,a+duree(s)]}),

  // À chaque affichage du jour. N'écrit que s'il y a quelque chose à changer.
  passe(){const d=ymd();if(!this.pret())return;Preuve.figer();Figure.passer();if(S().auto===false)return;const D=Store.day(d);
    if(D.dodo&&D.som==null)Store.edit(d,x=>{x.som=this.NUIT.filter(m=>x.dodo>=m).length});
    if(!this.actif(d))return;if(S().orgJ!==d)this.matin(d);this.retard(d)},
  // Premier passage du jour : les blocs de force manqués les deux jours d'avant reviennent, trois au plus.
  matin(d){const l=[];for(const y of[addD(d,-1),addD(d,-2)])if(y>=S().start)for(const s of plan(y))if(s.type==='work'&&!s.done&&!s.skip&&!s.pre&&!s.rpt&&!s.rep)l.push({d:y,id:s.id,x:s.x});
    this.reporter(l,d,3);Store.set(s=>{s.orgJ=d})},
  // Bloc en retard : nouvelle heure aujourd'hui, deux fois au plus et deux blocs au plus après le travail. Sinon il part sur un autre jour.
  retard(d){const n=nowM(),W=plan(d).filter(s=>s.type==='work'&&!s.skip&&!s.rpt),L=W.filter(s=>!s.done&&!s.pre&&(s.plein||s.time<n-this.RETARD));if(!L.length)return;
    const B=this.pris(d),fin=S().h.end,reste=W.filter(s=>!L.includes(s)),pris=this.occupes([...reste,...plan(d).filter(s=>s.type==='seance'&&!s.skip)]),lo=Math.ceil((n+10)/5)*5,hi=this.bornes(d,W)[1],o=clone(Store.day(d).org||{t:{},n:{}}),non=[];let soir=reste.filter(s=>!s.done&&s.time>=fin).length;
    for(const s of L.sort((a,b)=>!EXO[a.x].mus-!EXO[b.x].mus||a.time-b.time)){const k=o.n[s.id]||0,t=k<2?this.place(B,pris,lo,duree(s),lo,hi):null;
      if(t==null||t>=fin&&soir>=this.SOIR){non.push({d,id:s.id,x:s.x,rep:s.rep});continue}
      o.t[s.id]=t;o.n[s.id]=k+1;pris.push([t,t+duree(s)]);if(t>=fin)soir++}
    Store.edit(d,D=>{D.org=o;for(const{id}of L)if(D.shift&&D.shift[id]!=null){(o.main=o.main||{})[id]=D.shift[id];delete D.shift[id]}});this.reporter(non,addD(d,1),9)},
  // Reporte sur les jours suivants : un bloc de plus par jour au maximum, et jamais deux fois le même muscle dans la journée. L'étape d'une figure a déjà ses jours : la reporter la mettrait deux jours de suite.
  reporter(l,de,max){if(!l.length)return;const fait=Eclair.dernier(),mus=new Set(),ou={};let n=0;
    for(const s of l.sort((a,b)=>(fait[EXO[a.x].mus]||0)-(fait[EXO[b.x].mus]||0))){const m=EXO[s.x].mus;ou[s.d+s.id]=0;if(!m||s.rep||mus.has(m)||n>=max||Figure.du(s.d)===s.x)continue;
      for(let j=de;j<=addD(s.d,this.LOIN);j=addD(j,1)){const ty=dayType(j),W=plan(j).filter(z=>z.type==='work');
        if(ty!=='tele'&&ty!=='leger'||!this.actif(j)||W.length>MAXB[ty]||W.some(z=>z.rep||EXO[z.x].mus===m))continue;
        Store.edit(j,D=>{D.rep=[...(D.rep||[]),{x:s.x,d:s.d,id:s.id}]});ou[s.d+s.id]=j;mus.add(m);n++;break}}
    for(const s of l)Store.edit(s.d,D=>{(D.rpt=D.rpt||{})[s.id]=ou[s.d+s.id]||1})},
  // Remet la journée d'origine, heures fixées à la main comprises, et n'y touche plus. Une heure fixée après le déplacement l'emporte.
  annuler(d){const D0=Store.day(d);for(const id in D0.rpt||{})if(D0.rpt[id]!==1)Store.edit(D0.rpt[id],D=>{D.rep=(D.rep||[]).filter(q=>q.d!==d||q.id!==id)});
    Store.edit(d,D=>{D.shift={...(D.org||{}).main,...D.shift};delete D.org;delete D.rep;delete D.rpt;D.orgNon=1})},
  reunion(o){Store.set(s=>{s.reu=[...(s.reu||[]).filter(r=>!r.d||r.d>=ymd()),o]})},
  // Ce qui a changé un jour donné, en phrases courtes.
  changements(d,p=plan(d)){const o=[],q=s=>fr(s,{weekday:'long'});if(this.dur(d)&&dayType(d)==='tele')o.push('Deux mauvaises nuits de suite : trois blocs au plus.');
    for(const s of p){if(s.type!=='work'||s.done)continue;
      if(s.rep)o.push(`${s.t} : ajouté à ${hm(s.time)}, manqué ${q(s.rep)}.`);
      else if(s.rpt)o.push(`${s.t} : ${s.rpt===1?'laissé de côté, pas de bon créneau cette fois.':`reporté à ${q(s.rpt)}.`}`);
      else if(s.plein)o.push(`${s.t} : aucun créneau libre.`);
      else if(s.prevu!=null)o.push(`${s.t} : ${hm(s.time)} au lieu de ${hm(s.prevu)}, ${{tard:'pas fait à l’heure',rdv:'réunion',ecart:'trop près d’un autre bloc'}[s.cause]}.`)}
    return o},
  recurrence:r=>r.d?fr(r.d,{weekday:'long',day:'numeric',month:'long'}):r.j.length===7?'tous les jours':r.j.length===5&&!r.j.includes(5)&&!r.j.includes(6)?'du lundi au vendredi':'chaque '+r.j.map(j=>JOURS[j]).join(', '),
};
