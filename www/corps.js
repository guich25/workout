// Corps 3D des démonstrations : squelette, cinématique inverse et rendu WebGL2.
// Repère : x devant, y en haut, z à droite, en mètres. Le corps vient de corps-data.js.
const Corps=(()=>{
  if(typeof CORPS==='undefined')return null;
  const D=Math.PI/180,add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
    dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1)),
    mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),orth=(a,n)=>unit(sub(a,mul(n,dot(a,n)))),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  // matrices 3×3 : trois colonnes
  const ap=(m,v)=>[0,1,2].map(i=>m[0][i]*v[0]+m[1][i]*v[1]+m[2][i]*v[2]),mm=(a,b)=>b.map(c=>ap(a,c)),tr=m=>[0,1,2].map(i=>[m[0][i],m[1][i],m[2][i]]),
    rot=(ax,deg)=>{const[x,y,z]=unit(ax),c=Math.cos(deg*D),s=Math.sin(deg*D),k=1-c;return[[c+x*x*k,y*x*k+z*s,z*x*k-y*s],[x*y*k-z*s,c+y*y*k,z*y*k+x*s],[x*z*k+y*s,y*z*k-x*s,c+z*z*k]]},
    ID=[[1,0,0],[0,1,0],[0,0,1]],basis=(d,n)=>[d,n,cross(d,n)],turn=(d0,n0,d1,n1)=>mm(basis(d1,n1),tr(basis(d0,n0)));
  const quat=m=>{const[a,b,c]=m,t=a[0]+b[1]+c[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}else if(a[0]>b[1]&&a[0]>c[2]){const s=Math.sqrt(1+a[0]-b[1]-c[2])*2;q=[s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=Math.sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=Math.sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s]}const l=Math.hypot(...q);return q.map(v=>v/l)};
  const OS=CORPS.os,ix={};OS.forEach((o,i)=>ix[o[0]]=i);
  const H0=OS.map(o=>o.slice(2,5)),SH=[H0[ix.upperarm_r][0],H0[ix.upperarm_r][1],0];
  // repères de repos des membres
  const chain=(a,b,c,pole)=>{const A=H0[ix[a]],B=H0[ix[b]],C=H0[ix[c]],p=pole||sub(B,A),n=u=>unit(cross(u,orth(p,u))),l=unit(sub(C,A)),h=n(l);return{l1:len(sub(B,A)),l2:len(sub(C,B)),d1:unit(sub(B,A)),d2:unit(sub(C,B)),h,h1:orth(h,unit(sub(B,A))),h2:orth(h,unit(sub(C,B)))}};
  const LIMB={};for(const s of['l','r']){LIMB['a'+s]=chain('upperarm_'+s,'lowerarm_'+s,'hand_'+s);LIMB['j'+s]=chain('thigh_'+s,'calf_'+s,'foot_'+s,[1,0,0]);
    const w=H0[ix['hand_'+s]],d=unit(sub(H0[ix['middle_01_'+s]],w)),k=sub(H0[ix['index_01_'+s]],H0[ix['pinky_01_'+s]]);let n=unit(cross(d,k));if(s==='r')n=mul(n,-1);LIMB['m'+s]={d,n:orth(n,d)}}

  // Main fermée sur la barre de 32 mm (champ « barre » d'une pose), penchée de 6° vers le pouce : angles cherchés pour que chaque doigt et le pouce la touchent.
  // Par doigt : écart qui le rend parallèle aux autres, puis ses trois flexions. Pouce : rotation de la base (doigts, paume, charnière), puis deux flexions.
  const BARRE={index:[12.5,57,16,55],middle:[-1,57,38,42],ring:[-11.6,57,22,52],pinky:[-18.8,40,15,35],pouce:[-8,9,22,36,8]};

  const MIR=v=>v&&[v[0],v[1],-v[2]];
  // bras et jambes d'une image : complète le côté gauche par symétrie
  function full(f){const o={t:0,c:0,h:0,tw:0,hy:0,cu:.25,fp:0,gp:f.fp||0,...f};
    if(f.p.length<3)o.p=[f.p[0],f.p[1],0];
    if(!('b'in f)&&!f.B&&!f.Cb){if(f.a)o.b=MIR(f.a);if(f.A)o.B=f.A;if(f.C)o.Cb=MIR(f.C)}
    if(!f.be&&f.ae)o.be=MIR(f.ae);if(!f.bd&&f.ad)o.bd=MIR(f.ad);if(!f.bn&&f.an)o.bn=MIR(f.an);
    if(!f.g&&!f.G){if(f.f)o.g=MIR(f.f);if(f.F)o.G=f.F}
    if(!f.ge&&f.fe)o.ge=MIR(f.fe);
    return o}
  const flip=f=>{const m=k=>f[k]&&MIR(f[k]);return{...f,p:MIR(f.p),tw:-f.tw,hy:-f.hy,ro:-(f.ro||0),ya:-(f.ya||0),a:m('b'),b:m('a'),A:f.B,B:f.A,C:m('Cb'),Cb:m('C'),ae:m('be'),be:m('ae'),ad:m('bd'),bd:m('ad'),an:m('bn'),bn:m('an'),f:m('g'),g:m('f'),F:f.G,G:f.F,fe:m('ge'),ge:m('fe'),fp:f.gp,gp:f.fp,cur:f.cul,cul:f.cur,wr:f.wl,wl:f.wr,wf:f.wg,wg:f.wf,k:Array.isArray(f.k)?MIR(f.k):f.k,kh:f.kh&&{a:'b',b:'a',ab:'ab'}[f.kh]}};
  // tronc : bassin, colonne, tête
  function trunk(f){const R=f.o==='side'?mm(rot([0,0,1],f.t),[[0,0,1],[1,0,0],[0,1,0]]):mm(rot([0,1,0],-(f.ya||0)),mm(rot([1,0,0],f.ro||0),rot([0,0,1],-f.t))),W=Array(OS.length),P=Array(OS.length),root=H0[0];
    const put=(n,m)=>{const i=ix[n],q=OS[i][1];W[i]=m;P[i]=q<0?f.p:add(P[q],ap(W[q],sub(H0[i],H0[q])))};
    put('pelvis',R);let m=R;['spine_01','spine_02','spine_03'].forEach((n,i)=>{m=mm(m,mm(rot([0,1,0],-f.tw/3),rot([0,0,1],-f.c/3)));put(n,m)});
    const chest=m;put('neck_01',mm(chest,rot([0,0,1],-f.h*.4)));put('head',mm(chest,mm(rot([0,1,0],-f.hy),rot([0,0,1],-f.h))));
    const c0=add(P[ix.spine_03],ap(chest,sub(SH,H0[ix.spine_03])));return{W,P,put,chest,c0}}
  // cibles du poignet et de la cheville en coordonnées du monde
  function aim(f,T){const o={};for(const[s,k,K,C,e,z]of[['r','a','A','C','ae',1],['l','b','B','Cb','be',-1]]){let q,pole=f[e];const L=LIMB['a'+s];
      if(f[K]){const[fl,ab,el,tws=0]=f[K],R=mm(T.chest,mm(rot([0,0,1],fl),rot([1,0,0],-ab*z))),up=ap(R,[0,-1,0]),pl=ap(mm(R,rot([0,1,0],tws*z)),[-1,0,0]),fo=add(mul(up,Math.cos(el*D)),mul(pl,-Math.sin(el*D)));q=add(add(T.c0,ap(T.chest,[0,0,SHZ*z])),add(mul(up,L.l1),mul(fo,L.l2)));pole=pl}
      else if(f[C]){q=add(T.c0,ap(T.chest,f[C]));pole=ap(T.chest,pole||[-.4,-1,.4*z])}else{q=f[k];pole=pole||[-1,-.2,.5*z]}
      o['a'+s]={q,pole:unit(pole)}}
    for(const[s,k,K,e,z]of[['r','f','F','fe',1],['l','g','G','ge',-1]]){let q,pole;const L=LIMB['j'+s],R0=T.W[0],hip=add(T.P[0],ap(R0,sub(H0[ix['thigh_'+s]],H0[0])));
      if(f[K]){const[fl,ab,kn]=f[K],R=mm(R0,mm(rot([0,0,1],fl),rot([1,0,0],-ab*z))),up=ap(R,[0,-1,0]),pl=ap(R,[1,0,0]);q=add(hip,add(mul(up,L.l1),mul(add(mul(up,Math.cos(kn*D)),mul(pl,-Math.sin(kn*D))),L.l2)));pole=pl}
      else{q=f[k];pole=f[e];// debout, le genou plie vers l'avant même quand le bassin bascule ; à l'horizontale, il suit le bassin
        if(!pole){const v=doux(clamp((unit(sub(hip,q))[1]-.55)/.3,0,1)),l=ap(R0,[0,0,1]),av=unit(cross([0,1,0],l));pole=mix(ap(R0,[1,0,.12*z]),add(av,mul(l,.06*z)),v)}}
      o['j'+s]={q,pole:unit(pole),rel:!!f[K]||f.o==='side'}}
    return o}
  const SHZ=H0[ix.upperarm_r][2];
  const lerp=mix,NUM=['t','c','h','tw','hy','ro','ya','cu','cur','cul','fp','gp','sp'],VEC=['p','ad','bd','an','bn','k'],doux=u=>u*u*(3-2*u);
  // courbe sans dépassement entre deux images clés, qui passe sans à-coup par les images voisines (Z avant, N après)
  const pente=(p,q)=>p*q<=0?0:2*p*q/(p+q);
  function cub(z,a,b,n,u){if(Array.isArray(a))return a.map((v,i)=>cub(z&&z[i],v,b[i],n&&n[i],u));const d=b-a,m0=z==null?d:pente(a-z,d),m1=n==null?d:pente(d,n-b),v=u*u,w=v*u;return a+d*(3*v-2*w)+m0*(w-2*v+u)+m1*(w-v)}
  // une image voisine décrite autrement donne une pente nulle : le membre suit alors simplement le tronc
  const pareil=(X,k,a)=>!X?null:Array.isArray(X[k])===Array.isArray(a)&&X[k]!=null&&(!Array.isArray(a)||X[k].length===a.length)?X[k]:a;
  function between(A,B,u,Z,N){if(u<=0)return A;if(u>=1)return B;const mix=(a,b,u,k)=>cub(k&&pareil(Z,k,a),a,b,k&&pareil(N,k,a),u);const o={...(u<.5?A:B)};for(const k of NUM)if(k in A||k in B){const a=A[k]??B[k],b=B[k]??A[k];o[k]=mix(a,b,u,k)}
    for(const k of VEC)if(Array.isArray(A[k])&&Array.isArray(B[k]))o[k]=mix(A[k],B[k],u,k);
    // main posée d'un côté, libre de l'autre : l'orientation vient progressivement
    for(const[d,n,w]of[['ad','an','wr'],['bd','bn','wl']]){const a=!!A[n],b=!!B[n];if(a!==b){const X=a?A:B;o[n]=X[n];o[d]=X[d];o[w]=a?1-doux(u):doux(u)}}
    let ta,tb;const pair=(k,K,C,e)=>{for(const q of[k,K,C,e])if(q)delete o[q];
      if(K&&A[K]&&B[K])o[K]=mix(A[K],B[K],u,K);else if(C&&A[C]&&B[C]){o[C]=mix(A[C],B[C],u,C);if(A[e]&&B[e])o[e]=mix(A[e],B[e],u,e);else if(A[e]||B[e])o[e]=A[e]||B[e]}
      else{const n={a:'ar',b:'al',f:'jr',g:'jl'}[k],v=doux(u);if(!ta){const T=trunk(o);ta=aim(A,T);tb=aim(B,T)}
        o[k]=A[k]&&B[k]?mix(A[k],B[k],u,k):lerp(ta[n].q,tb[n].q,v);o[e]=lerp(ta[n].pole,tb[n].pole,v);if(K&&n[0]==='j')o['w'+k]=(ta[n].rel?1-v:0)+(tb[n].rel?v:0);
        if(n[0]==='j'){const d=len(sub(tb[n].q,ta[n].q));if(d>.12&&A.f&&B.f&&!A.nl)o[k][1]+=Math.sin(u*Math.PI)**2*Math.min(.14,d*.26)}}};
    pair('a','A','C','ae');pair('b','B','Cb','be');pair('f','F','','fe');pair('g','G','','ge');return o}

  // rotation de la matrice A vers B, à la fraction w
  function vers(A,B,w){if(w>=1)return B;if(w<=0)return A;const R=mm(B,tr(A)),ax=[R[1][2]-R[2][1],R[2][0]-R[0][2],R[0][1]-R[1][0]],s=len(ax),a=Math.atan2(s/2,(R[0][0]+R[1][1]+R[2][2]-1)/2)/D;return s<1e-6?B:mm(rot(mul(ax,1/s),a*w),A)}
  function solve(f){const T=trunk(f),{W,P,put,chest}=T,G=aim(f,T);
    for(const s of['r','l']){const z=s==='r'?1:-1,L=LIMB['a'+s],g=G['a'+s],M=LIMB['m'+s];
      // la clavicule accompagne le bras
      const cl='clavicle_'+s;put(cl,chest);const s0=add(P[ix[cl]],ap(chest,sub(H0[ix['upperarm_'+s]],H0[ix[cl]]))),want=unit(sub(g.q,s0)),r0=ap(chest,unit([0,-1,.25*z])),ax=cross(r0,want),an=Math.atan2(len(ax),dot(r0,want))/D;
      if(len(ax)>.02)put(cl,mm(rot(ax,clamp((an-35)*.3,0,42)),chest));if(f.re)put(cl,mm(rot(ap(chest,[z,0,0]),f.re),W[ix[cl]]));
      const up='upperarm_'+s,lo='lowerarm_'+s,ha='hand_'+s,R=two(add(P[ix[cl]],ap(W[ix[cl]],sub(H0[ix[up]],H0[ix[cl]]))),g.q,g.pole,L);
      put(up,turn(L.d1,L.h1,R.d1,R.n));let fw=turn(L.d2,L.h2,R.d2,R.n);
      const ad=f[s==='r'?'ad':'bd'],anr=f[s==='r'?'an':'bn'];let hw=fw;
      if(anr){const d=ad?unit(ad):R.d2,n=orth(anr,d);hw=vers(fw,turn(M.d,M.n,d,n),f[s==='r'?'wr':'wl']??1);
        // la moitié de la rotation du poignet part dans l'avant-bras
        const a=ap(fw,M.n),pa=orth(a,R.d2),pb=orth(ap(hw,M.n),R.d2),tw=Math.atan2(dot(cross(pa,pb),R.d2),dot(pa,pb))/D;fw=mm(rot(R.d2,clamp(tw,-150,150)*.55),fw)}
      put(lo,fw);put(ha,hw);
      const cu=f['cu'+s]??f.cu,a0=unit(cross(M.d,M.n)),ab=ap(rot(M.n,6*z),a0);for(const n of['index','middle','ring','pinky']){const B=f.barre&&BARRE[n],S=B?rot(M.n,B[0]*z):ID;let m=hw;for(let i=1;i<4;i++){m=mm(m,rot(B?ab:a0,B?B[i]:cu*(i===1?68:i===2?95:55)));put(`${n}_0${i}_${s}`,B?mm(m,S):m)}}
      if(f.barre){const B=BARRE.pouce,h=i=>H0[ix[`thumb_0${i}_${s}`]],o=OS[ix['thumb_03_'+s]],ch=unit(cross(sub(h(3),h(2)),sub([o[5],o[6],o[7]],h(3)))),v=add(add(mul(M.d,B[0]*z),mul(M.n,B[1]*z)),mul(a0,B[2]));
        let m=mm(hw,rot(v,len(v)));for(let i=1;i<4;i++){if(i>1)m=mm(m,rot(ch,B[i+1]));put(`thumb_0${i}_${s}`,m)}continue}
      // le pouce se referme vers le milieu des doigts
      const t0=unit(sub(H0[ix['thumb_03_'+s]],H0[ix['thumb_01_'+s]])),t1=unit(sub(add(H0[ix[ha]],add(mul(M.d,.10),mul(M.n,.045))),H0[ix['thumb_01_'+s]])),tx=unit(cross(t0,t1)),tg=Math.acos(clamp(dot(t0,t1),-1,1))/D;
      let m=hw;for(let i=1;i<4;i++){m=mm(m,rot(tx,cu*(i===1?tg*.9:i===2?30:40)));put(`thumb_0${i}_${s}`,m)}}
    for(const s of['r','l']){const L=LIMB['j'+s],g=G['j'+s],t='thigh_'+s;put(t,W[0]);const R=two(P[ix[t]],g.q,g.pole,L);put(t,turn(L.d1,L.h1,R.d1,R.n));const sh=turn(L.d2,L.h2,R.d2,R.n);put('calf_'+s,sh);
      const pt=f[s==='r'?'fp':'gp'];let ft,ball;
      if(g.rel){ft=mm(sh,rot([0,0,1],-pt));ball=ft}
      else if(f['w'+(s==='r'?'f':'g')]){ft=ball=vers(rot([0,0,1],-pt),mm(sh,rot([0,0,1],-pt)),f['w'+(s==='r'?'f':'g')])}
      else{const kn=orth([R.n[2]>0?1:-1,0,0],[0,1,0]),yaw=rot([0,1,0],-(f.ya||0));ft=mm(yaw,rot([0,0,1],-pt));ball=pt>5&&pt<100?mm(yaw,rot([0,0,1],-Math.max(0,pt-78))):ft}
      put('foot_'+s,ft);put('ball_'+s,ball)}
    return T}
  // deux segments : direction de chacun et axe de la charnière
  function two(a,q,pole,L){let v=sub(q,a),d=len(v);const m=(L.l1+L.l2)*.9995,s=.010;
    // butée souple : le membre s'étend sans claquer
    if(d>m-s){const e=m-s*Math.exp(-(d-m+s)/s);v=mul(v,e/d);d=e}const u=unit(v),p=orth(pole,u),x=(L.l1**2-L.l2**2+d*d)/(2*d),y=Math.sqrt(Math.max(0,L.l1**2-x*x)),k=add(mul(u,x),mul(p,y)),n=unit(cross(u,p));return{d1:unit(k),d2:unit(sub(v,k)),n}}

  /* ---------- Muscles sollicités : ellipsoïdes dans la pose de repos ---------- */
  const at=(n,m,k)=>mix(H0[ix[n]],H0[ix[m]],k),arm=k=>at('upperarm_r','lowerarm_r',k),th=k=>at('thigh_r','calf_r',k),ca=k=>at('calf_r','foot_r',k);
  const off=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
  // [centre, rayons, côté : 1 devant, -1 derrière, 0 partout]
  const MUSC={
    pec:[[[.1,1.31,.095],[.12,.085,.12],1]],del:[[off(arm(.1),0,.02,.012),[.085,.1,.075],0]],
    tri:[[off(arm(.55),-.05,.015,.02),[.05,.12,.12],-1]],bic:[[off(arm(.58),.05,-.01,-.01),[.05,.11,.11],1]],
    ava:[[at('lowerarm_r','hand_r',.35),[.1,.1,.1],0]],
    dos:[[[-.1,1.2,.13],[.13,.17,.11],-1]],tra:[[[-.08,1.4,.05],[.11,.13,.12],-1]],lom:[[[-.12,1.05,.03],[.1,.1,.07],-1]],
    abd:[[[.12,1.08,0],[.12,.17,.075],1]],obl:[[[.05,1.07,.14],[.12,.13,.075],0]],
    qua:[[off(th(.52),.07,0,.012),[.09,.21,.1],1]],isc:[[off(th(.6),-.07,0,0),[.08,.19,.1],-1]],fes:[[[-.11,.9,.09],[.11,.12,.13],-1]],mol:[[off(ca(.3),-.05,0,0),[.07,.14,.09],-1]],
    // articulations, pour montrer une erreur
    gen:[[at('calf_r','foot_r',0),[.09,.1,.09],0]],cou:[[at('lowerarm_r','hand_r',0),[.08,.09,.08],0]],poi:[[at('hand_r','middle_01_r',0),[.07,.07,.07],0]],nuq:[[off(at('neck_01','head',.5),-.02,0,0),[.1,.09,.09],0]]};
  const MUSN={pec:'pectoraux',del:'épaules',tri:'triceps',bic:'biceps',ava:'avant-bras',dos:'dos',tra:'haut du dos',lom:'lombaires',abd:'abdominaux',obl:'obliques',qua:'quadriceps',isc:'ischio-jambiers',fes:'fessiers',mol:'mollets'};

  /* ---------- Géométrie et WebGL ---------- */
  let gl=null,cv=null,dead=false,body,PR,cube,cyl,ball,sm;
  const VS=`#version 300 es
precision highp float;
#ifdef SKIN
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in uvec4 j;layout(location=3)in vec4 w;layout(location=4)in float m;layout(location=5)in float c;layout(location=6)in vec2 t;uniform vec4 B[106];uniform float R;
#else
layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 M;
#endif
uniform mat4 V;uniform mat4 L;out vec3 vn;out vec3 vp;out vec3 vr;out float vm;out float va;out vec4 vs;out vec2 vt;out vec3 mx;out vec3 my;
vec3 tq(vec4 a,vec3 v){return v+2.*cross(a.xyz,cross(a.xyz,v)+a.w*v);}
void main(){
#ifdef SKIN
vec3 q=p*${CORPS.k};
// le muscle gonfle en se contractant, la cage thoracique s'ouvre à l'inspiration
q+=n*(m*.0055+R*.0075*smoothstep(1.08,1.2,q.y)*(1.-smoothstep(1.3,1.4,q.y))*(1.-smoothstep(.13,.19,abs(q.z))));vec4 a=vec4(0),b=vec4(0),r0=B[int(j[0])*2];vec3 lp=vec3(0),ln=vec3(0);for(int i=0;i<4;i++){int k=int(j[i])*2;vec4 r=B[k],d=B[k+1];float g=dot(r,r0)<0.?-w[i]:w[i];a+=r*g;b+=d*g;
lp+=w[i]*(tq(r,q)+2.*(r.w*d.xyz-d.w*r.xyz+cross(r.xyz,d.xyz)));ln+=w[i]*tq(r,n);}
float l=length(a);a/=l;b/=l;vp=tq(a,q)+2.*(a.w*b.xyz-b.w*a.xyz+cross(a.xyz,b.xyz));vn=tq(a,n);vp=mix(vp,lp,.6);vn=mix(vn,ln,.6);vr=p*${CORPS.k};vm=m;va=c;vt=vec2(t.x,1.-t.y);mx=tq(a,vec3(1,0,0));my=tq(a,vec3(0,1,0));
#else
vp=(M*vec4(p,1)).xyz;vn=mat3(M)*n;vr=p;vm=0.;va=1.;vt=vec2(0);mx=vec3(1,0,0);my=vec3(0,1,0);
#endif
vs=L*vec4(vp+vn*.007,1);gl_Position=V*vec4(vp,1);}`;
  const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vn;in vec3 vp;in vec3 vr;in float vm;in float va;in vec4 vs;in vec2 vt;in vec3 mx;in vec3 my;out vec4 o;uniform vec3 C;uniform vec3 E;uniform int K;uniform sampler2DShadow S;uniform vec3 G;uniform vec3 Q;uniform vec3 H;uniform sampler2D TP;uniform sampler2D TN;uniform sampler2D TA;uniform float Z;
float sh(float bias){vec3 q=vs.xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float s=0.;for(int i=0;i<9;i++)s+=texture(S,vec3(q.xy+vec2(i%3-1,i/3-1)*.0011,q.z-bias));return s/9.;}
vec3 li(vec3 c){return c*c*(c*.3+.7);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){
if(K==9){float s=sh(.002),r=length((vp.xz-G.xy)/G.z);o=vec4(0,0,0,(1.-s)*.34*smoothstep(1.25,.55,r));return;}
if(K==8){o=vec4(1);return;}
vec3 n=normalize(vn),v=normalize(E-vp),l=Q,c;mat3 T=mat3(mx,my,cross(mx,my));
float br_=24.,sp=.10,az=abs(vr.z),peau=0.,oc=va,feu=0.;
if(K==1){// peau : couleur et relief viennent des textures
 c=li(texture(TP,vt).rgb);vec3 r=texture(TN,vt).xyz*2.-1.;float dn=vr.x*0.+smoothstep(.2,.6,length(r))*Z;n=normalize(mix(n,normalize(T*r),dn*.92));
 float gr=ns(vr.xy*900.+vr.zz*700.)-.5;n=normalize(n+T*vec3(gr,-gr,gr)*.05);peau=1.;br_=26.;sp=.30+.12*gr;feu=smoothstep(.12,.8,vm);}
else if(K==2){// short : maille, plis, ceinture, ourlet, liseré
 if(vr.y<${CORPS.short[0]}||vr.y>${CORPS.short[1]})discard;float y=(vr.y-${CORPS.short[0]})/${(CORPS.short[1]-CORPS.short[0]).toFixed(4)},cei=smoothstep(.885,.90,y),our=1.-smoothstep(.045,.055,y);
 float an=atan(vr.z-sign(vr.z)*.1,vr.x);float f=sin(an*7.+y*9.+3.*ns(vec2(an*2.,y*4.)))*(1.-smoothstep(.35,.8,y))+.9*sin((vr.y*95.+az*70.)+4.*ns(vr.xy*18.))*smoothstep(.45,.62,y)*(1.-smoothstep(.70,.86,y))*(1.-smoothstep(.05,.14,az));
 n=normalize(n+T*vec3(cos(an),-.4,sin(an))*f*.10*(1.-cei));vec2 mt=vec2(atan(vr.z,vr.x)*150.,vr.y*620.);float ma=.5+.5*sin(mt.x)*sin(mt.y);
 c=mix(vec3(.030,.033,.045),vec3(.055,.06,.08),ma*.6);float bande=smoothstep(.0135,.0115,abs(vr.x+.012+.03*(1.-y)))*step(.09,az);c=mix(c,vec3(.62,.64,.70),bande*(1.-cei)*.9);
 if(cei>.5)c=vec3(.045)+.03*sin(vr.y*2600.)*vec3(1);c*=1.-.45*our*smoothstep(.03,.045,y);c*=mix(1.,.72,smoothstep(.0,.8,-f)*(1.-cei));sp=.05;br_=10.;feu=smoothstep(.2,.95,vm)*.75;}
else if(K==3){c=li(texture(TA,vt).rgb);sp=1.2;br_=160.;oc=mix(.55,1.,va);}
else if(K==4){c=li(texture(TA,vt).rgb);sp=.18;br_=20.;}
else if(K==5){vec4 h=texture(TA,vt);if(h.a<.42)discard;c=li(h.rgb);if(dot(n,v)<0.)n=-n;sp=.22;br_=14.;oc=mix(.45,1.,va);}
else{c=li(C);sp=.25;br_=36.;}
vec3 ch=li(H);c=mix(c,ch*(.75+.5*dot(c,vec3(.6))),feu*.82);
float d=dot(n,l),s=mix(1.,sh(.0035),smoothstep(-.05,.25,d));
// lumière principale chaude, diffusion rouge sous la peau à la limite de l'ombre, ciel bleuté, contre-jour
vec3 w=peau*vec3(.17,.06,.04),k=clamp((vec3(d)+w)/(1.+w),0.,1.)*mix(vec3(s),vec3(1),w*.2);
vec3 a=mix(vec3(.13,.11,.10),vec3(.34,.34,.35),n.y*.5+.5);a*=mix(vec3(oc),vec3(1.),peau*vec3(.16,.03,.0));
float fr=pow(1.-clamp(dot(K==5?n:normalize(vn),v),0.,1.),4.),fi=max(0.,dot(n,normalize(v+vec3(0,.25,0)-l*.6)));
vec3 h=normalize(l+v);float g=pow(max(0.,dot(n,h)),br_)*sp*s*(.3+.7*oc)+peau*pow(max(0.,dot(n,normalize(v+vec3(0,.9,0)))),18.)*.05*oc;
c=c*(a*1.02+vec3(1.,.93,.82)*k*2.0*mix(.6,1.,oc)+vec3(.52,.51,.50)*fi*.34*oc)+vec3(.85,.86,.90)*fr*.30*(.35+.65*max(0.,n.y*.5+.5))*oc+vec3(1.,.95,.88)*g*.55+ch*feu*.06;
c=c*(1.+c*.15)/(1.+c*.42);o=vec4(pow(c,vec3(.4545)),1);}`;
  function prog(skin){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,skin?s.replace('\nprecision','\n#define SKIN\nprecision'):s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(const n of['B','M','V','L','C','E','K','S','G','Q','R','H','TP','TN','TA','Z'])u[n]=gl.getUniformLocation(p,n);gl.useProgram(p);['TP','TN','TA'].forEach((k,i)=>gl.uniform1i(u[k],i+1));return{p,u}}
  // textures : une teinte unie sert en attendant le décodage des images
  let tex=[],prets=0;
  function charge(k,uni,i){const t=tex[i]=gl.createTexture(),g=gl,met=im=>{g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(im.length)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(im));else{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const x=g.getExtension('EXT_texture_filter_anisotropic');if(x)g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4)}
      if(im.length)g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.activeTexture(g.TEXTURE0)};
    met(uni);const im=new Image();im.onload=()=>{if(gl!==g)return;met(im);if(++prets===3&&api.change)api.change()};im.src=CORPS[k]}
  function mesh(P,N,I){const a=gl.createVertexArray();gl.bindVertexArray(a);for(const[i,d]of[[0,P],[1,N]]){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);return{a,n:I.length}}
  // surface de révolution autour de y : profil [rayon, hauteur]
  function lathe(pr,seg=28){const P=[],N=[],I=[];pr.forEach((q,i)=>{const a=pr[Math.max(0,i-1)],b=pr[Math.min(pr.length-1,i+1)],nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny)||1;for(let s=0;s<=seg;s++){const t=s/seg*2*Math.PI;P.push(q[0]*Math.cos(t),q[1],q[0]*Math.sin(t));N.push(nx/l*Math.cos(t),ny/l,nx/l*Math.sin(t))}});
    for(let i=0;i<pr.length-1;i++)for(let s=0;s<seg;s++){const a=i*(seg+1)+s,b=a+seg+1;I.push(a,b,a+1,b,b+1,a+1)}return mesh(P,N,I)}
  let rest;
  function init(){
    if(gl||dead)return!!gl;try{
      cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)throw 0;
      cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;prets=0});
      PR=[prog(false),prog(true)];
      const bin=Uint8Array.from(atob(CORPS.b),c=>c.charCodeAt(0)),n=CORPS.n,tot=CORPS.tri.reduce((a,b)=>a+b,0);let o=0;const cut=l=>{const r=bin.slice(o,o+l);o+=l;return r},P=cut(n*6),N=cut(n*3),J=cut(n*4),O=cut(n),W=cut(n*4),X=cut(n*4),I=cut(tot*2);
      rest={P:new Int16Array(P.buffer),N:new Int8Array(N.buffer)};
      const a=gl.createVertexArray();gl.bindVertexArray(a);const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
      buf(P);gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0);buf(N);gl.vertexAttribPointer(1,3,gl.BYTE,true,0,0);buf(J);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,0,0);buf(W);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,0,0);
      const mb=buf(new Uint8Array(n));gl.vertexAttribPointer(4,1,gl.UNSIGNED_BYTE,true,0,0);buf(O);gl.vertexAttribPointer(5,1,gl.UNSIGNED_BYTE,true,0,0);buf(X);gl.vertexAttribPointer(6,2,gl.UNSIGNED_SHORT,true,0,0);for(let i=0;i<7;i++)gl.enableVertexAttribArray(i);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);body={a,mb,n};
      const cp=[],cn=[],ci=[];for(let f=0;f<6;f++){const k=f>>1,s=f&1?1:-1,u=(k+1)%3,v=(k+2)%3;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],q=[0,0,0];p[k]=s*.5;p[u]=x*.5;p[v]=y*.5;q[k]=s;cp.push(...p);cn.push(...q)}const b=f*4;ci.push(b,b+1,b+2,b,b+2,b+3)}cube=mesh(cp,cn,ci);
      cyl=lathe([[0,0],[1,0],[1,.001],[1,.999],[1,1],[0,1]],18);
      const pr=[];for(let i=0;i<=18;i++){const t=i/18*Math.PI;pr.push([Math.sin(t)*.098,Math.max(-Math.cos(t)*.098,-.083)])}ball=lathe(pr);
      const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tx,0);gl.drawBuffers([gl.NONE]);sm={fb,tx};
      [['peau',[200,150,118,255]],['relief',[128,128,128,255]],['planche',[40,32,28,255]]].forEach(([k,c],i)=>charge(k,c,i));
      return true}catch(e){if(e)console.warn('3D indisponible',e.message||e);gl=null;dead=true;return false}}
  // un masque par muscle, et par côté quand la clé finit par .r (droit) ou .l (gauche)
  const masks={};
  function mask(key){if(masks[key])return masks[key];const[g,cote]=key.split('.'),n=body.n,o=new Float32Array(n),k=CORPS.k;
    for(const[c,r,sd]of MUSC[g])for(let i=0;i<n;i++){const z0=rest.P[i*3+2]*k,z=Math.abs(z0);const d=Math.hypot((rest.P[i*3]*k-c[0])/r[0],(rest.P[i*3+1]*k-c[1])/r[1],(z-c[2])/r[2]);if(d>1.15)continue;let q=clamp((1.15-d)/.4,0,1);if(sd)q*=clamp(rest.N[i*3]/127*sd*2.2+.55,0,1);if(cote)q*=clamp((cote==='r'?z0:-z0)/.02+.5,0,1);o[i]=Math.max(o[i],q)}
    return masks[key]=o}
  const autre=k=>k.endsWith('.r')?k.slice(0,-1)+'l':k.endsWith('.l')?k.slice(0,-1)+'r':k;
  // muscles d'une phase et force de l'effort : pleine quand ça pousse ou tient, réduite au retour
  const FAIBLE=/^(Descends|Reviens|Retombe|Repose|Ramène$|Accompagne|Ferme)/;
  const work=(n,ph)=>{const p=P3[n],q=p.par&&p.par[ph]||p;return{m:q.m||[],s:q.s||[],fx:p.rouge?1:q.fx??(ph&&FAIBLE.test(ph)&&!p.par?.[ph]?.6:1)}};
  function glow(el,w,mir,now){const n=body.n,want=new Float32Array(n);if(w.v)for(const k in w.v){const m=mask(k);for(let i=0;i<n;i++){const q=m[i]*w.v[k];if(q>want[i])want[i]=q}}else for(const[l,v]of[[w.m,1],[w.s,.42]])for(const k of l){const m=mask(mir?autre(k):k),z=v*w.fx;for(let i=0;i<n;i++){const q=m[i]*z;if(q>want[i])want[i]=q}}
    let c=el._glow;if(!c||now)c=el._glow=want;else for(let i=0;i<n;i++)c[i]+=(want[i]-c[i])*.22;
    const o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=c[i]*255;gl.bindBuffer(gl.ARRAY_BUFFER,body.mb);gl.bufferData(gl.ARRAY_BUFFER,o,gl.DYNAMIC_DRAW)}

  const m4=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
  const look=(e,c)=>{const f=unit(sub(c,e)),r=unit(cross(f,[0,1,0])),u=cross(r,f);return[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,e),-dot(u,e),dot(f,e),1]};
  const FOV=24*D;
  const model=(m,p,s=[1,1,1])=>[...mul(m[0],s[0]),0,...mul(m[1],s[1]),0,...mul(m[2],s[2]),0,...p,1];
  const rod=(a,b,r)=>{const v=sub(b,a),l=len(v),y=unit(v),x=orth(Math.abs(y[0])<.9?[1,0,0]:[0,0,1],y);return model([x,y,cross(x,y)],a,[r,l,r])};
  const COL={fonte:[.36,.37,.39],fer:[.78,.78,.79],noir:[.13,.13,.14],or:[.93,.27,.10],tapis:[.35,.36,.38],mur:[.70,.69,.67]};
  // agrès : listes de tiges et de boîtes
  const bx=(c,s,col,r=ID)=>[cube,model(r,c,s),COL[col]],rd=(a,b,r,col)=>[cyl,rod(a,b,r),COL[col]];
  const pairs=f=>[1,-1].flatMap(f);
  const GEAR={
    mat:()=>[bx([0,-.012,0],[1.95,.022,.78],'tapis')],
    bar:()=>[rd([0,2.285,-.8],[0,2.285,.8],.016,'fer'),...pairs(z=>[rd([0,0,.8*z],[0,2.285,.8*z],.024,'fer')])],
    dip:()=>pairs(z=>[rd([-.32,1.2,.3*z],[.2,1.2,.3*z],.02,'fer'),rd([-.32,0,.3*z],[-.32,1.95,.3*z],.024,'fer'),rd([-.62,.02,.3*z],[.3,.02,.3*z],.024,'fer'),rd([.02,1.2,.3*z],[.2,1.2,.3*z],.026,'noir')]).concat([rd([-.32,1.95,-.3],[-.32,1.95,.3],.022,'fer'),rd([-.62,.02,-.3],[-.62,.02,.3],.024,'fer')]),
    chair:()=>pairs(z=>[rd([-.26,0,.3*z],[-.26,2,.3*z],.024,'fer'),rd([-.26,1.18,.3*z],[.3,1.18,.3*z],.02,'fer'),bx([.08,1.205,.3*z],[.36,.05,.11],'noir'),rd([.3,1.18,.3*z],[.3,1.36,.3*z],.018,'noir'),rd([-.55,.02,.3*z],[.35,.02,.3*z],.024,'fer')]).concat([bx([-.19,1.42,0],[.07,.62,.3],'noir'),rd([-.26,1.35,-.3],[-.26,1.35,.3],.022,'fer'),rd([-.55,.02,-.3],[-.55,.02,.3],.024,'fer')]),
    wall:()=>[bx([-.03,.95,0],[.05,1.9,1.5],'mur')],
    mur:()=>[bx([-.03,1.2,0],[.05,2.4,1.5],'mur')], // assez haut pour des pieds en l’air
    bench:()=>[bx([-.63,.35,0],[.34,.07,.62],'noir'),...pairs(z=>[rd([-.52,0,.24*z],[-.52,.32,.24*z],.018,'fer'),rd([-.74,0,.24*z],[-.74,.32,.24*z],.018,'fer')])],
  };
  // point de prise dans la paume
  const palm=(T,s)=>{const i=ix['hand_'+s],M=LIMB['m'+s];return add(T.P[i],ap(T.W[i],add(mul(M.d,.082),mul(M.n,.028))))};
  function props(p,f,T,spin){const o=(p.gear?[].concat(p.gear):[]).flatMap(g=>GEAR[g]?GEAR[g]():[]);
    if(p.kb){const h=f.kh||'ab',prise=h==='b'?palm(T,'l'):h==='a'?palm(T,'r'):mix(palm(T,'r'),palm(T,'l'),.5),dn=f.k==='arm'||!f.k?unit(mix(ap(T.W[ix.lowerarm_r],LIMB.ar.d2),ap(T.W[ix.lowerarm_l],LIMB.al.d2),.5)):unit(f.k),a=f.kc?add(prise,mul(dn,-.142)):prise,z=orth(f.kz||[0,0,1],dn),x=cross(z,dn),c=add(a,mul(dn,.142)),q=(u,v)=>add(add(a,mul(dn,u)),mul(z,v));
      o.push([ball,model([x,mul(dn,-1),cross(x,mul(dn,-1))],c),COL.fonte]);const pt=[[.09,.066],[.035,.074],[.006,.058],[-.004,.03],[-.004,-.03],[.006,-.058],[.035,-.074],[.09,-.066]].map(v=>q(...v));for(let i=0;i<7;i++)o.push([cyl,rod(pt[i],pt[i+1],.0145),COL.noir])}
    if(p.rope){const a=palm(T,'r'),b=palm(T,'l'),r=-spin*2*Math.PI-Math.PI/2,m=mix(a,b,.5),R=f.p[1]>0?1.02:1,pt=[];for(let i=0;i<=26;i++){const s=i/26,e=Math.pow(Math.sin(Math.PI*s),.62),w=mix(a,b,s);pt.push([w[0]+Math.cos(r)*R*e*.95,w[1]+Math.sin(r)*(Math.sin(r)<0?m[1]-.012:1.02)*e,w[2]*(1+.25*e*(1-e))])}
      for(let i=0;i<26;i++)o.push([cyl,rod(pt[i],pt[i+1],.0075),COL.or]);for(const[q,s]of[[a,'r'],[b,'l']]){const d=ap(T.W[ix['hand_'+s]],unit(cross(LIMB['m'+s].d,LIMB['m'+s].n)));o.push([cyl,rod(add(q,mul(d,-.07)),add(q,mul(d,.07)),.014),COL.noir])}}
    return o}

  const cache={},framesOf=n=>cache[n]||(cache[n]=(P3[n].K||[P3[n].A,P3[n].B||P3[n].A]).map(full));
  function frame(n,t,mir){const F=framesOf(n),j=clamp(Math.floor(t),0,Math.max(0,F.length-2)),f=F.length<2?F[0]:between(F[j],F[j+1],clamp(t-j,0,1),F[j-1],F[j+2]),M=P3[n].marche;
    if(M&&t>M[0]&&t<M[1]){const x=(t-M[0])/(M[1]-M[0])*M[2],i=Math.floor(x),x0=F[M[0]].a[0],x1=F[M[1]].a[0];for(const[k,u]of[['a',clamp((x-i)*2,0,1)],['b',clamp((x-i)*2-1,0,1)]]){f[k]=[...f[k]];f[k][0]=x0+(x1-x0)*(i+doux(u))/M[2];f[k][1]+=.07*Math.sin(u*Math.PI)**2}}
    return mir?flip(f):f}
  // Ce qui fait vivant : la tête et les bras libres suivent le tronc avec un léger retard, le corps respire, cherche son équilibre et tremble quand la série devient dure.
  function anime(n,t,o){const p=P3[n],k=p.pas||1;let f=frame(n,t*k,o.mir);
    if(o.tl!=null&&o.tl!==t){const g=frame(n,o.tl*k,o.mir);f={...f,h:g.h,hy:g.hy,c:(f.c+g.c)/2};// le retard s'efface près d'une image où la main est posée
      const F=framesOf(n),pres=(x,q)=>{const j=Math.min(Math.floor(x),Math.max(0,F.length-2)),u=x-j;let d=1;if(F[j-1]&&!F[j-1][q])d=Math.min(d,u/.35);if(F[j+2]&&!F[j+2][q])d=Math.min(d,(1-u)/.35);return doux(clamp(d,0,1))};
      for(const q of['A','B','C','Cb'])if(f[q]&&g[q]&&(p.kb!==1||p.elan)){const r=o.mir?{A:'B',B:'A',C:'Cb',Cb:'C'}[q]:q;f[q]=mix(f[q],g[q],(p.elan||.6)*pres(t*k,r)*pres(o.tl*k,r))}}
    const v=o.vie;if(!v)return f;const s=v.s,e=(v.e||0)**2,y=clamp(f.p[1]/.9,.18,1.2),S=(w,d)=>Math.sin(w*s+d),tr=Math.sin(s*53)*.6+Math.sin(s*71+1)*.4;
    return{...f,p:[f.p[0]+(.0032*S(1.3,0)+.0018*S(2.9,1))*y,f.p[1]+(.0012*S(1.7,2)+.0022*e*tr)*y,f.p[2]+.0042*S(.9,.5)*y],t:f.t+.35*S(1.1,2)+.22*e*tr,tw:f.tw+.6*S(.8,4),h:f.h+.9*S(.7,1)+.3*e*tr,hy:f.hy+1.6*S(.43,3),c:f.c-1.6*v.br,re:2.6*v.br}}
  // cadrage : contient tous les points du corps, à toutes les images clés, quel que soit l'angle
  const boxes={};
  function box(n,one){if(!one&&boxes[n])return boxes[n];const pts=[];for(const f of one||framesOf(n))for(const g of one?[f]:[f,flip(f)]){const T=solve(g);T.P.forEach((q,i)=>{const k=OS[i][0];pts.push(q);if(k==='head')pts.push(add(q,ap(T.W[i],[.01,.17,0])),add(q,ap(T.W[i],[.11,.05,0])),add(q,ap(T.W[i],[-.08,.11,0])));if(k==='spine_03')pts.push(add(q,ap(T.W[i],[-.1,.12,0])));if(k==='pelvis')pts.push(add(q,ap(T.W[i],[-.13,-.02,0])));if(k.startsWith('ball'))pts.push(add(q,ap(T.W[i],[.08,0,0])))});if(P3[n].kb){const m=props(P3[n],g,T,0).find(x=>x[0]===ball)[1],c=[m[12],m[13],m[14]];for(const d of[[.1,0,0],[0,.1,0],[0,0,.1]])pts.push(add(c,d),sub(c,d))}}
    const e=!one&&P3[n].see;if(e)pts.push(...e);const lo=[0,1,2].map(i=>Math.min(...pts.map(q=>q[i]))),hi=[0,1,2].map(i=>Math.max(...pts.map(q=>q[i])));lo[1]=Math.min(lo[1],0);const b={pts,c:mix(lo,hi,.5),lo,hi};return one?b:boxes[n]=b}
  function paint(el,n,t=0,o={}){
    const p=P3[n];if(!p||!init())return false;const w=el.width,h=el.height;if(!w||!h)return false;
    if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}
    const f=anime(n,t,o),T=solve(f),b=box(n,o.one&&[f]),az=(o.mir&&o.cote?180-(o.az??p.az??38):o.az??p.az??38)*D,el2=(o.el??p.el??9)*D,dir=[Math.sin(az)*Math.cos(el2),Math.sin(el2),Math.cos(az)*Math.cos(el2)];
    // distance : la plus petite qui garde tous les points dans l'image
    const r=unit(cross(mul(dir,-1),[0,1,0])),u=cross(r,mul(dir,-1)),ta=Math.tan(FOV/2)*(o.pad??.9),as=w/h;let cx=0,cy=0,dist=0;
    for(let it=0;it<3;it++){let x0=9,x1=-9,y0=9,y1=-9;dist=0;for(const q0 of b.pts){const q=sub(q0,b.c),X=dot(q,r)-cx,Y=dot(q,u)-cy,Z=dot(q,dir);x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);dist=Math.max(dist,Math.abs(X)/ta/as+Z,Math.abs(Y)/ta+Z)}cx+=(x0+x1)/2;cy+=(y0+y1)/2}
    cy-=(o.up||0)*2*dist*Math.tan(FOV/2);const c=add(b.c,add(mul(r,cx),mul(u,cy))),e=add(c,mul(dir,dist)),k=1/Math.tan(FOV/2),nr=.2,fr=dist+6,V=m4([k/as,0,0,0,0,k,0,0,0,0,(fr+nr)/(nr-fr),-1,0,0,2*fr*nr/(nr-fr),0],look(e,c));
    const ld=unit([Math.sin(az+.8)*.8,.95,Math.cos(az+.8)*.8]),R=Math.max(1.05,len(sub(b.hi,b.lo))*.56+.12),L=m4([1/R,0,0,0,0,1/R,0,0,0,0,-1/(2*R),0,0,0,-1,1],look(add(b.c,mul(ld,2*R)),b.c));
    const U=new Float32Array(OS.length*8);OS.forEach((_,i)=>{const m=T.W[i],q=sub(T.P[i],ap(m,H0[i])),r=quat(m);U.set(r,i*8);U.set([.5*(q[0]*r[3]+q[1]*r[2]-q[2]*r[1]),.5*(-q[0]*r[2]+q[1]*r[3]+q[2]*r[0]),.5*(q[0]*r[1]-q[1]*r[0]+q[2]*r[3]),-.5*(q[0]*r[0]+q[1]*r[1]+q[2]*r[2])],i*8+4)});
    const things=props(p,f,T,o.spin??(p.rope?Saut.x(p,t)+.5:0));glow(el,o.w||work(n),o.mir,o.one);
    const pass=(vm,shadow)=>{const[S,B]=PR;gl.useProgram(B.p);gl.uniformMatrix4fv(B.u.V,false,vm);gl.uniformMatrix4fv(B.u.L,false,L);gl.uniform3fv(B.u.E,e);gl.uniform4fv(B.u.B,U);gl.uniform1f(B.u.R,o.vie?o.vie.br:.3);gl.uniform1f(B.u.Z,prets>2?1:0);gl.uniform1i(B.u.S,0);gl.uniform3fv(B.u.Q,ld);gl.uniform3fv(B.u.H,p.rouge?[.72,.0,.12]:[1,.27,.08]);gl.bindVertexArray(body.a);let s=0;CORPS.tri.forEach((q,i)=>{gl.uniform1i(B.u.K,shadow?8:i+1);gl.drawElements(gl.TRIANGLES,q,gl.UNSIGNED_SHORT,s*2);s+=q});
      gl.useProgram(S.p);gl.uniformMatrix4fv(S.u.V,false,vm);gl.uniformMatrix4fv(S.u.L,false,L);gl.uniform3fv(S.u.E,e);gl.uniform1i(S.u.S,0);gl.uniform3fv(S.u.Q,ld);gl.uniform1i(S.u.K,shadow?8:0);for(const[m,M,C]of things){if(shadow&&C===COL.mur)continue;gl.uniformMatrix4fv(S.u.M,false,M);gl.uniform3fv(S.u.C,C);gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
      if(!shadow){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1i(S.u.K,9);gl.uniform3f(S.u.G,b.c[0],b.c[2],R);gl.uniformMatrix4fv(S.u.M,false,model(ID,[b.c[0],-.0005,b.c[2]],[R*2.6,.0001,R*2.6]));gl.bindVertexArray(cube.a);gl.drawElements(gl.TRIANGLES,cube.n,gl.UNSIGNED_SHORT,0);gl.depthMask(true);gl.disable(gl.BLEND)}};
    gl.enable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,sm.fb);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);pass(L,true);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,sm.tx);gl.viewport(0,cv.height-h,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);pass(V,false);
    const x=el.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(cv,0,0,w,h,0,0,w,h);return true}
  const api={paint,init,anime,OS,has:n=>!!P3[n],get ok(){return!dead},work,names:l=>[...new Set(l.map(k=>MUSN[k.split('.')[0]]))],solve,frame,get pret(){return prets>2}};return api})();
