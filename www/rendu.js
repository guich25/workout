// Démonstrations réalistes : images calculées à l'avance par scripts/rendu, une par instant du mouvement.
// Le moteur 3D de corps.js reste là pour tourner autour du mannequin, montrer une erreur, et quand une image manque.
const Rendu=(()=>{
  const seq={},vig={},GARDE=2;let ordre=[],ok=typeof ImageDecoder!=='undefined',tmp,tc;
  const fini=n=>{const s=seq[n];if(!s||!s.i)return;s.i.forEach(b=>b&&b.close());delete seq[n]};
  const octets=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
  async function images(b,f){const d=new ImageDecoder({data:octets(b),type:'image/avif'});try{await d.tracks.ready;await d.completed;const n=d.tracks.selectedTrack.frameCount;for(let i=0;i<n;i++){const{image}=await d.decode({frameIndex:i});try{await f(image,i)}finally{image.close()}}}finally{d.close()}}
  function charge(n){if(seq[n])return;const s=seq[n]={},e=document.createElement('script');e.src=`rendus/${n.replace('~','_m')}.js`;e.onerror=()=>{s.ko=1;e.remove()};e.onload=()=>{e.remove();if(!s.i)s.ko=1};document.head.append(e)}
  async function recu(n,o){const s=seq[n]||(seq[n]={});Object.assign(s,o,{i:[],m:[]});
    try{const mw=o.w>>2,mh=(o.h>>2)*o.k.length,toile=(w,h)=>new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true}),x=toile(mw,mh||1),h1=o.h>>2,y=toile(mw,h1),A=[];
      await Promise.all([images(o.i,async(v,i)=>{if(mh){y.clearRect(0,0,mw,h1);y.drawImage(v,0,0,mw,h1);const p=y.getImageData(0,0,mw,h1).data;A[i]=Uint8Array.from({length:mw*h1},(_,j)=>p[j*4+3])}s.i[i]=await createImageBitmap(v)}),o.k.length?images(o.m,(v,i)=>{x.drawImage(v,0,0,mw,mh);const p=x.getImageData(0,0,mw,mh).data,g=new Uint8Array(mw*mh);for(let j=0;j<g.length;j++)g[j]=p[j*4]<10?0:p[j*4];s.m[i]=g}):0]);
      // le rouge s'arrête un point avant le bord du corps, sinon il déborde sur le fond une fois agrandi
      s.m.forEach((g,i)=>{const a=A[i],plein=j=>a[j]>235;for(let j=0;j<a.length;j++)if(!(plein(j)&&plein(j-1)&&plein(j+1)&&plein(j-mw)&&plein(j+mw)))for(let q=j;q<g.length;q+=a.length)g[q]=0});
      s.pret=1}catch(e){console.warn('Rendu',n,e.message||e);s.i.forEach(b=>b&&b.close());seq[n]={ko:1}}}
  // les deux derniers mouvements montrés restent en mémoire
  const touche=n=>{if(ordre[0]===n)return;ordre=[n,...ordre.filter(x=>x!==n)];while(ordre.length>GARDE)fini(ordre.pop())};
  const base=(el,n,az)=>n in P3&&(az==null||Math.abs(((az-(P3[n].az??38)+540)%360)-180)<.6);
  function place(x,s,w,h,o){const k=Math.min(w/s.w,h/s.h)*(o.pad??.9)/.9,W=s.w*k,H=s.h*k;return[(w-W)/2,(h-H)/2-(o.up||0)*h,W,H]}
  // le temps de charger un mouvement : son image fixe
  const attente=(el,n,o)=>{const k=Object.keys(vig).find(k=>k.startsWith(n+'|'));if(k)vignette(el,n,k.slice(n.length+1),o)};
  // renvoie faux quand le moteur 3D doit dessiner à la place
  function peint(el,n,t,o={}){
    if(!ok||n==='corps'||n.endsWith('!')||(el.dataset.vue||n)!==n||o.w&&o.w.v||!base(el,n,o.az))return false;
    const p=P3[n],alt=o.mir&&p.alt&&!o.cote,nom=n+(alt?'~':''),s=seq[nom];if(!s){charge(nom);attente(el,n,o);return true}if(s.ko)return false;touche(nom);
    // pendant le décodage, l'image la plus proche déjà prête
    if(!s.i||!s.i[0]){attente(el,n,o);return true}const w=el.width,h=el.height,N=s.t.length;let f;
    if(s.c)f=(((o.spin!=null&&(o.spin||!t)?o.spin-.5:Math.asin(Math.min(1,t))/Math.PI)%1+1)%1)*N;
    else{const u=t*(p.pas||1);let a=0,b=N-1;while(b-a>1){const m=a+b>>1;if(s.t[m]<=u)a=m;else b=m}f=a+Math.max(0,Math.min(1,(u-s.t[a])/(s.t[b]-s.t[a]||1)))}
    let a=Math.floor(f)%N,r=f-Math.floor(f),b=s.c?(a+1)%N:Math.min(N-1,a+1);if(!s.i[a]||!s.i[b]){a=b=s.i.length-1;r=0;if(!s.i[a])return true}
    const x=el.getContext('2d'),[X,Y,W,H]=place(x,s,w,h,o);x.save();x.clearRect(0,0,w,h);x.imageSmoothingQuality='high';if(o.mir&&!alt){x.translate(w,0);x.scale(-1,1)}
    x.drawImage(s.i[a],X,Y,W,H);if(r>.04){x.globalAlpha=r;x.drawImage(s.i[b],X,Y,W,H);x.globalAlpha=1}
    // muscles : chaque zone monte et redescend en douceur avec la phase du mouvement
    const k=s.k,v=o.w||Corps.work(n),g=el._mus&&el._mus.n===nom?el._mus:el._mus={n:nom,v:k.map(()=>0)},cote=q=>alt?q.replace(/\.[rl]$/,c=>c==='.r'?'.l':'.r'):q,but=k.map(()=>0);
    for(const[l,z]of[[v.m,1],[v.s,.42]])for(const q of l){const i=k.indexOf(cote(q));if(i>=0)but[i]=Math.max(but[i],z*v.fx)}
    g.v=g.v.map((z,i)=>z+(but[i]-z)*.22);const m=s.m[a],mw=s.w>>2,mh=s.h>>2;
    if(m&&g.v.some(z=>z>.01)){if(!tmp){tmp=document.createElement('canvas');tc=tmp.getContext('2d')}if(tmp.width!==mw||tmp.height!==mh){tmp.width=mw;tmp.height=mh}
      const I=tc.createImageData(mw,mh),d=I.data,n1=mw*mh;for(let i=0;i<n1;i++){let q=0;for(let j=0;j<k.length;j++){const z=m[j*n1+i]*g.v[j];if(z>q)q=z}const e=i*4;d[e]=255;d[e+1]=66;d[e+2]=20;d[e+3]=q}
      tc.putImageData(I,0,0);x.globalCompositeOperation='color';x.globalAlpha=.8;x.drawImage(tmp,X,Y,W,H);x.globalCompositeOperation='overlay';x.globalAlpha=.55;x.drawImage(tmp,X,Y,W,H)}
    x.restore();return true}
  // vignette : l'image fixe d'un exercice, dessinée dès qu'elle est décodée
  function vignette(el,n,t,o={}){const q=vig[`${n}|${t}`];if(!q)return false;if(!q.img){q.img=new Image();q.img.onload=()=>q.pret=1;q.img.src='data:image/webp;base64,'+q.b}if(!q.pret)return null;
    const w=el.width,h=el.height,k=Math.min(w/q.img.width,h/q.img.height)*(o.pad??.9),x=el.getContext('2d');x.clearRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(q.img,(w-q.img.width*k)/2,(h-q.img.height*k)/2,q.img.width*k,q.img.height*k);return true}
  return{peint,vignette,recu,charge,vignettes:v=>{for(const k in v)vig[k]={b:v[k]}},get ok(){return ok},pret:n=>!!(seq[n]&&seq[n].pret)}})();
