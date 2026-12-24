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
const FIG={
  ik(a,b,l1,l2,d){const x=b[0]-a[0],y=b[1]-a[1],D=Math.min(Math.hypot(x,y)||1,l1+l2-.01),h=Math.sqrt(Math.max(0,l1*l1-((l1*l1-l2*l2+D*D)/(2*D))**2)),k=(l1*l1-l2*l2+D*D)/(2*D)/(Math.hypot(x,y)||1),m=Math.hypot(x,y)||1;return[a[0]+x*k+d*h*y/m,a[1]+y*k-d*h*x/m]},
  svg(name,t=0,spin=0){
    const P=POSE[name],L=(k)=>P.A[k].map((v,i)=>v+(P.B[k][i]-v)*t),q={};
    for(const k of['n','p','h','a','b','f','g'])q[k]=L(k);
    const c=(P.A.c||0)+((P.B.c||0)-(P.A.c||0))*t,toe=P.toe||[10,0],ad=P.arm||-1,s=v=>v.map(z=>z.toFixed(1)).join(' ');
    const limb=(a,b,l,d,w,cl)=>{const m=FIG.ik(a,b,l,l*.98,d);return `<path class="${cl}" stroke-width="${w}" d="M${s(a)}L${s(m)}L${s(b)}"/>`};
    const foot=(f,cl)=>`<path class="${cl}" stroke-width="6" d="M${s(f)}l${s(toe)}"/>`;
    const mid=[(q.n[0]+q.p[0])/2,(q.n[1]+q.p[1])/2+c*2];
    let gear='',front='';
    if(P.gear==='bar')gear='<path class="gr" d="M52 -4V146M52 2H150"/>';
    if(P.gear==='dip')gear='<path class="gr" d="M60 146V-4M60 86H124M50 146H92"/>';
    if(P.gear==='chair')gear='<path class="gr" d="M78 146V-4M66 146H112"/><path class="pad" d="M85 30V92M98 72H130"/>';
    if(P.gear==='rope'){const r=spin*2*Math.PI-Math.PI/2,x=98+34*Math.cos(r),y=(q.p[1]-14)+76*Math.sin(r);front=`<path class="rp" d="M${s(q.a)}Q${(q.a[0]+30*Math.cos(r)).toFixed(1)} ${((q.a[1]+y)/2+20*Math.sin(r)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Q${(q.b[0]+30*Math.cos(r)).toFixed(1)} ${((q.b[1]+y)/2+20*Math.sin(r)).toFixed(1)} ${s(q.b)}"/>`}
    if(P.kb){const a=q.a;let ang=0;if(P.kb==='arm')ang=Math.atan2(a[1]-q.n[1],a[0]-q.n[0])*180/Math.PI-90;if(P.kb==='up')ang=180;
      front=`<g transform="translate(${s(a)}) rotate(${ang.toFixed(1)})"><path class="kh" d="M-6 9C-9 -3 9 -3 6 9"/><circle class="kb" cy="17" r="11"/><path class="kl" d="M-6 14A7 7 0 0 1 0 9.500"/></g>`}
    return `<ellipse class="sh" cx="${((q.p[0]+q.n[0])/2).toFixed(1)}" cy="151" rx="${name.match(/push|plank|dead|child|cat/)?70:42}" ry="4"/>${gear}`
      +limb(q.n,q.b,22,ad,8,'fa')+limb(q.p,q.g,28.5,1,10,'fa')+foot(q.g,'fa')
      +(name==='deadbug'||name==='row'?'':'')
      +limb(q.p,q.f,28.5,1,11,'le')+foot(q.f,'so')
      +`<path class="to" stroke-width="17" d="M${s(q.n)}Q${s(mid)} ${s(q.p)}"/><path class="le" stroke-width="16" d="M${s(q.p)}l.1 0"/>`
      +`<circle class="hd" cx="${q.h[0].toFixed(1)}" cy="${q.h[1].toFixed(1)}" r="9.500"/>`
      +(P.kb==='rack'?front:'')+limb(q.n,q.a,22,ad,8.5,'ne')+(P.kb==='rack'?'':front);
  },
  boxOf:n=>/pushup|plank|deadbug|catcow|child/.test(n)?'22 62 160 98':/hipflex|lunge/.test(n)?'20 6 160 152':'20 -34 160 192',
  tag(name,t,cls=''){return `<svg class="fig ${cls}" viewBox="${FIG.boxOf(name)}" data-pose="${name}" aria-hidden="true">${FIG.svg(name,t)}</svg>`},
};
// Petites scènes pour les actions hors exercice
const SCENE={
  water:p=>`<svg class="fig" viewBox="0 0 160 160" aria-hidden="true"><ellipse class="sh" cx="80" cy="150" rx="46" ry="5"/><path d="M42 18H118L108 146Q107 150 102 150H58Q53 150 52 146Z" fill="#fff" fill-opacity=".22"/><path d="M${45+(1-p)*6} ${40+(1-p)*80}Q62 ${34+(1-p)*80} 80 ${40+(1-p)*80}T${115-(1-p)*6} ${40+(1-p)*80}L107 142Q106 145 102 145H58Q54 145 53 142Z" fill="#8fdcff"/><path d="M42 18H118L108 146Q107 150 102 150H58Q53 150 52 146Z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M56 34L62 118" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>`,
  food:()=>`<svg class="fig" viewBox="0 0 160 160" aria-hidden="true"><ellipse class="sh" cx="80" cy="128" rx="68" ry="12"/><ellipse cx="80" cy="112" rx="68" ry="26" fill="#fff"/><ellipse cx="80" cy="108" rx="50" ry="17" fill="#dfe3ff"/><ellipse cx="62" cy="98" rx="24" ry="14" fill="#fff"/><circle cx="60" cy="94" r="9" fill="#ffb224"/><path d="M84 106C84 86 100 76 112 84C124 92 116 108 100 110C92 111 84 112 84 106Z" fill="#c8623a"/><path d="M92 100C96 90 104 86 110 89" stroke="#f0a27e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M60 60Q54 50 60 42T60 26M84 58Q78 48 84 40T84 22" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/></svg>`,
  scale:()=>`<svg class="fig" viewBox="0 0 160 160" aria-hidden="true"><ellipse class="sh" cx="80" cy="146" rx="62" ry="6"/><path d="M30 60H130L144 128Q145 142 132 142H28Q15 142 16 128Z" fill="#fff"/><path d="M16 128Q15 142 28 142H132Q145 142 144 128Z" fill="#c9cfff"/><path d="M54 70H106L108 94H52Z" fill="#14152b"/><path d="M80 91L90 76" stroke="#ff7a45" stroke-width="4" stroke-linecap="round"/></svg>`,
  desk:()=>`<svg class="fig" viewBox="20 -34 160 192" aria-hidden="true"><ellipse class="sh" cx="100" cy="151" rx="60" ry="4"/><path d="M118 72H178M146 72V146M128 146H166" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M150 68V38" stroke="#c9cfff" stroke-width="6" stroke-linecap="round"/><path d="M146 26L154 58" stroke="#c9cfff" stroke-width="7" stroke-linecap="round"/><g transform="translate(-22 0)">${FIG.svg('press',0).replace(/<ellipse.*?\/>/,'').replace(/<g transform.*?<\/g>/s,'')}</g></svg>`,
};
