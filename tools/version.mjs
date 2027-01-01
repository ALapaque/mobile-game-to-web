// Lancé par Vercel à chaque déploiement : inscrit dans sw.js l'empreinte du site et celle de chaque fichier à garder hors ligne.
// Un changement de documentation seul ne modifie rien. Un fichier annoncé dans FILES mais absent arrête le déploiement.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const SKIP = /^(\.|node_modules$|tools$|vercel\.json$|package(-lock)?\.json$)|\.md$/, sha = b => createHash('sha256').update(b).digest('hex').slice(0, 16), all = {};
(function walk(dir) {
  for (const e of readdirSync(dir || '.', { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1))
    if (!SKIP.test(e.name)) e.isDirectory() ? walk(dir + e.name + '/') : all[dir + e.name] = sha(readFileSync(dir + e.name));
})('');
const src = readFileSync('sw.js', 'utf8'), mark = 'const BUILD = null;';
if (!src.includes(mark)) throw new Error('sw.js : repère « ' + mark + ' » introuvable');
const FILES = new Function('self', src + ';return FILES')({ addEventListener() { } }), files = {}, missing = [];
for (const f of FILES) { const h = all[f === './' ? 'index.html' : f.endsWith('/') ? f + 'index.html' : f]; if (h) files[f] = h; else missing.push(f); }
for (const f in all) if (/^bonne-ecole\/lecons\/.+\.js$/.test(f)) files[f] = all[f];   // les leçons : pas besoin de les annoncer dans FILES
// Des centaines de petites leçons : un paquet par matière et par classe, que sw.js déballe. Sinon chaque installation ferait autant de demandes que de leçons.
const paquets = {}; for (const f in files) { const m = f.match(/^bonne-ecole\/lecons\/([^/]+)\/([^/]+)\/.+\.js$/); if (m) (paquets[`bonne-ecole/paquets/${m[1]}-${m[2]}.json`] ??= {})[f] = readFileSync(f, 'utf8'); }
if (missing.length) throw new Error('Fichiers annoncés dans sw.js mais absents : ' + missing.join(', '));
const version = sha(JSON.stringify(all));
mkdirSync('bonne-ecole/paquets', { recursive: true }); for (const p in paquets) writeFileSync(p, JSON.stringify(paquets[p]));
writeFileSync('sw.js', src.replace(mark, () => `const BUILD = ${JSON.stringify({ version, files })};`));
console.log(`Version ${version}, ${Object.keys(files).length} fichiers hors ligne, dont ${Object.values(paquets).reduce((n, p) => n + Object.keys(p).length, 0)} leçons en ${Object.keys(paquets).length} paquets`);
