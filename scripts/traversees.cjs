// node scripts/traversees.cjs [pose,pose] [seuil en m] ; ERR=1 pour les poses fautives.
// Mesure les traversées : sommets d'un membre à l'intérieur d'une autre partie du corps, ramenés à la pose de repos.
const fs=require('fs'),vm=require('vm'),R=require('path').join(__dirname,'../www/');
let src=['corps-data.js','poses.js','corps.js'].map(f=>fs.readFileSync(R+f,'utf8')).join('\n').replace('const api={paint,','const api={props,LIMB,palm,ap,tr,ix,H0,paint,');
const ctx={window:{},document:{},console,atob:s=>Buffer.from(s,'base64').toString('binary')};vm.createContext(ctx);vm.runInContext(src+';'+fs.readFileSync(R+'erreurs.js','utf8')+';this.C=Corps;this.D=CORPS;this.P3=P3',ctx);
const{C,D,P3}=ctx,{ap,tr,ix,H0,OS}=C,n=D.n,bin=Uint8Array.from(Buffer.from(D.b,'base64'));let o=0;const cut=l=>{const r=bin.slice(o,o+l);o+=l;return r};
const P=new Int16Array(cut(n*6).buffer);cut(n*3);const J=cut(n*4);cut(n);const W=cut(n*4);cut(n*4);const k=D.k;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),mul=(a,q)=>a.map(v=>v*q);
const V=[],dom=[];for(let i=0;i<n;i++){V.push([P[i*3]*k,P[i*3+1]*k,P[i*3+2]*k]);let b=0;for(let j=1;j<4;j++)if(W[i*4+j]>W[i*4+b])b=j;dom.push(OS[J[i*4+b]][0])}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/len(a));
// volumes : axe entre deux os, rayon par tranche et par angle dans la pose de repos
const NA=16,NB=12;
function vol(nom,os,A,B,sel){const ax=unit(sub(B,A)),L=len(sub(B,A)),u=unit(cross(ax,Math.abs(ax[2])<.9?[0,0,1]:[1,0,0])),v=cross(ax,u),r=Array.from({length:NB},()=>Array.from({length:NA},()=>[]));
  V.forEach((q,i)=>{if(!sel(dom[i]))return;const d=sub(q,A),s=dot(d,ax)/L;if(s<-.02||s>1.02)return;const x=dot(d,u),y=dot(d,v);r[Math.max(0,Math.min(NB-1,Math.floor(s*NB)))][Math.floor((Math.atan2(y,x)/2/Math.PI+1)*NA)%NA].push(Math.hypot(x,y))});
  const R=r.map(l=>{const m=l.map(c=>c.length?c.reduce((a,b)=>a+b)/c.length:null);return m.map((x,i)=>{for(let d=0;x==null&&d<NA;d++)x=m[(i+d)%NA]??m[(i-d+NA)%NA];return x||0})});
  return{nom,os,prof(q){const d=sub(q,A),s=dot(d,ax)/L;if(s<=0||s>=1)return 0;const x=dot(d,u),y=dot(d,v),R0=R[Math.floor(s*NB)][Math.floor((Math.atan2(y,x)/2/Math.PI+1)*NA)%NA];return Math.max(0,R0-Math.hypot(x,y))}}}
const h=n=>H0[ix[n]],tor=x=>/^(pelvis|spine)/.test(x),VOL=[];
for(const s of['l','r']){VOL.push(vol('cuisse_'+s,'thigh_'+s,h('thigh_'+s),h('calf_'+s),x=>x==='thigh_'+s),vol('mollet_'+s,'calf_'+s,h('calf_'+s),h('foot_'+s),x=>x==='calf_'+s),vol('avbras_'+s,'lowerarm_'+s,h('lowerarm_'+s),h('hand_'+s),x=>x==='lowerarm_'+s))}
for(const[b,a,c]of[['pelvis',.93,1.03],['spine_01',1.0,1.12],['spine_02',1.08,1.22],['spine_03',1.18,1.40]])VOL.push(vol('tronc',b,[0,a,0],[0,c,0],tor));
VOL.push(vol('tete','head',[0.03,h('head')[1]+.01,0],[0.03,1.74,0],x=>x==='head'));
const G={};for(const s of['l','r']){G['main_'+s]=i=>new RegExp(`^(hand|index|middle|ring|pinky|thumb).*_${s}$`).test(dom[i]);G['avbras_'+s]=i=>dom[i]==='lowerarm_'+s;G['mollet_'+s]=i=>dom[i]==='calf_'+s;G['pied_'+s]=i=>/^(foot|ball)/.test(dom[i])&&dom[i].endsWith('_'+s);G['cuisse_'+s]=i=>dom[i]==='thigh_'+s}
const L={};for(const g in G)L[g]=V.map((_,i)=>i).filter(G[g]).filter((_,i)=>i%2===0);
const skin=(T,i)=>{let p=[0,0,0];for(let j=0;j<4;j++){const w=W[i*4+j]/255;if(!w)continue;const b=J[i*4+j];p=add(p,mul(add(T.P[b],ap(T.W[b],sub(V[i],H0[b]))),w))}return p};
const back=(T,b,q)=>add(H0[ix[b]],ap(tr(T.W[ix[b]]),sub(q,T.P[ix[b]])));
const skip=(g,v)=>{const[a,s]=g.split('_'),[b,t]=v.split('_');if(a==='main'&&b==='avbras')return s===t;if(a==='avbras'&&b==='avbras')return s===t;if(a==='cuisse')return b!=='cuisse'&&true||s===t;if(a==='mollet')return s===t||b==='tronc'||b==='tete'||b==='avbras';if(a==='pied')return s===t||b==='tete'||b==='avbras';return false};
const only=process.argv[2]?process.argv[2].split(','):Object.keys(P3).filter(k=>process.env.ERR?k.endsWith('!'):!k.endsWith('!')),SEUIL=+(process.argv[3]||.015),out=[];
for(const nm of only){const p=P3[nm],m=((p.K||[0,0]).length-1)/(p.pas||1),best={};
  for(let a=0;a<=10;a++){const t=a/10*m,f=C.frame(nm,t*(p.pas||1)),T=C.solve(f);const note=(key,d)=>{if(d>(best[key]?.d||SEUIL))best[key]={d,t}};
    for(const g in L){const pts=L[g].map(i=>skin(T,i));for(const v of VOL){if(skip(g,v.nom))continue;let mx=0;for(const q of pts){const d=v.prof(back(T,v.os,q));if(d>mx)mx=d}note(g+' dans '+v.nom,mx)}
      const bas=Math.min(...pts.map(q=>q[1]));note(g+' sous le sol',-bas-.004)}
    if(p.kb){const B=C.props(p,f,T,0).filter(x=>x[2][0]===.40&&x[2][1]===.42)[0];const c=[B[1][12],B[1][13],B[1][14]];
      for(const v of VOL){let mx=0;for(let i=0;i<120;i++){const y=1-2*(i+.5)/120,r=Math.sqrt(1-y*y),w=i*2.39996,q=add(c,[r*Math.cos(w)*.096,y*.096,r*Math.sin(w)*.096]);const d=v.prof(back(T,v.os,q));if(d>mx)mx=d}note('kettlebell dans '+v.nom,mx)}note('kettlebell sous le sol',.083-c[1])}}
  const l=Object.entries(best).sort((a,b)=>b[1].d-a[1].d);out.push([nm,l]);console.log(nm.padEnd(9),l.map(([k,v])=>`${k} ${(v.d*100).toFixed(1)}cm@${v.t.toFixed(1)}`).join(' | ')||'—')}
