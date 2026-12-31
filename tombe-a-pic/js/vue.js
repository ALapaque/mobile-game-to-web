// Tout ce qui se dessine : forêt, tronc, rondins, pic-vert, copeaux, et la clairière qui se peuple.
import { C, R, H, CACHE, FORMES, PLEIN, ETAGES, fond as posee } from './regles.js';
import { SAISONS, element, rondin, PIC, BOIS } from './dessins.js';
const $ = id => document.getElementById(id), cv = $('jeu'), g = cv.getContext('2d'), dec = $('decor'), sol = $('sol'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const L = { x: 0, y: 0, c: 30, W: 0, H: 0 };
let D = 2, tuiles = [], partie = null, saison = 0, feuillage = null;
const rnd = (a, b) => a + Math.random() * (b - a), borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lisse = t => t * t * (3 - 2 * t), hasard = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); };

/* ---------- images ---------- */
const img = {}, charge = Object.entries(PIC).map(([k, f]) => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(f().replace(/viewBox="0 0 (\d+) (\d+)"/, (m, w, h) => `width="${w * 3}" height="${h * 3}" ${m}`)); img[k] = i; return i.decode().catch(() => { }); });
export const pret = () => Promise.all(charge);

/* ---------- mise en place ---------- */
export function layout() {
  const s = getComputedStyle(document.documentElement), haut = parseFloat(s.getPropertyValue('--haut')) || 0, bas = parseFloat(s.getPropertyValue('--bas')) || 0;
  L.W = innerWidth; L.H = innerHeight; D = Math.min(3, devicePixelRatio || 1);
  L.bande = borne(L.H * .1, 58, 92); L.tete = haut + 62; L.sol = borne(L.H * .115, 58, 120) + bas * .6;
  L.c = Math.floor(Math.min((L.W - 30) / (C + .7), (L.H - L.tete - L.bande - L.sol) / (R + .35), 52)); L.x = Math.round((L.W - C * L.c) / 2); L.y = Math.round(L.H - L.sol - R * L.c);
  L.bande = Math.min(L.bande + 14, L.y - L.tete - 6); L.by = L.y - L.bande - 4; L.mur = L.c * .42; L.cx = L.W / 2;
  for (const c of [cv, dec]) { c.width = L.W * D; c.height = L.H * D; }
  tuiles = [null]; const n = Math.ceil(L.c * D); for (let k = 1; k < 9; k++) tuiles.push(Array.from({ length: k === 8 ? 1 : 16 }, (_, m) => { const t = Object.assign(document.createElement('canvas'), { width: n, height: n }); rondin(t.getContext('2d'), k, m, n); return t; }));
  const st = document.documentElement.style; st.setProperty('--sol', L.sol + 'px'); const w = Math.min(C * L.c, 340);
  Object.assign($('nid').style, { left: L.cx - w / 2 + 'px', top: L.by + 'px', width: w * .28 + 'px', height: L.bande + 'px' }); Object.assign($('pic').style, { left: L.cx - w * .19 + 'px', top: L.by + 'px', width: w * .38 + 'px', height: L.bande + 'px' });
  L.nid = L.cx - w * .37; L.suite = L.cx + w * .37; perche(); peins(); remue();
}

/* ---------- le décor fixe ---------- */
function blob(q, x, y, r, f, seed) { q.fillStyle = f; q.beginPath(); const n = 9; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + seed; q.moveTo(x, y); q.arc(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .5, r * (.42 + .16 * hasard(i + seed * 7)), 0, 7); } q.fill(); q.beginPath(); q.arc(x, y, r * .7, 0, 7); q.fill(); }
function peins() {
  const q = dec.getContext('2d'), S = SAISONS[saison], { W, H: T, c, x, y, mur } = L, bas = y + R * c, w = C * c; q.setTransform(D, 0, 0, D, 0, 0);
  const l = q.createLinearGradient(0, 0, 0, bas); l.addColorStop(0, S.ciel[0]); l.addColorStop(1, S.ciel[1]); q.fillStyle = l; q.fillRect(0, 0, W, T);
  // Au loin, deux rangées d'arbres
  for (const [k, f] of S.loin.entries()) { q.fillStyle = f; const n = Math.ceil(W / (46 + k * 16)) + 1; for (let i = 0; i < n; i++) { const X = i * (46 + k * 16) + hasard(i + k * 9) * 14, h = T * (.52 - k * .12) + hasard(i * 3 + k) * 60, y0 = bas - h, e = 22 + hasard(i * 5 + k) * 14; if (saison === 3 || (i + k) % 3 === 0) { q.beginPath(); q.moveTo(X, y0 - e); q.lineTo(X + e * 1.3, bas + 20); q.lineTo(X - e * 1.3, bas + 20); q.fill(); } else { q.beginPath(); q.ellipse(X, y0 + e * 2, e, e * 2.2, 0, 0, 7); q.fill(); q.fillRect(X - 3, y0, 6, h + 20); } } }
  // Clairière
  q.fillStyle = S.sol[1]; q.beginPath(); q.moveTo(0, bas + 4); q.quadraticCurveTo(W * .3, bas - 22, W * .6, bas - 4); q.quadraticCurveTo(W * .85, bas + 6, W, bas - 12); q.lineTo(W, T); q.lineTo(0, T); q.fill();
  // Le tronc et ses racines
  const eco = [['#8d4f38', '#5c2b2b', '#b97450'], ['#94532f', '#5f2e26', '#c27e4c'], ['#7c3f33', '#4b2029', '#ab6547'], ['#6d4a55', '#3f2a3d', '#977080']][saison], a = x - mur, b = x + w + mur, top = y - c * .5;
  const bord = d => { q.beginPath(); q.moveTo(a - d, top + 6); q.lineTo(a + mur * .4, top - 7); q.lineTo(a + mur * .8, top + 5); q.lineTo(b - mur * .8, top + 5); q.lineTo(b - mur * .5, top - 9); q.lineTo(b + d, top + 4); q.bezierCurveTo(b + d + 3, y + w * .5, b - 3, bas - 90, b + mur * .5 + d, bas); q.quadraticCurveTo(b + mur * 1.6, bas + 22, b + mur * 3, bas + 30); q.lineTo(b - w * .16, bas + 26); q.lineTo(b - w * .3, bas + 40); q.lineTo(L.cx, bas + 24); q.lineTo(a + w * .3, bas + 42); q.lineTo(a + w * .15, bas + 26); q.lineTo(a - mur * 3, bas + 31); q.quadraticCurveTo(a - mur * 1.6, bas + 22, a - mur * .5 - d, bas); q.bezierCurveTo(a + 3, bas - 90, a - d - 3, y + w * .5, a - d, top + 6); q.closePath(); };
  bord(3); q.fillStyle = eco[1]; q.fill(); bord(0); q.fillStyle = eco[0]; q.fill(); q.lineCap = 'round'; q.lineWidth = 2.5;
  for (let i = 0; i < 44; i++) { const Y = top + 14 + i * (bas - top - 10) / 44, g1 = i % 2, X = (g1 ? b - mur : a) + mur * (.2 + hasard(i) * .5); q.strokeStyle = i % 3 ? eco[1] : eco[2]; q.beginPath(); q.moveTo(X, Y); q.quadraticCurveTo(X + 3 * (hasard(i * 7) - .5), Y + 7, X + 1, Y + 9 + hasard(i * 3) * 9); q.stroke(); }
  for (let i = 0; i < 12; i++) { const X = a + (i + .5) * (b - a) / 12; q.strokeStyle = i % 2 ? eco[1] : eco[2]; q.beginPath(); q.moveTo(X, bas + 11); q.lineTo(X + (X - L.cx) * .05, bas + 20 + hasard(i) * 5); q.stroke(); }
  // Le creux : une veine par colonne, pour bien viser
  q.fillStyle = '#2b1a2c'; q.beginPath(); q.roundRect(x - 3, y - c * .5, w + 6, R * c + c * .5 + 3, [4, 4, 9, 9]); q.fill(); q.fillStyle = '#35213a'; for (let i = 0; i < C; i += 2) q.fillRect(x + i * c, y - c * .5, c, R * c + c * .5); q.strokeStyle = '#432b48'; q.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const X = x + (i % C + .2 + hasard(i) * .6) * c, Y = y + hasard(i * 9 + 1) * (R - 1.500) * c; q.beginPath(); q.moveTo(X, Y); q.lineTo(X, Y + c * (.4 + hasard(i + 3))); q.stroke(); }
  // Avant-scène
  q.fillStyle = S.sol[0]; q.beginPath(); q.moveTo(0, T - L.sol * .3); q.quadraticCurveTo(W * .25, T - L.sol * .5, W * .5, T - L.sol * .36); q.quadraticCurveTo(W * .8, T - L.sol * .24, W, T - L.sol * .44); q.lineTo(W, T); q.lineTo(0, T); q.fill();
  q.strokeStyle = S.sol[1]; q.lineWidth = 2.5; for (let i = 0; i < W / 26; i++) { const X = i * 26 + hasard(i) * 16, Y = T - L.sol * (.06 + hasard(i * 5) * .18); q.beginPath(); q.moveTo(X, Y); q.lineTo(X + 3, Y - 7); q.moveTo(X + 5, Y); q.lineTo(X + 10, Y - 6); q.stroke(); }
  // Le feuillage, par-dessus l'ouverture du tronc
  feuillage = Object.assign(document.createElement('canvas'), { width: W * D, height: (y + c * 3) * D }); const f = feuillage.getContext('2d'); f.scale(D, D); f.beginPath(); f.rect(0, 0, W, y - c * .5); f.rect(0, 0, x - 3, y + c * 3); f.rect(x + w + 3, 0, W, y + c * 3); f.clip(); const F = S.feuille, base = y - c * .5;
  f.strokeStyle = eco[1]; f.lineWidth = 9; f.lineCap = 'round'; f.beginPath(); f.moveTo(a + 3, base + 4); f.quadraticCurveTo(a - 12, base - 40, a - 34, L.by - 10); f.moveTo(b - 3, base + 4); f.quadraticCurveTo(b + 10, base - 40, b + 34, L.by); f.stroke();
  const boules = [[-6, .9, 46, 1], [W + 6, .9, 46, 1], [W * .12, .3, 50, 1], [W * .88, .3, 50, 1], [W * .5, -.1, 62, 1], [W * .3, 0, 54, 1], [W * .7, 0, 54, 1], [2, .35, 40, 0], [W - 2, .4, 40, 0], [W * .2, -.35, 50, 0], [W * .8, -.35, 50, 0], [W * .5, -.5, 58, 0]];
  for (const [X, k, r, t] of boules) blob(f, X, L.by + k * L.bande, r * borne(W / 390, .8, 1.5), F[t], X); f.strokeStyle = F[2]; f.lineWidth = 3; for (let i = 0; i < 34; i++) { const X = hasard(i) * W, Y = hasard(i * 3 + 2) * L.by * 1.02; f.beginPath(); f.moveTo(X, Y); f.quadraticCurveTo(X + 5, Y - 5, X + 11, Y - 3); f.stroke(); }
  f.fillStyle = eco[1]; f.beginPath(); f.roundRect(L.cx - L.bande * .62, L.by + L.bande * .8, L.bande * 1.24, 9, 5); f.fill(); f.fillStyle = eco[2]; f.beginPath(); f.roundRect(L.cx - L.bande * .55, L.by + L.bande * .8 + 1.500, L.bande * .9, 2.500, 2); f.fill();
}
export function setSaison(i) { i %= 4; if (i === saison && sol.children.length) return; saison = i; peins(); peuple(); }
export const nom = i => SAISONS[i % 4].nom;
function peuple() { sol.innerHTML = SAISONS[saison].set.map((e, i) => `<span class="pop" style="left:${e[1]}%;height:${e[2]}%;z-index:${e[3]};--i:${i}"><i>${element(e)}</i></span>`).join(''); void sol.offsetWidth; }
/** Combien d'habitants sont sortis dans la clairière. */
export function leve(n) { [...sol.children].forEach((e, i) => e.classList.toggle('up', i < n)); }
export function fete() { sol.classList.remove('fete'); void sol.offsetWidth; sol.classList.add('fete'); }

/* ---------- le pic-vert ---------- */
const pic = { x: 0, y: 0, k: 1, vol: 0, bec: 0, cligne: 0, route: null, sens: 1 };
const perche = () => { if (!pic.route) { pic.x = L.cx + L.bande * .06; pic.y = L.by + L.bande * .46; } };
function dessinePic(t) {
  const s = L.bande / 150 * pic.k, v = pic.vol, coup = pic.bec; g.save(); g.translate(pic.x, pic.y + (v ? 0 : Math.sin(t / 700) * .8)); g.scale(s * pic.sens, s); g.rotate(v * -.5 + coup * -.1);
  const a = (k, x, y, w, h) => { if (img[k].complete && img[k].naturalWidth) g.drawImage(img[k], x, y, w, h); }, bat = v ? Math.sin(t / 28) : 0;
  if (v) { g.save(); g.translate(5, 0); g.scale(.95, bat); g.globalAlpha = 1; a('aile', 0, -88, 120, 90); g.restore(); }
  a('corps', -65, -58, 130, 150);
  g.save(); g.translate(-12, -14); g.rotate(coup * -.55 + (v ? .35 : Math.sin(t / 1900) > .93 ? .22 : 0)); g.translate(coup * -13, 0); a('tete', -62, -62, 100, 80); if (pic.cligne > 0) { g.fillStyle = '#2b1a2c'; g.beginPath(); g.arc(-11, -21, 6.600, 0, 7); g.fill(); } g.restore();
  if (v) { g.save(); g.translate(8, 4); g.scale(1.05, bat * .9 + .1); a('aile', 0, -88, 120, 90); g.restore(); }
  g.restore();
}
function volePic(t) {
  if (pic.cligne > 0) pic.cligne -= 16; else if (Math.random() < .004) pic.cligne = 130;
  const r = pic.route; if (!r) { pic.vol = 0; pic.sens = 1; pic.bec = coups > t ? Math.max(0, Math.sin((coups - t) / 45 * Math.PI)) : 0; return; }
  const p = (t - r.t) / r.d; if (p >= 1) { pic.route = null; perche(); return; }
  const hx = L.cx + L.bande * .06, hy = L.by + L.bande * .46; let x, y, v = 1, b = 0;
  if (p < r.a) { const q = lisse(p / r.a); x = hx + (r.x0 - hx) * q; y = hy + (r.y - hy) * q * q; } else if (p < r.b) { const q = (p - r.a) / (r.b - r.a); x = r.x0 + (r.x1 - r.x0) * q; y = r.y + Math.sin(q * r.n * 6.283) * 5; b = Math.max(0, Math.sin(q * r.n * 6.283 * 2)); v = .7; } else { const q = lisse((p - r.b) / (1 - r.b)); x = r.x1 + (hx - r.x1) * q; y = r.y + (hy - r.y) * q; }
  pic.sens = (p < r.a ? r.x0 > hx : p < r.b ? r.x1 > r.x0 : hx > r.x1) ? -1 : 1; Object.assign(pic, { x, y, vol: v, bec: b });
}
let coups = 0; export const toque = () => { coups = performance.now() + 270; remue(); };

/* ---------- copeaux, feuilles, mots ---------- */
const bouts = [], mots = [];
function copeau(x, y, col, n = 3, f = 1) { if (calme) return; for (let i = 0; i < n && bouts.length < 240; i++) bouts.push({ x, y, vx: rnd(-150, 150) * f, vy: rnd(-260, -40) * f, r: rnd(0, 6), vr: rnd(-9, 9), s: rnd(3, 7) * L.c / 34, c: col[Math.floor(rnd(0, col.length))], v: 0, d: rnd(.5, .95), g: 850, t: i % 2 }); }
export function pluie(n, larges) { if (calme) return; const f = SAISONS[saison].pluie; for (let i = 0; i < n && bouts.length < 240; i++) bouts.push({ x: rnd(0, L.W), y: larges ? rnd(-L.H * .5, 0) : rnd(-10, L.y * .6), vx: rnd(-20, 20), vy: rnd(70, 150), r: rnd(0, 6), vr: rnd(-3, 3), s: rnd(4, 8), c: f[i % f.length], v: 0, d: rnd(2.500, 5), g: 30, t: 2, w: rnd(0, 6) }); remue(); }
export function mot(t, y, taille, c, apres = 0, d = 1000) { mots.push({ t, y, s: taille, c, t0: performance.now() + apres, d }); remue(); }
function dessineBouts(dt) {
  for (let i = bouts.length - 1; i >= 0; i--) { const p = bouts[i]; p.v += dt; if (p.v > p.d || p.y > L.H + 20) { bouts.splice(i, 1); continue; } p.vy += p.g * dt; if (p.t === 2) p.vy = Math.min(p.vy, 150); p.x += (p.vx + (p.t === 2 ? Math.sin(p.v * 3 + p.w) * 40 : 0)) * dt; p.y += p.vy * dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = borne((p.d - p.v) * 4); g.fillStyle = g.strokeStyle = p.c; if (p.t === 0) { g.lineWidth = p.s * .55; g.beginPath(); g.arc(0, 0, p.s, 0, 3.6); g.stroke(); } else { g.beginPath(); g.ellipse(0, 0, p.s * 1.2, p.s * .55, 0, 0, 7); g.fill(); } g.restore(); }
}
function dessineMots(t) {
  for (let i = mots.length - 1; i >= 0; i--) { const m = mots[i], p = (t - m.t0) / m.d; if (p < 0) continue; if (p > 1) { mots.splice(i, 1); continue; } const e = p < .18 ? p / .18 : 1, k = calme ? 1 : 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2; g.save(); g.translate(L.cx, m.y - p * 16); g.scale(k, k); g.rotate(-.03); g.globalAlpha = borne((1 - p) * 5); let s = m.s; g.font = `400 ${s}px Chelsea, Georgia, serif`; const w = g.measureText(m.t).width; if (w > L.W * .9) { s *= L.W * .9 / w; g.font = `400 ${s}px Chelsea, Georgia, serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * .24; g.strokeStyle = '#2b1a2c'; g.strokeText(m.t, 0, 0); g.fillStyle = m.c; g.fillText(m.t, 0, 0); g.restore(); }
}

/* ---------- animations du mur ---------- */
let coupe = null, choc = 0, chocs = [], traine = null, vx = 0, vy = 0, vr = 0, dernier = null, sombre = 0;
/** Les étages complets partent en copeaux sous le bec du pic. Rend la durée, en millisecondes. */
export function taille(res, apres) {
  const n = res.rangs.length, d = calme ? 260 : 460 + 45 * n, t = performance.now(), ys = res.rangs.map(y => L.y + (y - CACHE + .5) * L.c), y = ys.reduce((a, b) => a + b) / n, droite = Math.random() < .5;
  // Pour chaque étage d'après, de combien il tombe
  const chutes = Array(H).fill(0); let k = H - 1; for (let v = H - 1; v >= 0; v--) if (!res.rangs.includes(v)) { chutes[k] = k - v; k--; }
  coupe = { t, d, rangs: res.rangs, avant: res.avant, chutes, droite, fait: Array(C).fill(false), mur: apres };
  const x0 = L.x + L.c * (droite ? -.2 : C + .2), x1 = L.x + L.c * (droite ? C + .2 : -.2); pic.route = { t: t - 1, d: d + 520, a: .2 * d / (d + 520), b: .74 * d / (d + 520), x0, x1, y, n: 3 }; remue(); return d;
}
export const occupe = () => !!coupe;
export function pose_(cells, k, dur) { chocs.push({ cells, t: performance.now() }); if (dur) { choc = performance.now(); for (const [x, y] of cells) if (y >= CACHE) copeau(L.x + (x + .5) * L.c, L.y + (y - CACHE + .9) * L.c, [BOIS[k]?.[2] || '#ffe7a3', BOIS[k]?.[1] || '#6b3a2a'], 1, .7); } remue(); }
export function trainee(p, de, a) { const cols = {}; for (const [x, y] of FORMES[p.k][p.r]) cols[x + p.x] = Math.min(cols[x + p.x] ?? 99, y); traine = { t: performance.now(), l: Object.entries(cols).map(([x, y]) => [+x, y + de, y + a]), c: BOIS[p.k]?.[2] || '#ffe7a3' }; }
export function eteint(v) { sombre = v ? performance.now() : 0; remue(); }
export function montre(p) { partie = p; vx = vy = vr = 0; dernier = null; coupe = null; traine = null; chocs = []; sombre = 0; remue(); }

const case_ = (v, x, y, s = L.c) => { const k = v >> 4; g.drawImage(tuiles[k][k === 8 ? 0 : v & 15], x, y, s, s); };
function piece(k, cx, cy, s) { if (k === 8) { s *= 1.5; cy -= s * .1; } const f = FORMES[k][0], X = f.map(c => c[0]), Y = f.map(c => c[1]), w = Math.max(...X) + Math.min(...X) + 1, h = Math.max(...Y) + Math.min(...Y) + 1; for (const [x, y, m] of f) case_(k * 16 + m, cx + (x - w / 2) * s, cy + (y - h / 2) * s, s + .3); }
function dessine(t, dt) {
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, L.W, L.H); const { c, x, y } = L, p = partie;
  const sec = choc && t - choc < 160 && !calme ? Math.sin((t - choc) / 160 * 3.14) * c * .09 : 0;
  if (p) {
    g.save(); g.beginPath(); g.rect(x - 4, y - c * .5, C * c + 8, (R + .5) * c + 6); g.clip(); g.translate(0, sec);
    let mur = p.mur, dy = null;
    if (coupe) {
      const q = (t - coupe.t) / coupe.d; if (q >= 1) coupe = null; else {
        const b = borne((q - .2) / .54), front = coupe.droite ? b * (C + .4) - .2 : C + .2 - b * (C + .4);
        if (q < .76) { mur = coupe.avant; for (let i = 0; i < C; i++) if (!coupe.fait[i] && (coupe.droite ? i + .5 < front : i + .5 > front)) { coupe.fait[i] = true; for (const r of coupe.rangs) { const v = coupe.avant[r][i] >> 4; copeau(x + (i + .5) * c, y + (r - CACHE + .5) * c, [BOIS[v]?.[0] || '#f0b545', BOIS[v]?.[2] || '#ffe7a3', '#e0a86a'], 3); } }
          for (let r = 0; r < H; r++) { const ici = coupe.rangs.includes(r); for (let i = 0; i < C; i++) { const v = mur[r][i]; if (!v || (ici && coupe.fait[i])) continue; case_(v, x + i * c, y + (r - CACHE) * c); if (ici && q < .2) { g.globalAlpha = q * 4; g.fillStyle = '#fff3dc'; g.fillRect(x + i * c, y + (r - CACHE) * c, c, c); g.globalAlpha = 1; } } } mur = null;
        } else { const e = (q - .76) / .24, z = 1 - e * e; mur = coupe.mur; dy = coupe.chutes.map(k => -k * z); }
      }
    }
    if (mur) for (let r = 0; r < H; r++) for (let i = 0; i < C; i++) { const v = mur[r][i]; if (v) case_(v, x + i * c, y + (r - CACHE + (dy ? dy[r] : 0)) * c); }
    for (let i = chocs.length - 1; i >= 0; i--) { const e = (t - chocs[i].t) / 220; if (e >= 1) { chocs.splice(i, 1); continue; } if (coupe) continue; g.globalAlpha = (1 - e) * .5; g.fillStyle = '#fff3dc'; for (const [a, b] of chocs[i].cells) g.fillRect(x + a * c + 1, y + (b - CACHE) * c + 1, c - 2, c - 2); g.globalAlpha = 1; }
    if (traine) { const e = (t - traine.t) / 200; if (e >= 1) traine = null; else { g.globalAlpha = (1 - e) * .45; g.fillStyle = traine.c; for (const [a, b, d] of traine.l) { const h = (d - b) * c; g.fillRect(x + a * c + c * (.12 + e * .3), y + (b - CACHE) * c + h * e, c * (.76 - e * .6), h * (1 - e)); } g.globalAlpha = 1; } }
    if (p.piece && !coupe && !p.fini) {
      const q = p.piece, f = FORMES[q.k][q.r], bas = posee(p); if (dernier !== q.k + ':' + p.suite.length + ':' + p.nid) { dernier = q.k + ':' + p.suite.length + ':' + p.nid; vx = q.x; vy = q.y; vr = 0; }
      const a = calme ? 1 : 1 - Math.exp(-dt * 34); vx += (q.x - vx) * a; vy += (q.y - vy) * (1 - Math.exp(-dt * 26)); if (vy > q.y || q.y - vy > 2.5) vy = q.y; vr *= Math.exp(-dt * 20);
      // L'emplacement d'arrivée : son contour, à la couleur du bois
      if (bas > q.y) { g.strokeStyle = BOIS[q.k]?.[0] || '#f0b545'; g.lineWidth = Math.max(2, c * .075); g.lineCap = 'round'; g.setLineDash([c * .2, c * .17]); g.beginPath(); for (const [i, j, m] of f) { const X = x + (i + q.x) * c, Y = y + (j + bas - CACHE) * c, o = c * .1, l = m & 8 ? 0 : o, r = m & 2 ? 0 : o, u = m & 1 ? 0 : o, d = m & 4 ? 0 : o; if (!(m & 1)) { g.moveTo(X + l, Y + o); g.lineTo(X + c - r, Y + o); } if (!(m & 4)) { g.moveTo(X + l, Y + c - o); g.lineTo(X + c - r, Y + c - o); } if (!(m & 8)) { g.moveTo(X + o, Y + u); g.lineTo(X + o, Y + c - d); } if (!(m & 2)) { g.moveTo(X + c - o, Y + u); g.lineTo(X + c - o, Y + c - d); } } g.globalAlpha = .8; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      const n = q.k === 1 ? 4 : q.k === 2 ? 2 : q.k === 8 ? 1 : 3, mx = x + (vx + n / 2) * c, my = y + (vy - CACHE + n / 2) * c; g.save(); g.translate(mx, my); g.rotate(vr); for (const [i, j, m] of f) case_(q.k * 16 + m, (i - n / 2) * c, (j - n / 2) * c, c + .4); g.restore();
    }
    if (sombre) { const e = borne((t - sombre) / 900); g.fillStyle = '#2b1a2cb8'; g.fillRect(x - 4, y + R * c * (1 - e), C * c + 8, R * c * e + 9); }
    g.restore();
  }
  if (feuillage) g.drawImage(feuillage, 0, 0, L.W, L.y + L.c * 3);
  if (p) {
    // Le nid, la suite et la jauge du pic
    const s = Math.min(c * .62, L.bande * .23), ny = L.by + L.bande * .62; g.fillStyle = '#2b1a2cd9'; g.beginPath(); g.roundRect(L.suite - s * 2.1, L.by + 2, s * 4.2, L.bande - 4, 14); g.fill();
    p.suite.slice(0, 2).forEach((k, i) => piece(k, L.suite, L.by + L.bande * (i ? .76 : .31), s * (i ? .72 : 1)));
    g.fillStyle = '#5c3320'; g.beginPath(); g.ellipse(L.nid, ny + 6, s * 2.25, s * .8, 0, 0, 7); g.fill(); g.globalAlpha = p.garde ? .45 : 1; if (p.nid) piece(p.nid, L.nid, ny - s * .55, s); g.globalAlpha = 1;
    g.fillStyle = '#8a5230'; g.beginPath(); g.moveTo(L.nid - s * 2.35, ny + 3); g.quadraticCurveTo(L.nid, ny + s * .9, L.nid + s * 2.35, ny + 3); g.quadraticCurveTo(L.nid + s * 1.9, ny + s * 1.95, L.nid, ny + s * 1.95); g.quadraticCurveTo(L.nid - s * 1.9, ny + s * 1.95, L.nid - s * 2.35, ny + 3); g.fill(); g.lineWidth = 2.2; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? '#d39a5e' : '#5c3320'; const X = L.nid + (i - 4) * s * .44; g.beginPath(); g.moveTo(X - s * .4, ny + s * (.85 + hasard(i) * .3)); g.lineTo(X + s * .4, ny + s * (.85 + hasard(i + 4) * .6)); g.stroke(); }
    const plein = p.bec >= PLEIN, n = PLEIN, e = L.bande * .1; for (let i = 0; i < n; i++) { g.fillStyle = i < p.bec ? plein && Math.floor(t / 90) % n === i ? '#fff3dc' : '#e23b35' : '#6d4a72'; g.beginPath(); g.arc(L.cx + (i - (n - 1) / 2) * e * 1.15, L.by + L.bande * .8 + 17, e * .42, 0, 7); g.fill(); }
    if (plein && !pic.route) { g.save(); g.translate(pic.x, pic.y); g.rotate(calme ? 0 : t / 1600); g.fillStyle = '#ffd83d'; for (let i = 0; i < 10; i++) { g.rotate(.6283); g.beginPath(); g.moveTo(-5, -L.bande * .3); g.lineTo(0, -L.bande * .62); g.lineTo(5, -L.bande * .3); g.fill(); } g.beginPath(); g.arc(0, 0, L.bande * .4, 0, 7); g.fill(); g.restore(); }
  }
  dessinePic(t); dessineBouts(dt); dessineMots(t);
}
export const tourne = s => { if (!calme) vr = -s * .8; };
/* ---------- la seule boucle ---------- */
let trame = 0, avant = 0, pas = () => false; export const boucle = f => { pas = f; };
function tic(t) { trame = 0; const dt = Math.min(.05, (t - avant) / 1000 || .016); avant = t; const joue = pas(dt); volePic(t); dessine(t, dt); if (joue || coupe || bouts.length || mots.length || pic.route || coups > t || (sombre && t - sombre < 950) || $('app').className === 'titre') remue(); }
export function remue() { if (!trame && !document.hidden) { trame = requestAnimationFrame(tic); if (performance.now() - avant > 100) avant = performance.now() - 16; } }
