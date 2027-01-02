// Journal des erreurs, à copier depuis Réglages. Il reste sur cet appareil : ni sauvegarde, ni synchronisation, ni envoi.
const Journal={__proto__:reglage('workout-journal',{l:[]}),v:'',
  texte(e){if(!e||typeof e!=='object')return String(e);let t=e.stack||e.message;if(!t)try{t=JSON.stringify(e)}catch(x){t=String(e)}
    return e.stack&&e.message&&!e.stack.includes(e.message)?e.message+'\n'+t:t},
  // ou : ce que l'application faisait. Une erreur déjà notée compte une fois de plus, et une rafale (une erreur par image) une fois par seconde.
  noter(ou,e,quand=Date.now()){console.error(ou,e);
    const t=((e&&e.code?e.code+' : ':'')+this.texte(e)).slice(0,12000),l=[...this.etat.l],k=l.findIndex(z=>z.ou===ou&&z.t===t&&z.v===this.v),z=k<0?{n:0}:l[k];
    if(quand-z.quand<1000)return;if(k>=0)l.splice(k,1);
    this.garder({l:[{quand,ou,v:this.v,t,n:z.n+1},...l].slice(0,30)})},
  // Pannes qui ont fermé l'application, écrites par Journal.java.
  async reprendre(){try{const{l}=await Native.JournalP.lire();for(const p of l){this.noter('Application fermée',p.t,p.quand);await Native.JournalP.effacer({quand:p.quand})}
    if(l.length){App.modeChanged();App.toast('L’application s’était fermée sur une erreur. Elle est dans Réglages, « Journal des erreurs ».')}}catch(e){console.error('Journal',e)}},
  date:z=>new Date(z.quand).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),
  rapport(l){return[`Workout ${this.v}\n${navigator.userAgent}`,...l.map(z=>`${new Date(z.quand).toISOString()} · ${z.ou}${z.v?` · version ${z.v}`:''}${z.n>1?` · ${z.n} fois`:''}\n${z.t}`)].join('\n\n')}};
addEventListener('error',e=>{const t=e.error||e.message;if(t&&!/^ResizeObserver loop/.test(e.message))Journal.noter('Page',t)}); // Chrome signale ainsi un simple dessin reporté
addEventListener('unhandledrejection',e=>Journal.noter('Page',e.reason));
