// node tools/verifier.mjs [dernier niveau] [premier niveau] : vérifie que chaque niveau se finit, par l'ordre prévu et au hasard.
import { level } from '../jeu/niveaux.js';
import { canGo, free, group, points } from '../jeu/regles.js';
const last = +process.argv[2] || 300, first = +process.argv[3] || 1; let slow = 0, bad = 0;
for (let l = first; l <= last; l++) {
  const t = performance.now(), lv = level(l), ms = performance.now() - t; slow = Math.max(slow, ms); const n = lv.pins.length, fail = m => { bad++; console.log(`Niveau ${l} : ${m}`); }, seen = new Set(), sides = { devant: 0, dos: 0, bord: 0 };
  for (const b of lv.buttons) seen.add(points({ ...b, n: 0, dx: 0, dy: 0, dz: 0 })[0]);
  for (const p of lv.pins) { for (const k of points(p)) { if (seen.has(k)) fail('épingles qui se touchent'); if (lv.solid.has(k)) fail('épingle dans le tissu'); seen.add(k); } sides[p.z >= 2 && !p.dz ? 'devant' : p.z <= -2 && !p.dz ? 'dos' : 'bord']++; }
  const out = new Set(); for (const i of lv.sol) if (!out.has(i)) { if (!canGo(lv, out, i)) fail('solution bloquée'); group(lv, i).forEach(j => out.add(j)); }
  let sum = 0, steps = 0; for (let k = 0; k < 3; k++) { const o = new Set(); while (o.size < n) { const f = free(lv, o); if (!f.length) { fail('impasse'); break; } sum += f.length / (n - o.size); steps++; group(lv, f[Math.floor(Math.random() * f.length)]).forEach(j => o.add(j)); } }
  if (n < 5) fail(`${n} épingles`);
  if (l <= 20 || l % 10 < 2) console.log(l, `${lv.garment.id} ${n}/${lv.P.max} ép. ${lv.grid.W + 1}x${lv.grid.H + 1} ${JSON.stringify(sides)} debout ${lv.pins.filter(p => p.up).length} libres ${Math.round(lv.open * 100)}% moy ${Math.round(100 * sum / steps)}% paires ${lv.pins.filter(p => p.mate != null).length / 2} boutons ${lv.buttons.map(b => b.k || '•')} ${ms.toFixed(0)} ms`);
}
console.log(bad ? `${bad} problèmes` : 'Tout est faisable.', `Fabrication la plus lente : ${slow.toFixed(0)} ms`); process.exit(bad ? 1 : 0);
