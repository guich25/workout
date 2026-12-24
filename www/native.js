// Fonctions propres à l'application Android : rappels, écran allumé, bouton retour. Sans effet dans un navigateur.
const Native={on:!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()),perm:'prompt',exact:'granted',count:0,again:false,busy:false,timer:0,
  IDS:['kg','crea','desk','walk',...Array.from({length:8},(_,i)=>'w'+i),...Array.from({length:4},(_,i)=>'f'+i),...Array.from({length:6},(_,i)=>'b'+i),...Array.from({length:8},(_,i)=>'a'+i)],
  nid(d,id){return Math.round((dt(d)-dt('2026-01-01'))/864e5)*100+this.IDS.indexOf(id)+1},
  kind:s=>({work:'b',water:'w',crea:'c',food:'f'}[s.type]||'h'),
  // Rappels des 7 prochains jours. Les actions à moins de 10 min d'écart partagent un seul rappel (Android limite les réveils rapprochés).
  build(now=Date.now()){
    const out=[],nt=S().nt;
    for(let i=0;i<7;i++){const d=addD(ymd(new Date(now)),i);let g=null;
      for(const s of plan(d)){const at=dt(d).setHours(0,s.time,0,0);
        if(s.done||s.skip||s.pre||!nt[this.kind(s)]||at<=now+5000)continue;
        if(g&&at-g.at<6e5&&!(s.type==='work'&&g.work))g.l.push(s),g.work=g.work||s.type==='work';else out.push(g={d,at,l:[s],work:s.type==='work'})}}
    const list=out.map(g=>{const m=g.l.find(s=>s.type==='work')||g.l[0],o=g.l.filter(s=>s!==m);
      return{id:this.nid(g.d,m.id),title:m.t,body:m.s+(o.length?`. Et aussi : ${o.map(s=>s.t.toLowerCase()).join(', ')}`:''),actionTypeId:g.work?'bloc':'geste',extra:{d:g.d,id:m.id,ids:g.l.map(s=>s.id)},at:g.at}});
    if(nt.r!==false){const x=addD(ymd(new Date(now)),(6-wd(ymd(new Date(now)))+7)%7),at=dt(x).setHours(0,S().h.end,0,0);if(at>now+5000)list.push({id:99999903,title:'Prépare ta semaine',body:'Ton récap est prêt à copier dans ton IA.',extra:{recap:1},at})}
    if(list.length)list.push({id:99999901,title:'Tes rappels s’arrêtent ici',body:'Ouvre l’application pour programmer la semaine suivante.',extra:{},at:dt(addD(ymd(new Date(now)),7)).setHours(9,0,0,0)});
    return list},
  async init(){
    if(!this.on)return;
    await new Promise((r,j)=>{const s=document.createElement('script');s.src='vendor/capacitor.js';s.onload=r;s.onerror=j;document.head.append(s)});
    const reg=n=>capacitorExports.registerPlugin(n);
    this.LN=reg('LocalNotifications');this.Screen=reg('Screen');this.Share=reg('Share');const A=reg('App'),B=reg('SystemBars');
    B.setStyle({style:'DEFAULT',bar:'NavigationBar'}).catch(()=>{});
    A.addListener('backButton',()=>{if(!App.back())A.minimizeApp()});
    A.addListener('resume',()=>{App.render();this.refresh()});
    await this.LN.createChannel({id:'planning',name:'Planning du jour',description:'Blocs, eau, créatine et repas',importance:4,vibration:true});
    await this.LN.registerActionTypes({types:[{id:'bloc',actions:[{id:'go',title:'Commencer'},{id:'later',title:'Dans 30 min'}]},{id:'geste',actions:[{id:'done',title:'C’est fait'},{id:'later',title:'Dans 30 min'}]}]});
    await this.LN.addListener('localNotificationActionPerformed',e=>App.notif(e.actionId,(e.notification&&e.notification.extra)||{}));
    await this.refresh()},
  async refresh(){if(!this.LN)return;this.perm=(await this.LN.checkPermissions()).display;this.exact=(await this.LN.checkExactNotificationSetting()).exact_alarm;App.modeChanged();await this.sync()},
  async ask(){this.perm=(await this.LN.requestPermissions()).display;await this.sync();App.render();return this.perm},
  async askExact(){await this.LN.changeExactNotificationSetting();await this.refresh()},
  later(){if(this.LN){clearTimeout(this.timer);this.timer=setTimeout(()=>this.sync(),900)}},
  async sync(){
    if(!this.LN)return;if(this.busy){this.again=true;return}this.busy=true;
    try{do{this.again=false;
      const old=(await this.LN.getPending()).notifications.filter(n=>n.id!==99999902);if(old.length)await this.LN.cancel({notifications:old.map(n=>({id:n.id}))});
      const today=ymd(),gone=plan(today).filter(s=>s.done||s.skip).map(s=>this.nid(today,s.id)).filter(n=>n%100);if(gone.length)await this.LN.removeDeliveredNotificationsById({ids:gone}).catch(()=>{});
      const list=this.perm==='granted'?this.build():[];
      // Sans l'autorisation d'heure exacte, on demande une alarme approximative : sinon Android ouvrirait ses réglages à chaque fois.
      if(list.length)await this.LN.schedule({notifications:list.map(({at,...n})=>({...n,channelId:'planning',isExactNotification:this.exact==='granted',schedule:{at:new Date(at),allowWhileIdle:true}}))});
      const c=Math.max(0,list.length-1);if(c!==this.count){this.count=c;App.modeChanged()}}while(this.again)}
    catch(e){console.error('Rappels',e);this.err=String(e&&e.message||e)}finally{this.busy=false}},
  test(){return this.LN.schedule({notifications:[{id:99999902,title:'Rappel d’essai',body:'Les rappels fonctionnent sur ce téléphone.',channelId:'planning',isExactNotification:this.exact==='granted',extra:{},schedule:{at:new Date(Date.now()+10000),allowWhileIdle:true}}]})},
  share(text){return this.Share.share({title:'Récap de la semaine',text,dialogTitle:'Envoyer le récap'})},
  awake(on){if(this.Screen)this.Screen.keepOn({on}).catch(()=>{})},
};
