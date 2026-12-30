// Tout ce qui se voit : la nappe, la grille de ramequins, le bol, les lettres qui nagent, le vermicelle.
import { Bol } from './bol.js';
import { SOUPES, porcelaine, sprite, pate, toile, oublie } from './cuisine.js';
import { CONVIVES, TABLEES, PLACES, croquis, visage } from './convives.js';
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => 1 - (1 - t) ** 3, rebond = t => { const c = 2.2; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export class Vue {
  constructor(fond, jeu, calme) { this.fond = fond; this.jeu = jeu; this.g = jeu.getContext('2d'); this.bol = new Bol(); this.calme = calme; this.t = 0; this.lettres = []; this.cases = []; this.vols = []; this.gouttes = []; this.garni = []; this.trait = []; this.doigt = null; this.niveau = 0; this.but = 0; this.secousse = 0; this.visee = null; this.demo = null; this.convives = []; this.regard = [0, 0]; }
  charge(N, vues, soupe, ordre, arrive = true) {
    this.N = N; this.soupe = soupe; this.bol.teinte(soupe.clair, soupe.base, soupe.fond); this.vols = []; this.trait = []; this.doigt = null; this.visee = null; this.but = 1; this.fini = 0;
    if (arrive) this.niveau = this.calme ? 1 : 0; else this.niveau = 1;
    this.cases = [...N.cells].map(([k, ch]) => ({ k, ch: ch.toUpperCase(), x: k % 10, y: k / 10 | 0, plein: vues.trouvees.has(k) ? 1 : 0, vu: vues.vues.has(k), t: arrive && !this.calme ? -(k % 10 + (k / 10 | 0)) * .035 : 1, saut: 0 }));
    this.lettres = ordre.map((i, place) => ({ i, ch: N.letters[i].toUpperCase(), place, dx: 0, dy: 0, haut: 0, t: arrive && !this.calme ? -.45 - place * .11 : 1, rot: Math.sin(i * 7.7) * .16, ph: i * 2.1, a: place / ordre.length * TAU - Math.PI / 2 }));
    // p : place du ressort (0 caché, 1 debout), v : sa vitesse, saut : petit bond de joie
    this.convives = [...(TABLEES[Math.max(0, SOUPES.indexOf(soupe))]), 'souris'].map((nom, i) => ({ nom, a: PLACES[i] * Math.PI / 180, p: 0, v: 0, la: false, dans: 0, saut: 0, attente: 0, cil: 1 + i * .9 % 3 })); this.debout(vues.debout ?? 1, arrive ? .5 : 0); if (!arrive || this.calme) for (const c of this.convives) if (c.la) c.p = 1;
    this.dispose();
  }
  /** Fait surgir (ou garde) les n premiers convives, après un délai en secondes. Rend le nombre de nouveaux. */
  debout(n, delai = 0) { let k = 0; this.convives.forEach((c, i) => { if (i < n && !c.la) { c.la = true; c.dans = delai + k++ * .14; if (this.calme) c.p = 1; } }); return k; }
  joie(delai = 0, force = 1) { if (this.calme) return; this.convives.forEach((c, i) => { if (c.la) { c.attente = delai + i * .035; c.force = force; c.bond = true; } }); }
  /** Place tout : zones = { W, H, grille:{x,y,w,h}, bol:{x,y,r} } en pixels CSS. */
  zones(z) { this.z = z; const d = this.d = Math.min(3, devicePixelRatio || 1); for (const c of [this.fond, this.jeu]) { c.width = z.W * d; c.height = z.H * d; } oublie(); if (this.N) this.dispose(); }
  dispose() {
    const { z, N, d } = this; if (!z || !N) return; const G = z.grille, u = this.u = Math.min(54, G.w / N.cols, G.h / N.rows); this.gx = G.x + (G.w - u * N.cols) / 2; this.gy = G.y + (G.h - u * N.rows) / 2;
    const n = N.letters.length, R = z.bol.r * .84; this.R = R; this.rl = R * (n > 5 ? .69 : n > 3 ? .64 : .54); this.sl = Math.min(R * .62, 2 * this.rl * Math.sin(Math.PI / n) * (n > 5 ? .98 : .8));
    const px = u * d; this.vide = toile(px); this.pleine = toile(px); for (const [c, p] of [[this.vide, 0], [this.pleine, 1]]) this.ramequin(c.getContext('2d'), px, p);
    const s = this.soupe, k = n > 5 ? .3 : .36; this.garni = s.garni.map((nom, i) => { const a = i / 3 * TAU + 1 + n, q = R * k * (nom === 'creme' ? 1.1 : 1); return { cv: sprite(nom, q * d), s: q * 1.5, r: R * (n > 5 ? .2 : .19), a, ph: i * 2.3 }; });
    const h = this.hc = z.bol.r * .4; for (const c of this.convives) c.cv = croquis(c.nom, h * d);
    this.yeux = Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .18 + .74 * ((i * .618) % 1); return { u: Math.cos(a) * r, v: Math.sin(a) * r, s: .018 + .03 * ((i * .37) % 1) }; }); this.nappe();
  }
  ramequin(g, s, plein) { // une case : petit plat carré, vide ou garni de soupe
    const b = (o, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(o, o, s - 2 * o, s - 2 * o, r); g.fill(); }, S = this.soupe, m = s * .045; g.shadowColor = '#0a1a2a66'; g.shadowBlur = s * .05; g.shadowOffsetY = s * .035; b(m, s * .22, '#ffffff'); g.shadowColor = '#0000';
    let f = g.createLinearGradient(0, 0, 0, s); f.addColorStop(0, '#ffffff'); f.addColorStop(1, '#d5dee5'); b(m, s * .22, f); f = g.createLinearGradient(0, s * .1, 0, s * .9); f.addColorStop(0, '#b4c1cc'); f.addColorStop(.3, '#dce4ea'); f.addColorStop(1, '#eef2f5'); b(s * .13, s * .15, f);
    if (plein) { f = g.createLinearGradient(0, s * .1, s * .3, s); f.addColorStop(0, S.fond); f.addColorStop(.28, S.base); f.addColorStop(1, S.clair); b(s * .13, s * .15, f); g.strokeStyle = '#ffffff70'; g.lineWidth = s * .035; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * .22, s * .32); g.quadraticCurveTo(s * .21, s * .2, s * .34, s * .2); g.stroke(); }
  }
  nappe() { // toile à carreaux, lumière de fenêtre, ombre et porcelaine du bol
    const { z, d, soupe: s } = this, g = this.fond.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = s.nappe; g.fillRect(0, 0, z.W, z.H); const c = clamp(z.W / 9, 38, 58);
    g.fillStyle = s.raie; g.globalAlpha = .5; for (let x = -c / 2; x < z.W; x += c * 2) g.fillRect(x, 0, c, z.H); for (let y = c * .3; y < z.H; y += c * 2) g.fillRect(0, y, z.W, c); g.globalAlpha = 1;
    const t = toile(6, 6), q = t.getContext('2d'); q.strokeStyle = '#ffffff30'; q.lineWidth = 1; q.beginPath(); for (let i = -6; i < 12; i += 3) { q.moveTo(i, 6); q.lineTo(i + 6, 0); } q.stroke(); g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, z.W, z.H);
    g.save(); g.transform(1, .18, -.35, 1, 0, 0); g.fillStyle = '#ffffff24'; const L = Math.max(z.W, z.H); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) g.fillRect(z.W * .28 + i * L * .19, -L * .12 + j * L * .24, L * .17, L * .22); g.restore();
    const { x, y, r } = z.bol; for (const [o, a, k] of [[.05, .16, 1.02], [.13, .10, 1.03], [.2, .06, 1.02]]) { g.fillStyle = `rgba(10,20,40,${a})`; g.beginPath(); g.arc(x + r * o * .5, y + r * o, r * k, 0, TAU); g.fill(); }
    g.save(); g.translate(x, y); porcelaine(g, r, s.raie); g.restore();
  }
  pos(l) { const { x, y } = this.z.bol, a = l.a, [px, py] = this.bol.pente(Math.cos(a) * this.rl / this.R, Math.sin(a) * this.rl / this.R), m = this.calme ? 0 : 1; return [x + Math.cos(a) * this.rl * (l.rr ?? 1) + (px * 26 + Math.sin(this.t * .9 + l.ph) * 1.6) * m, y + Math.sin(a) * this.rl * (l.rr ?? 1) + (py * 26 + Math.cos(this.t * .8 + l.ph) * 1.8) * m]; }
  centre(k) { return [this.gx + (k % 10 + .5) * this.u, this.gy + ((k / 10 | 0) + .5) * this.u]; }
  onde(x, y, f, r) { const { bol } = this.z; if (!this.calme) this.bol.touche((x - bol.x) / this.R, (y - bol.y) / this.R, f, r); }
  /** La lettre sous le doigt, ou -1 ; k resserre la zone pendant un glissement. */
  touche(x, y, k = 1) { let best = -1, bd = (this.sl * .56 * k) ** 2; for (const l of this.lettres) { if (l.t < .5) continue; const a = l.a, d = (x - this.z.bol.x - Math.cos(a) * this.rl) ** 2 + (y - this.z.bol.y - Math.sin(a) * this.rl) ** 2; if (d < bd) { bd = d; best = l.i; } } return best; }
  caseSous(x, y) { const cx = Math.floor((x - this.gx) / this.u), cy = Math.floor((y - this.gy) / this.u), k = cy * 10 + cx; return cx >= 0 && cx < this.N.cols && cy >= 0 && this.N.cells.has(k) ? k : null; }
  lettre(i) { return this.lettres.find(l => l.i === i); }
  melange(ordre) { ordre.forEach((i, place) => { const l = this.lettre(i); let a = place / ordre.length * TAU - Math.PI / 2; while (a < l.a) a += TAU; l.de = l.a; l.vers = a; l.m = 0; }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; if (!this.calme) this.bol.touche(Math.cos(a) * .4, Math.sin(a) * .4, i % 2 ? -.35 : .35, 6); } }
  /** Les lettres du mot quittent le bol pour leurs cases. Rend la durée du vol. */
  envoie(cells, choix, pose) {
    cells.forEach((k, j) => { const c = this.cases.find(q => q.k === k), l = this.lettre(choix[j]), [x, y] = l ? this.pos(l) : this.centre(k), go = { x, y, k, ch: c.ch, t: -j * .065, dur: this.calme ? .01 : .5, c, pose: () => { c.vu = true; c.pleint = 0; c.saut = 1; pose(j); this.eclabousse(...this.centre(k), 5, .5); } }; this.vols.push(go); if (l) this.onde(x, y, .5, 3); });
    return .5 + cells.length * .065;
  }
  devoile(k) { const c = this.cases.find(q => q.k === k); c.vu = true; c.saut = 1; this.eclabousse(...this.centre(k), 9, .7, '#fff3c4'); if (this.visee === k) this.visee = null; }
  signale(cells) { cells.forEach((k, j) => { const c = this.cases.find(q => q.k === k); c.saut = 1 + j * .12; }); }
  eclabousse(x, y, n, f, c) { if (this.calme) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (60 + Math.random() * 130) * f; this.gouttes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90 * f, r: 1.4 + Math.random() * 2.6, t: 0, c: c || (i % 3 ? this.soupe.base : this.soupe.clair) }); } }
  /** Le bol se vide : le niveau est fini. */
  sert() { this.fini = this.t; this.but = 0; const m = this.cases; m.forEach(c => { c.saut = 1 + (c.x + c.y) * .1; }); if (!this.calme) { const { x, y, r } = this.z.bol; for (let i = 0; i < 46; i++) { const a = Math.random() * TAU, v = 160 + Math.random() * 330; this.gouttes.push({ x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .5, vx: Math.cos(a) * v * .7, vy: Math.sin(a) * v - 260, r: 5 + Math.random() * 6, t: -.1 * Math.random(), herbe: i % 4, w: Math.random() * 9 - 4, a }); } } }
  vit(dt) { // ressorts, bonds, clins d'œil, regard qui suit le doigt
    const b = this.z.bol, but = this.doigt && this.trait.length ? this.doigt : null, k = Math.min(1, dt * 9); this.regard[0] += ((but ? but[0] : b.x) - this.regard[0]) * k; this.regard[1] += ((but ? but[1] : b.y) - this.regard[1]) * k;
    this.convives.forEach((c, i) => {
      if (c.dans > 0) { c.dans -= dt; if (c.dans <= 0) { const [x, y] = this.bord(c, 14); this.eclabousse(x, y, 9, .8, '#fffdf4'); this.surConvive?.(i); } }
      if (c.la && c.dans <= 0) { c.v += ((1 - c.p) * 210 - c.v * 13) * dt; c.p += c.v * dt; }
      if (c.bond && (c.attente -= dt) <= 0) { c.bond = false; c.saut = 1; } if (c.saut > 0) c.saut = Math.max(0, c.saut - dt * 2.1); else if (this.fini && !this.calme && c.la) { c.saut = 1; c.force = .8 + i % 2 * .3; }
      c.cil -= dt; if (c.cil < -.13) c.cil = 1.8 + Math.random() * 3.4;
    });
  }
  bord(c, plus = 0) { const { x, y, r } = this.z.bol; return [x + Math.cos(c.a) * (r + plus), y + Math.sin(c.a) * (r + plus)]; }
  tablee() { // derrière le bol, donc découpés par son bord ; seules les mains passent devant
    const { g, z } = this, { x, y, r } = z.bol, h = this.hc, k = h / 100, vus = this.convives.filter(c => c.p > .01); if (!vus.length) return;
    const pose = (c, f) => { const [cx, cy] = this.bord(c), s = Math.sin(c.saut * Math.PI) * (c.force || 1), a = (c.a + Math.PI / 2) * .8 + (this.calme ? 0 : Math.sin(this.t * 1.7 + c.a * 5) * .035 + Math.sin(c.saut * TAU) * .09); g.save(); g.translate(cx, cy); g.rotate(a); f(c, s, .99 - Math.min(1.2, c.p)); g.restore(); };
    g.save(); g.beginPath(); g.rect(0, 0, z.W, z.H); g.arc(x, y, r - .5, 0, TAU, true); g.clip();
    for (const c of vus) pose(c, (c, s, bas) => {
      g.translate(0, (bas * 118 - s * 15) * k); g.scale(1 - s * .05, 1 + s * .08); g.fillStyle = '#0a14281f'; g.beginPath(); g.ellipse(h * .07, -h * .32, h * .46, h * .5, 0, 0, TAU); g.fill();
      g.drawImage(c.cv, -h * .85, -h * 1.25, h * 1.7, h * 1.7); const [ox, oy] = this.bord(c, h * .4), dx = this.regard[0] - ox, dy = this.regard[1] - oy, L = Math.hypot(dx, dy) || 1, a = -(c.a + Math.PI / 2) * .8, ux = dx / L, uy = dy / L; g.scale(k, k); visage(g, c.nom, ux * Math.cos(a) - uy * Math.sin(a), ux * Math.sin(a) + uy * Math.cos(a), c.cil < 0 || this.secousse > .25, this.secousse > .25 ? 0 : Math.max(s, this.fini ? .6 : 0));
    }); g.restore();
    for (const c of vus) if (c.p > .55) pose(c, (c, s) => { const m = CONVIVES[c.nom][3], q = clamp((c.p - .55) * 3); for (const e of [-1, 1]) { g.fillStyle = '#1d162633'; g.beginPath(); g.ellipse(e * h * .3 + 1, h * .035 + 2 - s * h * .3, h * .085 * q, h * .07 * q, 0, 0, TAU); g.fill(); g.fillStyle = m; g.strokeStyle = '#1d162699'; g.lineWidth = h * .022; g.beginPath(); g.ellipse(e * h * (.3 + s * .12), h * .02 - s * h * .3, h * .085 * q, h * .072 * q, 0, 0, TAU); g.fill(); g.stroke(); } });
  }
  avance(dt) {
    this.vit(dt);
    this.t += dt; const { bol } = this; if (!this.calme) { bol.avance(); if (Math.random() < dt * .8 && this.but) bol.touche(Math.random() * 1.3 - .65, Math.random() * 1.3 - .65, .07, 1.6); }
    this.niveau += clamp(this.but - this.niveau, -dt * 1.15, dt * 1.5); this.secousse = Math.max(0, this.secousse - dt * 2.6);
    for (const c of this.cases) { if (c.t < 1) c.t = Math.min(1, c.t + dt * 3); if (c.saut > 0) c.saut = Math.max(0, c.saut - dt * 2.4); if (c.pleint != null) { c.pleint += dt * 3.4; if (c.pleint >= 1) { c.pleint = null; c.plein = 1; } } }
    for (const l of this.lettres) {
      if (l.t < 1) { const b = l.t; l.t = Math.min(1, l.t + dt * 2.6); if (b < .75 && l.t >= .75) { const p = this.pos(l); this.onde(...p, .55, 3.4); this.eclabousse(...p, 4, .5); this.surPlouf?.(l.place); } }
      const pris = this.trait.includes(l.i); l.haut += ((pris ? 1 : 0) - l.haut) * Math.min(1, dt * 16);
      if (l.m != null) { l.m = Math.min(1, l.m + dt * 1.9); const e = l.m < .5 ? 4 * l.m ** 3 : 1 - (2 - 2 * l.m) ** 3 / 2; l.a = l.de + (l.vers - l.de) * e; l.rr = 1 - Math.sin(l.m * Math.PI) * .28; if (l.m === 1) { l.a = l.vers % TAU; l.m = null; l.rr = 1; } }
    }
    for (const v of this.vols) { v.t += dt; if (v.t >= v.dur && !v.fait) { v.fait = true; v.pose(); } } this.vols = this.vols.filter(v => !v.fait);
    for (const p of this.gouttes) { p.t += dt; if (p.t < 0) continue; p.vy += 640 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.herbe != null) p.a += p.w * dt; } this.gouttes = this.gouttes.filter(p => p.t < (p.herbe != null ? 1.8 : .55));
  }
  get vif() { return this.trait.length || this.vols.length || this.gouttes.length || this.bol.max > .02 || this.niveau !== this.but || this.secousse > 0 || this.demo || this.convives.some(c => c.la && (c.dans > 0 || Math.abs(c.v) > .02 || c.saut > 0 || c.bond)) || this.lettres.some(l => l.t < 1 || l.m != null || l.haut > .01) || this.cases.some(c => c.t < 1 || c.saut > 0 || c.pleint != null); }
  dessine() {
    const { g, z, d, u } = this; if (!z || !this.N) return; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, z.W, z.H); const { x, y } = z.bol, R = this.R;
    this.tablee();
    // Grille
    for (const c of this.cases) {
      if (c.t <= 0) continue; const e = rebond(clamp(c.t)), s = c.saut > 0 && c.saut <= 1 ? Math.sin(c.saut * Math.PI) : 0, [cx, cy] = this.centre(c.k), w = u * e * (1 + s * .1), yy = cy - s * u * .16;
      g.drawImage(c.plein ? this.pleine : this.vide, cx - w / 2, yy - w / 2, w, w);
      if (c.pleint != null) { const r = ease(clamp(c.pleint)); g.save(); g.beginPath(); g.roundRect(cx - w * .37, yy - w * .37, w * .74, w * .74, w * .15); g.clip(); g.beginPath(); g.arc(cx, yy, w * .56 * r, 0, TAU); g.clip(); g.drawImage(this.pleine, cx - w / 2, yy - w / 2, w, w); g.restore(); }
      if (this.visee === c.k) { g.strokeStyle = '#ffb300'; g.lineWidth = u * .09; g.beginPath(); g.roundRect(cx - w * .43, yy - w * .43, w * .86, w * .86, w * .2); g.stroke(); }
      if (c.vu && !this.vols.some(v => v.k === c.k && !c.plein)) { const p = pate(c.ch, u * .68 * d, this.soupe.fond), q = p.width / d * e * (1 + s * .12); g.drawImage(p, cx - q / 2, yy - q / 2, q, q); }
    }
    // Soupe
    const n = this.niveau; if (n > .01) {
      const r = R * (n < 1 ? Math.sqrt(n) * .97 + .03 * n : 1); if (!this.calme || this.peinte !== this.soupe) { this.bol.peint(this.calme ? 0 : this.t); this.peinte = this.soupe; }
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.drawImage(this.bol.cv, x - R * 1.03, y - R * 1.03, R * 2.06, R * 2.06);
      for (const o of this.yeux) { const [a, b] = this.bol.pente(o.u, o.v), ox = x + o.u * R + a * 40, oy = y + o.v * R + b * 40, s = o.s * R; g.fillStyle = '#ffd66a38'; g.beginPath(); g.arc(ox, oy, s, 0, TAU); g.fill(); g.strokeStyle = '#fff2b85c'; g.lineWidth = Math.max(.6, s * .16); g.beginPath(); g.arc(ox, oy, s, 2.6, 5.2); g.stroke(); }
      for (const p of this.garni) { const a = p.a + (this.calme ? 0 : Math.sin(this.t * .22 + p.ph) * .35), px = Math.cos(a) * p.r, py = Math.sin(a) * p.r, [sx, sy] = this.bol.pente(px / R, py / R); g.save(); g.translate(x + px + sx * 30, y + py + sy * 30); g.rotate(a * .7 + p.ph + sx); g.drawImage(p.cv, -p.s / 2, -p.s / 2, p.s, p.s); g.restore(); }
      g.restore(); g.strokeStyle = '#ffffff4d'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r - .7, .3, 2.3); g.stroke();
      if (!this.but) g.globalAlpha = clamp(n * 1.6 - .4);
      this.vermicelle(); const sx = Math.sin(this.secousse * 26) * 7 * this.secousse;
      for (const l of [...this.lettres].sort((a, b) => a.haut - b.haut)) { if (l.t <= 0) continue; const [lx, ly] = this.pos(l), chute = l.t < .75 ? 1 - l.t / .75 : 0, plouf = l.t > .75 && l.t < 1 ? Math.sin((l.t - .75) * 4 * Math.PI) * -.13 : 0, p = pate(l.ch, this.sl * .86 * d, this.soupe.fond), q = p.width / d * (1 + l.haut * .16 + chute * .9 + plouf); g.save(); g.translate(lx + (l.haut > .3 ? sx : 0), ly - l.haut * 4 - chute * R * .9); g.rotate(l.rot * (1 - l.haut) + (this.calme ? 0 : Math.sin(this.t * .7 + l.ph) * .05) + chute * 1.2); if (chute) g.globalAlpha *= clamp((1 - chute) * 3); g.drawImage(p, -q / 2, -q / 2, q, q); g.restore(); }
      g.globalAlpha = 1;
    }
    for (const v of this.vols) { const [tx, ty] = this.centre(v.k), t = clamp(v.t / v.dur), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, X = v.x + (tx - v.x) * e + Math.sin(t * Math.PI) * (v.x < z.W / 2 ? -26 : 26), Y = v.y + (ty - v.y) * e - Math.sin(t * Math.PI) * 40, p = pate(v.ch, this.sl * .86 * d, this.soupe.fond), s0 = p.width / d * 1.15, s1 = u * .68 * 1.5, q = s0 + (s1 - s0) * e; if (v.t >= 0) g.drawImage(p, X - q / 2, Y - q / 2, q, q); }
    for (const p of this.gouttes) { if (p.t < 0) continue; if (p.herbe != null) { g.save(); g.globalAlpha = clamp(3 - p.t * 1.8); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 5 + p.w))); g.fillStyle = [this.soupe.clair, '#5fb53a', '#ffe08a', this.soupe.raie][p.herbe]; g.beginPath(); g.ellipse(0, 0, p.r, p.r * .5, 0, 0, TAU); g.fill(); g.restore(); } else { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * (1 - p.t * 1.2), 0, TAU); g.fill(); } } g.globalAlpha = 1;
    if (this.demo) { const [a, b] = this.demo; g.fillStyle = '#ffffffd9'; g.strokeStyle = '#17263a'; g.lineWidth = 3; g.beginPath(); g.arc(a, b, 15, 0, TAU); g.fill(); g.stroke(); }
  }
  vermicelle() { // une nouille relie les lettres choisies et suit le doigt
    const pts = this.trait.map(i => this.pos(this.lettre(i))); if (this.doigt && pts.length) pts.push(this.doigt); if (pts.length < 2) return; const { g } = this, w = this.sl * .17; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i], L = Math.hypot(c - a, e - b) || 1, k = (i % 2 ? 1 : -1) * Math.min(10, L * .08) + (this.calme ? 0 : Math.sin(this.t * 5 + i) * 2.5); g.quadraticCurveTo((a + c) / 2 - (e - b) / L * k, (b + e) / 2 + (c - a) / L * k, c, e); }
    for (const [c, l, o] of [['#0000003d', w * 1.5, 3], [this.soupe.fond, w * 1.45, 0], ['#f2b850', w, 0], ['#ffe9ae', w * .62, -w * .1], ['#fffbe8', w * .2, -w * .22]]) { g.save(); g.translate(0, o); g.strokeStyle = c; g.lineWidth = l; g.stroke(); g.restore(); }
  }
}
