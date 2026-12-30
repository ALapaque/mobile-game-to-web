// Le feu d'artifice : fusées, gerbes, étincelles. Un seul canvas, une seule boucle, arrêtée quand le ciel est vide.
import { SUIT } from './dessins.js';
export const HUE = { coeur: ['#ff4d6d', '#ffc2cc'], carreau: ['#ff9d1f', '#ffe3a1'], trefle: ['#3fe08f', '#d2ffe3'], pique: ['#5aa2ff', '#d3e6ff'], or: ['#ffc83a', '#fff4c4'] };
const MAX = 420, calm = matchMedia('(prefers-reduced-motion:reduce)'); let cv, g, W = 0, H = 0, raf = 0, last = 0, bits = [], rockets = [], glow;
export function init(canvas, flash) { cv = canvas; g = cv.getContext('2d'); glow = flash; }
export function size(w, h) { W = w; H = h; const d = Math.min(2, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = 'round'; }
// Les contours des familles servent de moule aux gerbes
const molds = {}; function mold(s) { if (!molds[s]) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', SUIT[s]); const n = 46, l = p.getTotalLength(); molds[s] = Array.from({ length: n }, (_, i) => { const q = p.getPointAtLength(l * i / n); return [(q.x - 12) / 11, (q.y - 12) / 11]; }); } return molds[s]; }
const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
const add = (x, y, vx, vy, c, r, d, more) => { if (bits.length < MAX) bits.push({ x, y, vx, vy, c, r, d, life: 1, ...more }); };
/** Une gerbe. shape : rond, anneau, saule, ou une famille. power : rayon en px. */
export function burst(x, y, { hue = 'or', shape = 'rond', power = 90 } = {}) {
  if (calm.matches) return; const [a, b] = HUE[hue], v = power * 2.6;
  if (SUIT[shape]) for (const [px, py] of mold(shape)) add(x, y, px * v, py * v, Math.random() < .3 ? b : a, 2.4, .85, { drag: 2.6 });
  else if (shape === 'anneau') for (let i = 0; i < 34; i++) { const t = i / 34 * 6.283; add(x, y, Math.cos(t) * v, Math.sin(t) * v * .55, i % 3 ? a : b, 2.3, .95, { drag: 2.6 }); }
  else if (shape === 'saule') for (let i = 0; i < 60; i++) { const t = Math.random() * 6.283, k = v * (.35 + Math.random() * .75); add(x, y, Math.cos(t) * k, Math.sin(t) * k - v * .25, i % 4 ? '#ffc83a' : '#fff4c4', 2, .42, { drag: 1.9, fall: 1.5 }); }
  else for (let i = 0; i < 44; i++) { const t = i / 44 * 6.283 + Math.random() * .2, k = v * Math.sqrt(.12 + Math.random() * .88); add(x, y, Math.cos(t) * k, Math.sin(t) * k, i % 4 ? a : b, 2.4, .8 + Math.random() * .3, { drag: 2.6 }); }
  add(x, y, 0, 0, b, power * .42, 6, { flash: true });
  if (glow) { glow.style.background = a; glow.animate([{ opacity: Math.min(.34, .14 + power / 700) }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); } run();
}
/** Une fusée part de (x, y0), monte et éclate en y. Rend le temps de vol en ms. */
export function rocket(x, y0, y, opts, done) { const T = .42 + Math.random() * .1; if (calm.matches) { setTimeout(() => done?.(), 60); return 60; } rockets.push({ x: x + (Math.random() - .5) * 30, x1: x, y0, y, t: 0, T, opts, done }); run(); return T * 1000; }
export function sparks(x, y, n = 8, hue = 'or', force = 1) { if (calm.matches) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (40 + Math.random() * 150) * force; add(x, y, Math.cos(a) * v, Math.sin(a) * v - 70 * force, HUE[hue][i % 2], 1.8, 1.9, { drag: 1 }); } run(); }
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  rockets = rockets.filter(r => { r.t += dt / r.T; const k = 1 - (1 - Math.min(1, r.t)) ** 2, x = r.x + (r.x1 - r.x) * k, y = r.y0 + (r.y - r.y0) * k; if (r.t >= 1) { burst(r.x1, r.y, r.opts); r.done?.(); return false; } add(x, y, (Math.random() - .5) * 26, 50 + Math.random() * 40, '#ffb347', 1.7, 2.6, { drag: 1 }); g.fillStyle = '#fff4c4'; g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fill(); return true; });
  bits = bits.filter(b => (b.life -= dt * b.d) > 0);
  for (const b of bits) {
    if (b.flash) { g.globalAlpha = b.life * .3; g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r * (1.25 - b.life * .5), 0, 7); g.fill(); continue; }
    const k = Math.exp(-b.drag * dt); b.vx *= k; b.vy = b.vy * k + 62 * (b.fall || 1) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    g.globalAlpha = Math.min(1, b.life * 2) * (b.life < .35 && Math.random() < .35 ? .3 : 1); g.strokeStyle = b.c; g.lineWidth = b.r * (.5 + b.life * .5); const l = b.fall ? .16 : .06; g.beginPath(); g.moveTo(b.x - b.vx * l, b.y - b.vy * l); g.lineTo(b.x + .1, b.y); g.stroke();
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; raf = bits.length || rockets.length ? requestAnimationFrame(tick) : 0; if (!raf) g.clearRect(0, 0, W, H);
}
