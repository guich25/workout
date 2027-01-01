// Juge la demande de mise à jour vue par le navigateur : « ok », « panne » (GitHub ou le réseau, hors de l'application) ou « defaut » (l'application).
export const ADRESSE = 'https://api.github.com/repos/guich25/workout/releases/latest';
// vu : adresse demandée, statut HTTP reçu, raison d'un blocage par la page, erreur CORS. cas : ce que l'application en a conclu.
export function juger({ url, statut, bloque, cors }, cas) {
  if (url !== ADRESSE || bloque || statut === 404) return 'defaut';
  if (statut === 200) return ['ajour', 'neuve'].includes(cas) ? 'ok' : 'defaut';
  return statut || !cors ? 'panne' : 'defaut';
}
