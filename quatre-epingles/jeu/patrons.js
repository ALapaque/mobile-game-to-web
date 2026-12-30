// Les vêtements : contour (x de -1 à 1, y vers le bas), puis détails cousus dessus.
// Un point [x, y] est relié par une droite ; [x, y, cx, cy] par une courbe passant près de (cx, cy).
// `half` : moitié droite, du haut vers le bas, dessinée en miroir. Détails : c = 'a' couleur vive, 'b' ton du tissu, 's' piqûre.
const flat = pts => { const o = []; pts.forEach(([x, y, cx, cy], i) => { if (cx == null || !i) return o.push([x, y]); const [a, b] = o.at(-1); for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t; o.push([u * u * a + 2 * u * t * cx + t * t * x, u * u * b + 2 * u * t * cy + t * t * y]); } }); return o; };
const both = pts => { const r = flat(pts); return [...r, ...r.map(([x, y]) => [-x, y]).reverse()]; };
const sym = (c, pts) => [{ c, pts: flat(pts) }, { c, pts: flat(pts).map(([x, y]) => [-x, y]) }], one = (c, pts) => [{ c, pts: flat(pts) }], mid = (c, pts) => [{ c, pts: both(pts) }];

export const GARMENTS = [
  { id: 'jupe', name: 'Jupe', h: 2, hang: 'pinces', shape: both([[0, 0], [.56, 0], [1, 1.82, .66, .9], [0, 2, .6, 2]]), more: [...mid('a', [[0, 0], [.57, 0], [.6, .2], [0, .2]]), ...sym('s', [[.22, .2], [.36, 1.95]]), ...sym('s', [[.45, .2], [.75, 1.88]])] },
  { id: 'tshirt', name: 'T-shirt', h: 2.1, shape: both([[0, .24], [.34, 0, .3, .24], [.62, .07], [1, .62], [.76, .84], [.66, .72], [.66, 2.06], [0, 2.1]]), more: [...mid('a', [[0, .24], [.34, 0, .3, .24], [.42, .02], [0, .33, .37, .33]]), ...sym('a', [[1, .62], [.76, .84], [.69, .77], [.93, .53]]), ...sym('s', [[.62, .07], [.66, .72]])] },
  { id: 'bonnet', name: 'Bonnet', h: 1.95, peg: true, pompon: true, shape: both([[0, .2], [.9, 1.2, .9, .25], [1, 1.36], [1, 1.86], [0, 1.95, .6, 1.95]]), more: [...mid('a', [[0, 1.4], [1, 1.34], [1, 1.9], [0, 1.96]]), ...sym('s', [[.12, .22], [.32, 1.38, .32, .7]]), ...sym('s', [[.3, .3], [.66, 1.36, .66, .7]])] },
  { id: 'robe', name: 'Robe', h: 2.75, shape: both([[0, .34], [.36, 0, .34, .32], [.66, .03], [.62, .7, .5, .45], [.56, 1.12], [1, 2.55, .72, 1.7], [0, 2.75, .6, 2.75]]), more: [...mid('a', [[0, 1.05], [.57, 1.02], [.57, 1.2], [0, 1.23]]), ...sym('s', [[.24, 1.22], [.42, 2.7]]), ...mid('b', [[0, 2.55], [1, 2.36], [1.02, 2.6], [0, 2.78, .6, 2.76]])] },
  { id: 'chaussette', name: 'Chaussette', h: 2.35, peg: true, shape: flat([[-.86, 0], [.24, 0], [.26, 1], [.78, 1.42, .34, 1.25], [.74, 2.2, 1.28, 1.86], [-.12, 2.12, .3, 2.5], [-.62, 1.66], [-.86, 1.05, -.88, 1.42]]), more: [...one('a', [[-.9, 0], [.3, 0], [.3, .32], [-.9, .32]]), ...one('a', [[.62, 1.3], [1.2, 1.6], [.9, 2.4], [.42, 2.35], [.5, 1.8, .36, 2.05]]), ...one('a', [[-.9, 1.2], [-.3, 1.62, -.4, 1.2], [-.5, 1.9], [-1, 1.7]])] },
  { id: 'pantalon', name: 'Pantalon', h: 2.6, hang: 'pinces', shape: both([[0, 0], [.74, 0], [1, 2.52], [.3, 2.6], [.07, .98], [0, .95]]), more: [...mid('a', [[0, 0], [.75, 0], [.77, .18], [0, .18]]), ...sym('s', [[.38, .2], [.7, .62, .42, .58]]), ...sym('b', [[.26, 2.34], [1, 2.28], [1.02, 2.6], [.28, 2.62]])] },
  { id: 'moufle', name: 'Moufle', h: 2.3, peg: true, shape: flat([[-.72, 2.25], [-.72, .85], [.42, .85, -.68, -.68], [.45, 1.22], [.96, .98, .82, .5], [.42, 1.78, 1, 1.45], [.42, 2.25]]), more: [...one('a', [[-.8, 1.88], [.5, 1.88], [.5, 2.3], [-.8, 2.3]]), ...one('s', [[-.72, 1.75], [.42, 1.75]])] },
  { id: 'kimono', name: 'Kimono', h: 2.5, shape: both([[0, .2], [.2, 0], [1, .1], [1, 1.2], [.66, 1.2], [.7, 2.45], [0, 2.5]]), more: [...sym('b', [[1, .1], [.86, .08], [.86, 1.2], [1, 1.2]]), ...one('a', [[-.3, 0], [-.14, 0], [.5, 1.05], [.34, 1.12]]), ...one('a', [[.3, 0], [.14, 0], [-.5, 1.05], [-.34, 1.12]]), ...mid('a', [[0, 1.05], [.7, 1.05], [.7, 1.4], [0, 1.4]])] },
  { id: 'gilet', name: 'Gilet', h: 2.15, shape: both([[0, .92], [.36, 0], [.74, .06], [.86, .78, .6, .55], [.92, 1.8], [.36, 2.15], [0, 1.9]]), more: [...sym('a', [[0, .92], [.36, 0], [.5, .02], [.04, 1.12]]), ...one('s', [[0, .95], [0, 1.9]]), ...sym('a', [[.34, 1.32], [.72, 1.26], [.72, 1.35], [.34, 1.41]])] },
  { id: 'salopette', name: 'Salopette', h: 2.75, shape: both([[0, .34], [.3, .34], [.3, 0], [.54, 0], [.54, .72], [.82, 1.05, .56, 1.02], [.98, 2.68], [.28, 2.75], [.07, 1.72], [0, 1.7]]), more: [...mid('a', [[0, 1.04], [.86, 1.04], [.86, 1.2], [0, 1.2]]), ...mid('b', [[0, .52], [.3, .52], [.3, .86], [0, .94]]), ...sym('b', [[.2, 2.5], [1, 2.44], [1, 2.75], [.25, 2.78]])] },
  { id: 'sac', name: 'Sac', h: 2.1, anse: true, shape: both([[0, .5], [.8, .5], [1, 1.9, .9, 1.2], [.84, 2.1, 1.02, 2.1], [0, 2.1]]), more: [...mid('a', [[0, .5], [.82, .5], [.86, .74], [0, .74]]), ...mid('b', [[0, 1.1], [.45, 1.1], [.45, 1.75], [0, 1.85]])] },
  { id: 'manteau', name: 'Manteau', h: 2.7, shape: both([[0, .2], [.3, 0], [.7, .12], [1, 1.72, .92, .8], [.76, 1.8], [.72, 1.5], [.86, 2.62], [0, 2.7]]), more: [...sym('a', [[0, .2], [.3, 0], [.46, .05], [.4, .5], [0, .95]]), ...one('s', [[0, .95], [0, 2.7]]), ...sym('s', [[.66, .5], [.72, 1.5]]), ...sym('a', [[.22, 1.75], [.6, 1.7], [.6, 1.82], [.22, 1.87]])] },
  { id: 'tablier', name: 'Tablier', h: 2.6, hang: 'pinces', shape: both([[0, 0], [.46, 0], [.92, .95, .5, .78], [.96, 2.2], [0, 2.6, .9, 2.6]]), more: [...mid('a', [[0, 0], [.47, 0], [.48, .16], [0, .16]]), ...mid('a', [[0, .95], [.94, .95], [.94, 1.1], [0, 1.1]]), ...mid('b', [[0, 1.4], [.5, 1.4], [.5, 1.95], [0, 2.05]])] },
];
export const byId = id => GARMENTS.find(g => g.id === id);

/** La grille autour du vêtement rembourré, `cols` cases de large. Le tissu occupe les couches -1 à 1 ; les épingles se posent autour. */
export function grid(g, cols) {
  const c = 2 / (cols + .6), half = Math.floor(1 / c), W = half * 2, H = Math.floor(g.h / c), y0 = (g.h - H * c) / 2, solid = [], front = [], side = [];
  const gap = (pts, x, y, loop) => { let near = 9; for (let a = loop ? 0 : 1; a < pts.length; a++) { const [ax, ay] = pts[a], [bx, by] = pts.at(a - 1), dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / l)) : 0; near = Math.min(near, Math.sqrt((x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2)); } return near; };
  const more = g.pompon ? [[[0, .04]], .25] : g.anse ? [[[-.42, .5], [-.4, .15], [-.22, -.06], [0, -.11], [.22, -.06], [.4, .15], [.42, .5]], .07] : null;
  for (let j = -2; j <= H + 2; j++) for (let i = -2; i <= W + 2; i++) {
    const x = (i - half) * c, y = y0 + j * c, s = g.shape; let inside = false; for (let a = 0, b = s.length - 1; a < s.length; b = a++) { const [ax, ay] = s[a], [bx, by] = s[b]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside; }
    const near = gap(s, x, y, true), extra = more ? (more[0].length > 1 ? gap(more[0], x, y) : Math.sqrt((x - more[0][0][0]) ** 2 + (y - more[0][0][1]) ** 2)) - more[1] : 9;
    if (inside || near < c * .38 || extra < c * .38 || (i === half && j > H * .5 && !inside)) { solid.push([i, j]); if (inside && near >= c * .3 && extra > c * .38) front.push([i, j]); }
    else if (near < c * 1.02) side.push([i, j]);
  }
  return { cell: c, half, W, H, y0, solid, front, side };
}
