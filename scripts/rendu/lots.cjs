// Partage les images entre machines : node lots.cjs hd/poses.json machine machines [filtre] → une ligne « mouvement images » par lot de huit
const [, , f, j, n, filtre = '.'] = process.argv, L = JSON.parse(require('fs').readFileSync(f, 'utf8')).liste, l = [];
for (const [nom, q] of Object.entries(L)) if (RegExp(filtre).test(nom)) for (let i = 0; i < q.f.length; i += 8) l.push(nom + ' ' + q.f.slice(i, i + 8).map((_, k) => i + k).join());
console.log(l.filter((_, i) => i % n == j).join('\n'));
