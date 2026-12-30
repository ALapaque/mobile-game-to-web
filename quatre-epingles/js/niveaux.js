// Les niveaux sont fabriqués à la volée, toujours les mêmes pour un numéro donné, et toujours faisables.
import { ahead, aheadPin, touch, free, group } from './regles.js';
import { GARMENTS, grid } from './patrons.js';

export function dice(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];

/** Ce que contient le niveau l : nombre de vêtements, taille, nouveautés. */
export function plan(l) {
  const k = Math.min(1, (l - 1) / 60), big = l > 5 && l % 10 === 0, rest = l > 10 && l % 10 === 1;
  const parts = l < 6 || big ? 1 : l < 25 ? 1 + (l % 2) : rest ? 1 : 2 + (l % 5 === 4 ? 1 : 0);
  const size = l === 1 ? 6 : l < 4 ? 7 : l < 5 ? 8 : big ? 12 : Math.round(9 + 2 * k + (l % 3 === 0 ? 1 : 0));
  return { parts, size: Math.min(12, size), long: big ? 6 : l < 3 ? 3 : 4.6, buttons: l < 5 ? 0 : l === 5 ? 2 : l % 3 === 0 ? 0 : 1 + l % 3, counted: l === 14 ? 1 : l > 14 && l % 4 < 2 ? 1 + (l > 40 ? 1 : 0) : 0, pairs: l === 9 ? 2 : l > 9 && l % 2 === 0 ? 1 + (l > 30 ? 2 : 1) : 0, goal: rest ? .4 : .45 - .33 * k, big };
}
const garmentOf = (l, part) => l === 1 ? GARMENTS[0] : GARMENTS[(l * 5 + part * 4 + Math.floor(l / 13) * 3 + 9) % GARMENTS.length];

/** Remplit le vêtement d'épingles qui ne se touchent pas. */
function lay(G, P, r, mirror) {
  const has = new Set(G.pts.map(p => p.join())), pins = [], buttons = [], flip = p => ({ ...p, x: G.W - p.x, dx: -p.dx });
  const clear = p => pins.every(q => !touch(p, q)) && buttons.every(b => !touch(p, { x: b.x, y: b.y, dx: 0, dy: 0, n: 0 }));
  const inner = shuffle(G.pts.filter(([x, y]) => DIRS.every(([a, b]) => has.has([x + a, y + b].join()))), r);
  for (const [x, y] of inner) { const left = P.buttons + P.counted - buttons.length; if (left < 1) break; if (buttons.some(b => Math.abs(b.x - x) + Math.abs(b.y - y) < 4)) continue; buttons.push({ x, y, k: buttons.length < P.counted ? -1 : 0 }); }
  for (let pass = 0; pass < 3; pass++) for (const [x, y] of shuffle([...G.pts], r)) {
    const opts = []; for (const [dx, dy] of DIRS) for (let n = 1; n <= P.long && has.has([x + dx * n, y + dy * n].join()); n++) if (n >= 2) opts.push({ x, y, dx, dy, n });
    const want = 2 + r() * (P.long - 2.6); shuffle(opts, r).sort((a, b) => Math.abs(a.n - want) - Math.abs(b.n - want));
    for (const p of opts) {
      if (!clear(p)) continue;
      if (mirror) { const q = flip(p), [hx, hy] = [p.x + p.dx * p.n, p.y + p.dy * p.n]; if (q.x === hx && q.y === hy || (p.dx === 0 && q.x === p.x)) { pins.push(p); break; } if (touch(p, q) || !clear(q)) continue; pins.push(p, q); break; }
      pins.push(p); break;
    }
  }
  return { pins, buttons };
}
const turn = p => ({ ...p, x: p.x + p.dx * p.n, y: p.y + p.dy * p.n, dx: -p.dx, dy: -p.dy });

/** Bouche les trous : une épingle de plus se glisse dans l'ordre de sortie, après celles qui la gênent et avant celles qu'elle gêne. */
function fill(out, buttons, P, r, G) {
  const has = new Set(G.pts.map(p => p.join())), opts = []; for (const [x, y] of G.pts) for (const [dx, dy] of DIRS) for (let n = 1; n <= P.long && has.has([x + dx * n, y + dy * n].join()); n++) if (n >= 2) opts.push({ x, y, dx, dy, n, v: r() });
  for (const { v, ...p } of opts.sort((a, b) => b.v - a.v)) {
    if (buttons.some(b => ahead(p, b.x, b.y) < Infinity || touch(p, { x: b.x, y: b.y, dx: 0, dy: 0, n: 0 })) || out.some(q => touch(p, q))) continue;
    let lo = -1, hi = out.length; out.forEach((q, i) => { if (aheadPin(p, q) < Infinity) lo = Math.max(lo, i); if (aheadPin(q, p) < Infinity) hi = Math.min(hi, i); });
    if (lo >= 0 && out[lo].mate > lo) lo = out[lo].mate; if (hi < out.length && out[hi].mate != null && out[hi].mate < hi) hi--;
    if (lo >= hi || (lo < 0 && r() < .75)) continue;
    const at = lo + 1; out.splice(at, 0, { ...p, mate: null }); out.forEach((q, i) => { if (i !== at && q.mate != null && q.mate >= at) q.mate++; });
  }
}

/** Retire les épingles une à une et place chaque tête du côté libre à cet instant : cet ordre est une solution. */
function orient({ pins, buttons }, P, r, bite, G) {
  const N = pins.length, way = pins.map(p => [p, turn(p)]), left = new Set(pins.keys()), when = pins.map(() => -1), out = [], pairs = []; let gone = 0;
  const block = way.map((w, i) => w.map(p => ({ pins: pins.flatMap((q, j) => j !== i && aheadPin(p, q) < Infinity ? [j] : []), buttons: buttons.flatMap((b, j) => ahead(p, b.x, b.y) < Infinity ? [j] : []) })));
  const opens = b => b.pins.every(j => !left.has(j)) && b.buttons.every(j => buttons[j].k > 0);
  const every = Math.max(3, Math.floor(N * .5 / (P.pairs + 1)));
  while (left.size) {
    const can = []; for (const i of left) for (const s of [0, 1]) { const b = block[i][s]; if (opens(b)) can.push({ i, s, v: bite * (Math.min(4, b.pins.length) * .5 + (b.buttons.length ? 1.5 : 0) + (b.pins.length ? 2.5 * Math.max(...b.pins.map(j => when[j])) / (gone || 1) : -3)) + r() * 2 }); }
    if (!can.length) { const b = gone >= 4 && buttons.find(b => b.k < 0); if (b) b.k = gone; else { const l = [...left]; left.delete(l[Math.floor(r() * l.length)]); } continue; }
    can.sort((a, b) => b.v - a.v); const go = [can[0]];
    if (pairs.length < P.pairs && gone >= (pairs.length + 1) * every) { const mid = c => [2 * pins[c.i].x + pins[c.i].dx * pins[c.i].n, 2 * pins[c.i].y + pins[c.i].dy * pins[c.i].n], [ax, ay] = mid(can[0]), far = c => { const [x, y] = mid(c); return (x - ax) ** 2 + (y - ay) ** 2; }, m = can.filter(c => c.i !== can[0].i).sort((a, b) => far(a) - far(b))[0]; if (m) { go.push(m); pairs.push(1); } }
    go.forEach(({ i, s }, q) => { left.delete(i); when[i] = gone; out.push({ ...way[i][s], mate: go.length > 1 ? out.length + (q ? -1 : 1) : null }); }); gone += go.length;
  }
  fill(out, buttons, P, r, G);
  for (const b of buttons) if (b.k < 0) b.k = Math.max(4, Math.floor(gone * .6));
  // les numéros ne doivent pas trahir l'ordre
  const order = shuffle([...out.keys()], r), at = []; order.forEach((o, i) => { at[o] = i; });
  return { pins: order.map(o => ({ ...out[o], mate: out[o].mate == null ? null : at[out[o].mate] })), buttons, sol: out.map((_, o) => at[o]) };
}
const cache = new Map();
/** Le vêtement `part` du niveau l. */
export function level(l, part = 0) {
  const key = l + ':' + part; if (cache.has(key)) return cache.get(key);
  const P = plan(l), g = garmentOf(l, part), G = grid(g, P.size, Math.min(16, Math.round(P.size * 1.35))), r = dice(l * 101 + part * 17 + 3), even = G.pts.every(([x, y]) => G.pts.some(q => q[0] === G.W - x && q[1] === y)); let best = null;
  for (let t = 0; t < 8; t++) {
    const lv = orient(lay(G, P, r, r() < .6 && even), P, r, l < 4 ? .4 : 1, G), n = lv.pins.length, open = free(lv, new Set()).length / Math.max(1, n), score = n * .035 - Math.abs(open - P.goal) * 2; if (!best || score > best.score) best = { ...lv, score, open };
  }
  best = { ...best, garment: g, grid: G, look: Math.floor(dice(l * 7 + part * 31)() * 1e6), P }; if (cache.size > 8) cache.clear(); cache.set(key, best); return best;
}
/** Tous les vêtements finis avant le niveau l, sans fabriquer les épingles. */
export function done(l) { const o = []; for (let k = 1; k < l; k++) for (let p = 0; p < plan(k).parts; p++) o.push({ level: k, part: p, garment: garmentOf(k, p), look: Math.floor(dice(k * 7 + p * 31)() * 1e6) }); return o; }
export { group };
