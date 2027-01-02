// Chemins des valeurs de « avant » absentes ou différentes dans « apres ». Ce que la nouvelle version ajoute est accepté.
export const perdu = (avant, apres, chemin = '') => avant && typeof avant === 'object'
  ? Object.keys(avant).flatMap(k => perdu(avant[k], apres?.[k], chemin ? `${chemin}.${k}` : k))
  : avant === apres ? [] : [chemin];
