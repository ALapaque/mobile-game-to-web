// node loup-y-es-tu/tools/durees.mjs   Recopie la durée de chaque réplique dans js/durees.js : le serveur s'en sert pour savoir quand avancer.
import { readFileSync, writeFileSync } from 'node:fs';
const lit = d => JSON.parse(readFileSync(new URL(`../../${d}/voix/index.json`, import.meta.url))), o = {};
for (const d of ['entre-chien-et-loup', 'loup-y-es-tu']) for (const [k, v] of Object.entries(lit(d))) o[k] = v[2];
writeFileSync(new URL('../js/durees.js', import.meta.url), `// Fait par tools/durees.mjs, après chaque enregistrement de la voix.\nexport default ${JSON.stringify(o)};\n`); console.log(Object.keys(o).length, 'durées');
