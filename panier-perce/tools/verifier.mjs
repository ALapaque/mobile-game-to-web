// Vérifie que chaque panier de chaque niveau peut être marqué depuis le précédent, et mesure la marge du joueur.
//   node panier-perce/tools/verifier.mjs [nombre de niveaux]   (réparti sur tous les cœurs)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { level, endless, ease, LEVELS } from '../js/niveaux.js';
const best = (g, i) => Math.max(...[0, .7, 1.4, 2.1, 2.8].map(t => ease(g.hoops, g.bars, i, t, 1.3)));
if (!isMainThread) {
  for (const [kind, n] of workerData) {
    const t = performance.now(), g = kind === 'niveau' ? level(n) : endless(n), count = kind === 'niveau' ? g.count : 60; g.grow(count); const ms = performance.now() - t, e = [];
    for (let i = 0; i < count; i++) { e.push(best(g, i)); if (e[i] < .015) parentPort.postMessage({ bad: `${kind} ${n}, panier ${i + 1} : ${e[i].toFixed(3)} ${JSON.stringify(g.hoops[i + 1])}` }); }
    parentPort.postMessage({ kind, n, ms, mean: e.reduce((a, b) => a + b) / count, low: Math.min(...e) });
  }
} else {
  const N = +process.argv[2] || LEVELS, jobs = [...Array(N)].map((_, i) => ['niveau', i + 1]).concat([1, 2, 3, 4].map(s => ['sans fin', s])), cores = availableParallelism(), all = []; let bad = 0;
  await Promise.all([...Array(cores)].map((_, c) => new Promise((ok, ko) => { const w = new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, i) => i % cores === c) }); w.on('message', m => { if (m.bad) { bad++; console.log(m.bad); } else all.push(m); }); w.on('error', ko); w.on('exit', ok); })));
  const pc = v => (100 * v).toFixed(1) + ' %', lv = all.filter(m => m.kind === 'niveau');
  for (let a = 1; a <= N; a += 20) { const b = lv.filter(m => m.n >= a && m.n < a + 20); console.log(`niveaux ${a}-${a + 19} : tirs réussis au hasard ${pc(b.reduce((s, m) => s + m.mean, 0) / b.length)}, panier le plus dur ${pc(Math.min(...b.map(m => m.low)))}`); }
  console.log(`${bad} panier(s) infaisable(s) ; niveau le plus long à fabriquer : ${Math.max(...lv.map(m => m.ms)).toFixed(0)} ms`); process.exitCode = bad ? 1 : 0;
}
