// Affichage : un fond fixe (mur de mortier) et un calque animé, redessiné seulement quand quelque chose bouge.
import { N, SHAPES } from './regles.js';
import { size as decorSize } from './decor.js';
import { bake, hole, mortar, wallColor } from './carreaux.js';
const $ = id => document.getElementById(id), back = $('fond'), front = $('jeu'), B = back.getContext('2d'), F = front.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const out = t => 1 - (1 - t) ** 3, pop = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const FONT = (px, w = 800) => `${w} ${px}px Bricolage, "Trebuchet MS", sans-serif`;
export const L = { W: 0, H: 0, x: 0, y: 0, cell: 40, small: 20, slots: [] };
let art, dpr = 1, running = false, board = [], tray = [], scene = 'title';
let beams = [], glow = 0, glowAt = 0;
export const setGlow = v => { if (v > glow) glowAt = performance.now(); glow = v; tick(); };
let drops = new Map(), dying = [], bits = [], dust = [], words = [], flying = [], greys = [], trayAt = [0, 0, 0], shake = 0, shakeAt = 0, wall = [], nextFall = 0;
export const drag = { on: false, i: -1, x: 0, y: 0, k: 0, ghost: null, lines: null, back: null };

/* ---------- mise en page ---------- */
export function layout() {
  const r = $('app').getBoundingClientRect(), hud = $('hud').getBoundingClientRect(), css = getComputedStyle($('app')), safe = parseFloat(css.paddingBottom) || 0; L.W = r.width; L.H = r.height;
  const wide = L.W > L.H * 1.15; let size;
  if (wide) {
    size = Math.min(L.H - 28, L.W - 380); L.x = Math.round((L.W - size) / 2); L.y = Math.round((L.H - size) / 2); const w = Math.min(190, (L.W - size) / 2 - 16), h = size / 3;
    decorSize({ w: L.x - 18, h: L.H, top: hud.bottom - 20, u: Math.min((L.H - hud.bottom) * .75, L.x * .62) });
    L.slots = [0, 1, 2].map(i => ({ x: L.x + size + 14, y: L.y + i * h, w, h }));
  } else {
    // le décor prend toute la hauteur libre au-dessus du mur
    const top = $('sub').getBoundingClientRect().bottom + 12, room = L.H - safe - top; size = Math.min(L.W - 20, 560, (room - 74) / 1.33); const h = size * .33, free = Math.max(0, room - size - h - 18), gap = Math.min(16, free * .1);
    L.x = Math.round((L.W - size) / 2); L.y = Math.round(L.H - safe - h - size - 18 - gap * 2); L.slots = [0, 1, 2].map(i => ({ x: L.x + i * size / 3, y: L.y + size + 14 + gap, w: size / 3, h }));
    const band = L.y - 8 - top; decorSize({ w: L.W, h: L.y - 7, top: top - 8, u: Math.min(band + 14, L.W * .42, 230) });
  }
  L.cell = Math.floor(size / N * 2) / 2; const s = L.slots[0]; L.small = Math.min(L.cell * .62, (s.w - 10) / 5, (s.h - 8) / 5);
  const d = Math.min(3, devicePixelRatio || 1); dpr = d; for (const c of [back, front]) { c.width = Math.round(L.W * d); c.height = Math.round(L.H * d); }
  art = bake((scene === 'title' ? wallCell() : L.cell) * d, scene !== 'title'); paintBack(); tick();
}
const wallCell = () => Math.max(L.W, 340) / (L.W > 700 ? 12 : 6);
function paintBack() {
  B.setTransform(dpr, 0, 0, dpr, 0, 0); B.clearRect(0, 0, L.W, L.H);
  if (scene === 'title') {
    const s = wallCell(), rows = Math.ceil(L.H * (L.W > L.H ? 1 : .6) / s), cols = Math.ceil(L.W / s); B.fillStyle = '#dccbad'; B.fillRect(0, 0, L.W, rows * s); wall = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { mortar(B, x * s, y * s, s); wall.push({ x, y, c: wallColor(x, y), off: 0 }); }
    return;
  }
  const s = L.cell * N, p = 8, r = 12; if (L.W <= L.H * 1.15) { B.fillStyle = '#0f514e'; B.fillRect(0, L.y - p, L.W, L.H); B.fillStyle = '#062d2b'; B.fillRect(0, L.y - p + 11, L.W, 5); B.fillStyle = '#e6d8bf'; B.fillRect(0, L.y - p, L.W, 11); }
  B.fillStyle = '#062d2b'; B.beginPath(); B.roundRect?.(L.x - p, L.y - p + 5, s + p * 2, s + p * 2, r); B.fill();
  B.fillStyle = '#e6d8bf'; B.beginPath(); if (B.roundRect) B.roundRect(L.x - p, L.y - p, s + p * 2, s + p * 2, r); else B.rect(L.x - p, L.y - p, s + p * 2, s + p * 2); B.fill();
  B.fillStyle = '#0a2c31'; B.fillRect(L.x - 2, L.y - 2, s + 4, s + 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) hole(B, L.x + x * L.cell, L.y + y * L.cell, L.cell);
}
export function setScene(s) { beams = []; glow = 0; scene = s; drops.clear(); dying = []; bits = []; dust = []; words = []; flying = []; greys = []; layout(); }

/* ---------- ce qui se passe ---------- */
const now = () => performance.now();
export function show(g, enter) { board = g.board.slice(); tray = g.tray.slice(); const t = now(); trayAt = [0, 1, 2].map(i => t + (enter ? 250 : 0) + i * 80); if (enter) { drops.clear(); board.forEach((v, i) => { if (v) drops.set(i, t + 40 + (i % N + Math.floor(i / N)) * 28); }); } tick(); }
export function shatter(i, c, at) { dying.push({ i, c, at, cut: Math.floor(Math.random() * 2) }); }
export function placed(g, res, from, golds) {
  const t = now(); for (const c of res.put) { drops.set(c, t); board[c] = res.hit.find(h => h[0] === c)?.[1] ?? g.board[c]; }
  const cx = res.put.reduce((a, c) => a + c % N, 0) / res.put.length, cy = res.put.reduce((a, c) => a + Math.floor(c / N), 0) / res.put.length;
  for (const c of res.put) puff(L.x + (c % N + .5) * L.cell, L.y + (Math.floor(c / N) + .9) * L.cell, 3);
  for (const [c, v] of res.hit) { const d = Math.hypot(c % N - cx, Math.floor(c / N) - cy), at = t + 70 + d * 24; board[c] = 0; drops.delete(c); shatter(c, v, at); if (v === 8) flying.push({ x: L.x + (c % N + .5) * L.cell, y: L.y + (Math.floor(c / N) + .5) * L.cell, at: at + 60, to: golds }); }
  if (res.dealt) { tray = g.tray.slice(); trayAt = [0, 1, 2].map(i => t + (res.lines ? 300 : 120) + i * 85); } else tray[from] = null;
  if (res.lines) for (const [list, v] of [[res.rows, 0], [res.cols, 1]]) for (const k of list) beams.push({ k, v, at: t + 30, c: art.colors[res.color] });
  if (res.lines) { shakeAt = t + 70; shake = calm.matches ? 0 : Math.min(9, 1.5 + res.lines * 1.8); }
  tick(); return { x: L.x + (cx + .5) * L.cell, y: L.y + (cy + .5) * L.cell };
}
export function word(text, x, y, size, color, after = 0, long = 900) { F.font = FONT(size); const w = F.measureText(text).width / 2 + 10; words.push({ text, x: clamp(x, w, L.W - w), y, size, color, at: now() + after, long }); tick(); }
function puff(x, y, n) { if (calm.matches) return; for (let k = 0; k < n; k++) dust.push({ x: x + (Math.random() - .5) * L.cell, y, vx: (Math.random() - .5) * 90, vy: -20 - Math.random() * 50, r: 2 + Math.random() * 4, at: now(), long: 350 + Math.random() * 250 }); }
// Partie perdue : le mur se bouche de bas en haut
export function fill() { const t = now(); greys = []; board.forEach((v, i) => { if (!v) greys.push({ i, c: 1 + Math.floor(Math.random() * 7), at: t + 350 + (N - 1 - Math.floor(i / N)) * 75 + i % N * 14 }); }); tick(); }
export function burstAll(after = 0) { const t = now(); board.forEach((v, i) => { if (v) { shatter(i, v, t + after + (i % N + Math.floor(i / N)) * 45); board[i] = 0; } }); drops.clear(); tick(); }
// Quelques éclats s'envolent vers la figurine qui va surgir
export function gather(hit, to, after, done) {
  if (calm.matches) return done(); const t = now(), n = Math.min(9, hit.length);
  for (let k = 0; k < n; k++) { const [c, v] = hit[Math.floor(k * hit.length / n)], cut = art.shards[v][k % 2]; flying.push({ x: L.x + (c % N + .5) * L.cell, y: L.y + (Math.floor(c / N) + .5) * L.cell, at: t + after + k * 28, p: cut[k % cut.length], to: { x: to.x, y: to.y, hit: k === n - 1 ? () => { puff(to.x, to.y, 7); done(); } : null } }); }
  tick();
}
export const busy = () => dying.length > 0;
export const moveTray = (i, g) => { tray[i] = g; tick(); };

/* ---------- dessin ---------- */
function breakUp(d, x, y, s, t) {
  const list = art.shards[d.c][d.cut]; if (calm.matches) return;
  for (const p of list) bits.push({ p, s, x: x + p.x * s, y: y + p.y * s, vx: (p.x - .5) * 330 + (Math.random() - .5) * 170, vy: -130 - Math.random() * 230 + (p.y - .5) * 120, r: 0, vr: (Math.random() - .5) * 13, at: t });
  puff(x + s / 2, y + s / 2, 2);
}
function piece(p, x, y, s, alpha = 1, ghost) {
  F.globalAlpha = alpha; SHAPES[p.s].cells.forEach(([a, b], k) => F.drawImage(art.tile[p.g === k ? 8 : p.c], x + a * s, y + b * s, s, s)); F.globalAlpha = 1;
}
export const home = i => { const s = L.slots[i], q = SHAPES[tray[i].s]; return { x: s.x + (s.w - q.w * L.small) / 2, y: s.y + (s.h - q.h * L.small) / 2 }; };
export let dim = [false, false, false]; export const setDim = d => { dim = d; tick(); };
let prev = 0;
function frame(t) {
  const dt = Math.min(.034, (t - prev) / 1000); prev = t; let live = false; F.setTransform(dpr, 0, 0, dpr, 0, 0); F.clearRect(0, 0, L.W, L.H);
  let ox = 0, oy = 0; if (shake && t > shakeAt) { const k = 1 - (t - shakeAt) / 380; if (k > 0) { ox = Math.sin(t / 17) * shake * k * k; oy = Math.cos(t / 13) * shake * k * k; live = true; } else shake = 0; } else if (shake) live = true;
  F.translate(ox, oy);
  if (scene === 'title') live = title(t) || live; else live = game(t) || live;
  // éclats, poussière, or, textes
  let n = 0; for (const b of bits) { b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; if (b.y > L.H + 60) continue; bits[n++] = b; const w = b.p.w * b.s, h = b.p.h * b.s; F.save(); F.translate(b.x, b.y); F.rotate(b.r); F.drawImage(b.p.img, -w / 2, -h / 2, w, h); F.restore(); } bits.length = n;
  F.fillStyle = '#f3e8d2'; n = 0; for (const d of dust) { const k = (t - d.at) / d.long; if (k >= 1) continue; dust[n++] = d; d.x += d.vx * dt; d.y += d.vy * dt; F.globalAlpha = .55 * (1 - k); F.beginPath(); F.arc(d.x, d.y, d.r * (1 + k * 2), 0, 7); F.fill(); } dust.length = n; F.globalAlpha = 1;
  n = 0; for (const f of flying) { const k = (t - f.at) / 620; if (k >= 1) { f.to?.hit?.(); continue; } flying[n++] = f; if (k < 0) continue; const e = k * k * (3 - 2 * k), x = f.x + (f.to.x - f.x) * e, y = f.y + (f.to.y - f.y) * e - Math.sin(k * Math.PI) * 60, s = L.cell * (1.15 - .55 * e); F.save(); F.translate(x, y); F.rotate(k * (f.p ? 11 : 6.28)); if (f.p) F.drawImage(f.p.img, -f.p.w * s / 2, -f.p.h * s / 2, f.p.w * s, f.p.h * s); else F.drawImage(art.tile[8], -s / 2, -s / 2, s, s); F.restore(); } flying.length = n;
  F.textAlign = 'center'; F.textBaseline = 'middle'; F.lineJoin = 'round'; n = 0;
  for (const w of words) { const k = (t - w.at) / w.long; if (k >= 1) continue; words[n++] = w; if (k < 0) continue; const s = calm.matches ? 1 : pop(clamp(k * 5, 0, 1)); F.save(); F.globalAlpha = k > .7 ? (1 - k) / .3 : 1; F.translate(w.x, w.y - k * 26); F.scale(s, s); F.font = FONT(w.size); F.lineWidth = w.size * .22; F.strokeStyle = '#0b3b39'; F.strokeText(w.text, 0, 0); F.fillStyle = w.color; F.fillText(w.text, 0, 0); F.restore(); } words.length = n;
  if (scene === 'game' && drag.on) { const p = tray[drag.i], s = L.small + (L.cell - L.small) * drag.k; if (drag.k < 1) { drag.k = Math.min(1, drag.k + dt * 9); live = true; } if (p) { F.fillStyle = '#04201f4d'; F.beginPath(); for (const [a, b] of SHAPES[p.s].cells) F.rect(drag.x + a * s + 3, drag.y + b * s + s * .22, s, s); F.fill(); piece(p, drag.x, drag.y, s); } }
  live ||= bits.length || dust.length || words.length || flying.length || dying.length;
  if (live) requestAnimationFrame(frame); else running = false;
}
function game(t) {
  let live = false; const s = L.cell, at = i => [L.x + i % N * s, L.y + Math.floor(i / N) * s], hot = new Set();
  if (drag.on && drag.lines) { for (const r of drag.lines.rows) for (let k = 0; k < N; k++) hot.add(r * N + k); for (const c of drag.lines.cols) for (let k = 0; k < N; k++) hot.add(k * N + c); if (hot.size) live = true; }
  for (let i = 0; i < board.length; i++) {
    const v = board[i]; if (!v) continue; const [x, y] = at(i), t0 = drops.get(i); let z = 1;
    if (t0 != null) { const k = (t - t0) / 230; if (k >= 1) drops.delete(i); else { live = true; if (k < 0) continue; z = calm.matches ? 1 : 1 + .2 * (1 - pop(k)); } }
    if (hot.has(i)) { F.drawImage(art.tile[v === 8 ? 8 : tray[drag.i].c], x, y, s, s); F.globalAlpha = .16 + .14 * Math.sin(t / 110); F.fillStyle = '#fff'; F.fillRect(x + 2, y + 2, s - 4, s - 5); F.globalAlpha = 1; }
    else F.drawImage(art.tile[v], x - s * (z - 1) / 2, y - s * (z - 1) / 2, s * z, s * z);
  }
  if (glow) { const k = clamp((t - glowAt) / 500, 0, 1); if (k < 1) live = true; F.globalAlpha = .55 + .45 * (1 - k); F.strokeStyle = '#ffc92e'; F.lineWidth = 3 + 6 * (1 - k); F.strokeRect(L.x - 2, L.y - 2, s * N + 4, s * N + 4); F.globalAlpha = 1; }
  let n = 0; for (const d of dying) { const [x, y] = at(d.i); if (t >= d.at) { breakUp(d, x, y, s, t); continue; } dying[n++] = d; const k = clamp(1 - (d.at - t) / 110, 0, 1); F.drawImage(art.tile[d.c], x, y, s, s); if (k > 0) { F.drawImage(art.cracks[d.cut], x, y, s, s); F.globalAlpha = k * .6; F.fillStyle = '#fff'; F.fillRect(x + 2, y + 2, s - 4, s - 5); F.globalAlpha = 1; } } dying.length = n;
  n = 0; for (const b of beams) {                       // l'éclair qui balaie chaque ligne cassée
    const k = (t - b.at) / 340; if (k >= 1) continue; beams[n++] = b; live = true; if (k < 0) continue; const w = s * N, open = out(Math.min(1, k * 2.2)), th = s * (1.05 - .95 * k), mid = (b.k + .5) * s;
    for (const [c, f, a] of [[b.c, 1, .75], ['#ffffff', .5, .95]]) { F.globalAlpha = a * (1 - k * k); F.fillStyle = c; if (b.v) F.fillRect(L.x + mid - th * f / 2, L.y + w * (1 - open) / 2, th * f, w * open); else F.fillRect(L.x + w * (1 - open) / 2, L.y + mid - th * f / 2, w * open, th * f); } F.globalAlpha = 1;
  } beams.length = n;
  for (const q of greys) { const k = (t - q.at) / 260; if (k < 1) live = true; if (k <= 0) continue; const [x, y] = at(q.i), z = pop(Math.min(1, k)); F.drawImage(art.tile[q.c], x + s * (1 - z) / 2, y + s * (1 - z) / 2, s * z, s * z); }
  if (drag.on && drag.ghost) { const p = tray[drag.i]; if (p) piece(p, L.x + drag.ghost.x * s, L.y + drag.ghost.y * s, s, .5); }
  tray.forEach((p, i) => {
    if (!p || (drag.on && drag.i === i)) return; const h = home(i), k = clamp((t - trayAt[i]) / 380, 0, 1); if (k < 1) live = true;
    if (drag.back?.i === i) { const b = drag.back, e = clamp((t - b.t) / 200, 0, 1), z = out(e); if (e < 1) { live = true; return piece(p, b.x + (h.x - b.x) * z, b.y + (h.y - b.y) * z, s + (L.small - s) * z); } drag.back = null; }
    if (k <= 0) return; piece(p, h.x, h.y + (calm.matches ? 0 : (1 - pop(k)) * 90), L.small, dim[i] ? .35 : Math.min(1, k * 2));
  });
  return live;
}
// Écran titre : de temps en temps un carreau se décroche, puis revient
function title(t) {
  const s = wallCell(); if (!nextFall) nextFall = t + 900;
  if (t > nextFall && !calm.matches) { const free = wall.filter(w => !w.off); const w = free[Math.floor(Math.random() * free.length)]; if (w) { w.off = t; breakUp({ c: w.c, cut: w.x & 1 }, w.x * s, w.y * s, s, t); } nextFall = t + 500 + Math.random() * 900; }
  for (const w of wall) { if (w.off) { const k = (t - w.off - 2600) / 260; if (k < 0) continue; if (k >= 1) w.off = 0; else { const z = 1 + .25 * (1 - pop(k)); F.drawImage(art.tile[w.c], w.x * s - s * (z - 1) / 2, w.y * s - s * (z - 1) / 2, s * z, s * z); continue; } } F.drawImage(art.tile[w.c], w.x * s, w.y * s, s, s); }
  return !calm.matches && !document.hidden;
}
export function tick() { if (!running) { running = true; prev = performance.now(); requestAnimationFrame(frame); } }
