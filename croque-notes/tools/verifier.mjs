// Vérifie les morceaux : mesures complètes, voies jouables, mélodie d'accord avec l'harmonie.   node croque-notes/tools/verifier.mjs
import { MORCEAUX } from '../js/morceaux.js';
import { build, read, chord } from '../js/partition.js';
let bad = 0; const ko = t => { bad++; console.log('  ERREUR', t); };
for (const m of MORCEAUX) for (const speed of [1, 1.3]) {
  const s = build(m, speed), r = read(m), main = s.tiles.filter(t => !t.duo); let min = 9, same = 9;
  for (let i = 1; i < s.tiles.length; i++) { const a = s.tiles[i - 1], b = s.tiles[i]; if (a.t !== b.t) min = Math.min(min, b.t - a.t); }
  for (let l = 0; l < 4; l++) { const L = s.tiles.filter(t => t.lane === l); for (let i = 1; i < L.length; i++) { same = Math.min(same, L[i].t - L[i - 1].t); if (L[i].t - (L[i - 1].t + L[i - 1].hold) < .2) ko(`${m.id} : voie ${l} trop serrée à ${L[i].t.toFixed(1)} s`); } }
  if (s.tiles.some(t => !(t.lane >= 0 && t.lane < 4) || t.hold < 0)) ko(m.id + ' : voie');
  if (m.plan) { if (m.plan.length !== r.bars) ko(`${m.id} : ${m.plan.length} mesures au plan, ${r.bars} écrites`); for (const [k, x] of Object.entries(m.sections)) for (const q of 'gbkshac') if (x[q] && x[q].length !== 16) ko(`${m.id}, section ${k}, ligne ${q} : ${x[q].length} signes`); }
  if (speed > 1) continue;
  let on = 0, all = 0; const off = []; for (const n of r.notes) { if (n.len < m.unit && n.u % (m.bar / 2)) continue; const b = r.chords[Math.floor(n.u / m.bar)], c = b[Math.floor(n.u % m.bar / m.bar * b.length)]; if (!c) continue; all++; c.set.includes(n.p % 12) ? on++ : off.push(Math.floor(n.u / m.bar) + 1); }
  console.log(m.name.padEnd(30), Math.round(s.end) + ' s', s.tiles.length + ' touches', 'longues', s.tiles.filter(t => t.hold).length, 'doubles', s.tiles.length - main.length, (s.tiles.length / s.end).toFixed(1) + '/s', 'écart min', min.toFixed(2), 'même voie', same.toFixed(2), 'voies', [0, 1, 2, 3].map(l => s.tiles.filter(t => t.lane === l).length).join('/'), 'justes', Math.round(on / all * 100) + ' %', off.length ? 'hors accord : ' + [...new Set(off)].slice(0, 12).join(',') : '');
}
console.log(bad ? bad + ' erreurs' : 'Tout est bon.'); process.exitCode = bad ? 1 : 0;
