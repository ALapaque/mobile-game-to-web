// Les niveaux sont fabriqués à la volée, toujours les mêmes pour un numéro donné, et toujours faisables.
import { ray, points, key, free } from './regles.js';
import { GARMENTS, grid } from './patrons.js';

export function dice(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const FLAT = [[1, 0, 0], [0, 1, 0], [1, 1, 0], [1, -1, 0], [0, 0, 1]], AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

/** Ce que contient le niveau l : nombre d'épingles, finesse de la grille, nouveautés. */
export function plan(l) {
  const k = Math.min(1, (l - 1) / 70), big = l > 5 && l % 10 === 0, rest = l > 10 && l % 10 === 1;
  const max = l === 1 ? 7 : l === 2 ? 10 : l === 3 ? 13 : Math.round((16 + 34 * k) * (big ? 1.3 : rest ? .7 : .9 + (l * 7 % 5) * .05));
  return { max, size: l < 8 ? 6 : l < 30 && !big ? 7 : big ? 9 : 8, long: big ? 5 : l < 3 ? 3 : 4, back: l > 1, edge: l > 2, over: l > 5, stand: l < 4 ? 0 : .14, buttons: l < 5 ? 0 : l === 5 ? 2 : l % 3 === 0 ? 0 : 1 + l % 3, counted: l === 14 ? 1 : l > 14 && l % 4 < 2 ? 1 + (l > 40 ? 1 : 0) : 0, pairs: l === 9 ? 2 : l > 9 && l % 2 === 0 ? 1 + (l > 30 ? 2 : 1) : 0, goal: rest ? .4 : .5 - .33 * k, big };
}
const garmentOf = l => l === 1 ? GARMENTS[0] : GARMENTS[(l * 5 + Math.floor(l / 13) * 3 + 9) % GARMENTS.length];
const turn = p => ({ ...p, x: p.x + p.dx * p.n, y: p.y + p.dy * p.n, z: p.z + p.dz * p.n, dx: -p.dx, dy: -p.dy, dz: -p.dz });

/** Tout ce qui peut se poser autour du vêtement : épingles couchées contre le tissu ou piquées dedans. */
function options(G, P, solid) {
  const spots = new Map(), add = (x, y, z) => spots.set(key(x * 2, y * 2, z * 2), [x, y, z]), zs = P.back ? [-2, 2] : [2];
  for (const [x, y] of G.front) for (const z of zs) { add(x, y, z); if (P.over) add(x, y, z * 1.5); }
  if (P.edge) for (const [x, y] of G.side) for (let z = -2; z <= 2; z++) add(x, y, z);
  const flat = [], stand = [], has = (x, y, z) => spots.has(key(x * 2, y * 2, z * 2));
  for (const [x, y, z] of spots.values()) {
    for (const [dx, dy, dz] of FLAT) for (let n = 1; n <= P.long && has(x + dx * n, y + dy * n, z + dz * n); n++) if (n > 1) flat.push({ x, y, z, dx, dy, dz, n });
    if (P.stand && Math.abs(z) < 3) for (const [dx, dy, dz] of AXES) if (solid.has(key((x - dx) * 2, (y - dy) * 2, (z - dz) * 2))) { stand.push({ x, y, z, dx, dy, dz, n: 0, up: true }); if (has(x + dx, y + dy, z + dz)) stand.push({ x, y, z, dx, dy, dz, n: 1, up: true }); }
  }
  return { flat, stand };
}
/** Pose des épingles qui ne se touchent pas. Celles du dessus reposent sur d'autres. */
function lay(G, P, r, opt) {
  const used = new Set(), pins = [], buttons = [], has = new Set(G.front.map(p => p.join())), fits = p => points(p).every(k => !used.has(k)), put = p => { points(p).forEach(k => used.add(k)); pins.push(p); };
  for (const [x, y] of shuffle(G.front.filter(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => has.has([x + a, y + b].join()))), r)) { if (buttons.length >= P.buttons + P.counted) break; const z = P.back && r() < .4 ? -2 : 2; if (buttons.some(b => b.z === z && Math.abs(b.x - x) + Math.abs(b.y - y) < 3)) continue; buttons.push({ x, y, z, k: buttons.length < P.counted ? -1 : 0 }); used.add(key(x * 2, y * 2, z * 2)); }
  const stand = shuffle([...opt.stand], r), goal = Math.round(P.max * 1.12); for (const p of stand) { if (pins.length >= P.max * P.stand) break; if (fits(p)) put(p); }
  const rank = opt.flat.map(p => ({ p, v: r() + (Math.abs(p.z) === 3 && !p.dz ? .6 : 0) + Math.abs(p.n - 2 - r() * 2) * .15 + (Math.abs(p.z) < 2 || p.dz ? .22 : 0) })).sort((a, b) => a.v - b.v);
  for (const { p } of rank) {
    if (pins.length >= goal) break; if (!fits(p)) continue;
    if (Math.abs(p.z) === 3 && !p.dz) { let n = 0; for (let k = 0; k <= p.n; k++) if (used.has(key((p.x + p.dx * k) * 2, (p.y + p.dy * k) * 2, p.z / 3 * 4))) n++; if (n < 2) continue; }
    put(p);
  }
  return { pins, buttons };
}
/** Retire les épingles une à une et place chaque tête du côté libre à cet instant : cet ordre est une solution. */
function orient({ pins, buttons }, P, r, bite, solid) {
  const at = new Map(), sewn = new Map(buttons.map((b, i) => [key(b.x * 2, b.y * 2, b.z * 2), i])), left = new Set(pins.keys()), when = pins.map(() => -1), out = [], way = pins.map(p => p.up ? [p] : [p, turn(p)]); pins.forEach((p, i) => points(p).forEach(k => at.set(k, i)));
  const block = way.map((w, i) => w.map(p => { const o = { pins: new Set(), buttons: new Set(), body: false }; ray(p, k => { const j = at.get(k), b = sewn.get(k); if (j != null && j !== i) o.pins.add(j); if (b != null) o.buttons.add(b); if (solid.has(k)) return o.body = true; }); o.pins = [...o.pins]; o.buttons = [...o.buttons]; return o; }));
  const opens = b => !b.body && b.pins.every(j => !left.has(j)) && b.buttons.every(j => buttons[j].k > 0), every = Math.max(3, Math.floor(pins.length * .5 / (P.pairs + 1))); let gone = 0, pairs = 0;
  while (left.size) {
    const can = []; for (const i of left) block[i].forEach((b, s) => { if (opens(b)) can.push({ i, s, v: bite * (Math.min(4, b.pins.length) * .5 + (b.buttons.length ? 1.5 : 0) + (b.pins.length ? 2.5 * Math.max(...b.pins.map(j => when[j])) / (gone || 1) : -3)) + r() * 2 }); });
    if (!can.length) { const b = gone >= 4 && buttons.find(b => b.k < 0); if (b) b.k = gone; else { const l = [...left]; left.delete(l[Math.floor(r() * l.length)]); } continue; }
    can.sort((a, b) => b.v - a.v); const go = [can[0]];
    if (pairs < P.pairs && gone >= (pairs + 1) * every) { const mid = c => { const p = pins[c.i]; return [2 * p.x + p.dx * p.n, 2 * p.y + p.dy * p.n, 2 * p.z + p.dz * p.n]; }, a = mid(can[0]), far = c => mid(c).reduce((s, v, k) => s + (v - a[k]) ** 2, 0), m = can.filter(c => c.i !== can[0].i && pins[c.i].z * pins[can[0].i].z > 0).sort((a, b) => far(a) - far(b))[0]; if (m) { go.push(m); pairs++; } }
    go.forEach(({ i, s }, q) => { left.delete(i); when[i] = gone; out.push({ ...way[i][s], mate: go.length > 1 ? out.length + (q ? -1 : 1) : null }); }); gone += go.length;
  }
  for (const b of buttons) if (b.k < 0) b.k = Math.max(4, Math.floor(gone * .6));
  // les numéros ne doivent pas trahir l'ordre
  const order = shuffle([...out.keys()], r), to = []; order.forEach((o, i) => { to[o] = i; });
  return { pins: order.map(o => ({ ...out[o], mate: out[o].mate == null ? null : to[out[o].mate] })), buttons, sol: out.map((_, o) => to[o]) };
}
const cache = new Map();
export function level(l) {
  if (cache.has(l)) return cache.get(l);
  const P = plan(l), g = garmentOf(l), G = grid(g, P.size), r = dice(l * 101 + 3), solid = new Set(); for (const [x, y] of G.solid) for (let z = -2; z <= 2; z++) solid.add(key(x * 2, y * 2, z));
  const opt = options(G, P, solid); let best = null;
  for (let t = 0; t < 12; t++) { const lv = { ...orient(lay(G, P, r, opt), P, r, l < 4 ? .4 : 1, solid), solid }, n = lv.pins.length, open = free(lv, new Set()).length / Math.max(1, n), score = Math.min(n, P.max) / P.max * 1.5 - Math.abs(open - P.goal) * 2; if (!best || score > best.score) best = { ...lv, score, open }; }
  best = { ...best, garment: g, grid: G, look: Math.floor(dice(l * 7)() * 1e6), P }; if (cache.size > 8) cache.clear(); cache.set(l, best); return best;
}
/** Tous les vêtements finis avant le niveau l, sans fabriquer les épingles. */
export const done = l => Array.from({ length: l - 1 }, (_, k) => ({ level: k + 1, garment: garmentOf(k + 1), look: Math.floor(dice((k + 1) * 7)() * 1e6) }));
