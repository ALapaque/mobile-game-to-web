// Une épingle va de sa pointe (x, y) à sa tête, n pas plus loin dans la direction (dx, dy), sur une grille à 8 directions.
// Sur cette grille, une épingle est soit exactement sur la trajectoire d'une autre, soit nettement à côté : jamais « presque ».
export const head = p => [p.x + p.dx * p.n, p.y + p.dy * p.n];
const cross = (ax, ay, bx, by) => ax * by - ay * bx;

/** Nombre de pas entre la tête de p et l'obstacle allant de (ax, ay) à (bx, by) ; Infinity s'il n'est pas devant. */
export function ahead(p, ax, ay, bx = ax, by = ay) {
  const [hx, hy] = head(p), l = p.dx * p.dx + p.dy * p.dy; ax -= hx; ay -= hy; bx -= hx; by -= hy;
  const ca = cross(p.dx, p.dy, ax, ay), cb = cross(p.dx, p.dy, bx, by); if (ca * cb > 0) return Infinity;
  const ta = (ax * p.dx + ay * p.dy) / l, tb = (bx * p.dx + by * p.dy) / l, t = ca === cb ? Math.min(ta, tb) : ta + (tb - ta) * ca / (ca - cb);
  return t > 1e-9 ? t : Infinity;
}
export const aheadPin = (p, q) => ahead(p, q.x, q.y, ...head(q));

/** Deux segments se touchent-ils ? */
export function touch(p, q) {
  const [px, py] = head(p), [qx, qy] = head(q), side = (ax, ay, bx, by, x, y) => Math.sign(cross(bx - ax, by - ay, x - ax, y - ay));
  const a = side(p.x, p.y, px, py, q.x, q.y), b = side(p.x, p.y, px, py, qx, qy), c = side(q.x, q.y, qx, qy, p.x, p.y), d = side(q.x, q.y, qx, qy, px, py);
  if (!a && !b) return Math.max(Math.min(p.x, px), Math.min(q.x, qx)) <= Math.min(Math.max(p.x, px), Math.max(q.x, qx)) && Math.max(Math.min(p.y, py), Math.min(q.y, qy)) <= Math.min(Math.max(p.y, py), Math.max(q.y, qy));
  return a * b <= 0 && c * d <= 0;
}

/** Un bouton qui porte un nombre saute quand ce nombre d'épingles est retiré. */
export const holds = (b, out) => !b.k || out.size < b.k;

/** Premier obstacle devant l'épingle i : { t, pin } ou { t, button }, ou null si la voie est libre. */
export function obstacle(lv, out, i) {
  const p = lv.pins[i]; let best = null;
  lv.pins.forEach((q, j) => { if (j === i || out.has(j)) return; const t = aheadPin(p, q); if (t < (best?.t ?? Infinity)) best = { t, pin: j }; });
  lv.buttons.forEach((b, j) => { if (!holds(b, out)) return; const t = ahead(p, b.x, b.y); if (t < (best?.t ?? Infinity)) best = { t, button: j }; });
  return best;
}
/** Les épingles qui partent ensemble : une seule, ou deux quand un fil les relie. */
export const group = (lv, i) => lv.pins[i].mate == null ? [i] : [i, lv.pins[i].mate];
export const canGo = (lv, out, i) => !out.has(i) && group(lv, i).every(j => !obstacle(lv, out, j));
export const free = (lv, out) => lv.pins.map((_, i) => i).filter(i => canGo(lv, out, i));

/** L'indice : l'épingle libre qui en débloque le plus. */
export function hint(lv, out) {
  let best = -1, most = -1; for (const i of free(lv, out)) { const n = free(lv, new Set([...out, ...group(lv, i)])).length; if (n > most) { most = n; best = i; } } return best;
}
