// Mannequin animé : positions clés + cinématique inverse, dessiné en SVG.
const STAND={n:[99,49],p:[98,91],h:[102,33],a:[104,90],b:[96,90],f:[97,146],g:[94,146]};
const POSE={
  pushup:{A:{n:[138,104],p:[98,117],h:[152,97],a:[140,146],b:[143,146],f:[45,134],g:[47,134]},B:{n:[140,132],p:[99,135],h:[155,128],a:[140,146],b:[143,146],f:[45,136],g:[47,136]},toe:[4,10]},
  pushupK:{A:{n:[138,104],p:[102,126],h:[152,97],a:[140,146],b:[143,146],f:[56,126],g:[58,126]},B:{n:[140,132],p:[104,130],h:[155,127],a:[140,146],b:[143,146],f:[56,126],g:[58,126]},toe:[-6,-6]},
  goblet:{A:{...STAND,a:[112,64],b:[112,64]},B:{n:[101,82],p:[78,117],h:[108,67],a:[114,96],b:[114,96],f:[97,146],g:[94,146]},kb:'rack'},
  lunge:{A:{...STAND,a:[112,64],b:[112,64]},B:{n:[99,73],p:[98,115],h:[102,57],a:[112,88],b:[112,88],f:[122,146],g:[66,141]},kb:'rack'},
  rdl:{A:{...STAND,a:[106,90],b:[105,90]},B:{n:[113,72],p:[78,95],h:[127,66],a:[112,114],b:[111,114],f:[97,146],g:[94,146]},kb:'down'},
  swing:{A:{n:[112,77],p:[78,100],h:[126,71],a:[86,110],b:[85,110],f:[97,146],g:[94,146]},B:{...STAND,a:[141,55],b:[140,55]},kb:'arm'},
  row:{A:{n:[114,80],p:[78,98],h:[128,74],a:[116,121],b:[112,112],f:[97,146],g:[94,146]},B:{n:[114,80],p:[78,98],h:[128,74],a:[101,99],b:[112,112],f:[97,146],g:[94,146]},kb:'down'},
  press:{A:{...STAND,a:[115,57]},B:{...STAND,a:[103,8]},kb:'up'},
  pullup:{A:{n:[100,44],p:[98,86],h:[103,28],a:[100,2],b:[104,2],f:[86,138],g:[83,138]},B:{n:[95,17],p:[92,59],h:[101,1],a:[100,2],b:[104,2],f:[78,106],g:[75,106]},gear:'bar'},
  dips:{A:{n:[100,42],p:[95,84],h:[103,26],a:[102,84],b:[105,84],f:[78,128],g:[75,128]},B:{n:[107,67],p:[93,107],h:[114,52],a:[102,84],b:[105,84],f:[74,138],g:[71,138]},gear:'dip'},
  knee:{A:{n:[97,44],p:[95,86],h:[101,28],a:[124,66],b:[126,66],f:[96,140],g:[93,140]},B:{n:[97,44],p:[97,85],h:[101,28],a:[124,66],b:[126,66],f:[120,99],g:[117,99]},gear:'chair',arm:1},
  deadbug:{A:{n:[72,134],p:[113,136],h:[55,131],a:[74,93],b:[70,93],f:[143,109],g:[140,110]},B:{n:[72,134],p:[113,136],h:[55,131],a:[31,125],b:[70,93],f:[143,109],g:[167,131]},toe:[2,-9]},
  plank:{A:{n:[138,114],p:[97,121],h:[153,109],a:[156,143],b:[159,143],f:[43,133],g:[45,133]},B:{n:[138,116],p:[97,123],h:[153,111],a:[156,143],b:[159,143],f:[43,134],g:[45,134]},toe:[4,10]},
  rope:{A:{...STAND,a:[118,84],b:[78,84]},B:{n:[99,40],p:[98,82],h:[102,24],a:[118,75],b:[78,75],f:[97,137],g:[94,137]},gear:'rope'},
  catcow:{A:{n:[116,107],p:[74,114],h:[131,98],a:[116,146],b:[120,146],f:[47,142],g:[49,142],c:9},B:{n:[115,107],p:[75,114],h:[128,119],a:[116,146],b:[120,146],f:[47,142],g:[49,142],c:-13},toe:[-8,2]},
  hipflex:{A:{n:[90,69],p:[90,111],h:[93,53],a:[112,106],b:[110,106],f:[124,146],g:[56,141]},B:{n:[101,73],p:[103,115],h:[103,57],a:[122,108],b:[120,108],f:[126,146],g:[58,141]}},
  reach:{A:{...STAND,a:[106,90]},B:{...STAND,n:[99,47],h:[102,31],a:[104,5],b:[95,6]}},
  child:{A:{n:[108,130],p:[70,122],h:[122,137],a:[149,144],b:[151,144],f:[54,141],g:[56,141],c:-7},B:{n:[108,132],p:[70,123],h:[122,138],a:[150,144],b:[152,144],f:[54,141],g:[56,141],c:-9},toe:[-8,2]},
};
// Poses de la banque. K : suite d'images clés, la position t va alors de 0 à K.length-1.
const mv=(p,x,y)=>{const o={};for(const k in p)o[k]=Array.isArray(p[k])?[p[k][0]+x,p[k][1]+y]:p[k];return o};
const PLK={n:[138,104],p:[98,115],h:[152,97],a:[140,146],b:[143,146],f:[45,134],g:[47,134],toe:[4,10]},AIR={...STAND,a:[106,6],b:[97,7],toe:[7,7]};
Object.assign(POSE,{
  climb:{A:{...PLK,f:[106,134]},B:{...PLK,g:[108,134]},toe:[4,10]},
  burpee:{K:[mv(AIR,11,-13),mv(STAND,11,0),{n:[128,105],p:[93,124],h:[141,96],a:[138,145],b:[141,145],f:[108,146],g:[105,146]},PLK]},
  jack:{K:[{n:[100,50],p:[100,92],h:[100,33],a:[114,88],b:[86,88],f:[103,146],g:[97,146],toe:[1,3]},{n:[100,46],p:[100,88],h:[100,29],a:[118,9],b:[82,9],f:[124,138],g:[76,138],toe:[3,6]}]},
  high:{A:{...STAND,f:[112,112],a:[86,82],b:[122,66]},B:{...STAND,g:[112,112],a:[122,66],b:[86,82]}},
  jsquat:{K:[{n:[104,84],p:[78,117],h:[112,69],a:[84,112],b:[82,112],f:[97,146],g:[94,146]},STAND,mv(AIR,0,-13)]},
  wallsit:{A:{n:[81,72],p:[81,114],h:[83,56],a:[112,104],b:[110,104],f:[109,144],g:[106,144]},B:{n:[81,72.500],p:[81,114],h:[83,56.500],a:[112,104],b:[110,104],f:[109,144],g:[106,144]},gear:'wall'},
  bridge:{A:{n:[70,138],p:[111,139],h:[54,135],a:[110,146],b:[108,146],f:[140,146],g:[138,146]},B:{n:[70,138],p:[108,117],h:[54,135],a:[110,146],b:[108,146],f:[140,146],g:[138,146]}},
  superman:{A:{n:[122,139],p:[81,140],h:[138,136],a:[163,144],b:[165,144],f:[26,143],g:[28,143]},B:{n:[121,128],p:[81,140],h:[135,119],a:[161,115],b:[163,117],f:[27,127],g:[29,129],c:5},toe:[-9,2]},
  side:{A:{n:[128,111],p:[90,126],h:[143,104],a:[134,69],b:[150,145],f:[36,140],g:[38,143]},B:{n:[128,110],p:[90,124.500],h:[143,103],a:[134,68],b:[150,145],f:[36,140],g:[38,143]},toe:[2,-8]},
  bicycle:{A:{n:[74,124],p:[112,137],h:[64,112],a:[82,106],b:[80,106],f:[134,112],g:[166,130]},B:{n:[74,122],p:[112,137],h:[65,110],a:[82,104],b:[80,104],f:[166,130],g:[134,112]},toe:[6,-7]},
  legraise:{A:{n:[62,139],p:[104,140],h:[46,136],a:[102,146],b:[100,146],f:[158,136],g:[156,137]},B:{n:[62,139],p:[104,140],h:[46,136],a:[102,146],b:[100,146],f:[112,85],g:[110,85]},toe:[5,-8]},
  twist:{A:{n:[74,101],p:[92,139],h:[70,85],a:[108,108],b:[106,108],f:[137,128],g:[135,130]},B:{n:[74,101],p:[92,139],h:[70,85],a:[90,126],b:[88,126],f:[137,128],g:[135,130]},toe:[8,-6],kb:'rack'},
  halo:{K:[{...STAND,a:[116,60],b:[114,60]},{...STAND,a:[122,30],b:[120,30]},{...STAND,a:[84,18],b:[82,18]}],kb:'rack'},
  thruster:{K:[{n:[101,82],p:[78,117],h:[108,67],a:[118,88],b:[118,88],f:[97,146],g:[94,146]},{...STAND,a:[115,56],b:[115,56]},{...STAND,a:[103,8],b:[103,8]}],kb:'up'},
  floorp:{A:{n:[72,138],p:[113,139],h:[56,134],a:[80,118],b:[104,144],f:[142,146],g:[140,146]},B:{n:[72,138],p:[113,139],h:[56,134],a:[75,96],b:[104,144],f:[142,146],g:[140,146]},kb:'up'},
  pike:{A:{n:[122,108],p:[90,82],h:[133,121],a:[142,146],b:[144,146],f:[66,132],g:[68,132]},B:{n:[126,124],p:[93,98],h:[138,136],a:[142,146],b:[144,146],f:[66,132],g:[68,132]},toe:[3,12]},
  bulg:{A:{n:[101,53],p:[99,95],h:[104,37],a:[114,68],b:[114,68],f:[109,146],g:[58,122]},B:{n:[101,74],p:[92,115],h:[106,59],a:[114,89],b:[114,89],f:[112,146],g:[56,122]},kb:'rack',gear:'bench'},
  calf:{A:STAND,B:{...mv(STAND,2,-8),toe:[8,8]}},
  hang:{A:{n:[100,44],p:[98,86],h:[103,28],a:[100,2],b:[104,2],f:[92,140],g:[89,140]},B:{n:[100,44],p:[99,86],h:[103,28],a:[100,2],b:[104,2],f:[95,140],g:[92,140]},gear:'bar'},
  inch:{K:[mv(STAND,-50,0),{n:[80,118],p:[53,90],h:[90,131],a:[86,146],b:[89,146],f:[47,146],g:[44,146]},{...PLK,f:[45,136],g:[43,136]}]},
  bear:{A:{n:[118,104],p:[76,108],h:[133,97],a:[120,146],b:[123,146],f:[52,136],g:[54,136]},B:{n:[118,105],p:[76,109],h:[133,98],a:[120,146],b:[123,146],f:[52,136],g:[54,136]},toe:[4,10]},
  tap:{A:PLK,B:{...PLK,a:[128,116]},toe:[4,10]},
  march:{A:{...STAND,a:[104,90],f:[112,114]},B:{...STAND,a:[104,90],g:[112,114]},kb:'down'},
});
const FIG={
  // Démonstration en 3D quand l'appareil le permet, sinon mannequin plat en SVG.
  view:{},q:1,
  // téléphone lent : la démonstration perd en finesse plutôt qu'en fluidité
  pace(dt){FIG._n=(FIG._n||0)+1;FIG._s=(FIG._s||0)+dt;if(FIG._n<40)return;if(FIG._s/FIG._n>.036&&FIG.q>.5)FIG.q*=.75;FIG._n=FIG._s=0},
  // réglages de rendu pour un instant du mouvement : e fatigue de la série, fx part de l'effort
  live(name,q,{e=0,fx=1}={}){if(!Rendu.ok&&!FIG.d3||!Corps.has(name))return{spin:q.spin||0};const w=Corps.work(name,q.ph);w.fx*=q.fx*fx;return{spin:q.spin||0,tl:q.tl,w,vie:{s:q.s,br:q.br,e}}},
  // muscles d'une phase, en toutes lettres
  mus:w=>{const t=Corps.names(w.m).join(', ');return t?t[0].toUpperCase()+t.slice(1):''},
  get d3(){return!!(Corps&&Corps.init())},
  taille(el,q=1){const k=Math.min(2,devicePixelRatio||1)*q,w=Math.round(el.clientWidth*k),h=Math.round(el.clientHeight*k);if(!w||!h)return false;if(el.width!==w||el.height!==h){el.width=w;el.height=h}return true},
  draw(el,name,t,o={}){
    if(el.tagName!=='CANVAS'){el.innerHTML=FIG.svg(name,t,o.spin||0);return}
    if(!FIG.taille(el,o.one||Rendu.ok?1:FIG.q))return;
    const vue=el.dataset.vue||name,v=FIG.view[vue]||(vue===name?null:FIG.view[vue]={az:P3[vue].az??38});if(v&&v.to!=null){const g=((v.to-v.az+540)%360)-180;v.az+=g*.16;if(Math.abs(g)<.5){v.az=v.to;v.to=null}}
    // geste montré de l'autre côté : la caméra change de côté avec lui
    el.dataset.inv=o.cote&&o.mir?1:'';const q={...o,az:o.one?undefined:v&&v.az};if(!o.one&&!(v&&v.to!=null)&&Rendu.peint(el,name,t,q))return;Corps.paint(el,name,t,q)},
  // images fixes : quelques-unes par image affichée, gardées en mémoire
  still:{},stills(){let n=0;for(const el of document.querySelectorAll('canvas.c3:not(.anim):not(.pf):not([data-ok])')){const b=el.getBoundingClientRect();if(!b.width||b.top>innerHeight+400||b.bottom<-400)continue;
      const key=el.dataset.pose+'|'+el.dataset.t+'|'+b.width+'|'+b.height,c=FIG.still[key];if(c){el.width=c.width;el.height=c.height;el.getContext('2d').drawImage(c,0,0);el.dataset.ok=1;continue}
      const V=FIG.taille(el)&&Rendu.vignette(el,el.dataset.pose,el.dataset.t,{pad:.86});if(V){el.dataset.ok=1;continue}if(V===null)continue;
      if(n++>2)return;FIG.draw(el,el.dataset.pose,+el.dataset.t,{one:1,pad:.86});const m=document.createElement('canvas');m.width=el.width;m.height=el.height;if(m.width){m.getContext('2d').drawImage(el,0,0);FIG.still[key]=m;el.dataset.ok=1}}},
  // avec les images réalistes, l'angle change d'un coup : il n'y a pas d'image entre deux angles
  puces(n){const a=(FIG.view[n]||{}).az??P3[n].az??38;for(const b of document.querySelectorAll(`[data-a="vue"][data-x="${n}"]`))b.setAttribute('aria-pressed',Math.abs((b.dataset.k===''?P3[n].az??38:+b.dataset.k)-a)<.6)},
  turn(name,to){const p=P3[name];if(Rendu.ok){FIG.view[name]={az:to??p.az??38};FIG.puces(name);return}const v=FIG.view[name]=FIG.view[name]||{az:p.az??38};v.to=to??p.az??38},
  ik(a,b,l1,l2,d){const x=b[0]-a[0],y=b[1]-a[1],D=Math.min(Math.hypot(x,y)||1,l1+l2-.01),h=Math.sqrt(Math.max(0,l1*l1-((l1*l1-l2*l2+D*D)/(2*D))**2)),k=(l1*l1-l2*l2+D*D)/(2*D)/(Math.hypot(x,y)||1),m=Math.hypot(x,y)||1;return[a[0]+x*k+d*h*y/m,a[1]+y*k-d*h*x/m]},
  svg(name,t=0,spin=0){
    const P=POSE[name],F=P.K||[P.A,P.B],j=Math.max(0,Math.min(F.length-2,Math.floor(t))),A=F[j],B=F[j+1],u=t-j,L=k=>A[k].map((v,i)=>v+(B[k][i]-v)*u),q={},te=X=>X.toe||P.toe||[10,0];
    for(const k of['n','p','h','a','b','f','g'])q[k]=L(k);
    const c=(A.c||0)+((B.c||0)-(A.c||0))*u,toe=te(A).map((v,i)=>v+(te(B)[i]-v)*u),ad=P.arm||-1,s=v=>v.map(z=>z.toFixed(1)).join(' ');
    const limb=(a,b,l,d,w,cl)=>{const m=FIG.ik(a,b,l,l*.98,d);return `<path class="${cl}" stroke-width="${w}" d="M${s(a)}L${s(m)}L${s(b)}"/>`};
    const foot=(f,cl)=>`<path class="${cl}" stroke-width="6" d="M${s(f)}l${s(toe)}"/>`;
    const mid=[(q.n[0]+q.p[0])/2,(q.n[1]+q.p[1])/2+c*2];
    let gear='',front='';
    if(P.gear==='bar')gear='<path class="gr" d="M52 -4V146M52 2H150"/>';
    if(P.gear==='dip')gear='<path class="gr" d="M60 146V-4M60 86H124M50 146H92"/>';
    if(P.gear==='chair')gear='<path class="gr" d="M78 146V-4M66 146H112"/><path class="pad" d="M85 30V92M98 72H130"/>';
    if(P.gear==='wall')gear='<path class="gr" d="M70 -20V146"/>';
    if(P.gear==='bench')gear='<path class="gr" d="M36 146V128M66 146V128"/><path class="pad" d="M32 128H70"/>';
    if(P.gear==='rope'){const r=spin*2*Math.PI-Math.PI/2,x=98+34*Math.cos(r),y=(q.p[1]-14)+76*Math.sin(r);front=`<path class="rp" d="M${s(q.a)}Q${(q.a[0]+30*Math.cos(r)).toFixed(1)} ${((q.a[1]+y)/2+20*Math.sin(r)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Q${(q.b[0]+30*Math.cos(r)).toFixed(1)} ${((q.b[1]+y)/2+20*Math.sin(r)).toFixed(1)} ${s(q.b)}"/>`}
    if(P.kb){const a=q.a;let ang=0;if(P.kb==='arm')ang=Math.atan2(a[1]-q.n[1],a[0]-q.n[0])*180/Math.PI-90;if(P.kb==='up')ang=180;
      front=`<g transform="translate(${s(a)}) rotate(${ang.toFixed(1)})"><path class="kh" d="M-6 9C-9 -3 9 -3 6 9"/><circle class="kb" cy="17" r="11"/><path class="kl" d="M-6 14A7 7 0 0 1 0 9.500"/></g>`}
    return `<ellipse class="sh" cx="${((q.p[0]+q.n[0])/2).toFixed(1)}" cy="151" rx="${name.match(FIG.low)?70:42}" ry="4"/>${gear}`
      +limb(q.n,q.b,22,ad,8,'fa')+limb(q.p,q.g,28.5,1,10,'fa')+foot(q.g,'fa')
      +limb(q.p,q.f,28.5,1,11,'le')+foot(q.f,'so')
      +`<path class="to" stroke-width="17" d="M${s(q.n)}Q${s(mid)} ${s(q.p)}"/><path class="le" stroke-width="16" d="M${s(q.p)}l.1 0"/>`
      +`<circle class="hd" cx="${q.h[0].toFixed(1)}" cy="${q.h[1].toFixed(1)}" r="9.500"/>`
      +(P.kb==='rack'?front:'')+limb(q.n,q.a,22,ad,8.5,'ne')+(P.kb==='rack'?'':front);
  },
  low:/pushup|plank|deadbug|catcow|child|climb|bridge|superman|side|bicycle|legraise|twist|floorp|bear|tap/,
  boxOf:n=>FIG.low.test(n)?'22 62 160 98':/hipflex|lunge|bulg|pike|calf|inch|march/.test(n)?'20 6 160 152':'20 -34 160 192',
  tag(name,t,cls=''){if((Rendu.ok||FIG.d3)&&Corps.has(name))return `<canvas class="fig c3 ${cls}" data-pose="${name}" data-t="${t}" aria-hidden="true"></canvas>`;return `<svg class="fig ${cls}" viewBox="${FIG.boxOf(name)}" data-pose="${name}" aria-hidden="true">${FIG.svg(name,t)}</svg>`},
};
POSE.closep=POSE.pushup;POSE.pullupS=POSE.pullupA=POSE.pullupL=POSE.pullup;
// Sans 3D, un geste proche sert d'illustration.
for(const[k,v]of Object.entries({squat:'jsquat',penche:'rdl',ouvre:'reach',isch:'inch',quad:'calf',fente:'lunge',genoux:'bridge',triceps:'reach',declin:'pushup',archer:'pushup',pistolc:'bulg',pistol:'bulg',pikeup:'pike',atr:'pike',hspu:'pike',lsitg:'knee',lsit:'knee',slunge:'lunge',skier:'high',popsquat:'goblet',sprint:'high',slrdl:'rdl',brow:'row',gcurl:'goblet',triext:'press',crushp:'pushup'}))POSE[k]=POSE[k]||POSE[v];
POSE.lungec=POSE.slunge={...POSE.lunge,kb:null};POSE.popsquat={...POSE.goblet,kb:null};
for(const k in P3)if(P3[k].rope>1)POSE[k]={...POSE.rope,K:P3[k].K.map((_,i)=>i%2?POSE.rope.B:POSE.rope.A)};
// Les images fixes sont redessinées quand les matières du corps sont prêtes.
if(Corps)Corps.change=()=>{FIG.still={};for(const c of document.querySelectorAll('canvas.c3[data-ok]'))delete c.dataset.ok};
// Un doigt qui glisse sur la démonstration la fait tourner.
{let g=null;document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('canvas.c3.anim,canvas.c3.pf');if(!c||c.closest('button'))return;const n=c.dataset.vue||c.dataset.pose;if(Rendu.ok&&n.endsWith('!'))return;g={n,s:c.dataset.inv?-1:1,x:e.clientX,az:(FIG.view[n]||{az:P3[n].az??38}).az};c.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{if(!g)return;if(!Rendu.ok){FIG.view[g.n]={az:g.az-(e.clientX-g.x)*.6*g.s};return}if(Math.abs(e.clientX-g.x)<44)return;const l=Rendu.angles(g.n),i=l.findIndex(a=>Math.abs(a-g.az)<.6);g.az=l[(i-Math.sign(e.clientX-g.x)*g.s+l.length)%l.length];g.x=e.clientX;FIG.turn(g.n,g.az)});for(const k of['pointerup','pointercancel'])document.addEventListener(k,()=>{g=null})}
// Petites scènes pour les actions hors exercice
const DEG=`<defs><linearGradient id="gvn" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".16" stop-color="#fff" stop-opacity=".12"/><stop offset=".8" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/></linearGradient><linearGradient id="gea" x1="0" x2="1"><stop offset="0" stop-color="#8fc3dd"/><stop offset=".3" stop-color="#5a9fc2"/><stop offset="1" stop-color="#2f7298"/></linearGradient><radialGradient id="gas" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#efedea"/><stop offset="1" stop-color="#c4c0b9"/></radialGradient><radialGradient id="gcr" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d9d5cf"/><stop offset=".86" stop-color="#eceae6"/><stop offset="1" stop-color="#fff"/></radialGradient><linearGradient id="gpo" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#d9965c"/><stop offset="1" stop-color="#8a4a24"/></linearGradient><radialGradient id="gja" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffd56b"/><stop offset="1" stop-color="#ec9a1c"/></radialGradient><linearGradient id="gba" y2="1" x2="0"><stop offset="0" stop-color="#4a4d52"/><stop offset="1" stop-color="#232528"/></linearGradient><radialGradient id="gom"><stop offset="0" stop-opacity=".34"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>`;

// Muscles du jour : leur nom court, et le corps qui les montre.
const Muscle={
  NOM:{pec:['Pectoraux','s'],del:['Épaules','es'],tri:['Triceps',''],bic:['Biceps',''],ava:['Avant-bras',''],dos:['Dos',''],tra:['Haut du dos',''],lom:['Lombaires','es'],abd:['Abdos','s'],obl:['Obliques','s'],qua:['Cuisses','es'],isc:['Ischios','s'],fes:['Fessiers','s'],mol:['Mollets','s'],complet:['Corps entier',''],mob:['Souplesse','e'],cardio:['Souffle','']},
  GROUPE:{jambes:'qua',poussee:'pec',tirage:'dos',abdos:'abd'},
  de(x,k){const p=typeof P3!=='undefined'&&P3[rx(x).pose];return[...new Set((p&&p[k]||[]).map(m=>m.split('.')[0]))]},
  // « deja » : noms pris dans la journée, pour que deux blocs voisins ne s'appellent pas pareil
  cle(x,deja=[]){const g=EXO[x].g;if(g==='mob'||g==='cardio')return g;const l=this.de(x,'m');return l.find(m=>!deja.includes(m))||l[0]||this.GROUPE[g]||'complet'},
  noms(l){const k=[];for(const x of l)k.push(this.cle(x,k));return k.map(m=>this.NOM[m][0])},
  fini(x){const[n,e]=this.NOM[this.cle(x)];return`${n} travaillé${e}`},
  // Vue de dos quand la plupart des muscles visés sont derrière ; pour un seul exercice, le premier muscle décide.
  dos(l){const m=l.length===1?this.de(l[0],'m').slice(0,1):l.flatMap(x=>this.de(x,'m'));return 2*m.filter(k=>/tra|dos|lom|fes|isc|mol|tri/.test(k)).length>=m.length},
  poids(l){const v={};for(const x of l){for(const m of this.de(x,'s'))v[m]=Math.max(v[m]||0,.4);for(const m of this.de(x,'m'))v[m]=1}return v},
  corps(v,dos,cl='',dire=''){return Rendu.ok||FIG.d3?`<canvas class="corps ${cl}" data-az="${dos?-90:90}" data-w='${JSON.stringify(v)}' ${dire?`role="img" aria-label="${dire}"`:'aria-hidden="true"'}></canvas>`:''},
  // duree : les muscles se colorent en tant de millisecondes
  peindre(ou=document,duree=0){for(const c of ou.querySelectorAll('canvas[data-w]')){if(!FIG.taille(c))continue;
    const v=JSON.parse(c.dataset.w),o={one:1,az:+c.dataset.az,pad:.94},f=k=>{o.w={v:Object.fromEntries(Object.entries(v).map(([m,x])=>[m,x*k]))};if(c.isConnected&&!Rendu.peint(c,'corps',0,o))Corps.paint(c,'corps',0,o)},
      lance=()=>{if(!duree||matchMedia('(prefers-reduced-motion:reduce)').matches)return f(1);const t0=performance.now(),pas=()=>{const k=Math.min(1,(performance.now()-t0)/duree);f(k);if(k<1&&c.isConnected)requestAnimationFrame(pas)};pas()};
    if(Rendu.ok)Rendu.charge(+c.dataset.az>0?'corps@f':'corps@d').then(lance);else lance()}},
};
