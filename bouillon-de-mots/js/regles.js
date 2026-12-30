// Règles : lire un niveau, juger un mot, choisir la case d'un indice.
import { NIVEAUX } from './niveaux.js';
import { MOTS } from './mots.js';
export const TOTAL = NIVEAUX.length, PAR_SOUPE = 10;
export const norm = w => w.replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Après le dernier niveau, ceux du 61e au dernier reviennent. */
export const index = level => level <= TOTAL ? level - 1 : 60 + (level - TOTAL - 1) % (TOTAL - 60);
export function lire(level) {
  const [letters, ...list] = NIVEAUX[index(level)].split(' '), cells = new Map(); let cols = 0, rows = 0;
  const words = list.map(s => { const [mot, p] = s.split('/'), n = norm(mot), x = +p[1], y = +p[2], v = p[0] === 'v'; return { mot, n, cells: [...n].map((ch, i) => { const cx = x + (v ? 0 : i), cy = y + (v ? i : 0), k = cy * 10 + cx; cols = Math.max(cols, cx + 1); rows = Math.max(rows, cy + 1); if (!cells.has(k)) cells.set(k, ch); return k; }) }; });
  return { level, letters, words, cells, cols, rows };
}
let dico; const connu = n => (dico ||= new Map(MOTS.split(' ').map(w => [norm(w), w]))).get(n);
/** Rend { sort: 'trouve' | 'deja' | 'bonus' | 'rate', i, mot }. */
export function juger(N, game, n) {
  const i = N.words.findIndex(w => w.n === n); if (i >= 0) return { sort: game.found.includes(i) ? 'deja' : 'trouve', i, mot: N.words[i].mot };
  const mot = connu(n); return mot ? { sort: game.bonus.includes(n) ? 'deja' : 'bonus', i: -1, mot } : { sort: 'rate', i: -1 };
}
export const vues = (N, game) => { const s = new Set(game.shown); for (const i of game.found) N.words[i].cells.forEach(k => s.add(k)); return s; };
/** Les mots dont toutes les cases sont visibles comptent comme trouvés. */
export const complets = (N, game) => { const s = vues(N, game); return N.words.map((w, i) => i).filter(i => !game.found.includes(i) && N.words[i].cells.every(k => s.has(k))); };
/** La case à dévoiler : celle que le joueur a visée, sinon la première case vide du mot le plus avancé. */
export function indice(N, game, visee) {
  const s = vues(N, game); if (visee != null && N.cells.has(visee) && !s.has(visee)) return visee;
  const reste = N.words.filter((w, i) => !game.found.includes(i)).map(w => ({ vide: w.cells.filter(k => !s.has(k)), w })).sort((a, b) => a.vide.length / a.w.n.length - b.vide.length / b.w.n.length); return reste[0]?.vide[0];
}
