// Une épingle occupe des points d'une grille en 3D : de sa pointe (x, y, z) à sa tête, n pas plus loin dans la direction (dx, dy, dz).
// Les points sont comptés en demi-pas, pour que deux diagonales qui se croisent entre deux points se gênent aussi.
export const head = p => [p.x + p.dx * p.n, p.y + p.dy * p.n, p.z + p.dz * p.n];
export const key = (x, y, z) => ((x + 100) * 256 + y + 100) * 256 + z + 100;
/** Les points occupés par une épingle. */
export const points = p => { const o = []; for (let k = 0; k <= p.n * 2; k++) o.push(key(p.x * 2 + p.dx * k, p.y * 2 + p.dy * k, p.z * 2 + p.dz * k)); return o; };
export const REACH = 72;
/** Les points que la tête traverse en sortant : f(point, pas) ; s'arrête si f rend vrai. */
export function ray(p, f) { const [x, y, z] = head(p); for (let k = 1; k <= REACH; k++) if (f(key(x * 2 + p.dx * k, y * 2 + p.dy * k, z * 2 + p.dz * k), k / 2)) return; }

/** Qui occupe quoi. `solid` : les points pris par le vêtement lui-même. */
function index(lv) { if (!lv.at) { lv.at = new Map(); lv.pins.forEach((p, i) => points(p).forEach(k => lv.at.set(k, i))); lv.sewn = new Map(lv.buttons.map((b, i) => [key(b.x * 2, b.y * 2, b.z * 2), i])); } return lv; }
/** Un bouton qui porte un nombre saute quand ce nombre d'épingles est retiré. */
export const holds = (b, out) => !b.k || out.size < b.k;
/** Premier obstacle devant l'épingle i : { t, pin }, { t, button } ou { t, body }, ou null si la voie est libre. */
export function obstacle(lv, out, i) {
  const { at, sewn, solid } = index(lv); let hit = null;
  ray(lv.pins[i], (k, t) => { const j = at.get(k); if (j != null && j !== i && !out.has(j)) return hit = { t, pin: j }; const b = sewn.get(k); if (b != null && holds(lv.buttons[b], out)) return hit = { t, button: b }; if (solid.has(k)) return hit = { t, body: true }; }); return hit;
}
/** Les épingles qui partent ensemble : une seule, ou deux quand un fil les relie. */
export const group = (lv, i) => lv.pins[i].mate == null ? [i] : [i, lv.pins[i].mate];
export const canGo = (lv, out, i) => !out.has(i) && group(lv, i).every(j => !obstacle(lv, out, j));
export const free = (lv, out) => lv.pins.map((_, i) => i).filter(i => canGo(lv, out, i));
/** L'indice : l'épingle libre qui en débloque le plus. */
export function hint(lv, out) { let best = -1, most = -1; for (const i of free(lv, out)) { const n = free(lv, new Set([...out, ...group(lv, i)])).length; if (n > most) { most = n; best = i; } } return best; }
