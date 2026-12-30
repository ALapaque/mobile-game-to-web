// Vérifie chaque parcours : un joueur parfait doit finir, avec et sans les notes d'or, et chaque appui doit pardonner un écart.
import { MORCEAUX } from '../js/morceaux.js';
import { build, robot } from '../js/regles.js';
let bad = 0;
for (const m of MORCEAUX) {
  m.piste.forEach((b, i) => { if (b.length !== m.mesure * 2) { console.log(m.id, 'mesure', i + 1, 'fait', b.length); bad++; } });
  const w = build(m), ms = 60000 / m.bpm, at = s => `mesure ${1 + Math.floor(s.t / m.mesure)} temps ${(s.t % m.mesure + 1).toFixed(2)} (${s.dead})`;
  const snaps = [], a = robot(w, { snaps }), b = robot(w, { stars: true }), tol = w.presses.map((c, i) => { const t = d => { let k = 0; for (; k < .3; k += .02) if (robot(w, { off: j => j === i ? d * (k + .02) : 0, from: snaps[Math.max(0, Math.floor(c.t) - 2)], until: c.t + 3 }).s.dead) break; return k * ms; }; return [t(-1), t(1), c.t]; });
  const worst = tol.reduce((p, q) => Math.min(q[0], q[1]) < Math.min(p[0], p[1]) ? q : p);
  if (!a.s.done || !b.s.done || b.s.star.length !== 3 || Math.min(worst[0], worst[1]) < 40) bad++;
  console.log(m.nom.padEnd(20), a.s.done ? 'fini' : 'MORT ' + at(a.s), '|', b.s.done ? b.s.star.length + ' notes' : 'MORT avec notes ' + at(b.s), '|', Math.round(w.beats * ms / 1000) + ' s', w.presses.length + ' appuis | marge moyenne', Math.round(tol.reduce((s, q) => s + Math.min(q[0], q[1]), 0) / tol.length) + ' ms, la plus juste', worst.slice(0, 2).map(Math.round) + ' ms à la mesure', 1 + Math.floor(worst[2] / m.mesure));
}
process.exitCode = bad ? 1 : 0;
