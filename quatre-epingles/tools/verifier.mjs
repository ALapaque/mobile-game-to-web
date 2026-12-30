// node tools/verifier.mjs [dernier niveau] [premier niveau] : vérifie que chaque niveau se finit, par l'ordre prévu et au hasard.
import { level, plan } from '../js/niveaux.js';
import { canGo, free, group, touch } from '../js/regles.js';
const last = +process.argv[2] || 300; let slow = 0, bad = 0;
for (let l = +process.argv[3] || 1; l <= last; l++) { const row = []; for (let part = 0; part < plan(l).parts; part++) {
  const t = performance.now(), lv = level(l, part), ms = performance.now() - t; slow = Math.max(slow, ms); const n = lv.pins.length, fail = m => { bad++; console.log(`Niveau ${l}.${part} : ${m}`); };
  lv.pins.forEach((p, i) => lv.pins.forEach((q, j) => { if (i < j && touch(p, q)) fail('épingles qui se touchent'); }));
  const on = new Set(lv.grid.pts.map(p => p.join())); for (const p of lv.pins) for (let k = 0; k <= p.n; k++) if (!on.has([p.x + p.dx * k, p.y + p.dy * k].join())) { fail('épingle hors du tissu'); break; }
  const out = new Set(); for (const i of lv.sol) if (!out.has(i)) { if (!canGo(lv, out, i)) fail('solution bloquée'); group(lv, i).forEach(j => out.add(j)); }
  let sum = 0, steps = 0; for (let k = 0; k < 4; k++) { const o = new Set(); while (o.size < n) { const f = free(lv, o); if (!f.length) { fail('impasse'); break; } sum += f.length / (n - o.size); steps++; group(lv, f[Math.floor(Math.random() * f.length)]).forEach(j => o.add(j)); } }
  if (n < 5) fail(`${n} épingles`);
  row.push(`${lv.garment.id} ${n} ép. ${lv.grid.W + 1}x${lv.grid.H + 1} libres ${Math.round(lv.open * 100)}% moy ${Math.round(100 * sum / steps)}% paires ${lv.pins.filter(p => p.mate != null).length / 2} boutons ${lv.buttons.map(b => b.k || '•')}`);
} if (l <= 30 || l % 10 < 2) console.log(l, row.join(' | ')); }
console.log(bad ? `${bad} problèmes` : 'Tout est faisable.', `Fabrication la plus lente : ${slow.toFixed(0)} ms`); process.exit(bad ? 1 : 0);
