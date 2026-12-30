// Compose les 200 niveaux et la liste des mots bonus.
// node niveaux.mjs <mots.json> <dossier de sortie>   (mots.json : voir mots.py)
import fs from 'node:fs';
const [, , SRC, OUT] = process.argv, D = JSON.parse(fs.readFileSync(SRC)), WMAX = 9, HMAX = 8;
export const norm = w => w.replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Écartés des grilles : mots crus, blessants ou tristes, abréviations, sigles et mots étrangers. Ils restent acceptés en bonus.
const NON = new Set(fs.existsSync(new URL('non.txt', import.meta.url)) ? fs.readFileSync(new URL('non.txt', import.meta.url), 'utf8').split(/\s+/) : []);
let seed = 20261230; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pool = Object.entries(D.pool).filter(([w, [f, cg, lem]]) => !NON.has(w) && (lem || (f >= 15 && !cg.startsWith('VER')))).map(([w, [f, cg]]) => ({ w, n: norm(w), f, cg }));
const count = s => { const c = {}; for (const x of s) c[x] = (c[x] || 0) + 1; return c; };
const fits = (w, c) => { const d = {}; for (const x of w) if ((d[x] = (d[x] || 0) + 1) > (c[x] || 0)) return false; return true; };

function layout(words) {
  const cells = new Map(), put = [], key = (x, y) => y * 64 + x;
  const add = (w, x, y, d) => { for (let i = 0; i < w.length; i++) { const k = key(x + (d ? 0 : i), y + (d ? i : 0)), c = cells.get(k); if (c) c.o |= d ? 2 : 1; else cells.set(k, { l: w[i], x: x + (d ? 0 : i), y: y + (d ? i : 0), o: d ? 2 : 1 }); } put.push([w, x, y, d]); };
  add(words[0], 30, 30, words[0].length > HMAX || rnd() < .75 ? 0 : 1);
  const box = () => { let a = 99, b = 99, c = 0, e = 0; for (const p of cells.values()) { a = Math.min(a, p.x); b = Math.min(b, p.y); c = Math.max(c, p.x); e = Math.max(e, p.y); } return [a, b, c, e]; };
  const left = words.slice(1); let stuck = 0;
  while (left.length && stuck < left.length) {
    const w = left.shift(), [a, b, c, e] = box(); let best = null;
    for (const p of cells.values()) for (let i = 0; i < w.length; i++) if (p.l === w[i] && p.o !== 3) {
      const d = p.o === 1 ? 1 : 0, x = p.x - (d ? 0 : i), y = p.y - (d ? i : 0), dx = d ? 0 : 1, dy = d ? 1 : 0;
      if (cells.has(key(x - dx, y - dy)) || cells.has(key(x + dx * w.length, y + dy * w.length))) continue;
      let ok = true, cross = 0;
      for (let j = 0; j < w.length && ok; j++) { const X = x + dx * j, Y = y + dy * j, q = cells.get(key(X, Y)); if (q) { if (q.l !== w[j] || q.o & (d ? 2 : 1)) ok = false; cross++; } else if (cells.has(key(X + dy, Y + dx)) || cells.has(key(X - dy, Y - dx))) ok = false; }
      if (!ok) continue;
      const W = Math.max(c, x + dx * (w.length - 1)) - Math.min(a, x) + 1, H = Math.max(e, y + dy * (w.length - 1)) - Math.min(b, y) + 1;
      if (W > WMAX || H > HMAX) continue;
      const s = cross * 9 - W * H * .5 - Math.abs(W - H) * .6 + rnd() * 5; if (!best || s > best.s) best = { s, x, y, d };
    }
    if (best) { add(w, best.x, best.y, best.d); stuck = 0; } else { left.push(w); stuck++; }
  }
  const [a, b, c, e] = box(); return { put: put.map(([w, x, y, d]) => [w, x - a, y - b, d]), W: c - a + 1, H: e - b + 1, left: left.length, cross: put.reduce((s, p) => s + p[0].length, 0) - cells.size };
}
const plan = L => L === 1 ? [3, 2, 60] : L <= 3 ? [4, 3, 25] : L <= 8 ? [4, 4, 8] : L <= 16 ? [5, 4, 15] : L <= 30 ? [5, 5, 15] : L <= 45 ? [5 + L % 2, 6, 12] : L <= 70 ? [6, 6 + L % 2, 9] : L <= 110 ? [6 + (L % 3 === 0), 7 + L % 2, 6] : L <= 150 ? [6 + L % 2, 8 + L % 2, 5] : [L % 4 ? 7 : 6, 9 + L % 3, 3.5];
const used = new Map(), last = new Map(), bases = new Set(), levels = [];
for (let L = 1; L <= 200; L++) {
  const [n, k, fmin] = plan(L), ease = L % 10 === 1 && L > 20 ? 1 : 0; let best = null;
  const cb = pool.filter(p => p.n.length === n && p.f >= fmin && !bases.has([...p.n].sort().join('')) && !(last.get(p.n) > L - 25)).sort(() => rnd() - .5).slice(0, 160);
  for (const b of cb) {
    const c = count(b.n), can = pool.filter(p => p.f >= fmin && p.n !== b.n && p.n.length <= n && fits(p.n, c)); if (can.length < k - ease - 1) continue;
    const val = p => Math.log(p.f) * .5 + p.n.length * (L > 30 ? 1.1 : .5) - (used.get(p.n) || 0) * .9 - (last.get(p.n) > L - 12 ? 5 : 0) + rnd() * 2;
    const pick = [b.n], how = can.map(p => [val(p), p]).sort((x, y) => y[0] - x[0]); let score = val(b);
    for (const [v, p] of how) { if (pick.length >= k - ease) break; if (pick.some(q => q + 'e' === p.n || p.n + 'e' === q || q + 's' === p.n || p.n + 's' === q)) continue; if (p.n.length === 3 && pick.filter(q => q.length === 3).length >= (L < 10 ? 3 : 2)) continue; pick.push(p.n); score += v; }
    if (pick.length < k - ease) continue; score /= pick.length;
    if (!best || score > best.score) { let g = null; for (let t = 0; t < 90; t++) { const o = [pick[0], ...pick.slice(1).sort((x, y) => y.length - x.length + (rnd() - .5) * 3)], y = layout(o); if (y.left) continue; y.q = y.cross * 3 - y.W * y.H * .4 - Math.max(0, y.H - 7) * 3; if (!g || y.q > g.q) g = y; } if (g) best = { score, b, g }; }
  }
  if (!best) throw new Error('niveau ' + L);
  const by = Object.fromEntries(pool.map(p => [p.n, p.w])); bases.add([...best.b.n].sort().join(''));
  for (const [w] of best.g.put) { used.set(w, (used.get(w) || 0) + 1); last.set(w, L); }
  let s; do s = [...best.b.n].sort(() => rnd() - .5).join(''); while (s === best.b.n);
  levels.push([s, ...best.g.put.map(([w, x, y, d]) => `${by[w]}${d ? 'v' : 'h'}${x}${y}`)].join(' ').replace(/([hv])(\d)(\d)/g, ' $1$2$3').replace(/ ([hv]\d\d)/g, '/$1'));
}
const sets = [...new Set(levels.map(l => l.split(' ')[0]))].map(count), bonus = D.valid.filter(w => sets.some(c => fits(norm(w), c)));
fs.writeFileSync(OUT + '/niveaux.js', `// Écrit par tools/niveaux.mjs. Mots choisis d'après Lexique 3.83 (New et Pallier, lexique.org), CC BY-SA 4.0 : ce fichier garde cette licence.\n// Une ligne par niveau : les lettres, puis chaque mot avec son sens (h ou v), sa colonne et sa ligne.\nexport const NIVEAUX = \`${levels.join('\n')}\`.split('\\n');\n`);
fs.writeFileSync(OUT + '/mots.js', `// Écrit par tools/niveaux.mjs. Mots acceptés, tirés du dictionnaire orthographique français 7.5 (Grammalecte, grammalecte.net), MPL 2.0 : ce fichier garde cette licence.\nexport const MOTS = '${bonus.join(' ')}';\n`);
console.log(levels.length, 'niveaux', bonus.length, 'bonus', used.size, 'mots distincts', [...used.values()].reduce((a, b) => a + b, 0), 'au total');
if (process.argv[4]) fs.writeFileSync(process.argv[4], [...used.keys()].map(n => pool.find(p => p.n === n).w).sort().join(' '));
