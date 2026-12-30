// Écrit js/niveaux.js : node tools/niveaux.mjs. Refaire change toutes les donnes.
import { writeFileSync } from 'node:fs';
import { FAMILLES, key } from './lire.mjs';
import { deal, playout } from '../js/regles.js';
let seed = 20261230; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const N = 200, used = FAMILLES.map(() => 0), last = FAMILLES.map(() => -99), wordUse = new Map();
/** Réglages d'un niveau : familles, mots par famille, chaises, cartes cachées, marge de coups, part des parties gagnées par le joueur simulé. */
function plan(l) {
  if (l === 1) return { k: 2, w: [3, 3], s: 2, h: [0, 0, 1, 1], slack: 2.2, rate: [.97, 1] };
  if (l === 2) return { k: 3, w: [3, 3], s: 3, h: [0, 1, 1, 2], slack: 2, rate: [.95, 1] };
  if (l <= 5) return { k: 4, w: [3, 4], s: 3, h: [1, 1, 2, 2], slack: 1.8, rate: [.9, 1] };
  const t = Math.min(1, (l - 5) / 115), rest = l % 10 === 1, peak = l % 10 === 0, q = Math.max(0, t + (peak ? .15 : rest ? -.25 : (l % 3 - 1) * .05));
  const k = Math.min(9, Math.round(4.3 + q * 4.2)), three = l > 24 && (l % 4 === 2 || q > .9 && l % 2 === 0), h = q < .15 ? [1, 2, 2, 3] : q < .4 ? [2, 2, 3, 4] : q < .7 ? [2, 3, 4, 5] : [3, 4, 5, 6];
  return { k: three ? Math.min(k, 7) : k, w: q < .3 ? [3, 5] : [3, 6], s: three ? 3 : 4, h, slack: 1.6 - .32 * Math.min(1, q), rate: [Math.max(.35, .85 - .5 * q), 1] };
}
const levels = [];
for (let l = 1; l <= N; l++) {
  const p = plan(l), cap = l <= 6 ? 1 : l <= 20 ? 2 : 3; let made;
  for (let tries = 0; !made; tries++) {
    if (tries > 4000) throw Error('niveau ' + l);
    // Les familles les moins vues d'abord, jamais deux qui se confondent
    const hardWanted = l <= 20 ? 0 : Math.round(p.k * Math.min(.5, l / 200)), set = [], tags = new Set();
    const order = FAMILLES.map((f, i) => ({ i, v: used[i] * 3 + rnd() * 3 + (l - last[i] < 9 ? 50 : 0) })).sort((a, b) => a.v - b.v).map(x => x.i);
    const add = ok => { for (const i of order) { if (set.length >= p.k) return; const f = FAMILLES[i]; if (set.includes(i) || f.hard > cap || !ok(f) || f.tags.some(t => tags.has(t))) continue; set.push(i); f.tags.forEach(t => tags.add(t)); if (ok.max && set.length >= ok.max) return; } };
    const hard = f => f.hard === 3; hard.max = hardWanted; if (hardWanted) add(hard); add(f => l <= 20 || f.hard < 3); if (set.length < p.k) continue;
    const words = set.map((i, a) => { const f = FAMILLES[i], n = pick(...p.w); return mix(f.words.filter(w => !set.some((j, b) => b !== a && FAMILLES[j].fits.has(key(w))))).sort((x, y) => (wordUse.get(f.name + x) || 0) - (wordUse.get(f.name + y) || 0)).slice(0, n); });
    if (words.some(w => w.length < 3)) continue; const all = words.flat().map(key); if (new Set(all).size < all.length) continue;
    const cards = mix(words.flatMap((w, a) => [a * 16, ...w.map((_, b) => a * 16 + b + 1)])), c = p.h.map(h => cards.splice(0, h + 1)); if (!cards.length) continue;
    const lv = { f: set.map((i, a) => [FAMILLES[i].name, ...words[a]].join('|')), c, p: cards, s: p.s, n: 999 };
    const runs = Array.from({ length: 80 }, () => playout(deal(lv), rnd)).filter(Number.isFinite).sort((a, b) => a - b), rate = runs.length / 80;
    if (rate < p.rate[0] || rate > p.rate[1]) continue;
    lv.n = Math.ceil(runs[Math.floor(runs.length * .4)] * p.slack / 1.25 / 5) * 5 + (l < 6 ? 5 : 0); if (runs[Math.floor(runs.length * .1)] > lv.n) continue;
    made = lv; lv.rate = rate; lv.win = runs.filter(n => n <= lv.n).length / 80; set.forEach((i, a) => { used[i]++; last[i] = l; words[a].forEach(w => { const k = FAMILLES[i].name + w; wordUse.set(k, (wordUse.get(k) || 0) + 1); }); });
  }
  levels.push(made);
  if (l < 12 || l % 10 < 3) console.log(l, 'familles', made.f.length, 'cartes', made.c.flat().length + made.p.length, 'pioche', made.p.length, 'chaises', made.s, 'coups', made.n, 'réussite', made.rate.toFixed(2), 'dans les coups', made.win.toFixed(2));
}
writeFileSync(new URL('../js/niveaux.js', import.meta.url), '// Écrit par tools/niveaux.mjs. Format : js/regles.js.\nexport const LEVELS = [\n' + levels.map(({ f, c, p, s, n }) => JSON.stringify({ f, c, p, s, n })).join(',\n') + '\n];\n');
console.log('familles vues', Math.min(...used), 'à', Math.max(...used), used.filter(u => !u).length, 'jamais');
