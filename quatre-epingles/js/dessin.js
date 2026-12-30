// Tapis de coupe, tissus, épingles et boutons, dessinés sur canvas.
export const INK = '#1d2350', TAU = Math.PI * 2;
export const HEADS = [['#e8303a', '#ff8d86', 'rouge'], ['#ffc414', '#fff0a0', 'jaune'], ['#1f6be6', '#8fc0ff', 'bleue'], ['#ffffff', '#ffffff', 'blanche'], ['#14a05a', '#86e3ac', 'verte'], ['#7b3fe0', '#c8a8ff', 'violette'], ['#ff7a1a', '#ffc793', 'orange']];
// fond, motif, second motif, couleur vive, têtes à éviter
const TINTS = [['#fff0d6', '#f2b89c', '#8fb8a4', '#d8414a', [3]], ['#aee0f6', '#7dc2e6', '#ffffff', '#27418f', [2]], ['#ffdf87', '#f5bd3f', '#ffffff', '#d5532d', [1, 6]], ['#b9ead0', '#7fcfa9', '#ffffff', '#0f7a5c', [4]], ['#dccbf8', '#b89be8', '#ffffff', '#6a35b8', [5]], ['#ffd0b0', '#f7a57c', '#ffffff', '#b93a4f', [6]], ['#2f4488', '#4a63b0', '#f6d98a', '#ffc941', [2]], ['#1f7a66', '#37998a', '#f8e3b0', '#ff9a5c', [4]], ['#f3f6ff', '#a9bff0', '#f0a3b0', '#2c4fc0', [3]]];
const PRINTS = ['pois', 'raies', 'vichy', 'fleurs', 'chevrons', 'ecossais', 'cerises', 'etoiles', 'ecailles', 'citrons', 'uni'];
export const lookOf = n => ({ tint: TINTS[n % TINTS.length], print: PRINTS[Math.floor(n / 97) % PRINTS.length], heads: HEADS.map((_, i) => i).filter(i => !TINTS[n % TINTS.length][4].includes(i)).filter((_, i) => i !== Math.floor(n / 13) % 5) });

const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
function star(c, x, y, r, n = 5, k = .45) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
function flower(c, x, y, r, a, b) { c.fillStyle = a; for (let i = 0; i < 5; i++) { const t = i * TAU / 5 + x; disc(c, x + Math.cos(t) * r * .62, y + Math.sin(t) * r * .62, r * .46); } c.fillStyle = b; disc(c, x, y, r * .36); }
/** Le motif du tissu, en unités de vêtement (largeur 2). */
function print(c, { tint: [base, a, b, vif], print: k }, h) {
  c.fillStyle = base; c.fillRect(-1.2, -.3, 2.4, h + .6); const each = (s, f) => { let j = 0; for (let y = -.2; y < h + .3; y += s, j++) for (let x = -1.2 + (j % 2) * s / 2; x < 1.25; x += s) f(x, y, j); };
  c.fillStyle = c.strokeStyle = a; c.lineCap = 'butt';
  if (k === 'pois') each(.2, (x, y) => disc(c, x, y, .042));
  if (k === 'raies') for (let x = -1.2, i = 0; x < 1.2; x += .13, i++) { c.fillStyle = a; c.globalAlpha = i % 3 ? .55 : 1; c.fillRect(x, -.3, i % 3 ? .022 : .06, h + .6); }
  if (k === 'vichy') { c.globalAlpha = .5; for (let x = -1.2; x < 1.2; x += .2) c.fillRect(x, -.3, .1, h + .6); for (let y = -.3; y < h + .3; y += .2) c.fillRect(-1.2, y, 2.4, .1); }
  if (k === 'fleurs') each(.34, (x, y, j) => { flower(c, x, y, .085, a, b); c.fillStyle = a; disc(c, x + .17, y + .02, .018); });
  if (k === 'chevrons') { c.lineWidth = .045; for (let y = -.2; y < h + .3; y += .15) { c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(-1.2 + i * .1, y + (i % 2) * .075); c.stroke(); } }
  if (k === 'ecossais') { c.globalAlpha = .45; for (const [w, o] of [[.14, 0], [.03, .22]]) { for (let x = -1.13; x < 1.2; x += .42) c.fillRect(x + o, -.3, w, h + .6); for (let y = -.2; y < h + .3; y += .42) c.fillRect(-1.2, y + o, 2.4, w); } c.globalAlpha = .55; c.fillStyle = b; for (let x = -1.13; x < 1.2; x += .42) c.fillRect(x + .33, -.3, .012, h + .6); for (let y = -.2; y < h + .3; y += .42) c.fillRect(-1.2, y + .33, 2.4, .012); }
  if (k === 'cerises') each(.36, (x, y) => { c.strokeStyle = b; c.lineWidth = .014; c.beginPath(); c.moveTo(x - .05, y + .03); c.quadraticCurveTo(x - .02, y - .06, x + .04, y - .1); c.quadraticCurveTo(x + .05, y - .03, x + .06, y + .05); c.stroke(); c.fillStyle = a; disc(c, x - .05, y + .05, .046); disc(c, x + .06, y + .07, .046); });
  if (k === 'etoiles') each(.28, (x, y, j) => star(c, x, y, j % 2 ? .075 : .05));
  if (k === 'ecailles') { c.lineWidth = .018; each(.24, (x, y) => { for (const r of [.12, .075, .03]) { c.beginPath(); c.arc(x, y, r, 0, Math.PI); c.stroke(); } }); }
  if (k === 'citrons') each(.36, (x, y, j) => { c.save(); c.translate(x, y); c.rotate(j * 1.1 + x * 3); c.fillStyle = a; c.beginPath(); c.moveTo(-.1, 0); c.quadraticCurveTo(-.05, -.085, .02, -.07); c.quadraticCurveTo(.07, -.05, .11, 0); c.quadraticCurveTo(.05, .085, -.02, .07); c.quadraticCurveTo(-.07, .05, -.1, 0); c.fill(); c.fillStyle = b; c.beginPath(); c.ellipse(.09, -.075, .05, .02, -.6, 0, TAU); c.fill(); c.restore(); });
  c.globalAlpha = 1;
}
const trace = (c, pts, close = true) => { c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); if (close) c.closePath(); };

export const PAD = .3;
/** Le vêtement à plat ; `s` = pixels par unité. Le canvas dépasse de PAD unités de chaque côté. */
export function cloth(g, look, s) {
  const cv = document.createElement('canvas'), [base, a, b, vif] = look.tint; cv.width = Math.ceil((2 + PAD * 2) * s); cv.height = Math.ceil((g.h + PAD * 2) * s); const c = cv.getContext('2d'); c.scale(s, s); c.translate(1 + PAD, PAD); c.lineJoin = 'round';
  if (g.anse) for (const [col, w] of [[INK, .15], [vif, .1]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-.42, .6); c.bezierCurveTo(-.42, -.24, .42, -.24, .42, .6); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = .05; trace(c, g.shape); c.stroke(); c.save(); c.clip(); print(c, look, g.h);
  for (const m of g.more) {
    if (m.c === 's') continue; trace(c, m.pts); c.fillStyle = m.c === 'a' ? vif : a; c.fill(); c.strokeStyle = INK; c.lineWidth = .014; c.stroke();
    if (g.id === 'bonnet' || g.id === 'chaussette' && m === g.more[0]) { c.save(); c.clip(); c.strokeStyle = '#0002'; c.lineWidth = .035; for (let x = -1.2; x < 1.2; x += .09) { c.beginPath(); c.moveTo(x, -1); c.lineTo(x, 3); c.stroke(); } c.restore(); }
  }
  // le grain de la toile, un léger volume et la piqûre du bord
  c.lineWidth = .004; c.strokeStyle = '#ffffff40'; for (let y = 0; y < g.h; y += .022) { c.beginPath(); c.moveTo(-1.1, y); c.lineTo(1.1, y); c.stroke(); }
  const l = c.createLinearGradient(-1, 0, 1, .4); l.addColorStop(0, '#ffffff3a'); l.addColorStop(.5, '#ffffff00'); l.addColorStop(1, '#1d235026'); c.fillStyle = l; c.fillRect(-1.2, -.3, 2.4, g.h + .6);
  c.strokeStyle = '#ffffff70'; c.lineWidth = .05; trace(c, g.shape); c.stroke();
  c.restore(); c.setLineDash([.045, .035]); c.strokeStyle = look.tint[0] < '#5' ? '#ffffffb0' : INK + '80'; c.lineWidth = .013;
  c.save(); trace(c, g.shape); c.clip(); const cy = g.h / 2; trace(c, g.shape.map(([x, y]) => [x * .955, cy + (y - cy) * .968])); c.stroke(); for (const m of g.more) if (m.c === 's') { trace(c, m.pts, false); c.stroke(); } c.restore(); c.setLineDash([]);
  if (g.pompon) { c.fillStyle = INK; disc(c, 0, .04, .275); c.fillStyle = vif; disc(c, 0, .04, .25); c.strokeStyle = '#ffffff66'; c.lineWidth = .02; for (let i = 0; i < 22; i++) { const t = i * 2.4, r = .06 + i * .0075; c.beginPath(); c.moveTo(Math.cos(t) * r * .6, .04 + Math.sin(t) * r * .6); c.lineTo(Math.cos(t) * r, .04 + Math.sin(t) * r); c.stroke(); } }
  return cv;
}
/** La même silhouette, d'une seule couleur, pour l'ombre. */
export function shade(cv) { const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const c = o.getContext('2d'); c.drawImage(cv, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = INK; c.fillRect(0, 0, o.width, o.height); return o; }

export function mat(c, W, H, ox, oy, u) {
  c.fillStyle = '#ef7f9f'; c.fillRect(0, 0, W, H); const line = (a, w, step) => { c.strokeStyle = a; c.lineWidth = w; c.beginPath(); for (let x = ox % (step * u) - step * u; x < W; x += step * u) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = oy % (step * u) - step * u; y < H; y += step * u) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); };
  line('#ffffff30', 1, 1); line('#ffffff66', 1.5, 5); c.strokeStyle = '#ffffff40'; c.lineWidth = 1.5; for (const r of [.5, .8, 1.15]) { c.beginPath(); c.arc(W * .5, H * .5, W * r * .55, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(W / 2 - H, H * 1.5); c.lineTo(W / 2 + H, -H / 2); c.moveTo(W / 2 - H, -H / 2); c.lineTo(W / 2 + H, H * 1.5); c.stroke();
}

/** Une épingle, dessinée le long de +x, la tête en (0, 0), longue de `len`, `u` = taille d'une case. */
export function pin(c, len, u, k, lift = 0) {
  const [m, hi] = HEADS[k], r = u * .29; c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = u * .17; c.beginPath(); c.moveTo(-len, 0); c.lineTo(0, 0); c.stroke();
  c.strokeStyle = '#c9d3ea'; c.lineWidth = u * .095; c.beginPath(); c.moveTo(-len + u * .02, 0); c.lineTo(0, 0); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = u * .035; c.beginPath(); c.moveTo(-len + u * .1, -u * .018); c.lineTo(-r, -u * .018); c.stroke();
  c.fillStyle = INK; disc(c, 0, 0, r + u * .035); c.fillStyle = m; disc(c, 0, 0, r - u * .01);
}
/** Le reflet reste en haut à gauche quel que soit l'angle. */
export function shine(c, x, y, u, k) { const [m, hi] = HEADS[k]; c.fillStyle = k === 3 ? '#cdd6ee' : '#1d235033'; c.beginPath(); c.arc(x, y, u * .27, .1, 2.4); c.arc(x - u * .07, y - u * .07, u * .27, 2.1, .4, true); c.fill(); c.fillStyle = hi; c.beginPath(); c.ellipse(x - u * .09, y - u * .1, u * .1, u * .07, -.7, 0, TAU); c.fill(); c.fillStyle = '#fff'; disc(c, x - u * .11, y - u * .12, u * .04); }
/** Le pli de tissu qui retient le milieu de l'épingle. */
export function fold(c, len, u, color) { const a = -len * .62, w = Math.min(u * .7, len * .26); c.lineCap = 'round'; c.strokeStyle = INK + '66'; c.lineWidth = u * .3; c.beginPath(); c.moveTo(a - w / 2, 0); c.lineTo(a + w / 2, 0); c.stroke(); c.strokeStyle = color; c.lineWidth = u * .23; c.beginPath(); c.moveTo(a - w / 2, 0); c.lineTo(a + w / 2, 0); c.stroke(); c.strokeStyle = '#ffffff80'; c.lineWidth = u * .05; c.beginPath(); c.moveTo(a - w / 2, -u * .05); c.lineTo(a + w / 2, -u * .05); c.stroke(); }

export function button(c, x, y, u, n, vif, font) {
  c.save(); c.translate(x, y); const r = u * .42; c.fillStyle = '#1d235040'; disc(c, u * .05, u * .1, r); c.fillStyle = INK; disc(c, 0, 0, r + u * .03); c.fillStyle = n ? '#ffc414' : vif === '#ffc941' ? '#fff0d6' : vif; disc(c, 0, 0, r - u * .01);
  c.strokeStyle = '#ffffff90'; c.lineWidth = u * .045; c.beginPath(); c.arc(0, 0, r * .76, 2.6, 5.6); c.stroke(); c.strokeStyle = '#1d235055'; c.beginPath(); c.arc(0, 0, r * .76, -.4, 2.2); c.stroke();
  if (n) { c.fillStyle = INK; c.font = `700 ${u * (n > 9 ? .42 : .5)}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, u * .03); }
  else { c.fillStyle = INK; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) disc(c, a * u * .1, b * u * .1, u * .048); c.strokeStyle = '#fff'; c.lineWidth = u * .045; c.beginPath(); c.moveTo(-u * .1, -u * .1); c.lineTo(u * .1, u * .1); c.moveTo(u * .1, -u * .1); c.lineTo(-u * .1, u * .1); c.stroke(); }
  c.restore();
}
/** Cintre, pinces ou épingle à linge : l'accroche est en (0, 0), le haut du vêtement en y = t. */
export function hanger(c, g, s, t) {
  c.lineCap = c.lineJoin = 'round'; const both = f => { c.strokeStyle = INK; c.lineWidth = s * .085; f(); c.strokeStyle = '#ffd23f'; c.lineWidth = s * .045; f(); };
  const hook = y => { c.beginPath(); c.moveTo(-s * .09, -s * .02); c.arc(0, -s * .02, s * .09, Math.PI, Math.PI * 2.4); c.quadraticCurveTo(0, s * .1, 0, y); c.stroke(); };
  if (g.peg || g.anse) { const y = g.anse ? t + s * .04 : t; both(() => hook(y - s * .08)); if (g.peg && !g.pompon) { c.fillStyle = INK; c.fillRect(-s * .08, t - s * .16, s * .16, s * .32); c.fillStyle = '#e9b277'; c.fillRect(-s * .06, t - s * .14, s * .12, s * .28); c.fillStyle = INK; c.fillRect(-s * .06, t - s * .02, s * .12, s * .025); } return; }
  const bar = g.hang ? t - s * .1 : t + s * .12, w = g.hang ? .5 : .52; both(() => { hook(bar - s * .16); c.beginPath(); c.moveTo(-w * s, bar); c.lineTo(0, bar - s * .17); c.lineTo(w * s, bar); c.closePath(); c.stroke(); });
  if (g.hang) for (const x of [-.34, .34]) { c.fillStyle = INK; c.fillRect((x - .05) * s, bar - s * .03, s * .1, s * .2); c.fillStyle = '#e8303a'; c.fillRect((x - .032) * s, bar - s * .012, s * .064, s * .164); }
}
