// Copie dans www/vendor les seuls fichiers externes utilisés, pour que l'application marche hors connexion.
import { cpSync, mkdirSync } from 'node:fs';
const m = 'node_modules/', cible = process.argv[2] || 'www/vendor';   // autre dossier : essai de test/dependances.test.mjs
mkdirSync(cible, { recursive: true });
cpSync(m + '@capacitor/core/dist/capacitor.js', cible + '/capacitor.js');
cpSync(m + '@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2', cible + '/archivo.woff2');
cpSync(m + '@fontsource-variable/archivo/LICENSE', cible + '/archivo-LICENSE.txt');
