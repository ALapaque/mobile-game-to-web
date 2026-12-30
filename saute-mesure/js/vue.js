// Affichage. Tout est dessiné une fois à la bonne taille (`cuire`), puis seulement déplacé.
import { S, AIR, PLAFOND, VOUTE, FENTE, real } from './regles.js';
import { TONS, ENCRE, DECOR, SCENES, JEU, public_, coureur } from './dessins.js';
export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = 26, TAU = Math.PI * 2, LEVE = .62, PLIE = .28, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), saute = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 3.4 * (p - 1) ** 3 + 2.4 * (p - 1) ** 2, lisse = p => { p = cl(p); return p * p * (3 - 2 * p); };
let cv, g, W, H, D, u, gy, px, sol = .64, w, m, ton, touches = [[], []], cote, anges = [], decor = [], foule = [], sprites = {}, tenue = {}, jeu = {}, bouts = [], fete = 0, secousse = 0, angle = 0, ecrase = 0, vole = 0, eclat = -9, eclatX = 0, fini = false, mortA = 0, restes = null, pression = new Map(), chemin = null, serie = 0;
export const taille = () => ({ W, H, u, gy, px });

/* ---------- préparation ---------- */
const image = async s => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(s); await i.decode(); return i; };
async function cuire(s, h, teinte, force) {        // SVG → image à la taille de l'écran, un peu teintée par le ciel selon la distance
  const b = s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), k = h * D / b[3], c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(b[2] * k)); c.height = Math.max(1, Math.ceil(h * D));
  const q = c.getContext('2d'), i = await image(s.replace('<svg ', `<svg width="${c.width}" height="${c.height}" `)); q.drawImage(i, 0, 0, c.width, c.height); if (teinte) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = force; q.fillStyle = teinte; q.fillRect(0, 0, c.width, c.height); } return { c, w: b[2] * k / D, h };
}
export function init(canvas) { cv = canvas; g = cv.getContext('2d', { alpha: false }); mesure(); }
function mesure() { W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); u = Math.min(W / 9.5, H / 12.6); px = Math.max(2.3 * u, Math.min(W * .28, 7 * u)); }
let tour = 0;
export async function resize() { mesure(); if (m) { const t = ++tour; await dessins(t); } }
export async function skin(id) { const [court, haut, aie, joie] = await Promise.all(['court', 'saut', 'aie', 'joie'].map(k => cuire(coureur(id, k), 1.13 * u))); tenue = { id, court, saut: haut, aie, joie }; }
async function dessins(t) {
  const T = TONS[m.id], set = [...new Set(SCENES[m.id])], plus = {}, svg = k => { const [a, b, f] = DECOR[k]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a} ${b}">${f(T)}</svg>`; };
  await Promise.all([...set.flatMap(k => [cuire(svg(k), DECOR[k][1] * .021 * u, T.ciel, .1).then(c => { plus[k] = c; }), cuire(svg(k), DECOR[k][1] * .0125 * u, T.loin, .62).then(c => { plus[k + '-loin'] = c; })]),
    ...['guirlande', 'ballon'].map(k => cuire(svg(k), k === 'ballon' ? 2.7 * u : Math.max(W, 9 * u) / 420 * 90 * .62, T.ciel, .08).then(c => { plus[k] = c; })), ...Array.from({ length: 6 }, (_, i) => cuire(public_(i, T), 3.77 * u, T.pres, .12).then(c => { plus['tete' + i] = c; })),
    ...Object.entries({ triangle: 1.13, cloche: 1.25, timbale: .8, note: 1.05 }).map(([k, h]) => cuire(JEU[k], h * u).then(c => { jeu[k] = c; })), tenue.id && skin(tenue.id)]);
  if (t !== tour) return false; sprites = plus; return true;
}
/** Prépare un morceau : ses couleurs, son clavier, son décor plié. */
export async function morceau(mm, ww) {
  const t = ++tour, avant = m; m = mm; if (!await dessins(t)) { if (m === mm) m = avant; return false; } w = ww; ton = TONS[m.id];
  touches = [0, 1].map(side => { const L = []; let i = 0, x = -6; const spans = []; for (const s of w.segs.filter(s => s.side === side)) { const a = Math.max(-6, s.x0), b = Math.min(w.beats + 12, s.x1); if (a > x + 1e-6) spans.push([x, a, 0]); if (b > a) spans.push([a, b, s.h]); x = Math.max(x, b); } if (x < w.beats + 12) spans.push([x, w.beats + 12, 0]);
    for (const [a, b, h] of spans) { if (h == null) continue; const n = Math.max(1, Math.round((b - a) * S)); for (let k = 0; k < n; k++) { const x0 = a + (b - a) * k / n, x1 = a + (b - a) * (k + 1) / n; L.push({ x0, x1, h, noir: k < n - 1 && [0, 1, 3, 4, 5].includes(i % 7), cue: w.cues.some(c => c.k === 'saut' && c.t >= x0 && c.t < x1 && coteA(c.t) === side) }); i++; } } return L; });
  cote = coteA; reset(); return true;
}
const coteA = t => { let s = 0; for (const d of w.doors) if (d.x <= t) s = d.side; return s; };
export function reset(garde) {
  const suite = SCENES[m.id]; decor = [0, 1].flatMap(loin => Array.from({ length: 60 }, (_, i) => ({ loin, k: suite[(i * (loin ? 5 : 1) + loin * 2) % suite.length], x: i * (loin ? 2.5 : 3.5) + (loin ? .6 : 1.4), a: 0, up: false, i })));
  foule = Array.from({ length: Math.max(6, Math.round(W / (1.45 * u))) }, (_, i) => ({ a: 0, up: false, k: (i * 5 + 1) % 6 })); anges = [['guirlande', .12, .5, 9.2], ['ballon', .3, .2, 7.6], ['ballon', .55, .86, 9.6], ['guirlande', .75, .5, 10.6]].map(([k, at, x, y]) => ({ k, at, x, y, a: 0, up: false }));
  bouts = []; restes = null; angle = ecrase = vole = secousse = mortA = fete = 0; fini = false; eclat = -9; serie = 0; pression.clear(); if (garde) avance(garde.t, garde.part, 9);
}
const ecranX = (d, t) => d.x * u - t * S * u * (d.loin ? .13 : .26);
let maintenant = 0;
/** Une réussite : l'élément suivant du décor se lève, et le public grandit avec l'avancée. */
export function avance(t, part, n = 1) {
  const la = d => { const x = ecranX(d, t); return x > .2 * u && x < W - .3 * u; }; let k = 0;
  for (const loin of [0, 1]) for (const d of decor.filter(d => d.loin === loin && !d.up && la(d)).slice(0, n * (1 + Math.floor(W / (22 * u))))) { d.up = true; d.a = maintenant + k++ * .07; }
  const but = 1 + Math.round((foule.length - 1) * part), ordre = foule.map((f, i) => i).sort((a, b) => (a * .618 + .3) % 1 - (b * .618 + .3) % 1); ordre.slice(0, but).forEach((i, j) => { const f = foule[i]; if (!f.up) { f.up = true; f.a = maintenant + (n > 1 ? j * .04 : .1); } });
  for (const q of anges) if (!q.up && part >= q.at) { q.up = true; q.a = maintenant; }
}
export function replie() { for (const d of [...decor, ...foule, ...anges]) if (d.up) { d.up = false; d.a = maintenant; } }
const hauteur = (d, t) => d.up ? saute((t - d.a) / LEVE) : d.a ? 1 - lisse((t - d.a) / PLIE) : 0;

/* ---------- effets ---------- */
const bout = (x, y, vx, vy, c, r, v = 1, k = 0) => { if (bouts.length < 220) bouts.push({ x, y, vx, vy, c, r, v, v0: v, k, a: Math.random() * TAU, s: (Math.random() - .5) * 14 }); };
const ici = s => [px, gy - (real(s) + .5) * u];
export function effet(k, s, q) {
  const [x, y] = ici(s), sens = s.side ? 1 : -1;
  if (k === 'saut' || k === 'peau') { ecrase = -.24; for (let i = 0; i < (calme ? 0 : 5); i++) bout(x - .3 * u, y - sens * .5 * u, (-1 - Math.random() * 3) * u, sens * Math.random() * 2 * u, '#fff', (.06 + Math.random() * .09) * u, .4); if (k === 'peau') pression.set('p' + q.x, maintenant); }
  if (k === 'pose') { ecrase = .26; }
  if (k === 'pile') { eclat = maintenant; eclatX = y; if (!calme) for (let i = 0; i < 6; i++) { const a = TAU * i / 6; bout(x, y, Math.cos(a) * 6 * u, Math.sin(a) * 6 * u, ton.b, .1 * u, .38); } }
  if (k === 'cloche') pression.set('c' + q.x, maintenant);
  if (k === 'note' && !calme) for (let i = 0; i < 14; i++) { const a = Math.random() * TAU; bout(x + u, y, Math.cos(a) * (3 + Math.random() * 5) * u, Math.sin(a) * 6 * u, i % 2 ? '#ffd52e' : '#fff', .13 * u, .7, 1); }
  if (k === 'porte') { eclat = maintenant; eclatX = y; }
  if (k === 'mort') { mortA = maintenant; secousse = calme ? 0 : .35; restes = { x, y, vy: -13 * u, a: 0, side: s.side }; for (let i = 0; i < (calme ? 6 : 26); i++) { const a = Math.random() * TAU, v = (3 + Math.random() * 9) * u; bout(x, y, Math.cos(a) * v, Math.sin(a) * v - 3 * u, [ton.a, ton.b, ton.c, '#fff'][i % 4], (.12 + Math.random() * .16) * u, .9, 1); } }
}
export function fin() { fini = true; fete = 2.6; avance(w.beats, 1, 30); }
export const trace = p => { chemin = p; };
export const cadre = v => { sol = v; };

/* ---------- dessin ---------- */
const pose = (s, x, y, h = 1, sx = 1) => { if (h > .01) g.drawImage(s.c, x - s.w * sx / 2, y - s.h * h, s.w * sx, s.h * h); };
export function draw(s, t, sec, dt, part, opt = {}) {
  maintenant = sec; if (!w) return; const vise = H * (W > H ? .76 : sol); gy = gy == null ? vise : gy + (vise - gy) * Math.min(1, dt * 7);
  const X = x => px + (x - t) * S * u, Y = y => gy - y * u, bat = Math.exp(-(((t % 1) + 1) % 1) * 5), pair = Math.floor(t) & 1, vue0 = t - px / (S * u) - .5, vue1 = t + (W - px) / (S * u) + .5; g.setTransform(D, 0, 0, D, 0, 0);
  if (secousse > 0) { secousse -= dt; const a = Math.max(0, secousse) * .5 * u; g.translate(Math.sin(sec * 90) * a, Math.cos(sec * 77) * a); }
  // Ciel, rayons et grand disque qui monte avec l'avancée
  g.fillStyle = ton.ciel; g.fillRect(-20, -20, W + 40, H + 40); const dx = W * .68, dy = Y(2.6 + 5.4 * lisse(part)), dr = 2.35 * u * (1 + .035 * bat), rayon = Math.hypot(W, H), tourne = calme ? .2 : sec * .07;
  g.fillStyle = ton.rais; g.beginPath(); for (let i = 0; i < 11; i++) { const a = TAU * i / 11 + tourne; g.moveTo(dx, dy); g.lineTo(dx + Math.cos(a) * rayon, dy + Math.sin(a) * rayon); g.lineTo(dx + Math.cos(a + .285) * rayon, dy + Math.sin(a + .285) * rayon); } g.fill();
  const rond = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(dx, dy, r, 0, TAU); g.fill(); }; rond(dr, ENCRE); g.strokeStyle = '#ffffff1f'; g.lineWidth = Math.max(1, .035 * u); for (const k of [.62, .74, .86]) { g.beginPath(); g.arc(dx, dy, dr * k, 0, TAU); g.stroke(); }
  g.fillStyle = '#ffffff26'; for (const a of [0, Math.PI]) { g.beginPath(); g.moveTo(dx, dy); g.arc(dx, dy, dr * .96, a - .7 + (calme ? 0 : Math.sin(sec) * .12), a - .3 + (calme ? 0 : Math.sin(sec) * .12)); g.fill(); } rond(dr * .42, ton.b); rond(dr * .29, ton.a); rond(dr * .07, ton.c);
  for (const q of anges) if (q.k === 'ballon') { const h = hauteur(q, sec), sp = sprites.ballon; if (h > .01) g.drawImage(sp.c, W * q.x - sp.w / 2 + Math.sin(sec * .5 + q.x * 9) * .3 * u, Y(q.y * h - 2) - sp.h + Math.sin(sec * .9 + q.x * 5) * .15 * u, sp.w, sp.h); }
  // Collines et décor qui se dresse
  const colline = (haut, k, a, f, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-9, H); for (let x = -9; x <= W + 24; x += 24) { const z = x / u + t * S * k; g.lineTo(x, Y(haut + a * Math.sin(z * f) + a * .6 * Math.sin(z * f * 2.3 + 2))); } g.lineTo(W + 24, H); g.fill(); };
  const range = loin => { for (const d of decor) { if (d.loin !== loin) continue; const x = ecranX(d, t); if (x < -4 * u || x > W + 4 * u) continue; const h = hauteur(d, sec), sp = sprites[d.k + (loin ? '-loin' : '')]; if (h <= .01 || !sp) continue; const vif = d.up && !calme ? bat * ((d.i & 1) === pair ? 1 : -.5) : 0, y = loin ? Y(1.1) : gy + .15 * u; pose(sp, x, y, h * (1 + .035 * vif), 1 - .03 * vif); if (d.k === 'metronome' && h > .5) balancier(x, y, sp.h * h, t + d.i, loin); } };
  range(1); colline(1.5, .13, .35, .5, ton.loin); range(0);
  for (const q of anges) if (q.k === 'guirlande') { const h = hauteur(q, sec), sp = sprites.guirlande; if (h > .01) { const y = Y(q.y) - (1 - h) * Y(q.y - 3), ww = Math.max(W * 1.04, sp.w); g.drawImage(sp.c, W / 2 - ww / 2, y + (calme ? 0 : Math.sin(sec * 1.4 + q.y) * .06 * u), ww, sp.h); } }
  // Clavier du bas, clavier suspendu, tuyaux
  for (const c of w.cols) if (c.x1 > vue0 && c.x0 < vue1) tuyau(X(c.x0), X(c.x1), Y(c.h + .5 - FENTE), Y(c.h + .5 + FENTE), Y(VOUTE + 1.6));
  clavier(0, touches[0], vue0, vue1, X, Y, s, sec, bat, pair); for (const [a, b] of w.roofs) if (a - 3.5 < t && t < b + 3) { const k = saute((t - a + 3) / 1.6) * (1 - lisse((t - b - 1) / 1.4)); if (k > 0) { g.save(); g.translate(0, -(1 - k) * 9 * u); clavier(1, touches[1].filter(q => q.x1 > a - 1.6 && q.x0 < b + 1.6), vue0, vue1, X, Y, s, sec, bat, pair); g.restore(); } }
  for (const d of w.doors) if (d.x > vue0 && d.x < vue1) porte(X(d.x), Y(PLAFOND), gy, d.side, sec);
  // Obstacles et aides
  const objet = (sp, x, y, side, h = 1, r = 0) => { g.save(); g.translate(x, side ? Y(PLAFOND - y) : Y(y)); if (side) g.scale(1, -1); if (r) g.rotate(r); g.drawImage(sp.c, -sp.w / 2, -sp.h * h, sp.w, sp.h * h); g.restore(); };
  for (const q of w.tri) if (q.x > vue0 && q.x < vue1) objet(jeu.triangle, X(q.x), q.h - .06, q.side);
  for (const q of w.pads) if (q.x > vue0 && q.x < vue1) { const k = sec - (pression.get('p' + q.x) ?? -9); objet(jeu.timbale, X(q.x) + .1 * u, q.h - .1, q.side, k < .3 ? .6 + k * 1.4 : 1); }
  if (chemin) { g.fillStyle = '#fff'; g.strokeStyle = ENCRE; g.lineWidth = .05 * u; for (const [x, y] of chemin) if (x > t + .12 && x < vue1) { g.beginPath(); g.arc(X(x), Y(y + .5), .1 * u, 0, TAU); g.fill(); g.stroke(); } }
  for (const q of w.bells) if (q.x > vue0 && q.x < vue1) { const k = sec - (pression.get('c' + q.x) ?? -9), pres = cl(1 - Math.abs(q.x - t) * 2.2); g.strokeStyle = '#fff'; g.lineWidth = .09 * u; g.globalAlpha = .85; g.beginPath(); g.arc(X(q.x), q.side ? Y(PLAFOND - q.y) : Y(q.y), (k < .4 ? .8 + k * 4 : 1.05 - .25 * pres + .08 * bat) * u, 0, TAU); if (k < .4) g.globalAlpha = 1 - k / .4; g.stroke(); g.globalAlpha = 1; objet(jeu.cloche, X(q.x), q.y - .62, q.side, 1, k < .8 ? Math.sin(k * 26) * .5 * (1 - k / .8) : Math.sin(sec * 3 + q.x) * .1); }
  w.stars.forEach((q, i) => { if (q.x > vue0 && q.x < vue1 && !s.star.includes(i)) { g.save(); const y = (w.cols.some(c => c.x0 <= q.x && c.x1 > q.x) ? q.y + .5 : q.y); g.translate(X(q.x), (q.side ? Y(PLAFOND - y) : Y(y)) + Math.sin(sec * 4) * .1 * u); if (opt.prises?.includes(i)) g.globalAlpha = .4; g.scale(1 + .1 * bat, 1 + .1 * bat); g.drawImage(jeu.note.c, -jeu.note.w / 2, -jeu.note.h / 2, jeu.note.w, jeu.note.h); g.restore(); } });
  // Le coureur
  if (!s.dead) heros(s, t, sec, dt); else if (restes) { restes.vy += 42 * u * dt; restes.y += restes.vy * dt; restes.x -= 1.5 * u * dt; restes.a += 9 * dt; g.save(); g.translate(restes.x, restes.y); g.rotate(restes.a); g.drawImage(tenue.aie.c, -tenue.aie.w / 2, -tenue.aie.h / 2, tenue.aie.w, tenue.aie.h); g.restore(); }
  { const k = (sec - eclat) / .32; if (k >= 0 && k < 1) { g.strokeStyle = '#fff'; g.globalAlpha = 1 - k; g.lineWidth = .16 * u * (1 - k) + 1; g.beginPath(); g.arc(px, eclatX, (.7 + k * 1.3) * u, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
  // Public, puis confettis
  const pas = W / foule.length, place = H - gy > 5.4 * u, bas = H + .52 * u; if (place) foule.forEach((f, i) => { const h = f.up ? saute((sec - f.a) / .5) : f.a ? 1 - lisse((sec - f.a) / PLIE) : 0; if (h <= .01) return; const sp = sprites['tete' + f.k], vif = calme ? 0 : (fini ? Math.abs(Math.sin(sec * 9 + i)) * .7 : bat * ((i & 1) === pair ? .32 : .06)), y = bas + (i % 2 ? .5 * u : 0) + sp.h * (1 - h) - vif * u; g.drawImage(sp.c, pas * (i + .5) - sp.w / 2, y - sp.h * .94, sp.w, sp.h); });
  if (fete > 0) { fete -= dt; if (!calme) for (let i = 0; i < 4; i++) bout(Math.random() * W, -10, (Math.random() - .5) * 3 * u, (3 + Math.random() * 4) * u, [ton.a, ton.b, ton.c, '#fff'][i], (.13 + Math.random() * .14) * u, 2.6, 2); }
  bouts = bouts.filter(b => (b.v -= dt) > 0); for (const b of bouts) { if (b.k !== 2) b.vy += (b.k ? 22 : 5) * u * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.s * dt; g.globalAlpha = Math.min(1, b.v / b.v0 * 2); g.fillStyle = b.c; if (b.k) { g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillRect(-b.r, -b.r * .6 * Math.cos(b.a * 1.7), b.r * 2, b.r * 1.2 * Math.cos(b.a * 1.7)); g.restore(); } else { g.beginPath(); g.arc(b.x, b.y, b.r * b.v / b.v0, 0, TAU); g.fill(); } } g.globalAlpha = 1;
}
function balancier(x, y, h, t, loin) { g.save(); g.translate(x, y - h * .16); g.rotate(calme ? .2 : Math.sin(t * Math.PI) * .42); g.strokeStyle = loin ? ton.loin : ENCRE; g.lineWidth = h * .018; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h * .74); g.stroke(); g.fillStyle = loin ? ton.loin : ton.b; g.fillRect(-h * .055, -h * .58, h * .11, h * .09); g.restore(); }
function clavier(side, L, a, b, X, Y, s, sec, bat, pair) {
  const k = side ? -1 : 1, base = side ? Y(PLAFOND) : gy, long = 3.1 * u, bord = Math.max(1.5, .06 * u), y = (h, d = 0) => base - k * (h * u) + k * d; g.save(); g.beginPath(); const bas = base + k * long;
  let i0 = 0, i1 = L.length - 1; while (i0 < L.length && L[i0].x1 < a) i0++; while (i1 > i0 && L[i1].x0 > b) i1--; if (i0 >= L.length || L[i1].x0 > b) return g.restore(); const g0 = X(L[i0].x0), g1 = X(L[i1].x1);
  const rect = (x, y0, w2, y1, c) => { g.fillStyle = c; g.fillRect(x, Math.min(y0, y1), w2, Math.abs(y1 - y0)); };
  if (side) { g.strokeStyle = ton.c; g.lineWidth = .1 * u; for (let x = Math.ceil(L[i0].x0); x <= L[i1].x1; x += 1) if (x % 2 === 0) { g.beginPath(); g.moveTo(X(x), bas); g.lineTo(X(x), -20); g.stroke(); } }
  rect(g0, base + k * .22 * u, g1 - g0, bas, ENCRE);
  for (let i = i0; i <= i1; i++) {
    const q = L[i], x = X(q.x0), ww = X(q.x1) - x, dessus = s.side === side && s.ground && s.t >= q.x0 && s.t < q.x1, e = dessus ? .1 * u : 0, haut = y(q.h, e); rect(x, haut, ww, bas, ENCRE); rect(x + bord / 2, haut + k * bord, ww - bord, bas - k * bord, q.cue ? ton.a : dessus ? ton.b : '#fffaf0'); rect(x + bord / 2, bas - k * .28 * u, ww - bord, bas - k * bord, 'rgba(28,18,48,.16)');
    if (q.cue) rect(x + bord / 2, haut + k * bord, ww - bord, haut + k * .22 * u, '#ffffff99');
  }
  for (let i = i0; i <= i1; i++) { const q = L[i]; if (q.noir) { const x = X(q.x1), r = .29 * u; rect(x - r, y(q.h, bord), r * 2, y(q.h, 1.75 * u), ENCRE); rect(x - r * .55, y(q.h, .16 * u), r * .5, y(q.h, 1.45 * u), '#4a3d6b'); } }
  // Le meuble et ses ampoules, qui s'allument une sur deux
  if (side) { rect(g0, bas, g1 - g0, bas + k * .55 * u, ton.a); rect(g0, bas, g1 - g0, bas + k * .12 * u, ENCRE); }
  else { rect(-20, bas, W + 40, H + 20, ton.pres); rect(-20, bas, W + 40, bas + .62 * u, ton.a); rect(-20, bas, W + 40, bas + .12 * u, ENCRE); rect(-20, bas + .62 * u, W + 40, bas + .72 * u, 'rgba(28,18,48,.35)'); }
  for (let i = Math.floor(Math.max(a, L[i0].x0) * S); i < Math.min(b, L[i1].x1) * S; i++) { const on = (i & 1) === pair; g.fillStyle = on ? '#fff' : ton.b; g.globalAlpha = on ? .6 + .4 * bat : .75; g.beginPath(); g.arc(X((i + .5) / S), bas + k * .37 * u, (.12 + (on ? .05 * bat : 0)) * u, 0, TAU); g.fill(); } g.globalAlpha = 1; g.restore();
}
function tuyau(x0, x1, bas, haut, top) {
  const n = 2, l = (x1 - x0) / n, b = .07 * u; for (let i = 0; i < n; i++) for (const [ya, yb, d] of [[bas, gy + .3 * u, 1], [haut, Math.min(-20, top), -1]]) { if ((yb - ya) * d <= 0) continue; const x = x0 + i * l, y = Math.min(ya, yb), h = Math.abs(yb - ya); g.fillStyle = ENCRE; g.fillRect(x, y, l, h); g.fillStyle = i ? '#f2b01e' : '#ffcf33'; g.fillRect(x + b / 2, y + (d > 0 ? b : 0), l - b, h - b); g.fillStyle = '#fff2b8'; g.fillRect(x + l * .2, y + b, l * .14, h - b * 2); g.fillStyle = '#c97a12'; g.fillRect(x + l * .74, y + b, l * .17, h - b * 2); g.fillStyle = ENCRE; g.beginPath(); g.ellipse(x + l / 2, ya + d * .62 * u, l * .26, .2 * u, 0, 0, TAU); g.fill(); }
}
function porte(x, haut, bas, side, sec) { const l = .5 * u; g.save(); g.fillStyle = ENCRE; g.fillRect(x - l - .1 * u, haut, 2 * l + .2 * u, bas - haut); g.beginPath(); g.rect(x - l, haut, 2 * l, bas - haut); g.clip(); g.fillStyle = ton.b; g.fillRect(x - l, haut, 2 * l, bas - haut); g.strokeStyle = '#fff'; g.lineWidth = .3 * u; const d = side ? -1 : 1, o = (calme ? 0 : sec * 3 * u) % (1.1 * u); for (let y = haut - 2 * u; y < bas + 2 * u; y += 1.1 * u) { const c = y + d * o; g.beginPath(); g.moveTo(x - l, c - d * .45 * u); g.lineTo(x, c); g.lineTo(x + l, c - d * .45 * u); g.stroke(); } g.restore(); }
function heros(s, t, sec, dt) {
  const [x, y] = ici(s), k = s.side ? -1 : 1; if (s.fly) angle += (cl(-s.vy * .09, -.5, .5) - angle) * Math.min(1, dt * 14); else if (s.ground) angle = Math.abs(angle) > .02 && angle < TAU * .96 && angle > .5 ? angle + dt * 22 : 0; else if (s.vy !== 0) angle = Math.min(TAU, angle + dt * m.bpm / 60 / AIR * TAU * (s.vy > 11 ? .5 : 1));
  if (s.ground && angle >= TAU * .96) angle = 0; ecrase *= Math.exp(-dt * 13); const court = s.ground && !s.done, bond = court ? Math.abs(Math.sin(t * TAU)) * .06 * u : 0, sp = tenue[s.done || fini ? 'joie' : s.ground || s.fly ? 'court' : 'saut']; if (!sp) return;
  g.save(); g.translate(x, y); g.scale(1, k); if (s.ground) { g.fillStyle = ENCRE; for (const i of [0, 1]) { const a = t * TAU * 1.5 + i * Math.PI, fx = Math.cos(a) * .24 * u, fy = .5 * u - Math.max(0, Math.sin(a)) * .2 * u; g.fillRect(fx * .6 - .06 * u, .2 * u, .12 * u, fy - .2 * u); g.beginPath(); g.ellipse(fx + .07 * u, fy - .06 * u, .2 * u, .11 * u, 0, 0, TAU); g.fill(); } }
  g.translate(0, -bond - (s.ground ? .1 * u : 0) + ecrase * .3 * u); g.rotate(angle); g.scale(1 + ecrase, 1 - ecrase); g.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
  if (s.fly) { vole = 1; const a = Math.abs(Math.sin(sec * 26)); g.fillStyle = ENCRE; g.fillRect(-.05 * u, -.95 * u, .1 * u, .5 * u); g.beginPath(); g.ellipse(0, -.95 * u, (.35 + .55 * a) * u, .13 * u, 0, 0, TAU); g.fill(); g.fillStyle = '#ffcf33'; g.beginPath(); g.ellipse(0, -.97 * u, (.28 + .52 * a) * u, .07 * u, 0, 0, TAU); g.fill(); } g.restore();
}
