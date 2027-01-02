// Fonctions propres à l'application Android : rappels, écran allumé, bouton retour. Sans effet dans un navigateur.
const Native={on:!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()),perm:'prompt',exact:'granted',count:0,again:false,busy:false,timer:0,
  IDS:['kg','crea','desk','walk',...Array.from({length:8},(_,i)=>'w'+i),...Array.from({length:4},(_,i)=>'f'+i),...Array.from({length:6},(_,i)=>'b'+i),...Array.from({length:8},(_,i)=>'a'+i),...Array.from({length:12},(_,i)=>'p'+i),...Array.from({length:3},(_,i)=>'r'+i),'glu'],
  nid(d,id){return Math.round((dt(d)-dt('2026-01-01'))/864e5)*100+this.IDS.indexOf(id)+1},
  kind:s=>({work:'b',seance:'b',water:'w',crea:'c',food:'f'}[s.type]||'h'),
  // Rappels des 7 prochains jours. Les actions à moins de 10 min d'écart partagent un seul rappel (Android limite les réveils rapprochés).
  build(now=Date.now()){
    const out=[],nt=S().nt;
    for(let i=0;i<7;i++){const d=addD(ymd(new Date(now)),i);let g=null;
      for(const s of plan(d)){const at=dt(d).setHours(0,s.time,0,0);
        if(s.done||s.skip||s.pre||s.rpt||!nt[this.kind(s)]||at<=now+5000)continue;
        if(g&&at-g.at<6e5&&!(effort(s)&&g.work))g.l.push(s),g.work=g.work||effort(s);else out.push(g={d,at,l:[s],work:effort(s)})}}
    const list=out.map(g=>{const m=g.l.find(effort)||g.l[0],o=g.l.filter(s=>s!==m),coche=g.l.some(s=>s.id!=='kg');
      return{id:this.nid(g.d,m.id),titre:m.t,corps:m.s+(o.length?`. Et aussi : ${o.map(s=>s.t.toLowerCase()).join(', ')}`:''),actes:[...(g.work?['go']:[]),...(coche?['done']:[]),'later'],extra:{d:g.d,id:m.id,ids:g.l.map(s=>s.id)},at:g.at}});
    if(nt.s!==false)for(let i=0;i<7;i++){const d=addD(ymd(new Date(now)),i);pauses(d).slice(0,12).forEach((m,k)=>{const at=dt(d).setHours(0,m,0,0);
      if(at>now+5000&&!out.some(g=>Math.abs(g.at-at)<6e5))list.push({id:this.nid(d,'p'+k),titre:'Lève-toi 2 minutes',corps:'Passe debout, marche un peu ou étire-toi.',actes:['done','later'],extra:{d,id:'pause',ids:['pause']},at})})}
    if(nt.r!==false){const x=addD(ymd(new Date(now)),(6-wd(ymd(new Date(now)))+7)%7),at=dt(x).setHours(0,S().h.end,0,0);if(at>now+5000)list.push({id:99999903,titre:'Prépare ta semaine',corps:'Ton récap est prêt à copier dans ton IA.',extra:{recap:1},at})}
    if(nt.r!==false){const j=ymd(new Date(now)),m=j.slice(0,7),at=dt(Mois.voisin(m,1)+'-01').setHours(9,0,0,0);if(at<now+7*864e5&&Mois.existe(m))list.push({id:99999904,titre:'Ta preuve de progrès est prête',corps:'Force, tour de taille, poids, et ce qui était prévu.',extra:{mois:m},at})}
    if(nt.k!==false)for(const r of Ceto.rappels(now))list.push({id:this.nid(r.d,'glu'),titre:r.titre,corps:r.corps,extra:{ceto:1},at:r.at});
    if(list.length)list.push({id:99999901,titre:'Tes rappels s’arrêtent ici',corps:'Ouvre l’application pour programmer la semaine suivante.',extra:{},at:dt(addD(ymd(new Date(now)),7)).setHours(9,0,0,0)});
    return list},
  // Tout ce qui reste à faire sur 7 jours, pour le widget : même les actions sans notification.
  jour(now=Date.now()){const out=[];for(let i=0;i<7;i++){const d=addD(ymd(new Date(now)),i);
      for(const s of plan(d)){if(s.done||s.skip||s.pre||s.rpt)continue;out.push({id:this.nid(d,s.id),titre:s.t,corps:s.s,actes:[...(effort(s)?['go']:s.id==='kg'?[]:['done']),'later'],extra:{d,id:s.id,ids:[s.id]},at:dt(d).setHours(0,s.time,0,0)})}}
    return out},
  async init(){
    if(!this.on)return;
    await new Promise((r,j)=>{const s=document.createElement('script');s.src='vendor/capacitor.js';s.onload=r;s.onerror=j;document.head.append(s)});
    const reg=n=>capacitorExports.registerPlugin(n);
    this.LN=reg('LocalNotifications');this.Screen=reg('Screen');this.Share=reg('Share');this.R=reg('Rappels');this.VoixP=reg('Voix');this.Fichier=reg('Fichier');this.AgendaP=reg('Agenda');this.ProduitP=reg('Produit');this.CapteurP=reg('Capteur');this.TrajetP=reg('Trajet');this.PasP=reg('Pas');this.SanteP=reg('Sante');this.JournalP=reg('Journal');this.MajP=reg('Maj');const A=reg('App'),B=reg('SystemBars');
    // La séance et le panneau « Bouger » sont sombres même en thème clair : les icônes du système doivent suivre.
    const pl=document.getElementById('player'),pn=document.getElementById('sheet');let sombre=false;
    const oeil=new MutationObserver(()=>{const s=!pl.hidden&&!/pl-end/.test(pl.className)||pn.open&&pn.className==='plein';if(s!==sombre){sombre=s;B.setStyle({style:s?'DARK':'DEFAULT'}).catch(()=>{});this.Screen.fond({sombre:s}).catch(()=>{})}});for(const q of[pl,pn])oeil.observe(q,{attributes:true,attributeFilter:['class','hidden','open']});
    A.addListener('backButton',()=>{if(!App.back())A.minimizeApp()});
    A.addListener('resume',async()=>{await this.vider();App.render();this.refresh()});
    A.addListener('pause',()=>Sauve.auto());
    this.version=Journal.v=(await A.getInfo().catch(()=>({}))).version||'';
    await Journal.reprendre();
    await this.LN.createChannel({id:'planning',name:'Planning du jour',description:'Blocs, eau, créatine et repas',importance:4,vibration:true});
    // Les versions 0.4 et antérieures passaient par le module standard : ses rappels en attente feraient doublon.
    const old=(await this.LN.getPending()).notifications;if(old.length)await this.LN.cancel({notifications:old.map(n=>({id:n.id}))});
    await this.R.addListener('file',()=>this.vider());
    await this.vider();
    await Sortie.reprise().catch(()=>{});
    await this.R.addListener('ouvrir',e=>App.notif(e.acte,e.extra||{}));
    Sauve.etat=await this.Fichier.etat();if(Sauve.etat.choisi&&Sauve.pause.etat.on)Store.alerte='La copie automatique est en pause. Restaure ta sauvegarde, ou choisis un nouveau fichier, dans Réglages, « Mes données ».';
    // L'application a été arrêtée en pleine copie : le fichier est réécrit en entier, sans retarder l'ouverture.
    if(Sauve.etat.interrompue)this.Fichier.reparer().then(e=>{Sauve.etat=e},()=>{Sauve.etat={...Sauve.etat,echec:true}});
    await this.refresh()},
  // Reprend les actions cochées ou reportées depuis une notification pendant que l'application était fermée.
  async vider(){try{const{actions}=await this.R.vider();for(const a of actions)try{this.tard[App.geste(a.acte,a.extra||{},a.quand,a.at)?'add':'delete'](JSON.stringify(a.extra))}catch(e){Journal.noter('Notification, '+a.acte,e)}if(actions.length)App.modeChanged();this.dire()}catch(e){Journal.noter('Notification',e)}},
  // Reports touchés après minuit : un seul message, quand l'écran est visible. Android a déjà reprogrammé ces rappels : later() les retire.
  tard:new Set(),
  dire(){if(!this.tard.size||document.hidden)return;this.tard.clear();App.toast('« Dans 30 min » touché après minuit : la journée était finie, rien n’a été reporté.');this.later()},
  async refresh(){if(!this.LN)return;this.perm=(await this.LN.checkPermissions()).display;this.exact=(await this.LN.checkExactNotificationSetting()).exact_alarm;this.widget=await this.R.widget({}).catch(()=>null);await Agenda.lire();App.modeChanged();await this.sync();
    // Les rappels passent d'abord : ces lectures dépendent d'autres services, parfois lents.
    Promise.allSettled([Pas.lire(),Sante.lire()]).then(()=>App.modeChanged())},
  async ask(){this.perm=(await this.LN.requestPermissions()).display;await this.sync();App.render();return this.perm},
  async askExact(){await this.LN.changeExactNotificationSetting();await this.refresh()},
  later(){if(this.LN){clearTimeout(this.timer);this.timer=setTimeout(()=>{this.sync();Sante.ecrire()},900)}},
  async sync(){
    if(!this.LN)return;if(this.busy){this.again=true;return}this.busy=true;
    try{do{this.again=false;
      const today=ymd(),gone=plan(today).filter(s=>s.done||s.skip).map(s=>this.nid(today,s.id)).filter(n=>n%100);if(gone.length)await this.R.retirer({ids:gone});
      const list=this.perm==='granted'?this.build():[];await this.R.programmer({liste:list,jour:this.jour()});
      const c=Math.max(0,list.length-1);if(c!==this.count){this.count=c;App.modeChanged()}}while(this.again)}
    catch(e){Journal.noter('Rappels',e);this.err=String(e&&e.message||e)}finally{this.busy=false}},
  test(){return this.LN.schedule({notifications:[{id:99999902,title:'Rappel d’essai',body:'Les rappels fonctionnent sur ce téléphone.',channelId:'planning',isExactNotification:this.exact==='granted',extra:{},schedule:{at:new Date(Date.now()+10000),allowWhileIdle:true}}]})},
  share(text){return this.Share.share({title:'Récap de la semaine',text,dialogTitle:'Envoyer le récap'})},
  // Version publiée sur GitHub, demandée seulement quand on touche le bouton. L'adresse du fichier est construite ici, jamais lue dans la réponse.
  async maj(){const lire=t=>/^\d+\.\d+\.\d+$/.test(t)?t.split('.').map(Number):null;let r,o,a;
    try{r=await fetch('https://api.github.com/repos/guich25/workout/releases/latest',{signal:AbortSignal.timeout(15000)})}catch(e){return{cas:'reseau'}}
    if(r.status===404)return{cas:'aucune'};
    try{o=r.ok&&await r.json()}catch(e){}
    const v=String(o&&o.tag_name).replace(/^v/,''),n=lire(v),m=lire(this.version);
    if(!n||!m||!Array.isArray(o.assets)||!(a=o.assets.find(a=>a&&a.name==='workout.apk'))||!/^sha256:[\da-f]{64}$/.test(a.digest))return{cas:'illisible'};
    const i=n.findIndex((x,k)=>x!==m[k]);
    return i>=0&&n[i]>m[i]?{cas:'neuve',v,notes:this.notes(o.body),mo:Math.round(a.size/1e6),empreinte:a.digest,url:`https://github.com/guich25/workout/releases/download/v${v}/workout.apk`}:{cas:'ajour'}},
  // Notes écrites par scripts/publier.sh : titres « ## » et lignes « - », rendus en texte simple, sans numéro de carte.
  notes:t=>String(t).split(/\r?\n/).filter(l=>/^(##|-) /.test(l)).map(l=>({titre:l[0]==='#',t:l.replace(/^\S+ /,'').replace(/ \(#\d+\)$/,'').replace(/\\([^\w\s])/g,'$1')})),
  awake(on){if(this.Screen)this.Screen.keepOn({on}).catch(()=>{})},
};
document.addEventListener('visibilitychange',()=>Native.dire());
