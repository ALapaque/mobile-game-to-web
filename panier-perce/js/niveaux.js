// Fabrique les niveaux à partir de leur numéro : les mêmes pour tous, sans fin.
import { W, RIM, shoot } from './regles.js';
const TAU = Math.PI * 2;
export const rng = seed => { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/** Ce qui arrive au fil des niveaux : [niveau, clé, annonce]. */
export const NEWS = [
  [1, 'tir', 'Tire en arrière, vise, lâche'],
  [2, 'plume', 'Ramasse les plumes en vol'],
  [4, 'x', 'Ce panier se promène'],
  [7, 'planche', 'Joue avec la planche'],
  [11, 'barre', 'Passe autour de la barre'],
  [15, 'y', 'Celui-ci monte et descend'],
  [19, 'perce', 'Filet percé : repars en moins de 4 secondes'],
  [25, 'tourne', 'La barre tourne, attends ton moment'],
];
const has = (level, k) => level >= NEWS.find(n => n[1] === k)[0];

/** Part des tirs qui réussissent, sur une grille d'angles et de forces. */
export function ease(hoops, bars, i, t0, fine = 1) {
  const at = hoops[i], to = hoops[i + 1], side = Math.sign(to.x - at.x) || 1, near = hoops.slice(Math.max(0, i - 1), i + 3), wall = bars.filter(o => o.y < at.y + 90 && o.y > to.y - 250); let ok = 0, all = 0;
  for (let a = -.5; a <= 1.05; a += .06 / fine) for (let p = .3; p <= 1.001; p += .07 / fine) { all++; if (shoot(near, wall, i, a * side, p, t0) === i + 1) ok++; }
  return ok / all;
}
// Un panier de plus, posé au-dessus du dernier. lv règle la difficulté et ce qui peut apparaître.
function next(rnd, hoops, bars, lv, force) {
  const last = hoops.at(-1), i = hoops.length, hard = Math.min(1, lv / 60);
  const side = last.x < W / 2 ? 1 : -1, reach = 95 + rnd() * (90 + 60 * hard);
  const h = { i, x: Math.min(W - 62, Math.max(62, last.x + side * reach)), y: last.y - (150 + rnd() * (60 + 55 * hard)) };
  const roll = rnd(), can = k => has(lv, k), want = k => force === k || (!force && can(k));
  if (want('x') && (force || roll < .16 + .12 * hard)) { h.move = 'x'; h.amp = 38 + 34 * rnd() * (.5 + hard); h.x = Math.min(W - 52 - h.amp, Math.max(52 + h.amp, h.x)); }
  else if (want('y') && (force || roll < .3 + .2 * hard)) { h.move = 'y'; h.amp = 26 + 22 * rnd(); }
  else if (want('planche') && (force || roll < .55)) { h.board = side; h.x = side > 0 ? Math.min(h.x, W - 66) : Math.max(h.x, 66); }
  if (h.move) { h.period = 3.6 - 1.1 * hard * rnd(); h.phase = rnd() * TAU; }
  if (can('perce') && !h.move && (force === 'perce' || (!force && rnd() < .12 + .1 * hard))) h.leak = true;
  const put = [...hoops, h];
  if ((force === 'barre' || force === 'tourne' || (!force && !last.move && can('barre') && rnd() < .2 + .22 * hard))) {
    for (let k = 0; k < 8; k++) {
      const turn = force === 'tourne' || (force !== 'barre' && can('tourne') && rnd() < .4);
      const o = { x: (last.x + h.x) / 2 + (rnd() - .5) * 90, y: (last.y + h.y) / 2 - 10 - rnd() * 30, half: turn ? 34 : 26 + rnd() * 14, a: turn ? rnd() * TAU : (rnd() - .5) * 1.5, turn: turn ? (rnd() < .5 ? 1 : -1) * (1.3 + .9 * hard) : 0 };
      if ([last, h].some(q => Math.hypot(q.x - o.x, q.y - o.y) < o.half + RIM + 30)) continue;
      if ([0, .9, 1.9].every(t => ease(put, [...bars, o], i - 1, t) > .049)) { bars.push(o); break; }
    }
  }
  h.ease = Math.max(...(h.move || last.move ? [0, .8, 1.6, 2.4] : [0]).map(t => ease(put, bars, i - 1, t)));
  return h;
}
function add(rnd, hoops, bars, lv, force) {
  for (let k = 0; ; k++) { const n = bars.length, h = next(rnd, hoops, bars, k > 8 ? 1 : lv, k > 8 ? null : force); if (h.ease > .034 || k > 20) { hoops.push(h); return; } bars.length = n; }
}
// Des plumes sur une trajectoire qui marche
function feathers(rnd, hoops, bars, i, n) {
  const a = hoops[i], b = hoops[i + 1], out = []; for (let k = 1; k <= n; k++) { const u = k / (n + 1); out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - 95 * Math.sin(u * Math.PI * .9) - 26, hop: i }); } return out;
}
export const PER = 10, LEVELS = 200;
/** Un niveau : paniers, barres, plumes. Le dernier panier est doré. grow(i) fabrique la suite jusqu'au panier i, au fil de la partie. */
export function level(n) {
  const rnd = rng(n * 7 + 3), lv = n, hoops = [{ i: 0, x: n % 2 ? 110 : 290, y: 0 }], bars = [], plumes = [], count = n < 3 ? 5 : Math.min(12, 6 + Math.floor(n / 6)), news = NEWS.find(q => q[0] === n)?.[1];
  const g = { n, hoops, bars, plumes, count };
  g.grow = to => { while (hoops.length <= Math.min(to, count)) { const i = hoops.length, f = news && news !== 'tir' && news !== 'plume' && (i === 2 || i === 4) ? news : null; add(rnd, hoops, bars, lv, f); if (n > 1 && (i === 2 || rnd() < .3)) plumes.push(...feathers(rnd, hoops, bars, i - 1, 3)); if (i === count) { delete hoops[i].leak; hoops[i].gold = true; } } };
  g.grow(3); return g;
}
/** Le mode sans fin : on ajoute des paniers au fur et à mesure. */
export function endless(seed) {
  const rnd = rng(seed), g = { n: 0, hoops: [{ i: 0, x: 110, y: 0 }], bars: [], plumes: [], count: Infinity };
  g.grow = to => { while (g.hoops.length <= to) { const i = g.hoops.length; add(rnd, g.hoops, g.bars, 1 + i * 1.1, null); if (rnd() < .3) g.plumes.push(...feathers(rnd, g.hoops, g.bars, i - 1, 3)); } }; g.grow(3); return g;
}
