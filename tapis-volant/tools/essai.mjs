// node tools/essai.mjs   Vérifie les règles, puis fait jouer des milliers de coups en contrôlant qu'aucun jeton n'apparaît ni ne disparaît.
import assert from 'node:assert/strict';
import { force, sorte, partager, total, naturel, meilleures } from '../js/regles.js';
import * as table from '../js/table.js';
const c = s => s.split(' ').map(x => '23456789TJQKA'.indexOf(x[0]) * 4 + 'phcd'.indexOf(x[1]));
const mieux = (a, b) => assert.ok(force(c(a)) > force(c(b)), `${a} > ${b}`), est = (a, k) => assert.equal(sorte(force(c(a))), k, a);
est('Ap Kp Qp Jp Tp 2h 3d', 8); est('Ap 2p 3p 4p 5p Kh Kd', 8); est('9p 9h 9c 9d 2p 2h 2c', 7); est('9p 9h 9c 2d 2p 2h 5c', 6); est('Ap Jp 8p 4p 2p Ah Ad', 5); est('Ah 2p 3p 4d 5p Kh Kd', 4); est('9p 9h 9c 2d 5p Jh Kc', 3); est('9p 9h 2c 2d 5p 5h Kc', 2); est('9p 9h 2c 3d 5p Jh Kc', 1); est('9p 7h 2c 3d 5p Jh Kc', 0); est('Kp Ah 2c 3d 4p 9h 8c', 0);
mieux('6p 5h 4c 3d 2p', 'Ap 5h 4c 3d 2p'); mieux('Ap 5h 4c 3d 2p', 'Ap Ah Ac Kd Qp'); mieux('2p 2h 2c 3d 3p', 'Ap Kp 9p 7p 2p'); mieux('9p 9h Ac Kd 2p', '9c 9d Ah Qd Jp'); mieux('Kp Kh 2c 2d Ap', 'Kc Kd 2h 2p Qp');
assert.equal(force(c('9p 9h 2c 2d 5p 5h Kc')), force(c('9p 9h 5p 5h Kc'))); assert.equal(meilleures(c('9p 9h 9c 2d 2p 2h 5c')).length, 5);
// contrôle croisé : la main de 7 cartes vaut la meilleure de ses 21 mains de 5
for (let t = 0; t < 3000; t++) { const d = new Set(); while (d.size < 7) d.add(Math.floor(Math.random() * 52)); const l = [...d]; assert.equal(force(l), force(meilleures(l))); }
// les 2 598 960 mains de 5 cartes, comparées aux effectifs connus
{ const f = Array(9).fill(0); for (let a = 0; a < 48; a++) for (let b = a + 1; b < 49; b++) for (let d = b + 1; d < 50; d++) for (let e = d + 1; e < 51; e++) for (let h = e + 1; h < 52; h++) f[sorte(force([a, b, d, e, h]))]++; assert.deepEqual(f, [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40]); }
const g = (...a) => partager(a.map(([total, f, couche = false]) => ({ total, f, couche })));
assert.deepEqual(g([100, 5], [100, 3], [50, 9]).gains, [100, 0, 150]); assert.deepEqual(g([300, 5], [100, 9], [100, 1]), { gains: [0, 300, 0], rendu: [200, 0, 0] }); assert.deepEqual(g([50, 5], [50, 5], [5, 0, true]).gains, [53, 52, 0]); assert.deepEqual(g([20, 0], [10, 0, true], [40, 0, true]).gains.reduce((a, b) => a + b) + g([20, 0], [10, 0, true], [40, 0, true]).rendu.reduce((a, b) => a + b), 70);
assert.deepEqual(total(c('Ap 6h')), { t: 17, souple: true }); assert.deepEqual(total(c('Ap 6h Kd')), { t: 17, souple: false }); assert.deepEqual(total(c('Ap Ah 9d')), { t: 21, souple: true }); assert.ok(naturel(c('Ap Kh'))); assert.ok(!naturel(c('Ap 5h 5d')));

const stats = {};
function partie(jeu, coups, humain) {
  let now = 1e12; const S = table.creer(jeu, false), st = stats[jeu] ||= { mains: 0, abattage: 0, couche: 0, tapis: 0, recaves: 0, net: 0, mise: 0 }; table.entrer(S, 'moi', 'Moi', 'taupe', now); table.entrer(S, 'toi', 'Toi', 'lievre', now); S.bots = 1 + Math.floor(Math.random() * 4); assert.ok(table.lancer(S, now));
  const riches = () => S.p.reduce((s, p) => s + (p ? p.stack + (['fin', 'pause'].includes(S.phase) ? 0 : jeu === 'poker' ? p.total || 0 : (p.mains?.length ? p.mains.reduce((a, m) => a + m.mise, 0) : p.mise || 0)) : 0), 0);
  let n = 0, avant = 0, rec = 0, tours = 0;
  while (S.n <= coups) {
    if (++tours > coups * 400) throw new Error('partie bloquée ' + JSON.stringify({ ...S, paquet: 0, sabot: 0 })); if (S.phase === 'pause') table.agir(S, 'moi', { a: 'la' }, now); assert.ok(S.du > 0, 'plus rien ne se passe : ' + S.phase + S.tour);
    const p = S.p[S.tour], v = table.vue(S, 'moi', now), h = humain && p && !p.bot; assert.ok(!JSON.stringify(v).includes('"toi"') && !('paquet' in v) && !('sabot' in v));
    if (jeu === 'poker' && S.phase === 'jeu') { assert.equal(v.p.filter((q, i) => q && i !== v.moi && !q.montre && q.cartes.some(x => x >= 0)).length, 0); assert.equal(new Set([...S.board, ...S.p.flatMap(q => q?.cartes || [])]).size, S.board.length + S.p.filter(Boolean).length * 2); }
    if (S.phase === 'mises' && humain) for (const q of S.p) if (q && !q.bot && !q.mise) table.agir(S, q.j, { a: 'mise', x: Math.min(q.stack, 10 + 10 * Math.floor(Math.random() * 20)) }, now);
    if (h && S.phase === 'jeu') { const d = table.vue(S, p.j, now).droit, r = Math.random(); let m = jeu === 'poker' ? r < .12 ? { a: 'passe' } : r < .75 || !d.rel ? { a: 'suit' } : { a: 'relance', x: d.bas + Math.floor(Math.random() ** 3 * (d.haut - d.bas)) } : d.separe && r < .5 ? { a: 'separe' } : d.double && r < .2 ? { a: 'double' } : r < .5 ? { a: 'carte' } : { a: 'reste' }; assert.ok(!table.agir(S, p.j === 'moi' ? 'toi' : 'moi', m, now)); assert.ok(table.agir(S, p.j, m, now), JSON.stringify(m)); }
    else { now = Math.max(now, S.du); table.suite(S, now); if (S.phase === 'mises' || S.n !== n) { const r = S.p.reduce((s, q) => s + (q?.recaves || 0), 0); st.recaves += Math.max(0, r - rec); rec = r; } }
    for (const q of S.p) if (q) assert.ok(q.stack >= 0 && Number.isInteger(q.stack));
    const t = riches(); if (jeu === 'poker') { if (S.n === n && n) assert.equal(t, avant, 'jetons perdus ' + JSON.stringify({ ph: S.phase, res: S.res, p: S.p.map(q => q && [q.stack, q.total, q.couche, q.bot]) })); avant = t; }
    if (S.phase === 'fin' && st.vu !== S) { if (n !== S.n || !S.compte) { st.mains++; if (jeu === 'poker') { if (!S.res.seul) st.abattage++; if (S.p.some(q => q && !q.stack && !q.couche)) st.tapis++; } else for (const e of S.res.g) if (S.p[e.i].bot) { st.net += e.net; st.mise += S.p[e.i].mise; } S.compte = true; } } else S.compte = false;
    n = S.n;
  }
}
const t0 = Date.now(); for (let k = 0; k < 6; k++) { partie('poker', 60, true); partie('poker', 60, false); partie('blackjack', 250, true); partie('blackjack', 60, false); }
// absents : la partie se met en pause, puis reprend
{ const S = table.creer('poker'); let now = 1e12; table.entrer(S, 'a', 'A', 'taupe', now); table.lancer(S, now); for (let i = 0; i < 4000 && S.phase !== 'pause'; i++) { now = Math.max(now, S.du); table.suite(S, now); } assert.equal(S.phase, 'pause'); assert.ok(table.agir(S, 'a', { a: 'la' }, now)); assert.ok(S.du); now = S.du; table.suite(S, now); assert.equal(S.phase, 'jeu');
  table.entrer(S, 'b', 'B', 'zzz', now); assert.ok(table.vue(S, 'b', now).attend); for (let i = 0; i < 400 && S.file.length; i++) { now = Math.max(now, S.du); table.suite(S, now); } assert.ok(table.vue(S, 'b', now).moi >= 0); table.partir(S, 'b', now); assert.equal(table.vue(S, 'b', now).moi, -1); JSON.parse(JSON.stringify(S)); }
for (const [k, s] of Object.entries(stats)) { delete s.vu; console.log(k, JSON.stringify(s), s.mise ? `avantage de la banque ${(-100 * s.net / s.mise).toFixed(1)} %` : ''); } console.log('ok', Date.now() - t0, 'ms');
