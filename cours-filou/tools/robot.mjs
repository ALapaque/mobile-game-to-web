// Robot qui court pour vérifier que la route laisse toujours un passage : node cours-filou/tools/robot.mjs [courses] [mètres]
import { newRun, step, act } from '../js/sim.js';
const runs = +process.argv[2] || 20, goal = +process.argv[3] || 6000, DT = 1 / 60, ACTS = [null, 'left', 'right', 'up', 'down'];
const copy = G => ({ ...G, on: { ...G.on }, stats: { ...G.stats }, obs: G.obs.filter(o => o.s < G.d + 60).map(o => ({ ...o })), coins: [], items: [], fx: [], next: Infinity });
function alive(G, n) { for (let i = 0; i < n; i++) { step(G, DT); if (G.phase !== 'run') return i; } return n; }
function plan(G, depth) {                             // meilleur temps de survie, un geste tous les 0,2 s
  if (!depth) return [alive(copy(G), 30), null]; let best = [-1, null];
  for (const a of ACTS) { const c = copy(G), chase = c.chase; if (a && act(c, a) === false) continue; let n = alive(c, 12); if (n === 12) { n += plan(c, depth - 1)[0]; if (c.chase > chase) n -= 6; } if (n > best[0]) best = [n, a]; if (n >= 12 * depth + 30) break; }
  return best;
}
let ok = 0; const dead = [];
for (let r = 1; r <= runs; r++) {
  const G = newRun({ seed: r * 7919, learn: r === 1 }); let k = 0;
  while (G.phase === 'run' && G.d < goal) { if (k++ % 6 === 0) { const [, a] = plan(G, 5); if (a) act(G, a); } step(G, DT); G.fx.length = 0; }
  if (G.phase === 'run') ok++; else dead.push(`${Math.round(G.d)} m (${G.by}, course ${r})`);
  if (r === 1) console.log('Course 1 :', JSON.stringify(Object.fromEntries(Object.entries(G.stats).map(([a, b]) => [a, Math.round(b)]))), 'en', Math.round(G.t), 's');
}
console.log(`${ok}/${runs} courses menées à ${goal} m`, dead.join(', '));
