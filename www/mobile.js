// Ce que seul le téléphone permet : agenda, code-barres et comptage par les capteurs.

/* ---------- Agenda ---------- */
// Seules les heures occupées sont lues. Elles restent sur ce téléphone : ni sauvegarde, ni récap, ni synchronisation.
const Agenda={__proto__:reglage('workout-agenda',{on:false,l:[]}),
  async activer(){if(!(await Native.AgendaP.demander()).accord)return false;this.garder({on:true});await this.lire();return true},
  arreter(){this.garder({on:false,l:[],echec:false})},
  async lire(){if(!Native.AgendaP||!this.etat.on)return;const debut=new Date().setHours(0,0,0,0);
    try{this.garder({l:(await Native.AgendaP.lire({debut,fin:debut+8*864e5})).occupe,lu:Date.now(),echec:false})}catch(e){this.garder({l:[],echec:true})}},
  // Créneaux occupés d'un jour, en minutes : l'agenda du téléphone et les réunions saisies, réunis quand ils se touchent.
  jour(d){const z=+dt(d).setHours(0,0,0,0),fin=+dt(addD(d,1)).setHours(0,0,0,0),min=t=>t<=z?0:t>=fin?1440:(h=>h.getHours()*60+h.getMinutes())(new Date(t)),out=[],l=(S().reu||[]).filter(r=>r.d?r.d===d:r.j.includes(wd(d))).map(r=>[r.a,r.b]);if(this.etat.on)for(const e of this.etat.l)l.push([min(e.a),min(e.b)]);
    for(const[a,b]of l.sort((x,y)=>x[0]-y[0])){if(b<=a)continue;const p=out[out.length-1];if(p&&a<=p[1]+4)p[1]=Math.max(p[1],b);else out.push([a,b])}
    return out},
  // Premier moment libre à partir de t pour une action de n minutes.
  libre(B,t,n){for(const[a,b]of B)if(t<b&&t+n>a)t=Math.ceil(b/5)*5;return t},
  // Sort les actions des rendez-vous. Un bloc va au moment libre le plus proche, à une demi-heure au moins des autres ; sans place, il est marqué « plein ».
  decaler(d,l){const B=this.jour(d),W=l.filter(s=>effort(s)&&!s.skip&&!s.rpt);if(!B.length&&!W.some(s=>s.rep))return;
    const libre=s=>!s.done&&!s.fixe,pris=Orga.occupes(W.filter(s=>!libre(s))),n0=d===ymd()?nowM():0;
    if(W.length){const[a,hi]=Orga.bornes(d,W);for(const s of W.filter(libre).sort((x,y)=>!!x.rep-!!y.rep||x.time-y.time)){const n=duree(s),t=Orga.place(Orga.pris(d),pris,s.time,n,s.time<n0?s.time:Math.max(a,n0),hi);
      if(t==null)s.plein=1;else if(t!==s.time){if(!s.rep&&s.prevu==null){s.cause=B.some(([x,y])=>s.time<y&&s.time+n>x)?'rdv':'ecart';s.prevu=s.time}s.time=t}pris.push([s.time,s.time+n])}}
    for(const s of l){if(s.type==='work'||s.done||s.skip||s.k==='desk'||s.fixe)continue;const t=this.libre(B,s.time,s.k==='walk'?30:2);if(t!==s.time&&t<=1290){s.prevu=s.time;s.cause='rdv';s.time=t}}},
};

/* ---------- Code-barres ---------- */
const Produit={cle:'workout-produits',
  get memo(){try{return JSON.parse(localStorage.getItem(this.cle))||{}}catch(e){return{}}},
  // Chiffre de contrôle : évite de chercher un numéro mal lu ou mal recopié.
  valide(c){if(!/^(\d{8}|\d{12,14})$/.test(c))return false;const l=[...c].map(Number),k=l.pop();return(10-l.reverse().reduce((a,n,i)=>a+n*(i%2?1:3),0)%10)%10===k},
  async chercher(code){const m=this.memo[code];if(m&&'f'in m)return m;
    let r;try{r=await Native.ProduitP.lire({code})}catch(e){if(m)return m;throw e} // gardé par une version précédente, sans sucres ni fibres
    const p=r.product;if(!p||r.status===0)throw{code:'INCONNU'};
    const n=p.nutriments||{},v=(k,max)=>{const x=parseFloat(n[k]);return isFinite(x)&&x>=0&&x<=max?Math.round(x*10)/10:null},kj=v('energy_100g',3800);
    const o={code,n:String(p.product_name_fr||p.product_name||'').slice(0,60),m:String(p.brands||'').split(',')[0].slice(0,40),g:v('proteins_100g',100),k:v('energy-kcal_100g',900)??(kj==null?null:Math.round(kj/4.184)),s:v('sugars_100g',100),f:v('fiber_100g',100),u:/\d\s*(ml|cl|l)\b/i.test(p.quantity||'')?'cl':'g',q:+p.serving_quantity>0&&+p.serving_quantity<=1500?+p.serving_quantity:null};
    this.garder(o);return o},
  garder(o){const m=this.memo;delete m[o.code];m[o.code]=o;for(const c of Object.keys(m).slice(0,-80))delete m[c];try{localStorage.setItem(this.cle,JSON.stringify(m))}catch(e){}},
};

/* ---------- Comptage par les capteurs ---------- */
// Expérimental. Trois méthodes : l'inclinaison de la cuisse et les chocs, téléphone en poche, ou la proximité, téléphone sous la poitrine.
const CAPTE=Object.fromEntries(Object.entries({cuisse:'goblet jsquat thruster knee legraise',choc:'rope jack scissor altfoot swingkick boxer offstep twister skijump buttkick',sol:'pushup closep'}).flatMap(([k,l])=>l.split(' ').map(x=>[x,k])));
const Capteur={
  POSE:{cuisse:'Téléphone dans la poche avant, bien calé contre la cuisse.',choc:'Téléphone dans une poche serrée, pour qu’il ne ballotte pas.',sol:'Téléphone posé à plat sous ta poitrine, écran vers toi.'},
  HAUT:45,BAS:25,CHOC:6,CALME:2,
  sorte:null,n:0,vu:0,t:0,actif:false,
  peut:x=>Native.on&&!!CAPTE[x],
  async ouvrir(x){this.fermer();this.sorte=CAPTE[x];this.vu=0;this.g=null;
    if(this.sorte==='sol'){if(!Native.CapteurP)return false;this.fil=this.fil||await Native.CapteurP.addListener('proximite',e=>this.proche(e.pres));if(!(await Native.CapteurP.proximite({actif:true})).disponible){this.sorte=null;return false}}
    else{this.f=this.f||(e=>{const a=e.accelerationIncludingGravity;if(a&&a.x!=null)this.mesure(a.x,a.y,a.z,performance.now()/1000)});addEventListener('devicemotion',this.f)}
    return true},
  fermer(){if(this.f)removeEventListener('devicemotion',this.f);if(this.sorte==='sol'&&Native.CapteurP)Native.CapteurP.proximite({actif:false}).catch(()=>{});this.sorte=null;this.actif=false},
  // Début d'une série : la cuisse est verticale, sa direction sert de référence.
  debut(){this.n=0;this.actif=true;this.plie=this.pres=false;this.ref=this.g&&[...this.g];this.arme=true;this.dernier=-1;this.premier=null},
  fin(){this.actif=false;return this.vu?this.n:null},
  mesure(x,y,z,t){this.vu++;const dt=Math.min(.2,Math.max(.001,t-(this.t||t)));this.t=t;const k=1-Math.exp(-dt/.2);
    this.g=this.g?this.g.map((v,i)=>v+([x,y,z][i]-v)*k):[x,y,z];if(!this.actif)return;
    if(this.sorte==='choc'){const f=Math.hypot(x,y,z)-9.81;if(f<this.CALME)this.arme=true;if(f>this.CHOC&&this.arme&&t-this.dernier>.22){this.arme=false;this.dernier=t;this.premier=this.premier??t;this.n++}return}
    if(!this.ref){this.ref=[...this.g];return}
    const h=v=>Math.hypot(...v)||1,c=this.g.reduce((a,v,i)=>a+v*this.ref[i],0)/h(this.g)/h(this.ref),a=Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI;this.angle=a;
    if(!this.plie&&a>this.HAUT){this.plie=true;this.n++}else if(this.plie&&a<this.BAS)this.plie=false;
    if(a<15)this.ref=this.ref.map((v,i)=>v+(this.g[i]-v)*k*.1)},
  proche(p){this.vu++;if(this.actif&&p&&!this.pres)this.n++;this.pres=p},
  // Cadence en chocs par minute, une fois assez de chocs relevés.
  cadence(){return this.n>5&&this.dernier>this.premier?Math.round((this.n-1)/(this.dernier-this.premier)*60):null},
  // Jumping jacks : deux chocs par répétition.
  texte(x,n,c){return EXO[x].need==='rope'?`${n} sauts${c?`, ${c} par minute`:''}`:`${x==='jack'?Math.floor(n/2):n} répétitions`},
};
