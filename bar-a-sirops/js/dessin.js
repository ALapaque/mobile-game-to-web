// Dessin d'un verre et de son sirop. Unité : la largeur du verre. Origine : milieu du fond, y vers le bas.
export const H = 2.5, FILL = .86;
// [nom, sirop, clair, foncé, garniture, symbole]
export const SYRUPS = {
  grenadine: ['#e4173a', '#ff6b7d', '#9c0a2b', 'cerise', 0], citron: ['#ffdc1f', '#fff49a', '#dd9f00', 'rond', 1], menthe: ['#12ad5b', '#62e39a', '#067041', 'feuille', 2], curacao: ['#1b72ea', '#74b4ff', '#0d42a6', 'ombrelle', 3],
  orange: ['#ff8412', '#ffbd62', '#c94f00', 'rond', 4], rose: ['#ff8dc2', '#ffc9e4', '#d95393', 'cerise', 5], violette: ['#8a3ad6', '#c08aff', '#561a98', 'ombrelle', 6], lagon: ['#2fcfe0', '#a2f5f7', '#0f8fae', 'ombrelle', 7],
  caramel: ['#8a4a1e', '#c98748', '#54260b', 'feuille', 8], kiwi: ['#a5d91e', '#dff786', '#669a07', 'rond', 9], orgeat: ['#fdf3df', '#ffffff', '#d2bb92', 'feuille', 10], cassis: ['#43154f', '#8d4a9c', '#240530', 'cerise', 11],
};
const lerp = (a, b, k) => a + (b - a) * k, wall = (y, a, b) => lerp(a, b, y / H);
const BOT = .13, IN0 = .35, IN1 = .445, OUT0 = .41, OUT1 = .5;
// Intérieur du verre, fond arrondi
const POLY = [[-IN1, -H], [-IN0 - .006, -BOT - .13], [-IN0 + .035, -BOT - .04], [-IN0 + .13, -BOT], [IN0 - .13, -BOT], [IN0 - .035, -BOT - .04], [IN0 + .006, -BOT - .13], [IN1, -H]];
export const LIP = [OUT1 - .03, -H];
const turn = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return p.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
/** Aire du polygone sous l'horizontale y. */
function below(p, y) {
  let s = 0, fx, fy, lx, ly, n = 0; const add = (x, yy) => { if (n++) s += lx * yy - x * ly; else { fx = x; fy = yy; } lx = x; ly = yy; };
  for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length]; if (ay >= y) add(ax, ay); if ((ay >= y) !== (by >= y)) add(ax + (bx - ax) * (y - ay) / (by - ay), y); }
  return n ? Math.abs(s + lx * fy - fx * ly) / 2 : 0;
}
const AREA = below(POLY, -99);
function surface(p, vol) { let a = Math.min(...p.map(q => q[1])), b = Math.max(...p.map(q => q[1])); for (let i = 0; i < 15; i++) { const m = (a + b) / 2; if (below(p, m) > vol * AREA) a = m; else b = m; } return (a + b) / 2; }
function chord(p, y) { let a = 9, b = -9; for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length]; if ((ay >= y) !== (by >= y)) { const x = ax + (bx - ax) * (y - ay) / (by - ay); a = Math.min(a, x); b = Math.max(b, x); } } return a > b ? [0, 0] : [a, b]; }
/** Inclinaison à laquelle un verre qui contient `vol` (0 à 1) commence à couler. */
const TILT = Array.from({ length: 65 }, (_, i) => { let a = 0, b = 1.72; for (let k = 0; k < 16; k++) { const m = (a + b) / 2, p = turn(POLY, m); if (below(p, p[7][1]) > i / 64 * AREA) a = m; else b = m; } return (a + b) / 2; });
export const tilt = vol => { const x = Math.min(1, Math.max(0, vol)) * 64, i = Math.min(63, Math.floor(x)); return lerp(TILT[i], TILT[i + 1], x - i); };
/** Hauteur du sirop dans un verre droit. */
export const height = layers => -surface(POLY, layers.reduce((s, l) => s + l.h, 0) / 4 * FILL);

function path(c, w0, w1, y0, r) { c.beginPath(); c.moveTo(-w1, -H); c.lineTo(-w0 - .01, -y0 - r); c.quadraticCurveTo(-w0, -y0, -w0 + r, -y0 + .015); c.quadraticCurveTo(0, -y0 + .05, w0 - r, -y0 + .015); c.quadraticCurveTo(w0, -y0, w0 + .01, -y0 - r); c.lineTo(w1, -H); }
const FOG = ['#77706c', '#99918b', '#4d4745'], mixes = new Map();
function blend(a, b, k) { if (k <= 0) return a; if (k >= 1) return b; k = Math.round(k * 16) / 16; const id = a + b + k; let v = mixes.get(id); if (!v) { v = '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join(''); mixes.set(id, v); } return v; }
const tint = (l, i) => blend(SYRUPS[l.c][i], FOG[i], l.fog || 0);

// Un symbole par sirop, pour qui distingue mal les couleurs
const SIGNS = ['M0-9L9 7H-9Z', 'M0-9A9 9 0 1 0 0 9A9 9 0 1 0 0-9Z', 'M-8-8H8V8H-8Z', 'M0-10L9 0L0 10L-9 0Z', 'M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z', 'M0 9C-14-1-7-12 0-5C7-12 14-1 0 9Z', 'M0-10L3-3L10-3L4 2L6 9L0 5L-6 9L-4 2L-10-3L-3-3Z', 'M-10-5Q-5-11 0-5T10-5V2Q5-4 0 2T-10 2Z', 'M-9-3H9V3H-9Z', 'M-9 7L0-9L9 7L0 2Z', 'M-5-9H5L10 0L5 9H-5L-10 0Z', 'M4-9A9 9 0 1 0 4 9A7 9 0 0 1 4-9Z'].map(d => typeof Path2D === 'undefined' ? null : new Path2D(d));

/** Ombre colorée que le soleil projette sur le mur à travers le verre. */
export function glow(c, layers, up = 0) {
  c.save(); c.translate(.2 + up * .35, up * .1); c.transform(1, 0, -.3, .94, 0, 0); c.globalAlpha = .1; c.fillStyle = '#3a2140'; path(c, OUT0, OUT1, 0, .1); c.fill();
  let v = 0; c.globalAlpha = .27; for (const l of layers) { const a = BOT + v * .49, b = BOT + (v + l.h) * .49; v += l.h; c.fillStyle = tint(l, 0); c.beginPath(); c.moveTo(-wall(a, IN0, IN1), -a); c.lineTo(wall(a, IN0, IN1), -a); c.lineTo(wall(b, IN0, IN1), -b); c.lineTo(-wall(b, IN0, IN1), -b); c.fill(); }
  c.restore();
}

/** Le verre, à l'origine. g : { layers, angle, slosh, wave, bubbles, straw (0 à 1), lid, need } */
export function glass(c, g, signs, night) {
  const phi = (g.angle || 0) - (g.slosh || 0), p = turn(POLY, phi), L = g.layers;
  c.lineJoin = c.lineCap = 'round';
  // dos du verre
  path(c, OUT0, OUT1, 0, .1); c.fillStyle = night ? 'rgba(226,240,255,.26)' : 'rgba(255,255,255,.42)'; c.fill();
  c.beginPath(); c.ellipse(0, -H, OUT1, .075, 0, 0, 7); c.fillStyle = night ? 'rgba(220,235,255,.25)' : 'rgba(120,150,165,.2)'; c.fill();
  if (g.straw > 0 && L.length) straw(c, L[0].c, g.straw);
  // sirop
  c.save(); path(c, IN0, IN1, BOT, .12); c.clip(); c.rotate(-phi);
  let v = 0, y = 4, s = [0, 0]; const flat = Math.max(.12, Math.cos(phi)) * .15;
  const tops = L.map(l => surface(p, Math.min(1, (v += l.h) / 4 * FILL)));
  L.forEach((l, i) => {
    const t = tops[i]; if (l.h < .004) return; s = chord(p, t); const base = i ? chord(p, y) : [0, 0], same = i && L[i - 1].c === l.c && (L[i - 1].fog || 0) === (l.fog || 0);
    c.fillStyle = tint(l, 0); c.beginPath(); c.rect(-3, t, 6, (i ? y : 4) - t + .004); if (i) c.ellipse((base[0] + base[1]) / 2, y, (base[1] - base[0]) / 2 + .02, flat * .5, 0, 0, Math.PI); c.fill();
    if (i && !same) { c.strokeStyle = tint(l, 1); c.globalAlpha = .55; c.lineWidth = .022; c.beginPath(); c.ellipse((base[0] + base[1]) / 2, y, (base[1] - base[0]) / 2 + .02, flat * .5, 0, .1, Math.PI - .1); c.stroke(); c.globalAlpha = 1; }
    y = t;
  });
  if (L.length && v > .01) {   // surface
    const l = L.at(-1), m = (s[0] + s[1]) / 2, w = (s[1] - s[0]) / 2, k = (g.wave || 0) * .05;
    c.fillStyle = tint(l, 1); c.beginPath(); c.ellipse(m, y, w, flat * .5 + Math.abs(k), k * 1.5, 0, 7); c.fill();
    c.fillStyle = tint(l, 0); c.globalAlpha = .45; c.beginPath(); c.ellipse(m + w * .08, y + flat * .1, w * .74, flat * .3, k * 2, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  c.rotate(phi);
  for (const b of g.bubbles || []) { c.fillStyle = `rgba(255,255,255,${.6 * Math.min(1, b.life * 3)})`; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }
  // volume : bords foncés, éclat à gauche
  const e = c.createLinearGradient(-.46, 0, .46, 0); e.addColorStop(0, 'rgba(40,8,40,.3)'); e.addColorStop(.16, 'rgba(40,8,40,0)'); e.addColorStop(.7, 'rgba(40,8,40,0)'); e.addColorStop(1, 'rgba(40,8,40,.32)'); if (L.length) { c.save(); c.rotate(-phi); c.beginPath(); c.rect(-3, y, 6, 6); c.rotate(phi); c.clip(); c.fillStyle = e; c.fillRect(-1, -3, 2, 3.2); c.restore(); }
  c.restore();
  if (!g.angle) {   // symboles et points d'interrogation
    let b = 0; for (let i = 0; i < L.length; i++) {
      const l = L[i], from = b; b += l.h; if (l.h < .5) continue; const fog = l.fog || 0;
      for (let u = 0; u + .5 < l.h; u++) {
        const Y = -(BOT + (from + u + .5) * .5 + .01);
        if (fog > .05) { c.save(); c.globalAlpha = fog; c.translate(0, Y); c.scale(.01, .01); c.font = '34px Shrikhand, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff3dc'; c.fillText('?', 0, 3); c.restore(); }
        if (signs && fog < .95) { const k = SYRUPS[l.c]; c.save(); c.globalAlpha = 1 - fog; c.translate(0, Y); c.scale(.0145, .0145); c.fillStyle = ['orgeat', 'citron', 'kiwi', 'lagon', 'rose'].includes(l.c) ? 'rgba(50,16,40,.72)' : 'rgba(255,255,255,.92)'; c.fill(SIGNS[k[4]]); c.restore(); }
      }
    }
  }
  // devant du verre : fond épais, parois, reflets, bord
  c.fillStyle = night ? 'rgba(235,245,255,.42)' : 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(-OUT0 + .02, -.1); c.quadraticCurveTo(0, -.03, OUT0 - .02, -.1); c.lineTo(OUT0 - .07, -.005); c.quadraticCurveTo(0, .045, -OUT0 + .07, -.005); c.fill();
  c.lineWidth = .035; c.strokeStyle = night ? 'rgba(236,246,255,.78)' : 'rgba(74,92,112,.5)'; path(c, OUT0, OUT1, 0, .1); c.stroke();
  c.lineWidth = .075; c.strokeStyle = 'rgba(255,255,255,.72)'; c.beginPath(); c.moveTo(-.345, -H + .22); c.lineTo(-.29, -.78); c.stroke(); c.beginPath(); c.moveTo(-.281, -.6); c.lineTo(-.275, -.47); c.stroke();
  c.lineWidth = .03; c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(.385, -H + .3); c.lineTo(.325, -.4); c.stroke();
  c.lineWidth = .04; c.strokeStyle = night ? 'rgba(240,248,255,.9)' : 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(0, -H, OUT1, .075, 0, 0, 7); c.stroke(); if (!night) { c.lineWidth = .014; c.strokeStyle = 'rgba(74,92,112,.55)'; c.beginPath(); c.ellipse(0, -H - .012, OUT1 + .012, .082, 0, 0, 7); c.stroke(); }
  if (g.straw > 0 && L.length) garnish(c, L[0].c, g.straw);
  if (g.lid > 0) lid(c, g.lid, g.need);
}

function straw(c, name, k) {
  c.save(); c.translate(-.1, -.3); c.rotate(.2); c.beginPath(); c.rect(-.065, -H - .55 * k + (1 - k) * .4, .13, H + .5); c.clip(); c.fillStyle = '#fffaf0'; c.fillRect(-.07, -4, .14, 4.2);
  c.strokeStyle = SYRUPS[name][name === 'orgeat' ? 2 : 0]; c.lineWidth = .09; for (let y = -3.4; y < 0; y += .24) { c.beginPath(); c.moveTo(-.12, y + .09); c.lineTo(.12, y - .09); c.stroke(); } c.restore();
}
function garnish(c, name, k) {
  const [m, li, d, kind] = SYRUPS[name]; c.save(); c.translate(-.34, -H - .02); c.scale(k, k); c.rotate((1 - k) * 2 - .12);
  if (kind === 'rond') {
    c.fillStyle = m; c.beginPath(); c.arc(0, 0, .3, 0, 7); c.fill(); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(0, 0, .25, 0, 7); c.fill(); c.fillStyle = li; for (let i = 0; i < 8; i++) { c.beginPath(); const a = i * Math.PI / 4; c.moveTo(Math.cos(a + .39) * .035, Math.sin(a + .39) * .035); c.arc(0, 0, .22, a + .07, a + .71); c.fill(); }
  } else if (kind === 'cerise') {
    c.strokeStyle = '#4c7a22'; c.lineWidth = .035; c.beginPath(); c.moveTo(.02, -.1); c.quadraticCurveTo(.02, -.4, .22, -.5); c.stroke(); c.fillStyle = '#d3112f'; c.beginPath(); c.arc(0, .02, .19, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-.07, -.05, .05, .03, -.7, 0, 7); c.fill();
  } else if (kind === 'feuille') {
    for (const [a, s, f] of [[-.9, 1, '#1d8a47'], [.5, .9, '#2aa85a'], [-.2, 1.15, '#38c06c']]) { c.save(); c.rotate(a); c.scale(s, s); c.fillStyle = f; c.beginPath(); c.moveTo(0, .06); c.quadraticCurveTo(-.24, -.16, 0, -.46); c.quadraticCurveTo(.24, -.16, 0, .06); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = .018; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -.36); c.stroke(); c.restore(); }
  } else {
    c.rotate(-.35); c.strokeStyle = '#b98146'; c.lineWidth = .035; c.beginPath(); c.moveTo(0, .4); c.lineTo(0, -.36); c.stroke();
    for (let i = 0; i < 6; i++) { const a = -.46 + i * .92 / 6, b = a + .92 / 6; c.fillStyle = i % 2 ? '#fff6e2' : name === 'curacao' ? '#ff7a4d' : '#ff5c8d'; c.beginPath(); c.moveTo(0, -.36); c.lineTo(a, .02); c.quadraticCurveTo((a + b) / 2, -.05, b, .02); c.fill(); }
  }
  c.restore();
}
/** Coiffe en tissu, comme sur un pot de confiture ; need : verres encore à servir. */
function lid(c, k, need) {
  c.save(); if (k < 1) { const f = 1 - k; c.globalAlpha = k; c.translate(f * .9, -f * 1.4); c.rotate(f * 1.2); }
  c.beginPath(); c.moveTo(-.53, -H + .08); c.quadraticCurveTo(-.55, -H - .2, 0, -H - .22); c.quadraticCurveTo(.55, -H - .2, .53, -H + .08); c.lineTo(.62, -H + .46); for (let i = 0; i < 5; i++) c.quadraticCurveTo(.62 - (i + .5) * .248, -H + .6, .62 - (i + 1) * .248, -H + .46); c.closePath(); c.fillStyle = '#fff6e6'; c.fill();
  c.save(); c.clip(); c.fillStyle = 'rgba(214,38,60,.55)'; for (let x = -.66; x < .7; x += .22) c.fillRect(x, -H - .3, .11, 1); for (let y = -.3; y < .7; y += .22) c.fillRect(-.7, -H + y, 1.4, .11); c.restore();
  c.strokeStyle = '#b07a35'; c.lineWidth = .06; c.beginPath(); c.moveTo(-.54, -H + .1); c.quadraticCurveTo(0, -H + .19, .54, -H + .1); c.stroke();
  c.fillStyle = '#3b1230'; c.beginPath(); c.arc(0, -1.55, .33, 0, 7); c.fill(); c.strokeStyle = '#fff6e6'; c.lineWidth = .05; c.stroke(); c.save(); c.translate(0, -1.55); c.scale(.01, .01); c.font = '40px Shrikhand, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff6e6'; c.fillText(need, -1, 4); c.restore();
  c.restore();
}
