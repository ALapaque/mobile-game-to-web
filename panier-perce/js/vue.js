// Tout ce qui se voit sur le terrain. Rien ici ne décide de la partie.
import { W, R, RIM, LEAK, place, spin } from './regles.js';
import { FLOORS, picture, bird, setScale } from './decor.js';
import { drawBall } from './ballons.js';
const TAU = Math.PI * 2, INK = '#2a1430', CREAM = '#fff7e6', RED = '#ff4a26', GOLD = '#ffc928', FONT = 'Anybody,"Arial Black",sans-serif';
const cv = document.getElementById('jeu'), g = cv.getContext('2d'); const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const view = { k: 1, w: 0, h: 0, ox: 0, d: 1, cam: 0, top: 0 };
export function resize() {
  const w = innerWidth, h = innerHeight; view.d = Math.min(2, devicePixelRatio || 1); view.k = Math.min(w / W, h / 610); view.w = w; view.h = h / view.k; view.ox = (w - W * view.k) / 2;
  cv.width = Math.round(w * view.d); cv.height = Math.round(h * view.d); setScale(view.k * view.d);
}
// Grain de l'asphalte peint, en une tuile
const grain = document.createElement('canvas'); { grain.width = grain.height = 220; const q = grain.getContext('2d'); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 1500; i++) { q.fillStyle = r() < .5 ? '#ffffff16' : '#1a0a3016'; q.fillRect(r() * 220, r() * 220, 1 + r() * 1.8, 1 + r() * 1.8); } }
let pat, slow = 0;
const font = (size, wd = 125, wt = 900) => { g.font = `${wt} ${size}px ${FONT}`; if ('fontStretch' in g) g.fontStretch = wd > 112 ? 'ultra-expanded' : wd < 90 ? 'condensed' : 'normal'; };

/* ---------- particules ---------- */
const bits = [];
export function burst(x, y, n, colors, { v = 300, up = 160, kind = 'conf', life = 1.1 } = {}) { if (calm.matches) return; for (let i = 0; i < n && bits.length < 200; i++) { const a = Math.random() * TAU, s = v * (.3 + Math.random() * .7); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, a: a, w: (Math.random() - .5) * 14, c: colors[i % colors.length], kind, t: 0, life: life * (.7 + Math.random() * .6), s: 4 + Math.random() * 4 }); } }
export const clearBits = () => { bits.length = 0; };
function particles(dt) {
  for (let i = bits.length; i--;) {
    const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; }
    const feu = b.kind === 'feu', pl = b.kind === 'plume'; b.vy += (feu ? -200 : pl ? 170 : 620) * dt; const f = Math.exp(-(pl ? 3.2 : 1.4) * dt); b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
    const u = b.t / b.life; g.save(); g.translate(b.x, b.y); g.fillStyle = b.c; g.globalAlpha = u > .7 ? (1 - u) / .3 : 1;
    if (feu) { g.beginPath(); g.arc(0, 0, b.s * 1.7 * (1 - u), 0, TAU); g.fill(); } else if (pl) { g.rotate(b.a * .3); plumeShape(b.s * .1); } else { g.rotate(b.a); g.scale(1, Math.cos(b.t * 11 + b.a)); g.fillRect(-b.s * .7, -b.s * .4, b.s * 1.4, b.s * .8); }
    g.restore();
  }
}
const PLUME = new Path2D('M-9 12C-8 2-4-10 9-14C12-2 6 8-5 9ZM-9 12L-12 17');
function plumeShape(k) { g.save(); g.scale(k, k); g.fill(PLUME); g.restore(); }

/* ---------- mots qui montent ---------- */
const words = []; export const word = (x, y, s, big) => { words.push({ x: Math.min(W - 95, Math.max(95, x)), y, s, big, t: 0 }); };
function say(dt) { for (let i = words.length; i--;) { const w = words[i]; w.t += dt; if (w.t > 1.15) { words.splice(i, 1); continue; } const u = w.t, k = u < .12 ? u / .12 * 1.15 : 1; g.save(); g.translate(w.x, w.y - 40 * (1 - Math.exp(-u * 4))); g.scale(k, k); g.rotate(-.06); g.globalAlpha = u > .85 ? (1.15 - u) / .3 : 1; font(w.big ? 30 : 23); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = INK; g.strokeText(w.s, 0, 0); g.fillStyle = w.big ? GOLD : CREAM; g.fillText(w.s, 0, 0); g.restore(); } }

/* ---------- le mur peint ---------- */
function wall(f, cam) {
  const c = FLOORS[f], H = view.h, y0 = -cam * .55, P = 1150, n = Math.floor(-y0 / P);
  g.fillStyle = c.w; g.fillRect(-view.ox / view.k - 2, 0, view.w / view.k + 4, H);
  for (let i = n - 1; i <= n + Math.ceil(H / P) + 1; i++) {
    const y = y0 + i * P; if (y > H + 200 || y < -P - 300) continue; g.save(); g.translate(0, y);
    g.fillStyle = c.p; g.beginPath(); g.arc(330, 250, 190, 0, TAU); g.fill(); g.fillStyle = c.q; g.beginPath(); g.moveTo(-600, 470); g.lineTo(1000, 330); g.lineTo(1000, 560); g.lineTo(-600, 700); g.fill();
    g.fillStyle = c.p; g.beginPath(); g.arc(0, 860, 230, -Math.PI / 2, Math.PI / 2); g.fill(); g.fillStyle = c.q; g.beginPath(); g.arc(330, 250, 92, 0, TAU); g.fill();
    g.fillStyle = c.k; g.beginPath(); g.arc(410, 905, 74, 0, TAU); g.fill();
    g.strokeStyle = '#ffffff5c'; g.lineWidth = 5; g.beginPath(); g.arc(330, 250, 142, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 860, 178, -Math.PI / 2, Math.PI / 2); g.stroke(); g.beginPath(); g.moveTo(-600, 640); g.lineTo(1000, 500); g.stroke();
    g.restore();
  }
  if (slow > 40) return; pat ||= g.createPattern(grain, 'repeat'); g.save(); g.translate(0, y0 % 220); g.fillStyle = pat; g.fillRect(-view.ox / view.k - 2, -220, view.w / view.k + 4, H + 440); g.restore();
}
const back = u => { if (u >= 1) return 1; const c = 2.4; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
function decor(list, now) {
  for (const p of list) {
    if (p.t == null || p.y + 260 < view.cam || p.y - 180 > view.cam + view.h) continue; const e = picture(p.k, p.f); if (!e.img) continue;
    const u = calm.matches ? 1 : (now - p.t - p.d) / .62; if (u <= 0) continue; const s = back(u), sway = calm.matches ? 0 : Math.sin(now * 1.3 + p.x + p.y) * (p.air ? .05 : .012);
    g.save(); g.translate(p.x, p.y);
    if (p.span) { g.scale(1, s); g.rotate(sway * .4); g.drawImage(e.img, -200, 0, e.w, e.h); } else if (p.air) { g.translate(0, calm.matches ? 0 : Math.sin(now * .9 + p.y) * 5); g.rotate(sway); g.scale(s, s); g.drawImage(e.img, -e.w / 2, -e.h / 2, e.w, e.h); } else { if (p.side > 0) g.scale(-1, 1); g.scale(s, 1); g.rotate((1 - Math.min(1, u)) * .5 + sway); g.drawImage(e.img, 0, -e.h / 2, e.w, e.h); }
    g.restore();
  }
}

/* ---------- les paniers ---------- */
function board(h, p, s, on) {
  const w = 94, y = p.y - 70; g.save(); g.translate(p.x, y + 35); if (s !== 1) g.scale(s, s);
  g.fillStyle = INK; rr(-w / 2 - 3, -38, w + 6, 74, 11); g.fill(); g.fillStyle = h.gold ? GOLD : CREAM; rr(-w / 2, -35, w, 68, 8); g.fill();
  g.strokeStyle = on ? RED : h.gold ? INK : '#d9c7a6'; g.lineWidth = 4; if (h.i) { const q = h.label.length > 1 ? 30 : 21; rr(-q, -14, 2 * q, 36, 3); g.stroke(); }
  g.fillStyle = on ? RED : INK; g.textAlign = 'center'; const t = h.gold ? '★' : h.label; font(t.length > 2 ? 20 : h.i ? 25 : 30); g.fillText(t, 0, 14); g.restore();
}
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
// Le filet suit le ballon : bx, by est la place du ballon par rapport à l'arceau quand il y est posé
function net(h, part, bx, by, open) {
  const deep = 46 + Math.max(0, by - 20) * 1.15, mx = bx, wide = 15; g.lineWidth = 2.6; g.strokeStyle = part ? '#fff' : '#ffffffb0'; g.lineCap = 'round'; g.beginPath();
  const n = 6, dir = part ? 1 : -1, at = (i, v) => { const a = i / n * Math.PI, rx = RIM - 2, ex = -Math.cos(a) * (rx * (1 - v) ** 1.25 + (1 - (1 - v) ** 1.25) * wide), ey = Math.sin(a) * 8 * dir * (1 - v * .6); return [ex + mx * v * 1.1, ey + v * deep]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { if (h.leak && (open || part) && (i * 3 + j * 5 + (part ? 1 : 0)) % 4 === 0 && j > 0) continue; const q = i + (j % 2), a = at(q, j / 4), b = at(Math.min(n, Math.max(0, q + (j % 2 ? -1 : 1))), (j + 1) / 4), c = at(i + (j % 2 ? 0 : 1), j / 4), e = at(i + (j % 2 ? 1 : 0), (j + 1) / 4); g.moveTo(...a); g.lineTo(...b); g.moveTo(...c); g.lineTo(...e); }
  g.stroke();
}
const arc = (from, to, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, RIM, 9, 0, from, to); g.stroke(); };
function rim(h, front, hot) { const c = h.gold ? GOLD : hot ? '#ff9a3c' : RED, [a, b] = front ? [0, Math.PI] : [Math.PI, TAU]; arc(a, b, 10, INK); arc(a, b, 5.5, c); if (front) { g.fillStyle = INK; for (const x of [-RIM, RIM]) { g.beginPath(); g.arc(x, 0, 6, 0, TAU); g.fill(); } g.fillStyle = c; for (const x of [-RIM, RIM]) { g.beginPath(); g.arc(x, 0, 3.2, 0, TAU); g.fill(); } } }
function plank(h, p) { const x = p.x + h.board * (RIM + 13); g.fillStyle = INK; rr(x - 7, p.y - 80, 14, 92, 6); g.fill(); g.fillStyle = CREAM; rr(x - 4, p.y - 77, 8, 86, 4); g.fill(); g.fillStyle = RED; g.fillRect(x - 4, p.y - 46, 8, 24); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(p.x + h.board * RIM, p.y); g.lineTo(x, p.y); g.stroke(); }
function rail(h) { g.strokeStyle = '#ffffff70'; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([1, 12]); g.beginPath(); if (h.move === 'x') { g.moveTo(h.x - h.amp - 40, h.y - 35); g.lineTo(h.x + h.amp + 40, h.y - 35); } else { g.moveTo(h.x, h.y - h.amp - 70); g.lineTo(h.x, h.y + h.amp + 58); } g.stroke(); g.setLineDash([]); }
function bar(o, t) { const a = spin(o, t); g.save(); g.translate(o.x, o.y); g.rotate(a); g.fillStyle = INK; rr(-o.half - 8, -8.5, o.half * 2 + 16, 17, 8.5); g.fill(); rr(-o.half - 5, -5.5, o.half * 2 + 10, 11, 5.5); g.fillStyle = '#ffd42e'; g.fill(); g.save(); g.clip(); g.fillStyle = INK; for (let x = -o.half - 10; x < o.half + 10; x += 18) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 7, 8); g.lineTo(x + 15, -8); g.lineTo(x + 8, -8); g.fill(); } g.restore(); if (o.turn) { g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); } g.restore(); }
function bird2(k, x, y, left, s = 1, sq = 1) { const e = bird(k); if (!e.img) return; g.save(); g.translate(x, y); g.scale(left ? -s : s, s * sq); g.drawImage(e.img, -e.w / 2, -e.h, e.w, e.h); g.restore(); }

/** Dessine une image. s : l'état de la partie, tenu par main.js. */
export function draw(s, dt, now) {
  if (slow <= 40) slow = Math.max(0, slow + (dt > .024 ? 1 : -.5));   // appareil trop lent : on se passe du grain
  const { d, k, ox } = view; g.setTransform(d * k, 0, 0, d * k, ox * d, 0); if (s.fade < 1) { wall(s.prev, view.cam); g.globalAlpha = s.fade; } wall(s.floor, view.cam); g.globalAlpha = 1;
  g.save(); g.translate(0, -view.cam); if (ox > 1) { g.save(); g.beginPath(); g.rect(0, view.cam - 50, W, view.h + 100); g.clip(); }
  decor(s.pieces, now); if (ox > 1) g.restore();
  if (ox > 1) { g.fillStyle = '#1a0a3073'; g.fillRect(-ox / k - 2, view.cam, ox / k + 2, view.h); g.fillRect(W, view.cam, ox / k + 2, view.h); g.fillStyle = '#ffffff5c'; g.fillRect(-5, view.cam, 5, view.h); g.fillRect(W, view.cam, 5, view.h); }
  const b = s.ball, t = s.t, seen = y => y > view.cam - 160 && y < view.cam + view.h + 160;
  for (const o of s.plumes) if (!o.got && seen(o.y)) { const e = calm.matches ? 0 : Math.sin(now * 3 + o.x) * 4; g.save(); g.translate(o.x, o.y + e); g.rotate(e * .04); g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(PLUME); g.fillStyle = '#fff'; g.fill(PLUME); g.restore(); }
  const live = s.hoops.filter(h => seen(h.y) && h.show);
  for (const h of live) if (h.move) rail(h);
  for (const h of live) {
    const p = place(h, t), u = calm.matches ? 1 : Math.min(1, (now - h.show) / .5); h.p = p; if (h.kick) { h.kick *= Math.exp(-9 * dt); if (Math.abs(h.kick) < .01) h.kick = 0; }
    const hold = s.hold === h.i; board(h, p, back(u), h.done); if (hold && h.leak && s.phase === 'aim') { const v = Math.max(0, 1 - s.leak / LEAK); g.strokeStyle = INK; g.lineWidth = 11; rr(p.x - 50, p.y - 74, 100, 74, 12); g.stroke(); g.strokeStyle = v < .35 ? RED : GOLD; g.lineWidth = 6; g.setLineDash([348 * v, 400]); g.stroke(); g.setLineDash([]); }
    if (h.board) plank(h, p);
    if (h.bird && u >= 1) { const j = h.bird.t == null ? -1 : now - h.bird.t; if (j < 0) bird2('pose', p.x + h.bird.x, p.y - 71, h.bird.left, 1, calm.matches ? 1 : 1 + Math.sin(now * 2.6 + h.i) * .025); else if (j < 2.2) bird2(Math.floor(j * 13) % 2 ? 'haut' : 'bas', p.x + h.bird.x + (h.bird.left ? -1 : 1) * j * j * 150, p.y - 71 - j * 210, h.bird.left); }
    g.save(); g.translate(p.x, p.y + (h.kick || 0)); g.scale(back(u), back(u)); g.rotate(h.tilt || 0); const bx = hold ? s.rel.x : (h.wob || 0), by = hold ? s.rel.y : 20 - 12; rim(h, false, hold); net(h, 0, bx, by, false); g.restore();
  }
  for (const o of s.bars) if (seen(o.y) && o.show) bar(o, t);
  // La visée
  if (s.dots) for (const [i, q] of s.dots.entries()) { const r = 5.4 * (1 - i / s.dots.length * .62); g.fillStyle = INK; g.beginPath(); g.arc(q.x, q.y, r + 2.4, 0, TAU); g.fill(); g.fillStyle = s.hot ? GOLD : '#fff'; g.beginPath(); g.arc(q.x, q.y, r, 0, TAU); g.fill(); }
  const front = () => { for (const h of live) { const hold = s.hold === h.i, u = calm.matches ? 1 : Math.min(1, (now - h.show) / .5), p = h.p; g.save(); g.translate(p.x, p.y + (h.kick || 0)); g.scale(back(u), back(u)); g.rotate(h.tilt || 0); net(h, 1, hold ? s.rel.x : (h.wob || 0), hold ? s.rel.y : 8, true); rim(h, true, hold); g.restore(); } };
  const above = s.phase === 'fly' && !b.behind; if (!above && s.show) drawBall(g, s.skin, b.x, b.y, R, b.a); front(); if (above && s.show) drawBall(g, s.skin, b.x, b.y, R, b.a);
  if (s.carry) bird2(Math.floor(now * 12) % 2 ? 'haut' : 'bas', b.x, b.y - 6, s.carry.left, 1.35);
  if (s.hand) { const v = s.hand, e = (now * .55) % 1, m = e < .2 ? 0 : e < .65 ? (e - .2) / .45 : 1, x = v.x + v.dx * m, y = v.y + v.dy * m; g.globalAlpha = e > .85 ? (1 - e) / .15 : e < .1 ? e / .1 : 1; g.strokeStyle = '#fff'; g.lineWidth = 4; g.setLineDash([2, 10]); g.beginPath(); g.moveTo(v.x, v.y); g.lineTo(x, y); g.stroke(); g.setLineDash([]); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 21, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 17, 0, TAU); g.fill(); g.globalAlpha = 1; }
  particles(dt); say(dt); g.restore();
  if (s.flock) for (const q of s.flock) { const j = now - q.t; if (j > 0 && j < 3.2) bird2(Math.floor(j * 12 + q.x) % 2 ? 'haut' : 'bas', q.x + q.v * j, view.h + 60 - j * q.u, q.v < 0, q.s); }
}
export const COLORS = f => { const c = FLOORS[f]; return [c.k, '#fff', c.c.m, c.c.a, GOLD]; };
