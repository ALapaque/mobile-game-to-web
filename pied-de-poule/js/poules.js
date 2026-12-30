// Les poules, les bêtes d'en face et leur gardien. Tout le monde regarde vers +z.
import { T, build, rbox, cyl, cap, ball, dome, ring, cone, lathe, box, plate } from './forme.js';
const joint = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; }, S = Math.sin, C = Math.cos, L = (a, b, k) => a + (b - a) * k, PM = [-1, 1];
const mesh = (g, mat, ...parts) => { const m = new T.Mesh(build(parts), mat); m.castShadow = m.userData.cast = true; m.receiveShadow = true; g.add(m); return m; };

/** Le vrai motif pied-de-poule, tissé fil par fil : 4 fils foncés, 4 fils clairs, armure sergé 2/2. */
export function houndstooth(g, w, h, a, b, n = 16) { const s = w / n; for (let y = 0; y * s < h; y++) for (let x = 0; x < n; x++) { const warp = (x & 7) < 4, weft = (y & 7) < 4, up = ((x + y) & 3) < 2; g.fillStyle = (up ? warp : weft) ? a : b; g.fillRect(Math.floor(x * s), Math.floor(y * s), Math.ceil(s), Math.ceil(s)); } }
export function cloth() { const c = document.createElement('canvas'); c.width = c.height = 128; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.repeat.set(5, 3); return { t, set(j) { houndstooth(c.getContext('2d'), 128, 128, j.a, j.b); t.needsUpdate = true; } }; }

const EGG = [[0, .24], [.2, .27], [.34, .38], [.405, .54], [.4, .7], [.335, .86], [.25, .98], [.2, 1.04], [0, 1.05]];
const eyes = (x, y, z, s = 1) => PM.map(k => [{ g: ball(.052 * s, 12, 10), p: [k * x, y, z], s: [1, 1.2, .55], c: 0xffffff }, { g: ball(.033 * s, 10, 8), p: [k * x * .95, y, z + .024 * s], s: [1, 1.25, .5], c: 0x1d1520, m: 1 }, { g: ball(.01 * s, 6, 5), p: [k * x * .95 + .012, y + .018, z + .042 * s], c: 0xffffff }]);
export function createHen(mat, tex, shorts) {
  const root = new T.Group(), body = joint(root, 0, 0, 0), W = 0xfffdf6, O = 0xf59a1b, K = 0x1d1b22;
  const jersey = new T.Mesh(lathe(EGG.slice(2), 26), new T.MeshLambertMaterial({ map: tex })); jersey.castShadow = jersey.receiveShadow = true; jersey.userData.cast = true; body.add(jersey);
  const pants = mesh(body, mat, { g: lathe([[0, .22], [.2, .24], [.35, .36], [.412, .5], [.414, .53]], 26), c: shorts, t: 1 });
  mesh(body, mat, { g: ring(.215, .045, 6.2832, 20), p: [0, 1.02, 0], r: [1.571, 0, 0], c: W });
  const tail = joint(body, 0, .66, -.33); mesh(tail, mat, [-.62, -.3, 0, .3, .62].map((a, i) => ({ g: ball(.15, 10, 8), s: [.55, 1.75, .5], p: [S(a) * .2, .2 + C(a) * .1, -.1 - (i % 2) * .02], r: [-.55, 0, -a * .9], c: i % 2 ? 0xf1e6d2 : W })));
  const head = joint(body, 0, 1.03, .02); mesh(head, mat, { g: ball(.255, 20, 16), p: [0, .16, 0], s: [1, 1.06, 1], c: W }, eyes(.125, .2, .205),
    { g: cone(.085, .2, 10), p: [0, .125, .31], r: [1.571, 0, 0], s: [1.1, .8, 1], c: O }, { g: cone(.06, .13, 8), p: [0, .08, .28], r: [1.571, 0, 0], s: [1, .6, 1], c: 0xd97a0c },
    PM.map(k => ({ g: ball(.05, 8, 7), s: [.7, 1.35, .7], p: [k * .035, .01, .245], c: 0xe0282e })), [[.12, .37, .075], [.02, .425, .1], [-.1, .39, .085]].map(([z, y, r]) => ({ g: ball(r, 10, 8), p: [0, y, z], s: [.5, 1.15, 1], c: 0xe0282e })), PM.map(k => ({ g: ball(.05, 8, 6), p: [k * .19, .1, .15], s: [.7, .6, .4], c: 0xffb3a8 })));
  const wings = PM.map(k => { const j = joint(body, k * .36, .82, 0); mesh(j, mat, { g: ball(.2, 12, 10), s: [.42, 1.15, .8], p: [k * .03, -.17, 0], c: W }, [-1, 0, 1].map(i => ({ g: ball(.075, 8, 6), s: [.5, 1.7, .8], p: [k * .035, -.36 + Math.abs(i) * .03, i * .085], r: [-i * .25, 0, 0], c: 0xf1e6d2 }))); return j; });
  const legs = PM.map(k => { const a = joint(body, k * .16, .36, 0), b = joint(a, 0, -.17, 0); mesh(a, mat, { g: cyl(.045, .04, .2, 8), p: [0, -.08, 0], c: O }); mesh(b, mat, { g: cyl(.055, .06, .13, 10), p: [0, -.045, 0], c: W }, { g: rbox(.15, .1, .27, .045), p: [0, -.125, .05], c: K, m: .7 }, { g: rbox(.155, .03, .28, .012), p: [0, -.17, .05], c: 0xe03a3a }); return [a, b]; });
  let t = Math.random() * 9, k1 = -1, cheer = 0; const H = { root, head, jersey, kickT: () => k1,
    tint(c) { const a = pants.geometry.attributes.color, q = new T.Color(c); for (let i = 0; i < a.count; i++) a.setXYZ(i, q.r, q.g, q.b); a.needsUpdate = true; }, kick() { k1 = 0; }, cheer(v) { cheer = v; },
    // m : attend, course, jongle, triste
    pose(dt, m, o = {}) {
      t += dt; cheer = Math.max(0, cheer - dt); const e = 1 - Math.exp(-dt * 16), run = m === 'course', c = Math.min(1, cheer * 2), q = t * (run ? 19 : 9); let lx = [0, 0], ly = [0, 0], y = Math.abs(S(t * 2.6)) * .02, bx = 0, hx = 0, hy = S(t * .9) * .25, w = .12 + S(t * 2.6) * .05;
      if (run) { lx = [S(q) * 1.05, -S(q) * 1.05]; ly = [Math.max(0, C(q)) * .9, Math.max(0, -C(q)) * .9]; y = Math.abs(C(q)) * .08; bx = .22; w = .7 + S(q) * .3; hy = 0; hx = Math.sin(q) * .12; }
      if (m === 'jongle') { const u = o.u, r = Math.max(0, S(u * Math.PI * 2 + 1.2)); lx = o.left ? [-r * 1.15, 0] : [0, -r * 1.15]; w = .5 + S(t * 6) * .12; hx = .22 - S(u * Math.PI) * .5; hy = 0; y = 0; }
      if (m === 'triste') { hx = .55; w = .02; hy = S(t * 5) * .3; bx = .1; }
      if (c) { y = Math.abs(S(t * 10)) * .42 * c; w = 1.5 + S(t * 26) * .75; hx = -.3; hy = 0; lx = [-.3 * c, .3 * c]; }
      if (k1 >= 0) { k1 += dt; const p = k1 / .42; if (p > 1) k1 = -1; else { const s = p < .28 ? -p / .28 * 1.1 : L(-1.1, 1.75, Math.min(1, (p - .28) / .2)) * (p > .6 ? 1 - (p - .6) / .4 : 1); lx = [.15, -s]; ly = [0, p < .3 ? .9 : 0]; bx = -.12; w = 1; } }
      body.position.y = L(body.position.y, y, Math.min(1, dt * 30)); body.rotation.x = L(body.rotation.x, bx, e); head.rotation.x = L(head.rotation.x, hx, e); head.rotation.y = L(head.rotation.y, o.look ?? hy, e * .5); tail.rotation.x = S(t * 5) * .06; tail.rotation.z = S(t * (run || c ? 18 : 3)) * .12;
      legs.forEach(([a, b], i) => { a.rotation.x = L(a.rotation.x, lx[i], Math.min(1, dt * 40)); b.rotation.x = L(b.rotation.x, ly[i], e); }); wings.forEach((j, i) => { j.rotation.z = L(j.rotation.z, (i ? 1 : -1) * w, Math.min(1, dt * 30)); }); return H;
    } }; return H;
}

/* ---------- têtes des équipes adverses, posées à la hauteur du cou ---------- */
const hd = (c, s = [1, .95, .92], r = .32) => ({ g: ball(r, 20, 16), p: [0, .25, 0], s, c }), nose = (c, z, y = .2, r = .04) => ({ g: ball(r, 10, 8), p: [0, y, z], s: [1.2, .85, .8], c, m: 1 });
const HEADS = {
  mouton: () => [{ g: ball(.25, 16, 14), p: [0, .22, .1], s: [.9, 1.1, .95], c: 0x4a3f4c }, eyes(.1, .28, .315, 1.15), nose(0x1c161e, .34, .13, .03), PM.map(k => ({ g: ball(.1, 10, 8), p: [k * .3, .2, .05], s: [1.35, .5, .7], r: [0, 0, -k * .35], c: 0x4a3f4c })), [[0, .46, .1, .17], [-.17, .42, .04, .15], [.17, .42, .04, .15], [-.24, .28, -.08, .17], [.24, .28, -.08, .17], [0, .4, -.13, .2], [-.13, .2, -.2, .18], [.13, .2, -.2, .18], [0, .1, -.2, .16]].map(([x, y, z, r]) => ({ g: ball(r, 12, 9), p: [x, y, z], c: 0xfffaf0 }))],
  cochon: () => [hd(0xf7a3b0), eyes(.13, .32, .265), { g: cyl(.115, .125, .13, 16), p: [0, .19, .3], r: [1.571, 0, 0], s: [1.1, .85, 1], c: 0xf07f94 }, PM.map(k => [{ g: ball(.026, 8, 6), p: [k * .045, .19, .365], s: [.8, 1.3, .5], c: 0x9c3a52 }, { g: cone(.11, .2, 4), p: [k * .19, .5, .03], r: [.5, 0, -k * .5], s: [1, 1, .4], c: 0xf07f94 }])],
  lapin: () => [hd(0xb9b2c4, [.95, .98, .9]), eyes(.125, .3, .262), PM.map(k => [{ g: ball(.095, 10, 8), p: [k * .07, .15, .23], c: 0xffffff }, { g: cap(.075, .36, 10), p: [k * .13, .72, -.04], r: [-.12, 0, -k * .16], s: [1, 1, .55], c: 0xb9b2c4 }, { g: cap(.042, .28, 8), p: [k * .13, .72, .0], r: [-.12, 0, -k * .16], s: [1, 1, .4], c: 0xf5a9bb }]), nose(0xe8708c, .315, .22, .035), { g: rbox(.07, .08, .025, .01), p: [0, .07, .28], c: 0xffffff }],
  vache: () => [hd(0xffffff, [.95, 1, .9]), { g: ball(.14, 12, 10), p: [.15, .37, .16], s: [1, 1.1, .75], c: 0x2a2430 }, eyes(.13, .33, .27), { g: ball(.2, 14, 10), p: [0, .13, .19], s: [1.15, .75, .85], c: 0xf6b3b5 }, PM.map(k => [{ g: ball(.027, 8, 6), p: [k * .085, .15, .35], s: [1, 1, .5], c: 0x8a4552 }, { g: ball(.1, 10, 8), p: [k * .36, .34, -.02], s: [1.4, .6, .5], r: [0, 0, k * .15], c: k > 0 ? 0x2a2430 : 0xffffff }, { g: cone(.05, .19, 10), p: [k * .19, .58, 0], r: [0, 0, -k * .4], c: 0xe6cf9c }])],
  grenouille: () => [{ g: ball(.34, 20, 14), p: [0, .19, 0], s: [1.12, .74, .95], c: 0x55b04a }, { g: ball(.3, 18, 12), p: [0, .11, .05], s: [1.08, .6, .95], c: 0xd6ec9a }, PM.map(k => [{ g: ball(.125, 14, 10), p: [k * .17, .43, .08], c: 0x55b04a }, { g: ball(.095, 12, 10), p: [k * .17, .445, .135], c: 0xfff6c9 }, { g: ball(.045, 10, 8), p: [k * .165, .445, .22], s: [1.5, 1, .5], c: 0x1d1520, m: 1 }]), { g: ring(.21, .014, 2.4, 18), p: [0, .3, .265], r: [-.1, 0, 3.52], s: [1, .8, 1], c: 0x2c6d2f }],
  chat: () => [hd(0xf0973a, [1.02, .9, .9]), eyes(.135, .29, .262, 1.1), PM.map(k => [{ g: ball(.085, 10, 8), p: [k * .06, .15, .245], c: 0xfff3e0 }, { g: cone(.125, .23, 4), p: [k * .2, .51, 0], r: [0, .785, -k * .28], c: 0xf0973a }, { g: cone(.07, .15, 4), p: [k * .195, .49, .055], r: [0, .785, -k * .28], c: 0xffc9b0 }, [0, 1].map(i => ({ g: cyl(.006, .004, .26, 4), p: [k * .27, .17 - i * .05, .23], r: [0, 0, 1.571 + k * (.1 - i * .25)], c: 0xffffff })), { g: rbox(.035, .16, .05, .015), p: [k * .09, .5, .12], r: [-.75, 0, 0], c: 0xb85c14 }]), nose(0xe0566a, .315, .2, .032)],
  ours: () => [hd(0x8a5a38, [1.05, .95, .92], .335), eyes(.125, .32, .285), { g: ball(.15, 12, 10), p: [0, .16, .24], s: [1.1, .82, .8], c: 0xe2bd8d }, nose(0x2a1a14, .355, .215, .05), PM.map(k => [{ g: ball(.11, 12, 9), p: [k * .24, .51, -.02], s: [1, 1, .6], c: 0x8a5a38 }, { g: ball(.065, 10, 8), p: [k * .24, .51, .035], s: [1, 1, .5], c: 0xe2bd8d }])],
  renard: () => [hd(0xe8661e, [1.05, .9, .88]), eyes(.135, .3, .25), PM.map(k => [{ g: ball(.15, 12, 9), p: [k * .16, .16, .13], s: [1, .8, .9], c: 0xfff3e0 }, { g: cone(.12, .28, 8), p: [k * .2, .54, -.02], r: [0, 0, -k * .25], s: [1, 1, .55], c: 0xe8661e }, { g: cone(.065, .13, 8), p: [k * .222, .625, -.018], r: [0, 0, -k * .25], s: [1, 1, .6], c: 0x35202a }]), { g: cone(.12, .28, 12), p: [0, .17, .31], r: [1.571, 0, 0], s: [1, .75, 1], c: 0xfff3e0 }, nose(0x1c1418, .455, .19, .04)],
};
const FUR = { mouton: 0xfffaf0, cochon: 0xf7a3b0, lapin: 0xb9b2c4, vache: 0xffffff, grenouille: 0x55b04a, chat: 0xf0973a, ours: 0x8a5a38, renard: 0xe8661e };
const up = (parts, y) => parts.flat(9).map(p => ({ ...p, p: [p.p[0], p.p[1] + y, p.p[2]] }));
const TAIL = { chat: { g: ring(.22, .05, 3.6, 16), p: [.05, .6, -.45], r: [0, 1.571, .3] }, renard: { g: ball(.17, 12, 10), p: [.1, .62, -.45], s: [.9, 1.7, .9], r: [-.6, 0, 0] }, cochon: { g: ring(.07, .022, 5, 12), p: [0, .55, -.42], r: [0, .6, 0] }, lapin: { g: ball(.11, 10, 8), p: [0, .48, -.4] }, mouton: { g: ball(.13, 10, 8), p: [0, .52, -.4] }, ours: { g: ball(.09, 10, 8), p: [0, .5, -.4] }, vache: { g: cap(.025, .35, 6), p: [0, .5, -.42], r: [.4, 0, 0] } };
const trunk = (t, c, d) => [{ g: lathe(EGG, 22), c }, { g: lathe([[0, .225], [.2, .255], [.35, .365], [.412, .5], [.414, .53]], 22), c: d }, [.66, .8].map((y, i) => ({ g: cyl(i ? .37 : .412, i ? .385 : .414, .055, 22, true), p: [0, y, 0], c: d })), TAIL[t.id] && { c: FUR[t.id], ...TAIL[t.id] }];
const feet = f => PM.map(k => [{ g: cyl(.07, .065, .2, 8), p: [k * .17, .2, 0], c: f }, { g: rbox(.19, .12, .3, .05), p: [k * .17, .065, .05], c: 0x221c28, m: .7 }]);
/** Une bête du mur, d'un seul tenant : bras croisés devant elle. */
export const beast = t => build([trunk(t, t.c, t.d), feet(FUR[t.id]), up(HEADS[t.id](), .98), PM.map(k => [{ g: cap(.085, .22, 8), p: [k * .34, .72, .12], r: [-.9, 0, k * .45], c: t.c }, { g: ball(.1, 10, 8), p: [k * .13, .57, .4], c: FUR[t.id] }])]);
/** Le gardien, avec des bras qui s'étirent jusqu'à ses gants. */
export function createKeeper(mat, t) {
  const root = new T.Group(), body = joint(root, 0, .0, 0), G = 0xffd21f, sh = t.id === 'grenouille' ? 0xe5442f : 0x2fbf71, dk = t.id === 'grenouille' ? 0x8f2114 : 0x14693c;
  mesh(body, mat, trunk(t, sh, dk), up(HEADS[t.id](), .98)); const legs = PM.map(k => { const j = joint(body, k * .17, .32, 0); mesh(j, mat, { g: cyl(.07, .065, .24, 8), p: [0, -.12, 0], c: FUR[t.id] }, { g: rbox(.19, .12, .3, .05), p: [0, -.255, .05], c: 0x221c28, m: .7 }); return j; });
  const arms = PM.map(k => { const j = joint(body, k * .33, .84, .06), a = mesh(j, mat, { g: cap(.085, .34, 8), p: [0, .2, 0], c: sh }), g = joint(j, 0, .5, 0); mesh(g, mat, { g: rbox(.24, .25, .14, .06), p: [0, .06, 0], c: G }, [-1, 0, 1].map(i => ({ g: cap(.036, .1, 6), p: [i * .075, .2, 0], c: G })), { g: cap(.036, .07, 6), p: [-k * .14, .06, 0], r: [0, 0, k * .9], c: G }, { g: cyl(.09, .1, .07, 10), p: [0, -.08, 0], c: 0xffffff }); return [j, a, g]; });
  let time = 0, tilt = 0, sad = 0, joy = 0; const size = { ours: 1.12, vache: 1.12, lapin: .95 }[t.id] || 1.03; root.scale.setScalar(size);
  return { root, mood(v) { sad = v < 0 ? 2 : 0; joy = v > 0 ? 2 : 0; }, pose(dt, K, k) {
    time += dt; sad = Math.max(0, sad - dt); joy = Math.max(0, joy - dt); const dx = K.hx - K.x, dy = K.hy - .75, l = Math.hypot(dx, dy), go = k >= 0 ? Math.min(1, Math.max(0, l - .3) / .6) : 0, an = Math.atan2(dx, Math.max(.05, dy)), want = -an * go * .88; tilt = L(tilt, sad ? 0 : want, Math.min(1, dt * 18));
    const hop = k < 0 ? Math.abs(S(time * 5)) * .05 : joy ? Math.abs(S(time * 11)) * .35 : 0; root.position.set(K.x, Math.min(.85, Math.abs(tilt) * .42 + Math.max(0, dy - .3) * go * .55 * C(tilt)) + hop, .15); root.rotation.z = tilt;
    legs.forEach((j, i) => { j.rotation.z = (i ? .16 : -.16) * (1 + Math.abs(tilt)); j.rotation.x = Math.abs(tilt) * (i ? .7 : -.3); });
    arms.forEach(([j, a, g], i) => { const s = i ? 1 : -1, w = sad ? 2.7 : joy ? .25 : L(1.05 + S(time * 5) * .16, .16, go), len = L(1, 1.35, go); j.rotation.z = L(j.rotation.z, -s * w, Math.min(1, dt * 16)); j.rotation.x = L(j.rotation.x, k < 0 ? .5 : .1, dt * 9); a.scale.y = len; g.position.y = .5 * len; }); if (sad) root.rotation.x = L(root.rotation.x, .28, dt * 6); else root.rotation.x = 0;
  } };
}

/* ---------- ballons ---------- */
export function ballSkin(id) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), F = (k, x = 0, y = 0, w = 256, h = 128) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, D = (k, x, y, r, sy = 1) => { g.fillStyle = k; for (const q of [-256, 0, 256]) { g.beginPath(); g.ellipse(x + q, y, r / Math.max(.3, S(y / 128 * Math.PI)), r * sy, 0, 0, 7); g.fill(); } };
  if (id === 'oeuf') { F('#fffdf5'); D('#ffb300', 64, 64, 27); D('#ffd95a', 57, 55, 8); D('#ffb300', 192, 64, 27); D('#ffd95a', 185, 55, 8); }
  else if (id === 'pasteque') { F('#2f8f3e'); g.strokeStyle = '#155226'; g.lineWidth = 9; for (let i = 0; i < 8; i++) { g.beginPath(); for (let y = 0; y <= 128; y += 6) g.lineTo(16 + i * 32 + S(y * .28 + i) * 5, y); g.stroke(); } }
  else if (id === 'plage') ['#e8352e', '#fff', '#ffc51f', '#fff', '#1f7fd6', '#fff', '#2fae5a', '#fff'].forEach((k, i) => F(k, i * 32, 0, 32));
  else if (id === 'fromage') { F('#ffcb3d'); [[20, 50, 12], [70, 84, 15], [110, 40, 10], [150, 72, 16], [196, 46, 12], [236, 88, 11], [95, 104, 8], [180, 104, 9], [50, 22, 8], [214, 22, 7]].forEach(([x, y, r]) => { D('#d9930f', x, y, r); D('#b8750a', x - 2, y - 3, r * .7); }); }
  else if (id === 'disco') { for (let y = 0; y < 12; y++) for (let x = 0; x < 24; x++) { const v = 150 + (x * 53 + y * 97) % 105; F(`hsl(${(x * 37 + y * 61) % 360} ${(x + y) % 3 ? 12 : 70}% ${v / 3}%)`, x * 10.67, y * 10.67, 9.8, 9.8); } }
  else { F('#fffdf6'); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) D('#1d1b22', i * 51.2 + (j % 2) * 25.6, 26 + j * 38, 11.5); D('#1d1b22', 0, 2, 10); D('#1d1b22', 0, 126, 10); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t;
}
