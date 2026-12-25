// Démonstrations réalistes : images calculées à l'avance par scripts/rendu, une par instant du mouvement.
// Suites d'images : « nom », « nom~ » (autre côté), « nom@p », « nom@f », « nom@d » (profil, face, dos), « nom! » (erreur), « nom@e » (bon geste sous l'angle de l'erreur). Le moteur 3D de corps.js prend le relais quand une image manque.
const Rendu=(()=>{
  const seq={},vig={},GARDE=3,PLAFOND=13e7,ANGLES={p:0,f:90,d:-90};let tri=0,ok=typeof ImageDecoder!=='undefined',tmp,tc;
  const fini=n=>{const s=seq[n];if(!s||!s.i)return;s.i.forEach(b=>b&&b.close());delete seq[n]};
  const octets=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
  async function images(b,f){const d=new ImageDecoder({data:octets(b),type:'image/avif'});try{await d.tracks.ready;await d.completed;const n=d.tracks.selectedTrack.frameCount;for(let i=0;i<n;i++){const{image}=await d.decode({frameIndex:i});try{await f(image,i)}finally{image.close()}}}finally{d.close()}}
  function charge(n){if(seq[n])return seq[n].p;const s=seq[n]={},e=document.createElement('script');s.p=new Promise(f=>s.fin=f);e.src=`rendus/${n.replace('~','_m').replace('!','_e').replace('@','-')}.js`;e.onerror=()=>{s.ko=1;s.fin();e.remove()};e.onload=()=>{e.remove();if(!s.i){s.ko=1;s.fin()}};document.head.append(e);return s.p}
  async function recu(n,o){const s=seq[n]||(seq[n]={});Object.assign(s,o,{i:[],m:[],f:null});
    try{if(o.f)s.d=new Uint8Array(await new Response(new Blob([octets(o.f)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());const mw=o.w>>2,mh=(o.h>>2)*o.k.length,toile=(w,h)=>new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true}),x=toile(mw,mh||1),h1=o.h>>2,y=toile(mw,h1),A=[];
      await Promise.all([images(o.i,async(v,i)=>{if(mh){y.clearRect(0,0,mw,h1);y.drawImage(v,0,0,mw,h1);const p=y.getImageData(0,0,mw,h1).data;A[i]=Uint8Array.from({length:mw*h1},(_,j)=>p[j*4+3])}s.i[i]=await createImageBitmap(v,{premultiplyAlpha:'premultiply'})}),o.k.length?images(o.m,(v,i)=>{x.drawImage(v,0,0,mw,mh);const p=x.getImageData(0,0,mw,mh).data,g=new Uint8Array(mw*mh);for(let j=0;j<g.length;j++)g[j]=p[j*4]<10?0:p[j*4];s.m[i]=g}):0]);
      // le rouge s'arrête un point avant le bord du corps, sinon il déborde sur le fond une fois agrandi
      s.m.forEach((g,i)=>{const a=A[i],plein=j=>a[j]>235;for(let j=0;j<a.length;j++)if(!(plein(j)&&plein(j-1)&&plein(j+1)&&plein(j-mw)&&plein(j+mw)))for(let q=j;q<g.length;q+=a.length)g[q]=0});
      s.pret=1}catch(e){console.warn('Rendu',n,e.message||e);s.i.forEach(b=>b&&b.close());seq[n]={ko:1,p:s.p}}if(s.fin)s.fin()}
  // entre deux images, chaque point avance le long de son déplacement (champ « f », scripts/rendu/flux.py) : pas d'image fantôme quand le geste est lent
  let gl,lieu,vue=[];
  function prepare(){const c=document.createElement('canvas'),g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});if(!g)return false;
    const pr=g.createProgram(),sh=(t,x)=>{const q=g.createShader(t);g.shaderSource(q,x);g.compileShader(q);g.attachShader(pr,q)};
    sh(g.VERTEX_SHADER,'attribute vec2 q;varying vec2 p;void main(){p=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}');
    sh(g.FRAGMENT_SHADER,'precision highp float;varying vec2 p;uniform sampler2D a,b,f;uniform float r;uniform vec2 t;void main(){vec2 d=(texture2D(f,p).ra*255.-128.)/4./t;gl_FragColor=mix(texture2D(a,p-r*d),texture2D(b,p+(1.-r)*d),smoothstep(.3,.7,r));}');
    g.bindAttribLocation(pr,0,'q');g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return false;g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    g.pixelStorei(g.UNPACK_ALIGNMENT,1);['a','b','f'].forEach((n,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);g.uniform1i(g.getUniformLocation(pr,n),i)});
    lieu={r:g.getUniformLocation(pr,'r'),t:g.getUniformLocation(pr,'t')};vue=[];return g}
  function entre(s,a,b,r){if(gl===undefined||gl&&gl.isContextLost())gl=prepare();if(!gl||!s.d)return null;const c=gl.canvas,fw=s.w>>3,fh=s.h>>3,n=fw*fh;
    if(c.width!==s.w||c.height!==s.h){c.width=s.w;c.height=s.h}gl.viewport(0,0,s.w,s.h);
    [s.i[a],s.i[b]].forEach((im,i)=>{if(vue[i]===im)return;vue[i]=im;gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)});
    if(vue[2]!==s||vue[3]!==a){vue[2]=s;vue[3]=a;const o=a*n*2,u=new Uint8Array(n*2);for(let i=0;i<n;i++){u[i*2]=s.d[o+i];u[i*2+1]=s.d[o+n+i]}gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,fw,fh,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,u)}
    gl.uniform1f(lieu.r,r);gl.uniform2f(lieu.t,s.w,s.h);gl.drawArrays(gl.TRIANGLES,0,3);return c}
  // restent en mémoire : ce qui est à l'écran et les derniers montrés, jusqu'à 130 Mo d'images
  const touche=n=>{const t=performance.now(),neuf=!seq[n].vu;seq[n].vu=t;if(neuf||t-tri>2e3)tri=t,Object.keys(seq).filter(k=>seq[k].pret&&seq[k].vu).sort((a,b)=>seq[b].vu-seq[a].vu).filter((k,i,l)=>i>=GARDE||i&&l.slice(0,i+1).reduce((o,x)=>o+seq[x].w*seq[x].h*4*seq[x].i.length,0)>PLAFOND).forEach(k=>{if(t-seq[k].vu>1500)fini(k)})};
  // en arrière-plan, rien n'est gardé : Android ferme d'abord les applications qui occupent le plus de mémoire
  if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const n in seq)if(seq[n].pret)fini(n)});
  // la suite d'images qui montre un mouvement sous un angle, ou rien
  const def=n=>P3[n].az??38,pres=(a,b)=>Math.abs(((a-b+540)%360+360)%360-180)<.6;
  function suite(n,az,vue){if(!(n in P3))return null;if(n==='corps')return pres(az,90)?'corps@f':pres(az,-90)?'corps@d':null;if(az==null||pres(az,def(n)))return n;if(n.endsWith('!'))return null;
    if(vue===n+'!')return pres(az,def(vue))?n+'@e':null;const v=Object.keys(ANGLES).find(v=>pres(az,ANGLES[v]));return v?n+'@'+v:null}
  const angles=n=>[...new Set([def(n),...Object.values(ANGLES)])].sort((a,b)=>a-b);
  function place(x,s,w,h,o){const k=Math.min(w/s.w,h/s.h)*(o.pad??.9)/.9,W=s.w*k,H=s.h*k;return[(w-W)/2,(h-H)/2-(o.up||0)*h,W,H]}
  // le temps de charger un mouvement : son image fixe
  const attente=(el,n,o)=>{const k=Object.keys(vig).find(k=>k.startsWith(n+'|'));if(k)vignette(el,n,k.slice(n.length+1),o)};
  // renvoie faux quand le moteur 3D doit dessiner à la place
  function peint(el,n,t,o={}){
    const cle=ok&&suite(n,o.az,el.dataset.vue);if(!cle)return false;
    // l'autre côté : une suite à part, sauf de face et de dos où retourner l'image suffit
    const p=P3[n],alt=o.mir&&p.alt&&!o.cote&&!/@[fd]$/.test(cle),nom=alt?cle.replace(/(@.)?$/,'~$1'):cle,s=seq[nom];
    // en attendant un autre angle, la dernière image du même mouvement reste affichée
    const patience=()=>{if(el._rendu!==n)attente(el,n,o);return true};if(!s){charge(nom);return patience()}if(s.ko)return false;touche(nom);
    // pendant le décodage, l'image la plus proche déjà prête
    if(!s.i||!s.i[0])return patience();el._rendu=n;const w=el.width,h=el.height,N=s.t.length;let f;
    if(s.c)f=(((o.spin!=null&&(o.spin||!t)?o.spin-.5:Math.asin(Math.min(1,t))/Math.PI)%1+1)%1)*N;
    else{const u=t*(p.pas||1);let a=0,b=N-1;while(b-a>1){const m=a+b>>1;if(s.t[m]<=u)a=m;else b=m}f=a+Math.max(0,Math.min(1,(u-s.t[a])/(s.t[b]-s.t[a]||1)))}
    if(s.c)f=Math.round(f);   // la corde va trop vite pour être suivie d'une image à l'autre
    let a=Math.floor(f)%N,r=f-Math.floor(f),b=s.c?(a+1)%N:Math.min(N-1,a+1);if(!s.i[a]||!s.i[b]){a=b=s.i.length-1;r=0;if(!s.i[a])return true}
    const x=el.getContext('2d'),[X,Y,W,H]=place(x,s,w,h,o);x.save();x.clearRect(0,0,w,h);x.imageSmoothingQuality='high';if(o.mir&&!alt){x.translate(w,0);x.scale(-1,1)}
    const im=r>.02&&r<.98&&entre(s,a,b,r);if(im)x.drawImage(im,X,Y,W,H);else{x.drawImage(s.i[r<.98?a:b],X,Y,W,H)}if(!im&&r>.04&&r<.98){x.globalAlpha=r;x.drawImage(s.i[b],X,Y,W,H);x.globalAlpha=1}
    // muscles : chaque zone monte et redescend en douceur avec la phase du mouvement
    const k=s.k,v=o.w||Corps.work(n),R=p.rouge?[214,8,44]:[255,66,20],g=el._mus&&el._mus.n===nom?el._mus:el._mus={n:nom,v:k.map(()=>0)},cote=q=>alt?q.replace(/\.[rl]$/,c=>c==='.r'?'.l':'.r'):q,but=k.map(()=>0);
    if(v.v)k.forEach((q,i)=>but[i]=v.v[q]||0);else for(const[l,z]of[[v.m,1],[v.s,.42]])for(const q of l){const i=k.indexOf(cote(q));if(i>=0)but[i]=Math.max(but[i],z*v.fx)}
    g.v=o.one?but:g.v.map((z,i)=>z+(but[i]-z)*.22);const m=s.m[a],m2=s.m[b],mw=s.w>>2,mh=s.h>>2;
    if(m&&g.v.some(z=>z>.01)){if(!tmp){tmp=document.createElement('canvas');tc=tmp.getContext('2d')}if(tmp.width!==mw||tmp.height!==mh){tmp.width=mw;tmp.height=mh}
      const I=tc.createImageData(mw,mh),d=I.data,n1=mw*mh;const fw=s.w>>3,fh=s.h>>3,D=s.d,F=a*fw*fh*2;for(let i=0;i<n1;i++){let q=0,i1=i,i2=i;if(D&&r){const px=i%mw,py=i/mw|0,e=F+Math.min(fh-1,py>>1)*fw+Math.min(fw-1,px>>1),u=(D[e]-128)/16,v=(D[e+fw*fh]-128)/16,l=(X,Y)=>Math.max(0,Math.min(mh-1,Math.round(Y)))*mw+Math.max(0,Math.min(mw-1,Math.round(X)));if(u||v){i1=l(px-r*u,py-r*v);i2=l(px+(1-r)*u,py+(1-r)*v)}}for(let j=0;j<k.length;j++){const z=(m[j*n1+i1]*(1-r)+(m2?m2[j*n1+i2]:0)*r)*g.v[j];if(z>q)q=z}const e=i*4;d[e]=R[0];d[e+1]=R[1];d[e+2]=R[2];d[e+3]=q}
      tc.putImageData(I,0,0);x.globalCompositeOperation='color';x.globalAlpha=.8;x.drawImage(tmp,X,Y,W,H);x.globalCompositeOperation='overlay';x.globalAlpha=.55;x.drawImage(tmp,X,Y,W,H)}
    x.restore();return true}
  // vignette : l'image fixe d'un exercice, dessinée dès qu'elle est décodée
  function vignette(el,n,t,o={}){const q=vig[`${n}|${t}`];if(!q)return false;if(!q.img){q.img=new Image();q.img.onload=()=>q.pret=1;q.img.src='data:image/webp;base64,'+q.b}if(!q.pret)return null;
    const w=el.width,h=el.height,k=Math.min(w/q.img.width,h/q.img.height)*(o.pad??.9),x=el.getContext('2d');x.clearRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(q.img,(w-q.img.width*k)/2,(h-q.img.height*k)/2,q.img.width*k,q.img.height*k);return true}
  return{peint,vignette,recu,charge,angles,vignettes:v=>{for(const k in v)vig[k]={b:v[k]}},get ok(){return ok},pret:n=>!!(seq[n]&&seq[n].pret)}})();
