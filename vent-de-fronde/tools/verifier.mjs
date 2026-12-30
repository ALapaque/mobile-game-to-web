// Vérifie que chaque niveau tient debout et se gagne en trois étoiles (la moitié des fromages).
//   node tools/verifier.mjs --rejouer      Rejoue seulement les solutions déjà trouvées (une seconde).
//   node tools/verifier.mjs [niveau…]      Écrit js/solutions.js. Avec des numéros, ne refait que ces niveaux.
import { Partie, PULL, DT } from '../js/regles.js';
import { LEVELS } from '../js/niveaux.js';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { writeFileSync, existsSync } from 'node:fs';
import { cpus } from 'node:os';
const ASK = process.argv.length > 2;
const run = (n, shots) => { // shots : [angle, force, instant du pouvoir]
  const p = new Partie(n); let i = 0, t0 = 0;
  while (p.t < 90) {
    if (!p.reste) return { win: i, left: 0, p };
    if (p.libre && i < shots.length && (!i || p.calme || p.t - t0 > 6)) { const [a, f, k] = shots[i++]; p.tire(-Math.cos(a) * f * PULL, -Math.sin(a) * f * PULL); t0 = p.t; p.tap = k; }
    if (p.tap != null && p.t - t0 >= p.tap) { p.pouvoir(); p.tap = null; }
    p.step(); if (i === shots.length && p.calme) break;
  }
  const hp = p.rats.reduce((s, r) => s + (r.dead ? 0 : .5 + .5 * r.hp / r.max), 0), dam = p.blocs.reduce((s, b) => s + (b.dead ? 1 : 0), 0) / p.blocs.length; return { win: p.reste ? 0 : i, left: p.reste, score: hp - dam * .4, p };
};
function check(id) {
  const n = LEVELS[id], out = { id };
  { const p = new Partie(n), at = o => [o.b.getPosition().x, o.b.getPosition().y], all = [...p.blocs, ...p.rats], a = all.map(at); all.forEach(o => o.b.setAwake(true)); for (let i = 0; i < 240; i++) p.step(); out.bouge = Math.max(...all.map((o, i) => o.b ? Math.hypot(at(o)[0] - a[i][0], at(o)[1] - a[i][1]) : 99)); if (p.reste < n.rats.length) out.bouge = 99; out.haut = Math.max(...n.blocs.map(b => b[2] + b[4])); }
  let seed = id * 7919 + 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const q = v => +v.toFixed(4), tap = c => c === 'camembert' ? null : q(.25 + rnd() * .75);
  // Joueur au hasard mais pas idiot : combien de parties gagnées ?
  let best = 99; const shot = c => [q((-10 + rnd() * 75) * Math.PI / 180), q(.6 + rnd() * .4), tap(c)];
  // Recherche : à chaque fromage, on garde les meilleurs tirs
  let beam = [{ shots: [], score: 99 }];
  for (let k = 0; k < n.fromages.length && best === 99; k++) { const next = []; for (const b of beam) for (let j = 0; j < 150 / beam.length; j++) { const s = [...b.shots, shot(n.fromages[k])], r = run(n, s); if (r.win) { best = Math.min(best, r.win); out.shots = s; break; } next.push({ shots: s, score: r.score }); } beam = next.sort((a, b) => a.score - b.score).slice(0, 5); }
  out.best = best; let w = 0; const N = ASK ? 40 : 12; for (let j = 0; j < N; j++) if (run(n, n.fromages.map(shot)).win) w++; out.hasard = w / N; return out;
}
if (isMainThread && process.argv[2] === '--rejouer') { const { SOLUTIONS } = await import('../js/solutions.js'), ko = LEVELS.map((n, i) => SOLUTIONS[i] && SOLUTIONS[i].length <= Math.ceil(n.fromages.length / 2) && run(n, SOLUTIONS[i]).win ? 0 : i + 1).filter(Boolean); console.log(ko.length ? 'À refaire : ' + ko.join(' ') : 'Les 60 solutions gagnent'); if (ko.length) process.exitCode = 1; }
else if (!isMainThread) parentPort.on('message', id => parentPort.postMessage(check(id)));
else {
  const ask = process.argv.slice(2).map(v => v - 1), todo = ask.length ? ask : LEVELS.map((_, i) => i), all = todo.length, res = []; let bad = 0;
  await Promise.all(Array.from({ length: Math.min(cpus().length, all) }, () => new Promise(ok => { const w = new Worker(new URL(import.meta.url)); const go = () => { if (!todo.length) { w.terminate(); return ok(); } w.postMessage(todo.shift()); }; w.on('message', r => { res.push(r); go(); }); w.on('error', e => { console.error(e); process.exit(1); }); go(); })));
  res.sort((a, b) => a.id - b.id).forEach(r => { const n = LEVELS[r.id].fromages.length, ok = r.best <= Math.ceil(n / 2) && r.bouge < .4; if (!ok) bad++; console.log(`${ok ? '  ' : '!!'} ${String(r.id + 1).padStart(2)}  meilleur ${r.best}/${n}  au hasard ${Math.round(r.hasard * 100)} %  bouge ${r.bouge.toFixed(2)}  haut ${r.haut.toFixed(1)}`); });
  console.log(bad ? `${bad} à revoir` : 'Tout est bon'); if (bad) process.exitCode = 1;
  const file = new URL('../js/solutions.js', import.meta.url), old = existsSync(file) ? (await import(file)).SOLUTIONS : []; for (const r of res) old[r.id] = r.shots || null;
  writeFileSync(file, `// Écrit par tools/verifier.mjs : des tirs gagnants, [angle, force, instant du pouvoir], pour le coup de pouce\nexport const SOLUTIONS = ${JSON.stringify(LEVELS.map((_, i) => old[i] || null))};\n`);
}
