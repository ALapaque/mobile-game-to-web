// Dessins des carreaux de faïence, sur une base de 100 x 100. Ils sont peints une fois par taille, puis seulement copiés.
const TAU = Math.PI * 2, CREAM = '#fbf1dc';
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const corners = (g, r, c) => { for (const [x, y] of [[0, 0], [100, 0], [0, 100], [100, 100]]) disc(g, x, y, r, c); };
const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
const diamond = (g, r, c) => poly(g, [[50, 50 - r], [50 + r, 50], [50, 50 + r], [50 - r, 50]], c);
const petals = (g, n, turn, from, len, wide, c) => { g.fillStyle = c; for (let k = 0; k < n; k++) { g.save(); g.translate(50, 50); g.rotate(turn + k * TAU / n); g.beginPath(); g.moveTo(from, 0); g.quadraticCurveTo(from + len / 2, -wide, from + len, 0); g.quadraticCurveTo(from + len / 2, wide, from, 0); g.fill(); g.restore(); } };
const star = (g, n, R, r, c) => poly(g, Array.from({ length: n * 2 }, (_, k) => { const a = k * Math.PI / n - Math.PI / 2, q = k % 2 ? r : R; return [50 + Math.cos(a) * q, 50 + Math.sin(a) * q]; }), c);
// Les quarts de cercle et les pointes se rejoignent d'un carreau à l'autre, comme sur un vrai mur d'azulejos
const TILES = [null,
  ['#2459d3', g => { corners(g, 33, CREAM); corners(g, 20, '#2459d3'); petals(g, 4, 0, 5, 33, 15, CREAM); disc(g, 50, 50, 6, '#f6b62c'); }],
  ['#f4ab1d', g => { diamond(g, 50, '#b5420f'); diamond(g, 34, '#f4ab1d'); diamond(g, 17, CREAM); corners(g, 12, CREAM); }],
  ['#dc3f2c', g => { petals(g, 4, Math.PI / 4, 9, 50, 21, CREAM); disc(g, 50, 50, 10, '#f6b62c'); for (const [x, y] of [[50, 6], [50, 94], [6, 50], [94, 50]]) disc(g, x, y, 9, '#8e1f1a'); }],
  ['#8fb733', g => { petals(g, 4, 0, 4, 46, 17, '#2f5d1f'); petals(g, 4, Math.PI / 4, 8, 28, 10, CREAM); corners(g, 17, '#2f5d1f'); corners(g, 8, CREAM); }],
  ['#4fb4e6', g => { star(g, 8, 47, 21, CREAM); star(g, 8, 27, 13, '#1c5d9c'); disc(g, 50, 50, 6, CREAM); corners(g, 15, '#1c5d9c'); }],
  ['#8d3f97', g => { for (const [x, y] of [[0, 0], [100, 100]]) { disc(g, x, y, 62, '#f3b6cf'); disc(g, x, y, 47, '#8d3f97'); disc(g, x, y, 31, '#f3b6cf'); disc(g, x, y, 15, '#8d3f97'); } }],
  ['#f58fa8', g => { for (let k = 0; k < 4; k++) { g.save(); g.translate(50, 50); g.rotate(k * TAU / 4); g.translate(-50, -50); poly(g, [[50, 50], [50, 4], [96, 4]], '#a81f45'); g.restore(); } disc(g, 50, 50, 11, CREAM); }],
  ['#ffc92e', g => { star(g, 12, 45, 31, '#fff3b8'); disc(g, 50, 50, 25, '#e8890c'); disc(g, 50, 50, 18, '#ffe27a'); corners(g, 13, '#e8890c'); }],
];
const box = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
function paint(g, k, s) {
  const [base, motif] = TILES[k]; g.save(); g.scale(s / 100, s / 100);
  g.fillStyle = '#0000003d'; box(g, 3, 6, 94, 93, 10); g.fill();                    // épaisseur
  box(g, 3, 2, 94, 93, 10); g.clip(); g.fillStyle = base; g.fillRect(0, 0, 100, 100);
  g.save(); g.translate(0, -1.5); motif(g); g.restore();
  const l = g.createLinearGradient(0, 0, 70, 100); l.addColorStop(0, '#ffffff59'); l.addColorStop(.42, '#ffffff0d'); l.addColorStop(1, '#0000002e'); g.fillStyle = l; g.fillRect(0, 0, 100, 100);
  g.lineWidth = 7; g.strokeStyle = '#00000038'; g.beginPath(); g.moveTo(0, 95); g.lineTo(97, 95); g.lineTo(97, 0); g.stroke();
  g.strokeStyle = '#ffffff8c'; g.lineWidth = 6; g.beginPath(); g.moveTo(3, 92); g.lineTo(3, 2); g.lineTo(94, 2); g.stroke();
  g.fillStyle = '#ffffffb0'; g.beginPath(); g.ellipse(21, 14, 11, 3.6, -.12, 0, TAU); g.fill();   // reflet de l'émail
  g.restore();
}
// En jeu, des carreaux de couleur unie, bien bombés, pour lire le mur d'un coup d'œil ; le motif reste en filigrane
const SOLID = [null, '#2f6bff', '#ff8a1c', '#f0402f', '#43b83a', '#25bdf0', '#a24be0', '#ff6fa5', '#ffcb2b'];
function paintSolid(g, k, s) {
  g.save(); g.scale(s / 100, s / 100); g.fillStyle = '#00000059'; box(g, 2, 4, 96, 95, 11); g.fill(); box(g, 2, 1, 96, 95, 11); g.clip(); g.fillStyle = SOLID[k]; g.fillRect(0, 0, 100, 100);
  const e = 15, side = (p, c) => poly(g, p, c);
  side([[0, 0], [100, 0], [100 - e, e], [e, e]], '#ffffff8c'); side([[0, 0], [e, e], [e, 97 - e], [0, 97]], '#ffffff3d'); side([[100, 0], [100, 97], [100 - e, 97 - e], [100 - e, e]], '#0000002b'); side([[0, 97], [e, 97 - e], [100 - e, 97 - e], [100, 97]], '#00000052');
  g.save(); g.beginPath(); g.rect(e, e, 100 - 2 * e, 97 - 2 * e); g.clip(); if (k === 8) TILES[8][1](g); else { g.globalAlpha = .13; g.translate(14, 13); g.scale(.72, .72); TILES[k][1](g); g.globalAlpha = 1; } g.restore();
  g.fillStyle = '#ffffff9c'; g.beginPath(); g.ellipse(27, 21, 9, 3.4, -.1, 0, TAU); g.fill(); g.restore();
}
// Case vide du mur en jeu
export function hole(g, x, y, s) { g.fillStyle = '#123f45'; box(g, x + s * .025, y + s * .025, s * .95, s * .95, s * .1); g.fill(); g.fillStyle = '#0a2c31'; g.fillRect(x + s * .1, y + s * .025, s * .8, s * .05); }
// Deux façons de casser : des polygones qui recouvrent le carreau
const CUTS = [
  [[[0, 0], [38, 0], [46, 41], [0, 55]], [[38, 0], [100, 0], [100, 30], [46, 41]], [[100, 30], [100, 100], [66, 100], [46, 41]], [[66, 100], [18, 100], [46, 41]], [[18, 100], [0, 100], [0, 55], [46, 41]]],
  [[[0, 0], [64, 0], [55, 58]], [[64, 0], [100, 0], [100, 47], [55, 58]], [[100, 47], [100, 100], [74, 100], [55, 58]], [[74, 100], [30, 100], [55, 58]], [[30, 100], [0, 100], [0, 34], [55, 58]], [[0, 34], [0, 0], [55, 58]]],
];
const sheet = s => { const c = document.createElement('canvas'); c.width = c.height = Math.max(1, Math.ceil(s)); return c; };
export function bake(size, solid) {
  const s = Math.max(8, Math.round(size)), tile = [null], shards = [null], cracks = [];
  for (let k = 1; k < TILES.length; k++) {
    const c = sheet(s); (solid ? paintSolid : paint)(c.getContext('2d'), k, s); tile[k] = c;
    shards[k] = CUTS.map(cut => cut.map(p => {
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, o = document.createElement('canvas');
      o.width = Math.ceil(w * s / 100); o.height = Math.ceil(h * s / 100); const g = o.getContext('2d'); g.beginPath(); p.forEach(([a, b]) => g.lineTo((a - x) * s / 100, (b - y) * s / 100)); g.closePath(); g.clip(); g.drawImage(c, -x * s / 100, -y * s / 100);
      return { img: o, x: (x + w / 2) / 100, y: (y + h / 2) / 100, w: w / 100, h: h / 100 };
    }));
  }
  for (const cut of CUTS) {
    const c = sheet(s), g = c.getContext('2d'); g.scale(s / 100, s / 100); box(g, 3, 2, 94, 93, 10); g.clip(); g.fillStyle = '#ffffff4d'; g.fillRect(0, 0, 100, 100); g.lineJoin = 'bevel';
    for (const [col, w, d] of [['#ffffffd0', 5, 1.5], ['#3a2417', 3, 0]]) { g.strokeStyle = col; g.lineWidth = w; for (const p of cut) { g.beginPath(); p.forEach(([a, b]) => g.lineTo(a + d, b + d)); g.stroke(); } }
    cracks.push(c);
  }
  return { size: s, tile, shards, cracks, colors: SOLID };
}
// Mortier peigné, là où il n'y a pas encore de carreau
export function mortar(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); box(g, 3, 3, 94, 94, 9); g.clip(); g.fillStyle = '#cdb897'; g.fillRect(0, 0, 100, 100);
  for (let k = 0; k < 7; k++) { const v = 8 + k * 14.2; g.lineWidth = 5; g.strokeStyle = '#b9a17d'; g.beginPath(); g.moveTo(0, v); g.quadraticCurveTo(50, v - 5, 100, v); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#e1d0b2'; g.beginPath(); g.moveTo(0, v + 4); g.quadraticCurveTo(50, v - 1, 100, v + 4); g.stroke(); }
  const l = g.createLinearGradient(0, 0, 0, 100); l.addColorStop(0, '#5b432642'); l.addColorStop(.16, '#5b432600'); g.fillStyle = l; g.fillRect(0, 0, 100, 100); g.restore();
}
// Grand mur décoratif, en losanges
export const wallColor = (x, y) => { const d = (Math.abs(x % 8 - 3) + Math.abs(y % 8 - 3)); return [2, 3, 7, 5, 1, 6, 4, 2, 1][d]; };
