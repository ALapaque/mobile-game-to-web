// Vérifie les lieux et joue des milliers de parties au hasard : node taupe-secret/tools/verifier.mjs
import assert from 'node:assert/strict';
import { PAQUETS, LIEUX, QUESTIONS, court } from '../js/lieux.js';
import * as R from '../js/regles.js';
const noms = new Set(), courts = new Set();
for (const l of Object.values(LIEUX)) { assert.equal(l.roles.length, 6, l.id); assert.equal(new Set(l.roles).size, 6, l.id); assert.ok(!noms.has(l.nom)); noms.add(l.nom); const c = court(l.id); assert.ok(c.length <= 15 && !courts.has(c), c); courts.add(c); assert.ok(l.roles.every(r => r.length <= 38), l.id); }
assert.equal(Object.values(PAQUETS).flatMap(p => Object.keys(p.lieux)).length, Object.keys(LIEUX).length); assert.equal(new Set(QUESTIONS).size, QUESTIONS.length);
const taupes = Array(5).fill(0), debuts = Array(5).fill(0), places = Array(16).fill(0); let memes = 0; const T = 60000;
for (let e = 0; e < T; e++) { const p = R.creer(5, { paquets: Object.keys(PAQUETS), duree: 7 }); taupes[p.taupe]++; debuts[p.debut]++; memes += p.taupe === p.debut; places[p.planche.indexOf(p.lieu)]++; }
const egal = (a, n) => a.forEach(v => assert.ok(Math.abs(v / T * n - 1) < .08, a.join(' '))); egal(taupes, 5); egal(debuts, 5); egal(places, 16); assert.ok(Math.abs(memes / T * 5 - 1) < .08);
for (let n = R.MIN; n <= R.MAX; n++) for (const paquets of [['jour'], ['fou', 'vacances'], Object.keys(PAQUETS)]) {
  let vus = [];
  for (let e = 0; e < 200; e++) {
    const p = R.creer(n, { paquets, vus, duree: R.conseil(n) }); assert.ok(!vus.slice(-3).includes(p.lieu)); vus.push(p.lieu);
    assert.equal(p.planche.length, paquets.length > 1 ? 16 : 12); assert.equal(new Set(p.planche).size, p.planche.length); assert.ok(p.planche.includes(p.lieu) && p.planche.every(k => paquets.includes(LIEUX[k].paquet)));
    for (let i = 0; i < n; i++) { p.gagne = R.accuser(p, i); const pts = save => Array.from({ length: n }, (_, j) => R.gain(p, j)); assert.deepEqual(pts(), Array.from({ length: n }, (_, j) => i === p.taupe ? j === p.taupe ? 0 : 1 : j === p.taupe ? 3 : 0)); }
    for (const k of p.planche) assert.equal(R.deviner(p, k).camp, k === p.lieu ? 'taupe' : 'agents');
  }
}
console.log(`${Object.keys(LIEUX).length} lieux, ${QUESTIONS.length} questions, tirages équilibrés, règles bonnes.`);
