// Vérifie que chaque action a une solution, et mesure la difficulté : node pied-de-poule/tools/robot.mjs [dernier match] [premier match]
// Pour chaque action, il cherche le meilleur trait, puis le rejoue 40 fois avec une main qui tremble.
import { newAction, camera, project, shot, kick, step, mateOf, relay, R } from '../js/regles.js';
import { action, WIN } from '../js/matchs.js';
const N = +process.argv[2] || 60, FROM = +process.argv[3] || 1, ASP = 390 / 760, HAND = .035; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.0;
function draw(S, g, shake) {           // g : arrivée à l'écran, bosse latérale, lob, durée
  const c = camera(S.from, ASP, mateOf(S)), a = project(c, [S.ball.x, R, S.ball.z]), e = [g.x + gauss() * shake * 2, g.y + gauss() * shake], b = g.b + gauss() * shake * 1.5, l = g.l + gauss() * shake, p = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20, k = Math.sin(t * Math.PI) ; p.push([a[0] + (e[0] - a[0]) * t + b * k, a[1] + (e[1] - a[1]) * t + l * k]); } return shot(c, S.from, p, g.s + gauss() * shake, ASP);
}
function play(a, gs, shake, wait) { const S = newAction(a); for (let k = 0; k < gs.length; k++) { for (let t = 0; t < wait[k]; t += 1 / 60) step(S, 1 / 60); const s = draw(S, gs[k], shake); if (!s) return 'nul'; kick(S, s); while (!S.out && S.k < 5) step(S, 1 / 120); if (S.out === 'passe' && k === 0) { if (gs.length === 1) return 'passe'; relay(S); } else return S.out === 'but' ? S.top ? 'top' : 'but' : S.why; } return 'rien'; }
function guess(a, k) { const S = newAction(a); if (k) relay(S); const c = camera(S.from, ASP, mateOf(S)), m = mateOf(S), t = m ? [m.x + rnd() - .5, R + rnd() * .8, m.z] : [(rnd() * 2 - 1) * 3, .3 + rnd() * 2.1, 0], q = project(c, t); return { x: q[0], y: q[1], b: (rnd() * 2 - 1) * (rnd() < .3 ? .1 : .7), l: (rnd() - .3) * .5, s: .2 + rnd() * .3 }; }
export function measure(a) {
  const want = a.mate ? 2 : 1, wait = [.8, .9], best = []; let pass = null, rate = 0;
  for (let k = 0; k < want; k++) { let top = [-1]; for (let i = 0; i < 260; i++) { const g = guess(a, k), gs = pass ? [pass, g] : [g]; const ok = want === 2 && k === 0 ? ['passe'] : ['but', 'top']; if (!ok.includes(play(a, gs, 0, wait))) continue; let n = 0; for (let j = 0; j < 8; j++) n += ok.includes(play(a, gs, HAND, wait)); if (n > top[0]) top = [n, g]; if (n === 8) break; } if (top[0] < 0) return { rate: 0, k }; if (want === 2 && k === 0) pass = top[1]; best.push(top[1]); }
  let n = 0; const why = {}; for (let j = 0; j < 40; j++) { const o = play(a, best, HAND, wait); n += o === 'but' || o === 'top'; why[o] = (why[o] || 0) + 1; } rate = n / 40; return { rate, why };
}
// un tir tout droit et mou vers le milieu : doit cesser de suffire
const lazy = a => { if (a.mate) return 0; const S = newAction(a), q = project(camera(S.from, ASP), [1.6, 1, 0]); return ['but', 'top'].includes(play(a, [{ x: q[0], y: q[1], b: 0, l: 0, s: .45 }], 0, [.8])) ? 1 : 0; };
let bad = 0; const by = {}; for (let n = FROM; n <= N; n++) { const L = [], z = []; for (let i = 0; i < 5; i++) { const a = action(n, i), r = measure(a); L.push(a.kind[0] + Math.round(r.rate * 100)); z.push(lazy(a)); (by[a.kind] ||= []).push(r.rate); if (r.rate < .25) { bad++; console.log('  trop dur', n, i, a.kind, JSON.stringify(r)); } } if (n < 13 || n % 10 === 0) console.log(`match ${n}`, L.join(' '), ' paresseux', z.reduce((a, b) => a + b), '/5'); }
for (let f = 0; f < 60; f++) { const a = action(1, 0, f), r = measure(a); if (r.rate < .2) { bad++; console.log('  séance trop dure', f, a.kind, JSON.stringify(r)); } }
for (const k in by) console.log(k, 'moyenne', (by[k].reduce((a, b) => a + b) / by[k].length).toFixed(2), 'min', Math.min(...by[k])); console.log(bad ? bad + ' actions à revoir' : 'Tout est jouable'); process.exitCode = bad ? 1 : 0;
