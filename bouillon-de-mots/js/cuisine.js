// Les vingt soupes : couleurs, nappe et garnitures. Les garnitures sont dessinées ici, dans un carré de -1 à 1.
const S = (nom, clair, base, fond, nappe, raie, garni) => ({ nom, clair, base, fond, nappe, raie, garni: garni.split(' ') });
export const SOUPES = [
  S('Tomate et basilic', '#f9734a', '#dd3417', '#8f1608', '#a9dbea', '#5fb4d3', 'basilic basilic creme'),
  S('Petits pois à la menthe', '#a8cf4c', '#6ea32a', '#3a6a14', '#f8bccb', '#ee8aa5', 'pois menthe pois'),
  S('Potiron', '#ffb53f', '#ea8310', '#a24f04', '#345c97', '#26457a', 'creme ciboulette crouton'),
  S('Betterave', '#d73b78', '#a3134e', '#5e052a', '#c4e09a', '#96c360', 'creme ciboulette pois'),
  S('Carotte et orange', '#ff9b45', '#ee6a14', '#a83e04', '#8bd6c8', '#4eb5a3', 'carotte menthe carotte'),
  S('Soupe à l’oignon', '#cf8a3a', '#99561a', '#5a2d08', '#f0705c', '#d3432f', 'oignon crouton oignon'),
  S('Cresson', '#6bb060', '#2f7d3f', '#134a22', '#fbd45e', '#f0b21f', 'creme basilic crouton'),
  S('Maïs doux', '#ffd955', '#e2a80f', '#9a6a02', '#8c64b8', '#6b4497', 'mais ciboulette mais'),
  S('Miso', '#d8ab66', '#ad7b38', '#6d4715', '#33596e', '#234355', 'tofu nori ciboulette'),
  S('Gaspacho', '#f66a4e', '#cc3524', '#821509', '#d6e36a', '#adc22c', 'concombre crouton poivron'),
  S('Champignons des bois', '#b3957a', '#86674c', '#4c3624', '#a5d0bb', '#6fae94', 'champignon ciboulette champignon'),
  S('Bouillabaisse', '#f5983f', '#d3631a', '#873606', '#3fb2c9', '#1f8ba4', 'moule citron basilic'),
  S('Soupe au pistou', '#b6c650', '#839a27', '#4c5e0f', '#f3a184', '#e2714c', 'haricot carotte basilic'),
  S('Chou rouge', '#a45abb', '#6c2a86', '#3a0e4d', '#f8cf72', '#ecad2f', 'creme pomme ciboulette'),
  S('Lentilles corail', '#f79a62', '#de6535', '#93330f', '#3d7f78', '#27625c', 'citron menthe creme'),
  S('Ramen', '#dda052', '#b06a20', '#6b3a0a', '#e0566a', '#bd2f46', 'oeuf nori ciboulette'),
  S('Épinards', '#7bb23f', '#3f8429', '#1d4d12', '#f7b3dd', '#e67fbe', 'oeuf creme crouton'),
  S('Encre de seiche', '#5a5670', '#2c2938', '#0f0d17', '#ffa98c', '#f57a55', 'citron ciboulette poivron'),
  S('Châtaigne', '#c98d5c', '#99602f', '#583212', '#7fae5a', '#588a35', 'champignon creme crouton'),
  S('Fraises à la menthe', '#ff7a92', '#e02d52', '#950f2f', '#b8ead6', '#7fd1b1', 'fraise menthe fraise'),
];
const TAU = Math.PI * 2;
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const path = (g, d, c, s, w) => { const p = new Path2D(d); if (c) { g.fillStyle = c; g.fill(p); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(p); } };
const bloc = (g, a, b, c, r = .16) => { g.fillStyle = c; g.beginPath(); g.roundRect(-.62, -.5, 1.24, 1.16, r); g.fill(); g.fillStyle = b; g.beginPath(); g.roundRect(-.62, -.62, 1.24, 1.1, r); g.fill(); g.fillStyle = a; g.beginPath(); g.roundRect(-.56, -.58, 1.1, .9, r); g.fill(); };
const feuille = (g, c, d, n) => { path(g, 'M-.95 .1C-.7 -.65 .2 -.85 .95 -.1C.5 .75 -.4 .8 -.95 .1Z', c); path(g, 'M-.95 .1C-.4 .8 .5 .75 .95 -.1C.2 .15 -.3 .12 -.95 .1Z', d); path(g, 'M-1.1 .16C-.3 .1 .3 .1 .85 -.08' + (n ? 'M-.4 .1L-.2 -.4M0 .08L.25 -.42M.38 .03L.6 -.3M-.35 .13L-.1 .5M.05 .12L.35 .42' : 'M-.3 .1L-.05 -.38M.2 .06L.48 -.3M-.2 .12L.1 .46'), null, n ? '#b9e6b0' : '#a5d977', .055); };
export const GARNI = {
  basilic: g => feuille(g, '#4f9f2f', '#357a1e'), menthe: g => { g.save(); g.translate(-.15, -.2); g.scale(.8, .8); feuille(g, '#3fae6f', '#23844f', true); g.restore(); g.save(); g.rotate(1.6); g.translate(.1, .15); g.scale(.6, .6); feuille(g, '#56c283', '#2f9a5f', true); g.restore(); },
  pois: g => { for (const [x, y, r] of [[-.4, .1, .46], [.4, -.2, .44], [.3, .56, .36]]) { disc(g, x, y, r, '#4f7f1a'); disc(g, x - .03, y - .04, r * .9, '#8cc63a'); disc(g, x - r * .3, y - r * .35, r * .24, '#e2f5a8'); } },
  creme: g => { for (const [x, y, r] of [[-.62, -.3, .3], [-.05, -.62, .2], [.42, -.3, .36], [.1, .3, .26], [-.42, .5, .17], [.66, .45, .15]]) { path(g, `M${x - r} ${y}C${x - r} ${y - r * 1.3} ${x + r} ${y - r * 1.3} ${x + r} ${y}C${x + r} ${y + r * .9} ${x + r * .3} ${y + r} ${x + r * .5} ${y + r * 1.7}C${x - r * .2} ${y + r * 1.2} ${x - r} ${y + r} ${x - r} ${y}Z`, '#fff8e6'); disc(g, x - r * .25, y - r * .3, r * .3, '#ffffff'); } },
  ciboulette: g => { for (const [x, y, r] of [[-.6, -.3, .2], [.1, -.62, .17], [.55, 0, .22], [-.15, .2, .18], [-.6, .6, .15], [.35, .68, .18]]) { g.lineWidth = .11; g.strokeStyle = '#4d9a2c'; g.beginPath(); g.ellipse(x, y, r, r * .8, x, 0, TAU); g.stroke(); g.strokeStyle = '#a5dd6a'; g.lineWidth = .04; g.stroke(); } },
  crouton: g => { bloc(g, '#eebb62', '#d18f35', '#9a5c17'); for (const [x, y] of [[-.3, -.3], [.15, -.42], [.3, 0], [-.1, .05]]) disc(g, x, y, .08, '#c98831'); },
  carotte: g => { disc(g, 0, .04, .82, '#c4500a'); disc(g, 0, 0, .78, '#ff8a26'); disc(g, 0, 0, .42, '#ffa94e'); g.strokeStyle = '#f07a18'; g.lineWidth = .05; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * .18, Math.sin(a) * .18); g.lineTo(Math.cos(a) * .6, Math.sin(a) * .6); g.stroke(); } },
  oignon: g => { for (const [r, w, c] of [[.8, .18, '#e9c98b'], [.5, .15, '#f3dcaa'], [.22, .12, '#e9c98b']]) { g.lineWidth = w; g.strokeStyle = '#a5712b'; g.beginPath(); g.ellipse(0, .04, r, r * .9, .3, 0, TAU); g.stroke(); g.strokeStyle = c; g.beginPath(); g.ellipse(0, -.01, r, r * .9, .3, 0, TAU); g.stroke(); } },
  mais: g => { for (const [x, y, a] of [[-.4, -.2, .3], [.42, -.35, -.5], [.15, .5, 1.2]]) { g.save(); g.translate(x, y); g.rotate(a); path(g, 'M-.36 .3C-.5 -.2 -.2 -.45 0 -.45S.5 -.2 .36 .3Q0 .5 -.36 .3Z', '#ffd22e', '#c98a06', .06); disc(g, -.12, -.18, .1, '#fff2a8'); g.restore(); } },
  tofu: g => bloc(g, '#fffaf0', '#f0e2c8', '#c9b18a', .1), nori: g => { path(g, 'M-.8 -.5L.7 -.7L.85 .55L-.65 .7Z', '#1d3b33'); path(g, 'M-.5 -.35L.5 -.5M-.4 .05L.55 -.1M-.35 .42L.5 .28', null, '#3d6a58', .06); },
  concombre: g => { disc(g, 0, .04, .84, '#2f7a2c'); disc(g, 0, 0, .76, '#cdeb9c'); disc(g, 0, 0, .5, '#e6f7c2'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.fillStyle = '#a9cf6e'; g.beginPath(); g.ellipse(Math.cos(a) * .34, Math.sin(a) * .34, .13, .06, a, 0, TAU); g.fill(); } },
  poivron: g => { for (const [x, y, c, d] of [[-.35, -.2, '#ffc928', '#c98d00'], [.4, 0, '#5fb53a', '#377a1c'], [-.05, .5, '#ffc928', '#c98d00']]) { g.fillStyle = d; g.beginPath(); g.roundRect(x - .28, y - .22, .56, .52, .1); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(x - .28, y - .27, .56, .48, .1); g.fill(); } },
  champignon: g => { path(g, 'M-.9 0C-.9 -1 .9 -1 .9 0C.9 .32 .4 .25 .28 .2L.32 .8Q0 .95 -.32 .8L-.28 .2C-.4 .25 -.9 .32 -.9 0Z', '#f2e2ca', '#8d6a48', .09); path(g, 'M-.6 0Q0 -.32 .6 0Q0 .12 -.6 0Z', '#a98462'); },
  moule: g => { path(g, 'M-.95 .3C-.7 -.8 .6 -.9 .95 -.1C.8 .7 -.3 .95 -.95 .3Z', '#22283d', '#4a557c', .07); path(g, 'M-.7 .28C-.5 -.45 .45 -.55 .72 -.05C.6 .45 -.2 .65 -.7 .28Z', '#b9c0dc'); path(g, 'M-.45 .2C-.3 -.2 .35 -.3 .52 0C.4 .3 -.1 .42 -.45 .2Z', '#ff9d3c'); },
  haricot: g => { for (const [y, a] of [[-.35, .2], [.3, -.25]]) { g.save(); g.translate(0, y); g.rotate(a); path(g, 'M-.8 0Q0 -.25 .8 .05', null, '#3f7a1d', .34); path(g, 'M-.8 -.03Q0 -.28 .8 .02', null, '#86c24a', .22); g.restore(); } },
  pomme: g => { path(g, 'M-.9 -.3Q0 1.2 .9 -.3Q0 .1 -.9 -.3Z', '#fff3cf'); path(g, 'M-.9 -.3Q0 1.2 .9 -.3', null, '#7fb83a', .13); },
  citron: g => { disc(g, 0, 0, .82, '#e6b800'); disc(g, 0, 0, .73, '#fff6c4'); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU); path(g, 'M.1 0L.62 -.2Q.68 0 .62 .2Z', '#ffdf3d'); g.restore(); } },
  oeuf: g => { path(g, 'M-.9 .05C-.9 -.6 -.4 -.8 .1 -.78C.7 -.75 .95 -.3 .9 .1C.85 .6 .4 .8 -.1 .78C-.6 .75 -.9 .5 -.9 .05Z', '#fffdf6', '#d9c9a8', .05); disc(g, .02, .02, .44, '#e88b0c'); disc(g, 0, -.02, .4, '#ffb01f'); disc(g, -.12, -.14, .1, '#ffe08a'); },
  fraise: g => { path(g, 'M0 .95C-.6 .6 -.95 0 -.75 -.45Q-.4 -.85 0 -.6Q.4 -.85 .75 -.45C.95 0 .6 .6 0 .95Z', '#ff5a66', '#b50f2c', .1); path(g, 'M0 .6C-.35 .35 -.5 0 -.4 -.25Q-.2 -.45 0 -.3Q.2 -.45 .4 -.25C.5 0 .35 .35 0 .6Z', '#ffd3cf'); },
};
export const toile = (w, h = w) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
/** Un bol vu de dessus, en porcelaine, avec son filet de couleur. r est son rayon extérieur. */
export function porcelaine(g, r, raie) {
  let f = g.createLinearGradient(-r, -r, r, r); f.addColorStop(0, '#ffffff'); f.addColorStop(1, '#c9d3dc'); disc(g, 0, 0, r, f); g.strokeStyle = raie; g.lineWidth = r * .035; g.beginPath(); g.arc(0, 0, r * .945, 0, TAU); g.stroke();
  f = g.createLinearGradient(-r * .7, -r * .7, r * .7, r * .7); f.addColorStop(0, '#9fb0be'); f.addColorStop(.5, '#e4eaef'); f.addColorStop(1, '#ffffff'); disc(g, 0, 0, r * .9, f);
  f = g.createRadialGradient(-r * .1, -r * .12, 0, 0, 0, r * .86); f.addColorStop(0, '#fbfdfe'); f.addColorStop(.75, '#e9eef2'); f.addColorStop(1, '#c3ced7'); disc(g, 0, 0, r * .86, f);
}
export function sprite(nom, s) { const c = toile(s * 1.5), g = c.getContext('2d'); g.translate(s * .75, s * .75); g.scale(s / 2.2, s / 2.2); g.shadowColor = '#0006'; g.shadowBlur = s * .05; g.shadowOffsetY = s * .035; const t = toile(s * 1.5), q = t.getContext('2d'); q.translate(s * .75, s * .75); q.scale(s / 2.2, s / 2.2); GARNI[nom](q); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t, 0, 0); return c; }
/** Une petite vignette de bol, pour le carnet de recettes et l'affiche. */
export function vignette(cv, s, plein, px) {
  cv.width = cv.height = px; const g = cv.getContext('2d'), r = px * .46; g.translate(px / 2, px / 2); g.fillStyle = '#0003'; g.beginPath(); g.arc(0, r * .07, r * .99, 0, TAU); g.fill(); porcelaine(g, r, plein ? s.raie : '#b7c3cc'); if (!plein) return;
  const f = g.createRadialGradient(r * .2, r * .3, 0, 0, 0, r * .8); f.addColorStop(0, s.clair); f.addColorStop(.6, s.base); f.addColorStop(1, s.fond); disc(g, 0, 0, r * .8, f);
  s.garni.forEach((n, i) => { const a = i * 2.2 + .6, q = sprite(n, r * .62); g.save(); g.translate(Math.cos(a) * r * .4, Math.sin(a) * r * .4); g.rotate(a); g.drawImage(q, -q.width / 2, -q.height / 2); g.restore(); });
  g.strokeStyle = '#ffffffb0'; g.lineWidth = r * .06; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r * .66, 3.5, 4.4); g.stroke();
}
/** Une lettre en pâte alphabet : contour cuit, dessus clair. */
const cache = new Map();
export function pate(ch, s, sombre) {
  const k = ch + '|' + Math.round(s) + sombre; if (cache.has(k)) return cache.get(k); if (cache.size > 300) cache.clear();
  const c = toile(s * 1.5), g = c.getContext('2d'), T = toile(s * 1.5), q = T.getContext('2d'), font = `600 ${s}px Fredoka, "Arial Rounded MT Bold", sans-serif`;
  for (const x of [g, q]) { x.font = font; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; } const m = s * .75, b = m + s * .355;
  q.fillStyle = q.strokeStyle = '#ffe9ae'; q.lineWidth = s * .035; q.strokeText(ch, m, b); q.fillText(ch, m, b); q.globalCompositeOperation = 'source-atop'; const f = q.createLinearGradient(0, m - s * .4, 0, m + s * .4); f.addColorStop(0, '#fffbe6'); f.addColorStop(.5, '#ffe7a3'); f.addColorStop(1, '#f6bd57'); q.fillStyle = f; q.fillRect(0, 0, s * 1.5, s * 1.5);
  q.globalCompositeOperation = 'source-atop'; q.shadowColor = '#c2700fcc'; q.shadowBlur = s * .05; q.shadowOffsetX = -s * .025; q.shadowOffsetY = -s * .05; // ombre du bas, à l'intérieur de la pâte
  { const inv = toile(s * 1.5), i = inv.getContext('2d'); i.fillStyle = '#000'; i.fillRect(0, 0, s * 1.5, s * 1.5); i.globalCompositeOperation = 'destination-out'; i.font = font; i.textAlign = 'center'; i.lineJoin = 'round'; i.lineWidth = s * .035; i.strokeText(ch, m, b); i.fillText(ch, m, b); q.drawImage(inv, 0, 0); }
  g.strokeStyle = sombre; g.lineWidth = s * .13; g.shadowColor = '#0007'; g.shadowBlur = s * .07; g.shadowOffsetY = s * .05; g.strokeText(ch, m, b); g.shadowColor = '#0000'; g.drawImage(T, 0, 0); cache.set(k, c); return c;
}
export const oublie = () => cache.clear();
