// Vérifie les règles, puis fait jouer un robot.   node tombe-a-pic/tools/essai.mjs [parties]
import assert from 'node:assert/strict';
import * as J from '../js/regles.js';
const { C, H, FORMES } = J;
// Attaches réciproques, partout et tout le temps
const net = g => g.mur.forEach((r, y) => r.forEach((c, x) => { for (const [b, dx, dy, o] of [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]]) if (c & b) { const v = g.mur[y + dy]?.[x + dx]; assert.ok(v && (v & o) && v >> 4 === c >> 4, `attache ${x},${y}`); } }));
{ // une ligne de 9, des attaches coupées, les points
  const g = J.cree('grimpe'); g.mur[H - 1] = Array(C).fill(16); g.mur[H - 1][0] = 0; g.piece = { k: 1, r: 0, x: 0, y: 5 }; J.pivote(g); while (J.bouge(g, -1)); while (J.descend(g)); const r = J.pose(g);
  assert.equal(r.rangs.length, 1); assert.equal(g.score, 50); assert.equal(g.mur[H - 1][0], 16 + 1); assert.equal(g.bec, 1); net(g);
  g.bec = 10; const p = J.picore(g); assert.equal(p.rangs.length, 3); assert.equal(g.bec, 0); assert.ok(g.mur.every(l => !l.some(Boolean)));
}
{ const g = J.cree('grimpe'), a = g.piece.k, b = g.suite[0]; assert.ok(J.nid(g)); assert.equal(g.nid, a); assert.equal(g.piece.k, b); assert.ok(!J.nid(g)); }
{ const g = J.cree('sprint'); g.lignes = 19; g.mur[H - 1] = Array(C).fill(16); g.mur[H - 1][4] = 0; g.piece = { k: 8, r: 0, x: 4, y: H - 1 }; J.pose(g); assert.equal(g.fini, 'gagne'); }
{ const g = J.cree('grimpe'); assert.ok(J.sain(JSON.parse(JSON.stringify(g)))); assert.ok(!J.sain({ ...g, suite: [99] })); assert.ok(!J.sain(null)); }
function joue(mode, max) {
  const g = J.cree(mode); let n = 0, secours = 0;
  while (!g.fini && n < max) {
    let best, top = -1e9; const vus = [];
    for (let r = 0; r < 4; r++) for (let x = -2; x < C; x++) { const p = { ...g.piece, r, x }; if (!J.tient(g, p)) continue; p.y = J.fond({ ...g, piece: p }); const m = g.mur.map(l => [...l]); FORMES[p.k][r].forEach(([a, b]) => { m[p.y + b][p.x + a] = 1; }); const reste = m.filter(l => !l.every(Boolean)), full = H - reste.length; const h = []; let trous = 0; for (let a = 0; a < C; a++) { const t = reste.findIndex(l => l[a]); h.push(t < 0 ? 0 : reste.length - t); if (t >= 0) for (let b = t; b < reste.length; b++) if (!reste[b][a]) trous++; } let bosse = 0; for (let a = 1; a < C; a++) bosse += Math.abs(h[a] - h[a - 1]); const v = full * .76 - trous * .6 - bosse * .18 - h.reduce((s, q) => s + q) * .51 + (Math.random() - .5) * .8; if (v > top) { top = v; best = p; } }
    if (!best) break; g.piece = best; const r = J.pose(g); if (r.secours) secours++; net(g); n++;
  }
  return { n, lignes: g.lignes, score: g.score, secours, fini: g.fini };
}
const N = +process.argv[2] || 5; for (const m of J.MODES) for (let i = 0; i < N; i++) console.log(m, JSON.stringify(joue(m, 1500)));
{ let g = J.cree('flanerie'), s = 0; for (let i = 0; i < 300; i++) { while (J.descend(g)); s += J.pose(g).secours ? 1 : 0; net(g); } assert.ok(s > 3 && !g.fini); console.log('flânerie sans jouer :', s, 'secours, jamais perdu'); }
console.log('vitesses', [1, 3, 5, 8, 12, 16].map(n => `${n}: ${J.chute({ mode: 'grimpe', lignes: (n - 1) * 8 }).toFixed(2)} s`).join(', '));
