// Vérifie chaque niveau : cartes au complet, aucun mot qui irait dans deux familles, et une partie gagnée dans les coups donnés, rejouée avec les règles du jeu.
import { LEVELS } from '../js/niveaux.js';
import { deal, playout, clone, move, draw, can, won, names, moves } from '../js/regles.js';
import { FAMILLES, key } from './lire.mjs';
let bad = 0; const no = (l, t) => { bad++; console.log('niveau', l + 1, t); };
LEVELS.forEach((lv, l) => {
  const w = names(lv), want = w.flatMap((x, f) => x.map((_, i) => f * 16 + i)).sort((a, b) => a - b).join(), got = [...lv.c.flat(), ...lv.p].sort((a, b) => a - b).join(); if (want !== got) no(l, 'cartes');
  if (lv.c.length !== 4 || w.some(x => x.length < 4 || x.length > 16)) no(l, 'forme');
  const src = w.map(x => FAMILLES.find(f => f.name === x[0])); w.forEach((x, f) => x.slice(1).forEach(m => { if (!src[f].words.includes(m)) no(l, 'mot inconnu ' + m); src.forEach((g, k) => { if (k !== f && g.fits.has(key(m))) no(l, `« ${m} » irait aussi dans ${g.name}`); }); }));
  const s = deal(lv); let log, n = Infinity; for (let r = 0; r < 400 && n > lv.n; r++) { log = []; n = playout(s, Math.random, 400, log); }
  const q = clone(s); for (const m of log) { if (m) { if (!can(q, ...m)) no(l, 'coup interdit'); move(q, ...m); } else draw(q); }
  if (n > lv.n || !won(q) || q.left < 0) no(l, 'pas de victoire trouvée');
});
console.log(LEVELS.length, 'niveaux,', bad, 'défauts'); process.exitCode = bad ? 1 : 0;
