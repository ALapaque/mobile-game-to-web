// Vérifie les questions et joue des parties au hasard : node portrait-crache/tools/verifier.mjs
import assert from 'node:assert/strict';
import { THEMES } from '../js/questions.js';
import * as R from '../js/regles.js';
const vues = new Set(), hasard = n => Math.floor(Math.random() * n);
for (const [k, t] of Object.entries(THEMES)) for (const q of t.q) {
  assert.ok(q.length > 8 && q.length <= 80, `${k} : « ${q} » (${q.length})`); assert.ok(!/^qui |[?.]$|'/i.test(q), `${k} : « ${q} »`);
  // « est » ou « sera » suivi d'un participe s'accorderait avec la personne
  assert.ok(!/^(?:s’)?(?:est|sera|serait) \S*(?:é|i|u)(?: |$)/.test(q), `accord : « ${q} »`);
  assert.ok(!vues.has(q), `en double : « ${q} »`); vues.add(q);
}
const total = vues.size, tous = Object.keys(THEMES);
{ // aucune question ne revient avant que toutes soient passées, et jamais deux fois dans une partie
  let vus = []; for (let k = 0; k < total / 8; k++) { const l = R.tirer(tous, vus, 8); assert.equal(new Set(l).size, 8); assert.ok(l.every(q => !vus.includes(q)), 'revient trop tôt'); vus.push(...l); }
  assert.equal(R.tirer(tous, vus, 12).length, 12); assert.equal(R.tirer(['maison'], THEMES.maison.q, 12).length, 12); assert.equal(R.tirer(['table'], [], 1, THEMES.table.q.slice(1))[0], THEMES.table.q[0]);
}
assert.deepEqual(R.elus([0, 1, 2], 3), []); assert.deepEqual(R.elus([1, 1, 2], 3), [1]); assert.deepEqual(R.elus([1, 1, 2, 2], 4), [1, 2]);
{ const p = R.creer(3, ['a']); [0, 0, 1].forEach(v => R.voter(p, v)); assert.equal(p.phase, 'crache'); R.clore(p); assert.deepEqual(R.points(p), [2, 1, 0]); }
let sans = 0, salles = 0;
for (let n = R.MIN; n <= R.MAX; n++) for (let e = 0; e < 200; e++) {
  const p = R.creer(n, R.tirer(tous, [], 5));
  while (p.phase !== 'fin') {
    const votes = new Set();
    while (p.phase === 'question' || p.phase === 'passe') { const v = R.votant(p); assert.ok(!votes.has(v)); votes.add(v); R.voter(p, hasard(n)); }
    assert.equal(votes.size, n); assert.deepEqual([...p.tirs].sort(), [...p.votes].sort()); const s = R.elus(p.votes, n); if (s.length) assert.ok(s.includes(p.tirs.at(-1))); else sans++;
    salles++; R.clore(p); R.suivante(p);
  }
  assert.equal(p.salles.length, 5); assert.ok(R.points(p).every(x => x >= 0 && x <= 10));
}
console.log(`${total} questions, règles bonnes. Votes au hasard : ${Math.round(100 * sans / salles)} % sans majorité.`);
