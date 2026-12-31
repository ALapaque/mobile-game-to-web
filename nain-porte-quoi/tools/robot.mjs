// Robot qui joue les étapes à la suite et dépense ses gains, pour vérifier la difficulté : node nain-porte-quoi/tools/robot.mjs [étapes]
import * as D from '../js/data.js';
import { newRun, step, ult, inside, power, advised, label } from '../js/sim.js';
const LAST = +process.argv[2] || 40, SKILL = +process.argv[3] || .75, dt = 1 / 60;
const S = { heroes: Object.fromEntries(D.DEPART.map(id => [id, { lv: 1, stars: 0, cards: 0 }])), team: ['bernadette', null, 'raymond', 'colette', null], camp: { accueil: 1, atelier: 1, buvette: 1, infirmerie: 0, brocante: 0 }, pieces: 0, grillades: 0 };
function best(G) {                                                      // où aller : loin des zones, près de ce qui rapporte
  if (G.phase === 'boss') { let b = null, m = 1e9; for (let i = 0; i < 45; i++) { const x = (i % 9 - 4) * 1.25, y = Math.floor(i / 9) * 2 - 4; let c = Math.abs(x - G.x) * .3 + Math.abs(y - G.y) * .3 + Math.abs(x) * .05 + Math.abs(y) * .05; for (const z of G.zones) if (z.k !== 'bomb') for (const h of G.H) if (!h.down && inside(z, x + h.dx, G.d + y + h.dz)) c += 10; if (c < m) { m = c; b = [x, y]; } } return b; }
  const g = G.gates.find(g => !g.done && g.s < G.d + 22 && g.s > G.d), val = c => ({ n: c.v + 8, shot: 45, pierce: 25, shield: 15, ult: 25, horde: Math.min(...G.H.map(h => h.hp / h.max)) > .6 ? 30 : -50, mystere: 12 })[c.k]; if (g) return [val(g.a) > val(g.b) ? -2.2 : 2.2, 0];
  const z = G.zones.find(z => z.k === 'circle' && Math.abs(z.x - G.x) < 2.6); if (z) return [z.x > 0 ? z.x - 3.2 : z.x + 3.2, 0]; const a = G.arrows.find(a => !a.done && a.s > G.d && a.s < G.d + 20); if (a) return [a.x, 0]; const bar = G.barriers.find(b => !b.through && b.s < G.d + 22); if (bar) { const i = bar.parts.reduce((m, p, j) => p.hp < bar.parts[m].hp ? j : m, 0); return [(i - 1) * 2 * D.ROAD / 3, 0]; }
  const near = G.nains.filter(n => n.s < G.d + 13 && n.s > G.d); if (near.length > 3) return [near.reduce((s, n) => s + n.x, 0) / near.length, 0]; const q = G.barrels.filter(b => !b.done && b.s < G.d + 26 && b.s > G.d + 1).sort((p, r) => (r.item === 'arme') - (p.item === 'arme') || p.hp - r.hp)[0]; if (q) return [q.s < G.d + 4 ? q.x + (q.x > 0 ? -2.4 : 2.4) : q.x, 0]; return [0, 0];
}
export function play(L) {
  const G = newRun({ L, ...S }); let aim = [0, 0], n = 0; while (G.phase !== 'won' && G.phase !== 'lost' && G.t < 400) { if (n++ % 14 === 0 && Math.random() < SKILL) aim = best(G); G.tx = aim[0]; G.ty = aim[1]; if (n % 30 === 0) for (let i = 0; i < G.H.length; i++) if (G.nains.length > 8 || G.boss) ult(G, i); G.auto = false; step(G, dt); G.fx.length = 0; } return G;
}
function spend() {
  let go = true; while (go) { go = false; const c = S.camp;
    for (const b of [...D.BATIMENTS].filter(b => b.id !== 'cabine').sort((p, q) => p.cost(c[p.id] || 1) - q.cost(c[q.id] || 1))) { const l = c[b.id]; if (b.need <= c.accueil && l < D.maxFor(b.id, c.accueil) && S.pieces >= b.cost(l || 1)) { S.pieces -= b.cost(l || 1); c[b.id]++; go = true; } }
    const T = S.team.filter(Boolean).sort((a, b) => S.heroes[a].lv - S.heroes[b].lv)[0], h = S.heroes[T]; if (h.lv < D.cap(c.accueil) && S.grillades >= D.heroCost(h.lv)) { S.grillades -= D.heroCost(h.lv); h.lv++; go = true; } }
}
let tries = 0; for (let L = 1; L <= LAST; L++) {
  let k = 0, G; const log = []; do { k++; G = play(L); const p = D.prime(L), w = G.phase === 'won', u = w ? 1 : .4 * Math.min(1, G.d / G.len); S.pieces += G.pieces + p.pieces * u; S.grillades += p.grillades * u; S.pieces += D.rate('brocante', S.camp.brocante) / 6; S.grillades += D.rate('buvette', S.camp.buvette) / 6; if (!w) log.push(G.boss ? 'chef ' + Math.round(G.boss.hp / G.boss.max * 100) + '%' : Math.round(G.d / G.len * 100) + '%'); spend(); } while (G.phase !== 'won' && k < 30);
  if (D.CADEAUX[L]) { const id = D.CADEAUX[L]; S.heroes[id] = { lv: Math.max(1, S.heroes.raymond.lv), stars: 0 }; S.team[S.team.indexOf(null)] = id; } tries += k;
  if (L > 8 && L % 8 === 0) for (const id of S.team) if (S.heroes[id].stars < 5 && Math.random() < .5) S.heroes[id].stars++;
  if (L < 13 || L % 5 === 0) console.log(`étape ${L} : ${k} essai${k > 1 ? 's' : ''}, ${Math.round(G.t)} s, santé ${G.H.map(h => Math.round(h.hp / h.max * 100)).join('/')}, nains ${G.kills}, dégâts ×${G.dmg.toFixed(2)} arme ${G.arme} tirs +${G.shot}, force ${power(S.team, S.heroes, S.camp, D.familleFor(L))} / ${advised(L)}, campeurs niv. ${S.heroes.raymond.lv}, camp ${Object.values(S.camp).join('-')} ${log.join(' ; ')}`);
}
console.log(`${LAST} étapes en ${tries} parties`);
