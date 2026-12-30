// Vérifie les grilles, avec une recherche exhaustive indépendante de deduce(). node tools/verifier.mjs
import { LEVELS } from '../js/niveaux.js';
import { parse, right, deduce } from '../js/regles.js';
function count(lv) {   // nombre de solutions, arrêt à 2
  const v = lv.cells.map(c => c.open ? null : c.n), left = new Map(); lv.tray.forEach(n => left.set(n, (left.get(n) || 0) + 1)); let found = 0;
  const go = () => {
    let best = null; for (const e of lv.eqs) { const f = e.cells.filter(i => v[i] == null); if (f.length && (!best || f.length < best.length)) best = f; } if (!best) { found++; return; }
    const i = best[0]; for (const [n, q] of left) { if (!q || found > 1) continue; v[i] = n; left.set(n, q - 1); if (lv.eqs.every(e => !e.cells.includes(i) || e.cells.some(c => v[c] == null) || right(e, c => v[c]))) go(); left.set(n, q); v[i] = null; }
  };
  go(); return found;
}
let bad = 0;
LEVELS.forEach((src, k) => {
  const lv = parse(src), seen = {}, err = [];
  if (!lv.eqs.every(e => right(e, i => lv.cells[i].n))) err.push('calcul faux'); if (!deduce(lv)) err.push('pas déductible'); if (count(lv) !== 1) err.push('plusieurs solutions');
  for (const e of lv.eqs) { const m = e.ops.join(''); if (/^[+-][×÷]/.test(m)) err.push('priorités'); for (const i of e.cells) { const id = (e.h ? 'h' : 'v') + i; if (seen[id]) err.push('calculs qui se suivent'); seen[id] = 1; } }
  if (err.length) { bad++; console.log(k + 1, ...err); }
});
console.log(`${LEVELS.length} grilles, ${new Set(LEVELS).size} différentes, ${bad} en défaut`);
