// Fabrique js/niveaux.js : node chats-perches/tools/niveaux.mjs
// Chaque niveau a une solution unique, trouvable par la logique seule (jamais au hasard).
import { writeFileSync } from 'node:fs';
import { read, solve, rate } from '../js/regles.js';
let seed = 20261230; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const any = a => a[Math.floor(rnd() * a.length)];
const around = (i, n) => [i % n && i - 1, i % n < n - 1 && i + 1, i >= n && i - n, i < n * n - n && i + n].filter(j => j !== false && j !== 0 || (j === 0 && (i === 1 || i === n)));
const str = g => g.map(r => String.fromCharCode(97 + r)).join('');
function whole(g, r, n) { const all = g.flatMap((x, i) => x === r ? [i] : []); if (!all.length) return false; const seen = new Set([all[0]]), q = [all[0]]; while (q.length) for (const j of around(q.pop(), n)) if (g[j] === r && !seen.has(j)) { seen.add(j); q.push(j); } return seen.size === all.length; }

function make(n, cap, min) {
  let p; do { p = [...Array(n).keys()].map(v => [rnd(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); } while (p.some((c, r) => r && Math.abs(c - p[r - 1]) < 2));
  const sol = p.map((c, r) => r * n + c), g = Array(n * n).fill(-1), greed = sol.map(() => .15 + rnd() ** 2); sol.forEach((i, r) => { g[i] = r; });
  while (g.includes(-1)) { const e = g.flatMap((r, i) => r < 0 ? [] : around(i, n).filter(j => g[j] < 0).map(j => [j, r])), [j, r] = any(e); if (rnd() < greed[r]) g[j] = r; }
  for (let t = 0; t < 120; t++) {
    const L = read(str(g)), two = solve(L, 2);
    if (two.length === 1) {
      const sizes = Array(n).fill(0); g.forEach(r => sizes[r]++); if (Math.min(...sizes) < min) return null;
      const s = rate(L, cap); return s && { g: str(g), ...s };
    }
    const alt = two.find(s => s.some((i, k) => i !== sol[k])), moves = alt.filter(i => !sol.includes(i)).flatMap(i => around(i, n).filter(j => g[j] !== g[i]).map(j => [i, g[j]]));
    let done = false;
    while (moves.length && !done) { const [i, r] = moves.splice(Math.floor(rnd() * moves.length), 1)[0], old = g[i]; g[i] = r; if (whole(g, old, n)) done = true; else g[i] = old; }
    if (!done) return null;
  }
  return null;
}
// [taille, nombre, technique la plus dure permise, plus petite maison]
const PLAN = [[5, 8, 1, 1], [6, 17, 2, 1], [7, 30, 3, 2], [8, 45, 4, 2], [9, 50, 5, 2]], out = [];
for (const [n, count, cap, min] of PLAN) {
  const pool = new Map(), t0 = Date.now(); while (pool.size < count * 5) { const m = make(n, cap, min); if (m) pool.set(m.g, m); }
  const all = [...pool.values()].sort((a, b) => a.score - b.score);
  const got = Array.from({ length: count }, (_, k) => all[Math.floor((k + .5) / count * all.length)]);
  console.log(`${n}×${n} : ${count} niveaux, difficulté ${got[0].score} à ${got.at(-1).score}, techniques ${[0, 1, 2, 3, 4, 5].map(t => got.filter(g => g.top === t).length)}, ${Date.now() - t0} ms`);
  out.push(...got.map(g => g.g));
}
for (const g of out) if (solve(read(g), 2).length !== 1 || !rate(read(g))) throw new Error('niveau invalide ' + g);
if (new Set(out).size !== out.length) throw new Error('niveaux en double');
writeFileSync(new URL('../js/niveaux.js', import.meta.url), `// Écrit par tools/niveaux.mjs, du plus facile au plus difficile.\nexport const LEVELS = ${JSON.stringify(out).replaceAll(',', ',\n')};\n`);
console.log(out.length, 'niveaux');
