// Le jardin de l'étang : ce qui surgit de l'eau à chaque paire, selon la saison.
import { svg } from './dessins.js';
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, e = (x, y, a, b, f, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${t}/>`, p = (d, f, t = '') => `<path d="${d}" fill="${f}" ${t}/>`, l = (d, s, w = 3) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rock = (x = 50, w = 30, y = 92) => p(`M${x - w} ${y}C${x - w} ${y - 15} ${x - w * .5} ${y - 20} ${x - w * .1} ${y - 18}C${x + w * .5} ${y - 22} ${x + w} ${y - 13} ${x + w} ${y}Z`, '#6d8583') + p(`M${x - w * .85} ${y - 6}C${x - w * .7} ${y - 17} ${x - w * .3} ${y - 19} ${x} ${y - 17} ${x + w * .3} ${y - 20} ${x + w * .6} ${y - 16} ${x + w * .8} ${y - 8} ${x + w * .3} ${y - 13} ${x - w * .3} ${y - 12} ${x - w * .85} ${y - 6}Z`, '#8fb35a');
const reed = (x, h, b, f = '#4f9a4c') => l(`M50 92Q${50 + (x - 50) * .3} ${92 - h * .6} ${x} ${92 - h}`, f, 3) + (b ? l(`M${x} ${92 - h}L${x + (x - 50) * .06} ${92 - h - 14}`, '#7a4a2a', 7) : '');
const blade = (x, h, f) => p(`M46 92Q${48 + (x - 50) * .3} ${92 - h * .6} ${x} ${92 - h} ${54 + (x - 50) * .5} ${92 - h * .45} 54 92Z`, f);
const tree = (a, b, d) => rock(50, 26) + l('M50 78C48 62 56 56 50 42M50 60C58 54 64 50 68 42M49 54C42 50 36 46 34 40', '#6b3f28', 6) + [[30, 34, 19], [52, 22, 22], [72, 36, 18], [50, 42, 17]].map(([x, y, r]) => c(x, y, r, a)).join('') + [[26, 28, 11], [48, 14, 13], [70, 30, 10], [46, 37, 9]].map(([x, y, r]) => c(x, y, r, b)).join('') + [[36, 40], [60, 28], [78, 40], [42, 26], [56, 44], [30, 38], [66, 18]].map(([x, y]) => c(x, y, 2.600, d)).join('');
const iris = (x, y, f, g) => p(`M${x} ${y}C${x - 14} ${y - 4} ${x - 15} ${y + 9} ${x - 9} ${y + 14} ${x - 3} ${y + 10} ${x - 1} ${y + 5} ${x} ${y}ZM${x} ${y}C${x + 14} ${y - 4} ${x + 15} ${y + 9} ${x + 9} ${y + 14} ${x + 3} ${y + 10} ${x + 1} ${y + 5} ${x} ${y}Z`, f) + p(`M${x} ${y + 5}C${x - 10} ${y - 4} ${x - 7} ${y - 16} ${x} ${y - 19} ${x + 7} ${y - 16} ${x + 10} ${y - 4} ${x} ${y + 5}Z`, g) + e(x, y + 6, 2.500, 4, '#ffd86b');
// [dessin, largeur à l'écran, façon de vivre]. Largeurs pour un écran de 390 points.
export const FLORE = {
  roseau: [reed(50, 62, 1) + reed(33, 50, 1) + reed(68, 54, 1) + reed(22, 34, 0) + reed(80, 36, 0) + reed(58, 40, 0, '#7bbf5a'), 82],
  iris: [blade(28, 48, '#3f8f4f') + blade(74, 44, '#3f8f4f') + blade(40, 36, '#63b05f') + l('M50 92V40M50 70Q62 60 66 52', '#3f8f4f', 3.500) + iris(50, 28, '#6a48b0', '#9a7be0') + iris(68, 44, '#7a4fc0', '#b296ea'), 74],
  grenouille: [e(50, 88, 40, 8, '#33855a') + e(50, 86, 36, 6, '#6db45c') + p('M18 84C8 72 20 58 32 66ZM82 84C92 72 80 58 68 66Z', '#3f8f2f') + e(50, 66, 27, 20, '#6ab93f') + e(50, 74, 17, 11, '#d8efa6') + c(36, 46, 10, '#6ab93f') + c(64, 46, 10, '#6ab93f') + c(36, 45, 6.500, '#fff') + c(64, 45, 6.500, '#fff') + c(37, 46, 3.500, '#1d3438') + c(63, 46, 3.500, '#1d3438') + l('M36 60Q50 71 64 60', '#2c6a20', 3) + c(30, 61, 3.500, '#f59ab2') + c(70, 61, 3.500, '#f59ab2') + p('M30 86C28 78 38 76 41 84ZM70 86C72 78 62 76 59 84Z', '#3f8f2f'), 58, 'saute'],
  canard: [p('M14 66C6 60 8 50 16 52 26 58 34 58 42 60Z', '#8a5a34') + p('M12 70C18 94 74 96 84 74 88 62 78 56 66 60 46 66 30 56 12 70Z', '#b9793f') + p('M26 70C36 58 58 60 64 72 54 86 34 84 26 70Z', '#f08a3c') + p('M30 71C38 66 50 67 57 73', 'none', 'stroke="#fff" stroke-width="3"') + p('M62 64C58 46 58 28 74 26 88 26 90 42 82 50 84 60 80 66 72 70Z', '#1f7a5c') + p('M62 58C70 64 80 62 84 56L84 64C78 72 66 70 62 64Z', '#fdf6e2') + p('M87 38L100 42 87 47Z', '#ffb52e') + p('M60 34C52 28 54 22 62 24 68 20 78 20 82 27Z', '#7a4fc0') + c(77, 38, 5, '#fff') + c(78, 38, 2.800, '#1d3438'), 66, 'nage'],
  toro: [rock(50, 30) + p('M41 78L43 60H57L59 78Z', '#a9b3a8') + `<rect x="33" y="54" width="34" height="8" rx="2" fill="#c3ccbf"/><rect x="37" y="34" width="26" height="21" rx="2" fill="#93a096"/><rect x="42" y="37" width="16" height="15" rx="2" fill="#ffd86b"/>` + l('M50 37V52M42 44.500H58', '#93a096', 2) + p('M20 36C32 32 38 24 42 16H58C62 24 68 32 80 36Z', '#b7c1b4') + p('M20 36H80L76 39H24Z', '#7e8b84') + c(50, 12, 6, '#b7c1b4'), 88],
  tortue: [e(26, 84, 11, 6, '#7cb342') + e(72, 85, 11, 6, '#7cb342') + p('M76 76C84 52 100 56 98 68 97 77 88 82 78 84Z', '#9ccc5a') + p('M12 84C10 46 78 40 84 84Z', '#1f6f4c') + p('M34 60L48 52 62 60 60 76H36Z', '#58b071') + l('M34 60L20 66M62 60L74 64M36 76L26 84M60 76L68 84', '#58b071', 3) + c(91, 65, 2.500, '#1d3438') + l('M90 72Q94 74 97 71', '#4d7f28', 2), 60, 'nage'],
  pont: [p('M2 90C22 58 78 58 98 90H86C70 70 30 70 14 90Z', '#b5321f') + p('M2 88C22 55 78 55 98 88', 'none', 'stroke="#f2c14e" stroke-width="3"') + [[10, 76], [27, 64], [50, 60], [73, 64], [90, 76]].map(([x, y]) => `<rect x="${x - 2.5}" y="${y - 20}" width="5" height="24" rx="1.500" fill="#d2472f"/>` + c(x, y - 21, 3.800, '#f2c14e')).join('') + p('M8 62C28 40 72 40 92 62', 'none', 'stroke="#d2472f" stroke-width="4.500"') + p('M9 70C28 49 72 49 91 70', 'none', 'stroke="#e8694c" stroke-width="2.500"'), 132],
  grue: [l('M46 60V92M54 60V92', '#2a3b40', 2.600) + p('M16 52C26 38 50 38 60 54 54 68 30 70 16 52Z', '#fdfaf3') + p('M10 50C20 46 32 50 38 62 24 68 14 62 10 50Z', '#22343a') + l('M56 54C70 44 50 32 58 18', '#22343a', 8) + l('M56 54C70 44 50 32 58 18', '#fdfaf3', 4.500) + c(59, 15, 7, '#fdfaf3') + p('M52 12A7 7 0 0 1 65 11Z', '#dc3423') + p('M65 13L79 17 65 19Z', '#eba32a') + c(61, 15, 1.700, '#1d3438'), 98],
  torii: [rock(24, 13) + rock(76, 13) + p('M21 84L25 28H33L30 84ZM79 84L75 28H67L70 84Z', '#d2472f') + `<rect x="16" y="38" width="68" height="7" fill="#b5321f"/><rect x="45" y="26" width="10" height="13" fill="#f2c14e"/>` + p('M4 14C30 22 70 22 96 14L92 28C70 32 30 32 8 28Z', '#e2553a') + p('M4 14C30 22 70 22 96 14L95 19C70 26 30 26 5 19Z', '#2a3b40'), 104],
  bateau: [p('M8 66L50 74 92 66 76 90H26Z', '#fdf6e2') + p('M50 74L92 66 76 90H50Z', '#e3d6b4') + p('M50 30L74 70 50 74 26 70Z', '#fffdf5') + p('M50 30L74 70 50 74Z', '#efe3c4') + c(50, 58, 5, '#d2472f'), 54, 'nage'],
  bonsai: [rock(50, 32) + l('M48 76C42 62 62 58 52 44 48 38 42 36 38 34M56 56C64 52 68 50 70 44', '#7a4a2a', 6) + e(32, 32, 22, 13, '#2c8a5a') + e(56, 18, 21, 12, '#46a56c') + e(74, 42, 17, 11, '#2c8a5a') + l('M20 29Q27 22 36 26M45 14Q54 8 64 14M66 38Q73 33 81 38', '#a5dba2', 3), 88],
  lanterne: [e(50, 88, 34, 6, '#7a4a2a') + p('M24 46H76L70 86H30Z', '#ffb84a') + p('M34 46H66L62 86H38Z', '#ffe08a') + `<rect x="21" y="41" width="58" height="7" rx="2" fill="#8a4a24"/>` + l('M50 60V74M43 67H57M45 62L55 72M55 62L45 72', '#d2472f', 3), 50, 'nage'],
  cerisier: [tree('#f48fae', '#fbc4d3', '#fff0f4'), 112], erable: [tree('#d8432a', '#f0752f', '#ffc14a'), 112], saule: [tree('#5fae4e', '#93cf63', '#d9f0a8'), 112],
  bambou: [[[36, 74], [52, 84], [66, 66]].map(([x, h], i) => `<rect x="${x - 3.5}" y="${92 - h}" width="7" height="${h}" rx="2" fill="${i % 2 ? '#6db45c' : '#3f9a5c'}"/>` + [.3, .55, .8].map(k => l(`M${x - 4} ${92 - h * k}H${x + 4}`, '#23713f', 2.400)).join('')).join('') + [[36, 30, -1], [52, 16, 1], [66, 36, 1], [52, 40, -1], [36, 52, -1], [66, 54, 1]].map(([x, y, s]) => p(`M${x} ${y}C${x + 8 * s} ${y - 9} ${x + 20 * s} ${y - 8} ${x + 26 * s} ${y + 2} ${x + 16 * s} ${y + 5} ${x + 7 * s} ${y + 5} ${x} ${y}Z`, '#58b071')).join(''), 96],
  pagode: [rock(50, 38) + [[0, 38, 24], [22, 30, 20], [43, 22, 17]].map(([up, w, b]) => `<rect x="${50 - b}" y="${62 - up}" width="${b * 2}" height="16" fill="#fdf0d2"/><rect x="${50 - b * .35}" y="${65 - up}" width="${b * .7}" height="13" fill="#ffd86b"/>` + p(`M${50 - w} ${63 - up}C${50 - w * .7} ${60 - up} ${50 - b} ${56 - up} ${50 - b * .8} ${50 - up}H${50 + b * .8}C${50 + b} ${56 - up} ${50 + w * .7} ${60 - up} ${50 + w} ${63 - up}Z`, '#c23d28')).join('') + l('M50 8V-1', '#f2c14e', 3), 112],
  champignon: [rock(50, 28) + p('M44 78C46 66 45 60 45 54H57C57 62 57 70 58 78Z', '#fdf0d2') + p('M26 56C26 36 76 36 76 56Z', '#d2472f') + c(42, 48, 4, '#fff') + c(56, 44, 4.500, '#fff') + c(66, 52, 3, '#fff'), 66],
  libellule: [[-1, 1].map(s => `<g transform="translate(50 0) scale(${s} 1)">${e(24, 36, 24, 8, '#9fe3f2d0', 'transform="rotate(-10 24 36)"')}${e(22, 50, 21, 7, '#c9f1f7d0', 'transform="rotate(12 22 50)"')}</g>`).join('') + l('M50 38V88', '#1d7fa0', 6) + e(50, 38, 6, 11, '#1d7fa0') + c(45, 25, 5.500, '#d2472f') + c(55, 25, 5.500, '#d2472f'), 52, 'vole'],
  // particules
  petale: [p('M20 50C34 20 66 20 84 46 66 78 36 78 20 50Z', '#fbc4d3') + l('M30 50H70', '#fff0f4', 3), 12], feuille: [p('M50 8L58 30 72 20 70 44 94 40 82 56 92 66 66 74 68 88 50 80 32 88 34 74 8 66 18 56 6 40 30 44 28 20 42 30Z', '#e8602c') + l('M50 80V34', '#ffc08a', 3), 17], pollen: [p('M50 20C64 30 64 66 50 82 36 66 36 30 50 20Z', '#f4f7c8'), 9],
};
const KEYS = Object.keys(FLORE), CELL = 256, COLS = 8;
export const GW = CELL * COLS, GH = CELL * Math.ceil((KEYS.length + 2) / COLS), cell = k => { const i = KEYS.indexOf(k) >= 0 ? KEYS.indexOf(k) : KEYS.length + (k === 'halo' ? 1 : 0); return [(i % COLS) * CELL, Math.floor(i / COLS) * CELL]; };
export async function paint() {
  const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH; const g = cv.getContext('2d');
  await Promise.all(KEYS.map(async k => { const im = new Image(), [x, y] = cell(k); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg(FLORE[k][0], CELL, CELL, '0 0 100 100')); try { await im.decode(); g.drawImage(im, x + 3, y + 3, CELL - 6, CELL - 6); } catch { /* dessin absent */ } }));
  let [x, y] = cell('onde'); g.lineWidth = 7; for (const [r, a] of [[116, .35], [92, .8]]) { g.strokeStyle = `rgba(200,255,240,${a})`; g.beginPath(); g.ellipse(x + 128, y + 128, r, r * .4, 0, 0, 7); g.stroke(); } g.fillStyle = 'rgba(3,30,34,.45)'; g.beginPath(); g.ellipse(x + 128, y + 128, 88, 34, 0, 0, 7); g.fill();
  [x, y] = cell('halo'); const f = g.createRadialGradient(x + 128, y + 128, 0, x + 128, y + 128, 126); f.addColorStop(0, 'rgba(255,226,130,.95)'); f.addColorStop(.18, 'rgba(255,205,90,.5)'); f.addColorStop(1, 'rgba(255,190,70,0)'); g.fillStyle = f; g.fillRect(x, y, 256, 256);
  return cv;
}

// Quatre saisons, cinq niveaux chacune. tint : lumière de l'eau quand le jardin est complet.
const SUITE = 'nenu grenouille lotus roseau toro iris canard lotus arbre nenu pont tortue lotus roseau libellule grue lotus iris torii canard bambou lotus bateau bonsai roseau lotus libellule champignon lotus grenouille'.split(' ');
export const SAISONS = [
  { nom: 'au printemps', tint: [1.08, 1.04, 1.02], air: 'petale', arbre: 'cerisier', change: {} },
  { nom: 'en été', tint: [1, 1.2, 1.12], air: 'pollen', arbre: 'saule', change: { toro: 'libellule', champignon: 'canard', bateau: 'tortue' } },
  { nom: 'en automne', tint: [1.34, 1.05, .78], air: 'feuille', arbre: 'erable', change: { iris: 'champignon', torii: 'pagode', libellule: 'bateau', bambou: 'erable' } },
  { nom: 'la nuit', tint: [.62, .74, 1.12], air: 'halo', arbre: 'cerisier', change: { iris: 'lanterne', bateau: 'lanterne', bambou: 'pagode', libellule: 'lanterne', roseau: 'lanterne', champignon: 'toro' } },
];
export const saison = level => Math.floor((level - 1) / 5) % 4;
const MAX = 30;
// Ce qui surgit, dans l'ordre : le dernier de la liste arrive avec la dernière paire.
export function suite(level, pairs) { const n = Math.min(MAX, pairs), s = SAISONS[saison(level)]; return Array.from({ length: n }, (_, i) => { const k = SUITE[Math.floor(i * SUITE.length / n)]; return k === 'arbre' ? s.arbre : s.change[k] || k; }); }
export const compte = (done, pairs) => Math.min(MAX, pairs) >= pairs ? done : Math.ceil(done * MAX / pairs);
export const kinds = k => k === 'nenu' || k === 'lotus' || (k in FLORE && !['petale', 'feuille', 'pollen'].includes(k));
export const width = k => k === 'nenu' ? 76 : k === 'lotus' ? 80 : FLORE[k][1], flat = k => k === 'nenu' || k === 'lotus';

/** Une place dans l'eau visible, près de la paire, loin des autres. zone : { l, r, t, b }, hidden(x, y) : une tuile cache ce point. */
export function place(k, items, zone, u, near, hidden) {
  const w = width(k) * u, h = flat(k) ? w * .5 : w; let best = null, top = -Infinity;
  for (let y = zone.t + 14; y <= zone.b; y += 17) for (let x = zone.l + 8; x <= zone.r - 8; x += 17) {
    let seen = 0; for (const a of [-.32, 0, .32]) for (const b of [.08, .4, .72]) if (!hidden(x + a * w, flat(k) ? y + (b - .4) * w : y - b * h)) seen++;
    let room = 1.4; for (const i of items) room = Math.min(room, Math.hypot(i.x - x, (i.y - y) * 1.5) / ((width(i.k) * u + w) * .36));
    const out = Math.max(0, zone.l + w * .3 - x, x - zone.r + w * .3) / w, s = seen / 9 * 3.2 + room * 2 - Math.hypot(x - near[0], y - near[1]) / (zone.b - zone.t) * .8 - out * 1.5 - (y - h * .8 < zone.t ? .5 : 0) + Math.random() * .25; if (s > top) { top = s; best = { k, x, y }; }
  }
  return best;
}
