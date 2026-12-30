// La route vue de derrière la poule : perspective, trafic, pluie, décor qui se lève. Ne connaît ni la mise ni le tirage.
import * as D from './dessins.js';
import { METEOS, coef } from './regles.js';
import { play } from './audio.js';

const cv = document.getElementById('jeu'), g = cv.getContext('2d', { alpha: false });
const calme = matchMedia('(prefers-reduced-motion: reduce)');
export const fmtX = v => '×' + v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\s/g, '\u00a0');
const rnd = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.min(b, Math.max(a, v));
const dos = (t, s = 2.4) => t >= 1 ? 1 : t <= 0 ? 0 : 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;   // dépasse puis revient

/* ---------- mesures : u = pixels par unité au pied de la poule, une voie = 100 unités ---------- */
let CX = 150, W = 390, H = 560, dpr = 2, u = .75, du = 1, V = 0, y0 = 480, haut = 0;
// La poule marche un peu à gauche, pour laisser voir les coefficients à sa droite
const GAUCHE = 62, COEF = 138, FUITE = .13, FOND = 6.6, ech = d => 1 / (1 + FUITE * d), Y = d => V + (y0 - V) * ech(d);
export function mesure(w, h, safe) {
  W = w; H = h; haut = safe; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; cv.style.width = w + 'px';
  y0 = H * .87; V = y0 - H * 1.12; u = (y0 - V) * (1 - ech(1)) / 100; du = Math.min(1.7, Math.max(W / 370, .7), H / 440); CX = W / 2 - GAUCHE * u; tremper(); trame();
}
export const hautMot = () => Y(3.9);

/* ---------- images : chaque SVG est décodé une fois, puis posé dans un canvas à la bonne taille ---------- */
const S = {};
function charge(k, svg, h, decor) {
  if (S[k]) return S[k].pret;
  const s = S[k] = { h, decor, im: new Image() }; s.im.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
  return s.pret = s.im.decode().catch(() => new Promise(ok => { if (s.im.complete) ok(); else s.im.onload = s.im.onerror = ok; })).then(() => cuit(s));
}
function cuit(s) { const e = (s.decor ? du * 1.25 : u * 1.1) * dpr, r = s.im.width / s.im.height || 1; s.w = s.h * r; s.c = s.c || document.createElement('canvas'); s.c.width = Math.max(1, Math.ceil(s.w * e)); s.c.height = Math.max(1, Math.ceil(s.h * e)); s.c.getContext('2d').drawImage(s.im, 0, 0, s.c.width, s.c.height); }
const tremper = () => { for (const k in S) if (S[k].c) cuit(S[k]); };
const POSES = ['debout', 'cligne', 'saut', 'fete'], TAILLE = { auto: 104, camionnette: 124, bus: 134, tracteur: 134, camion: 146 };
export const habille = ch => Promise.all(POSES.map(p => charge(`${p}-${ch}`, D.poule(p, ch), 172)));
export const charger = ch => Promise.all([habille(ch), charge('trempe', D.poule('trempe'), 172), charge('parapluie', D.parapluie(), 215), charge('barriere', D.barriere(), 62), charge('plume', D.plume(), 22), charge('grain', D.grain(), 26), charge('goutte', D.goutte(), 26)]);
export const chargerLieu = m => Promise.all([...D.TRAFIC[m].map(([k, a, b, t], i) => charge(`v${m}${i}`, D.VEHICULES[k](a, b, t), TAILLE[k])), ...D.LIEUX[m].set.map(([k, , h, , , arg], i) => charge(`d${m}${i}`, D.DECOR[k](...(arg || [])), h, true))]);

/* ---------- état ---------- */
export const poule = { h: 0, x: 0, z: 0, rot: 0, pose: 'debout', chapeau: 'suroit', parapluie: 0, ecrase: 0 };
let m = 0, L = D.LIEUX[0], N = 24, voies = [], decor = [], cam = 0, T = 0, grains = [], ronds = [], pluie = [], secoue = 0, flash = 0, prochain = 9, vieux, balai = 1, balaiFin;
export function plante(meteo) {
  m = meteo; L = D.LIEUX[m]; N = METEOS[m].voies; cam = 0; Object.assign(poule, { h: 0, x: 0, z: 0, rot: 0, pose: 'debout', parapluie: 0, ecrase: 0 });
  voies = Array.from({ length: N + 1 }, (_, n) => ({ n, dir: n % 2 ? 1 : -1, v: rnd(190, 270) + m * 55, t: 0, autos: [], barriere: 0, ferme: false, pris: false }));
  for (const v of voies.slice(1)) for (let x = -900; x < 900; x += rnd(620, 1250) - m * 60) v.autos.push(auto(v, x + rnd(0, 250)));
  decor = L.set.map(([, x, , prof, ciel], i) => ({ k: `d${m}${i}`, x, prof, ciel: ciel === 'ciel', ph: i * 1.7, up: 0, t: 0, saut: 9 }));
  pluie = Array.from({ length: calme.matches ? Math.min(20, L.gouttes) : L.gouttes }, () => ({ x: Math.random(), y: Math.random(), p: rnd(.45, 1) })); grains = []; ronds = []; leve(2, .15); trame();
}
let der = -1;
function auto(v, x) { let i; do i = Math.floor(Math.random() * D.TRAFIC[m].length); while (i === der); der = i; const s = S[`v${m}${i}`]; return { x, s, demi: (s?.w || 190) / 2, v: v.v, rush: 0 }; }
/** Lève les n premiers éléments du décor ; ceux qui le sont déjà font un petit bond. */
export function leve(n, delai = 0) { let i = 0, neuf = false; for (const d of decor.slice(0, n)) if (!d.up) { d.up = 1; d.t = -delai - i++ * .09; neuf = true; } else if (!delai) d.saut = -Math.random() * .12; return neuf; }
export const laVoie = n => voies[n];
export const nbDecor = () => decor.length;

/* ---------- trafic ---------- */
const ARRET = 188;
/** Une voiture est-elle trop engagée pour s'arrêter ? */
const engagee = (v, a) => { const q = a.x * v.dir; return q > -(ARRET + a.demi) && q < a.demi + 62; };
/** Ferme la voie n à la circulation, renvoie vrai quand le milieu est libre. */
export function libre(n) { const v = voies[n]; if (!v) return true; v.ferme = true; let ok = true; for (const a of v.autos) if (engagee(v, a)) { a.rush = 1200; ok = false; } return ok; }
export const passee = n => { const v = voies[n]; if (v) { v.pris = true; v.barriere = .001; } };
/** Lance une voiture qui arrivera sur la poule dans t secondes. */
export function fonce(n, t) {
  const v = voies[n], bord = W / 2 / u + GAUCHE + 60; let a = v.autos.filter(a => a.x * v.dir < 0).sort((p, q) => q.x * v.dir - p.x * v.dir)[0];
  if (!a || a.x * v.dir < -bord * 1.5 - 300) { a = auto(v, 0); a.x = -v.dir * (bord + a.demi); v.autos.push(a); }
  for (const b of v.autos) if (b !== a && b.x * v.dir > a.x * v.dir) b.rush = 1500;
  a.rush = Math.max(420, (Math.abs(a.x) - a.demi - 20) / t); a.fou = true; play('klaxon1', { after: t * .25 }); return v.dir;
}
function roule(v, dt) {
  const loin = (W / 2 / u + GAUCHE) / .53 + 200, tri = v.autos.sort((a, b) => b.x * v.dir - a.x * v.dir);
  let devant = Infinity;
  for (const a of tri) {
    const q = a.x * v.dir; let but = a.rush || v.v, lim = devant - a.demi - 34;
    if (v.ferme && !a.fou && q <= -(ARRET + a.demi) + 1) lim = Math.min(lim, -(ARRET + a.demi));
    const reste = lim - q; if (!a.fou) but = Math.min(but, Math.sqrt(2 * 900 * Math.max(0, reste - 1)));
    if (but < a.v - 14 && a.v > 230 && reste < 90 && v.ferme && Math.abs(v.n - poule.h) < 1.2) play('freine', { min: .5, vol: .7 });
    a.v = but; a.x += v.dir * Math.min(but * dt, Math.max(a.fou ? 9e9 : 0, reste)); a.t = (a.t || 0) + a.v * dt; devant = a.x * v.dir - a.demi;
  }
  v.autos = tri.filter(a => a.x * v.dir < loin + a.demi);
  v.t -= dt; const queue = v.autos.at(-1); if (v.t <= 0 && (!queue || queue.x * v.dir - queue.demi > -loin + 80)) { const a = auto(v, 0); a.x = -v.dir * (loin + a.demi); v.autos.push(a); v.t = rnd(2.1, 5) - m * .35; }
  if (v.barriere) v.barriere = Math.min(1, v.barriere + dt / .4);
}

/* ---------- particules ---------- */
const pousse = o => { if (grains.length < 220) grains.push({ t: 0, r: rnd(0, 6), vr: rnd(-7, 7), g: 900, k: 1, ...o }); };
export function eclabousse(force = 1, plumes = 0) {
  const n = Math.round((calme.matches ? 6 : 34) * force), x = CX + poule.x * u, y = pied(poule.h);
  for (let i = 0; i < n; i++) { const a = rnd(-2.9, -.25), v = rnd(140, 560) * Math.sqrt(force) * u; pousse({ s: 'goutte', x: x + rnd(-40, 40) * u, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, k: rnd(.4, 1.3) * Math.min(1, force + .3), sol: y + rnd(0, 50) * u, vr: 0, r: 0 }); }
  for (let i = 0; i < plumes; i++) pousse({ s: 'plume', x, y: y - 70 * u, vx: rnd(-150, 150), vy: rnd(-260, -60), g: 60, frein: 1.4, k: rnd(.7, 1.3), vie: 2.6 });
  for (let i = 0; i < 3; i++) ronds.push({ h: poule.h, x: poule.x, t: -i * .1, k: 1 + force });
  if (force > .8 && !calme.matches) secoue = 1;
}
export function moisson(n) { const x = CX + poule.x * u, y = pied(poule.h) - 80 * u; for (let i = 0; i < (calme.matches ? 8 : n); i++) pousse({ s: 'grain', x: x + rnd(-20, 20), y, vx: rnd(-210, 210), vy: rnd(-680, -260), g: 820, k: rnd(.7, 1.15), sol: y0 + rnd(-30, 60), vie: 2.4 }); }
const pied = h => Y(h - cam - .13);

/* ---------- balai d'essuie-glace : efface l'ancienne scène ---------- */
export function essuie(change) {
  if (calme.matches) { change(); return Promise.resolve(); }
  dessine(); vieux = vieux || document.createElement('canvas'); vieux.width = cv.width; vieux.height = cv.height; vieux.getContext('2d').drawImage(cv, 0, 0); change(); balai = 0; play('essuie'); return new Promise(ok => { balaiFin = ok; });
}

/* ---------- le temps passe ---------- */
export function avance(dt) {
  T += dt; const but = borne(poule.h, 0, N + 1); cam += (but - cam) * (1 - Math.exp(-9 * dt)); secoue = Math.max(0, secoue - dt * 3.2); flash = Math.max(0, flash - dt * 2.2);
  if (balai < 1) { balai = Math.min(1, balai + dt / .55); if (balai >= 1) { const f = balaiFin; balaiFin = null; f?.(); } }
  for (const v of voies) if (v.n && v.n > cam - 2.5 && v.n < cam + FOND + 2) roule(v, dt);
  for (const d of decor) { if (d.up) { const a = d.t; d.t += dt; if (a < 0 && d.t >= 0) play('surgit', { min: .07, vol: .8 }); } d.saut += dt; }
  for (const q of grains) { q.t += dt; q.vy += q.g * dt; if (q.frein) { q.vx *= Math.exp(-q.frein * dt); q.vy = Math.min(q.vy, 70); q.x += Math.sin(q.t * 5 + q.r) * 40 * dt; } q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (q.sol && q.y > q.sol && q.vy > 0) { if (q.s === 'grain') { q.y = q.sol; q.vy *= -.35; q.vx *= .5; q.vr *= .3; } else q.fin = 1; } }
  grains = grains.filter(q => !q.fin && q.t < (q.vie || 2) && q.y < H + 60);
  for (const r of ronds) r.t += dt; ronds = ronds.filter(r => r.t < .8);
  if (Math.random() < dt * L.gouttes * .16) ronds.push({ h: cam + rnd(-.8, 6), x: rnd(-420, 420), t: 0, k: .35 });
  for (const q of pluie) { q.y += dt * (1.1 + m * .22) * q.p; q.x -= dt * .06 * (1 + m) * q.p; if (q.y > 1) { q.y = -.08; q.x = rnd(0, 1.15); } }
  if (L.eclairs && !calme.matches && (prochain -= dt) < 0) { prochain = rnd(11, 19); flash = 1; play('tonnerre', { after: .5, vol: .7 }); }
}

/* ---------- dessin ---------- */
let sol, ciel, brume;
function trame() { if (!L) return; ciel = null; }
function bande(d0, d1, f) { const a = Y(d1), b = Y(d0); g.fillStyle = f; g.fillRect(0, a - .5, W, b - a + 1); }
function sprite(s, x, y, k, flip = 1, sy = 1) { if (!s?.c) return; g.save(); g.translate(x, y); g.scale(flip, sy); g.drawImage(s.c, -s.w * k / 2, -s.h * k, s.w * k, s.h * k); g.restore(); }
function colline(y, h, f, ph, seg) { g.fillStyle = f; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, y - h * (.62 + .38 * Math.sin(x / (seg * du) + ph))); g.lineTo(W, y); g.fill(); }

export function dessine() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1;
  if (!ciel) { ciel = g.createLinearGradient(0, 0, 0, H * .42); L.ciel.forEach((c, i) => ciel.addColorStop(i, c)); brume = g.createLinearGradient(0, 0, 0, H * .42); brume.addColorStop(0, L.ciel[1] + '80'); brume.addColorStop(1, L.ciel[1] + '00'); }
  const base = Math.min(FOND, N + 1.5 - cam), yb = Y(base), pres = borne((FOND - base) / (FOND - .5), 0, 1), dk = du * (1 + .25 * pres);
  g.fillStyle = ciel; g.fillRect(0, 0, W, H);
  if (secoue) g.translate(Math.sin(T * 70) * 7 * secoue, Math.cos(T * 57) * 5 * secoue);
  // Décor : du fond vers l'avant
  colline(yb, 62 * dk, L.loin, 1.2, L.mer ? 1e5 : 62);
  const pose = d => {
    if (!d.up || d.t <= 0) return; const s = S[d.k]; if (!s?.c) return; const p = d.ciel ? dos(d.t / .95, 1.1) : dos(d.t / .75), x = d.x / 100 * W, saut = d.saut < .5 ? Math.sin(d.saut / .5 * Math.PI) * 9 * du : 0;
    if (d.ciel) { const hh = s.h * dk, y = Math.max(haut + 58, Math.min(yb * .36, yb - hh * 1.35)) + Math.sin(T * .9 + d.ph) * 4 * du; sprite(s, x + Math.sin(T * .5 + d.ph) * 6 * du, y * p - (1 - p) * hh * 1.4 + hh, dk); }
    else { g.save(); g.translate(x, yb + (d.prof ? 1 : 5) * dk - Math.max(0, saut)); g.transform(1, 0, Math.sin(T * 1.3 + d.ph) * .012, 1, 0, 0); sprite(s, 0, 0, dk, 1, Math.max(.01, p)); g.restore(); }
  };
  decor.filter(d => d.prof === 2).forEach(pose); colline(yb, 24 * dk, L.pres, 4, 48); decor.filter(d => d.prof === 1).forEach(pose); colline(yb, 9 * dk, L.pres, 2, 31); decor.filter(d => !d.prof).forEach(pose);
  // Route, de l'horizon vers nous
  g.save(); g.beginPath(); g.rect(-20, yb, W + 40, H - yb + 20); g.clip(); g.fillStyle = L.route; g.fillRect(-20, yb, W + 40, H);
  const k1 = Math.min(N + 1, Math.floor(cam + base + .5)), k0 = Math.floor(cam - 1.6);
  for (let k = k1; k >= k0; k--) {
    const d = k - cam; if (k < 1 || k > N) continue; if (k % 2) bande(d - .5, d + .5, L.route2);
    if (k < N) { const y = Y(d + .5), s = ech(d + .5) * u; g.fillStyle = L.ligne; g.globalAlpha = .75; for (let x = -Math.ceil(W / 2 / s / 150) * 150 + 25; x * s < W / 2; x += 150) g.fillRect(W / 2 + x * s, y - 3 * s, 100 * s, 6 * s); g.globalAlpha = 1; }
  }
  g.save(); g.translate(0, yb); g.fillStyle = brume; g.fillRect(-20, 0, W + 40, H * .42); g.restore();
  for (const k of [0, N + 1]) { const d = k - cam; if (d > base + 1 || d < -4) continue; const d0 = k ? d - .5 : -4, d1 = k ? d + .6 : d + .5; bande(d0, d1, L.trottoir); const f = k ? d0 : d1; g.fillStyle = L.bord; const s = ech(f) * u; g.fillRect(-20, Y(f) - (k ? 0 : 12) * s, W + 40, 12 * s); g.globalAlpha = .5; for (let x = -Math.ceil(W / 2 / s / 130) * 130; x * s < W / 2; x += 130) { const sA = ech(d0 + .05) * u, sB = ech(d1 - .05) * u; g.beginPath(); g.moveTo(W / 2 + x * sA, Y(d0 + .05)); g.lineTo(W / 2 + x * sB, Y(d1 - .05)); g.strokeStyle = L.bord; g.lineWidth = 2; g.stroke(); } g.globalAlpha = 1; }
  // Ronds dans l'eau
  g.strokeStyle = L.pluie; g.lineWidth = 1.6; for (const r of ronds) { if (r.t < 0) continue; const d = r.h - cam, s = ech(d) * u, q = r.t / .8; g.globalAlpha = (1 - q) * .6; g.beginPath(); g.ellipse(CX + r.x * s, Y(d), 95 * r.k * q * s + 2, 26 * r.k * q * s + 1, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
  // Flaques et coefficients
  g.textAlign = 'center'; g.textBaseline = 'middle'; const ici = Math.round(poule.h);
  for (let k = k1; k >= Math.max(1, k0); k--) {
    if (k > N) continue; const v = voies[k], d = k - cam, s = ech(d) * u, y = Y(d), suivant = k === ici + 1 && !v.pris, t = fmtX(coef(m, k)), lw = 66 + t.length * 8;
    g.fillStyle = v.pris ? L.marque : suivant ? D.CIRE : L.marque; g.beginPath(); const fx = CX + COEF * s; g.ellipse(fx, y, lw * s, 31 * s, 0, 0, 7); g.fill();
    { g.globalAlpha = v.pris ? .45 : 1; g.fillStyle = suivant ? D.INK : '#fffaf0'; g.font = `${(suivant ? 40 : 38) * s}px Titan, Impact, sans-serif`; g.fillText(t, fx, y + 2 * s); g.globalAlpha = 1; }
  }
  g.restore();
  // Voitures, barrières et poule, du fond vers l'avant
  const devant = Math.ceil(poule.h - .001);
  for (let k = k1; k >= k0; k--) { const v = voies[k]; if (v && k >= 1 && k <= N) voie(v, k - cam, borne((base - .5 - (k - cam)) / .5, 0, 1)); if (k === devant) laPoule(); }
  if (devant > k1) laPoule();
  for (const q of grains) { const s = S[q.s]; if (!s?.c) continue; const w = s.w * q.k * u, h = s.h * q.k * u; g.save(); g.globalAlpha = borne(((q.vie || 2) - q.t) * 3, 0, 1); g.translate(q.x, q.y); g.rotate(q.s === 'goutte' ? Math.atan2(q.vy, q.vx) - Math.PI / 2 + Math.PI : q.r); g.drawImage(s.c, -w / 2, -h / 2, w, h); g.restore(); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (flash) { g.fillStyle = `rgba(220,232,255,${flash * .2})`; g.fillRect(0, 0, W, H); }
  g.strokeStyle = L.pluie; g.lineWidth = 1.5; g.globalAlpha = .42; g.beginPath(); for (const q of pluie) { const x = q.x * W, y = q.y * H, n = (12 + 7 * m) * q.p; g.moveTo(x, y); g.lineTo(x + n * .1 * (1 + m), y - n); } g.stroke(); g.globalAlpha = 1;
  if (balai < 1) {
    const e = balai * balai * (3 - 2 * balai), a = Math.PI + e * Math.PI, R = Math.hypot(W, H) + 80, px = W / 2, py = H + 30;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.save(); g.beginPath(); g.moveTo(px, py); g.arc(px, py, R, a, 2 * Math.PI + .2); g.closePath(); g.clip(); g.drawImage(vieux, 0, 0, W, H); g.restore();
    g.strokeStyle = D.INK; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * R, py + Math.sin(a) * R); g.stroke(); g.strokeStyle = '#46545c'; g.lineWidth = 18; g.beginPath(); g.moveTo(px + Math.cos(a) * R * .3, py + Math.sin(a) * R * .3); g.lineTo(px + Math.cos(a) * R, py + Math.sin(a) * R); g.stroke(); g.lineCap = 'butt';
  }
}
function voie(v, d, vu) {
  if (!vu) return;
  const s = ech(d - .13) * u, y = Y(d - .13);
  for (const a of v.autos) {
    const x = CX + a.x * s; if (!a.s?.c || x + a.demi * s < -30 || x - a.demi * s > W + 30) continue;
    g.fillStyle = '#0b171d'; g.globalAlpha = .28 * vu; g.beginPath(); g.ellipse(x, y, a.demi * .96 * s, 11 * s, 0, 0, 7); g.fill();
    g.globalAlpha = .15 * vu; sprite(a.s, x, y, s, v.dir, -.5); g.globalAlpha = 1;
    // Phares sur la route mouillée
    const nez = x + v.dir * a.demi * .93 * s; const ph = g.createLinearGradient(nez, 0, nez + v.dir * 150 * s, 0); ph.addColorStop(0, '#fff2a8'); ph.addColorStop(1, '#fff2a800'); g.fillStyle = ph; g.globalAlpha = (m > 1 ? .55 : .28) * vu; g.beginPath(); g.moveTo(nez, y - 34 * s); g.lineTo(nez + v.dir * 150 * s, y - 6 * s); g.lineTo(nez + v.dir * 150 * s, y + 18 * s); g.lineTo(nez, y - 16 * s); g.fill(); g.globalAlpha = 1;
    g.globalAlpha = vu; sprite(a.s, x, y - Math.abs(Math.sin((a.t || 0) / 55)) * 2.5 * s, s, v.dir); g.globalAlpha = 1;
    if (a.v > 150) { g.strokeStyle = '#d9f1f7'; g.lineWidth = 3 * s; g.globalAlpha = .6 * vu; g.beginPath(); for (const w of [-.55, .5]) for (let i = 0; i < 3; i++) { const q = ((a.t || 0) / 60 + i / 3) % 1, wx = x + v.dir * (w * a.demi - 18 - q * 34) * s; g.moveTo(wx, y - Math.sin(q * 3) * 20 * s); g.lineTo(wx - v.dir * 9 * s, y - Math.sin(q * 3) * 20 * s - 3 * s); } g.stroke(); g.globalAlpha = 1; }
  }
  if (v.barriere) { const p = dos(v.barriere), b = S.barriere; if (b?.c) sprite(b, CX - v.dir * 126 * s, y + 4 * s - (1 - Math.min(1, p)) * 60 * s, s, 1, Math.max(.05, p)); }
}
function laPoule() {
  const h = poule.h, s = ech(h - cam - .13) * u, y = pied(h), x = CX + poule.x * s, trempe = poule.pose === 'trempe', blink = poule.pose === 'debout' && (T % 3.4) < .13, sp = S[trempe ? 'trempe' : `${blink ? 'cligne' : poule.pose}-${poule.chapeau}`]; if (!sp?.c) return;
  const r = Math.max(.35, 1 - poule.z / 420); g.fillStyle = '#0b171d'; g.globalAlpha = .3; g.beginPath(); g.ellipse(x, y, 48 * s * r, 12 * s * r, 0, 0, 7); g.fill();
  if (!poule.z) { g.globalAlpha = .14; sprite(sp, x, y, s, 1, -.45); } g.globalAlpha = 1;
  g.save(); g.translate(x, y - poule.z * s + 5 * s); const souffle = poule.z || trempe ? 0 : Math.sin(T * 3.2) * .014, e = poule.ecrase; g.scale(1 + e * .22 - souffle, 1 - e * .26 + souffle);
  if (poule.parapluie > 0) { g.save(); g.translate(-46 * s, -78 * s); g.rotate(.2 + Math.sin(T * 2) * .03); const q = dos(poule.parapluie), pr = S.parapluie; g.translate(0, 58 * s); g.scale(Math.max(.05, q), Math.min(1, .5 + q * .5)); if (pr?.c) g.drawImage(pr.c, -pr.w * s / 2, -pr.h * s, pr.w * s, pr.h * s); g.restore(); }
  if (poule.rot) { g.translate(0, -70 * s); g.rotate(poule.rot); g.translate(0, 70 * s); }
  sprite(sp, 0, 0, s); g.restore();
}
