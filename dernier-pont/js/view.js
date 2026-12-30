// Affichage 3D : lit l'état de la partie et le dessine, sans jamais le modifier.
import * as T from '../vendor/three.module.min.js';
import * as M from './models.js';
import { createPuffs } from './particles.js';
import { createFeedback, COLORS } from './feedback.js';
import { createScenery, canvasTex, splat } from './scenery.js';
import { createText } from './text.js';
import { SX, SZ, radius, gateGood, gateText } from './sim.js';
import { ROAD, LW, laneX, MAX_SHOWN, WEAPONS, ZOMBIES, bossFor, isBig, themeFor } from './data.js';

const time = M.uniforms.uTime, dummy = new T.Object3D(), col = new T.Color();
const SIDES = [-1, 1], reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function createView(canvas, quality = 'haute') {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .5, 130);
  scene.fog = new T.Fog(0xffffff, 36, 78); scene.background = new T.Color();
  const hemi = new T.HemisphereLight(0xffffff, 0x888888, 2.15), sun = new T.DirectionalLight(0xffffff, 3.1);
  sun.position.set(-8, 15, -2); sun.target.position.set(0, 0, -11); scene.add(hemi, sun, sun.target);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 20, bottom: -20, near: 1, far: 45 }); sun.shadow.mapSize.set(1024, 1536); sun.shadow.bias = -.0012; sun.shadow.normalBias = .035; sun.shadow.radius = 2.5;
  const mat = M.material(), depth = M.depthMaterial(), ghost = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  let rich = quality !== 'légère', warming = false;

  // Un lot d'objets identiques dessinés en une fois
  class Batch {
    constructor(geo, max, material = mat, anim = true) {
      this.mesh = new T.InstancedMesh(geo, material, max); this.max = max; this.i = 0;
      this.mesh.frustumCulled = false; this.mesh.count = 0;
      if (anim) { this.ph = new T.InstancedBufferAttribute(new Float32Array(max * 2), 2); geo.setAttribute('phase', this.ph); }
      this.mesh.setColorAt(0, col.set(1, 1, 1)); this.mesh.instanceMatrix.usage = this.mesh.instanceColor.usage = T.DynamicDrawUsage; if (this.ph) this.ph.usage = T.DynamicDrawUsage; scene.add(this.mesh);
    }
    // ombre portée ; low : silhouette simple qui projette l'ombre à la place du modèle détaillé
    shadow(low) {
      let m = this.mesh; m.receiveShadow = true;
      if (low) { low.setAttribute('phase', this.ph); m = this.caster = new T.InstancedMesh(low, ghost, this.max); m.instanceMatrix = this.mesh.instanceMatrix; m.frustumCulled = false; m.count = 0; scene.add(m); }
      m.castShadow = true; m.customDepthMaterial = depth; return this;
    }
    start() { this.i = 0; }
    add(x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, r = 1, g = 1, b = 1, phase = 0, speed = 0, rx = 0, rz = 0) {
      if (this.i >= this.max) return;
      const i = this.i++, m = this.mesh.instanceMatrix.array, c = this.mesh.instanceColor.array, o = i * 16;
      if (rx || rz) { dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sz); dummy.rotation.set(rx, ry, rz); dummy.updateMatrix(); dummy.matrix.toArray(m, o); }
      else { const C = ry ? Math.cos(ry) : 1, S = ry ? Math.sin(ry) : 0; m[o] = C * sx; m[o + 1] = 0; m[o + 2] = -S * sx; m[o + 3] = 0; m[o + 4] = 0; m[o + 5] = sy; m[o + 6] = 0; m[o + 7] = 0; m[o + 8] = S * sz; m[o + 9] = 0; m[o + 10] = C * sz; m[o + 11] = 0; m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1; }
      c[i * 3] = r; c[i * 3 + 1] = g; c[i * 3 + 2] = b; if (this.ph) { this.ph.array[i * 2] = phase; this.ph.array[i * 2 + 1] = speed; }
    }
    end() {                                      // n'envoie à la carte graphique que ce qui sert, et rien pour un lot vide
      const n = this.i, m = this.mesh; m.count = warming ? Math.max(1, n) : n; m.visible = m.count > 0; if (this.caster) { this.caster.count = m.count; this.caster.visible = m.visible && (rich || warming); }
      if (!n) return; send(m.instanceMatrix, n * 16); send(m.instanceColor, n * 3); if (this.ph) send(this.ph, n * 2);
    }
  }
  function send(a, n) { a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true; }
  const flat = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
  const disc = new T.CircleGeometry(.5, 24).rotateX(-Math.PI / 2);
  // proche : modèle détaillé avec ombre ; loin : modèle léger
  const two = (f, near, far) => { const a = new Batch(M.crowd(f), near).shadow(M.light(f)), b = new Batch(M.light(f), far); return { start() { a.start(); b.start(); }, add(x, y, z, sx, sy, sz, ry, r, g, bl, ph, sp, rx, rz) { (z > -19 && a.i < near && (rich || z > -9) ? a : b).add(x, y, z, sx, sy, sz, ry, r, g, bl, ph, sp, rx, rz); }, end() { a.end(); b.end(); } }; };
  const contact = canvasTex(64, 64, c => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const goo = canvasTex(256, 256, c => splat(c, 128, 128, 62, '#fff'));
  const B = {
    goo: new Batch(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), 90, flat(0xffffff, { map: goo, transparent: true, opacity: .62, depthWrite: false }), false),
    shadow: new Batch(new T.PlaneGeometry(1.25, 1.25).rotateX(-Math.PI / 2), 420, flat(0x2a1830, { map: contact, transparent: true, opacity: .5, depthWrite: false }), false),
    soldier: new Batch(M.soldier(), 24).shadow(M.light(M.soldier)), troop: new Batch(M.crowd(M.soldier), MAX_SHOWN + 20).shadow(M.light(M.soldier)),
    walker0: two(M.walkers[0], 60, 130), walker1: two(M.walkers[1], 60, 130), walker2: two(M.walkers[2], 60, 130), runner: two(M.runner, 60, 90), brute: new Batch(M.crowd(M.brute), 16).shadow(M.light(M.brute)),
    crate: new Batch(M.crate(), 6).shadow(), barrel: new Batch(M.barrel(), 10).shadow(),
    bullet: new Batch(new T.BoxGeometry(.07, .07, .95), 700, flat(0xfff6c8), false),
    rocket: new Batch(M.build([{ g: M.cyl(.07, .07, .42, 10), p: [0, 0, 0], r: [1.571, 0, 0], c: 0x4d6b3a }, { g: M.cyl(0, .09, .2, 10), p: [0, 0, -.3], r: [-1.571, 0, 0], c: 0xd9442e, m: .6 }, ...[0, 1, 2, 3].map(i => ({ g: M.box(.02, .2, .12), p: [0, 0, .2], r: [0, 0, i * .785], c: 0x2b2f3d }))]), 200),
    bit: new Batch(new T.DodecahedronGeometry(.1), 500, new T.MeshLambertMaterial(), false), shell: new Batch(M.cyl(.022, .022, .1, 6).rotateZ(1.571), 60, new T.MeshLambertMaterial({ color: 0xf0b03a, emissive: 0x5a3400 }), false),
    acid: new Batch(M.ball(.4), 16, flat(0xffffff), false),
    bomb: new Batch(M.build([{ g: M.cap(.24, .6), p: [0, .5, 0], c: 0x3a4152, m: .7 }, { g: M.cyl(0, .22, .3, 12), p: [0, 0, 0], r: [3.1416, 0, 0], c: 0xd9442e, m: .5 }, ...[0, 1].map(i => ({ g: M.box(.7, .3, .04), p: [0, 1.05, 0], r: [0, i * 1.571, 0], c: 0x232733 }))]), 16),
    coin: new Batch(M.build([{ g: M.cyl(.2, .2, .05, 20), p: [0, 0, 0], r: [1.571, 0, 0], c: 0xffc61a, m: 1 }, { g: M.ring(.19, .025), p: [0, 0, 0], c: 0xffdf6a, m: 1 }, { g: M.box(.06, .2, .07), p: [0, 0, 0], c: 0xd98a00, m: 1 }]), 64),
  };
  Object.assign(B, {                              // panneaux et dangers : des lots aussi, rien n'est créé en cours de partie
    back: new Batch(M.rbox(4.24, 2.18, .12, .05), 18, new T.MeshLambertMaterial({ color: 0xdfe4ec }), false).shadow(),
    lane: new Batch(new T.PlaneGeometry(1, 24).rotateX(-Math.PI / 2), 4, flat(0xff1f2e, { transparent: true, depthWrite: false, fog: false }), false),
    pool: new Batch(disc, 12, flat(0xffffff, { transparent: true, depthWrite: false, fog: false }), false),
    laser: new Batch(new T.PlaneGeometry(1, 24).rotateX(-Math.PI / 2), 2, flat(0xffffff, { transparent: true, opacity: .8, depthWrite: false, fog: false }), false),
    wall: new Batch(M.wall(), 8).shadow(), keg: new Batch(M.keg(), 8).shadow(), snowball: new Batch(M.snowball(), 8).shadow(),
    guard: new Batch(M.ball(1, 26, 18), 1, flat(0x5ac8ff, { transparent: true, opacity: .3, depthWrite: false, fog: false }), false),
  });
  const STYLE = { ice: [0x1f9be0, 0xd8f6ff], fire: [0xff6a1e, 0x3a3f4c], ghost: [0xd06bff, 0xd8e0ff], blood: [0xe0203a, 0xb0142c], candy: [0xff4fa8, 0xff4fa8] }, ACID = [0xb7e000, 0xd4ea4e], hue = h => STYLE[h.style] || ACID;
  const HOT = new T.Color(0xff6a1e);
  const WALK = [B.walker0, B.walker1, B.walker2], look = z => z.type === 'walker' ? WALK[Math.floor(z.ph * 10) % 3] : B[z.type];
  B.shadow.mesh.renderOrder = 1; B.goo.mesh.renderOrder = 0; B.shadow.mesh.position.y = B.goo.mesh.position.y = 0;
  const guns = M.gun.map(g => new Batch(M.crowd(g), MAX_SHOWN + 8));
  // Chaque boss est construit la première fois qu'il s'affiche dans le menu, jamais en pleine partie.
  const bossB = {}, bossOf = id => { let b = bossB[id]; if (!b) { const f = M.bosses[id]; b = bossB[id] = new Batch(f(), 1).shadow(M.light(f)); const c = b.caster; c.userData.cast = true; c.castShadow = rich; b.start(); } return b; };
  const glow = createPuffs(scene, 900, true), smoke = createPuffs(scene, 320, false), land = createScenery(scene, Batch, mat, glow, smoke);
  const party = createFeedback(scene, Batch, glow, smoke, guns);
  const MN = 90, moteP = new Float32Array(MN * 3).map((_, i) => i % 3 === 0 ? Math.random() * 26 - 13 : i % 3 === 1 ? Math.random() * 11 : Math.random() * 46 - 38); let moteDir = 1, moteC = 0xffffff;

  /* ---- panneaux de bonus ---- */
  const text = createText(scene), kindOf = g => g.mask ? 'mystery' : !gateGood(g) ? 'bad' : g.kind === 'gun' || g.kind === 'dmg' || g.kind === 'rate' ? 'power' : 'good', TINT = { bad: 0xe5303e, power: 0xf58a0b, good: 0x1f6bf0, mystery: 0x8a3fe0 };
  // Les panneaux sont construits pour une voie de 4,5 m, puis réduits à la largeur réelle.
  const pw = () => LW - .34, panelH = 2.1;
  const poleGeo = M.build([{ g: M.cyl(.07, .07, 3.5, 10), p: [0, 1.75, 0], c: 0xffffff, m: .8 }, { g: M.rbox(.34, .24, .34, .04), p: [0, .12, 0], c: 0x4a5060 }, ...[-.12, .12].map(x => ({ g: M.ball(.04, 7, 5), p: [x, .25, .1], c: 0xc6ced8 })), { g: M.cyl(.1, .1, .08, 10), p: [0, 3.5, 0], c: 0xffc61a }]);
  const beamGeo = M.build([...[3.12, 3.44].map(y => ({ g: M.cyl(.045, .045, 4.4, 8), p: [0, y, 0], r: [0, 0, 1.571], c: 0xffffff })), ...Array.from({ length: 9 }, (_, i) => ({ g: M.cyl(.028, .028, .52, 6), p: [(i - 4) * .47, 3.28, 0], r: [0, 0, i % 2 ? .9 : -.9], c: 0xdfe4ec }))]);
  const strip = canvasTex(64, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#000'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 64, 128); }, false), stripGeo = new T.PlaneGeometry(4.2, 2.6).rotateX(-Math.PI / 2);
  B.pole = new Batch(poleGeo, 36).shadow(); B.beam = new Batch(beamGeo, 18).shadow();
  B.strip = new Batch(stripGeo, 18, flat(0xffffff, { alphaMap: strip, transparent: true, opacity: .75, depthWrite: false }), false);
  function drawGateSign(g) {                     // un panneau = quelques rectangles pris dans l'image des textes
    const PW = pw(), w = LW / 4.5; for (const s of SIDES) B.pole.add(g.x0 + s * (LW / 2 - .09), 0, g.z - .12); B.beam.add(g.x0, 0, g.z - .12, w, 1, 1);
    if (g.taken) return; const fold = g.used ? Math.max(0, 1 - g.z * .4) : 1; if (!fold) return;
    const k = 1 + g.hot * .05, y = 1.9, kind = kindOf(g), S = text.signs, z = g.z + .08 + (g.dz || 0); B.back.add(g.x, y, z - .08, k * w, k * fold, k);
    S.quad(kind, g.x, y, z, 0, 0, PW * k, panelH * k * fold, 0xffffff, 1);
    if (g.mask) S.str('p', '?', g.x, y, z + .02, 0, 1.8 * k, 0xffffff, 1);
    else { const t = g.label && g.shownV === g.v ? g.label : (g.shownV = g.v, g.label = gateText(g)); if (t[0]) { if (fold === 1) S.str('p', t[0], g.x, y, z + .02, .22 * k, 1.35 * k, 0xffffff, 1, PW - .5); S.word(t[1], g.x, y, z + .02, -.64 * k * fold, .62 * k, fold, PW - .5); } else S.word(t[1], g.x, y, z + .02, -.62 * k * fold, .62 * k, fold, PW - .4); }
    if (g.used) return; const c = TINT[kind]; col.set(c); B.strip.add(g.x, .035, g.z, w, 1, 1, 0, col.r, col.g, col.b); for (const s of SIDES) glow.add(g.x0 + s * (LW / 2 - .09), 3.62, g.z, .9 + g.hot * .5, c, .9);
    if (g.hot > .8 && Math.random() < .3) glow.emit(g.x + (Math.random() - .5) * 3, 1 + Math.random() * 1.8, g.z + .3, { vy: 1.5, life: .4, s0: .5, s1: .1, c: 0xffffff, a: .8 });
    if (g.kind === 'gun' && !g.mask) guns[g.v].add(g.x, 2.15, z + .42, 2.5 * w, 2.5 * w, 2.5 * w, 1.571);
  }
  const label = (t, x, y, z, color = 0xffffff, size = 1, a = 1) => text.over.str('o', t, x, y, z, 0, 1.08 * size, color, a, 0);

  /* ---- icônes de bonus à ramasser ---- */
  const icons = {}, faceGeo = new T.CircleGeometry(.68, 30).translate(0, 0, .09);
  const shapes = {
    rage: ['#e8372c', c => { c.moveTo(74, 18); c.lineTo(36, 72); c.lineTo(62, 72); c.lineTo(52, 112); c.lineTo(94, 54); c.lineTo(67, 54); c.closePath(); }],
    shield: ['#0b57d8', c => { c.moveTo(64, 20); c.lineTo(100, 34); c.quadraticCurveTo(100, 88, 64, 110); c.quadraticCurveTo(28, 88, 28, 34); c.closePath(); }],
    strike: ['#2b2f3d', c => { c.moveTo(64, 14); c.lineTo(80, 40); c.lineTo(80, 78); c.lineTo(98, 100); c.lineTo(30, 100); c.lineTo(48, 78); c.lineTo(48, 40); c.closePath(); }],
    cash: ['#e39a00', c => { c.arc(64, 64, 36, 0, 7); c.moveTo(84, 64); c.arc(64, 64, 20, 0, 7, true); }],
  };
  for (const k in shapes) icons[k] = B['icon' + k] = new Batch(faceGeo, 6, flat(0xffffff, { fog: false, map: canvasTex(128, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = shapes[k][0]; c.beginPath(); c.arc(64, 64, 55, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); shapes[k][1](c); c.fill(); }) }), false);

  /* ---- effets ---- */
  const bits = [], binB = [];
  const spray = (x, y, z, n, c, p = 1) => { col.set(c); for (let i = 0; i < n && bits.length < 480; i++) { const q = binB.pop() || {}; q.x = x; q.y = y; q.z = z; q.vx = (Math.random() - .5) * 7 * p; q.vy = 2 + Math.random() * 5 * p; q.vz = (Math.random() - .5) * 7 * p; q.t = .5 + Math.random() * .4; q.s = .6 + Math.random() * .9; q.r = col.r; q.g = col.g; q.b = col.b; bits.push(q); } };
  const boomGeo = M.ball(1, 16, 10), boomPool = Array.from({ length: 14 }, () => { const m = new T.Mesh(boomGeo, flat(0xffa52e, { transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  const boom = (x, z, r, c = 0xffa52e) => { const m = boomPool.find(m => !m.visible) || boomPool[0]; m.visible = true; m.position.set(x, .5, z); m.material.color.set(c); m.userData = { t: 0, r }; };
  const fire = (x, y, z, r) => { for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28, d = Math.random() * r * .6; glow.emit(x + Math.cos(a) * d, y + Math.random() * .6, z + Math.sin(a) * d, { vx: Math.cos(a) * r, vz: Math.sin(a) * r, vy: 1 + Math.random() * 2, life: .3 + Math.random() * .3, s0: r * .9, s1: r * .3, c: i % 3 ? 0xff7a1e : 0xffe08a, a: .9 }); }
    for (let i = 0; i < 7; i++) { const a = Math.random() * 6.28; smoke.emit(x + Math.cos(a) * r * .4, y + .3, z + Math.sin(a) * r * .4, { vx: Math.cos(a) * 1.2, vz: Math.sin(a) * 1.2, vy: 1.5 + Math.random() * 1.6, life: .9 + Math.random() * .8, s0: r * .4, s1: r * 1.25, c: i % 2 ? 0x3d343c : 0x6a5c60, a: .55 }); }
    glow.emit(x, .8, z, { life: .16, s0: r * 5, s1: r * 5.5, c: 0xffc070, a: 1 }); };
  const dust = (x, z, n, c = 0xd8c4ae, k = 1) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; smoke.emit(x + Math.cos(a) * .4 * k, .25, z + Math.sin(a) * .4 * k, { vx: Math.cos(a) * 2.2 * k, vz: Math.sin(a) * 2.2 * k, vy: .6 + Math.random(), life: .5 + Math.random() * .5, s0: .4 * k, s1: 1.4 * k, c, a: .5 }); } };
  const stain = (x, z, s, c) => { if (stains.length > 85) stains.shift(); col.set(c); stains.push({ x, z, s, a: Math.random() * 6.28, r: col.r, g: col.g, b: col.b, t: 0 }); };
  let shake = 0, lunge = 0, lean = 0, lastX = 0, bossFall = null, cheer = 9, prevGun = 0, curGun = 0, swapT = 9, shownN = 0, punch = 0, gain = 0, first = true, plus = null; const pop = [], bodies = [], coins = [], stains = [], shells = [];

  let lastR = 1, shieldUp = false; const R0 = (a, b) => a + Math.random() * (b - a);
  party.drop = (x, z) => { if (coins.length < 90) coins.push({ x, y: .8, z, vx: Math.random() * 5 - 2.5, vy: 5 + Math.random() * 4, t: 0 }); };
  function reward(kind, d) { party.power(lastX, lastR, COLORS[kind], kind === 'squad' ? 8 : 18); cheer = 0; punch = 1; if (d) plus = { t: 0, text: '+' + d, c: 0x8dffb0 }; }
  function newGun(w, x, y, z) { cheer = 9; prevGun = curGun; curGun = w; swapT = -99; party.weapon(w, x, y, z, () => { swapT = 0; cheer = 0; party.power(lastX, lastR, COLORS.gun, 10); shake = Math.max(shake, .3); }); }
  // achats : la scène du menu réagit à chaque amélioration
  function buy(e) {
    if (e.id === 'squad') { party.ring(0, 0, 2.6, COLORS.squad); party.later(.42, () => { cheer = 0; }); return; }
    if (e.id === 'weapon') return newGun(e.w, 0, 4.6, -2);
    cheer = 0; party.power(0, lastR, COLORS[e.id], e.id === 'loot' ? 6 : 14);
    if (e.id === 'damage') for (let i = 0; i < 12; i++) party.later(i * .05, () => { const a = Math.random() * 6.28, x = Math.cos(a) * lastR * .7, z = Math.sin(a) * lastR * .7; glow.emit(x, 1, z, { vy: 22, life: .5, s0: .5, s1: .3, c: 0xffd27a, a: 1 }); glow.emit(x, 1.1, z, { life: .1, s0: 1.7, s1: .5, c: 0xffb84a, a: 1 }); });
    if (e.id === 'armor') armorT = 1.3; if (e.id === 'strike') party.jets(3.6); if (e.id === 'loot') { party.coins(0, 0, 32); }
  }
  let armorT = 0, wind = null, lastBoss = null;

  // Le pont reprend vie : un cran de fête de plus à chaque bon choix, un de moins à chaque piège, tout pour la victoire.
  let merit = 0, rows = 8, stage = 1, pulse = 0;
  const score = (d, now) => { merit = Math.max(0, merit + d); pulse = now ? .001 : .38; };
  function cheerOn(G, dt, menu) {
    if (menu) { if (pulse) { pulse = 0; land.party(stage = Math.min(8, stage + 1), true, false, reduced.matches); } return; }
    rows = G.rows || 8; if (!pulse || (pulse -= dt) > 0) return; pulse = 0; const was = stage;
    stage = G.phase === 'won' ? 8 : G.phase === 'lost' ? 0 : 1 + Math.round(7 * Math.min(1, merit / (rows * .7)));
    land.party(stage, G.phase === 'won' || stage >= was, G.phase === 'won', reduced.matches);
  }
  const firework = (x, y, z, c) => { glow.emit(x, y, z, { life: .3, s0: 1, s1: 7, c, a: 1 }); for (let i = 0; i < 22; i++) { const a = i * .5712, v = 4 + i % 3 * 1.6; glow.emit(x, y, z, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 1.5, life: .8 + i % 4 * .12, s0: 1.3, s1: .3, c: i % 4 ? c : 0xffffff, a: 1 }); } };

  function fx(e) {
    if (e.k === 'gate') score(e.good ? 1 : -1); if (e.k === 'loot') score(.5); if (e.k === 'lost' || e.k === 'bossdie') score(0, true); if (e.k === 'buy') score(0);
    if (e.k === 'zdie') {
      if (bodies.length < 70) bodies.push({ x: e.x, z: e.z, type: e.type, ph: e.ph || 0, t: 0, a: Math.random() * 1.4 - .7, v: e.how ? 5 : 2.4, spin: e.how ? Math.random() * 6 - 3 : 0 });
      for (let i = 0; i < (e.big ? 5 : 1) && coins.length < 60; i++) coins.push({ x: e.x, y: .8, z: e.z, vx: Math.random() * 4 - 2, vy: 5 + Math.random() * 2, t: 0 });
      spray(e.x, .7, e.z, e.big ? 22 : e.how === 'boom' ? 4 : 6, 0x8fc44a, e.big ? 1.4 : 1); stain(e.x + Math.random() * .6 - .3, e.z, e.big ? 2.8 : .9 + Math.random() * .9, 0x6f9a2a); smoke.emit(e.x, .8, e.z, { vy: .6, life: .35, s0: .4, s1: e.big ? 2.6 : 1.2, c: 0x9ac84a, a: .5 }); if (e.big) shake = Math.max(shake, .2); }
    if (e.k === 'sdie') { spray(e.x, .8, e.z, Math.min(26, 5 * e.n), 0x2f6ff0); dust(e.x, e.z, 3); stain(e.x, e.z, .8, 0x9c2036); shake = Math.max(shake, .12 + Math.min(.4, e.n * .03)); }
    if (e.k === 'block') { if (shieldUp) party.shieldHit(); } if (e.k === 'block') spray(e.x, .9, e.z, 5, 0x9fd0ff);
    if (e.k === 'hit' && Math.random() < .35) { spray(e.x, .8, e.z, 1, 0xffe08a, .6); glow.emit(e.x, .9, e.z, { life: .12, s0: .9, s1: .3, c: 0xffd27a, a: 1 }); }
    if (e.k === 'boom') { fire(e.x, .5, e.z, e.r * .8); if (e.r > 2.5) { boom(e.x, e.z, e.r); stain(e.x, e.z, e.r * 1.7, 0x2a2228); shake = Math.max(shake, .35); spray(e.x, .5, e.z, 14, 0xff8a2a, 1.5); } }
    if (e.k === 'slam') { shake = .6; for (let i = 0; i < 6; i++) dust(e.x + Math.random() * 3 - 1.5, e.z + 2 - i * 2, 3, 0xd8c4ae, 1.6); for (let i = 0; i < 4; i++) spray(e.x + (Math.random() - .5) * 3, .2, e.z - i * 2, 9, 0xcbb9a8, 1.3); }
    if (e.k === 'splat') { const [a, c] = hue(e); stain(e.x, e.z, 2.4, a); dust(e.x, e.z, 6, c, 1.2); spray(e.x, .3, e.z, 12, a); if (e.style === 'fire') fire(e.x, .4, e.z, 1.1); }
    if (e.k === 'blink') for (const x of [e.x, e.to]) { for (let i = 0; i < 10; i++) smoke.emit(x + R0(-1, 1), R0(.3, 4), e.z + R0(-.6, .6), { vy: 1, life: R0(.4, .8), s0: .8, s1: 2.6, c: 0x9fa8e8, a: .6 }); glow.emit(x, 2, e.z, { life: .3, s0: 6, s1: 1, c: 0xaab8ff, a: 1 }); }
    if (e.k === 'drain') for (let i = 0; i < 8; i++) { const u = R0(.8, 1.1); glow.emit(e.x, 1, e.z, { vx: (e.to[0] - e.x) / u, vz: (e.to[1] - e.z) / u, vy: 1.5, life: u, s0: .8, s1: .5, c: 0xff2a48, a: 1 }); }
    if (e.k === 'guard') { const b = lastBoss; if (b) glow.emit(b.x, 2.5, b.z, { life: .4, s0: 3, s1: 9, c: 0x5ac8ff, a: .9 }); }
    if (e.k === 'wind') wind = { t: 2.3, side: e.side };
    if (e.k === 'loot') { dust(e.x, e.z, 9, 0xd9b88c, 1.4); glow.emit(e.x, 1.6, e.z, { life: .4, s0: 2, s1: 7, c: 0xffd23a, a: .9 }); spray(e.x, .8, e.z, 26, 0xc07a3a, 1.4); spray(e.x, 1.2, e.z, 12, 0xffd23a, 1.2); party.shatter(e.x, .7, e.z, 2.4, 1.2, 0xc88444, 26); party.ring(e.x, e.z, 3.4, COLORS.gun);
      if (e.gun) newGun(e.w, e.x, 2.3, e.z); else if (e.n) reward('squad', e.n); else reward('dmg'); }
    if (e.k === 'reveal') { party.shatter(e.x, 1.9, e.z + .3, pw(), 2, 0x8a3fe0, 16); glow.emit(e.x, 1.9, e.z + .6, { life: .35, s0: 2, s1: 6, c: e.good ? 0x9fd0ff : 0xff6a70, a: .9 }); }
    if (e.k === 'crash') { dust(e.x, e.z, 9, 0xd9b88c, 1.4); spray(e.x, .8, e.z, 24, e.wall ? 0xcbb9a8 : 0xc07a3a, 1.4); shake = .45; }
    if (e.k === 'gate') {
      lunge = 1; const kind = e.kind === 'add' || e.kind === 'mul' || e.kind === 'div' ? 'squad' : e.kind;
      party.shatter(e.x, 1.9, .1, pw(), 2, e.good ? kind === 'squad' ? 0x1f6bf0 : 0xf58a0b : 0xd3222f);
      if (!e.good) { party.ring(lastX, 0, radius({ n: e.d < 0 ? 40 : 10 }), COLORS.bad); shake = Math.max(shake, .4); plus = { t: 0, text: '\u2212' + Math.abs(e.d), c: 0xff6a70 }; for (let i = 0; i < Math.min(14, -e.d); i++) { const a = Math.random() * 6.28, d = Math.random() * 2; spray(lastX + Math.cos(a) * d, .8, Math.sin(a) * d, 3, 0x2f6ff0, 1.3); smoke.emit(lastX + Math.cos(a) * d, .6, Math.sin(a) * d, { vy: 1.5, life: .7, s0: .4, s1: 1.4, c: 0xc0303c, a: .55 }); } }
      else if (e.gun) newGun(e.v, e.x, 2.2, .3); else reward(kind, e.d);
    }
    if (e.k === 'item') { party.ring(e.x, 0, 3, COLORS[e.kind]); for (let i = 0; i < 14; i++) { const a = i * .449; glow.emit(e.x, 1.2, 0, { vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, life: .4, s0: .8, s1: .1, c: COLORS[e.kind], a: 1 }); }
      if (e.kind === 'rage') { party.power(lastX, lastR, COLORS.rage, 12); shake = Math.max(shake, .3); cheer = 0; } if (e.kind === 'shield') party.ring(lastX, 0, lastR + 2.5, COLORS.shield); if (e.kind === 'cash') party.coins(lastX, 0, 26); if (e.kind === 'strike') reward('strike'); }
    if (e.k === 'strike') { party.jets(8.2); shake = Math.max(shake, .25); }
    if (e.k === 'buy') buy(e);
    if (e.k === 'bossdie') { cheer = 0; party.ring(e.x, e.z, 9, 0xffe08a, { life: .9 }); for (let i = 0; i < 3; i++) party.later(.35 + i * .35, () => party.confetti(R0(-3, 3), .5, R0(-6, 1), 60)); party.later(.5, () => party.coins(e.x, e.z, 34)); if (!reduced.matches) for (let i = 0; i < 7; i++) party.later(.25 + i * .33, () => firework((i % 2 ? 1 : -1) * R0(3, 9), R0(5, 9), R0(-34, -26), [0xffc61a, 0xff5a7a, 0x5ab8ff, 0x8ce05a][i % 4])); bossFall = { ...e, t: 0 }; for (let i = 0; i < 4; i++) fire(e.x + Math.random() * 3 - 1.5, 1 + i * .7, e.z, 2.2); stain(e.x, e.z, 6, 0x6f9a2a); for (let i = 0; i < 5; i++) boom(e.x + (Math.random() - .5) * 3, e.z + (Math.random() - .5) * 2, 2 + Math.random() * 2); spray(e.x, 2, e.z, 90, 0x8fc44a, 2.4); spray(e.x, 2, e.z, 70, 0xffd23a, 2.6); shake = .9; }
  }

  function theme(level) {
    const t = themeFor(level);
    scene.fog.color.set(t.fog); scene.background.set(t.fog); land.theme(t); moteC = t.mote; moteDir = t.name.includes('Givre') ? -1.6 : 1;
    hemi.color.set(t.sky); hemi.groundColor.set(t.ground); sun.color.set(t.sun); M.uniforms.uSunC.value.set(t.sun); M.uniforms.uRim.value.set(t.glow);
  }
  function reset(level) { theme(level); land.lanes(); land.settle(stage = 1); merit = pulse = 0; if (W) resize(); frame = 0; bits.length = bodies.length = coins.length = pop.length = stains.length = shells.length = 0; glow.clear(); smoke.clear(); party.clear(); first = true; cheer = swapT = 9; plus = null; armorT = punch = 0; bossFall = wind = null; bossOf(bossFor(level).id); boomPool.forEach(b => b.visible = false); shake = 0; }

  let W = 0, H = 0, frame = 0, ratio = 1, sign, dock; const best = () => Math.min(devicePixelRatio || 1, 2);
  function resize() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); cam.aspect = W / Math.max(1, H); const h = 2 * Math.atan((ROAD + 1.25) / 17.5); cam.fov = Math.min(90, Math.max(54, T.MathUtils.radToDeg(2 * Math.atan(Math.tan(h / 2) / cam.aspect)))); cam.updateProjectionMatrix(); frame = 0; }
  // Couper les ombres sans toucher aux réglages des matières : sinon tout serait recompilé, donc figé.
  function setQuality(q, start) { quality = q; rich = q !== 'légère'; ratio = rich ? Math.min(best(), start || 2) : 1; scene.traverse(o => { if (o.castShadow) o.userData.cast = true; if (o.userData.cast) o.castShadow = rich; }); if (rich || start !== undefined) sun.castShadow = rich; renderer.shadowMap.autoUpdate = rich; renderer.shadowMap.needsUpdate = true; tune = { t: 0, n: 0, tries: 0, last: 0 }; resize(); }
  // Netteté adaptée au téléphone : on baisse par paliers tant que cela rend le jeu plus fluide.
  let tune;
  function watch(dt) {
    if (tune.done || dt > .2) return; tune.t += dt; if (++tune.n < 75) return; const avg = tune.t / tune.n; tune.t = tune.n = 0;
    if (tune.last && avg > tune.last * .93) { if (avg > .028 && avg < .036) { ratio = Math.min(best(), ratio + .25); resize(); tune.done = true; return; } }      // écran bridé à 30 images/s : inutile de baisser plus
    if (avg < .0195) { tune.last = 0; return; } tune.last = avg; if (ratio > 1) { ratio = Math.max(1, ratio - .25); resize(); } else if (rich && avg > .024) { setQuality('légère'); tune.done = true; } else tune.done = true;
  }

  function draw(G, dt, menu) {
    time.value += dt;
    for (const k in B) B[k].start(); for (const g of guns) g.start(); for (const k in bossB) bossB[k].start();
    glow.start(); smoke.start(); party.start();
    text.signs.start(); text.over.start();
    const dist = G.dist, moving = G.phase === 'run' && !menu;

    // décor
    cheerOn(G, dt, menu); land.draw(dist, rich, dt); const run = moving ? 6 : 0;
    for (let i = 0; i < MN; i++) { const k = i * 3; moteP[k] += Math.sin(time.value + i) * dt * .5; moteP[k + 1] += moteDir * dt * (.5 + i % 5 * .2); moteP[k + 2] += (moving ? 6 : .3) * dt; if (moteP[k + 1] > 11) moteP[k + 1] = 0; if (moteP[k + 1] < 0) moteP[k + 1] = 11; if (moteP[k + 2] > 9) moteP[k + 2] -= 46; glow.add(moteP[k], moteP[k + 1], moteP[k + 2], .16 + i % 4 * .05, moteC, .5 + .5 * Math.sin(time.value * 2 + i)); }
    for (let i = stains.length - 1; i >= 0; i--) { const q = stains[i]; q.t += dt; q.z += run * dt; if (q.z > 10) { stains.splice(i, 1); continue; } const k = q.s * Math.min(1, .4 + q.t * 5); B.goo.add(q.x, .012 + i % 20 * .0008, q.z, k, 1, k, q.a, q.r, q.g, q.b); }

    // escouade
    // pop[i] : négatif = attend son tour, 0 à 1 = tombe du ciel, 1 à 1,6 = se réceptionne
    const shown = Math.min(G.n, MAX_SHOWN), had = pop.length; pop.length = Math.min(had, shown); for (let i = pop.length; i < shown; i++) pop[i] = first ? 2 : -(i - had) * Math.min(.09, 1.6 / (shown - had)); if (first) { shownN = G.n; curGun = prevGun = G.weapon; } first = false;
    lastR = radius(G); shieldUp = G.shield > 0; cheer += dt; swapT += dt; armorT = Math.max(0, armorT - dt); if (!party.waiting && curGun !== G.weapon) { prevGun = curGun = G.weapon; }
    lean += (Math.max(-.5, Math.min(.5, (G.x - lastX) / Math.max(dt, .008) * .035)) - lean) * Math.min(1, dt * 10); lastX = G.x;
    const spd = moving ? 11 : G.phase === 'boss' ? 7 : 0, R1 = lastR;
    for (let i = 0; i < shown; i++) {
      const was = pop[i], born = pop[i] = Math.min(2, was + dt * 2.7); if (born < 0) continue;
      const sq = born > 1 && born < 1.6 ? Math.sin((born - 1) / .6 * Math.PI) * .38 : 0, sc = 1, fall = born < 1 ? (1 - born * born) * 7.5 : 0, hop = Math.max(0, Math.sin((cheer * 9 - Math.hypot(SX[i], SZ[i]) * 1.1))) * (cheer < 1.1 ? .55 * (1.1 - cheer) : 0);
      const sx = SX[i], sz = SZ[i], x = Math.max(-ROAD + .15, Math.min(ROAD - .15, G.x + sx)), win = (G.phase === 'won' ? Math.abs(Math.sin(time.value * 7 + i)) * .5 : 0) + fall + hop;
      if (was < 1 && born >= 1) { dust(x, sz, 3, 0xe0cdb8, .8); party.ring(x, sz, .9, COLORS.squad, { life: .3 }); } if (fall) { glow.add(x, win + 1.6, sz, 1.4, COLORS.squad, .7); glow.add(x, win + 2.6, sz, 1, COLORS.squad, .4); }
      const e = G.rage > 0 ? 1.7 : 1;
      (shown > 24 ? B.troop : B.soldier).add(x, win, sz, sc + sq * .6, sc - sq, sc + sq * .6, menu ? Math.sin(time.value * .6 + i) * .12 : -lean, e, G.rage > 0 ? .85 : 1, G.rage > 0 ? .8 : 1, i * 1.7, spd, 0, -lean * .5);
      if (spd && Math.random() < dt * .5) smoke.emit(x, .1, sz + .2, { vy: .5, vz: 1, life: .45, s0: .15, s1: .6, c: 0xe0cdb8, a: .3 });
      const kick = G.phase !== 'won' && !menu ? Math.max(0, Math.sin(time.value * 30 + i * 2)) * .06 : 0;
      const wave = swapT - (sz + R1) * .07, gi = wave < 0 ? prevGun : curGun; if (wave >= 0 && wave < .12) glow.add(x, .9 + win, sz - .5, 1.5, 0xffd27a, 1);
      (guns[gi] || guns[0]).add(x + .04 * sc, (.74 - sq * .5) + win, sz - .42 * sc + kick, sc, sc, sc, -lean);
      B.shadow.add(x + .1, .02, sz - .06, .72, 1, .62);
    }
    if (G.n > 0 && !menu) {                       // compteur qui défile et rebondit
      const gap = G.n - shownN; if (Math.abs(gap) > .01) { if (gap > 0) gain = .35; else { gain = -.35; } shownN = Math.abs(gap) < 1 ? G.n : shownN + gap * Math.min(1, dt * 11); punch = Math.max(punch, .5); } gain -= Math.sign(gain) * Math.min(Math.abs(gain), dt);
      punch = Math.max(0, punch - dt * 2.6); label(String(Math.round(shownN)), G.x, 2.5 + punch * .3, -radius(G) - .1, gain > .01 ? 0x8dffb0 : gain < -.01 ? 0xff8a8a : 0xffffff, 1 + punch * .55);
      if (plus) { plus.t += dt; const u = plus.t / 1.1; if (u >= 1) plus = null; else label(plus.text, G.x, 4.9 + u * 2.4, -.5, plus.c, 1.75 * Math.min(1, u * 7) * (u < .2 ? 1.25 - u : 1.05), Math.min(1, (1 - u) * 3)); }
    }

    // zombies
    for (const z of G.zombies) {
      const s = ZOMBIES[z.type].scale, f = 1 + z.flash * 1.6;
      const tn = .88 + z.ph * .04; look(z).add(z.x, 0, z.z, s * (.94 + z.ph % 1 * .13), s * (.92 + z.ph % .7 * .24), s, (G.x - z.x) * .06 + Math.sin(z.ph * 7) * .18, f * tn, f * (1.9 - tn) * .98, f * tn, z.ph, z.type === 'runner' ? 13 : z.type === 'brute' ? 4 : 6);
      if (z.z > -45) B.shadow.add(z.x + .1 * s, .02, z.z - .06, .75 * s, 1, .65 * s);
      if (z.type === 'brute' && z.z > -34) label(String(Math.ceil(z.hp)), z.x, 2.9, z.z, 0xffe08a, .8);
    }
    for (const c of G.crates) {
      const f = 1 + c.flash * .8, j = c.flash * Math.sin(time.value * 60) * .05; B.crate.add(c.x + j, 0, c.z, 1, 1, 1, 0, f, f, f);
      if (c.gun >= 0) guns[c.gun].add(c.x, 2.35 + Math.sin(time.value * 3) * .12, c.z, 2.5, 2.5, 2.5, time.value * 1.6);
      else for (let i = -1; i < 2; i++) B.soldier.add(c.x + i * .7, 1.3, c.z, 1, 1, 1, 0);
      glow.add(c.x, 2.4, c.z - .3, 3.4, c.gun >= 0 ? 0xffb03a : 0x5aa0ff, .55); if (c.z > -48) label(String(Math.ceil(Math.max(0, c.hp))), c.x, .75, c.z + .9);
    }
    for (const w of G.walls) { B.wall.add(w.x, 0, w.z); B.shadow.add(w.x + .15, .02, w.z, 3, 1, .9); if (Math.sin(time.value * 9) > 0) for (const s of SIDES) glow.add(w.x + s * 1.62, 1.42, w.z + .1, 1.1, 0xff7a1e, .9); }
    for (const b of G.barrels) { const f = 1 + b.flash; if (Math.sin(time.value * 9 + b.x) > 0) glow.add(b.x, 1.2, b.z, .8, 0xff3a20, .7); B.barrel.add(b.x, 0, b.z, 1, 1, 1, 0, f, f, f); B.shadow.add(b.x + .15, .02, b.z, 1.1, 1, 1); }
    const heat = Math.min(2.1, 1 + (G.dmgMul / G.base.dmg - 1) * .9); B.bullet.mesh.material.color.set(0xfff6c8).lerp(HOT, Math.min(1, (heat - 1) * 1.1 + (G.rage > 0 ? .5 : 0)));   // plus de dégâts : balles plus grosses et plus chaudes
    for (const b of G.bullets) b.splash ? (B.rocket.add(b.x, .75, b.z), glow.add(b.x, .75, b.z + .45, 1.1, 0xff9a3a, 1), Math.random() < .5 && smoke.emit(b.x, .75, b.z + .6, { life: .5, s0: .25, s1: .8, c: 0xd8d0d0, a: .45 })) : B.bullet.add(b.x, .75, b.z, heat, heat, Math.min(1.3, Math.abs(b.vz) / 30), Math.atan2(-b.vx, -b.vz));

    // corps qui basculent, pièces qui rejoignent l'escouade
    const roll = moving ? 6 : 0;
    for (let i = bodies.length - 1; i >= 0; i--) { const d = bodies[i]; d.t += dt; if (d.t > 1.1) { bodies.splice(i, 1); continue; }
      const u = Math.min(1, d.t / .38), s = ZOMBIES[d.type].scale, up = d.v > 3 ? Math.sin(u * Math.PI) * 1.3 : 0; d.z += (roll - d.v * (1 - u)) * dt; const w = 1 + Math.max(0, .25 - d.t) * 5;
      look(d).add(d.x, .16 * u * s + up - Math.max(0, d.t - .7) * 1.6, d.z, s, s, s, d.a + d.spin * u, w, w, w, 0, 0, -1.5 * u * u); }
    for (let i = coins.length - 1; i >= 0; i--) { const c = coins[i]; c.t += dt; if (c.t < .4) { c.vy -= 16 * dt; c.x += c.vx * dt; c.y = Math.max(.2, c.y + c.vy * dt); c.z += roll * dt; } else { const k = Math.min(1, dt * (4 + (c.t - .4) * 16)); c.x += (G.x - c.x) * k; c.y += (1 - c.y) * k; c.z += (0 - c.z) * k; if (Math.abs(c.z) < 1 && Math.abs(c.x - G.x) < 1 || c.t > 2) { coins.splice(i, 1); continue; } } B.coin.add(c.x, c.y, c.z, 1, 1, 1, c.t * 11); }
    if (!menu && G.phase !== 'won' && G.phase !== 'lost') for (let i = 0; i < Math.min(shown, 26); i++) if (Math.sin(time.value * 34 + i * 2.7) > .5) { const sx = SX[i], sz = SZ[i], x = Math.max(-ROAD, Math.min(ROAD, G.x + sx)) + .04; glow.add(x, .78, sz - .95, .9 + Math.random() * .5, 0xffb84a, 1); glow.add(x, .78, sz - 1.2, .45, 0xffffff, 1); if (shells.length < 55 && Math.random() < .12) shells.push({ x: x + .1, y: .8, z: sz - .3, vx: 1.5 + Math.random(), vy: 2.5 + Math.random(), t: 0 }); }
    for (let i = shells.length - 1; i >= 0; i--) { const q = shells[i]; q.t += dt; if (q.t > .9) { shells.splice(i, 1); continue; } q.vy -= 14 * dt; q.x += q.vx * dt; q.y = Math.max(.03, q.y + q.vy * dt); if (q.y === .03) q.vx *= .8; q.z += run * dt; B.shell.add(q.x, q.y, q.z, 1, 1, 1, q.t * 17); }
    if (bossFall) { const d = bossFall; d.t += dt; const u = Math.min(1, d.t / .8), s = d.big ? 3.7 : 3; bossOf(d.id).add(d.x, .4 * u, d.z - u * 1.5, s, s, s, u * .5, 1, 1, 1, 0, 0, -1.5 * u ** 3); if (u >= 1 && !d.hit) { d.hit = true; shake = .8; for (let i = 0; i < 4; i++) spray(d.x + Math.random() * 4 - 2, .2, d.z - 3, 12, 0xcbb9a8, 1.4); } }

    // boss
    const b = lastBoss = G.boss;
    if (wind) { wind.t -= dt; if (wind.t <= 0 || !b) wind = null; else for (let i = 0; i < 3; i++) smoke.emit(-wind.side * R0(2, 6), R0(.3, 2.5), R0(-9, 2), { vx: wind.side * 15, life: .5, s0: .5, s1: 1.1, c: 0xffffff, a: .5 }); }
    if (G.slow > 0 && Math.random() < .5) glow.emit(G.x + R0(-lastR, lastR), .4, R0(-lastR, lastR), { vy: 1, life: .5, s0: .5, s1: .2, c: 0x9fe6ff, a: .9 });
    if (b) {
      const s = b.big ? 3.7 : 3, f = 1 + b.flash * .7, rush = b.act && b.act.t > b.act.wait && !b.act.back;
      bossOf(b.id).add(b.x, b.y + (b.swing > .5 ? (b.swing - .5) * 2.4 : 0) + (b.id === 'spectre' ? .35 + Math.sin(time.value * 2) * .15 : 0), b.z, s, s, s, (G.x - b.x) * .05, f, f, f, 0, rush ? 14 : 4, rush ? .25 : b.swing * .3);
      B.shadow.add(b.x + .3, .03, b.z, s * 1.2, 1, s);
      if (b.guard > 0 && (b.guard > .8 || Math.sin(time.value * 30) > 0)) { const q = s * (.86 + Math.sin(time.value * 6) * .02); B.guard.add(b.x, s * .68, b.z, q, q * 1.02, q); }
    }
    if (menu) { const p = bossFor(G.level), s = isBig(G.level) ? 3.6 : 3; bossOf(p.id).add(0, 0, -9.5, s, s, s, Math.sin(time.value * .5) * .25, 1, 1, 1, 0, 2.2); B.shadow.add(.3, .03, -9.5, s * 1.2, 1, s); }

    // dangers annoncés au sol
    for (const h of G.hazards) {
      if (h.k === 'bomb') { B.bomb.add(h.x, h.t * 26, h.z); glow.add(h.x, h.t * 26 + 1.4, h.z, 1.6, 0xff8a2a, .9); continue; }
      if (h.k === 'roll') { const ice = h.style === 'ice'; (ice ? B.snowball : B.keg).add(h.x, ice ? .95 : .8, h.z, 1, 1, 1, 0, 1, 1, 1, 0, 0, h.z * 1.1); B.shadow.add(h.x + .15, .03, h.z, 2, 1, 1.6); if (Math.random() < .4) smoke.emit(h.x + Math.random() - .5, .2, h.z - .8, { vy: .8, life: .5, s0: .4, s1: 1.2, c: ice ? 0xffffff : 0xd8c4ae, a: .4 }); continue; }
      if (h.k === 'beam') { const on = h.live >= 0, w = on ? .75 + Math.sin(time.value * 40) * .12 : .16; B.laser.add(h.x, .06, -6, w, 1, 1, 0, 1, .12, .16); if (on) { for (let i = 0; i < 9; i++) glow.add(h.x, .3, -13 + i * 1.9, 1.5, 0xff3a4a, .7); if (Math.random() < .6) glow.emit(h.x, .2, Math.random() * 4 - 3, { vx: Math.random() * 4 - 2, vy: 3, life: .3, s0: .5, s1: .1, c: 0xffd0a0, a: 1 }); } if (b) glow.add(b.x, 2.7, b.z + 1.5, on ? 2.4 : 1.2 + (h.live + .9), 0xff3a4a, 1); continue; }
      const pulse = .3 + .28 * Math.abs(Math.sin(h.t * 11)); if (h.k === 'lane') { B.lane.mesh.material.opacity = pulse; B.lane.add(laneX(h.lane), .04, -6, LW, 1, 1); } else { B.pool.mesh.material.opacity = pulse; col.set(h.big ? 0xff1f2e : hue(h)[0]); B.pool.add(h.x, .05, h.z, h.r * 2, 1, h.r * 2, 0, col.r, col.g, col.b); }
      if (h.k === 'acid' && !h.big) { const u = 1 - h.t / h.t0; if (u > .05) B.acid.add(h.from[0] + (h.x - h.from[0]) * u, 3 * (1 - u) + Math.sin(u * Math.PI) * 5, h.from[1] + (h.z - h.from[1]) * u, 1, 1, 1, 0, col.set(hue(h)[1]).r, col.g, col.b); }
    }

    // panneaux et bonus
    for (const g of G.gates) drawGateSign(g);
    for (const i of G.items) { const y = 1.35 + Math.sin(time.value * 4) * .15, spin = Math.sin(time.value * 2.2) * .9, I = icons[i.kind]; I.add(i.x, y, i.z, 1, 1, 1, spin); I.add(i.x, y, i.z, 1, 1, 1, spin + Math.PI); party.pickup(i.x, y, i.z, spin, COLORS[i.kind]); B.shadow.add(i.x, .02, i.z, 1.1, 1, .8); }

    // particules
    const v = moving ? 6 : 0;
    for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.t -= dt; if (p.t <= 0) { binB.push(p); bits[i] = bits[bits.length - 1]; bits.pop(); continue; } p.vy -= 17 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + v) * dt; if (p.y < .06) { p.y = .06; p.vy *= -.35; p.vx *= .7; p.vz *= .7; } const s = p.s * Math.min(1, p.t * 4); B.bit.add(p.x, p.y, p.z, s, s, s, p.t * 9, p.r, p.g, p.b); }
    for (const m of boomPool) if (m.visible) { const u = m.userData; u.t += dt * 3.2; if (u.t >= 1) m.visible = false; m.scale.setScalar(u.r * (.35 + .65 * Math.sqrt(u.t))); m.material.opacity = .85 * (1 - u.t); m.position.z += v * dt; }

    party.step(dt, { x: G.x, r: lastR, roll: run, shieldOn: warming || G.shield > 0 || armorT > 0, shieldLeft: G.shield || 9, rage: G.rage > 0 && !menu }); party.end();
    for (const k in B) B[k].end(); for (const g of guns) g.end(); for (const k in bossB) bossB[k].end();
    land.end(); glow.step(dt, run); smoke.step(dt, run); glow.end(warming); smoke.end(warming); text.signs.end(warming); text.over.end(warming); M.uniforms.uSun.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cam.matrixWorldInverse);
    shake = Math.max(0, shake - dt * 1.6); lunge = Math.max(0, lunge - dt * 3);
    const q = reduced.matches ? 0 : shake * shake * .8;
    if (menu) {                                  // on cadre le boss et l'escouade dans l'espace libre entre le panneau et l'atelier
      if (frame++ % 40 === 0) { sign = document.querySelector('.sign').getBoundingClientRect().bottom; dock = document.querySelector('.dock').getBoundingClientRect().top; }
      const top = sign, bot = dock, free = bot > top ? bot - top : H * .4, mid = bot > top ? (top + bot) / 2 : H / 2;
      const d = Math.min(2.4, 9.6 / (2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2)) * free / H) / 14);
      cam.position.set(Math.sin(time.value * .25) * 1.4, 1.2 + 4.2 * d, -5 + 14 * d); cam.lookAt(0, 1.2, -5); cam.setViewOffset(W, H, 0, H / 2 - mid, W, H);
    }
    else { if (cam.view?.enabled) cam.clearViewOffset(); cam.position.set(G.x * .12 + (Math.random() - .5) * q, 13.4 + (Math.random() - .5) * q, 11.2 - lunge * .25); cam.lookAt(G.x * .08, 0, -7.4); }
    renderer.render(scene, cam);
  }
  // Avant le menu, on fait tout dessiner une fois (effets, armes, boss, ombres) : plus aucune préparation en pleine partie.
  function warm(G) { warming = true; land.settle(8); for (const m of boomPool) m.visible = true; party.warm(true); renderer.shadowMap.needsUpdate = true; draw(G, 0, true); warming = false; land.settle(stage); party.warm(false); for (const m of boomPool) m.visible = false; }
  addEventListener('resize', () => resize());
  return { draw, fx, reset, warm, watch, setQuality, repaintText: text.paint, get ratio() { return ratio; }, get quality() { return quality; }, cam, renderer };
}
