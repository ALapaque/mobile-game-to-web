// Joue des parties sans affichage pour vérifier la difficulté : node tools/balance.mjs
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { newRun, step, strike, gateGood } from '../js/sim.js';
import { UPGRADES, ROAD, LANES, laneX, laneAt } from '../js/data.js';
const score = (G, g) => ({ add: g.v, mul: G.n * (g.v - 1), div: -G.n / 2, gun: G.n * .8 + 5, dmg: G.n * .22, rate: G.n * .22 })[g.kind];
export function play(L, up, skill = .8) {
  const G = newRun(L, up); let think = 0;
  while (G.t < 240) {
    if ((think -= 1 / 60) < 0) {
      think = .25 + (1 - skill) * .5;
      const g = G.gates.find(g => !g.used && g.z > -26), c = G.crates.find(c => c.z > -30);
      const free = bad => { const at = laneAt(G.x), ok = [...Array(LANES).keys()].filter(i => !bad.includes(i)).sort((a, b) => Math.abs(a - at) - Math.abs(b - at)); return laneX(ok[0] ?? at); };
      const lane = G.hazards.filter(h => h.k === 'lane').sort((a, b) => a.t - b.t), wall = G.walls.filter(w => w.z < 0).sort((a, b) => b.z - a.z), acid = G.hazards.filter(h => h.k !== 'lane' && h.k !== 'bomb' && Math.abs(h.x - G.x) < 2.4 && (h.k !== 'roll' || h.z < 1)).sort((a, b) => a.t - b.t)[0];
      if (lane.length && Math.random() < skill) G.tx = free(lane.filter(h => h.t < lane[0].t + .3).map(h => h.lane));
      else if (wall[0]?.z > -14 && Math.random() < .5 + skill / 2) G.tx = free(wall.filter(w => w.z > wall[0].z - 1).map(w => laneAt(w.x)));
      else if (acid && Math.random() < skill) G.tx = acid.x > .8 || (acid.x > -.8 && G.x < acid.x) ? acid.x - 3 : acid.x + 3;
      else if (g) { const v = o => o.mask ? 0 : score(G, o), row = [...g.row].sort((a, b) => v(b) - v(a)); G.tx = laneX((o => o.to ?? o.lane)(Math.random() < .5 + skill / 2 ? row[0] : row[1])); }
      else if (c) G.tx = c.z > -4 ? free([laneAt(c.x)]) : c.x;
      else if (G.zombies.length) { const near = G.zombies.reduce((a, b) => b.z > a.z ? b : a); G.tx = near.x; }
      else if (G.boss) G.tx = G.boss.x;
      if ((G.boss && G.boss.z > -20) || G.zombies.filter(z => z.z > -14).length > G.n) strike(G);
    }
    step(G, 1 / 60); if (G.boss) G.bossT = G.boss.t; G.fx.length = 0;
    if (G.phase === 'won' || G.phase === 'lost') break;
  }
  return G;
}
// Une campagne : le robot joue, achète, recommence. Chaque campagne tourne dans son propre processus léger.
function campaign(skill, maxL) {
  const up = Object.fromEntries(UPGRADES.map(u => [u.id, 0])), out = {}; let coins = 0, L = 1, t = 0;
  const w = u => u.cost(up[u.id]) * ({ weapon: .4, squad: .7, damage: .7 }[u.id] || 1);
  while (L <= maxL && t++ < 160) {
    const G = play(L, up, skill), o = out[L] ||= { tries: 0, time: 0, n: 0, best: 0 };
    o.tries++; o.time += G.t; if (G.bossT) o.boss = G.bossT; o.best = Math.max(o.best, G.best);
    coins += Math.round(G.coins) + G.reward;
    if (G.phase === 'won') { o.n = G.n; o.lvl = Object.values(up).join('/'); L++; }
    for (;;) { const u = UPGRADES.filter(u => up[u.id] < u.max).sort((a, b) => w(a) - w(b))[0]; if (!u || u.cost(up[u.id]) > coins) break; coins -= u.cost(up[u.id]); up[u.id]++; }
  }
  return { skill, out };
}
if (!isMainThread) { if (workerData?.balance) parentPort.postMessage(campaign(workerData.skill, workerData.maxL)); }
else if (process.argv[1]?.endsWith('balance.mjs')) {
  const maxL = +(process.argv[2] || 20), N = 6, jobs = [.8, .45].flatMap(s => Array(N).fill(s)), all = [];
  const lane = async () => { while (jobs.length) { const skill = jobs.shift(); all.push(await new Promise((ok, ko) => new Worker(new URL(import.meta.url), { workerData: { balance: true, skill, maxL } }).once('message', ok).once('error', ko))); } };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, lane));
  for (const s of [.8, .45]) {
    console.log(`\nhabileté ${s}   niveau: essais / durée / soldats à la fin / pic / améliorations`);
    const runs = all.filter(a => a.skill === s).map(a => a.out), m = (L, k) => { const v = runs.map(r => r[L]).filter(Boolean); return (v.reduce((x, y) => x + y[k], 0) / v.length); };
    for (let L = 1; L <= maxL; L++) if (runs.some(r => r[L])) console.log(String(L).padStart(3), m(L, 'tries').toFixed(1), (m(L, 'time') / m(L, 'tries')).toFixed(0) + 's', m(L, 'n').toFixed(0), 'boss ' + m(L, 'boss').toFixed(0) + 's', m(L, 'best').toFixed(0), runs[0][L]?.lvl || '');
  }
}
