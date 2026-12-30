// La physique du ballon et les règles, sans dessin : le jeu et le robot de vérification s'en servent tous les deux.
// Repère : le terrain fait 400 de large, y descend. Un panier est donné par le milieu de son arceau.
export const W = 400, R = 17, RIM = 31, G = 1500, VMAX = 1180, STEP = 1 / 180, DEPTH = 20, LEAK = 4;
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/** Où est un panier à l'instant t. */
export function place(h, t) {
  const s = h.move ? Math.sin(t * TAU / h.period + h.phase) * h.amp : 0;
  return { x: h.x + (h.move === 'x' ? s : 0), y: h.y + (h.move === 'y' ? s : 0) };
}
export const spin = (o, t) => o.a + (o.turn || 0) * t;
/** Vitesse de départ pour un tir : angle (0 = vers le haut, positif à droite) et force de 0 à 1. */
export const launch = (a, p) => { const v = VMAX * (.3 + .7 * clamp(p, 0, 1)); return [Math.sin(a) * v, -Math.cos(a) * v]; };
export const ball = () => ({ x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, from: -1, free: false, touched: false, wall: 0 });

// Rebond sur un point ou un segment épais
function bump(b, ax, ay, bx, by, r, e) {
  const ux = bx - ax, uy = by - ay, l = ux * ux + uy * uy, k = l ? clamp(((b.x - ax) * ux + (b.y - ay) * uy) / l, 0, 1) : 0;
  const nx = b.x - ax - ux * k, ny = b.y - ay - uy * k, m = R + r, q = nx * nx + ny * ny;
  if (q >= m * m || !q) return 0;
  const d = Math.sqrt(q), x = nx / d, y = ny / d, v = b.vx * x + b.vy * y; b.x += x * (m - d); b.y += y * (m - d);
  if (v >= 0) return 0;
  b.vx -= (1 + e) * v * x; b.vy -= (1 + e) * v * y; b.w = clamp((b.vx * -y + b.vy * x) / R * .5, -14, 14);
  return -v;
}
/** Avance d'un pas. hoops : paniers proches { i, ...panier }. Rend { hit, force } ou { in: i } ou null. */
export function step(b, hoops, bars, t) {
  const oy = b.y; b.vy += G * STEP; b.x += b.vx * STEP; b.y += b.vy * STEP; b.a += b.w * STEP;
  let out = null; const say = (hit, force) => { if (force > 40 && (!out || force > out.force)) out = { hit, force }; };
  if (b.x < R || b.x > W - R) { const f = Math.abs(b.vx); b.x = clamp(b.x, R, W - R); b.vx *= -.82; b.w = -b.w * .6; b.wall++; say('mur', f); }
  for (const h of hoops) {
    if (Math.abs(b.y - h.y) > 200) continue;
    const p = place(h, t), dy = b.y - p.y, dx = b.x - p.x;
    if (b.from === h.i && !b.free) { if (dx * dx + dy * dy > 4356 || dy < -R - 6) b.free = true; else continue; }
    if (Math.abs(dy) > 130 || Math.abs(dx) > 120) continue;
    // Le ballon passe l'arceau par le haut : panier
    const was = oy - place(h, t - STEP).y;
    if (was <= 0 && dy >= 0 && Math.abs(dx) < RIM - 5) return { in: h.i };
    let f = Math.max(bump(b, p.x - RIM, p.y, p.x - RIM, p.y, 3, .5), bump(b, p.x + RIM, p.y, p.x + RIM, p.y, 3, .5));
    if (f) { b.touched = true; say('arceau', f); }
    // Par dessous, le filet repousse
    f = Math.max(bump(b, p.x - RIM, p.y + 5, p.x - 17, p.y + 46, 1, .35), bump(b, p.x + RIM, p.y + 5, p.x + 17, p.y + 46, 1, .35), bump(b, p.x - 17, p.y + 46, p.x + 17, p.y + 46, 1, .35));
    if (f) { b.touched = true; say('filet', f); }
    if (h.board) { const s = h.board, x = p.x + s * (RIM + 13); f = bump(b, x, p.y - 74, x, p.y + 6, 4, .6); if (f) say('planche', f); }
  }
  for (const o of bars) {
    if (Math.abs(b.y - o.y) > 90) continue;
    const a = spin(o, t), c = Math.cos(a) * o.half, s = Math.sin(a) * o.half, f = bump(b, o.x - c, o.y - s, o.x + c, o.y + s, 6, .62); if (f) say('barre', f);
  }
  return out;
}
/** Où repose le ballon dans un panier penché de l'angle a. C'est aussi le départ du tir. */
export const rest = (h, t, a = 0) => { const p = place(h, t); return { x: p.x - Math.sin(a) * DEPTH, y: p.y + Math.cos(a) * DEPTH }; };
/** Joue un tir vers le panier visé. Rend le numéro du panier marqué, ou -1. */
export function shoot(hoops, bars, from, a, p, t0) {
  const b = ball(), h = hoops.find(q => q.i === from), to = hoops.find(q => q.i === from + 1), s = rest(h, t0, a); [b.vx, b.vy] = launch(a, p); b.x = s.x; b.y = s.y; b.from = from;
  // Trajectoire libre d'abord : si elle retombe loin du panier, inutile de tout simuler
  const slack = to.move ? to.amp : 0, d = b.vy * b.vy - 2 * G * (s.y - to.y - (to.move === 'y' ? slack : 0)); if (d < 0) return -1;
  let x = b.x + b.vx * (-b.vy + Math.sqrt(d)) / G - R; const span = W - 2 * R; x = ((x % (2 * span)) + 2 * span) % (2 * span); if (x > span) x = 2 * span - x;
  if (Math.abs(x + R - to.x) > RIM + 45 + slack) return -1;
  const near = hoops.filter(q => q.i >= from - 1 && q.i <= from + 2), low = to.y + slack + 60;
  for (let n = 1; n < 700; n++) { const r = step(b, near, bars, t0 + n * STEP); if (r && r.in != null) return r.in; if (b.vy > 0 && b.y > low) return -1; } return -1;
}
