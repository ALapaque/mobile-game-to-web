// Chantiers : un mur de départ symétrique et des carreaux d'or à récupérer. Tout sort du numéro, donc rien à stocker.
import { N, GOLD, COLORS, full } from './regles.js';
const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function site(level) {
  const rnd = seeded(level * 7919 + 13), hard = level % 5 === 0, up = Math.min(1, level / 60);
  const density = level < 3 ? .2 : .24 + up * .16 + (hard ? .07 : 0), kind = Math.floor(rnd() * 4);
  const goal = Math.min(24, 3 + Math.floor(level * .5) + (hard ? 2 : 0)), onWall = Math.min(goal, 3 + Math.floor(up * 7));
  const board = new Array(N * N).fill(0), pal = Array.from({ length: COLORS }, (_, i) => i + 1).sort(() => rnd() - .5);
  // chaque tirage touche les cases symétriques en même temps
  const twins = (x, y) => { const X = N - 1 - x, Y = N - 1 - y; return kind === 0 ? [[x, y], [X, y], [x, Y], [X, Y]] : kind === 1 ? [[x, y], [X, Y]] : kind === 2 ? [[x, y], [X, y]] : [[x, y], [Y, x], [X, Y], [y, X]]; };
  let left = Math.round(N * N * density), guard = 0;
  while (left > 0 && guard++ < 400) {
    const x = Math.floor(rnd() * N), y = Math.floor(rnd() * N), t = twins(x, y).map(([a, b]) => b * N + a); if (board[t[0]]) continue;
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => board[(y + b) * N + x + a] && x + a >= 0 && x + a < N); if (!near && guard > 6 && rnd() < .8) continue;
    const after = full(board, t); if (after.rows.length || after.cols.length) continue;
    const c = pal[Math.floor(Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5))) % 3]; for (const i of t) { if (!board[i]) left--; board[i] = c; }
  }
  const on = board.map((v, i) => v ? i : -1).filter(i => i >= 0).sort(() => rnd() - .5);
  on.slice(0, onWall).forEach(i => { board[i] = GOLD; });
  return { board, goal };
}
