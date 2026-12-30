// Le petit nuage : des boules de vapeur reliées par des ressorts, et un visage. Unité : la moitié de sa largeur.
const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** Teintes : [lumière, corps, ombre, creux]. */
export const TEINTES = {
  neige: ['#ffffff', '#f3f7ff', '#b9cbf2', '#8ea6de'], barbe: ['#fff1f7', '#ffc4dc', '#f08fb8', '#cf6a9c'], menthe: ['#f3fff8', '#b8f0d2', '#6ccfa6', '#3fa586'],
  citron: ['#fffde8', '#ffeb9a', '#f0bd4a', '#cf932b'], couchant: ['#fff0d6', '#ffb98a', '#ee7a78', '#a9529a'], lilas: ['#fbf4ff', '#d9c2ff', '#a487e6', '#7a5cc4'], nuit: ['#8f9bd8', '#5563ae', '#343f86', '#232b66'],
};
const ORAGE = ['#c3cbd9', '#8792a8', '#5a6480', '#414a66'], VASE = '#7d6a4c';
// [x, y, rayon], du fond vers l'avant. Le dernier porte le visage.
const CORPS = [[-.24, -.45, .4], [.27, -.4, .35], [.03, -.62, .27], [-.66, .1, .34], [.67, .12, .33], [-.5, -.13, .4], [.52, -.1, .38], [-.4, .3, .37], [.42, .31, .36], [0, .3, .42], [0, -.04, .62]];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, k) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k)))})`; };
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
const INK = '#27305f';

export class Nuage {
  constructor() {
    this.p = CORPS.map(([x, y, r], i) => ({ x, y, r, ox: 0, oy: 0, vx: 0, vy: 0, s: i * 1.7 })); this.main = [{ x: -.95, y: .4, r: .165, ox: 0, oy: 0, vx: 0, vy: 0 }, { x: .95, y: .4, r: .165, ox: 0, oy: 0, vx: 0, vy: 0 }];
    this.t = 0; this.blink = 2; this.look = [0, 0]; this.want = null; this.squash = 0; this.sv = 0; this.mouth = 0; this.chew = 0; this.happy = 0; this.shut = 0; this.shake = 0; this.teint = null; this.wave = 0; this.puff = 0; this.img = {}; this.smile = .6;
    // Ce qu'il ressent, entre 0 et 1. Réglé par le jeu.
    this.mood = { gris: 0, sale: 0, pale: 0, dodo: 0, triste: 0 }; this.ouvre = 0; this.wear = {}; this.tint = 'neige'; this.sleep = false;
  }
  /** Pousse les boules proches du point (px, py), en unités du nuage. */
  push(px, py, dx, dy, k = 1) { for (const q of [...this.p, ...this.main]) { const d = Math.hypot(q.x - px, q.y - py), w = Math.max(0, 1 - d / 1.1) * k; q.vx += dx * w * 9; q.vy += dy * w * 9; } }
  jolt(k = 1) { for (const q of this.p) { q.vx += (Math.random() - .5) * 2.4 * k; q.vy += (Math.random() - .8) * 2.2 * k; } this.sv -= 2.6 * k; }
  bounce(k = 1) { this.sv += 4 * k; for (const q of this.main) q.vy -= 4 * k; }
  update(dt) {
    this.t += dt; dt = Math.min(dt, .033); const n = 2, h = dt / n;
    for (let s = 0; s < n; s++) { for (const q of this.p) { q.vx += (-q.ox * 150 - q.vx * 9) * h; q.vy += (-q.oy * 150 - q.vy * 9) * h; q.ox = clamp(q.ox + q.vx * h, -.4, .4); q.oy = clamp(q.oy + q.vy * h, -.4, .4); } for (const q of this.main) { q.vx += (-q.ox * 60 - q.vx * 6) * h; q.vy += (-q.oy * 60 - q.vy * 6) * h; q.ox += q.vx * h; q.oy += q.vy * h; } this.sv += (-this.squash * 170 - this.sv * 9) * h; this.squash = clamp(this.squash + this.sv * h, -.35, .35); }
    this.blink -= dt; if (this.blink < -.14) this.blink = 1.6 + Math.random() * 3.4; const w = this.want || [Math.sin(this.t * .37) * .5, Math.sin(this.t * .23 + 1) * .3], e = 1 - Math.exp(-dt * 9); this.look[0] = lerp(this.look[0], w[0], e); this.look[1] = lerp(this.look[1], w[1], e);
    this.happy = Math.max(0, this.happy - dt); this.chew = Math.max(0, this.chew - dt); this.wave = Math.max(0, this.wave - dt); this.shake = Math.max(0, this.shake - dt); this.mouth = lerp(this.mouth, this.ouvre, 1 - Math.exp(-dt * 14)); this.shut = lerp(this.shut, this.sleep ? 1 : 0, 1 - Math.exp(-dt * 7)); this.smile = lerp(this.smile, this.sleep ? .3 : this.happy > 0 ? 1 : this.mood.triste > .5 ? -.8 : .7 - this.mood.gris * .9, 1 - Math.exp(-dt * 6));
  }
  /** g est à l'échelle de l'écran ; (x, y) le centre, R la demi-largeur, d la densité. */
  draw(g, x, y, R, d = 2, { tilt = 0, flip = 1 } = {}) {
    const S = 1.62, size = Math.ceil(R * S * 2 * d); if (!this.c || Math.abs(this.c.width - size) > 1) { this.c = cv(size, size); this.cg = this.c.getContext('2d'); }
    const c = this.cg, m = this.mood, T = TEINTES[this.tint] || TEINTES.neige, gris = clamp(m.gris, 0, 1) * .85; let col = T.map((v, i) => blend(v, ORAGE[i], gris)); if (this.teint) { const k = this.teint.k; col = col.map((v, i) => v.replace(/\d+/g, (a, o, s) => a)).map((v, i) => { const a = v.match(/\d+/g).map(Number), b = rgb(this.teint.c[i]); return `rgb(${a.map((q, j) => Math.round(lerp(q, b[j], k)))})`; }); }
    const [LUM, COR, OMB, CREUX] = col, br = this.sleep ? .035 : .018, sp = this.sleep ? 1.5 : 2.2;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, size, size); c.setTransform(R * d, 0, 0, R * d, size / 2, size / 2);
    const ball = (px, py, r, k) => { const q = c.createRadialGradient(px - r * .34, py - r * .42, r * .06, px, py, r); q.addColorStop(0, LUM); q.addColorStop(.45, LUM); q.addColorStop(.74, COR); q.addColorStop(1, k); c.fillStyle = q; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); };
    const at = q => [q.x + q.ox, q.y + q.oy + Math.sin(this.t * sp + q.s) * br * .6, q.r * (1 + Math.sin(this.t * sp + q.s * .5) * br) * (1 - m.pale * .1)];
    for (const [i, q] of this.p.entries()) if (i < 10) { const [a, b, r] = at(q); ball(a, b, r, i < 5 ? CREUX : OMB); }
    c.fillStyle = COR; c.beginPath(); c.arc(0, -.05, .3, 0, TAU); c.fill();
    // La boule du visage se fond dans les autres
    { const [a, b, r] = at(this.p[10]), w = c.createRadialGradient(a - r * .1, b - r * .12, r * .3, a, b, r * 1.08), clear = COR.replace('rgb', 'rgba').replace(')', ',0)'); w.addColorStop(0, LUM); w.addColorStop(.62, COR); w.addColorStop(1, clear); c.globalCompositeOperation = 'source-atop'; c.fillStyle = w; c.fillRect(-1.6, -1.6, 3.2, 3.2); }
    c.globalCompositeOperation = 'source-atop'; let q = c.createLinearGradient(0, -.2, 0, .72); q.addColorStop(0, 'rgba(120,140,220,0)'); q.addColorStop(1, OMB.replace(')', ',.75)').replace('rgb', 'rgba')); c.fillStyle = q; c.fillRect(-1.6, -1.6, 3.2, 3.2);
    if (m.sale > .02) { c.fillStyle = VASE; for (let i = 0; i < 11; i++) { const k = clamp(m.sale * 11 - i, 0, 1); if (!k) continue; const a = i * 2.4, e = .62 + (i % 4) * .1; c.globalAlpha = .55 * k; c.beginPath(); c.ellipse(Math.cos(a) * e * 1.05, Math.sin(a) * e * .7, .13 + (i % 3) * .035, .085 + (i % 2) * .03, a, 0, TAU); c.fill(); c.beginPath(); c.arc(Math.cos(a) * e * 1.05 + .17, Math.sin(a) * e * .7 + .05, .035, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    c.globalCompositeOperation = 'source-over';

    const f = this.p[10], fx = f.ox + this.look[0] * .05, fy = f.oy + this.look[1] * .035; g.save(); g.translate(x + (this.shake > 0 ? Math.sin(this.t * 38) * R * .06 * Math.min(1, this.shake * 3) : 0), y); g.rotate(tilt); g.scale(flip * (1 + this.squash * .55 + this.puff * .2), 1 - this.squash * .55 + this.puff * .2);
    const wear = (k, w, px, py, rot = 0, ay = .5) => { const im = this.img[k]; if (!im) return; g.save(); g.translate(px * R, py * R); g.rotate(rot); const W = w * R, H = W * im.height / im.width; g.drawImage(im, -W / 2, -H * ay, W, H); g.restore(); };
    const top = this.p[2], W = this.wear; if (W.dos) wear(W.dos, 2.8, f.ox * .5, .0 + f.oy * .5);
    g.drawImage(this.c, -R * S, -R * S, R * S * 2, R * S * 2);
    if (W.cou) wear(W.cou, 1.5, f.ox * .8, .43 + f.oy, f.ox * .3, .3);
    if (W.tete) wear(W.tete, 1.06, top.ox + f.ox * .3, -.66 + top.oy, top.ox * 1.2 + Math.sin(this.t * 1.3) * .025, 1);
    // Visage
    g.save(); g.scale(R, R); g.translate(fx, fy + .03); g.scale(1.22, 1.22); const cl = Math.max(this.shut, this.blink < 0 && !this.sleep ? 1 : 0), joy = this.happy > 0 && !this.sleep, low = m.dodo * .55, sad = m.triste;
    g.globalAlpha = .5 + (joy ? .3 : 0) - m.gris * .3; for (const s of [-1, 1]) { const q = g.createRadialGradient(s * .44, .13, .01, s * .44, .13, .15); q.addColorStop(0, '#ff7fa6'); q.addColorStop(1, 'rgba(255,127,166,0)'); g.fillStyle = q; g.fillRect(s * .44 - .15, -.02, .3, .3); } g.globalAlpha = 1;
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK;
    for (const s of [-1, 1]) {
      const ex = s * .265 + this.look[0] * .045, ey = -.07 + this.look[1] * .035;
      if (joy || cl > .8) { g.lineWidth = .05; g.beginPath(); joy ? g.arc(ex, ey + .055, .095, Math.PI * 1.12, Math.PI * 1.88) : g.arc(ex, ey - .03, .095, Math.PI * .12, Math.PI * .88); g.stroke(); continue; }
      const h = .15 * (1 - cl); g.save(); g.beginPath(); g.ellipse(ex, ey, .105, Math.max(.012, h), 0, 0, TAU); g.fillStyle = INK; g.fill(); g.clip(); g.fillStyle = '#5b78e8'; g.globalAlpha = .75; g.beginPath(); g.ellipse(ex, ey + .1, .085, .075, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - .032 + this.look[0] * .012, ey - .055, .042, 0, TAU); g.arc(ex + .04, ey + .045, .019, 0, TAU); g.fill();
      if (low > .02) { g.fillStyle = COR; g.fillRect(ex - .13, ey - .17, .26, .3 * low); g.fillStyle = INK; g.fillRect(ex - .13, ey - .17 + .3 * low, .26, .03); } g.restore();
      if (sad > .3 || m.gris > .45) { g.lineWidth = .036; g.beginPath(); g.moveTo(ex - s * .1, ey - .2 - .055 * (sad > m.gris ? 1 : -1)); g.lineTo(ex + s * .09, ey - .2 + .02 * (sad > m.gris ? 1 : -1)); g.stroke(); }
    }
    const o = this.chew > 0 ? .35 + Math.sin(this.t * 22) * .3 : this.mouth, my = .155; g.strokeStyle = INK;
    if (o > .08) { g.save(); g.beginPath(); g.ellipse(0, my + .04, .09 + .06 * o, .02 + .13 * o, 0, 0, TAU); g.fillStyle = '#7c2348'; g.fill(); g.clip(); g.fillStyle = '#ff7f95'; g.beginPath(); g.ellipse(0, my + .1 + .08 * o, .09, .07, 0, 0, TAU); g.fill(); g.restore(); }
    else if (joy) { g.save(); g.beginPath(); g.moveTo(-.12, my - .01); g.quadraticCurveTo(0, my + .02, .12, my - .01); g.quadraticCurveTo(.1, my + .15, 0, my + .15); g.quadraticCurveTo(-.1, my + .15, -.12, my - .01); g.fillStyle = '#7c2348'; g.fill(); g.clip(); g.fillStyle = '#ff7f95'; g.beginPath(); g.ellipse(0, my + .15, .075, .06, 0, 0, TAU); g.fill(); g.restore(); }
    else if (this.sleep) { g.beginPath(); g.ellipse(0, my + .02, .03 + .012 * Math.sin(this.t * 1.5), .035 + .015 * Math.sin(this.t * 1.5), 0, 0, TAU); g.fillStyle = '#7c2348'; g.fill(); }
    else { const k = this.smile; g.lineWidth = .042; g.beginPath(); g.moveTo(-.085, my + (k < 0 ? .03 : 0)); g.quadraticCurveTo(0, my + .1 * k + .02, .085, my + (k < 0 ? .03 : 0)); g.stroke(); }
    // Sa mèche : une petite volute
    if (!W.tete) { g.scale(1 / 1.22, 1 / 1.22); g.translate(top.ox - fx, top.oy - fy); g.strokeStyle = OMB; g.lineWidth = .05; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 7.6 + 1.2, r = .025 + i * .0052; g.lineTo(.03 + Math.cos(a) * r, -.6 + Math.sin(a) * r); } g.stroke(); }
    g.restore();
    if (W.yeux) wear(W.yeux, 1.2, fx + this.look[0] * .04, -.055 + fy + this.look[1] * .03);
    for (const [i, q] of this.main.entries()) { const s = i ? 1 : -1, up = this.wave > 0 && i ? 1 : joy ? .8 : 0; this['u' + i] = lerp(this['u' + i] || 0, up, .16); const u = this['u' + i], hx = (q.x + q.ox - s * .04 * u) * R, hy = (q.y + q.oy - .62 * u + Math.sin(this.t * 2 + i * 2) * .025 + (u > .1 ? Math.sin(this.t * 14) * .06 * u : 0)) * R, r = q.r * R; const w = g.createRadialGradient(hx - r * .3, hy - r * .4, r * .1, hx, hy, r); w.addColorStop(0, LUM); w.addColorStop(.55, COR); w.addColorStop(1, OMB); g.fillStyle = w; g.beginPath(); g.arc(hx, hy, r, 0, TAU); g.fill(); }
    g.restore();
  }
}
