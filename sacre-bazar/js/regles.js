// Règles et fabrique de niveaux. Les pièces sont calculées à partir de leur numéro : les mêmes pour tous, sans fin.
import { OBJETS } from './objets.js';
export const LARGE = 10, PER = 10;
export const PIECES = [
  { id: 'chambre', nom: 'La chambre', cats: ['jouets', 'livres', 'habits'] },
  { id: 'cuisine', nom: 'La cuisine', cats: ['vaisselle', 'manger', 'cuisson'] },
  { id: 'bain', nom: 'La salle de bains', cats: ['soin', 'linge', 'jouets'] },
  { id: 'garage', nom: 'Le garage', cats: ['outils', 'peinture', 'sport'] },
  { id: 'salon', nom: 'Le salon', cats: ['musique', 'livres', 'plantes'] },
  { id: 'veranda', nom: 'La véranda', cats: ['plantes', 'jardin', 'manger'] },
  { id: 'grenier', nom: 'Le grenier', cats: ['habits', 'musique', 'peinture'] },
];
export const piece = n => PIECES[Math.floor((n - 1) / PER) % PIECES.length];

export function hasard(seed) { let a = seed >>> 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** Mélange qui donne le même résultat dans tous les navigateurs */
const mele = (a, r) => a.map(v => [r(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

/* ---------- règles ---------- */
/** L'objet a-t-il le droit d'aller dans cette case ? Donne la raison du refus, ou '' */
export function refus(c, o) { return o.hang && !c.croc ? 'suspend' : !o.hang && c.croc ? 'croc' : c.cat && c.cat !== o.cat ? 'cat' : c.col != null && c.col !== o.c ? 'col' : o.h > c.h ? 'haut' : ''; }
export const pris = (list, objs) => list.reduce((s, i) => s + objs[i].w, 0);
/** Une étagère « escalier » veut ses objets du plus petit au plus grand. */
export const range = (c, list, objs) => !c.tri || list.every((i, k) => !k || objs[list[k - 1]].h <= objs[i].h);
/** Les objets bien rangés */
export const bons = (lv, at) => at.reduce((s, list, k) => s + (range(lv.cases[k], list, lv.objs) ? list.length : 0), 0);

/* ---------- fabrique ---------- */
const COUPES = [[[5, 5]], [[4, 6], [6, 4], [5, 5], [3, 7], [7, 3]], [[4, 6], [6, 4], [3, 7], [7, 3], [3, 4, 3], [4, 3, 3], [3, 3, 4]]];
function essai(n, r) {
  const { cats } = piece(n), pick = a => a[Math.floor(r() * a.length)], few = n < 3 ? 2 : n < 12 ? 3 : r() < .45 ? 4 : 3;
  const croc = n >= 6 && r() < .7, hs = [...Array(few)].map(() => r() < .5 ? 2 : 3); if (croc) hs[0] = 3; if (!hs.includes(3)) hs[few - 1] = 3; if (hs.reduce((a, b) => a + b) > (few === 4 ? 9 : 8)) return null;
  const cases = []; let y = 0;
  hs.forEach((h, k) => { const cut = pick(COUPES[n < 3 ? 0 : n < 15 ? 1 : 2]); let x = 0; cut.forEach((w, j) => { const c = { x, y, w, h, k }; if (croc && !k && j === 0) c.croc = true; cases.push(c); x += w; }); y += h; });
  // Étiquettes : une famille, une couleur, un escalier, ou rien du tout
  const order = mele(cats, r); let q = 0;
  for (const c of cases) {
    if (c.croc) { if (n >= 16 && r() < .3) c.col = Math.floor(r() * 5); continue; }
    if (q < 3) { c.cat = order[q++]; } else { const d = r(); if (n >= 11 && d < .38) c.col = Math.floor(r() * 5); else if (n >= 4 && d < .72) { /* étagère libre */ } else c.cat = pick(cats); }
    if (n >= 21 && c.h === 3 && c.w >= 5 && r() < .55) c.tri = true;
  }
  if ((n === 11 || n === 12) && !cases.some(c => c.col != null) || (n === 21 || n === 22) && !cases.some(c => c.tri) || (n === 6 || n === 7) && !croc || (n === 4 || n === 5) && cases.every(c => c.cat)) return null;
  // Remplissage : la solution existe donc toujours
  const pool = Object.values(OBJETS).filter(o => cats.includes(o.cat)), objs = [], seen = {}, sol = cases.map(() => []);
  for (const [k, c] of cases.entries()) {
    let room = c.w - (n < 4 ? 1 : r() < Math.max(.1, .6 - n * .01) ? 1 : 0), guard = 0; const mine = [];
    while (room > 0 && guard++ < 40) {
      const ok = pool.filter(o => o.hang === !!c.croc && o.w <= room && o.h <= c.h && (!c.cat || o.cat === c.cat) && (c.col == null || o.cols.includes(c.col)) && (mine.length || c.croc || c.h < 3 || o.h === 3) && (room - o.w !== 1 || !c.croc)); if (!ok.length) break;
      const o = ok.map(o => [(seen[o.k] || 0) + r() * .8, o]).sort((a, b) => a[0] - b[0])[0][1], col = c.col ?? pick(o.cols), id = o.k + col; if ((seen[id] || 0) > 0 && guard < 30) continue;
      seen[id] = 1; seen[o.k] = (seen[o.k] || 0) + 1; mine.push({ k: o.k, c: col, w: o.w, h: o.h, cat: o.cat, hang: o.hang, n: k, box: -1 }); room -= o.w;
    }
    if (!mine.length || room > 2) return null; if (c.tri) { mine.sort((a, b) => a.h - b.h); if (new Set(mine.map(o => o.h)).size < 2) return null; }
    for (const o of mine) { sol[k].push(objs.length); objs.push(o); }
  }
  if (objs.length > (n < 3 ? 12 : 22) || objs.length < 7) return null;
  return { n, cases, objs, sol, rows: hs };
}
/** Part des rangements faits au hasard qui se bloquent : plus elle est haute, plus il faut réfléchir. */
export function piege(lv, r, tries = 24) {
  let bad = 0;
  for (let t = 0; t < tries; t++) { const left = lv.cases.map(c => c.w), order = mele(lv.objs.map((_, i) => i), r); for (const i of order) { const o = lv.objs[i], ok = lv.cases.map((c, k) => k).filter(k => !refus(lv.cases[k], o) && left[k] >= o.w); if (!ok.length) { bad++; break; } left[ok[Math.floor(r() * ok.length)]] -= o.w; } }
  return bad / tries;
}
export function niveau(n) {
  const r = hasard(n * 7919 + 13), want = n < 4 ? 0 : Math.min(.96, .3 + n * .012); let best = null, gap = 9, kept = 0;
  for (let t = 0; t < 900 && kept < 14; t++) { const lv = essai(n, r); if (!lv) continue; kept++; const p = piege(lv, r), g = Math.abs(p - want); if (g < gap) { gap = g; best = lv; best.piege = p; } }
  // Cartons fermés : quelques objets y attendent
  const many = n < 8 ? 0 : n < 35 ? 1 : 2, size = Math.min(4, Math.floor(best.objs.length / 4)); best.cartons = many; const mix = mele(best.objs.map((_, i) => i), r); for (let b = 0; b < many; b++) mix.splice(0, size).forEach(i => { best.objs[i].box = b; });
  // Le désordre : chaque objet cherche l'endroit le plus dégagé parmi quelques-uns tirés au sort
  const spots = []; const put = big => { let win, far = -1; for (let t = 0; t < 14; t++) { const p = [r(), r()], d = Math.min(...spots.map(q => Math.hypot((p[0] - q[0]) * 1.9, p[1] - q[1]) - q[2]), 9); if (d > far) { far = d; win = p; } } spots.push([...win, big]); return win; };
  best.boites = [...Array(many)].map(() => put(.12)); for (const o of best.objs) { [o.fx, o.fy] = put(o.w * o.h * .012); const lie = o.h > o.w; o.rot = lie ? (r() < .5 ? -1 : 1) * (68 + r() * 40) : (r() - .5) * 56; }
  best.sig = best.objs.map(o => o.k + o.c).join();
  return best;
}
