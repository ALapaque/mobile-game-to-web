// Refait js/niveaux.js : node tools/niveaux.mjs. Chaque niveau est tiré au sort, résolu, puis choisi selon sa difficulté.
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { CAP, moves, pour, won, solve, full, run } from '../js/regles.js';
const COUNT = 200; let seed;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const colors = l => l === 1 ? 2 : l <= 3 ? 3 : l <= 6 ? 4 : l <= 11 ? 5 : l <= 18 ? 6 : l <= 28 ? 7 : l <= 40 ? 8 : l <= 60 ? 9 : l <= 85 ? 10 : l <= 115 ? 11 : 12;
// Part des parties jouées au hasard, mais sans geste inutile, qui finissent bloquées
function risk(g, locks, tries = 40) { let ko = 0; for (let t = 0; t < tries; t++) { let s = g, n = 0; while (!won(s)) { const m = moves(s, locks); if (!m.length || ++n > 200) { ko++; break; } const k = m[Math.floor(rnd() * Math.min(3, m.length))]; s = pour(s, k.a, k.b, k.k); } } return ko / tries; }
function level(l) {
  seed = 20261230 + l * 7919;                       // chaque niveau a son tirage : ils se calculent en parallèle
  const rest = l > 10 && l % 10 === 1, n = Math.max(2, colors(l) - (rest ? 2 : 0)), kind = rest ? '' : l >= 12 && l % 5 === 2 ? 'mystere' : l >= 20 && l % 5 === 0 ? 'couvert' : '';
  const want = l < 4 ? 0 : Math.min(.96, .15 + l / 170) * (rest ? .5 : 1); let best;
  for (let t = 0; t < 24; t++) {
    const pool = mix(Array.from({ length: n * CAP }, (_, i) => 'abcdefghijkl'[Math.floor(i / CAP)])), g = [];
    for (let i = 0; i < n; i++) g.push(pool.slice(i * CAP, i * CAP + CAP).join(''));
    if (g.some(v => full(v) || (l > 3 && run(v) > 2))) { continue; }
    g.push(''); if (l > 1) g.push('');
    let locks = null; if (kind === 'couvert') { locks = g.map(() => 0); const c = n > 9 ? 2 : 1; for (let i = 0; i < c; i++) locks[Math.floor(i * n / 2 + rnd() * n / 2)] = i + 1; }
    const s = solve(g, locks, 4000); if (!s) continue;
    const r = risk(g, locks), d = Math.abs(r - want); if (!best || d < best.d) best = { g, locks, r, d, s: s.length };
  }
  if (!best) throw new Error('niveau ' + l);
  // Suffixes : * = couches cachées sous le dessus, un chiffre = verre couvert jusqu'à ce nombre de verres servis
  return { text: best.g.map((v, i) => v + (kind === 'mystere' && v ? '*' : '') + (best.locks?.[i] || '')).join('|'), stat: [l, n, kind, best.r.toFixed(2), best.s].join(' ') };
}
if (!isMainThread) { for (let l = workerData.from; l <= COUNT; l += workerData.step) parentPort.postMessage([l, level(l)]); }
else {
  const step = availableParallelism(), all = [];
  await Promise.all(Array.from({ length: step }, (_, i) => new Promise((ok, ko) => new Worker(new URL(import.meta.url), { workerData: { from: i + 1, step } }).on('message', ([l, r]) => { all[l - 1] = r; }).on('error', ko).on('exit', ok))));
  fs.writeFileSync(new URL('../js/niveaux.js', import.meta.url), `// Écrit par tools/niveaux.mjs. Verres séparés par |, du fond vers le haut.\nexport const LEVELS = \`\n${all.map(r => r.text).join('\n')}\n\`.trim().split('\\n');\n`);
  console.log(all.filter((_, i) => i % 9 === 0 || i < 12).map(r => r.stat).join('\n'));
}
