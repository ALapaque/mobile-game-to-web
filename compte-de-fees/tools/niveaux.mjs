// Fabrique js/niveaux.js : 200 grilles à solution unique, toutes résolubles par raisonnement. node tools/niveaux.mjs
import { writeFileSync } from 'node:fs';
import { parse, deduce, value } from '../js/regles.js';
let s = 20261230; const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), one = a => a[int(0, a.length - 1)], mixed = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Difficulté : taille, nombre de calculs, signes, plus grand nombre, cases à trouver, inconnues par calcul, calculs longs
function plan(l) {
  const breath = l > 12 && l % 5 === 1;                          // une grille plus douce après chaque série de cinq
  const t = Math.min(1, (l - 1) / 150) * (breath ? .6 : 1);
  return {
    W: l < 4 ? 3 : l < 12 ? 4 : 5, H: l < 4 ? 3 : l < 9 ? 4 : t < .25 ? 5 : 6,
    eqs: l < 3 ? 2 + l : Math.round(4 + 10 * Math.min(1, t * 1.6 + (l > 8 ? .12 : 0))),
    ops: l < 7 ? '+-' : l < 16 ? '++--×' : l < 26 ? '+-××' : '+-××÷', max: l < 7 ? 12 : l < 16 ? 20 : Math.round(24 + 75 * t),
    hide: l < 4 ? 2 + l : Math.round(5 + 11 * Math.min(1, t * 1.35 + .1)), free: l < 14 ? 2 : 3, long: l > 60 ? .16 : 0,
  };
}
function build(p) {
  const num = new Map(), eqs = [], K = (x, y) => y * 10 + x, used = new Set();
  for (let tries = 0; eqs.length < p.eqs && tries < 500; tries++) {
    const h = eqs.length ? rnd() < .5 : true, len = rnd() < p.long ? 4 : 3, side = h ? p.W : p.H; if (len > side) continue;
    const x = int(0, h ? p.W - len : p.W - 1), y = int(0, h ? p.H - 1 : p.H - len), at = [...Array(len)].map((_, k) => K(h ? x + k : x, h ? y : y + k)), d = h ? 'h' : 'v';
    if (at.some(c => used.has(d + c))) continue;                   // deux calculs ne se suivent jamais sur une même ligne
    const before = h ? (x ? at[0] - 1 : -1) : (y ? at[0] - 10 : -1), after = h ? (x + len < p.W ? at.at(-1) + 1 : -1) : (y + len < p.H ? at.at(-1) + 10 : -1); void before; void after;
    const cross = at.filter(c => num.has(c)).length; if (eqs.length && !cross) continue; if (cross === len && rnd() < .5) continue;
    let ok = null;
    for (let q = 0; q < 400 && !ok; q++) {
      const ops = [...Array(len - 2)].map(() => one(p.ops)); if (len === 4 && '+-'.includes(ops[0]) && '×÷'.includes(ops[1])) continue; // même résultat avec ou sans priorités
      const n = at.slice(0, -1).map((c, k) => num.get(c) ?? (k && '×÷'.includes(ops[k - 1]) ? int(2, Math.min(12, p.max)) : ops[0] === '×' ? int(2, 14) : int(1, p.max)));
      const r = value(n, ops); if (!(r >= 1) || r > p.max || (num.has(at.at(-1)) && num.get(at.at(-1)) !== r)) continue;
      if (ops.some((o, k) => '×÷'.includes(o) && (n[k + 1] === 1 || n[k] === 1))) continue;
      ok = { n: [...n, r], ops };
    }
    if (!ok) continue; at.forEach((c, k) => { num.set(c, ok.n[k]); used.add(d + c); }); eqs.push({ d, at, ops: ok.ops });
  }
  if (eqs.length < p.eqs) return null;
  const xs = [...num.keys()].map(c => c % 10), ys = [...num.keys()].map(c => Math.floor(c / 10)), x0 = Math.min(...xs), y0 = Math.min(...ys);
  if (new Set(eqs.map(e => e.d)).size < 2) return null;
  const open = new Set(), text = o => eqs.map(e => e.d + (e.at[0] % 10 - x0) + (Math.floor(e.at[0] / 10) - y0) + e.at.map((c, k) => num.get(c) + (o.has(c) ? '_' : '') + (k < e.ops.length ? e.ops[k] : k === e.ops.length ? '=' : '')).join('')).join(' ');
  let best = null;
  for (const c of mixed(num.keys())) {
    if (open.size >= p.hide) break; open.add(c);
    const d = eqs.every(e => e.at.filter(a => open.has(a)).length <= p.free) && deduce(parse(text(open))); if (d) best = d; else open.delete(c);
  }
  if (open.size < p.hide || !best) return null;
  const idle = eqs.filter(e => !e.at.some(a => open.has(a))).length;
  return { src: text(open), work: best.work, idle, open: open.size };
}
const out = [], seen = new Set();
for (let l = 1; l <= 200; l++) {
  const p = plan(l), found = []; let tries = 0;
  while (found.length < 24 && tries++ < 6000) { const b = build(p); if (b && !b.idle && !seen.has(b.src)) found.push(b); if (tries % 1500 === 0 && !found.length) p.hide--; }
  if (!found.length) throw Error('niveau ' + l);
  found.sort((a, b) => a.work - b.work); const c = found[Math.floor((found.length - 1) * (l < 8 ? 0 : Math.min(1, .3 + l / 220)))]; seen.add(c.src); out.push(c.src);
  if (l < 12 || l % 15 === 0) console.log(l, 'calculs', p.eqs, 'à trouver', c.open, 'effort', c.work, 'essais', tries, c.src);
}
writeFileSync(new URL('../js/niveaux.js', import.meta.url), '// Écrit par tools/niveaux.mjs, ne pas modifier à la main.\nexport const LEVELS = `\n' + out.join('\n') + '\n`.trim().split(\'\\n\');\n');
