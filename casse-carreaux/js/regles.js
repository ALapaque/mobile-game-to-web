// Règles pures, sans affichage : le mur est un tableau de 64 cases (0 vide, 1 à 7 couleurs, 8 carreau d'or).
export const N = 8, GOLD = 8, COLORS = 7;
// [dessin, poids au début, poids quand la partie est bien lancée]
const DEF = [
  ['1', 2, 1], ['11', 5, 3], ['1/1', 5, 3], ['111', 9, 7], ['1/1/1', 9, 7], ['1111', 9, 9], ['1/1/1/1', 9, 9], ['11111', 4, 7], ['1/1/1/1/1', 4, 7],
  ['11/11', 11, 9], ['111/111', 6, 7], ['11/11/11', 6, 7], ['111/111/111', 4, 7],
  ['11/10', 4, 4], ['11/01', 4, 4], ['10/11', 4, 4], ['01/11', 4, 4],
  ['111/100', 4, 4], ['111/001', 4, 4], ['100/111', 4, 4], ['001/111', 4, 4], ['11/10/10', 4, 4], ['11/01/01', 4, 4], ['10/10/11', 4, 4], ['01/01/11', 4, 4],
  ['111/100/100', 2, 4], ['111/001/001', 2, 4], ['100/100/111', 2, 4], ['001/001/111', 2, 4],
  ['111/010', 4, 4], ['010/111', 4, 4], ['10/11/10', 4, 4], ['01/11/01', 4, 4],
  ['110/011', 2, 4], ['011/110', 2, 4], ['10/11/01', 2, 4], ['01/11/10', 2, 4],
  ['10/01', 1, 2], ['01/10', 1, 2], ['100/010/001', 0, 1], ['001/010/100', 0, 1],
];
export const SHAPES = DEF.map(([d, a, b]) => {
  const r = d.split('/'), w = r[0].length, h = r.length, cells = [];
  r.forEach((l, y) => [...l].forEach((k, x) => { if (k === '1') cells.push([x, y]); }));
  return { w, h, cells, a, b, rows: r.map(l => [...l].reduce((m, k, x) => m | (k === '1') << x, 0)) };
});

/* ---------- le mur en 8 entiers, pour chercher vite ---------- */
export const toRows = board => Array.from({ length: N }, (_, y) => { let m = 0; for (let x = 0; x < N; x++) if (board[y * N + x]) m |= 1 << x; return m; });
export function fits(rows, s, x, y) {
  if (x < 0 || y < 0 || x + s.w > N || y + s.h > N) return false;
  for (let k = 0; k < s.h; k++) if (rows[y + k] & s.rows[k] << x) return false;
  return true;
}
export const fitsAnywhere = (rows, s) => { for (let y = 0; y + s.h <= N; y++) for (let x = 0; x + s.w <= N; x++) if (fits(rows, s, x, y)) return true; return false; };
export function put(rows, s, x, y) {
  const r = rows.slice(); let col = 255, lines = 0;
  for (let k = 0; k < s.h; k++) r[y + k] |= s.rows[k] << x;
  for (const m of r) col &= m;
  for (let k = 0; k < N; k++) if (r[k] === 255) { r[k] = 0; lines++; }
  if (col) for (let k = 0; k < N; k++) { r[k] &= ~col; if (col >> k & 1) lines++; }
  return { rows: r, lines };
}
// Lignes et colonnes que la pièce compléterait
export function full(board, cells = []) {
  const on = Array.from(board, Boolean), rows = [], cols = []; for (const i of cells) on[i] = true;
  for (let k = 0; k < N; k++) { let r = true, c = true; for (let j = 0; j < N; j++) { r &&= on[k * N + j]; c &&= on[j * N + k]; } if (r) rows.push(k); if (c) cols.push(k); }
  return { rows, cols };
}

/* ---------- la donne : toujours trois pièces qui peuvent toutes se poser, dans au moins un ordre ---------- */
export function solvable(rows, list, budget = { n: 2500 }) {
  if (!list.length) return true;
  for (let i = 0; i < list.length; i++) {
    const s = SHAPES[list[i]], rest = list.filter((_, j) => j !== i); if (list.indexOf(list[i]) < i) continue;
    for (let y = 0; y + s.h <= N; y++) for (let x = 0; x + s.w <= N; x++) if (fits(rows, s, x, y)) { if (--budget.n < 0) return false; if (solvable(put(rows, s, x, y).rows, rest, budget)) return true; }
  }
  return false;
}
const clears = (rows, k) => { const s = SHAPES[k]; let best = 0; for (let y = 0; y + s.h <= N; y++) for (let x = 0; x + s.w <= N; x++) if (fits(rows, s, x, y)) best = Math.max(best, put(rows, s, x, y).lines); return best; };
function pick(t, rnd) { const w = SHAPES.map(s => s.a + (s.b - s.a) * t); let r = rnd() * w.reduce((a, b) => a + b); return Math.max(0, w.findIndex(v => (r -= v) < 0)); }
// heat : 0 au début, 1 quand la partie est bien lancée
export function deal(board, heat, rnd = Math.random) {
  const rows = toRows(board), want = rnd() < .75 - .4 * heat ? 3 : 1; let best = null, score = -1, seen = 0;
  for (let k = 0; k < 50 && seen < want; k++) {
    const t = k < 25 ? heat : 0, list = [pick(t, rnd), pick(t, rnd), pick(t, rnd)];
    if (list[0] === list[1] && list[1] === list[2] || !solvable(rows, list)) continue;
    const v = list.reduce((a, s) => a + clears(rows, s), 0); seen++; if (v > score) { best = list; score = v; }
  }
  if (!best) {                                          // mur presque plein : les plus petites pièces qui rentrent
    const ok = SHAPES.map((_, i) => i).filter(i => fitsAnywhere(rows, SHAPES[i])).sort((a, b) => SHAPES[a].cells.length - SHAPES[b].cells.length);
    best = [0, 1, 2].map(i => ok[Math.min(i, ok.length - 1)] ?? 0);
  }
  let last = 0; return best.map(s => { let c; do c = 1 + Math.floor(rnd() * COLORS); while (c === last); last = c; return { s, c, g: -1 }; });
}
export const linePoints = (n, streak) => 10 * n * (n + 1) / 2 * Math.min(streak, 10);
export const CLEAN = 300, GRACE = 3;                    // mur nu ; poses sans casse avant de perdre la série
