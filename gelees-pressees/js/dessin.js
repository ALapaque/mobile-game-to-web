// Dessins calculés sur l'appareil : gelées, caramel, chocolat, fruits. Chaque pièce est éclairée pixel par pixel une seule fois, puis réutilisée comme image.
import { SHAPES, HORIZ, VERT } from './regles.js';
// [goût, teinte, ombre, lumière qui traverse]
export const FRUITS = [
  ['à la fraise', '#ee2b3f', '#8d0a24', '#ff8a6b'], ['à l’orange', '#ff8412', '#a83c00', '#ffd05a'], ['au citron', '#ffd21c', '#b87a00', '#fff59a'], ['à la pomme', '#63bf22', '#22660c', '#d6f56a'],
  ['à la myrtille', '#2d63ea', '#10257f', '#7fc4ff'], ['au raisin', '#8b38cf', '#3d1070', '#e08cff'], ['à la cerise', '#ff78b5', '#b02c6d', '#ffd0dc'], ['à la menthe', '#12bcae', '#04635f', '#a0ffe0'],
];
// Fruits dessinés dans un carré de 24, centrés
const P = d => new Path2D(d), circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
export const ICONS = [
  P('M12 22C7 19.500 3.500 14.500 3.700 10.300 3.900 7.300 6.500 6.300 9 7 10 7.300 11 7.800 12 7.800S14 7.300 15 7C17.500 6.300 20.100 7.300 20.300 10.300 20.500 14.500 17 19.500 12 22ZM12 6.300C10 6.300 8 5 7 3.200 9 2.800 10.500 3.200 11.300 4L11.500 1.500H13L12.800 4C13.500 3.200 15 2.800 17 3.200 16 5 14 6.300 12 6.300Z'),
  P('M1.500 8H22.500A10.500 10.500 0 0 1 1.500 8ZM4.300 9.800A8 8 0 0 0 7.700 14.700L10.700 9.800ZM9.300 15.600A8 8 0 0 0 14.700 15.600L12 10.700ZM16.300 14.700A8 8 0 0 0 19.700 9.800H13.300Z'),
  P('M1.500 12C2.500 11.500 3.200 10.800 4 9.500 6 6 9 4.500 12 4.500S18 6 20 9.500C20.800 10.800 21.500 11.500 22.500 12 21.500 12.500 20.800 13.200 20 14.500 18 18 15 19.500 12 19.500S6 18 4 14.500C3.200 13.200 2.500 12.500 1.500 12Z'),
  P('M12 7.500C14 6.200 20.500 5.500 20.500 12.500 20.500 18 17 22 14.500 22 13.300 22 13 21.500 12 21.500S10.700 22 9.500 22C7 22 3.500 18 3.500 12.500 3.500 5.500 10 6.200 12 7.500ZM12.200 6C12 3.500 14 1.500 17 1.500 17.200 4 15.200 6 12.200 6Z'),
  P(circle(12, 12.5, 9.5) + 'M12 7L13.600 10.300 17.200 10.800 14.600 13.300 15.200 16.900 12 15.200 8.800 16.900 9.400 13.300 6.800 10.800 10.400 10.300Z'),
  P(circle(6.3, 8.5, 3.4) + circle(17.7, 8.5, 3.4) + circle(12, 9, 3.4) + circle(8.9, 14.3, 3.4) + circle(15.1, 14.3, 3.4) + circle(12, 19.600, 3.2) + 'M11.200 5L11 1.500H13L12.800 5Z'),
  P(circle(6.6, 17, 4.6) + circle(17, 18, 4.4) + 'M6 12.500C7 8 10 4 16 1.500L17 3C16 7 17 10 18 13.500H16.300C15 10.500 14.500 8 14.800 4.800 11 7 9 9.500 7.800 12.700Z'),
  P('M3 21C2 11 8 3 21.500 2.500 22.500 14 15.500 21.500 6.500 19.500L4.700 22ZM6.500 17.300C9 12.500 12.500 9 17 6.500 11.500 8 7.700 11.500 5.500 16Z'),
];
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

// Distance de chaque pixel au plus proche pixel allumé (Felzenszwalb)
function far(on, w, h) {
  const INF = 1e9, g = new Float32Array(w * h), n = Math.max(w, h), f = new Float32Array(n), v = new Int16Array(n), z = new Float32Array(n + 1);
  const line = (len, get, set) => { for (let i = 0; i < len; i++) f[i] = get(i); let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) { let s; while ((s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k])) <= z[k]) k--; v[++k] = q; z[k] = s; z[k + 1] = INF; }
    k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + f[v[k]]); } };
  for (let i = 0; i < w * h; i++) g[i] = on[i] ? 0 : INF;
  for (let x = 0; x < w; x++) line(h, i => g[i * w + x], (i, d) => { g[i * w + x] = d; });
  for (let y = 0; y < h; y++) line(w, i => g[y * w + i], (i, d) => { g[y * w + i] = d; });
  return g.map(Math.sqrt);
}
// Profondeur sous le bord, coins arrondis : cells en cases, s pixels par case, marge p
function depth(cells, w, h, s, p, inset, r) {
  const on = new Uint8Array(w * h).fill(1); for (const [x, y] of cells) for (let j = Math.round(p + y * s); j < Math.round(p + (y + 1) * s); j++) on.fill(0, j * w + Math.round(p + x * s), j * w + Math.round(p + (x + 1) * s));
  const a = far(on, w, h), core = a.map(d => d > (inset + r) * s ? 1 : 0), out = far(core, w, h), inn = far(core.map(v => 1 - v), w, h);
  return out.map((d, i) => d > 0 ? r * s - d + .5 : r * s + inn[i] - .5);
}
const smooth = (a, w, h, r) => { for (let pass = 0; pass < 2; pass++) for (const [n, m, st, sk] of [[h, w, 1, w], [w, h, w, 1]]) for (let l = 0; l < n; l++) { const t = new Float32Array(m); let sum = 0; const o = l * sk, at = i => a[o + Math.min(m - 1, Math.max(0, i)) * st]; for (let i = -r; i <= r; i++) sum += at(i); for (let i = 0; i < m; i++) { t[i] = sum / (2 * r + 1); sum += at(i + r + 1) - at(i - r); } for (let i = 0; i < m; i++) a[o + i * st] = t[i]; } return a; };

// Éclaire une forme. marks : [{ cell, icon, tint }] gravés dans la matière
function shade(cells, cw, ch, s, p, { tint, dark, glow, inset = .035, r = .25, dome = .3, rise = .75, alpha = 1, marks = [], gloss = 1, rough = 0, bubbles = 0, bevel = 0 }) {
  const w = Math.ceil(cw * s + 2 * p), h = Math.ceil(ch * s + 2 * p), d = depth(cells, w, h, s, p, inset, r), H = new Float32Array(w * h), R = dome * s;
  for (let i = 0; i < H.length; i++) { const t = Math.min(1, Math.max(0, d[i] / R)); H[i] = R * rise * Math.sqrt(1 - (1 - t) ** 2); if (bevel && d[i] > bevel * s) H[i] -= Math.min(1, (d[i] - bevel * s) / (.05 * s)) * .06 * s; }
  let seed = cw * 31 + ch * 17 + cells.length; const rnd = () => (seed = (seed * 48271 + 7) % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) rnd();
  if (rough) { const n = new Float32Array(w * h); for (let k = 0; k < cells.length * 26; k++) { const x = rnd() * w, y = rnd() * h, q = (.05 + rnd() * .13) * s; for (let j = Math.max(0, y - q | 0); j < Math.min(h, y + q); j++) for (let i = Math.max(0, x - q | 0); i < Math.min(w, x + q); i++) { const e = 1 - ((i - x) ** 2 + (j - y) ** 2) / q / q; if (e > 0) n[j * w + i] = Math.max(n[j * w + i], e * q); } } for (let i = 0; i < H.length; i++) H[i] += n[i] * rough; }
  let ink = null;
  if (marks.length) { const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); ink = []; for (const m of marks) { g.clearRect(0, 0, w, h); g.save(); const k = m.size * s / 24; g.translate(p + (m.x + .5) * s - 12 * k, p + (m.y + .5) * s - 12 * k); g.scale(k, k); g.fill(ICONS[m.icon], 'evenodd'); g.restore(); const px = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) { a[i] = px[i * 4 + 3] / 255; H[i] -= a[i] * .05 * s; } ink.push([a, rgb(m.tint), m.force ?? .55]); } }
  smooth(H, w, h, Math.max(1, Math.round(s / 55)));
  const c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), o = im.data, T = rgb(tint), D = rgb(dark), G = rgb(glow);
  const blobs = Array.from({ length: Math.round(bubbles * cells.length) }, () => { const [x, y] = cells[Math.floor(rnd() * cells.length)]; return [p + (x + .12 + rnd() * .76) * s, p + (y + .12 + rnd() * .76) * s, (.014 + rnd() * .026) * s]; });
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const a = Math.min(1, d[i]); if (a <= 0) continue;
    const gx = (H[i + (x < w - 1)] - H[i - (x > 0)]) / 2, gy = (H[i + (y < h - 1 ? w : 0)] - H[i - (y > 0 ? w : 0)]) / 2, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), nx = -gx * l, ny = -gy * l;
    const lit = Math.max(0, nx * -.42 + ny * -.62 + l * .66), hl = Math.max(0, nx * -.23 + ny * -.34 + l * .911), through = Math.max(0, nx * .45 + ny * .75), sp = Math.pow(Math.max(0, nx * -.42 + ny * -.68 + l * .6), 30) * .95 * gloss, soft = Math.pow(hl, 6) * .07 * gloss + Math.pow(Math.max(0, nx * -.1 + ny * -.8 + l * .59), 14) * .3 * gloss;
    const edge = Math.exp(-d[i] / (.035 * s)) * .42, warm = .34 * gloss * (y / h) ** 2, k = .62 + .46 * lit;
    for (let q = 0; q < 3; q++) {
      let v = T[q] * k; v += (G[q] - v) * Math.min(.85, through * 1.3 + warm); v += (D[q] - v) * Math.min(1, edge);
      if (ink) for (const [m, col, f] of ink) if (m[i]) v += (col[q] * (.75 + .35 * lit) - v) * m[i] * f;
      o[i * 4 + q] = v + (255 - v) * Math.min(1, sp + soft);
    }
    o[i * 4 + 3] = 255 * a * (alpha + (1 - alpha) * Math.min(1, sp * 1.500 + through));
  }
  g.putImageData(im, 0, 0);
  for (const [x, y, q] of blobs) { g.globalAlpha = .5; g.fillStyle = dark; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.globalAlpha = .8; g.fillStyle = glow; g.beginPath(); g.arc(x + q * .15, y + q * .2, q * .8, 0, 7); g.fill(); g.globalAlpha = .9; g.fillStyle = '#fff'; g.beginPath(); g.arc(x - q * .35, y - q * .4, q * .28, 0, 7); g.fill(); g.globalAlpha = 1; }
  return c;
}
// Tranche : la silhouette répétée vers le bas, en plus sombre
function thick(top, dark, low, e) {
  const c = canvas(top.width, top.height + e), g = c.getContext('2d'), t = canvas(top.width, top.height), k = t.getContext('2d');
  k.drawImage(top, 0, 0); k.globalCompositeOperation = 'source-in'; const f = k.createLinearGradient(0, 0, 0, t.height); f.addColorStop(0, dark); f.addColorStop(1, low); k.fillStyle = f; k.fillRect(0, 0, t.width, t.height);
  for (let y = e; y > 0; y--) g.drawImage(t, 0, y); g.drawImage(top, 0, 0); return c;
}
function shadow(top, s, color) {
  const q = Math.max(1, s / 16), m = 4, w = Math.ceil(top.width / q) + 2 * m, h = Math.ceil(top.height / q) + 2 * m, t = canvas(w, h), g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(top, m, m, w - 2 * m, h - 2 * m);
  const im = g.getImageData(0, 0, w, h), a = new Float32Array(w * h), [R, G, B] = rgb(color); for (let i = 0; i < a.length; i++) a[i] = im.data[i * 4 + 3]; smooth(a, w, h, 1); for (let i = 0; i < a.length; i++) { im.data.set([R, G, B, a[i] * .5], i * 4); } g.putImageData(im, 0, 0); return { img: t, m: m * q };
}
// Où vont le visage et les fruits : la case du visage est la plus centrale en haut, les fruits prennent les autres
const WIDE = { 4: [[.5, 0], [.5, 1]], 25: [[1, 0], [1, 1]], 26: [[.5, 0], [.5, 1.2]] };   // carré et 2×3 : au milieu, à cheval sur deux cases
export function spots(shape) {
  if (WIDE[shape]) { const [face, one] = WIDE[shape]; return { face, one, two: one, wide: 1.35 }; }
  const { cells, w, h } = SHAPES[shape], by = f => [...cells].sort((a, b) => f(a) - f(b));
  const face = by(([x, y]) => Math.abs(x - (w - 1) / 2) + Math.abs(y - (h - 1) / 2) * .9 + y * .3 - x * .01)[0], rest = cells.filter(c => c !== face).sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]));
  return { face, one: rest[0], two: rest[1] || rest[0], wide: 1 };
}
const made = new Map(), once = (k, f) => made.get(k) || (made.set(k, f()), made.get(k));
export const forget = s => { for (const k of made.keys()) if (!k.endsWith(',' + s)) made.delete(k); };
export const PAD = .1, THICK = .09;
export function jelly(shape, color, core, axis, s) {
  return once(`j${shape},${color},${core},${axis},${s}`, () => {
    const { cells, w, h } = SHAPES[shape], [, tint, dark, glow] = FRUITS[color], p = Math.round(PAD * s), at = spots(shape), mark = (c, icon, t, size, force) => ({ x: c[0], y: c[1], icon, tint: t, size, force });
    const top = shade(cells, w, h, s, p, { tint, dark, glow, bubbles: 2.2, marks: core < 0 ? [mark(at.one, color, dark, .56 * at.wide)] : [] }), g = top.getContext('2d');
    if (core >= 0) { const [, t2, d2, g2] = FRUITS[core], c2 = shade(cells, w, h, s, p, { tint: t2, dark: d2, glow: g2, inset: .2, r: .14, dome: .14, rise: .6, marks: at.one === at.two ? [mark([at.one[0] - .3, at.one[1]], color, tint, .46, 1), mark([at.one[0] + .3, at.one[1]], core, d2, .46, .7)] : [mark(at.one, color, tint, .44, 1), mark(at.two, core, d2, .44, .7)] }); g.shadowColor = dark; g.shadowBlur = s * .06; g.drawImage(c2, 0, 0); g.shadowBlur = 0; }
    if (axis) {
      const v = axis === VERT, k = v ? 1 : 0, lo = Math.min(...cells.map(c => c[k])), hi = Math.max(...cells.map(c => c[k])), a = cells.filter(c => c[k] === lo)[0], b = cells.filter(c => c[k] === hi).at(-1);
      g.lineCap = g.lineJoin = 'round';
      for (const [c, dir] of [[a, -1], [b, 1]]) for (const [col, wd, off] of [[dark, .105, .012], ['#fffaf0', .075, 0]]) { g.save(); g.translate(p + (c[0] + .5) * s, p + (c[1] + .5 + off) * s); g.rotate(v ? dir * Math.PI / 2 : dir < 0 ? Math.PI : 0); g.strokeStyle = col; g.lineWidth = wd * s; g.beginPath(); g.moveTo(.285 * s, -.13 * s); g.lineTo(.375 * s, 0); g.lineTo(.285 * s, .13 * s); g.stroke(); g.restore(); }
    }
    return { img: thick(top, dark, tint, Math.round(THICK * s)), shade: shadow(top, s, '#4a1420') };
  });
}
export const caramel = (shape, s) => once(`c${shape},${s}`, () => { const { cells, w, h } = SHAPES[shape]; return shade(cells, w, h, s, Math.round(PAD * s), { tint: '#d9801c', dark: '#6b2c05', glow: '#ffd98a', inset: .005, r: .22, dome: .22, rise: .8, rough: .34, alpha: .6, gloss: 1.1 }); });
export const choco = s => once(`w,${s}`, () => thick(shade([[0, 0]], 1, 1, s, Math.round(PAD * s), { tint: '#6d3720', dark: '#2a0f08', glow: '#a8663f', inset: .03, r: .1, dome: .13, rise: .8, gloss: .5, bevel: .2 }), '#2a0f08', '#45200f', Math.round(THICK * s)));

// Plateau de cuivre et marbre, dessiné une fois par niveau. rim : largeur du bord en cases
export function tray(S, s, rim) {
  const W = S.w * s, H = S.h * s, R = rim * s, m = R + s * .3, c = canvas(W + 2 * m, H + 2 * m), g = c.getContext('2d'), box = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  g.save(); g.shadowColor = '#2f4a2c88'; g.shadowBlur = s * .22; g.shadowOffsetY = s * .12; g.fillStyle = '#7d3417'; box(m - R, m - R, W + 2 * R, H + 2 * R, R * 1.1); g.fill(); g.restore();
  const metal = g.createLinearGradient(m - R, m - R, m + W + R, m + H + R); ['#ffd9b3', '#e2915c', '#b85f30', '#f0ab78', '#c26a3a', '#8f431d', '#d58450'].forEach((k, i) => metal.addColorStop(i / 6, k)); g.fillStyle = metal; box(m - R, m - R, W + 2 * R, H + 2 * R, R * 1.1); g.fill();
  g.strokeStyle = '#ffe9d2'; g.lineWidth = s * .03; box(m - R + s * .035, m - R + s * .035, W + 2 * R - s * .07, H + 2 * R - s * .07, R); g.stroke();
  g.strokeStyle = '#7a3315'; g.lineWidth = s * .07; box(m - s * .03, m - s * .03, W + s * .06, H + s * .06, s * .1); g.stroke();
  g.save(); box(m, m, W, H, s * .08); g.clip(); g.fillStyle = '#f3eeee'; g.fillRect(m, m, W, H);
  for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) if ((x + y) % 2) { g.fillStyle = '#e3dadd'; g.fillRect(m + x * s, m + y * s, s, s); }
  let seed = S.w * 91 + S.h * 7 + S.doors.length; const rnd = () => (seed = (seed * 48271 + 7) % 2147483647) / 2147483647; g.lineCap = 'round';
  for (let k = 0; k < 9; k++) { let x = m + rnd() * W, y = m + rnd() * H, a = .5 + rnd() * .7; g.strokeStyle = `rgba(120,95,110,${.05 + rnd() * .08})`; g.lineWidth = s * (.012 + rnd() * .04); g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 26; i++) { a += (rnd() - .5) * .7; const X = x + Math.cos(a) * s * .24, Y = y + Math.sin(a) * s * .24; g.quadraticCurveTo(x, y, (x + X) / 2, (y + Y) / 2); x = X; y = Y; } g.stroke(); }
  g.strokeStyle = '#fff'; g.lineWidth = s * .02; g.beginPath(); for (let x = 1; x < S.w; x++) { g.moveTo(m + x * s, m); g.lineTo(m + x * s, m + H); } for (let y = 1; y < S.h; y++) { g.moveTo(m, m + y * s); g.lineTo(m + W, m + y * s); } g.stroke();
  g.shadowColor = '#4a1c1ccc'; g.shadowBlur = s * .2; g.shadowOffsetX = s * .04; g.shadowOffsetY = s * .08; g.strokeStyle = '#7a3315'; g.lineWidth = s * .12; box(m - s * .06, m - s * .06, W + s * .12, H + s * .12, s * .1); g.stroke(); g.restore();
  const w = choco(s), p = Math.round(PAD * s); for (const i of S.walls) g.drawImage(w, m + (i % S.w) * s - p, m + Math.floor(i / S.w) * s - p - s * .04);
  return { img: c, m };
}
// Porte : bonbon émaillé posé sur le bord, dessiné à plat puis tourné
export function gate(len, color, side, s, rim) {
  return once(`g${len},${color},${side},${s}`, () => {
    const v = side % 2 === 0, L = len * s, T = (rim + .1) * s, w = v ? L : T, h = v ? T : L, c = canvas(w, h), g = c.getContext('2d'), [, tint, dark, glow] = FRUITS[color], e = s * .03, r = T * .36;
    g.fillStyle = dark; g.beginPath(); g.roundRect(e, e, w - 2 * e, h - 2 * e, r); g.fill();
    const f = v ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, w, h * .3); f.addColorStop(0, glow); f.addColorStop(.35, tint); f.addColorStop(1, tint); g.fillStyle = f; g.beginPath(); g.roundRect(2 * e, 2 * e, w - 4 * e, h - 5 * e, r * .85); g.fill();
    g.fillStyle = '#ffffff80'; g.beginPath(); g.roundRect(3.5 * e, 3 * e, v ? w - 7 * e : w * .16, v ? h * .16 : h - 8 * e, r); g.fill();
    const icon = (x, y) => { const k = T * .66 / 24; g.save(); g.translate(x - 12 * k, y - 12 * k); g.scale(k, k); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = dark; g.stroke(ICONS[color]); g.fillStyle = '#fffaf0'; g.fill(ICONS[color], 'evenodd'); g.restore(); };
    icon(w / 2, h / 2);
    g.lineCap = g.lineJoin = 'round'; for (const k of [-1, 1]) { const o = L * (len > 1 ? .3 : .36) * k; g.save(); g.translate(w / 2 + (v ? o : 0), h / 2 + (v ? 0 : o)); g.rotate([0, 1, 2, 3][side] * Math.PI / 2); g.strokeStyle = dark; g.globalAlpha = .75; g.lineWidth = T * .13; g.beginPath(); g.moveTo(-T * .16, T * .09); g.lineTo(0, -T * .1); g.lineTo(T * .16, T * .09); g.stroke(); g.restore(); }
    return c;
  });
}
