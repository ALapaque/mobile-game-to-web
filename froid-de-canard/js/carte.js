// La carte : des clairières reliées par des chemins, entourées de talus de neige. Aucun affichage ici.
export const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s), s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s, ((s ^ s >>> 14) >>> 0) / 4294967296));
const cercle = (x, z, r, q) => ({ x, z, x2: x, z2: z, r, q }), chemin = (x, z, x2, z2, r, q) => ({ x, z, x2, z2, r, q });
const bas = (p, x, z) => {
  if (p.w) { const a = Math.abs(x - p.x) - p.w + 2, b = Math.abs(z - p.z) - p.d + 2; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 2; }
  const dx = p.x2 - p.x, dz = p.z2 - p.z, l = dx * dx + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / l)) : 0; return Math.hypot(x - p.x - dx * t, z - p.z - dz * t) - p.r;
};
function exact(M, x, z) { let d = 99; for (const p of M.formes) { const v = bas(p, x, z), h = Math.max(0, 1.6 - Math.abs(d - v)) / 1.6; d = Math.min(d, v) - h * h * .4; } return d; }
// Distances calculées une fois sur une grille d'un demi-mètre, puis lissées : la même question revient des centaines de fois par image
const N = 512, grille = M => M.grille || (Object.defineProperty(M, 'grille', { value: { d: new Float32Array(N * N).fill(NaN), q: new Int8Array(N * N).fill(-1) } }), M.grille);
function noeud(M, D, i, j) { if (i < 0 || j < 0 || i >= N || j >= N) return 99; const k = j * N + i, v = D[k]; return v === v ? v : D[k] = exact(M, i / 2 - N / 4, j / 2 - N / 4); }
/** Distance au bord du terrain praticable : négative à l'intérieur. */
export function bord(M, x, z) { const D = grille(M).d, u = (x + N / 4) * 2, v = (z + N / 4) * 2, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (noeud(M, D, i, j) * (1 - a) + noeud(M, D, i + 1, j) * a) * (1 - b) + (noeud(M, D, i, j + 1) * (1 - a) + noeud(M, D, i + 1, j + 1) * a) * b; }
export function zoneDe(M, x, z) { const Q = grille(M).q, k = Math.round((z + N / 4) * 2) * N + Math.round((x + N / 4) * 2); if (Q[k] >= 0) return Q[k]; let d = 99, q = 0; for (const p of M.formes) { const v = bas(p, x, z); if (v < d) { d = v; q = p.q; } } return Q[k] = q; }

const LISTE = {
  1: [['sapin', 34], ['grandsapin', 9], ['fagot', 9], ['caisse', 5], ['valise', 5], ['banc', 3]],
  2: [['caisse', 9], ['fauteuil', 9], ['velo', 8], ['poele', 9], ['auto', 6], ['valise', 8], ['banc', 6], ['sapin', 7], ['grandsapin', 5]],
  3: [['cristal', 20], ['grandcristal', 6], ['barque', 7], ['caisse', 4], ['grandsapin', 6], ['poele', 4]],
  4: [['charbon', 17], ['cuivre', 14], ['wagonnet', 6], ['caisse', 4], ['cristal', 6], ['grandsapin', 5]],
  5: [['cristal', 6], ['grandcristal', 5], ['cuivre', 4], ['charbon', 4]],
};
const EXPED = [
  { nom: 'Halte des Sapins', l: [['grandsapin', 14], ['fagot', 6], ['caisse', 6], ['valise', 8], ['cristal', 6]] },
  { nom: 'Halte du Bourg', l: [['auto', 5], ['poele', 8], ['fauteuil', 9], ['velo', 6], ['charbon', 5]] },
  { nom: 'Halte des Carrières', l: [['cuivre', 11], ['charbon', 10], ['wagonnet', 4], ['cristal', 6]] },
  { nom: 'Halte des Glaces', l: [['cristal', 14], ['grandcristal', 7], ['barque', 5], ['cuivre', 5]] },
];
function seme(M, R, q, liste, garde) {
  const F = M.formes.filter(p => p.q === q && p.r > 5); if (!F.length) return; const W = F.map(p => p.r * p.r), S = W.reduce((a, b) => a + b);
  for (const [k, n] of liste) for (let i = 0; i < n; i++) for (let e = 0; e < 60; e++) {
    let u = R() * S, j = 0; while ((u -= W[j]) > 0) j++; const p = F[j], a = R() * 6.283, d = Math.sqrt(R()) * p.r, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, g = k === 'auto' || k === 'barque' ? 2.3 : 1.55;
    if (bord(M, x, z) > -1 || M.objets.some(o => Math.hypot(o.x - x, o.z - z) < g + (o.k === 'auto' || o.k === 'barque' ? 1 : 0) + (o.k === 'glacon' ? 1 : 0)) || M.murs.some(m => Math.abs(x - m.x) < m.w + 1.2 && Math.abs(z - m.z) < m.d + 1.2) || garde.some(s => Math.hypot(s.x - x, s.z - z) < 3)) continue;
    M.objets.push({ k, x, z, q, a: R() * 6.283, s: .88 + R() * .26, v: Math.floor(R() * 4) }); break;
  }
}
export function carteGare(sites) {
  const M = {
    nom: 'gare', depart: { x: 2, z: 2 }, objets: [], maisons: [],
    formes: [{ x: 0, z: 0, w: 13.5, d: 10.5, q: 0 },
      chemin(-12, -2, -22, -4, 2.9, 1), cercle(-31, -7, 10.5, 1), cercle(-41, -15, 8.5, 1), cercle(-33, -20, 7.5, 1),
      chemin(8, -9, 8, -23, 2.8, 2), cercle(8, -34, 12, 2), cercle(22, -38, 9, 2), cercle(-6, -41, 9, 2),
      chemin(12, 0, 23, 0, 2.8, 3), cercle(36, 1, 13.5, 3), cercle(48, 11, 8, 3),
      chemin(-10.6, 9, -10.6, 23, 2.7, 4), cercle(-11, 33, 11, 4), cercle(-26, 38, 8, 4), cercle(3, 39, 8, 4),
      chemin(8, -45, 8, -59, 2.9, 5), cercle(8, -71, 13.5, 5)],
    murs: [{ x: -5, z: -8.5, w: 7, d: 1.7 }, { x: -3.4, z: 7.6, w: 4.6, d: 1 }, { x: 6.6, z: 7.6, w: 1.3, d: .9 }, ...['etabli', 'couture', 'buffet', 'consigne', 'marrons'].map(k => ({ x: sites[k].x, z: sites[k].z - 1.4, w: 1, d: .4 }))],
  };
  // Les maisons du village, au bord nord : ailleurs, elles cacheraient le canard
  for (const [x, z, v] of [[-6.6, -49.4, 1], [.8, -46.4, 0], [14.6, -45, 2], [21.4, -47, 1]]) { M.maisons.push({ x, z, v }); M.murs.push({ x, z, w: 2.1, d: 1.7 }); }
  const V = (id, k, x, z, q, hp, t) => M.objets.push({ id, k, x, z, q, a: 0, s: 1, v: 0, hp, t });
  V('village', 'planches', 8, -15.5, 2); V('lac', 'murglace', 17.5, 0, 3); V('mine', 'eboulis', -10.6, 16, 4); V('fort', 'grille', 8, -52, 5);
  for (const [id, x, z, q, hp, t] of [['pic', -36, -14, 1, 10, 1], ['berthe', 12, -37, 2, 26, 2], ['rosa', -7, -38, 2, 34, 2], ['gustave', 46, 9, 3, 70, 3], ['zelie', -26, 36, 4, 150, 4]]) V(id, 'glacon', x, z, q, hp, t);
  for (const [k, x, z, a] of [['caisse', 4, 1, .3], ['caisse', 5.2, 1.6, 1], ['fagot', -1, 0, .4], ['valise', 6.4, -1, .5], ['valise', 1, -2, 2], ['caisse', -7, .4, .2], ['fagot', -9, 1.6, 1.2], ['banc', 10.500, -3.4, 1.57], ['caisse', 9.3, .8, .9], ['valise', -3, 1.4, 1], ['fagot', 11, 7.6, .1], ['banc', -11.8, -7.8, 1.57], ['caisse', 6.2, -8.4, .4], ['valise', 11.300, -7.6, .4]]) M.objets.push({ k, x, z, a, q: 0, s: 1, v: Math.abs(Math.round(x * 3)) % 4 });
  const R = rng(77), garde = [...Object.values(sites), { x: 8, z: -66 }]; for (const q of [1, 2, 3, 4, 5]) seme(M, R, q, LISTE[q], garde);
  M.objets = M.objets.filter(o => o.q !== 5 || o.id || Math.hypot(o.x - 8, o.z + 71) > 8.5);
  return M;
}
export function carteExped(n) {
  const R = rng(9001 + n * 77), T = EXPED[(n - 1) % 4], M = { nom: 'exped', titre: T.nom, theme: (n - 1) % 4, depart: { x: 0, z: 1 }, objets: [], maisons: [], murs: [{ x: 0, z: 5.2, w: 1.3, d: .9 }], formes: [cercle(0, 0, 7.5, 1)], feux: [{ x: -4, z: -1 }] };
  let x = 0, z = 0; const bouts = []; for (let i = 0; i < 3; i++) { const nx = x + (R() - .5) * 18, nz = z - 15 - R() * 3, r = 7.5 + R() * 2.5; M.formes.push(chemin(x, z, nx, nz, 3, 1), cercle(nx, nz, r, 1)); if (i === 1) { const s = nx > 0 ? -1 : 1; M.formes.push(chemin(nx, nz, nx + s * 14, nz + 2, 2.8, 1), cercle(nx + s * 16, nz + 2, 6.5, 1)); bouts.push([nx + s * 17.5, nz + 2]); } x = nx; z = nz; }
  bouts.push([x - 2.200, z - 3], [x + 2.4, z - 3]); if (T.nom === 'Halte du Bourg') { const p = M.formes[4]; M.maisons.push({ x: p.x, z: p.z - p.r + .4, v: n % 3 }); M.murs.push({ x: p.x, z: p.z - p.r + .4, w: 2.1, d: 1.7 }); }
  bouts.forEach(([bx, bz], i) => M.objets.push({ id: 'coffre' + i, k: 'coffre', x: bx, z: bz, q: 1, a: 0, s: 1, v: 0 }));
  seme(M, R, 1, T.l, [{ x: 0, z: 3 }, { x: 0, z: 0 }, ...M.feux]); return M;
}
