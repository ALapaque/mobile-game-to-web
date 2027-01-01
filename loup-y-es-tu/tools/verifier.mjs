// Vérifie les nouvelles histoires, leur voix et les durées dont se sert le serveur : node loup-y-es-tu/tools/verifier.mjs   Les parties se vérifient avec tools/essai.mjs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CONTES, NOUVEAUX, propre, repliques, scene, toutes } from '../js/recits.js';
import { PAPIERS } from '../js/papiers.js';
import DUREES from '../js/durees.js';
const ici = f => new URL('../' + f, import.meta.url), chez = f => new URL('../../entre-chien-et-loup/' + f, import.meta.url), lit = f => JSON.parse(readFileSync(f)), rep = repliques(), idx = lit(ici('voix/index.json')), ancien = lit(chez('voix/index.json')), taille = statSync(ici('voix/voix.bin')).size;
assert.equal(new Set(CONTES.map(c => c.id)).size, CONTES.length); for (const c of NOUVEAUX) assert.ok(c.intro.length === 3 && c.nuits.length === 4 && c.aubes.length === 4 && c.village && c.loups && PAPIERS[c.id], c.id);
for (const [k, t] of Object.entries(toutes())) for (const [son] of Object.values(scene(t).sons)) assert.ok(existsSync(ici(`sounds/${son}.mp3`)) || existsSync(chez(`sounds/${son}.mp3`)), `son absent : ${son} (${k})`);
for (const [k, t] of Object.entries(rep)) {
  const v = idx[k], { phrases, sons } = scene(t); assert.equal(phrases.join(' '), propre(t), 'phrases perdues dans ' + k); assert.ok(!ancien[k], 'clé déjà prise : ' + k); assert.ok(v, 'pas de voix pour ' + k);
  assert.equal(v[3], createHash('sha1').update('C ' + propre(t)).digest('hex').slice(0, 8), 'voix à refaire pour ' + k); assert.ok(v[0] + v[1] <= taille && v[2] > .25, k); if (Object.keys(sons).length || v[4]) assert.ok(v[4]?.length === phrases.length - 1 && v[4].every((x, i) => x > (v[4][i - 1] || 0) && x < v[2]) || phrases.length === 1, 'phrases non séparées : ' + k);
}
assert.ok(Object.keys(idx).every(k => rep[k]), 'voix en trop'); for (const [k, v] of Object.entries({ ...ancien, ...idx })) assert.equal(DUREES[k], v[2], `durée périmée pour ${k} : relancer tools/durees.mjs`);
console.log(Object.keys(rep).length, 'répliques en place,', CONTES.length, 'histoires, durées à jour.');
