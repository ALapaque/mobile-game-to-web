// Les règles, sans aucun dessin : sert aussi à tools/essai.mjs.
// Le tronc fait C colonnes et R étages visibles, avec CACHE étages au-dessus, dans le feuillage.
// Une case vaut 0, ou l'essence du bois × 16 + ses attaches (1 haut, 2 droite, 4 bas, 8 gauche) : un rondin coupé montre ainsi sa coupe.
export const C = 9, R = 16, CACHE = 3, H = R + CACHE, GLAND = 8, ETAGES = 8, PLEIN = 10, BEC = 3;
export const MODES = ['grimpe', 'flanerie', 'sprint'], BUT = 20;
const BOIS = [null, ['....', '####', '....', '....'], ['##', '##'], ['.#.', '###', '...'], ['.##', '##.', '...'], ['##.', '.##', '...'], ['#..', '###', '...'], ['..#', '###', '...'], ['#']];
const tourne = m => m.map((_, y) => m.map((_, x) => m[m.length - 1 - x][y]).join(''));
const cases = m => { const on = (x, y) => m[y]?.[x] === '#', l = []; m.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') l.push([x, y, (on(x, y - 1) && 1) | (on(x + 1, y) && 2) | (on(x, y + 1) && 4) | (on(x - 1, y) && 8)]); })); return l; };
/** FORMES[essence][quart de tour] : liste de [x, y, attaches]. */
export const FORMES = BOIS.map(m => { if (!m) return null; const l = []; for (let i = 0; i < 4; i++) { l.push(cases(m)); m = tourne(m); } return l; });
const LARGE = BOIS.map(m => m ? m.length : 0);

const vide = () => Array(C).fill(0);
function melange() { const s = [1, 2, 3, 4, 5, 6, 7]; for (let i = 6; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; }
export function cree(mode) {
  const g = { mode, mur: Array.from({ length: H }, vide), suite: [], piece: null, nid: 0, garde: false, score: 0, lignes: 0, serie: 0, bec: 0, temps: 0, fini: '' };
  naitre(g); return g;
}
export const niveau = g => 1 + Math.floor(g.lignes / ETAGES);
/** Secondes par étage de chute. */
export const chute = g => g.mode === 'flanerie' ? .95 : g.mode === 'sprint' ? .7 : Math.max(.05, .9 * .84 ** (niveau(g) - 1));
export const tient = (g, p) => FORMES[p.k][p.r].every(([x, y]) => { x += p.x; y += p.y; return x >= 0 && x < C && y < H && y >= 0 && !g.mur[y][x]; });
const place = k => ({ k, r: 0, x: Math.floor((C - LARGE[k]) / 2), y: k === 1 ? CACHE - 2 : k === GLAND ? CACHE - 1 : CACHE - 2 });
/** Le rondin suivant arrive. En flânerie, si le tronc est plein, le pic en vide la moitié. */
function naitre(g, k) {
  while (g.suite.length < 9) g.suite.push(...melange());
  g.piece = place(k || g.suite.shift()); if (tient(g, g.piece)) return 0;
  if (g.mode !== 'flanerie') { g.fini = 'perdu'; return 0; }
  retire(g, Array.from({ length: R / 2 }, (_, i) => H - 1 - i)); for (let y = 0; y < CACHE; y++) g.mur[y] = vide(); return R / 2;
}
export function bouge(g, dx) { const p = { ...g.piece, x: g.piece.x + dx }; if (!tient(g, p)) return false; g.piece = p; return true; }
/** Quart de tour, en se décalant un peu si la place manque. */
export function pivote(g, sens = 1) {
  const p = { ...g.piece, r: (g.piece.r + sens + 4) % 4 };
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1], [0, -1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, -2]]) { const q = { ...p, x: p.x + dx, y: p.y + dy }; if (tient(g, q)) { g.piece = q; return true; } }
  return false;
}
export function descend(g) { const p = { ...g.piece, y: g.piece.y + 1 }; if (!tient(g, p)) return false; g.piece = p; return true; }
export function fond(g) { const p = { ...g.piece }; do p.y++; while (tient(g, p)); return p.y - 1; }
function retire(g, rangs) {
  for (const y of [...rangs].sort((a, b) => a - b)) { if (y > 0) g.mur[y - 1] = g.mur[y - 1].map(c => c & ~4); if (y < H - 1) g.mur[y + 1] = g.mur[y + 1].map(c => c & ~1); g.mur.splice(y, 1); g.mur.unshift(vide()); }
}
export const POINTS = [0, 50, 150, 300, 600];
/** Le rondin se pose. Rend ce qu'il faut pour l'animer ; `avant` est le mur d'avant la coupe. */
export function pose(g) {
  const p = g.piece, posees = FORMES[p.k][p.r].map(([x, y, m]) => { x += p.x; y += p.y; g.mur[y][x] = p.k * 16 + m; return [x, y]; });
  const rangs = [...new Set(posees.map(c => c[1]))].filter(y => g.mur[y].every(Boolean)).sort((a, b) => a - b), n = rangs.length, avant = g.mur.map(r => [...r]), nv = niveau(g);
  const res = { posees, rangs, avant, k: p.k, points: 0, saison: false, gland: false, vide: false, secours: 0 };
  if (n) {
    retire(g, rangs); g.serie++; res.vide = g.mur.every(r => !r.some(Boolean));
    res.points = (POINTS[n] + 40 * (g.serie - 1) + (res.vide ? 1000 : 0)) * (g.mode === 'grimpe' ? nv : 1);
    g.score += res.points; g.lignes += n; g.bec = Math.min(PLEIN, g.bec + n); res.saison = niveau(g) > nv;
    if (n >= 3) { g.suite.unshift(GLAND); res.gland = true; }
  } else { g.serie = 0; if (posees.every(c => c[1] < CACHE) && g.mode !== 'flanerie') g.fini = 'perdu'; }
  g.garde = false; if (g.mode === 'sprint' && g.lignes >= BUT) g.fini = 'gagne';
  if (!g.fini) { const mur = g.mur.map(r => [...r]); res.secours = naitre(g); if (res.secours) res.plein = mur; }
  return res;
}
/** Met le rondin au nid, ou l'échange avec celui qui y dort. Une fois par rondin. */
export function nid(g) { if (g.garde || !g.piece) return false; const k = g.nid; g.nid = g.piece.k; naitre(g, k); g.garde = true; return true; }
/** Coup de bec : les étages du bas partent en copeaux, sans points. */
export function picore(g) {
  if (g.bec < PLEIN || g.fini) return null; const haut = g.mur.findIndex(r => r.some(Boolean)); if (haut < 0) return null;
  const rangs = [H - 3, H - 2, H - 1].filter(y => y >= haut), avant = g.mur.map(r => [...r]); g.bec = 0; retire(g, rangs); return { rangs, avant };
}
/** Une partie relue du téléphone est-elle saine ? */
export function sain(g) {
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  return !!g && MODES.includes(g.mode) && !g.fini && Array.isArray(g.mur) && g.mur.length === H && g.mur.every(r => Array.isArray(r) && r.length === C && r.every(c => c === 0 || int(c, 16, 143)))
    && Array.isArray(g.suite) && g.suite.length > 2 && g.suite.length < 40 && g.suite.every(k => int(k, 1, 8)) && !!g.piece && int(g.piece.k, 1, 8) && int(g.piece.r, 0, 3) && int(g.piece.x, -3, C) && int(g.piece.y, -3, H) && tient(g, g.piece)
    && int(g.nid, 0, 8) && int(g.score, 0, 1e12) && int(g.lignes, 0, 1e7) && int(g.serie, 0, 1e6) && int(g.bec, 0, PLEIN) && Number.isFinite(g.temps) && g.temps >= 0;
}
