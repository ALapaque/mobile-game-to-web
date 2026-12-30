// La piste : quatre voies, les tablettes de chocolat qui descendent, les dents du bas. Tout est dessiné sur un seul canvas.
export const INK = '#2b1216', CHOC = '#4a2119', CHOC2 = '#6b3324', CHOC3 = '#331510', GOLD = '#ffc928';
const cv = document.getElementById('piste'), g = cv.getContext('2d');
export let W = 0, H = 0, LINE = 0, LW = 0, TH = 0, speed = 1, KEY = 0; let art = {}, bits = [], words = [], rings = [];
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
const sheet = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); const k = c.getContext('2d'); k.scale(d, d); draw(k); return c; };
/** Un carré de chocolat en relief, posé dans un rectangle. */
function square(k, x, y, w, h) { const b = Math.min(w, h) * .13; k.fillStyle = CHOC2; k.fillRect(x, y, w, h); k.fillStyle = CHOC3; k.beginPath(); k.moveTo(x + w, y); k.lineTo(x + w, y + h); k.lineTo(x, y + h); k.lineTo(x + b, y + h - b); k.lineTo(x + w - b, y + h - b); k.lineTo(x + w - b, y + b); k.fill(); k.fillStyle = CHOC; k.fillRect(x + b, y + b, w - 2 * b, h - 2 * b); }
function tablet(k, w, h, rows) { k.fillStyle = INK; rr(k, 0, 0, w, h, w * .1); k.fill(); k.save(); rr(k, 2.5, 2.5, w - 5, h - 5, w * .08); k.clip(); const a = (w - 5) / 2, b = (h - 5) / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < 2; c++) square(k, 2.5 + c * a, 2.5 + r * b, a - .7, b - .7); k.restore(); }
/** Morsure : trois coups de dents au bas de la tablette. */
function bite(k, w, y, up) { k.globalCompositeOperation = 'destination-out'; for (const [x, r, dy] of [[.12, .2, 0], [.42, .23, -.08], [.74, .22, -.02], [1, .16, .04]]) { k.beginPath(); k.arc(w * x, y + dy * w, w * r, 0, 7); k.fill(); } if (up) k.fillRect(0, y, w, 1e4); k.globalCompositeOperation = 'source-over'; }
/** Taille de l'écran, tempo du morceau : la hauteur d'une touche vaut l'écart le plus court. */
export function fit(w, h, gapSec, pal) {
  W = w; H = h; const d = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + 'px'; cv.style.height = H + 'px'; g.setTransform(d, 0, 0, d, 0, 0);
  LW = W / 4; KEY = Math.min(H * .2, Math.max(74, LW * .95)); LINE = H - KEY - Math.min(LW, 130) * .5;
  speed = Math.min(H / 1.05, Math.max(H / 2.1, Math.min(LW, 150) * 1.18 / gapSec)); TH = Math.min(speed * gapSec * .97, Math.min(LW, 150) * 1.3); const w0 = LW - 8;
  art = { d, tile: sheet(w0, TH, d, k => tablet(k, w0, TH, TH > w0 * .95 ? 2 : 1)), gold: sheet(w0, TH, d, k => { tablet(k, w0, TH, TH > w0 * .95 ? 2 : 1); k.globalCompositeOperation = 'source-atop'; k.fillStyle = GOLD; k.globalAlpha = .93; k.fillRect(0, 0, w0, TH); }), red: sheet(w0, TH, d, k => { k.fillStyle = '#e02434'; rr(k, 0, 0, w0, TH, w0 * .1); k.fill(); }) };
  art.eaten = sheet(w0, TH, d, k => { k.drawImage(art.tile, 0, 0, w0, TH); bite(k, w0, TH * .8, true); k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.arc(w0 * 1.02, TH * .3, w0 * .2, 0, 7); k.fill(); });
  art.pal = pal;
  // Les dents du bas : quatre touches d'ivoire dans la gencive du crocodile
  const tooth = down => sheet(LW, KEY + 20, d, k => { const y = down ? 9 : 0; k.fillStyle = INK; k.beginPath(); k.moveTo(5, KEY + 20); k.lineTo(5, 26 + y); k.quadraticCurveTo(LW * .12, 2 + y, LW / 2, 2 + y); k.quadraticCurveTo(LW * .88, 2 + y, LW - 5, 26 + y); k.lineTo(LW - 5, KEY + 20); k.fill(); k.fillStyle = down ? GOLD : '#fffaf0'; k.beginPath(); k.moveTo(9, KEY + 20); k.lineTo(9, 28 + y); k.quadraticCurveTo(LW * .15, 6 + y, LW / 2, 6 + y); k.quadraticCurveTo(LW * .85, 6 + y, LW - 9, 28 + y); k.lineTo(LW - 9, KEY + 20); k.fill(); if (!down) { k.fillStyle = '#e4d7c4'; k.beginPath(); k.moveTo(LW - 9, 28); k.quadraticCurveTo(LW * .85, 6, LW * .7, 6.5); k.quadraticCurveTo(LW - 20, 20, LW - 20, 40); k.lineTo(LW - 20, KEY + 20); k.lineTo(LW - 9, KEY + 20); k.fill(); } });
  art.tooth = tooth(false); art.press = tooth(true);
  art.gum = sheet(W, KEY, d, k => { k.fillStyle = INK; k.beginPath(); k.moveTo(0, 14); for (let i = 0; i < 4; i++) k.quadraticCurveTo(LW * (i + .5), 44, LW * (i + 1), 14); k.lineTo(W, KEY); k.lineTo(0, KEY); k.fill(); k.fillStyle = '#4fae3a'; k.beginPath(); k.moveTo(0, 18.500); for (let i = 0; i < 4; i++) k.quadraticCurveTo(LW * (i + .5), 49, LW * (i + 1), 18.500); k.lineTo(W, KEY); k.lineTo(0, KEY); k.fill(); k.fillStyle = '#37872b'; for (let i = 0; i < 14; i++) { k.beginPath(); k.ellipse((i * 53 + 20) % W, 46 + (i * 29) % Math.max(12, KEY - 44), 7 + i % 3 * 2, 4 + i % 2 * 1.500, 0, 0, 7); k.fill(); } });
}
export const clear = () => { bits = []; words = []; rings = []; };
export function crumbs(lane, y, n) { for (let i = 0; i < n && bits.length < 150; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 210; bits.push({ x: (lane + .5) * LW + Math.cos(a) * LW * .25, y: y + Math.sin(a) * TH * .25, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, r: 3 + Math.random() * 6, a, w: Math.random() * 14 - 7, life: .7, c: i % 3 ? CHOC : i % 2 ? CHOC2 : GOLD }); } }
export function confetti(n) { const C = ['#ffc928', '#ff5a6e', '#4fae3a', '#38b6e8', '#fffaf0']; for (let i = 0; i < n && bits.length < 220; i++) bits.push({ x: Math.random() * W, y: -20 - Math.random() * 80, vx: Math.random() * 120 - 60, vy: 60 + Math.random() * 200, r: 5 + Math.random() * 6, a: Math.random() * 6, w: Math.random() * 12 - 6, life: 2.6, c: C[i % 5] }); }
export function word(lane, t, big) { words = words.filter(w => w.lane !== lane); words.push({ lane, t, big, life: .55 }); }
export function ring(lane) { rings.push({ lane, life: .3 }); }
export const busy = () => bits.length + words.length + rings.length > 0;

/** Une image. s : { now, tiles, from, down, flash, label, pulse } */
export function draw(s, dt) {
  const { lane, alt, line } = art.pal, w0 = LW - 8;
  for (let l = 0; l < 4; l++) { g.fillStyle = l % 2 ? alt : lane; g.fillRect(l * LW, 0, LW + 1, H); if (s.down[l]) { g.fillStyle = '#ffffff70'; g.fillRect(l * LW, 0, LW, H); } }
  g.fillStyle = line; for (let l = 1; l < 4; l++) g.fillRect(l * LW - 1, 0, 2, H);
  for (let l = 0; l < 4; l++) { g.strokeStyle = line; g.lineWidth = 3; g.setLineDash([7, 7]); rr(g, l * LW + 6, LINE - TH / 2 + 2, LW - 12, TH - 4, w0 * .1); g.stroke(); } g.setLineDash([]);
  for (let i = s.from; i < s.tiles.length; i++) {
    const t = s.tiles[i], y = LINE - (t.t - s.now) * speed, long = t.hold * speed, x = t.lane * LW + 4; if (y < -TH) break; if (y - long - TH / 2 > H) continue;
    if (t.hold) {
      const eat = t.hit == null ? 0 : Math.max(0, Math.min(t.hold, (t.off ?? s.now) - t.t)) * speed, top = y - TH / 2 - long, foot = y + TH / 2 - eat - (t.hit == null ? 0 : TH * .35), done = t.off != null; if (foot <= top + 6) continue; g.globalAlpha = done ? .35 : 1;
      // Longue barre au caramel : un bandeau doré court au centre
      g.fillStyle = INK; rr(g, x, top, w0, foot - top, w0 * .1); g.fill(); g.fillStyle = CHOC; rr(g, x + 3, top + 3, w0 - 6, foot - top - 6, w0 * .08); g.fill(); g.fillStyle = CHOC2; g.fillRect(x + 6, top + 7, 5, Math.max(0, foot - top - 14)); g.fillStyle = t.hit != null && !done ? '#fff0a8' : GOLD; rr(g, x + w0 * .36, top + 12, w0 * .28, Math.max(4, foot - top - 24), w0 * .14); g.fill();
      if (t.hit != null) { g.fillStyle = s.down[t.lane] ? '#fff' : t.lane % 2 ? alt : lane; for (const [k, r] of [[.14, .16], [.42, .19], [.72, .18], [.95, .14]]) { g.beginPath(); g.arc(x + w0 * k, foot + 3, w0 * r, Math.PI, 0); g.fill(); } }
      g.globalAlpha = 1; continue;
    }
    if (t.hit != null) { const a = 1 - (s.now - t.hit) / .28; if (a <= 0) continue; g.globalAlpha = a; g.drawImage(art.eaten, x, y - TH / 2, w0, TH); g.globalAlpha = 1; continue; }
    g.drawImage(t.bad ? (s.flash % 2 ? art.red : art.tile) : art.tile, x, y - TH / 2, w0, TH);
  }
  if (s.wrong != null && s.flash % 2) { g.fillStyle = '#e0243499'; g.fillRect(s.wrong * LW, 0, LW, H); }
  if (s.label) { const t = s.tiles[s.next], y = LINE - (t.t - s.now) * speed, k = 1 + Math.sin(s.pulse * 5) * .045, cx = (t.lane + .5) * LW; g.save(); g.translate(cx, y); g.scale(k, k); g.drawImage(art.gold, -w0 / 2, -TH / 2, w0, TH); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${Math.round(w0 * .29)}px Caprasimo, serif`; g.fillText(s.label, 0, 2); g.restore(); }
  for (const r of rings) { r.life -= dt; const k = 1 - r.life / .3; g.globalAlpha = Math.max(0, r.life / .3); g.strokeStyle = GOLD; g.lineWidth = 7 * (1 - k) + 1; rr(g, r.lane * LW + 4 - k * 12, LINE - TH / 2 - k * 12, w0 + k * 24, TH + k * 24, 16); g.stroke(); } rings = rings.filter(r => r.life > 0); g.globalAlpha = 1;
  g.drawImage(art.gum, 0, H - KEY, W, KEY); for (let l = 0; l < 4; l++) g.drawImage(s.down[l] ? art.press : art.tooth, l * LW, H - KEY + 8, LW, KEY + 20);
  for (const b of bits) { b.life -= dt; b.vy += 700 * dt * (b.life > .7 ? .3 : 1); b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; g.globalAlpha = Math.min(1, Math.max(0, b.life * 3)); g.fillStyle = b.c; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillRect(-b.r / 2, -b.r / 2, b.r, b.r * .8); g.restore(); } bits = bits.filter(b => b.life > 0 && b.y < H + 20); g.globalAlpha = 1;
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (const w of words) { w.life -= dt; const k = 1 - w.life / .55; g.globalAlpha = Math.min(1, w.life * 5); g.font = `${Math.round(Math.min(LW * .27, 34) * (w.big ? 1.12 : .9) * (1 + .25 * Math.max(0, 1 - k * 6)))}px Caprasimo, serif`; const m = g.measureText(w.t).width / 2 + 8, x = Math.max(m, Math.min(W - m, (w.lane + .5) * LW)), y = LINE - TH * .75 - k * 34; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(w.t, x, y); g.fillStyle = w.big ? GOLD : '#fffaf0'; g.fillText(w.t, x, y); } words = words.filter(w => w.life > 0); g.globalAlpha = 1;
}
