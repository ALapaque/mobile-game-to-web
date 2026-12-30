// node tools/essai.mjs [parties] : vérifie les règles, puis fait jouer un robot pour régler la difficulté.
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { combo, fire, BONUS, COMBOS, options } from '../js/regles.js';
import * as P from '../js/partie.js';
const c = t => t.split(' ').map((x, id) => ({ id, e: '', s: { h: 'coeur', d: 'carreau', c: 'trefle', s: 'pique' }[x.at(-1)], r: { V: 11, D: 12, R: 13, A: 14 }[x.slice(0, -1)] || +x.slice(0, -1) })), is = (t, k, n, o) => { const r = combo(c(t), o); assert.equal(r.k, k, t); assert.equal(r.idx.length, n, t); };
is('Ah', 'haute', 1); is('2h 9s Rd', 'haute', 1); is('2h 2s Rd', 'paire', 2); is('2h 2s Rd Rs 5c', 'double', 4); is('2h 2s 2d Rs 5c', 'brelan', 3); is('2h 3s 4d 5s 6c', 'suite', 5); is('Ah 2s 3d 4s 5c', 'suite', 5); is('10h Vs Dd Rs Ac', 'suite', 5); is('Dh Rs Ad 2s 3c', 'haute', 1);
is('2h 5h 9h Vh Ah', 'couleur', 5); is('2h 2s 2d Rs Rc', 'full', 5); is('9h 9s 9d 9c Rc', 'carre', 4); is('5h 6h 7h 8h 9h', 'quinte', 5); is('9h 9s 9d 9c 9c', 'cinq', 5); is('2h 5h 9h Vh', 'haute', 1); is('2h 5h 9h Vh', 'couleur', 4, { four: true }); is('3h 5s 6d 8s 9c', 'suite', 5, { gap: true }); is('3h 4s 5d 6s Rc', 'suite', 4, { four: true }); is('2h 2s Rd', 'paire', 3, { all: true }); is('5h 6h 7h 8s 9h', 'quinte', 5, { four: true });
const shot = (t, bonus = [], more = {}) => fire({ played: c(t), held: [], bonus: bonus.map(k => ({ k, n: 0 })), levels: {}, tirs: 4, jets: 3, soir: 1, tickets: 0, ...more });
assert.equal(shot('Rh Rs').total, 35 * 2); assert.equal(shot('Rh Rs', ['petard']).total, 35 * 6); assert.equal(shot('Rh Rs', ['cymbales']).total, 55 * 2); assert.equal(shot('Rh Rs', ['miroir', 'petard']).total, 35 * 10); assert.equal(shot('Rh Rs', ['petard', 'miroir']).total, 35 * 6);
assert.equal(shot('Rh Rs', ['sifflet']).total, 55 * 2); assert.equal(shot('Ah As', ['etoile']).total, Math.round(37 * 4.5)); assert.equal(shot('Rh Rs', [], { meteo: { k: 'pluie', s: 'coeur' } }).total, 25 * 2); assert.equal(shot('Rh Rs', [], { levels: { paire: 3 } }).total, 65 * 4); assert.equal(shot('5h', ['parasol'], { held: c('Rh Ds 3c') }).total, 15 * 11);
for (const k in BONUS) assert.ok(Number.isFinite(shot('Rh Rs 2h 2d 7s', [k, 'miroir', 'petard']).total), k);

/* ---------- le robot ---------- */
const cache = {}, picks = n => cache[n] ||= [...Array(1 << n).keys()].filter(m => m && m.toString(2).replace(/0/g, '').length <= 5);
const rate = (g, ids) => { const pl = g.hand.filter(i => ids.includes(i)); return fire({ played: pl.map(i => P.byId(g, i)), held: g.hand.filter(i => !ids.includes(i)).map(i => P.byId(g, i)), bonus: g.bonus.map(b => ({ ...b })), levels: g.levels, meteo: P.now(g), tirs: g.tirs, jets: g.jets, soir: g.soir, tickets: g.tickets }).total; };
// skill 2 : regarde la combinaison, pas les cartes bonus
const RANK = Object.keys(COMBOS);
function best(g, skill) { let top = [], s = -1; for (const m of picks(g.hand.length)) { const ids = g.hand.filter((_, i) => m >> i & 1); const pl = skill === 2 && ids.map(i => P.byId(g, i)), v = pl ? RANK.indexOf(combo(pl, options(g.bonus)).k) * 1000 + pl.reduce((s, c) => s + c.r, 0) : rate(g, ids); if (v > s && !P.refuse(g, ids)) { s = v; top = ids; } } return [top, skill === 2 ? rate(g, top) : s]; }
function dump(g, top) {   // garde la famille la plus fournie, sinon les groupes
  const h = g.hand.map(i => P.byId(g, i)), suits = {}; h.forEach(c => { (suits[c.s] ||= []).push(c.id); }); const big = Object.values(suits).sort((a, b) => b.length - a.length)[0];
  const keep = big.length >= 4 ? big : h.filter(c => h.filter(q => q.r === c.r).length > 1).map(c => c.id); return h.filter(c => !keep.includes(c.id)).sort((a, b) => a.r - b.r).slice(0, 5).map(c => c.id);
}
function worth(g, bonus) { let s = 0; for (const pl of SAMPLE) s += Math.log(1 + fire({ played: pl, held: HELD, bonus: bonus.map(b => ({ k: b.k, n: Math.max(b.n, { neige: 60, accordeon: 6, yoyo: 8 }[b.k] || 0) })), levels: g.levels, tirs: 2, jets: 1, soir: g.soir + 1, tickets: 6 }).total); return s; }
const SAMPLE = ['Rh Rs 5c 5d', 'Dh Ds', '2h 5h 9h Vh Ah', '4s 7s 8s Rs As', '9h 9s 9d', '6h 7s 8d 9s 10c', '3h 3s 3d Vs Vc', '7h 7d Ac', '10s 10c As'].map(c), HELD = c('Rd 4c 8h');
function shop(g, skill) {
  for (let n = 0; n < 12; n++) {
    let act = null, top = .1; const now = worth(g, g.bonus);
    g.offers.forEach((o, i) => { if (o.sold || P.priceOf(o) > g.tickets) return; let v = 0; if (o.type === 'fusee') v = (g.plays[o.k] || 0) > 1 ? 1 : 0; else if (o.type === 'retouche') v = ['x', 'm', 'p'].includes(P.RETOUCHES[o.k].e) ? .3 : 0; else if (g.bonus.length < 5) v = worth(g, [...g.bonus, { k: o.k, n: 0 }]) - now + (o.k === 'tirelire' && g.soir < 5 ? 2 : 0); if (!skill) v = o.type === 'bonus' && g.bonus.length >= 5 ? 0 : Math.random(); if (v > top) { top = v; act = i; } });
    if (act == null && skill && g.bonus.length === 5) { let k = null; g.offers.forEach((o, i) => { if (o.type !== 'bonus' || o.sold) return; g.bonus.forEach((b, j) => { if (P.priceOf(o) > g.tickets + P.resale(b)) return; const v = worth(g, g.bonus.map((q, w) => w === j ? { k: o.k, n: 0 } : q)) - now; if (v > .8 && v > (k?.[2] || 0)) k = [i, j, v]; }); }); if (k) { P.sell(g, k[1]); assert.equal(P.buy(g, k[0]), ''); continue; } }
    if (act == null) { if (skill && g.tickets > 9 + g.reroll && P.reroll(g)) continue; break; }
    assert.equal(P.buy(g, act), ''); if (g.touch) P.touch(g, [...g.touch.ids].sort((a, b) => P.byId(g, b).r - P.byId(g, a).r));
  }
  assert.ok(g.tickets >= 0);
}
function play(skill, max) {
  const g = P.start(); let guard = 0;
  while (g.soir <= max && guard++ < 3000) {
    if (g.phase === 'jeu') { const [top, v] = best(g, skill), left = P.goal(g) - g.score; if (g.jets && v < left && (v < left / g.tirs * (skill ? 1.6 : 1) || g.tirs === 1)) { const d = dump(g, top); if (d.length) { P.toss(g, d); continue; } } assert.ok(top.length, 'aucun tir possible'); P.shoot(g, top); }
    else if (g.phase === 'gain') P.collect(g); else if (g.phase === 'stand') { shop(g, skill); P.deal(g); } else break;
  }
  assert.ok(guard < 3000); return g;
}
// Trois façons de jouer, réparties sur tous les cœurs de la machine
const KINDS = [['robot qui calcule tout', 1], ['robot qui achète au hasard', 0], ['robot qui joue la plus forte combinaison', 2]];
if (isMainThread) {
  const N = +process.argv[2] || 200, cores = availableParallelism(), jobs = Array.from({ length: cores }, () => new Promise((ok, ko) => new Worker(new URL(import.meta.url), { workerData: Math.ceil(N / cores) }).on('message', ok).on('error', ko)));
  const all = await Promise.all(jobs);
  KINDS.forEach(([name], k) => {
    const ends = all.flatMap(a => a[k]), top = {}; ends.filter(g => g.won).forEach(g => g.bonus.forEach(b => { top[b] = (top[b] || 0) + 1; }));
    console.log(`${name} : ${Math.round(ends.filter(g => g.won).length / ends.length * 100)} % de ${ends.length} parties gagnées ; arrêt aux soirs 1 à 8 : ${[1, 2, 3, 4, 5, 6, 7, 8].map(s => ends.filter(g => !g.won && g.soir === s).length).join(' ')}`); if (!k) console.log('  ' + Object.entries(top).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(', '));
  });
  console.log('Règles vérifiées.');
} else parentPort.postMessage(KINDS.map(([, skill]) => Array.from({ length: workerData }, () => { const g = play(skill, 8); return { won: g.won, soir: g.soir, bonus: g.bonus.map(b => b.k) }; })));
