// Refait js/niveaux.js : node tools/niveaux.mjs. Avec --verifier, contrôle seulement les niveaux existants.
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { start, solve, near, dir, norm, pos, train, leave, moves, canTurn, EGG } from '../js/regles.js';
const out = new URL('../js/niveaux.js', import.meta.url), COUNT = 120;
let seed = 7; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const int = n => Math.floor(rnd() * n), pick = a => a[int(a.length)], dist = (a, b) => Math.abs(norm(a - b));

export function faults(L) {
  const S = start(L), bad = [];
  L.r.forEach((r, i) => {
    const held = L.a.flatMap(([, h], k) => h === i ? [S.at[k]] : []), own = L.a.flatMap(([o, h]) => o === i ? [dir(L.r[o], L.r[h])] : []);
    if (!held.length && !own.length) bad.push(`${i} sans attache`);
    if (!!held.length !== !!r.g?.length) bad.push(`${i} : ouverture sans attache, ou l'inverse`);
    for (const g of r.g || []) for (const a of [...held, ...own]) if (dist(g, a) < 59) bad.push(`${i} : ouverture sur une attache`);
    for (const e of r.e || []) { for (const a of [...held, ...own]) if (dist(e, a) < EGG + 1) bad.push(`${i} : œuf sur une attache`); for (const g of r.g) if (dist(e, g) < 74) bad.push(`${i} : œuf sur la tête`); }
    if (!train(S, i)) bad.push('roues coincées');
    if (r.c && !S.mesh[i].length) bad.push('roue seule');
  });
  for (const [o, h] of L.a) { if (!near(L.r[o], L.r[h])) bad.push('attache trop longue'); if (L.r[o].c && L.r[h].c) bad.push('attache entre deux roues'); }
  if (bad.length) return bad;
  if (leave(S).length) bad.push('départ libre'); if (!solve(L).ok) bad.push('sans solution');
  return bad;
}
function make(l) {
  const f = Math.min(1, l / 85), hard = l > 12 && l % 5 === 0, easy = l % 10 === 1;
  const n = Math.round(4 + 13 * f ** .75 + (hard ? 1 : 0) - (easy ? 2 : 0)), cols = n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = n <= 5 ? 3 : n <= 9 ? 4 : 5;
  const cells = [{ x: int(cols), y: int(rows) }];
  while (cells.length < n) { const free = []; for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) { const c = { x, y }; if (!cells.some(q => q.x === x && q.y === y) && cells.some(q => near(q, c))) free.push(c); } if (!free.length) return; cells.push(pick(free)); }
  const r = cells.map(c => ({ ...c })), rank = r.map(rnd);
  // Ordre voulu : souvent le long d'un chemin, pour de longues chaînes à remonter
  if (rnd() < .6) { const seen = [0]; rank[0] = 0; for (let i = 0; i < seen.length; i++) for (const j of r.keys()) if (!seen.includes(j) && near(r[seen[i]], r[j])) { rank[j] = rank[seen[i]] + .3 + rnd(); seen.splice(i + 1 + int(seen.length - i), 0, j); } }
  if (l >= 24 && rnd() < .3 + f * .5) for (let k = 0; k < (l > 50 ? 2 : 1); k++) { const i = int(n), nb = [...r.keys()].filter(j => j !== i && near(r[i], r[j])); if (nb.length) r[i].c = r[pick(nb)].c = 1; }
  const a = [], p = .5 + .25 * rnd(); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (near(r[i], r[j]) && !(r[i].c && r[j].c) && rnd() < p) a.push(rank[i] > rank[j] ? [i, j] : [j, i]);
  // D'un seul tenant (attaches ou roues)
  const seen = new Set([0]); for (const i of seen) for (const j of r.keys()) if (a.some(c => c.includes(i) && c.includes(j)) || (r[i].c && r[j].c && near(r[i], r[j]))) seen.add(j); if (seen.size < n) return;
  const eggs = l < 13 ? 0 : (l === 13 ? 1 : .12 + f * .4), two = l < 45 ? 0 : .14;
  for (let i = 0; i < n; i++) {
    const at = a.flatMap(([o, h]) => o === i || h === i ? [dir(r[i], r[o === i ? h : o])] : []), held = a.some(c => c[1] === i); if (!held) continue;
    const ok = g => at.every(d => dist(g, d) >= 59), g = [...Array(24).keys()].map(k => k * 15).filter(ok); if (!g.length) return; r[i].g = [pick(g)];
    if (rnd() < two && ok(r[i].g[0] + 180)) r[i].g.push((r[i].g[0] + 180) % 360);
    if (rnd() < eggs) { const e = [...Array(72).keys()].map(k => k * 5).filter(e => at.every(d => dist(e, d) >= EGG + 1) && r[i].g.every(g => dist(e, g) >= 74)); if (e.length) r[i].e = [pick(e)]; }
  }
  if (l >= 34 && rnd() < .55) for (let k = 0; k < 1 + (l > 70); k++) { const i = int(n); if (!r[i].z && !r[i].c) r[i].z = 1 + int(Math.ceil(n / 2)); }
  return { r, a };
}
const has = { egg: L => L.r.some(r => r.e), cog: L => L.r.some(r => r.c), nap: L => L.r.some(r => r.z), two: L => L.r.some(r => r.g?.length > 1) }, FIRST = { 13: 'egg', 24: 'cog', 34: 'nap', 45: 'two' };
// Dur : peu d'anneaux jouables parmi beaucoup, et des œufs qui imposent le sens
const score = L => { const s = solve(L), S = start(L), free = L.r.filter((_, i) => canTurn(S, i)).length; return s.n * .5 + (L.r.length - free) * .5 - s.choice * 2.2 + s.forced * .3 + L.r.filter(r => r.e).length * .6 + L.r.filter(r => r.c || r.z).length * .35 - Math.max(0, L.r.filter(r => !r.g).length - L.r.length * .3) * 1.5; };
if (process.argv.includes('--verifier')) {
  const { LEVELS } = await import('../js/niveaux.js'); let bad = 0; LEVELS.forEach((L, i) => { const f = faults(L); if (f.length) { bad++; console.log(i + 1, f); } }); console.log(`${LEVELS.length} niveaux, ${bad} en défaut`); process.exit(bad ? 1 : 0);
}
const LEVELS = [
  { r: [{ x: 0, y: 0, g: [330] }, { x: 0, y: 1 }], a: [[1, 0]] },
  { r: [{ x: 0, y: 0, g: [210] }, { x: 0, y: 1 }, { x: 1, y: 1, g: [60] }], a: [[1, 0], [1, 2]] },
  { r: [{ x: 0, y: 0, g: [180] }, { x: 0, y: 1, g: [180] }, { x: 0, y: 2 }], a: [[1, 0], [2, 1]] },
];
function best(l) {
  seed = l * 7919; const pool = [], want = l % 10 === 1 ? .3 : l > 12 && l % 5 === 0 ? .98 : .55 + .3 * Math.min(1, l / 85), size = 60;
  while (pool.length < size) { const L = make(l); if (!L || (FIRST[l] && !has[FIRST[l]](L)) || faults(L).length) continue; pool.push([score(L), L]); }
  pool.sort((a, b) => a[0] - b[0]); return pool[Math.floor(want * (size - 1))][1];
}
if (!isMainThread) { for (let l = 4 + workerData.k; l <= COUNT; l += workerData.n) parentPort.postMessage([l, best(l)]); }
else {
const n = availableParallelism();
await Promise.all([...Array(n).keys()].map(k => new Promise((ok, ko) => { const w = new Worker(new URL(import.meta.url), { workerData: { k, n } }); w.on('message', ([l, L]) => { LEVELS[l - 1] = L; }); w.on('error', ko); w.on('exit', ok); })));
writeFileSync(out, `// Écrit par tools/niveaux.mjs, ne pas modifier à la main.\nexport const LEVELS = [\n${LEVELS.map(L => `  ${JSON.stringify(L).replace(/"/g, '')},`).join('\n')}\n];\n`);
LEVELS.forEach((L, i) => { if (i % 6 === 0 || FIRST[i + 1]) { const s = solve(L); console.log(i + 1, 'anneaux', L.r.length, 'attaches', L.a.length, 'gestes', s.n, 'choix', s.choice.toFixed(1), 'fermés', L.r.filter(r => !r.g).length); } });
}
