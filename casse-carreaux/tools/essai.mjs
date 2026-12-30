// Fait jouer un robot correct (pas parfait) pour vérifier la donne et la difficulté : node casse-carreaux/tools/essai.mjs
import { N, GOLD, SHAPES, toRows, fits, fitsAnywhere, full, deal, linePoints, CLEAN, GRACE } from '../js/regles.js';
import { site } from '../js/chantiers.js';
import { heat, goldPieces } from '../js/partie.js';
const holes = rows => { let h = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const at = (a, b) => a < 0 || b < 0 || a >= N || b >= N || rows[b] >> a & 1; if (!at(x, y)) h += at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1); else h += .6; } return h; };
function play(g, max) {
  let turns = 0, worst = 0;
  while (turns < max) {
    if (!g.tray.some(Boolean)) { const t = performance.now(); g.tray = deal(g.board, heat(g)); goldPieces(g); worst = Math.max(worst, performance.now() - t); }
    const rows = toRows(g.board); let best = null;
    g.tray.forEach((p, i) => { if (!p) return; const s = SHAPES[p.s]; for (let y = 0; y + s.h <= N; y++) for (let x = 0; x + s.w <= N; x++) if (fits(rows, s, x, y)) {
      const b = g.board.slice(); s.cells.forEach(([a, c], k) => { b[(y + c) * N + x + a] = p.g === k ? GOLD : p.c; }); const f = full(b), hit = new Set(); f.rows.forEach(r => { for (let k = 0; k < N; k++) hit.add(r * N + k); }); f.cols.forEach(c => { for (let k = 0; k < N; k++) hit.add(k * N + c); });
      let au = 0; hit.forEach(i => { if (b[i] === GOLD) au++; b[i] = 0; }); const n = f.rows.length + f.cols.length;
      const r2 = toRows(b), alive = g.tray.every((q, j) => !q || j === i || fitsAnywhere(r2, SHAPES[q.s])); const v = n * 4 + au * 6 - holes(r2) - (alive ? 0 : 60) + Math.random() * 2; if (!best || v > best.v) best = { v, i, b, n, au, c: s.cells.length }; } });
    if (!best) return { ok: false, turns, worst }; turns++;
    g.board = best.b; g.tray[best.i] = null; g.score += best.c; if (best.n) { g.streak++; g.miss = 0; g.score += linePoints(best.n, g.streak); if (!g.board.some(Boolean)) g.score += CLEAN; } else if (++g.miss >= GRACE) g.streak = 0;
    if (g.goal) { g.goal -= Math.min(g.goal, best.au); if (!g.goal) return { ok: true, turns, worst }; }
  }
  return { ok: true, turns, worst };
}
const none = () => [null, null, null], q = (a, p) => a.sort((x, y) => x - y)[Math.floor(a.length * p)];
{ const R = [], T = []; let w = 0; for (let k = 0; k < 150; k++) { const g = { board: new Array(64).fill(0), tray: none(), score: 0, streak: 0, miss: 0, goal: 0, start: 0 }, r = play(g, 1500); R.push(g.score); T.push(r.turns); w = Math.max(w, r.worst); }
  console.log(`sans fin : score médian ${q(R, .5)} (10 % : ${q(R, .1)}, 90 % : ${q(R, .9)}), pièces posées ${q(T, .5)}, donne la plus lente ${w.toFixed(0)} ms`); }
for (const l of [1, 2, 3, 5, 8, 10, 15, 20, 30, 40, 50, 60, 80, 100]) { let ok = 0; const T = []; for (let k = 0; k < 60; k++) { const s = site(l), g = { board: s.board, tray: none(), score: 0, streak: 0, miss: 0, goal: s.goal, start: s.goal }, r = play(g, 600); ok += r.ok; T.push(r.turns); } console.log(`chantier ${l} : ${site(l).goal} ors, ${site(l).board.filter(Boolean).length} carreaux, réussi ${Math.round(ok / .6)} %, ${q(T, .5)} pièces`); }
for (let l = 1; l <= 2000; l++) { const s = site(l), f = full(s.board); if (f.rows.length || f.cols.length || !s.board.includes(GOLD)) throw new Error('chantier ' + l); }
