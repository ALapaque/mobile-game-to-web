// Vérifie les paires de mots et joue des milliers de parties au hasard : node drole-de-mouton/tools/verifier.mjs
import assert from 'node:assert/strict';
import { THEMES } from '../js/mots.js';
import * as R from '../js/regles.js';
const vues = new Map(); let total = 0;
for (const [k, th] of Object.entries(THEMES)) for (const p of th.paires) {
  total++; assert.equal(p.length, 2, p.join('/')); assert.ok(p.every(m => m && m.length <= 22), p.join('/')); assert.notEqual(p[0], p[1]);
  for (const m of p) { if (vues.has(m)) console.log(`« ${m} » est dans deux paires (${vues.get(m)} et ${k})`); vues.set(m, k); }
  assert.ok(R.devine(p[0].toUpperCase(), p) && R.devine('le ' + p[1], [p[1], p[0]]), p.join('/')); assert.ok(!R.devine(p[1], p) && !R.devine(p[0], [p[1], p[0]]), p.join('/'));
}
assert.ok(R.devine('des crepes', ['Crêpe', 'Gaufre'])); assert.ok(R.devine("l'oeuf au plat", ['Œuf au plat', 'Omelette'])); assert.ok(R.devine('framboize', ['Framboise', 'Fraise'])); assert.ok(!R.devine('', ['Thé', 'Café'])); assert.ok(!R.devine('the', ['Café', 'Thé']));
const bilan = {};
for (let n = R.MIN; n <= R.MAX; n++) for (let l = 0; l <= n; l++) for (let r = 0; r <= n; r++) {
  const b = R.borne(n, l, r, l % 2 ? 'loups' : 'renards'); assert.ok(b.loups + b.renards >= 1 && b.loups + b.renards <= R.maxIntrus(n) && b.loups >= 0 && b.renards >= 0);
  for (let e = 0; e < 40; e++) {
    const p = R.creer(n, b.loups, b.renards, ['a', 'b']); assert.equal(p.roles.length, n); assert.notEqual(p.roles[p.debut], 'renard'); assert.equal(R.issue(p), null);
    let g, tours = 0; while (!g) { const o = R.ordre(p); assert.equal(new Set(o).size, R.vivants(p).length); assert.equal(o[0], p.debut); p.morts.push(o[Math.floor(Math.random() * o.length)]); g = R.issue(p); if (!g) R.tourSuivant(p); assert.ok(++tours < n); }
    p.gagne = g; assert.ok(R.gagnants(p).length); bilan[g.camp] = (bilan[g.camp] || 0) + 1;
  }
}
for (let n = R.MIN; n <= R.MAX; n++) { const c = R.conseil(n); assert.deepEqual(R.borne(n, c.loups, c.renards), c); }
const vus = []; for (let i = 0; i < total; i++) { const t = R.tirer(Object.keys(THEMES), vus); assert.ok(!vus.includes(t.cle)); vus.push(t.cle); } const t = R.tirer(Object.keys(THEMES), vus); assert.ok(vus.indexOf(t.cle) < total * .67 + 1);
console.log(`${total} paires, règles bonnes. Votes au hasard :`, bilan);
