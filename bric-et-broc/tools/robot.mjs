// Joue 40 niveaux tout seul : vérifie qu'on n'est jamais bloqué et compte les gestes. node tools/robot.mjs [graine]
import * as R from '../js/regles.js';
const rand = R.rng(+process.argv[2] || 1), cells = R.table(), up = [0, 0, 0]; let coins = 0;
for (let level = 1; level <= 40; level++) {
  const list = R.orders(level), all = list.map(it => ({ it, ok: it.map(() => false) })); let act = all.splice(0, R.SLOTS), taps = 0, moves = 0, sold = 0, full = 0;
  R.RESERVES.forEach((r, k) => { if (r.at <= level && !cells.includes('G' + k)) { const i = R.free(cells, 31); if (i < 0) throw Error('pas de place pour la réserve'); cells[i] = 'G' + k; } });
  while (act.length) {
    if (taps + moves > 20000) throw Error(`bloqué au niveau ${level} : ${JSON.stringify(act)} ${cells}`);
    act = act.filter(o => { const f = R.found(cells, o); if (f.includes(-1)) return true; f.forEach(i => { if (i >= 0) cells[i] = ''; }); coins += R.pay(o.it); return false; }); while (act.length < R.SLOTS && all.length) act.push(all.shift()); if (!act.length) break;
    // Ne pas fusionner un objet déjà au niveau demandé
    const need = act.flatMap(o => o.it.filter((_, k) => !o.ok[k])), keep = new Set(); need.forEach(c => { const i = cells.findIndex((v, i) => v === c && !keep.has(i)); if (i >= 0) keep.add(i); });
    let done = false; for (let a = 0; a < R.N && !done; a++) if (!keep.has(a)) for (let b = 0; b < R.N; b++) if (a !== b && !keep.has(b) && R.merges(cells[a], cells[b])) { R.drop(cells, a, b); moves++; done = true; break; }
    if (done) continue;
    const miss = need.filter(c => !cells.includes(c)).map(c => c[0]), at = R.free(cells, 31);
    if (at < 0) { full++; const s = cells.map((c, i) => [c, i]).filter(([c, i]) => R.isItem(c) && !keep.has(i)).sort((x, y) => miss.includes(x[0][0]) - miss.includes(y[0][0]) || R.lvl(x[0]) - R.lvl(y[0]))[0]; coins += R.value(s[0]); cells[s[1]] = ''; sold++; continue; }
    const g = R.RESERVES.findIndex(r => r.chains.some(([c]) => miss.includes(c))); cells[at] = R.draw(g, up[g], level, need.map(c => c[0]), rand); taps++;
  }
  coins += R.bonus(level); for (;;) { const k = [0, 1, 2].filter(k => R.RESERVES[k].at <= level && up[k] < 4).sort((a, b) => up[a] - up[b])[0]; if (k == null || coins < R.PRIX[up[k]]) break; coins -= R.PRIX[up[k]++]; }
  if (level < 13 || level % 10 === 0) console.log(`niveau ${level} : ${taps} sorties, ${moves} fusions, ${sold} ventes, ${coins} pièces, réserves ${up}, cartons ${cells.filter(R.isBox).length}, poussière ${cells.filter(R.isDust).length} | ${list.map(o => o.join('+')).join(' ')}`);
}
console.log('jamais bloqué');
