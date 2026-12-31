// Règles, sans affichage. Tout le monde connaît le mot, sauf le faussaire, qui ne connaît que le thème.
import { THEMES } from './mots.js';
export const MIN = 3, MAX = 10, TOURS = 4;
export const POINTS = { artistes: 2, fuite: 3, mot: 3 };
export const conseil = n => n < 5 ? 3 : 2;
const de = (n, h) => Math.floor(h() * n);
function melange(a, h) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = de(i + 1, h); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Tire un mot jamais vu ; quand tout est vu, on oublie les plus anciens.
export function tirer(themes, vus, h = Math.random) {
  let cles = themes.filter(k => THEMES[k]); if (!cles.length) cles = Object.keys(THEMES);
  const pool = cles.flatMap(theme => THEMES[theme].mots.map(mot => ({ theme, mot })));
  let reste = pool.filter(x => !vus.includes(x.mot));
  if (!reste.length) { const recents = pool.map(x => x.mot).sort((a, b) => vus.lastIndexOf(b) - vus.lastIndexOf(a)).slice(0, Math.floor(pool.length / 3)); reste = pool.filter(x => !recents.includes(x.mot)); }
  return reste[de(reste.length, h)];
}
// Le faussaire et l'ordre sont tirés sans lien entre eux : la place dans le tour n'apprend rien, même la première.
export const creer = (n, tours, { theme, mot }, h = Math.random) => ({ phase: 'voir', i: 0, faux: de(n, h), ordre: melange([...Array(n).keys()], h), theme, mot, tours, traits: [], cible: null, gagne: null });
export const total = p => p.tours * p.ordre.length;
export const complet = p => p.traits.length >= total(p);
export const auTour = p => p.ordre[p.traits.length % p.ordre.length];
export const gain = (p, i) => p.gagne === 'artistes' ? (i === p.faux ? 0 : POINTS.artistes) : p.gagne && i === p.faux ? POINTS[p.gagne] : 0;

/* ---------- les traits : listes [x, y, x, y…] sur une feuille de 1000 × 1200 ---------- */
export const L = 1000, H = 1200, PTS = 1600;
// Enlève les points inutiles (Douglas-Peucker) : l'écart reste sous « e », donc invisible.
export function simplifie(d, e = 1.6) {
  const n = d.length / 2; if (n < 3) return d.map(Math.round); const garde = new Uint8Array(n), pile = [[0, n - 1]]; garde[0] = garde[n - 1] = 1;
  while (pile.length) {
    const [a, b] = pile.pop(), ax = d[2 * a], ay = d[2 * a + 1], bx = d[2 * b] - ax, by = d[2 * b + 1] - ay, l2 = bx * bx + by * by; let max = e * e, k = -1;
    for (let i = a + 1; i < b; i++) { const px = d[2 * i] - ax, py = d[2 * i + 1] - ay, t = l2 ? Math.max(0, Math.min(1, (px * bx + py * by) / l2)) : 0, q = (px - t * bx) ** 2 + (py - t * by) ** 2; if (q > max) { max = q; k = i; } }
    if (k > 0) { garde[k] = 1; pile.push([a, k], [k, b]); }
  }
  const r = []; for (let i = 0; i < n; i++) if (garde[i]) r.push(Math.round(d[2 * i]), Math.round(d[2 * i + 1])); return r;
}
// Le tracé passe par tous les points relevés, le dernier compris : la peinture reste sous le doigt.
export function trace(d) {
  const n = d.length / 2, f = v => Math.round(v * 10) / 10; let s = `M${f(d[0])} ${f(d[1])}`; if (n < 2) return s + 'l.1 0';
  if (n === 2) return s + `L${f(d[2])} ${f(d[3])}`;
  for (let i = 0; i < n - 1; i++) {
    const p = k => { k = Math.max(0, Math.min(n - 1, k)); return [d[2 * k], d[2 * k + 1]]; }, [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    // Tangentes limitées à la longueur du morceau, pour ne jamais faire de boucle dans un angle
    const l = Math.hypot(c[0] - b[0], c[1] - b[1]) / 3, tan = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], m = Math.hypot(x, y) || 1; return [x / m * l, y / m * l]; }, t1 = tan(a, c), t2 = tan(b, e);
    s += `C${f(b[0] + t1[0])} ${f(b[1] + t1[1])} ${f(c[0] - t2[0])} ${f(c[1] - t2[1])} ${f(c[0])} ${f(c[1])}`;
  }
  return s;
}
