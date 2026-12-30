// node tools/verifier.mjs : contrôle les figures, la solubilité, les mélanges, et estime la difficulté.
import { FIGURES, build } from '../js/figures.js';
import { deal, links, isFree, pairs, reshuffle, order, rng, levelInfo, KINDS } from '../js/regles.js';
let bad = 0; const no = (...a) => { bad++; console.log('  ERREUR', ...a); };
FIGURES.forEach((f, n) => {
  const p = build(f), at = (x, y, z) => p.some(([a, b, c]) => c === z && x >= a && x < a + 2 && y >= b && y < b + 2);
  if (p.length % 2) no(f[0], 'nombre impair', p.length);
  p.forEach(([x, y, z], i) => { if (p.some(([a, b, c], j) => j !== i && c === z && Math.abs(a - x) < 2 && Math.abs(b - y) < 2)) no(f[0], 'chevauchement', x, y, z);
    if (z) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (!at(x + a, y + b, z - 1)) { no(f[0], 'sans appui', x, y, z); break; } });
  console.log(String(n + 1).padStart(2), f[0].padEnd(18), p.length, 'tuiles', (Math.max(...p.map(t => t[0])) + 2) / 2, '×', (Math.max(...p.map(t => t[1])) + 2) / 2);
});
if (bad) process.exit(1);
for (let l = 1; l <= 80; l++) {
  const t0 = performance.now(), d = deal(l), ms = performance.now() - t0, L = links(d.pos), c = {}; d.kind.forEach(k => { c[k] = (c[k] || 0) + 1; });
  if (d.kind.length !== d.pos.length || Object.values(c).some(v => v % 2) || Object.keys(c).length > KINDS) no('niveau', l, 'dessins');
  let won = 0, relocated = 0; const r = rng(l), T = 60;
  for (let g = 0; g < T; g++) {
    let on = d.pos.map(() => true), kind = d.kind, pos = d.pos, K = L, stuck = false;
    for (let left = pos.length; left;) {
      const o = pairs(K, on, kind);
      if (!o.length) { stuck = true; const m = reshuffle(pos, on, kind, g * 31 + left); if (!m) { no('niveau', l, 'mélange impossible', left); break; } if (m.pos !== pos) relocated++; pos = m.pos; kind = m.kind; K = links(pos, on); if (!pairs(K, on, kind).length) { no('niveau', l, 'mélange bloqué', left); break; } continue; }
      const [a, b] = o[Math.floor(r() * o.length)]; on = on.map((v, i) => v && i !== a && i !== b); left -= 2;
    }
    if (!stuck) won++;
  }
  if (l <= 24 || l % 10 === 0) console.log('niveau', l, FIGURES[levelInfo(l).fig][0], '| dessins', Object.keys(c).length, '| gagné au hasard', Math.round(won / T * 100) + ' %', '| étalés', relocated, '|', ms.toFixed(1), 'ms', levelInfo(l).hidden ? '| retournées ' + d.back.filter(Boolean).length : '');
}
console.log(bad ? bad + ' erreurs' : 'Tout est bon'); process.exit(bad ? 1 : 0);
