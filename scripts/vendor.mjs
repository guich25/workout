// Copie dans www/vendor les seuls fichiers externes utilisés, pour que l'application marche hors connexion.
import { cpSync, mkdirSync } from 'node:fs';
mkdirSync('www/vendor', { recursive: true });
const m = 'node_modules/';
cpSync(m + '@capacitor/core/dist/capacitor.js', 'www/vendor/capacitor.js');
cpSync(m + '@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2', 'www/vendor/archivo.woff2');
cpSync(m + '@fontsource-variable/archivo/LICENSE', 'www/vendor/archivo-LICENSE.txt');
