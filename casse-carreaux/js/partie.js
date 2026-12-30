// Une partie : la même structure sert au mode sans fin et aux chantiers.
import { N, GOLD, SHAPES, deal, toRows, fits, fitsAnywhere, full, linePoints, CLEAN, GRACE } from './regles.js';
import { site } from './chantiers.js';
export const heat = g => g.start ? Math.min(.7, g.start / 40) : Math.min(1, g.score / 4000);
// S'il n'y a plus assez d'or sur le mur, les pièces en apportent
export function goldPieces(g) {
  let need = g.goal - g.board.filter(v => v === GOLD).length; for (const p of g.tray) if (p && need > 0) { p.g = Math.floor(Math.random() * SHAPES[p.s].cells.length); need--; }
}
export function refill(g) { g.tray = deal(g.board, heat(g)); goldPieces(g); }
export function create(level) {
  const s = level ? site(level) : { board: new Array(N * N).fill(0), goal: 0 }, g = { level: level || 0, board: s.board, goal: s.goal, start: s.goal, tray: [], score: 0, streak: 0, miss: 0 };
  refill(g); return g;
}
export const canPlace = (g, i, x, y) => fits(toRows(g.board), SHAPES[g.tray[i].s], x, y);
export const stuck = g => { const r = toRows(g.board); return g.tray.every(p => !p || !fitsAnywhere(r, SHAPES[p.s])); };
export const cellsOf = (p, x, y) => SHAPES[p.s].cells.map(([a, b]) => (y + b) * N + x + a);
// Pose la pièce et renvoie ce qui s'est passé, pour l'affichage
export function place(g, i, x, y) {
  const p = g.tray[i], put = cellsOf(p, x, y), out = { put, hit: [], gold: 0, color: p.c, rows: [], cols: [], lines: 0, points: 0, clean: false, dealt: false, won: false, lost: false };
  put.forEach((c, k) => { g.board[c] = p.g === k ? GOLD : p.c; }); g.tray[i] = null; g.score += put.length;
  const f = full(g.board), hit = new Set(); f.rows.forEach(r => { for (let k = 0; k < N; k++) hit.add(r * N + k); }); f.cols.forEach(c => { for (let k = 0; k < N; k++) hit.add(k * N + c); });
  out.rows = f.rows; out.cols = f.cols; out.lines = f.rows.length + f.cols.length; for (const c of hit) { if (g.board[c] === GOLD) out.gold++; out.hit.push([c, g.board[c]]); g.board[c] = 0; }
  if (out.lines) { g.streak++; g.miss = 0; out.points = linePoints(out.lines, g.streak); out.clean = !g.board.some(Boolean); if (out.clean) out.points += CLEAN; g.score += out.points; }
  else if (++g.miss >= GRACE) { g.miss = 0; g.streak = 0; }
  if (g.goal) { g.goal = Math.max(0, g.goal - out.gold); out.won = !g.goal; }
  if (!out.won) { if (!g.tray.some(Boolean)) { refill(g); out.dealt = true; } out.lost = stuck(g); }
  return out;
}
