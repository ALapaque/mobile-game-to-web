// Fabrique js/niveaux.js : node gelees-pressees/tools/niveaux.mjs
// Chaque niveau est résolu par le solveur du jeu avant d'être gardé ; le chrono vient du nombre de glissements de sa solution.
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { SHAPES, solve, grid, fits, FREE, HORIZ, VERT } from '../js/regles.js';
let seed = 20261231 + (workerData?.job ?? 0) * 7919; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const int = n => Math.floor(rnd() * n), any = a => a[int(a.length)], mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Formes par taille : barres, coins, carré, grands coins, T, S, 2×3, croix
const SMALL = [0, 1, 0, 1, 2, 3, 5, 6, 7, 8, 4], BIG = [0, 1, 2, 3, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], HUGE = [...BIG, ...BIG, 25, 26, 27];
function make(p) {
  const { w, h } = p, m = []; for (let i = 0; i < p.walls; i++) { const c = int(w * h); if (!m.includes(c)) m.push(c); }
  const L = { w, h, t: 0, b: [], d: [], m }, S = { w, h, walls: new Set(m), blocks: [] }, colors = mix([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, p.colors);
  for (let fail = 0; fail < 60;) {
    const o = grid(S), free = o.reduce((a, v) => a + !v, 0); if (free <= w * h * p.free || S.blocks.length >= p.max) break;
    const shape = any(p.set), x = int(w), y = int(h); if (!fits(S, o, shape, x, y)) { fail++; continue; }
    S.blocks.push({ id: S.blocks.length, shape, x, y });
  }
  if (S.blocks.length < p.min || S.blocks.length < p.colors) return;
  S.blocks.forEach((b, i) => L.b.push([b.shape, b.x, b.y, i < colors.length ? colors[i] : any(colors), FREE, 0, -1]));
  for (const i of mix(L.b.keys()).slice(0, p.axis)) L.b[i][4] = SHAPES[L.b[i][0]].w > SHAPES[L.b[i][0]].h ? (rnd() < .8 ? HORIZ : VERT) : rnd() < .8 ? VERT : HORIZ;
  for (const i of mix(L.b.keys()).slice(0, p.ice)) L.b[i][5] = 1 + int(Math.min(6, L.b.length - 2));
  for (const i of mix(L.b.keys()).filter(i => SHAPES[L.b[i][0]].cells.length > 2).slice(0, p.core)) L.b[i][6] = any(colors.filter(c => c !== L.b[i][3]));
  // Une porte par couleur, assez large pour toutes les gelées qui doivent y passer
  const used = new Set();
  for (const c of colors) {
    const mine = L.b.filter(b => b[3] === c || b[6] === c), nw = Math.max(...mine.map(b => SHAPES[b[0]].w)), nh = Math.max(...mine.map(b => SHAPES[b[0]].h)); let put = false;
    for (let t = 0; t < 40 && !put; t++) {
      const side = int(4), v = side % 2 === 0; if (mine.some(b => b[4] === (v ? HORIZ : VERT))) continue;
      const len = (v ? nw : nh) + (rnd() < p.wide ? 1 : 0), max = v ? w : h; if (len > max) continue;
      const at = int(max - len + 1), keys = Array.from({ length: len }, (_, k) => `${side},${at + k}`); if (keys.some(k => used.has(k))) continue;
      keys.forEach(k => used.add(k)); L.d.push([side, at, len, c]); put = true;
    }
    if (!put) return;
  }
  const r = solve(L, p.cap); if (!r) return; const layers = L.b.reduce((a, b) => a + 1 + (b[6] >= 0), 0), extra = r.steps.length - layers;
  if (extra < p.extra) return;
  return { L, moves: r.steps.length, deep: r.deep, score: r.steps.length + extra * 1.5 + r.deep * 2 };
}
const HAND = [
  { w: 4, h: 5, b: [[4, 1, 3, 0, 0, 0, -1]], d: [[0, 1, 2, 0]], m: [] },
  { w: 5, h: 5, b: [[2, 1, 1, 2, 0, 0, -1], [3, 2, 2, 4, 0, 0, -1]], d: [[0, 1, 3, 4], [2, 1, 3, 2]], m: [] },
  { w: 5, h: 6, b: [[4, 0, 0, 3, 0, 0, -1], [5, 3, 2, 0, 0, 0, -1], [2, 1, 4, 1, 0, 0, -1]], d: [[0, 3, 2, 0], [2, 0, 2, 3], [1, 4, 2, 1]], m: [] },
];
// Chaque ligne : nombre de niveaux, puis réglages. Une nouveauté à la fois.
const base = { set: BIG, walls: 0, axis: 0, ice: 0, core: 0, wide: .3, extra: 0, cap: 4000, min: 3, max: 14, free: .42 };
const PLAN = [
  [5, { w: 5, h: 6, set: SMALL, colors: 3, min: 4, deep: 2, max: 6, free: .45 }],
  [7, { w: 5, h: 7, set: SMALL, colors: 4, min: 6, free: .4, extra: 1, deep: 3, axis: [0, 2] }],
  [10, { w: 6, h: 7, colors: 4, min: 6, free: .4, extra: 2, deep: 4, axis: [1, 3], walls: [0, 3] }],
  [13, { w: 6, h: 8, colors: 5, min: 7, deep: 4, free: .38, extra: 3, axis: [0, 3], walls: [0, 3], ice: [1, 3] }],
  [17, { w: 6, h: 8, colors: 5, min: 8, deep: 5, free: .37, extra: 4, axis: [0, 3], walls: [0, 3], ice: [0, 3], core: [1, 3] }],
  [25, { w: 7, h: 8, colors: 6, min: 9, deep: 6, free: .36, extra: 5, axis: [0, 4], walls: [0, 4], ice: [0, 4], core: [0, 3], set: HUGE }],
  [40, { w: 7, h: 9, colors: 7, min: 10, deep: 7, free: .35, extra: 6, axis: [0, 4], walls: [0, 5], ice: [0, 4], core: [0, 4], set: HUGE, wide: .2 }],
];
function pool([count, p]) {
  const got = []; while (got.length < count) { const q = { ...base, ...p }; for (const k of ['axis', 'walls', 'ice', 'core']) if (Array.isArray(q[k])) q[k] = q[k][0] + int(q[k][1] - q[k][0] + 1); const r = make(q); if (r && r.deep <= p.deep) got.push(r); }
  return got;
}
if (!isMainThread) parentPort.postMessage(pool(PLAN[workerData.plan].map((v, i) => i ? v : workerData.count)));
else {
// Six candidats par niveau, cherchés en parallèle ; on garde un échantillon régulier, du plus simple au plus dur
const t0 = Date.now(), jobs = PLAN.flatMap(([count], plan) => { const parts = plan < 3 ? 1 : 4; return Array.from({ length: parts }, () => ({ plan, count: Math.ceil(count * 6 / parts) })); }), found = PLAN.map(() => []);
let nextJob = 0; const runner = async () => { while (nextJob < jobs.length) { const job = nextJob++; found[jobs[job].plan][job] = await new Promise((ok, ko) => new Worker(new URL(import.meta.url), { workerData: { ...jobs[job], job } }).once('message', ok).once('error', ko)); } };
await Promise.all([1, 2, 3, 4].map(runner));
const out = HAND.map(L => { const r = solve(L, 4000); if (!r) throw new Error('niveau de départ impossible'); return { L, moves: r.steps.length, deep: r.deep }; });
PLAN.forEach(([count, p], i) => {
  const all = found[i].flat().sort((a, b) => a.score - b.score), got = Array.from({ length: count }, (_, k) => all[Math.floor((.2 + .8 * (k + .5) / count) * all.length)]); out.push(...got);
  console.log(`${p.w}×${p.h} : ${count} niveaux, glissements ${got[0].moves} à ${got.at(-1).moves}, gelées ${Math.min(...got.map(g => g.L.b.length))} à ${Math.max(...got.map(g => g.L.b.length))}, suite la plus longue ${Math.max(...got.map(g => g.deep))}`);
});
out.forEach((o, i) => { o.L.t = Math.round((i < 8 ? 45 + o.moves * 5 : 35 + o.moves * 6) / 5) * 5; });
if (new Set(out.map(o => JSON.stringify(o.L))).size !== out.length) throw new Error('niveaux en double');
writeFileSync(new URL('../js/niveaux.js', import.meta.url), `// Écrit par tools/niveaux.mjs, du plus facile au plus difficile. Format : voir start() dans regles.js.\nexport const LEVELS = [\n${out.map(o => JSON.stringify(o.L)).join(',\n')}\n];\n`);
console.log(out.length, 'niveaux, chrono', out[0].L.t, 'à', Math.max(...out.map(o => o.L.t)), 's,', Math.round((Date.now() - t0) / 1000), 's de calcul');
}
