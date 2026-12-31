// Tout le dessin : ciel, quartier, tour, grue, éclats. L'état du jeu est dans S, rempli par main.js.
import { H, SOCLE } from './regles.js';
import { QUARTIERS, VOYAGEURS } from './quartiers.js';
import { etage, boutique, pignon, element, FENETRES, GRUE, HABITANTS, PARAPLUIE, FANION } from './dessins.js';
export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = document.getElementById('jeu'), g = cv.getContext('2d');
export const S = { q: QUARTIERS[0], t: null, vues: [], styles: [], oiseaux: [], chute: null, bascule: null, corps: [], habitants: [], paras: [], eclats: [], mots: [], decor: [], toit: null, record: 0, cam: 0, camX: 0, z: 1, camVise: 0, xVise: 0, zVise: 1, temps: 0, choc: 0, secousse: 0, roule: 0, fete: 0, titre: 'Pignon sur Rue' };
let W = 0, HH = 0, D = 1, U = 100, gy = 0, X0 = 0;   // X0 : abscisse à l'écran du pied de la tour
export const AILE = .95;   // hauteur de la charge au-dessus de la tour

/* ---------- images ---------- */
const imgs = new Map();
/** Image d'un dessin SVG, à la largeur voulue en pixels. Renvoie null tant qu'elle n'est pas prête. */
function img(key, make, w) {
  const e = imgs.get(key); if (e) return e.c;
  const n = { c: null }; imgs.set(key, n);
  const s = make(), [, , a, b] = s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), pw = Math.max(2, Math.ceil(w * D)), ph = Math.max(2, Math.ceil(w * b / a * D)), im = new Image(pw, ph);
  n.p = new Promise(ok => { im.onload = () => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; c.getContext('2d').drawImage(im, 0, 0, pw, ph); n.c = c; ok(); }; im.onerror = ok; });
  im.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', `<svg width="${pw}" height="${ph}" `)); return null;
}
const N = () => S.q.nuit || 0;
/** Style du i-ème étage : [genre, couleurs], toujours varié d'un étage à l'autre. */
export const style = (i, k) => k ? [k, 0] : [(i * 5 + (i / 6 | 0) * 2) % 6, (i + (i / 6 | 0)) % 6];
const imEtage = ([v, c]) => img(`e${S.q.id}${v}${c}`, () => etage(v, S.q.f[c], N()), U * 1.12);
const imBase = () => img('b' + S.q.id, () => boutique(S.q.f[1], N()), U * 1.36);
const imToit = c => img(`t${S.q.id}${c}`, () => pignon(c % 2, S.q.f[c], N()), U * 1.12);
const imDecor = (k, o, w) => img(`d${S.q.id}${k}${o?.v ?? ''}${o ? S.q.decor.findIndex(d => d[4] === o) : ''}`, () => element(k, S.q, o).svg, w);
const imTete = i => img('h' + i, () => HABITANTS[i], U * .24), imPara = i => img('p' + i, () => PARAPLUIE[i], U * .5);
const imCorps = () => img('gc', () => GRUE.corps, U * 1.1), imAile = () => img('ga', () => GRUE.aile, U * 104 / 190 * 1.1);
/** Prépare tout ce que le quartier montre au début. */
export function prepare() {
  imBase(); imCorps(); imAile(); for (let i = 1; i < 13; i++) imEtage(style(i)); for (const k of ['gel', 'temple', 'triple']) imEtage([k, 0]); for (let i = 0; i < 6; i++) imToit(i);
  HABITANTS.forEach((_, i) => imTete(i)); PARAPLUIE.forEach((_, i) => imPara(i)); S.q.decor.forEach(([k, , h, , o]) => { const e = element(k, S.q, o); imDecor(k, o, h * e.w / e.h * U); });
  return Promise.all([...imgs.values()].map(e => e.p));
}

/* ---------- taille ---------- */
export function taille() {
  const r = cv.getBoundingClientRect(), pn = document.getElementById('panneau').getBoundingClientRect(), cote = pn.top < 20, pan = cote ? 0 : pn.height,   // téléphone couché : panneau sur le côté
    d = Math.min(3, devicePixelRatio || 1);
  if (r.width === W && r.height === HH && d === D && gy === r.height - pan - 16) return false;
  W = r.width; HH = r.height; D = d; cv.width = W * D; cv.height = HH * D; gy = HH - pan - 16; haut = document.querySelector('header').getBoundingClientRect().bottom + (cote ? 4 : 80);
  U = Math.min(W * .355, (gy - haut) / 3.55, 230); imgs.clear(); return true;
}
let haut = 130;
export const sommet = n => SOCLE + n * H;
export const cadre = n => { S.camVise = Math.max(0, sommet(n) + 2.5 - (gy - haut) / U); S.zVise = 1; S.xVise = S.t?.xs.at(-1) || 0; };
/** Recule pour montrer toute la maison finie. */
export const recule = n => { S.camVise = 0; S.xVise = S.t ? (Math.min(...S.t.xs) + Math.max(...S.t.xs)) / 2 : 0; S.zVise = Math.min(1, (gy - haut - 6) / ((sommet(n) + 1.35) * U), W / ((S.t ? Math.max(...S.t.xs) - Math.min(...S.t.xs) : 0) + 1.6) / U); };
export const bord = () => W / 2 / U;   // demi-largeur de l'écran, en étages

/* ---------- décor ---------- */
export function leve(n, tout) {
  const total = Math.min(n + 1, S.q.decor.length);
  while (S.decor.filter(d => !d.ciel).length < total) { const i = S.decor.length, [k, x, h, p, o = {}] = S.q.decor[i], e = element(k, S.q, o); S.decor.push({ k, o: S.q.decor[i][4], x: x * Math.max(1, Math.min(1.25, bord() / 1.41)), y: o.y || 0, h, p, w: h * e.w / e.h, a: tout ? 1 : 0, d: tout ? 0 : .25 + (n ? 0 : i * .1), haut: !!o.y }); }
  for (let m = 6; m <= n; m += 2) { const i = m / 2 - 3; if (S.decor.some(d => d.ciel === i + 1)) continue; const [k, h] = VOYAGEURS[i % VOYAGEURS.length], e = element(k, S.q), w = h * e.w / e.h, c = Math.max(0, sommet(m) + 2.5 - (gy - haut) / U), s = i % 2 ? 1 : -1; S.decor.push({ k, ciel: i + 1, x: s * (Math.min(bord(), 2.2) - w * (.12 + .3 * (i * .37 % 1))), y: c * .55 + (gy - haut) / U * (.5 + .28 * (i * .61 % 1)), h, p: .55, w, a: tout ? 1 : 0, d: tout ? 0 : .2, s }); }
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mele = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const astres = Array.from({ length: 70 }, (_, i) => [(i * .61803) % 1, (i * .7548) % 1, .6 + (i * .31 % 1) * 1.300]);
let ciel, cielK = '';
function fond() {
  const [b, m, h] = S.q.ciel, a = Math.min(1, S.cam / 9), n = Math.max(0, Math.min(1, (S.cam - 7) / 12)), k = S.q.id + a.toFixed(2) + n.toFixed(2) + HH;
  if (k !== cielK) { cielK = k; ciel = g.createLinearGradient(0, 0, 0, gy); const f = (x, y, z) => mele(mele(x, y, a), z, n); ciel.addColorStop(0, f(h, mele(h, '#1c1c52', .35), '#12123a')); ciel.addColorStop(.62, f(m, h, '#2b2767')); ciel.addColorStop(1, f(b, m, '#54439a')); }
  g.fillStyle = ciel; g.fillRect(0, 0, W, HH);
  const e = Math.max(n, S.q.nuit ? .75 : 0); if (e > .05) { g.fillStyle = '#fff6d6'; for (const [x, y, r] of astres) { g.globalAlpha = e * (.45 + .4 * Math.sin(S.temps * 1.5 + x * 40)); g.fillRect(x * W, y * gy * (S.q.nuit && !n ? .6 : 1), r * 1.6, r * 1.6); } g.globalAlpha = 1; }
}
const TOITS = [[.42, .7, 0], [.34, .92, 1], [.5, .62, 2], [.3, 1.12, 0], [.4, .8, 1], [.26, 1.4, 3], [.46, .66, 0], [.36, .98, 2]];
function lointain() {   // toits de la ville, au loin
  const u = U * S.z, y = gy + S.cam * .5 * u; if (y - 1.8 * u > gy) return; g.fillStyle = S.q.loin; g.beginPath(); let x = W / 2 - Math.ceil(W / 2 / u / 3.04) * 3.04 * u, i = 0;
  while (x < W) { const [w, h, k] = TOITS[i++ % 8], a = w * u, t = y - h * u, p = a / 2; g.moveTo(x, y); g.lineTo(x, t); if (k === 0) { g.lineTo(x + a * .2, t); g.lineTo(x + a * .2, t - a * .2); g.lineTo(x + a * .4, t - a * .2); g.lineTo(x + a * .4, t - a * .4); g.lineTo(x + a * .6, t - a * .4); g.lineTo(x + a * .6, t - a * .2); g.lineTo(x + a * .8, t - a * .2); g.lineTo(x + a * .8, t); } else if (k === 1) g.lineTo(x + p, t - p); else if (k === 2) g.quadraticCurveTo(x + p, t - a * .7, x + a, t); else { g.lineTo(x + p, t - a * 1.8); } g.lineTo(x + a, t); g.lineTo(x + a, y); g.closePath(); x += a + 1; }
  g.fill(); g.fillRect(0, y - .3 * u, W, HH);
}
function sol() {
  const u = U * S.z, y = gy + S.cam * u; if (y > HH) return; const [a, b, c] = S.q.sol;
  if (S.q.eau) { g.fillStyle = S.q.eau[0]; g.fillRect(0, y - .3 * u + 1, W, .3 * u); g.fillStyle = S.q.eau[1]; for (let i = 0; i < 9; i++) { const w = (.12 + i % 3 * .09) * u, x = ((i * .137 * W * 1.8 + Math.sin(S.temps * .7 + i) * 9) % (W + 60)) - 30; g.fillRect(x, y - (.06 + i % 4 * .055) * u, w, 2.5); } }
  g.fillStyle = a; g.fillRect(0, y, W, HH); g.fillStyle = b; g.fillRect(0, y + 9, W, HH); g.fillStyle = c; for (let r = 0; r < 3; r++) for (let x = (r % 2) * 17 - 20; x < W; x += 34) g.fillRect(x, y + 14 + r * 12, 28, 2);
}
const ressort = (a, k = 6.5, f = 10.5) => a >= 1.2 ? 1 : 1 - Math.exp(-k * a) * Math.cos(f * a);
function decor(dt) {
  const u = U * S.z, vus = [...S.decor].sort((a, b) => a.p - b.p);
  for (const d of vus) {
    if (d.d > 0) d.d -= dt; else if (d.a < 1.2) d.a += dt * (calme ? 9 : 1.15);
    const c = imDecor(d.k, d.o, d.w * U); if (!c || d.d > 0) continue;
    const y = gy - (d.y - S.cam * d.p) * u, w = d.w * u, h = d.h * u; if (y - h > HH || y < -h) continue;
    const e = ressort(d.a), b = calme ? 0 : Math.sin(S.temps * 1.1 + d.x * 5);
    g.save();
    if (d.ciel) { g.translate(W / 2 + d.x * u + (1 - e) * d.s * 2.5 * u + b * 5, y + b * 4); g.rotate(b * .03); g.drawImage(c, -w / 2, -h, w, h); }
    else if (d.haut) { const l = Math.max(1, W / w / 1.02); g.translate(W / 2, y - (1 - e) * 2 * u); g.scale(l, 1); g.drawImage(c, -w / 2, -h, w, h); }
    else { g.translate(W / 2 + (d.x - S.camX * d.p) * u, y + 2); g.transform(1, 0, b * .012, 1, 0, 0); g.scale(1, Math.max(.001, e)); g.drawImage(c, -w / 2, -h, w, h); }
    g.restore();
  }
}

/* ---------- la tour ---------- */
/** Déport de l'étage i dû au balancement de la tour. */
export const vent = i => S.roule * (i / Math.max(1, S.t?.n || 1)) ** 1.6;
const lieu = i => [S.vues[i] + vent(i), i ? SOCLE + (i - 1) * H : 0];
function tete(k, x, y, w, h, out) {   // un habitant derrière sa fenêtre, coupé par l'appui
  const c = imTete(k); if (!c || out <= 0) return; const s = Math.min(w * 1.15, h * .95); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(c, x + w / 2 - s / 2, y + h - s * 1.02 * Math.min(1.1, out), s, s * 1.1); g.restore();
}
function unEtage(c, i, v) {   // dessine l'étage centré en (0, 0) = milieu du bas, à l'échelle U
  if (c) g.drawImage(c, -.56 * U, -.64 * U, 1.12 * U, .66 * U);
  for (const p of S.habitants) if (p.i === i) { const f = FENETRES[v]?.[p.f]; if (f) tete(p.k, (f[0] / 100 - .5) * U, (f[1] / 100 - .62) * U, f[2] / 100 * U, f[3] / 100 * U, ressort(p.a, 5, 8)); }
}
function base() {
  const c = imBase(); if (c) g.drawImage(c, -.68 * U, -.88 * U, 1.36 * U, .92 * U);
  g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${U * .118}px Gorditas,Georgia,serif`; g.fillText(S.titre, 0, -.692 * U, U * 1.08);
  for (const p of S.habitants) if (p.i === 0) tete(p.k, -.02 * U, -.56 * U, .4 * U, .36 * U, ressort(p.a, 5, 8));
}
function pieces(i) { i ? unEtage(imEtage(S.styles[i]), i, S.styles[i][0]) : base(); }
function tour() {
  const u = U * S.z, n = S.vues.length - 1;
  for (let i = 0; i <= n; i++) {
    if (S.bascule && i > S.bascule.j) continue;
    const [x, y] = lieu(i), Y = gy - (y - S.cam) * u; if (Y < -10 || Y - u > HH) continue;
    const q = S.choc * Math.max(0, 1 - (n - i) * .28); g.save(); g.translate(X0 + x * u, Y); g.rotate(S.roule * .05 * (i / Math.max(1, n))); g.scale(S.z * (1 + q * .05), S.z * (1 - q * .07)); pieces(i); g.restore();
  }
  if (S.bascule) { const b = S.bascule; g.save(); g.translate(X0 + b.x * u, gy - (b.y - S.cam) * u); g.rotate(b.a * b.s); for (let i = b.j + 1; i <= n; i++) { const [x, y] = lieu(i); g.save(); g.translate((x - b.x) * u, -(y - b.y) * u); g.scale(S.z, S.z); pieces(i); g.restore(); } g.restore(); }
  for (const c of S.corps) { g.save(); g.translate(X0 + c.x * u, gy - (c.y - S.cam) * u); g.rotate(c.r); g.translate(0, H / 2 * u); g.scale(S.z, S.z); unEtage(imEtage(c.v), -1, c.v[0]); g.restore(); }
  if (S.toit?.pose) dessineToit(S.vues[n] + vent(n), sommet(n), 0);
}
function dessineToit(x, y, r) {
  const u = U * S.z, c = imToit(S.toit.c), q = S.toit.pose ? S.choc : 0; g.save(); g.translate(X0 + x * u, gy - (y - S.cam) * u); g.rotate(r); g.scale(S.z * (1 + q * .05), S.z * (1 - q * .07)); if (c) g.drawImage(c, -.56 * U, -1.26 * U, 1.12 * U, 1.3 * U);
  if (S.fete > .3) { const e = Math.min(1, (S.fete - .3) * 2.5), t = S.temps * 7; g.fillStyle = FANION; g.beginPath(); g.moveTo(0, -1.2 * U); const w = .42 * U * e; for (let i = 0; i <= 8; i++) g.lineTo(w * i / 8, (-1.2 + Math.sin(t - i * .8) * .018 * i / 4) * U); for (let i = 8; i >= 0; i--) g.lineTo(w * i / 8 * (i === 8 ? 1 : 1), (-.96 + Math.sin(t - i * .8) * .018 * i / 4) * U); g.fill(); g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(w * .5, (-1.08 + Math.sin(t - 3) * .015) * U, .06 * U * e, 0, 7); g.fill(); }
  g.restore();
}

/* ---------- la grue ---------- */
function grue(o) {
  const u = U * S.z, s = u * 1.1 / 190, Y = gy - (o.y - S.cam) * u, X = X0 + o.x * u, r = Math.max(-.16, Math.min(.16, -(o.vx || 0) * .035));
  const charge = o.charge, th = charge === 'toit' ? .92 : H, px = X + r * u * .5, py = Y - (th + .25) * u;   // pattes
  if (charge) {
    g.strokeStyle = '#2b2740'; g.lineWidth = Math.max(1.5, u * .016); g.beginPath();
    for (const q of charge === 'toit' ? [0] : [-.44, .44]) { const cx = q * u, cy = -th * u, c = Math.cos(r), n = Math.sin(r); g.moveTo(px, py); g.lineTo(X + cx * c - cy * n, Y + cx * n + cy * c); } g.stroke();
    if (charge === 'toit') dessineToit(o.x, o.y, r); else { g.save(); g.translate(X, Y); g.rotate(r); g.scale(S.z, S.z); unEtage(imEtage(charge), -1, charge[0]); g.restore(); }
  }
  const c = imCorps(), a = imAile(); if (!c || !a) return; const bat = Math.sin(S.temps * (o.sort ? 17 : 11) + (o.d || 0)); o.face += ((o.vx > .15 ? 1 : o.vx < -.15 ? -1 : Math.sign(o.face) || 1) - o.face) * .16;
  g.save(); g.translate(px - 4 * s * o.face, py - 51 * s + bat * 2.500); g.scale(o.face || .01, 1);
  const w = (y, k) => { g.save(); g.translate(-2 * s, -8 * s); g.transform(1, 0, -.35 * bat * k, -bat * 1.250 + .1, 0, 0); g.drawImage(a, -78 * s, -14 * s, 104 * s, 40 * s); g.restore(); };
  g.globalAlpha = .75; w(0, .6); g.globalAlpha = 1; g.drawImage(c, -90 * s, -74 * s, 190 * s, 136 * s); w(0, 1); g.restore();
}

/* ---------- éclats ---------- */
const pousse = p => { if (S.eclats.length < 220 && !calme) S.eclats.push(p); };
const al = (a, b) => a + Math.random() * (b - a);
export function poussiere(x, y, n = 8, large = .5) { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; pousse({ t: 0, d: al(.35, .7), x: x + s * large * al(.8, 1), y, vx: s * al(.3, 1.3), vy: al(.05, .6), r: al(.03, .1), c: S.q.neige ? '#ffffff' : '#f3e2c8', k: 'rond' }); } }
export function gravats(x, y, n, c) { for (let i = 0; i < n; i++) pousse({ t: 0, d: al(.8, 1.5), x: x + al(-.4, .4), y: y + al(0, .4), vx: al(-1.8, 1.8), vy: al(1, 3.8), g: 8, r: al(.03, .07), a: al(0, 6), va: al(-9, 9), c: c[i % c.length], k: 'brique' }); }
export function confettis(x, y, n) { const c = ['#d6402b', '#ffc53a', '#2f66b0', '#fffaf0', '#3f8f4c']; for (let i = 0; i < n; i++) pousse({ t: 0, d: al(1.6, 3), x, y, vx: al(-2.4, 2.4) / S.zVise, vy: al(1, 4.5) / S.zVise, g: 3.4 / S.zVise, f: 1.3, r: al(.035, .06) / S.zVise, a: al(0, 6), va: al(-8, 8), c: c[i % 5], k: 'papier' }); }
export function etincelles(x, y) { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; pousse({ t: 0, d: .5, x: x + Math.cos(a) * .55, y: y + Math.sin(a) * .08, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * .8 + .5, g: 1, r: .035, a, va: 3, c: i % 2 ? '#ffc53a' : '#fffaf0', k: 'papier' }); } }
export const mot = (txt, x, y, c = '#fffaf0', s = .26) => S.mots.push({ txt, x, y, c, s, t: 0 });
function eclats(dt) {
  const u = U * S.z; S.eclats = S.eclats.filter(p => (p.t += dt) < p.d);
  for (const p of S.eclats) { p.vy -= (p.g || 0) * dt; if (p.f) { p.vx *= 1 - p.f * dt; p.vy *= 1 - p.f * dt * .6; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.g > 5 && p.y < .02 && p.vy < 0) { p.y = .02; p.vy *= -.3; p.vx *= .5; p.va *= .3; } const x = X0 + p.x * u, y = gy - (p.y - S.cam) * u, q = p.t / p.d; g.globalAlpha = Math.min(1, (1 - q) * 2.500) * (p.k === 'rond' ? .8 : 1); g.fillStyle = p.c; if (p.k === 'rond') { g.beginPath(); g.arc(x, y, p.r * u * (.6 + q * 1.3), 0, 7); g.fill(); } else { p.a += p.va * dt; g.save(); g.translate(x, y); g.rotate(p.a); g.scale(1, p.k === 'papier' ? Math.cos(p.t * 9 + p.a) || .1 : .6); g.fillRect(-p.r * u, -p.r * u, p.r * 2 * u, p.r * 2 * u); g.restore(); } } g.globalAlpha = 1;
  S.mots = S.mots.filter(m => (m.t += dt) < 1.05); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const m of S.mots) { const e = ressort(m.t * 1.6, 6, 11), y = gy - (m.y - S.cam) * u - m.t * 22; g.save(); g.globalAlpha = Math.min(1, (1.05 - m.t) * 4); g.translate(X0 + m.x * u, y); g.rotate(-.06); g.scale(e, e); g.font = `700 ${m.s * U}px Gorditas,Georgia,serif`; g.lineWidth = U * .06; g.strokeStyle = '#143c80'; g.strokeText(m.txt, 0, 0); g.fillStyle = m.c; g.fillText(m.txt, 0, 0); g.restore(); }
}
function paras(dt) {
  const u = U * S.z; S.paras = S.paras.filter(p => p.y > -.6 || p.pose < 3);
  for (const p of S.paras) { p.t += dt; if (p.y > 0) { p.y = Math.max(0, p.y - p.v * dt * Math.min(1, p.t * 2)); } else p.pose = Math.min(2.9, p.pose + dt); const x = X0 + (p.x + Math.sin(p.t * 1.7 + p.k) * .12) * u, y = gy - (p.y - S.cam) * u, s = .3 * u, o = Math.min(1, p.t * 4), c = imPara(p.c), h = imTete(p.k); g.save(); g.translate(x, y); g.rotate(Math.sin(p.t * 1.7 + p.k) * .16 * (p.pose ? 0 : 1)); if (c && p.pose < .3) g.drawImage(c, -.27 * u * o, -.72 * u, .54 * u * o, .54 * u); if (h) g.drawImage(h, -s / 2, -s, s, s * 1.1); g.restore(); }
}
function flocons() { if (!S.q.neige || calme) return; g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const v = 24 + i % 5 * 11, x = (i * 97.3 + Math.sin(S.temps * .8 + i) * 22) % W, y = (i * 61.7 + S.temps * v + S.cam * U * .8) % gy; g.globalAlpha = .85; g.beginPath(); g.arc((x + W) % W, y, 1.4 + i % 3, 0, 7); g.fill(); } g.globalAlpha = 1; }
function rafale(dt) {   // un coup de vent emporte l'étage
  const v = S.rafale; if (!v) return; v.t += dt; if (v.t > .9) { S.rafale = null; return; } const u = U * S.z, y0 = gy - (sommet(S.t.n) + .7 - S.cam) * u; g.strokeStyle = '#fffaf0'; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const q = v.t * 2.6 - i * .09; if (q < 0 || q > 1.7) continue; const l = (.7 + i % 3 * .3) * u, x = W / 2 + v.s * (-1.6 + q * 2.4) * u, y = y0 + (i - 2.5) * .2 * u; g.globalAlpha = .9 * Math.min(1, (1.7 - q) * 2); g.lineWidth = Math.max(2.5, u * .03); g.beginPath(); g.moveTo(x - v.s * l, y); g.quadraticCurveTo(x - v.s * l * .4, y - .1 * u, x, y); if (i % 2) g.arc(x, y - .09 * u, .09 * u, Math.PI / 2, v.s > 0 ? -Math.PI : 2 * Math.PI, v.s > 0); g.stroke(); } g.globalAlpha = 1;
}
function record() {
  if (!S.record || !S.t || S.t.n >= S.record || S.zVise < 1) return; const y = gy - (sommet(S.record) - S.cam) * U; if (y < haut - 40) return;
  g.font = `900 16px Overlock,sans-serif`; const t = `Record : ${S.record}`, w = g.measureText(t).width + 18; g.setLineDash([7, 6]); g.strokeStyle = '#fffaf0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.setLineDash([]); g.fillStyle = '#d6402b'; g.fillRect(W - w, y - 13, w, 26); g.fillStyle = '#fffaf0'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, W - w + 9, y + 1);
}

export function dessine(dt) {
  S.temps += dt; const f = 1 - Math.exp(-dt * (S.zVise < 1 ? 3 : 6)); S.cam += (S.camVise - S.cam) * f; S.z += (S.zVise - S.z) * f; S.camX += (S.xVise - S.camX) * f; X0 = W / 2 - S.camX * U * S.z; S.choc *= Math.exp(-dt * 11); S.secousse *= Math.exp(-dt * 6); if (S.fete) S.fete += dt;
  if (S.t) { S.vues.forEach((v, i) => { S.vues[i] = v + (S.t.xs[i] - v) * Math.min(1, dt * 14); }); const a = calme || S.toit ? 0 : .009 * Math.min(6, S.t.n); S.ampl = (S.ampl || 0) + (a - (S.ampl || 0)) * Math.min(1, dt * 2); S.phase = (S.phase || 0) + dt * 1.25; S.roule = S.bascule || S.corps.length ? S.roule : S.ampl * Math.sin(S.phase); }
  for (const p of S.habitants) { if (p.d > 0) p.d -= dt; else p.a += dt * 1.6; }
  g.setTransform(D, 0, 0, D, 0, 0); fond(); g.save(); if (S.secousse > .01 && !calme) g.translate(Math.sin(S.temps * 71) * S.secousse * 9, Math.cos(S.temps * 83) * S.secousse * 7);
  lointain(); if (S.q.eau) sol(); decor(dt); if (!S.q.eau) sol(); else { const u = U * S.z, y = gy + S.cam * u; if (y < HH) { g.fillStyle = S.q.sol[0]; g.fillRect(0, y, W, 9); } }
  record(); tour(); for (const o of S.oiseaux) grue(o); if (S.chute) { const c = S.chute, u = U * S.z; g.save(); g.translate(X0 + c.x * u, gy - (c.y - S.cam) * u); g.rotate(c.r || 0); g.scale(S.z, S.z); unEtage(imEtage(c.v), -1, c.v[0]); g.restore(); }
  rafale(dt); paras(dt); eclats(dt); flocons(); g.restore();
}
