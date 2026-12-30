// Vérifie que chaque pièce se range : node tools/verifier.mjs [combien]
import { niveau, refus, pris, range, hasard, piege, piece, PER } from '../js/regles.js';
const N = +process.argv[2] || 400; let bad = 0; const sum = {};
for (let n = 1; n <= N; n++) {
  const lv = niveau(n), why = [];
  lv.sol.forEach((list, k) => { const c = lv.cases[k]; if (list.some(i => refus(c, lv.objs[i]))) why.push('refus case ' + k); if (pris(list, lv.objs) > c.w) why.push('trop plein ' + k); if (!range(c, list, lv.objs)) why.push('escalier ' + k); });
  if (lv.sol.flat().length !== lv.objs.length) why.push('objet perdu'); if (niveau(n).sig !== lv.sig) why.push('pas stable');
  if (why.length) { bad++; console.log(n, why.join(', ')); }
  const b = Math.floor((n - 1) / PER), s = sum[b] ||= { n: 0, o: 0, p: 0, col: 0, tri: 0, croc: 0, libre: 0 }; s.n++; s.o += lv.objs.length; s.p += piege(lv, hasard(n), 60); for (const c of lv.cases) { s.col += c.col != null; s.tri += !!c.tri; s.croc += !!c.croc; s.libre += !c.cat && c.col == null && !c.croc; }
}
for (const [b, s] of Object.entries(sum).slice(0, 14)) console.log(`${piece(b * PER + 1).nom.padEnd(18)} ${b * PER + 1}+ : ${(s.o / s.n).toFixed(1)} objets, ${Math.round(s.p / s.n * 100)} % de rangements au hasard bloqués, couleurs ${s.col}, escaliers ${s.tri}, crochets ${s.croc}, libres ${s.libre}`);
console.log(bad ? `${bad} niveaux faux` : `${N} niveaux bons`); process.exitCode = bad ? 1 : 0;
