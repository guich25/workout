// Onglet Manger : bibliothèque de produits, note selon l'objectif, repas du jour et déficit tenu.
// Un produit : {id, n nom, r rayon, u 'g' | 'cl' | 'piece', k kcal, p protéines, s sucres, f fibres pour 100 g ou 100 ml, m [[nom, quantité en g ou en cl]]}. null : inconnu, jamais zéro.
const Manger=(()=>{
const $=id=>document.getElementById(id),esc=t=>App.esc(t),ico=k=>App.ico(k),nb=(v,d=0)=>Number(v).toLocaleString('fr-FR',{maximumFractionDigits:d}),plat=t=>t.toLowerCase().replace(/œ/g,'oe').replace(/’/g,"'").normalize('NFD').replace(/[\u0300-\u036f]/g,''),cap=t=>t[0].toUpperCase()+t.slice(1);
const RAYON={f:'Frais',l:'Fruits et légumes',v:'Viande et poisson',e:'Épicerie',b:'Boissons',p:'Plats',a:'Alcool'},UNITES={g:['Grammes','Pour ce qui se pèse. L’étiquette se lit pour 100 g.'],cl:['Centilitres','Pour une boisson. L’étiquette se lit pour 100 ml.'],piece:['Pièces','Pour ce qui se compte : chaque mesure indique le poids d’une pièce.']};
// Produits montrés en premier : code Ciqual, nom court, mesures. Les poids des portions sont des repères choisis par l'application, à corriger par chacun.
const COURANTS={c19644:['Fromage blanc 0 %','g','Bol',200],c19594:['Yaourt nature 0 %','g','Pot',125],c19593:['Yaourt nature','g','Pot',125],c19041:['Lait demi-écrémé','cl','Verre',20,'Bol',30],c12115:['Emmental','g','Part',30],c12007:['Camembert','g','Part',30],c19590:['Mozzarella','g','Boule',125],c22010:['Œuf dur','piece','Œuf',55],c16400:['Beurre doux','g','Noisette',10],
  c13034:['Orange','piece','Orange',130],c13039:['Pomme','piece','Pomme',150],c13005:['Banane','piece','Banane',120],c13021:['Kiwi','piece','Kiwi',80],c13014:['Fraises','g','Bol',150],c13037:['Poire','piece','Poire',150],c20276:['Tomate','piece','Tomate',120],c20009:['Carottes crues','g','Portion',100],c20304:['Brocoli vapeur','g','Assiette',200],c20320:['Haricots verts cuits','g','Assiette',200],c20021:['Courgettes cuites','g','Assiette',200],c25604:['Salade verte','g','Bol',60],c13004:['Avocat','piece','Moitié',80],c4003:['Pommes de terre à l’eau','g','Assiette',200],
  c36018:['Filet de poulet grillé','g','Filet',150],c36306:['Escalope de dinde','g','Escalope',130],c6251:['Steak haché 5 %','piece','Steak',100],c28900:['Jambon blanc','piece','Tranche',40],c26038:['Saumon vapeur','g','Pavé',130],c26039:['Thon au naturel','g','Boîte',100],c26025:['Cabillaud vapeur','g','Dos',150],c10007:['Crevettes cuites','g','Assiette',100],c26034:['Sardines à l’huile','g','Boîte',90],
  c9104:['Riz blanc cuit','g','Assiette',200],c9811:['Pâtes cuites','g','Assiette',200],c9683:['Semoule cuite','g','Assiette',200],c9341:['Quinoa cuit','g','Assiette',200],c20587:['Lentilles cuites','g','Assiette',200],c20507:['Pois chiches cuits','g','Assiette',150],c20904:['Tofu nature','g','Portion',100],c7001:['Pain blanc','g','Tranche',30],c7110:['Pain complet','g','Tranche',40],c32140:['Flocons d’avoine','g','Bol',50],c32004:['Muesli','g','Bol',50],c15000:['Amandes','g','Poignée',30],c15005:['Noix','g','Poignée',30],c15202:['Beurre de cacahuète','g','Cuillère',15],c17270:['Huile d’olive','g','Cuillère à soupe',10],c31074:['Chocolat noir 70 %','piece','Carré',10],c31008:['Miel','g','Cuillère',10],c7615:['Croissant','piece','Croissant',50],c24001:['Biscuits secs','piece','Biscuit',8],
  c18004:['Café noir','cl','Tasse',10],c18020:['Thé','cl','Tasse',20],c2070:['Jus d’orange','cl','Verre',20,'Petit verre',12,'Bouteille',25],c2074:['Jus de pomme','cl','Verre',20],c18018:['Cola sucré','cl','Canette',33,'Verre',20],c18060:['Cola sans sucre','cl','Canette',33,'Verre',20],c5214:['Vin rouge','cl','Verre',12],c25516:['Pizza','g','Part',150],c4030:['Frites au four','g','Assiette',150]};
// Absents de la table Ciqual : valeurs approchées, sucres et fibres inconnus.
const APPROX=[{id:'skyr',n:'Skyr',r:'f',u:'g',k:60,p:10,s:null,f:null,m:[['Pot',150]]},{id:'whey',n:'Whey en poudre',r:'e',u:'g',k:383,p:80,s:null,f:null,m:[['Dose',30]]}];
// Fruit entier à proposer à la place de son jus.
const MIEUX={c2070:'c13034',c2074:'c13039'};

/* ---------- Produits ---------- */
let BASE=null,NOMS=null;
const base=()=>{if(BASE)return BASE;BASE={};NOMS={};
  for(const l of CIQUAL.split('\n')){const[c,r,u,k,p,s,f,n]=l.split('|'),v=x=>x===''?null:+x,C=COURANTS['c'+c],m=[];if(C)for(let i=2;i<C.length;i+=2)m.push([C[i],C[i+1]]);const o={id:'c'+c,n:C?C[0]:n,r,u:C?C[1]:u,k:v(k),p:v(p),s:v(s),f:v(f),m:C?m:[u==='cl'?['Verre',20]:['',100]]};BASE[o.id]=o;NOMS[o.id]=plat(C?C[0]+' '+n:n)}
  for(const o of APPROX){BASE[o.id]=o;NOMS[o.id]=plat(o.n)}return BASE};
const val=(v,max)=>typeof v==='number'&&v>=0&&v<=max?v:null;
// Un produit enregistré peut venir d'une sauvegarde ou du compte : chaque champ est contrôlé avant d'être affiché ou calculé.
const sain=(id,o)=>({id,n:String(o.n||'Produit').slice(0,60),r:RAYON[o.r]?o.r:'e',u:UNITES[o.u]?o.u:'g',k:val(o.k,900),p:val(o.p,100),s:val(o.s,100),f:val(o.f,100),m:(Array.isArray(o.m)?o.m:[]).filter(m=>Array.isArray(m)&&val(m[1],3000)).map(m=>[String(m[0]||'').slice(0,24),m[1]])});
const miens=()=>S().prods||{};
function produit(id){const o=miens()[id];if(!o)return Object.hasOwn(base(),id)?BASE[id]:null;const p=sain(id,o);if(!p.m.length)p.m=[['',p.u==='cl'?20:100]];return p}
const un=p=>p.u==='cl'?'cl':'g',cent=(p,q)=>q*(p.u==='cl'?10:1)/100; // 1 ml compté pour 1 g, comme la table Ciqual donne les boissons pour 100 g
const mesure=(p,[n,q])=>`${n?`${n}, `:''}${nb(q,1)} ${un(p)}`,kc=(p,q)=>p.k==null?null:p.k*cent(p,q);
const kcal=v=>v==null?'calories inconnues':`${nb(v)} kcal`;

/* ---------- Note de A à E ---------- */
// Critères et seuils choisis par l'application, d'après les études de la fiche « Densité des aliments », « Boissons sucrées », « Fruit entier ou jus », « Protéines et graisse » et « Fibres ». Ce n'est pas le Nutri-Score.
function objectif(){const b=S().bilan||{};if((S().p.age||99)<18||(b.sante||[]).includes('enceinte'))return null;return deficit()>0?'gras':b.but==='muscle'?'muscle':'forme'}
const OBJ={gras:'perdre du gras',muscle:'prendre du muscle',forme:'rester en forme'};
// Un liquide à plus de 300 kcal pour 100 ml (une huile) n'est pas une boisson. Seuil choisi par l'application : jus, sodas et laits restent loin dessous.
const DENSE=300;
function note(p,but=objectif()){
  if(!but||p.k==null||p.p==null)return null;const liq=p.u==='cl'&&!(p.r==='e'&&p.k>DENSE),d=p.k>5?p.p/p.k*100:0,R=[],plus=(v,t,x)=>R.push([v,t,x]),g=v=>v==null?'inconnu':`${nb(v,1)} g`;
  if(p.r==='b'&&p.k>20&&p.s==null)return null;
  if(p.k<=5&&liq)plus(1,'Presque sans calories',kcal(p.k));
  else{
    plus(d>=15?3:d>=8?2:d>=5?1:0,d>=15?'Très riche en protéines':d>=8?'Riche en protéines':d>=5?'Assez de protéines':'Peu de protéines',g(p.p));
    const dens=p.k<100?2:p.k<200?1:p.k<350?0:-1,sucree=p.r==='b'&&p.s>=5,jus=/^jus\b/.test(plat(p.n));
    if(!liq&&(but==='gras'||but==='forme'&&dens>0))plus(dens,dens>0?'Du volume pour peu de calories':dens?'Très calorique pour son poids':'Calories moyennes',kcal(p.k));
    if(liq&&sucree)plus(jus?-1:-3,jus?'Calories faciles à boire, cale moins que le fruit':'Boisson sucrée',g(p.s));
    if(p.r==='a')plus(-2,'Alcool','');
    if(!liq&&p.s>=15)plus(-1,'Très sucré',g(p.s));
    if(p.f>=5)plus(1,'Riche en fibres',g(p.f))}
  const t=R.reduce((a,r)=>a+r[0],0),l=t>=3?'A':t>=1?'B':t===0?'C':t>=-2?'D':'E';
  return{l,R,t:{A:'Un allié pour ton objectif.',B:'Bon choix de tous les jours.',C:'Ni aide ni frein, tout dépend de la dose.',D:'À garder pour de petites doses.',E:'Pèse lourd sur ta journée.'}[l]}}
const tuile=(p,c='')=>{const z=p&&note(p);return`<i class="nt ${c} ${z?'n'+z.l:''}" ${z?`role="img" aria-label="Note ${z.l}"`:'aria-hidden="true"'}>${z?z.l:'–'}</i>`};

/* ---------- Journée ---------- */
const repasDu=d=>plan(d).filter(s=>s.type==='food');
const proche=(l,m)=>l.reduce((a,s)=>Math.abs(s.time-m)<Math.abs(a.time-m)?s:a,l[0]);
// Repas d'un aliment noté : celui choisi, sinon le plus proche de l'heure de saisie (aliments des versions précédentes).
const repasDe=(f,l)=>{const s=l.find(s=>s.id===f.r);if(s)return s;const h=new Date(f.at||Date.now());return proche(l,h.getHours()*60+h.getMinutes())};
const sansKcal=f=>f.k==null||!f.k&&!f.id; // avant les produits, des calories non saisies étaient enregistrées à 0
const details=(d,id)=>(Store.day(d).food||[]).filter(f=>f.r===id);
// Chiffres tapés pour un repas (`k` présent, 0 si laissé vide) : ils deviennent sa première ligne, sinon les aliments les remplaceraient. Son heure `at` reste celle de la saisie : deux appareils donnent la même ligne.
const saisie=c=>c&&c.k!=null?[{n:'Saisi à la main',g:c.g||0,k:c.k||null,at:c.at}]:[];
// Ajouter et retirer rendent leur annulation : elle ne touche que ces aliments et leur repas, le reste du jour a pu changer entre-temps.
function ajouter(l,r){const d=ymd(),{done:{[r]:fait},skip}=Store.day(d),s=repasDu(d).find(z=>z.id===r),at=Date.now(),main=s&&!details(d,r).length?saisie(fait):[];
  Store.edit(d,D=>{D.food=D.food||[];for(const f of main){D.food.push({...f,r});D.done[r]={at:fait.at,l:1}}l.forEach((f,i)=>D.food.push({...f,...(s?{r}:{}),at:at+i}));if(s){if(!D.done[r])D.done[r]={at:dateDe(d,r),l:1};if(D.skip)delete D.skip[r]}});
  return()=>Store.edit(d,D=>{D.food=(D.food||[]).filter(f=>!(f.at>=at&&f.at<at+l.length)&&!main.some(m=>f.r===r&&f.at===m.at));if(!s)return;if(fait)D.done[r]=fait;else delete D.done[r];if(skip&&skip[r])(D.skip=D.skip||{})[r]=skip[r]})}
const ligne=(p,q)=>({n:p.n,id:p.id,q,u:un(p),g:Math.round(p.p*cent(p,q)*10)/10,k:kc(p,q)==null?null:Math.round(kc(p,q))});
// Le repas coché tout seul par son premier aliment se décoche avec le dernier.
function retirer(i){const d=ymd(),f=(Store.day(d).food||[])[i];if(!f)return;const fait=f.r&&Store.day(d).done[f.r];Store.edit(d,D=>{D.food.splice(i,1);if(fait&&fait.l&&!D.food.some(z=>z.r===f.r))delete D.done[f.r]});
  return()=>Store.edit(d,D=>{(D.food=D.food||[]).splice(i,0,f);if(fait&&!D.done[f.r])D.done[f.r]=fait})}
// Repas du jour dont des calories manquent : tant qu'il y en a, ni calories restantes ni déficit ne sont annoncés.
const flou=()=>{const d=ymd(),l=repasDu(d),A=Store.day(d).food||[],F=A.filter(sansKcal).map(f=>repasDe(f,l));return l.filter(s=>F.includes(s)||s.done&&!s.done.l&&!(s.done.k>0)&&!A.some(f=>f.r===s.id)).length};
const sauf=(D,s)=>s.skip||s.done&&!s.done.l&&s.done.k>0;
/* Jour complet : petit-déjeuner, déjeuner et dîner notés avec leurs calories, ou passés. La collation est facultative. */
function complet(d){const D=Store.day(d),F=D.food||[];if(F.some(sansKcal))return false;const l=repasDu(d),vus=new Set(F.map(f=>repasDe(f,l).id));
  return l.every(s=>{const c=D.done[s.id];if(c&&!c.l&&!F.some(f=>f.r===s.id)&&!(c.k>0))return false;return s.id==='f2'||vus.has(s.id)||sauf(D,s)})}
// Un jour passé garde l'activité réglée ce jour-là. Le poids, lui, est toujours le dernier connu.
const depense=(d=ymd())=>{const b=bmr();return b?b*reg(d).t.act:null};
function bilan(){const J=[];for(let i=28;i;i--){const d=addD(ymd(),-i),dep=depense(d);J.push({d,v:dep&&d>=S().start&&complet(d)?Math.round(dep-totals(d).kcal):null})}
  const ok=J.filter(j=>j.v!=null),pe=Previ.pente(),K=7700/7,e=pe&&Math.max(350,1.5*pe.e*K),bal=pe&&{v:-pe.m*K,bas:-pe.m*K-e,haut:-pe.m*K+e,n:pe.n};
  return{J,n:ok.length,moy:ok.length?ok.reduce((a,j)=>a+j.v,0)/ok.length:null,bal}}

/* ---------- Écrans ---------- */
const F={q:'',ray:'',r:null,id:'c2070',m:0,n:1,ed:null};
const cible=()=>{const l=repasDu(ymd());return l.find(s=>s.id===F.r)||proche(l,nowM())};
function dire(){const T=totals(ymd()),k=kcalT(),g=protT(),rk=k&&k-T.kcal,rp=g&&g-T.prot,prot=rp>0?`${nb(rp)} g de protéines`:'';
  if(!k)return[!g?'Tes repas':prot?`Encore ${prot}`:'Protéines : cible atteinte','Complète ton profil dans Réglages pour calculer tes calories'];
  const def=deficit(),n=flou();
  if(n)return[rk<0?`Au moins ${nb(-rk)} kcal au-dessus de ta cible${prot?`, encore ${prot}`:''}`:prot?`Encore ${prot}`:'Protéines : cible atteinte',`${n} repas sans calories : impossible de dire combien il t’en reste`];
  return[rk>=0?`Encore ${nb(rk)} kcal${prot?` et ${prot}`:', protéines atteintes'}`:`${nb(-rk)} kcal ${def&&-rk<=def?'prises sur ton déficit':'au-dessus de ta cible'}${prot?`, encore ${prot}`:''}`,
    rk>=0?def?`et ton déficit de ${nb(def)} kcal reste entier`:`sur une cible de ${nb(k)} kcal`:def&&-rk<=def?`il en reste ${nb(def+rk)} sur ${nb(def)}`:'Une journée ne défait pas ta semaine.']}
function barre(){const dep=depense(),T=totals(ymd()),def=!flou()&&deficit(),D=Store.day(ymd()),l=repasDu(ymd()),F=D.food||[];if(!dep)return'';
  const tot=Math.max(dep,T.kcal),pc=v=>v/tot*100,seg=l.map((s,i)=>[['Matin','Midi','Goûter','Soir'][i],F.filter(f=>repasDe(f,l)===s).reduce((a,f)=>a+(f.k||0),0)+(s.done&&!F.some(f=>f.r===s.id)&&s.done.k||0)]).filter(x=>x[1]);
  return`<button class="jauge" data-a="page" data-k="deficit" aria-label="Déficit tenu : ${nb(T.kcal)} kcal notées sur une dépense estimée à ${nb(dep)}">${seg.map(([n,v])=>`<span style="width:${pc(v)}%">${pc(v)>=12?`<b>${nb(v)}</b><small>${n}</small>`:''}</span>`).join('')}${def?`<span class="def" style="width:${pc(def)}%;right:${pc(tot-dep)}%"><b>${nb(def)}</b><small>déficit</small></span>`:''}</button><p class="jl"><span>${nb(T.kcal)} kcal notées</span><span>dépense estimée ${nb(dep)}</span></p>`}
function vue(){const d=ymd(),T=totals(d),t=S().t,g=protT(),D=Store.day(d),l=repasDu(d),A=D.food||[],[h,sous]=dire(),cyc=Ceto.etat().phase==='cycle';
  return`<header class="tete mg"><div><h1>${h}</h1><p>${sous}</p></div></header>${barre()}
  ${g?`<div class="mpr"><p><b>Protéines</b><span>${T.prot} sur ${g} g</span></p><div class="bar"><i style="width:${Math.min(100,T.prot/g*100)}%"></i></div></div>`:''}
  <div class="repas">${l.map(s=>{const L=A.map((f,i)=>[f,i]).filter(([f])=>repasDe(f,l)===s),k=L.reduce((a,[f])=>a+(f.k||0),0);
    return`<section><div class="rt1"><button data-a="slot" data-id="${s.id}" data-d="${d}"><h2>${s.t}</h2><small>${s.skip?'Passé':L.length?`${nb(k)} kcal`:s.done?`${nb(s.done.g||0)} g de protéines`:`vers ${hm(s.time)}`}</small></button><button class="pls" data-a="mgrep" data-r="${s.id}" aria-label="Ajouter au ${s.t.toLowerCase()}">${ico('plus')}</button></div>
    ${L.map(([f,i])=>`<button class="li" data-a="mgli" data-i="${i}">${tuile(f.id&&produit(f.id))}<span>${esc(f.n)}${f.q?`<small>, ${esc(nb(+f.q,1))} ${f.u==='cl'?'cl':'g'}</small>`:''}</span><b>${sansKcal(f)?'?':esc(nb(+f.k))}</b></button>`).join('')}</section>`}).join('').replace(/Ajouter au collation/g,'Ajouter à la collation')}</div>
  <div class="wrap">${cyc?Ceto.carte():''}
  <section class="boire"><h2>Eau, ${num(T.eau/1000)} L sur ${num(t.eau/1000)}</h2><div class="sgm" aria-hidden="true">${Array.from({length:Math.max(1,Math.ceil(t.eau/500))},(_,i)=>`<i><b style="width:${Math.max(0,Math.min(1,T.eau/500-i))*100}%"></b></i>`).join('')}</div><div class="act"><button class="gh" data-a="eau" data-v="250">+ 250 ml</button><button class="gh" data-a="eau" data-v="500">+ 500 ml</button>${(D.eau||[]).length?'<button class="gh" data-a="eauundo" aria-label="Retirer le dernier ajout d’eau">Retirer</button>':''}</div></section>
  ${t.crea?`<ul class="rps"><li class="${T.crea?'ok':''}"><div><b>Créatine</b><small>${num(t.crea)} g, l’heure importe peu</small></div><button class="chk" data-a="chk" data-id="crea" data-d="${d}" aria-pressed="${!!T.crea}" aria-label="Créatine prise">${ico('check')}</button></li></ul>`:''}
  <div class="acces deux">${[['recettes','Recettes'],['ceto','Cétogène']].map(([k,n])=>`<button data-a="page" data-k="${k}">${n}</button>`).join('')}</div></div>`}

// Ordre : ce que tu manges le plus souvent, tes produits, puis les courants.
function classer(){const n={};for(let i=0;i<30;i++)for(const f of Store.day(addD(ymd(),-i)).food||[])if(f.id)n[f.id]=(n[f.id]||0)+1;
  const ids=[...new Set([...Object.keys(n).sort((a,b)=>n[b]-n[a]),...Object.keys(miens()),'skyr','whey',...Object.keys(COURANTS)])];return ids.map(produit).filter(Boolean)}
const MAXI=80;
// Un pluriel tapé trouve aussi le singulier. Les mots courts (pois, noix, maïs) gardent leur dernière lettre.
const cherche=()=>plat(F.q).split(/\s+/).filter(Boolean).map(m=>m.length>4?m.replace(/[sx]$/,''):m);
function trouver(){const mots=cherche(),ok=t=>mots.every(m=>t.includes(m)),c=classer(),L=c.filter(p=>ok(plat(p.n)+' '+(base()&&NOMS[p.id]||'')));
  if(mots.join('').length>1){const vus=new Set(c.map(p=>p.id)),R=Object.keys(base()).filter(id=>!vus.has(id)&&ok(NOMS[id]));R.sort((a,b)=>NOMS[b].startsWith(mots[0])-NOMS[a].startsWith(mots[0])||NOMS[a].length-NOMS[b].length);L.push(...R.map(produit))}
  return F.ray&&F.ray!=='fav'?L.filter(p=>p.r===F.ray||F.ray==='b'&&p.r==='a'):L}
function liste(){const fav=(S().fav||[]).map((f,i)=>[f,i]).filter(([f])=>cherche().every(m=>plat(String(f.n)).includes(m))),voirFav=F.ray==='fav'||!F.ray&&!F.q,L=F.ray==='fav'?[]:trouver();
  return`${voirFav?fav.map(([f,i])=>`<li><div class="op"><i class="nt g fv" aria-hidden="true">${ico('star')}</i><span><b>${esc(f.n)}</b><small>${esc(nb(+f.g,1))} g de protéines${f.k?`, ${esc(nb(+f.k))} kcal`:''}</small></span></div><button class="pls" data-a="mgfav" data-i="${i}" aria-label="Ajouter ${esc(f.n)}">${ico('plus')}</button></li>`).join(''):''}${L.slice(0,MAXI).map(p=>`<li><button class="op" data-a="mgvoir" data-k="${esc(p.id)}">${tuile(p,'g')}<span><b>${esc(p.n)}</b><small>${esc(mesure(p,p.m[0]))}, ${kcal(kc(p,p.m[0][1]))}</small></span></button><button class="pls" data-a="mgplus" data-k="${esc(p.id)}" aria-label="Ajouter ${esc(p.n)}, ${esc(mesure(p,p.m[0]))}" ${p.p==null?'disabled':''}>${ico('plus')}</button></li>`).join('')}
  ${L.length>MAXI?`<li class="fin1">${nb(L.length-MAXI)} autres produits : précise ta recherche.</li>`:!L.length&&F.ray!=='fav'?'<li class="fin1">Aucun produit de ce nom. Scanne son code-barres, ou recopie son étiquette.</li>':''}`}
function vProduits(){const s=cible(),R=[['','Tous'],...(S().fav||[]).length?[['fav','Favoris']]:[],...Object.entries(RAYON).filter(([k])=>k!=='a')];
  return`${tete(`Ajouter ${au(s)}`)}<div class="mch"><label><span class="vh">Chercher un produit</span><input id="mgq" type="search" autocomplete="off" placeholder="Chercher parmi ${nb(Object.keys(base()).length)} produits" value="${esc(F.q)}"></label>${Native.on?`<button class="sc" data-a="code" aria-label="Scanner un code-barres">${ico('code')}</button>`:''}</div>
  <div class="mru" role="group" aria-label="Rayon">${R.map(([k,n])=>`<button data-a="mgray" data-k="${k}" aria-pressed="${F.ray===k}">${n}</button>`).join('')}</div>
  <ul class="mli" id="mgl">${liste()}</ul><div class="wrap"><button class="gh" data-a="mgneuf">Créer un produit</button>${(Store.day(ymd()).food||[]).length?'<button class="gh" data-a="favday">Garder des aliments du jour en favori</button>':''}${(S().fav||[]).length?'<button class="gh" data-a="favs">Modifier mes favoris</button>':''}
  <p class="hint">Valeurs : <a href="https://doi.org/10.57745/RDMHWY" target="_blank" rel="noopener">Anses. 2025. Table de composition nutritionnelle des aliments Ciqual</a>, fichier du 3 novembre 2025, arrondies. L’étiquette de ton produit fait foi.</p></div>`}
const au=s=>s.id==='f2'?'à la collation':`au ${s.t.toLowerCase()}`;
const tete=(t,d='')=>`<header class="tete rt"><button class="ib" data-a="retour" aria-label="Retour">${ico('back')}</button><h1>${t}</h1>${d}</header>`;

// Quantité choisie sur la fiche : une mesure du produit, ou directement des grammes ou des centilitres.
const pas=p=>p.u==='cl'?5:10;
const choix=p=>{const libre=F.m>=p.m.length,q=libre?F.n*pas(p):p.m[F.m][1]*F.n;return{libre,q}};
function effet(p,q){const T=totals(ymd()),k=kcalT(),v=kc(p,q),r=k&&v!=null&&k-T.kcal-v;return`${r===null||r===false||r>=0&&flou()?'':`Après : ${r>=0?`encore ${nb(r)} kcal`:`${nb(-r)} kcal au-delà de ta cible`}. `}${nb(p.p*cent(p,q),1)} g de protéines${p.s?`, ${nb(p.s*cent(p,q),1)} g de sucres`:''}.`}
function vProduit(){const p=produit(F.id)||produit('c2070'),z=note(p),but=objectif(),dep=depense(),T=totals(ymd()),{libre,q}=choix(p),def=!flou()&&deficit(),mi=z&&but==='gras'&&produit(MIEUX[p.id]),pc=v=>Math.max(0,Math.min(100,v/dep*100));
  return`<div class="fip ${z?'n'+z.l:''}"><header><button class="ib" data-a="retour" aria-label="Retour">${ico('back')}</button><button class="lien" data-a="mged">Unités et étiquette</button></header>
  <div class="gr">${z?`<b aria-hidden="true">${z.l}</b>`:''}<div><h1>${esc(p.n)}</h1><p>${z?z.t:but?'Il manque des valeurs pour le noter. Recopie son étiquette.':''}</p></div></div>
  ${z?`<div class="ech" role="img" aria-label="Note ${z.l} sur une échelle de A à E, pour ${OBJ[but]}">${[...'ABCDE'].map(l=>`<i class="${l===z.l?'on':''}">${l}</i>`).join('')}</div><p class="obj">Pour ${OBJ[but]}, ton objectif</p>`:''}</div>
  <section class="cbn"><h2>Combien ?</h2><div class="mru" role="group" aria-label="Mesure">${[...p.m.map(m=>m[0]||`${nb(m[1],1)} ${un(p)}`),p.u==='cl'?'En cl':'En g'].map((n,i)=>`<button data-a="mgm" data-k="${i}" aria-pressed="${F.m===i}">${esc(n)}</button>`).join('')}</div>
  <div class="adj"><button data-a="mgn" data-k="-1" aria-label="Moins">${ico('minus')}</button><output aria-live="polite"><b>${libre?`${nb(q)} ${un(p)}`:`${nb(F.n,1)} ${p.m[F.m][0]?esc(p.m[F.m][0].toLowerCase()):`× ${nb(p.m[F.m][1],1)} ${un(p)}`}`}</b><small>${libre?'':`${nb(q,1)} ${un(p)}, `}${kcal(kc(p,q))}</small></output><button data-a="mgn" data-k="1" aria-label="Plus">${ico('plus')}</button></div></section>
  <div class="rai">${z?z.R.map(([v,t,x])=>`<p><b>${v>0?'+'+v:v<0?'−'+-v:'0'}</b><span>${t}</span><small>${x}</small></p>`).join(''):''}
  ${mi?`<button class="idee" data-a="mgvoir" data-k="${mi.id}">${tuile(mi)}<span>${esc(mi.n)} : ${kcal(kc(mi,mi.m[0][1]))}, le fruit entier cale mieux</span>${ico('go')}</button>`:''}
  <details><summary>Pour 100 ${p.u==='cl'?'ml':'g'}, et d’où vient la note</summary><dl class="eti">${[['Calories',p.k,'kcal'],['Protéines',p.p,'g'],['Sucres',p.s,'g'],['Fibres',p.f,'g']].map(([n,v,u])=>`<div><dt>${n}</dt><dd>${v==null?'Inconnu':`${nb(v,1)} ${u}`}</dd></div>`).join('')}</dl><p class="hint">${miens()[p.id]?'Valeurs enregistrées par toi.':p.id[0]==='c'?'Valeurs moyennes de la table Ciqual 2025 de l’Anses.':'Valeurs approchées : vérifie l’étiquette.'} La note est celle de l’application, pas le Nutri-Score ni un avis de l’Anses. Les critères viennent d’études, les points sont un choix. Détails dans Réglages, « Études et sécurité ».</p></details></div>
  <div class="pied">${dep?`<div class="jauge mini" aria-hidden="true"><span style="width:${pc(T.kcal)}%"></span><span class="nv" style="width:${pc(kc(p,q)||0)}%"></span>${def?`<span class="def" style="width:${pc(def)}%"></span>`:''}</div>`:''}<p>${p.p==null?'Il manque les protéines de ce produit : recopie son étiquette.':effet(p,q)}</p><button class="go" data-a="mgok" ${p.p==null?'disabled':''}>Ajouter ${au(cible())}</button></div>`}

/* Unités et étiquette : rien n'est enregistré avant « Enregistrer ». */
const CH=[['k','Calories, kcal',900],['p','Protéines, g',100],['s','Sucres, g',100],['f','Fibres, g',100]];
const txt=v=>v==null?'':num(v);
const brouillon=p=>({...clone(p),t:Object.fromEntries(CH.map(([k])=>[k,txt(p[k])]))});
function vEtiquette(){const e=F.ed=F.ed||brouillon(produit(F.id)||produit('c2070')),u=e.u==='cl'?'cl':'g';
  return`${tete(esc(e.n||'Nouveau produit'))}<form id="fmg"><div class="wrap"><section class="card">${e.aide?`<p class="hint">${e.aide}</p>`:''}<label class="fd"><span>Nom</span><input id="mgnom" maxlength="60" autocomplete="off" value="${esc(e.n)}"></label><label class="fd"><span>Rayon</span><select id="mgr">${Object.entries(RAYON).map(([k,n])=>`<option value="${k}" ${e.r===k?'selected':''}>${n}</option>`).join('')}</select></label></section>
  <section class="card"><h2>Il se compte en</h2><div class="seg three" role="group" aria-label="Unité">${Object.entries(UNITES).map(([k,[n]])=>`<button type="button" data-a="mgu" data-k="${k}" aria-pressed="${e.u===k}">${n}</button>`).join('')}</div><p class="hint">${UNITES[e.u][1]}</p></section>
  <section class="card"><h2>Tes mesures</h2><p class="hint">Celle qui est cochée s’ajoute d’un seul toucher.</p><ul class="mme">${e.m.map(([n,q],i)=>`<li><button type="button" data-a="mgdef" data-i="${i}" aria-pressed="${!i}"><i></i><span>${esc(n||'Portion')}</span><small>${nb(q,1)} ${u}</small></button>${e.m.length>1?`<button type="button" class="ib" data-a="mgsup" data-i="${i}" aria-label="Supprimer ${esc(n||'cette mesure')}">${ico('x')}</button>`:''}</li>`).join('')}</ul>
  <div class="mnv"><label class="fd"><span>Nouvelle mesure</span><input id="mgmn" maxlength="24" autocomplete="off" placeholder="Mug"></label><label class="fd"><span>En ${u}</span><input id="mgmq" inputmode="decimal" autocomplete="off"></label><button type="button" class="pls" data-a="mgmes" aria-label="Ajouter la mesure">${ico('plus')}</button></div></section>
  <section class="card"><h2>L’étiquette, pour 100 ${u==='cl'?'ml':'g'}</h2><div class="grid">${CH.map(([k,n])=>`<label class="fd"><span>${n}</span><input id="mg-${k}" inputmode="decimal" autocomplete="off" value="${esc(e.t[k])}"></label>`).join('')}</div><p class="hint">Laisse vide ce que tu ne connais pas.</p></section>
  <div class="act"><button class="go">Enregistrer</button>${miens()[e.id]?`<button type="button" class="gh" data-a="mgdel">${Object.hasOwn(base(),e.id)?'Revenir aux valeurs d’origine':'Supprimer ce produit'}</button>`:''}</div></div></form>`}
// Ce qui est tapé passe dans le brouillon avant chaque nouveau dessin.
function lire(){const e=F.ed;if(!e||!$('mgnom'))return e;e.n=$('mgnom').value;e.r=$('mgr').value;for(const[k]of CH)e.t[k]=$('mg-'+k).value;return e}
const editer=p=>{F.ed=brouillon(p);App.page('etiquette')};

/* ---------- Déficit sur 28 jours ---------- */
// Fourchette : au moins ± 350 kcal par jour, l'incertitude publiée pour 28 pesées quotidiennes (Hall et Chow, 2011).
function vDeficit(){const{J,n,moy,bal}=bilan(),def=deficit(),dep=depense(),date=d=>fr(d,{day:'numeric',month:'short'}),ar=v=>Math.round(v/10)*10,mot=v=>v>=0?'de déficit':'de surplus';
  if(!dep)return'<section class="card"><p>Il me manque ta taille, ton poids ou ton âge. Complète ton profil dans Réglages.</p></section>';
  const v=bal?ar(bal.v):n?ar(moy):null,vals=[...J.map(j=>j.v).filter(x=>x!=null),def,0,...bal?[bal.bas,bal.haut]:[]],hi=Math.max(100,...vals),lo=Math.min(0,...vals),y=x=>(hi-x)/(hi-lo)*100,ec=bal&&n>=7?moy-bal.v:null;
  return`<div class="dfh"><b>${v==null?'Pas encore':`${nb(Math.abs(v))} kcal`}</b><p>${v==null?'Note tes repas avec leurs calories, et pèse-toi le matin.':`${mot(v)} par jour, d’après ${bal?'ta balance':`tes repas notés sur ${n} jour${n>1?'s':''}`}. ${def?`Tu vises ${nb(def)}.`:'Tu ne vises aucun déficit.'}`}</p></div>
  <div class="grf"><div role="img" aria-label="Déficit noté chaque jour depuis 28 jours${moy==null?'':`, en moyenne ${nb(ar(moy))} kcal sur ${n} jours complets`}${bal?`. La balance indique entre ${nb(ar(bal.bas))} et ${nb(ar(bal.haut))}`:''}.">${bal?`<u class="bd" style="top:${y(bal.haut)}%;height:${y(bal.bas)-y(bal.haut)}%"></u>`:''}<u class="z" style="top:${y(0)}%"></u>${def?`<u class="vi" style="top:${y(def)}%"></u>`:''}${J.map(j=>`<span>${j.v==null?`<i class="v" style="top:${y(0)}%"></i>`:`<i class="${j.v<0?'ng':''}" style="top:${y(Math.max(0,j.v))}%;height:${Math.abs(y(0)-y(j.v))}%"></i>`}</span>`).join('')}</div>
  <p class="jl"><span>${date(J[0].d)}</span><span>${date(J[14].d)}</span><span>hier</span></p><p class="leg"><span><i></i>tes notes</span>${bal?`<span><i class="bd"></i>ta balance, de ${nb(ar(bal.bas))} à ${nb(ar(bal.haut))}</span>`:''}${def?'<span><i class="vi"></i>visé</span>':''}<span><i class="v"></i>jour incomplet</span></p></div>
  <section class="card"><dl class="preuve"><div><dt>Tes notes</dt><dd>${moy==null?'–':nb(ar(moy))}</dd><small>${n?`kcal, ${n} jour${n>1?'s':''} complet${n>1?'s':''}`:'aucun jour complet'}</small></div><div><dt>Ta balance</dt><dd>${bal?nb(ar(bal.v)):'–'}</dd><small>${bal?`kcal, ${bal.n} pesées`:'il faut 5 pesées sur 12 jours'}</small></div></dl>
  <p>${ec==null?bal?'Il faut 7 jours complets pour comparer tes notes à ta balance.':'Dès que la balance aura assez de pesées, elle dira si tes notes sont justes.':moy>bal.haut?`Tes notes annoncent ${nb(ar(ec))} kcal de plus que la balance. Dans les études, les repas notés à la main sont sous-estimés de 11 à 41 %. Ta dépense peut aussi être plus basse que prévu.`:moy<bal.bas?`Ta balance montre ${nb(ar(-ec))} kcal de déficit de plus que tes notes. Ta dépense est peut-être plus haute que prévu, ou l’eau fait bouger la balance.`:'Tes notes et ta balance concordent. Rien à changer.'}</p></section>
  <section class="card"><h2>Comment c’est calculé</h2><p class="hint"><b>Cible.</b> ${nb(kcalT())} kcal par jour : dépense au repos estimée à ${nb(bmr())} kcal, multipliée par ${num(S().t.act)}, moins ${nb(def)} kcal${def<S().t.deficit?', pour ne pas descendre sous ta dépense au repos':''}.</p><p class="hint"><b>Tes notes.</b> Dépense estimée, avec l’activité réglée ce jour-là, moins ce que tu as mangé. Un jour compte si le petit-déjeuner, le déjeuner et le dîner sont notés avec leurs calories, ou passés. C’est mon choix.</p><p class="hint"><b>Ta balance.</b> Pente de tes pesées sur 28 jours, à 7 700 kcal par kilo. L’eau la fait bouger : même avec une pesée par jour, la précision publiée est d’environ 350 kcal par jour en plus ou en moins. Les pesées faussées par un cycle cétogène sont écartées.</p></section>`}

/* ---------- Touches ---------- */
const ajoute=(l,r,t)=>{const f=ajouter(l,r);App.render();App.toast(t,f)};
function fiche(i){const f=(Store.day(ymd()).food||[])[i];if(!f)return;const p=f.id&&produit(f.id);App.open(`<h2>${esc(f.n)}</h2><p>${f.q?`${esc(nb(+f.q,1))} ${f.u==='cl'?'cl':'g'}, `:''}${esc(nb(+f.g,1))} g de protéines, ${sansKcal(f)?'calories inconnues':`${esc(nb(+f.k))} kcal`}.</p><div class="act">${p?`<button class="go" data-a="mgvoir" data-k="${esc(f.id)}" data-r="${esc(f.r||'')}">Voir le produit</button>`:''}<button class="gh" data-a="mgret" data-i="${i}">Retirer</button></div>`)}
const ACT={
  mgrep:b=>{F.r=b.dataset.r;F.q='';F.ray='';App.page('produits')},
  mgray:b=>{F.ray=b.dataset.k;const x=document.querySelector('.mru').scrollLeft;App.render();document.querySelector('.mru').scrollLeft=x},
  mgvoir:b=>{F.id=b.dataset.k;if(b.dataset.r)F.r=b.dataset.r;F.m=0;F.n=1;App.shut();App.page('produit')},
  mgplus:b=>{const p=produit(b.dataset.k),q=p.m[0][1],l=ligne(p,q),s=cible();ajoute([l],s.id,`${p.n} ajouté ${au(s)}, ${kcal(l.k)}`)},
  mgfav:b=>{const f=S().fav[+b.dataset.i],s=cible();ajoute([{n:f.n,g:f.g,k:f.k||0}],s.id,`${f.n} ajouté ${au(s)}`)},
  mgm:b=>{const p=produit(F.id),i=+b.dataset.k;F.m=i;F.n=i<p.m.length?1:Math.max(1,Math.round(p.m[0][1]/pas(p)));App.render()},
  mgn:b=>{const p=produit(F.id),{libre}=choix(p),t=libre?1:.5,n=F.n+t*b.dataset.k,max=3000/(libre?pas(p):p.m[F.m][1]);F.n=Math.max(t,Math.min(Math.max(t,max),n));App.render()},
  mgok:()=>{const p=produit(F.id),{q}=choix(p),l=ligne(p,q),s=cible();App.racine();ajoute([l],s.id,`${p.n} ajouté ${au(s)}, ${kcal(l.k)}`)},
  mgli:b=>fiche(+b.dataset.i),mgret:b=>{const f=retirer(+b.dataset.i);App.shut();App.render();App.toast('Aliment retiré.',f)},
  mged:()=>editer(produit(F.id)),mgneuf:()=>editer({id:'p'+Date.now(),n:F.q,r:RAYON[F.ray]?F.ray:'e',u:'g',k:null,p:null,s:null,f:null,m:[['Portion',100]]}),
  // 10 g comptés pour 1 cl, dans les deux sens.
  mgu:b=>{const e=lire(),u=b.dataset.k,x=(u==='cl')-(e.u==='cl');e.m=e.m.map(([n,q])=>[n,x>0?q/10:x<0?q*10:q]);e.u=u;App.render()},
  mgdef:b=>{const e=lire(),[m]=e.m.splice(+b.dataset.i,1);e.m.unshift(m);App.render()},mgsup:b=>{lire().m.splice(+b.dataset.i,1);App.render()},
  mgmes:()=>{const n=$('mgmn').value.trim(),q=App.val($('mgmq').value,.1,3000);if(!n||q==null)return App.toast('Indique un nom et une quantité.');if(F.ed.m.length>7)return App.toast('Huit mesures au maximum.');lire().m.push([n,q]);App.render()},
  mgdel:()=>{const id=F.ed.id,o=clone(miens()[id]),reste=Object.hasOwn(base(),id);Store.set(s=>{delete s.prods[id]});F.ed=null;if(reste)App.retour();else App.racine();App.toast(reste?'Valeurs d’origine rétablies.':'Produit supprimé. Ce que tu as déjà noté reste.',()=>Store.set(s=>{(s.prods=s.prods||{})[id]=o}))},
};
const FORMS={fmg:()=>{const e=lire(),n=e.n.trim(),o={n,r:e.r,u:e.u,m:e.m};if(!n)return App.toast('Donne un nom au produit.');
  for(const[k,t,max]of CH){const x=e.t[k].trim();o[k]=x?App.val(x,0,max):null;if(x&&o[k]==null)return App.toast(`${t.split(',')[0]} : entre une valeur de 0 à ${max}.`)}
  if((o.p||0)+(o.s||0)+(o.f||0)>100.5)return App.toast('Protéines, sucres et fibres dépassent 100 g : relis l’étiquette.');
  Store.set(s=>{(s.prods=s.prods||{})[e.id]=o});F.id=e.id;F.m=0;F.n=1;F.ed=null;App.page('produit',1);App.toast('Produit enregistré.')}};
// Produit trouvé par son code-barres : il entre dans la bibliothèque, ou son étiquette reste à recopier.
function scanne(c,o,aide){const id='b'+c;if(produit(id)){F.id=id;F.m=0;F.n=1;return App.page('produit')}
  const u=o.u==='cl'?'cl':'g',dense=o.k>DENSE,p={n:[o.n,o.m].filter(Boolean).join(', ').slice(0,60),r:u==='cl'&&!dense?'b':'e',u,k:o.k??null,p:o.g??null,s:o.s??null,f:o.f??null,m:[[o.q?'Portion':'',o.q?u==='cl'?o.q/10:o.q:u==='cl'?dense?1:20:100]]};
  if(aide||p.k==null||p.p==null||!p.n){editer({id,...p});F.ed.aide=aide||'Open Food Facts ne donne pas toutes les valeurs de ce produit. Recopie l’étiquette.';return App.render()}
  Store.set(s=>{(s.prods=s.prods||{})[id]=p});F.id=id;F.m=0;F.n=1;App.page('produit')}
const input=t=>{if(t.id==='mgq'){F.q=t.value;$('mgl').innerHTML=liste()}};
return{vue,produit,note,objectif,bilan,complet,repas:()=>cible().id,ajouter,details,scanne,input,trouver,F,ACT,FORMS,PAGES:{produits:{t:'Mes produits',v:vProduits,nu:1},produit:{t:'Produit',v:vProduit,nu:1},etiquette:{t:'Unités et étiquette',v:vEtiquette,nu:1},deficit:{t:'Déficit tenu',v:vDeficit}}}})();
