// L'erreur la plus fréquente de chaque exercice, dessinée en 3D : écarts appliqués aux images clés de poses.js.
// Une liste suit l'ordre des images ; un objet seul s'applique à toutes. z : zone montrée en rouge. Un exercice absent n'a pas d'erreur visible à l'œil.
const FAUTE=(()=>{
  const creux={c:-34,t:-74},GI={fe:[1,0,-.03]};
  return{
    pushup:{e:[{p:[.10,.30],t:64,c:-30,h:4},{p:[.13,.20],t:82,c:-26}],z:['lom'],d:'Le bassin s’affaisse'},
    pushupK:{e:[{p:[.15,.315],t:53,c:-26},{p:[.215,.215],t:79,c:-24}],z:['lom'],d:'Le bassin s’affaisse'},
    closep:{e:[{ae:[-.1,.2,1]},{ae:[-.1,.3,1.2]}],z:['cou'],d:'Les coudes partent sur les côtés'},
    goblet:{e:[{},GI],z:['gen'],d:'Les genoux rentrent',az:78},
    squat:{e:[{},GI],z:['gen'],d:'Les genoux rentrent',az:78},
    lunge:{e:[{},{f:[.16,.10,.12],p:[-.16,.86]},{f:[.10,.075,.12],p:[-.02,.47],g:[-.42,.19,-.12]}],z:['gen.r'],d:'Pas trop court, le genou avant dépasse',az:12},
    rdl:{e:[{},{c:52,t:58,h:10,a:[.35,.52,.05]}],z:['lom'],d:'Le dos s’arrondit',az:-16},
    swing:{e:[{p:[-.12,.56],t:26,h:-8,C:[.16,-.47,.045],ae:[-.4,-1,.6]},{p:[-.06,.74],t:14},{}],z:['qua','del'],d:'Un squat au lieu d’un mouvement de hanches',az:28},
    row:{e:[{},{tw:42,a:[.03,.86,.26]}],z:['lom','obl'],d:'Le buste tourne pour aider le bras'},
    press:{e:[{},{c:-30,t:-6,h:-6,p:[.05,.92]}],z:['lom'],d:'Le bas du dos se cambre',az:-18},
    pullup:{e:[{p:[.26,1.26],t:-22,F:[34,3,10]},{p:[-.30,1.55],t:4,F:[-26,3,50]}],z:['del'],d:'Le corps se balance',az:-20},
    pullupS:{e:[{p:[.26,1.26],t:-22,F:[34,3,10]},{p:[-.30,1.55],t:4,F:[-26,3,50]}],z:['del'],d:'Le corps se balance',az:14},
    dips:{e:[{},{p:[-.13,.98],t:30}],z:['del'],d:'Descente trop basse, l’épaule force'},
    knee:{e:[{F:[-30,2,30],t:6},{t:-4,c:-6,F:[76,3,40]}],z:['lom'],d:'Les jambes se balancent',az:18},
    deadbug:{e:[{},{...creux,p:[0,.125],A:[148,4,2],F:[106,2,90],G:[27,1,4]}],z:['lom'],d:'Le dos se creuse',az:10},
    plank:{e:{p:[.04,.205],t:72,c:-30},z:['lom'],d:'Le bassin s’affaisse'},
    rope:{e:[{},{p:[0,1.17],f:[-.16,.42,.09],fp:40}],z:['mol','gen'],d:'Des sauts trop hauts',az:70},
    climb:{e:{p:[.08,.66],t:103,c:16},z:['del'],d:'Les fesses montent'},
    burpee:{e:[{},{},{},{},{p:[-.03,.31],t:64,c:-30}],z:['lom'],d:'Le dos se creuse en planche'},
    high:{e:{t:-20,c:-14,h:12},z:['lom'],d:'Le buste part en arrière',az:-14},
    jsquat:{e:[GI,{},{}],z:['gen'],d:'Les genoux rentrent',az:78},
    wallsit:{e:{C:null,a:[.46,.60,.14],ae:[-.4,.2,1],an:[0,-1,0],ad:[1,0,0]},z:['ava'],d:'Les mains poussent sur les cuisses'},
    bridge:{e:[{},{c:-40,p:[-.03,.40],t:-101}],z:['lom'],d:'Le dos se cambre'},
    thruster:{e:[{C:[.16,.36,.055],ae:[.6,-.2,1],ad:[0,1,0]},{C:[.09,.47,.055],ae:[.6,-.2,1],ad:[0,1,0]},{}],z:['del'],d:'Les bras poussent avant les jambes'},
    inch:{e:[{},{},{},{p:[.17,.375],t:67,c:-30}],z:['lom'],d:'Le bassin tombe en planche'},
    pike:{e:[{p:[.02,.52],t:92,f:[-.72,.15,.12]},{p:[.08,.36],t:92,f:[-.72,.15,.12]}],z:['pec'],d:'Le dos s’aplatit, c’est une pompe classique'},
    floorp:{e:{ad:[-1,.25,0],an:[.2,1,0]},z:['poi.r'],d:'Le poignet se casse vers l’arrière'},
    halo:{e:{c:-38,t:-8,h:0,p:[.05,.92]},z:['lom'],d:'Le dos se cambre',az:-18},
    superman:{e:[{},{h:-62}],z:['nuq'],d:'La nuque se casse vers l’arrière'},
    side:{e:{p:[.075,.24],t:32},z:['obl.l'],d:'La hanche s’affaisse'},
    bicycle:{e:{c:52,h:46,C:[.10,.16,.09]},z:['nuq'],d:'Les mains tirent sur la nuque'},
    legraise:{e:[{...creux,F:[22,1,4]},{}],z:['lom'],d:'Le dos se creuse en bas',az:10},
    twist:{e:[{c:52,t:-26,C:[.42,.12,.055]},{c:52,t:-26},{c:52,t:-26}],z:['lom'],d:'Le dos s’arrondit',az:-14},
    bear:{e:{p:[-.16,.70],t:112},z:['del'],d:'Les fesses montent'},
    tap:{e:[{},{p:[.12,.40,-.15],tw:24}],z:['lom'],d:'Le bassin part sur le côté',az:62},
    slunge:{e:[{t:38,c:26,h:10},{},{t:38,c:26,h:10}],z:['lom'],d:'Le buste s’effondre vers l’avant',az:14},
    popsquat:{e:[{},{},{fe:[1,0,.12]}],z:['gen'],d:'Les genoux rentrent',az:78},
    sprint:{e:{t:-7,c:-12,h:6},z:['lom'],d:'Le buste part en arrière',az:-14},
    slrdl:{e:[{},{c:50,t:62,h:10}],z:['lom'],d:'Le dos s’arrondit',az:10},
    brow:{e:[{},{tw:44,a:[.13,1.02,.3]}],z:['lom','obl'],d:'Le buste tourne pour lancer la charge'},
    gcurl:{e:[{},{t:-14,c:-20,h:8,p:[.07,.93]}],z:['lom'],d:'Le buste part en arrière',az:14},
    triext:{e:{c:-28,t:-2,p:[.05,.93]},z:['lom'],d:'Le dos se cambre',az:-18},
    crushp:{e:[{p:[.10,.33],t:62,c:-30,h:4},{p:[.13,.24],t:72,c:-26}],z:['lom'],d:'Le bassin s’affaisse'},
    march:{e:{tw:10,ro:16},z:['obl.r'],d:'Le buste se laisse tirer par la charge',az:88},
  }})();
if(typeof Corps!=='undefined'&&Corps)for(const n in FAUTE){
  const p=P3[n],q=FAUTE[n],F=p.K||[p.A,p.B],K=F.map((f,i)=>{const o={...f,...(Array.isArray(q.e)?q.e[i]:q.e)};for(const k in o)if(o[k]==null)delete o[k];return o});
  const{A,B,par,see,...r}=p;P3[n+'!']={...r,K,see,m:q.z,s:[],az:q.az??p.az,rouge:1};
}
