// Filou le renard, ses tenues, et l'oie du garde champêtre : des corps articulés, animés à la main.
import { T, build, rbox, cyl, cap, ball, dome, ring, cone, lathe, plate, box } from './forme.js';

const FUR = { roux: [0xf07a24, 0xfff3e0, 0x4a2a20], blanc: [0xf4f8fc, 0xffffff, 0x7d8ea6], noir: [0x4b5068, 0xe6e4ee, 0x24263a], or: [0xf2a52c, 0xfff4d2, 0x7a3e14] };
const OUTFIT = {
  filou: { fur: 'roux', top: 0xfaf3e4, stripe: 0x2456a6, pants: 0x2f4d78, scarf: 0xe2362c, bag: true },
  marin: { fur: 'roux', top: 0x1f3f7f, collar: 0xffffff, pants: 0xffffff, scarf: 0xd8292f, hat: 'pompon' },
  chef: { fur: 'roux', top: 0xffffff, buttons: 0x2b2f3d, pants: 0x59606e, scarf: 0x2f9a5b, hat: 'toque' },
  polaire: { fur: 'blanc', top: 0x2c9fb5, stripe: 0xffffff, pants: 0x25506e, scarf: 0xff8a2a, hat: 'bonnet' },
  nuit: { fur: 'noir', top: 0x20222e, stripe: 0xe9e4d8, pants: 0x20222e, scarf: 0x8a2bd0, hat: 'masque', bag: true },
  roi: { fur: 'or', top: 0x5b2a9c, buttons: 0xffcf3a, collar: 0xffcf3a, pants: 0xffffff, scarf: 0xc81f3c, hat: 'couronne' },
};
const joint = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };

export function createFox(mat, skin = 'filou') {
  const o = OUTFIT[skin], [F, W, K] = FUR[o.fur], root = new T.Group(), put = (g, ...parts) => { const m = new T.Mesh(build(parts), mat); m.castShadow = true; m.userData.cast = true; m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; };
  const hips = joint(root, 0, .74, 0), chest = joint(hips, 0, .12, 0), neck = joint(chest, 0, .42, -.02), head = joint(neck, 0, .06, 0);
  put(hips, { g: ball(.215, 16, 12), p: [0, .02, 0], s: [1.04, .72, .95], c: o.pants }, { g: cyl(.232, .24, .07, 18), p: [0, .1, 0], c: 0x6b4023, m: .4 }, { g: rbox(.09, .08, .03, .01), p: [0, .1, -.24], c: 0xffcf4a, m: 1 });
  put(chest, { g: lathe([[0, 0], [.225, .01], [.25, .1], [.235, .26], [.185, .38], [.09, .44], [0, .45]], 18), s: [1, 1, .9], c: o.top },
    o.stripe && [.06, .16, .26].map((y, i) => ({ g: cyl(.246 - i * .012, .25 - i * .002, .045, 18, true), p: [0, y + .02, 0], s: [1.012, 1, .915], c: o.stripe })),
    o.buttons && [.08, .18, .28].map(y => [-.06, .06].map(x => ({ g: ball(.018, 6, 5), p: [x, y, -.222 + (y > .2 ? .02 : 0)], c: o.buttons, m: .8 }))),
    o.collar && [{ g: rbox(.34, .22, .035, .015), p: [0, .3, .2], r: [-.22, 0, 0], c: o.collar }, { g: box(.28, .015, .04), p: [0, .225, .222], r: [-.22, 0, 0], c: o.scarf }],
    // écharpe nouée
    { g: ring(.125, .062, 6.2832, 16), p: [0, .41, -.01], r: [1.571, 0, 0], s: 1, c: o.scarf },
    // besace et baguette
    o.bag && [{ g: rbox(.3, .24, .13, .05), p: [.05, .17, .27], r: [0, 0, .1], c: 0x9a6236 }, { g: rbox(.31, .13, .145, .04), p: [.06, .235, .275], r: [0, 0, .1], c: 0x7d4a26 }, { g: rbox(.05, .06, .02, .01), p: [.05, .16, .355], c: 0xffcf4a, m: 1 }, { g: ring(.27, .018, 6.2832, 20), p: [0, .2, .02], r: [0, 1.571, .75], c: 0x7d4a26 },
      { g: cap(.048, .5, 8), p: [.12, .42, .27], r: [0, 0, -.35], c: 0xd99441 }, [-.12, 0, .12].map(k => ({ g: cap(.012, .06, 5), p: [.12 + k * .35 + .005, .44 + k, .315], r: [0, 0, .7], c: 0xf6dca6 }))]);
  const scarf = [joint(chest, -.04, .42, .15)]; scarf.push(joint(scarf[0], 0, 0, .24)); scarf.push(joint(scarf[1], 0, 0, .22));
  scarf.forEach((j, i) => put(j, { g: rbox(.13 + i * .012, .03, .27, .014), p: [0, 0, .12], c: o.scarf }, i === 2 && [-.05, 0, .05].map(x => ({ g: box(.028, .02, .07), p: [x, 0, .27], c: 0xfff3e0 }))));

  // tête : joues blanches, museau, oreilles
  put(head, { g: ball(.25, 20, 16), p: [0, .16, 0], s: [1.06, .92, .95], c: F }, [-1, 1].map(s => ({ g: ball(.13, 12, 9), p: [s * .145, .09, -.115], s: [1, .8, .9], c: W })), { g: cone(.13, .3, 14), p: [0, .1, -.31], r: [-1.571, 0, 0], s: [1, .8, 1], c: F }, { g: cone(.115, .27, 12), p: [0, .065, -.3], r: [-1.571, 0, 0], s: [1, .72, 1], c: W }, { g: ball(.042, 10, 8), p: [0, .115, -.46], c: 0x1c1418, m: 1 },
    [-1, 1].map(s => [{ g: ball(.052, 12, 10), p: [s * .1, .215, -.198], s: [.82, 1.25, .5], c: 0xffffff }, { g: ball(.036, 10, 8), p: [s * .097, .215, -.222], s: [.85, 1.3, .4], c: 0x241612, m: 1 }, { g: ball(.011, 6, 5), p: [s * .09, .238, -.238], c: 0xffffff }, { g: cap(.013, .07, 5), p: [s * .105, .3, -.205], r: [0, 0, 1.571 - s * .2], c: K }]),
    [-1, 1].map(s => ({ g: cone(.09, .13, 5), p: [s * .24, .08, .0], r: [0, 0, s * -2.0], c: W })),
    o.hat === 'pompon' && [{ g: cyl(.205, .19, .09, 20), p: [0, .4, .03], r: [.1, 0, 0], c: 0xffffff }, { g: cyl(.2, .2, .035, 20), p: [0, .365, .026], r: [.1, 0, 0], c: 0x1f3f7f }, { g: ball(.055, 10, 8), p: [0, .47, .04], c: 0xe2362c }],
    o.hat === 'toque' && [{ g: cyl(.17, .16, .2, 18), p: [0, .44, .03], c: 0xffffff }, [0, 1, 2, 3, 4, 5].map(i => ({ g: ball(.1, 10, 8), p: [Math.cos(i * 1.047) * .11, .57, .03 + Math.sin(i * 1.047) * .11], c: 0xffffff })), { g: ball(.12, 10, 8), p: [0, .61, .03], c: 0xffffff }],
    o.hat === 'bonnet' && [{ g: dome(.262, .42, 18), p: [0, .2, .01], s: [1.05, 1, .98], c: 0xff8a2a }, { g: ring(.245, .04, 6.2832, 20), p: [0, .27, .01], r: [1.571, 0, 0], c: 0xffffff }, { g: ball(.08, 10, 8), p: [0, .49, .02], c: 0xffffff }],
    o.hat === 'masque' && [{ g: rbox(.4, .1, .16, .04), p: [0, .215, -.128], c: 0x111219 }, [-1, 1].map(s => [{ g: ball(.05, 12, 10), p: [s * .1, .215, -.2], s: [.95, 1, .5], c: 0xffffff }, { g: ball(.03, 8, 6), p: [s * .097, .215, -.223], s: [.9, 1.2, .5], c: 0x241612, m: 1 }]), { g: dome(.262, .36, 18), p: [0, .2, .01], s: [1.05, 1, .98], c: 0x20222e }],
    o.hat === 'couronne' && [{ g: cyl(.175, .165, .09, 20, true), p: [0, .41, .02], c: 0xffcf3a, m: 1 }, { g: cyl(.16, .15, .08, 20, true), p: [0, .41, .02], s: [-1, 1, 1], c: 0xc98a10 }, [0, 1, 2, 3, 4, 5, 6].map(i => [{ g: cone(.045, .11, 6), p: [Math.sin(i * .8976) * .17, .5, .02 + Math.cos(i * .8976) * .17], c: 0xffcf3a, m: 1 }, { g: ball(.02, 6, 5), p: [Math.sin(i * .8976) * .172, .56, .02 + Math.cos(i * .8976) * .172], c: 0xe2362c, m: 1 }])]);
  const ears = [-1, 1].map(s => { const e = joint(head, s * .145, .33, .02); put(e, { g: cone(.105, .27, 10), p: [0, .1, 0], r: [0, 0, 0], s: [1, 1, .55], c: F }, { g: cone(.062, .125, 10), p: [0, .178, .002], s: [1, 1, .6], c: K }, { g: cone(.07, .19, 8), p: [0, .08, -.028], s: [1, 1, .4], c: W }); e.rotation.z = -s * .22; e.userData.s = s; return e; });
  const pot = joint(head, 0, .27, .02); put(pot, { g: lathe([[0, .25], [.24, .24], [.275, .2], [.285, 0], [.3, -.01], [.3, .01], [.27, .02]], 22), c: 0xc9d2dc, m: 1 }, { g: rbox(.07, .035, .42, .015), p: [.1, .03, .45], r: [0, .22, 0], c: 0x2b2f3d, m: .4 }, { g: cyl(.291, .291, .04, 22, true), p: [0, .08, 0], c: 0xe2362c, m: .7 }); pot.rotation.x = -.1; pot.visible = false;

  // bras, jambes, queue touffue
  const arms = [-1, 1].map(s => { const a = joint(chest, s * .225, .34, 0), b = joint(a, 0, -.21, 0); put(a, { g: cap(.066, .16), p: [0, -.09, 0], c: o.top }, o.stripe && { g: cyl(.07, .07, .04, 10, true), p: [0, -.1, 0], c: o.stripe }, { g: ball(.078, 10, 8), c: o.top }); put(b, { g: cap(.055, .13), p: [0, -.07, 0], c: o.stripe || o.buttons ? o.top : F }, { g: ball(.075, 10, 8), p: [0, -.19, 0], s: [.9, 1.1, 1], c: K }); return [a, b]; });
  const legs = [-1, 1].map(s => { const a = joint(hips, s * .115, -.06, 0), b = joint(a, 0, -.29, 0), f = joint(b, 0, -.3, 0); put(a, { g: cap(.105, .19), p: [0, -.13, 0], c: o.pants }); put(b, { g: cap(.062, .2), p: [0, -.13, 0], c: F }, { g: cyl(.088, .082, .07, 12), p: [0, -.01, 0], c: o.pants }, { g: cyl(.068, .066, .12, 10), p: [0, -.23, 0], c: K }); put(f, { g: rbox(.145, .09, .27, .042), p: [0, .015, -.055], c: skin === 'filou' ? 0xe2362c : K }, { g: rbox(.15, .035, .28, .014), p: [0, -.025, -.055], c: 0xfff3e0 }); return [a, b, f]; });
  const tail = [joint(hips, 0, .02, .2)]; for (let i = 1; i < 5; i++) tail.push(joint(tail[i - 1], 0, 0, .19));
  const TR = [.095, .16, .2, .185, .12]; tail.forEach((j, i) => put(j, { g: ball(TR[i], 14, 10), p: [0, 0, .09], s: [1, 1, i === 4 ? 1.75 : 1.28], c: i < 3 ? F : W }, i === 3 && { g: ball(TR[3] * .98, 12, 9), p: [0, 0, .02], s: [1.03, 1.03, .9], c: F }));
  // objets tenus : aimant, cerf-volant, ressorts
  const magnet = joint(arms[1][1], 0, -.24, -.06); put(magnet, { g: ring(.15, .05, Math.PI, 14), p: [0, 0, -.12], r: [1.571, 0, 0], c: 0xe2362c, m: .7 }, [-1, 1].map(s => ({ g: cyl(.05, .05, .1, 10), p: [s * .15, 0, -.07], r: [1.571, 0, 0], c: 0xe8eef4, m: 1 }))); magnet.rotation.x = -.6; magnet.visible = false;
  const springs = legs.map(l => { const g = joint(l[2], 0, -.05, 0); put(g, [0, 1, 2, 3].map(i => ({ g: ring(.075, .016, 6.2832, 12), p: [0, -.02 - i * .045, 0], r: [1.571 + .15, 0, 0], c: 0xdfe7ee, m: 1 }))); g.visible = false; return g; });
  const kite = joint(root, 0, 2.55, -.55), KC = [0xe2362c, 0xffc83a, 0x2c9fb5, 0xfaf3e4]; put(kite, [[0, 1.05], [1, 0], [0, -1.05], [-1, 0]].map((a, i, L) => { const b = L[(i + 1) % 4]; return { g: plate([[0, 0], [a[0] * 1.15, a[1]], [b[0] * 1.15, b[1]]], .03), r: [-1.1, 0, 0], c: KC[i] }; }), { g: cap(.022, 2.2, 5), r: [1.571 - 1.1 + 1.571, 0, 0], p: [0, .02, 0], c: 0x7d4a26 }, { g: cap(.022, 2.2, 5), r: [0, 0, 1.571], p: [0, .02, 0], c: 0x7d4a26 }, [-1, 1].map(s => ({ g: cyl(.008, .008, 1.35, 4), p: [s * .26, -.62, .25], r: [.25, 0, s * -.24], c: 0xffffff }))); kite.visible = false;
  const ribbon = [joint(kite, 0, -.42, .94)]; for (let i = 1; i < 5; i++) ribbon.push(joint(ribbon[i - 1], 0, 0, .3)); ribbon.forEach((j, i) => put(j, { g: cyl(.01, .01, .3, 4), r: [1.571, 0, 0], p: [0, 0, .15], c: 0xffffff }, [-1, 1].map(s => ({ g: cone(.07, .16, 5), p: [s * .08, 0, .26], r: [0, 0, s * 1.571], c: KC[i % 3] }))));

  let ph = 0, lx = 0, lean = 0, mode = 'idle', mt = 0, look = 0, crouch = 0, up = 0, T1 = 0; const L = (a, b, k) => a + (b - a) * k, S = Math.sin, C = Math.cos;
  const limb = (a, b, x, k, z = 0) => { a.rotation.x = L(a.rotation.x, x, T1); a.rotation.z = L(a.rotation.z, z, T1); b.rotation.x = L(b.rotation.x, k, T1); };
  root.userData = { head, kite };
  return {
    root, skin, pot, magnet, springs, kite,
    // m : repos, course, saut, roulade, vol, chute
    pose(dt, m, o = {}) {
      if (m !== mode) { mode = m; mt = 0; } mt += dt; const t = U0.t += dt; T1 = Math.min(1, dt * (m === 'saut' || m === 'roulade' ? 22 : 14)); ph += dt * (o.cadence || 0); lean = L(lean, (o.vx || 0) * .045, Math.min(1, dt * 12)); lx = L(lx, o.vx || 0, Math.min(1, dt * 7));
      let y = .74, spin = 0, bx = 0, hx = 0, hy = 0, by = 0, tw = 0;
      if (m === 'course') {
        y = .72 + Math.abs(C(ph)) * .085; bx = -.24; hx = .2; by = S(ph) * .14; tw = S(ph) * .22;
        legs.forEach(([a, b, f], i) => { const p = ph + i * Math.PI, s = S(p); limb(a, b, s * 1.02 + .18, -Math.max(0, C(p + .5)) * 1.55 - .12); f.rotation.x = L(f.rotation.x, s > 0 ? .25 : -.5, T1); });
        arms.forEach(([a, b], i) => { const s = S(ph + (i ? 0 : Math.PI)); limb(a, b, s * .95 - .08, 1.35 + s * .3, (i ? 1 : -1) * .16); });
      } else if (m === 'saut') {
        const u = o.vy > 0; bx = u ? -.12 : -.32; hx = u ? .12 : .32; y = .76; spin = o.flip ? -Math.min(1, mt / .55) * 6.283 : 0; limb(legs[0][0], legs[0][1], u ? 1.35 : .7, u ? -1.5 : -.5); limb(legs[1][0], legs[1][1], u ? -.35 : .1, u ? -1.0 : -.9); limb(arms[0][0], arms[0][1], u ? 2.5 : 1.7, .4, -.45); limb(arms[1][0], arms[1][1], u ? 2.2 : 1.5, .5, .45);
      } else if (m === 'roulade') {
        y = .4; spin = -Math.min(1, mt / .5) * 6.283; bx = -.95; hx = -.5; legs.forEach(l => limb(l[0], l[1], 1.9, -2.2)); arms.forEach(([a, b], i) => limb(a, b, 1.2, 1.6, (i ? -1 : 1) * .2));
      } else if (m === 'vol') {
        y = .74; bx = -.5; hx = .55; legs.forEach((l, i) => limb(l[0], l[1], -.5 + S(t * 3 + i * 2) * .18, -.45 - .2 * S(t * 3 + i * 2))); arms.forEach(([a, b], i) => limb(a, b, 3.35, .05, (i ? 1 : -1) * .16));
      } else if (m === 'chute') {
        const k = Math.min(1, mt / .35); y = .74 - .5 * k; bx = 1.25 * k; hx = .25 + S(t * 3) * .1; hy = S(t * 2.3) * .4 * k; legs.forEach((l, i) => limb(l[0], l[1], 1.5, -.15, (i ? 1 : -1) * .3)); arms.forEach(([a, b], i) => limb(a, b, -.5, .2, (i ? 1 : -1) * .85));
      } else {                                          // repos : il souffle, regarde autour, tapote du pied
        const c = o.cheer || 0; y = .73 + S(t * 2.4) * .012 + Math.abs(S(t * 9)) * .12 * c; hy = S(t * .7) * .28 * (1 - c); hx = S(t * 1.1) * .05; by = S(t * .6) * .06;
        legs.forEach((l, i) => limb(l[0], l[1], (i ? .1 : -.06), i ? -.08 : -.05, (i ? 1 : -1) * .07)); limb(arms[0][0], arms[0][1], .15 + 2.7 * c, .35 + .4 * c, -.18 - .3 * c); limb(arms[1][0], arms[1][1], -.2 + 2.9 * c, 1.7 - 1.3 * c, .75 - .4 * c); legs[1][2].rotation.x = Math.max(0, S(t * 5)) * .3;
      }
      hips.position.y = L(hips.position.y, y, Math.min(1, dt * 25)); hips.rotation.x = spin; hips.rotation.z = -lean; hips.rotation.y = -lean * 1.1; hips.position.x = tw * .06; if (!dt) hips.position.y = y;
      chest.rotation.x = L(chest.rotation.x, bx, T1); chest.rotation.y = by - lean * .6; head.rotation.x = L(head.rotation.x, hx, T1); head.rotation.y = L(head.rotation.y, hy, Math.min(1, dt * 6)); neck.rotation.z = lean * .4;
      const run = m === 'course' || m === 'vol' || m === 'saut'; ears.forEach((e, i) => { e.rotation.x = L(e.rotation.x, run ? .55 : 0, T1) + (run ? S(ph * 2 + i) * .08 : S(t * 7 + i * 9) > .985 ? .3 : 0); });
      tail.forEach((j, i) => { j.rotation.x = L(j.rotation.x, m === 'roulade' ? .55 : run ? (i ? -.04 : -.12) + S(ph * 2 - i * .8) * .09 : i ? -.3 : -.35, Math.min(1, dt * 9)); j.rotation.y = -lx * .045 + S((run ? ph : t * 2.2) - i * .7) * (run ? .13 : .2); });
      scarf.forEach((j, i) => { j.rotation.x = (run ? .12 : .75 - i * .25) + S(t * (run ? 15 : 2.4) - i * 1.3) * (run ? .2 : .05); j.rotation.y = -lx * .05 + S(t * 9 - i) * (run ? .16 : .02); });
      if (kite.visible) { kite.rotation.z = S(t * 2.2) * .1 - lean; kite.rotation.x = S(t * 1.7) * .06; ribbon.forEach((j, i) => { j.rotation.x = S(t * 7 - i) * .3 + .1; j.rotation.y = C(t * 5 - i) * .35; }); } if (pot.visible) pot.rotation.z = S(ph) * .05;
      springs.forEach(g => { if (g.visible) g.scale.y = m === 'saut' ? 1.6 : 1; });
    },
    blink(on) { root.visible = on; },
  };
}
const U0 = { t: 0 };

export function createGoose(mat) {
  const root = new T.Group(), put = (g, ...parts) => { const m = new T.Mesh(build(parts), mat); m.castShadow = true; m.userData.cast = true; m.frustumCulled = false; g.add(m); };
  const W = 0xfbfaf4, O = 0xff8b1f, body = joint(root, 0, .55, 0); put(body, { g: ball(.36, 18, 14), s: [.92, .86, 1.3], c: W }, { g: cone(.2, .42, 10), p: [0, .16, .5], r: [1.1, 0, 0], s: [1.2, 1, .7], c: W }, { g: cyl(.2, .24, .1, 16), p: [0, .2, -.3], r: [-.55, 0, 0], c: 0x24407a }, { g: ball(.035, 8, 6), p: [0, .12, -.46], c: 0xffcf3a, m: 1 });
  const n1 = joint(body, 0, .18, -.32), n2 = joint(n1, 0, .28, 0), hd = joint(n2, 0, .28, 0); put(n1, { g: cap(.105, .26), p: [0, .13, 0], c: W }); put(n2, { g: cap(.088, .26), p: [0, .13, 0], c: W });
  put(hd, { g: ball(.14, 14, 10), p: [0, .04, -.03], s: [.95, .95, 1.15], c: W }, { g: cone(.075, .22, 10), p: [0, .035, -.26], r: [-1.571, 0, 0], s: [1.1, .6, 1], c: O }, [-1, 1].map(s => [{ g: ball(.028, 8, 6), p: [s * .11, .08, -.09], c: 0x15131a, m: 1 }, { g: cap(.014, .07, 5), p: [s * .11, .125, -.1], r: [0, s * .9, 1.571 + s * .5], c: 0x3a3340 }]),
    // képi du garde champêtre
    { g: cyl(.125, .135, .13, 18), p: [0, .195, .01], c: 0x24407a }, { g: cyl(.138, .138, .03, 18), p: [0, .145, .01], c: 0xe2362c }, { g: cyl(.14, .14, .018, 18), p: [0, .125, -.06], s: [1, 1, .9], c: 0x15131a, m: .8 }, { g: ball(.022, 6, 5), p: [0, .19, -.12], c: 0xffcf3a, m: 1 });
  const jaw = joint(hd, 0, .01, -.13); put(jaw, { g: cone(.06, .17, 8), p: [0, -.015, -.08], r: [-1.571, 0, 0], s: [1.1, .4, 1], c: 0xe8761a });
  const wings = [-1, 1].map(s => { const a = joint(body, s * .28, .12, -.05), b = joint(a, s * .42, 0, .02); put(a, { g: rbox(.46, .07, .5, .035), p: [s * .2, 0, .05], c: W }); put(b, [0, 1, 2, 3].map(i => ({ g: rbox(.42 - i * .05, .04, .13, .02), p: [s * (.17 - i * .025), 0, -.12 + i * .12], r: [0, s * -.18 * i, 0], c: i % 2 ? 0xe9e8e0 : W }))); return [a, b]; });
  const legs = [-1, 1].map(s => { const l = joint(body, s * .15, -.22, .05); put(l, { g: cyl(.028, .028, .3, 7), p: [0, -.14, 0], c: O }, { g: plate([[-.03, 0], [-.11, .22], [0, .19], [.11, .22], [.03, 0]], .025), p: [0, -.29, .04], r: [-1.571, 0, 0], c: O }); return l; });
  let t = 0; return { root, pose(dt, m) { t += dt; const q = t * 17, S = Math.sin, angry = m !== 'marche'; body.position.y = .55 + Math.abs(S(q)) * .07; body.rotation.z = S(q) * .13; legs.forEach((l, i) => l.rotation.x = S(q + i * Math.PI) * .95); wings.forEach(([a, b], i) => { const s = i ? 1 : -1, f = S(t * 24) * .75; a.rotation.z = s * (angry ? .55 + f * .7 : -1.25); b.rotation.z = s * (angry ? .2 + S(t * 24 - .8) * .6 : -.2); }); const pk = m === 'pique' ? Math.max(0, S(t * 13)) : 0; n1.rotation.x = -.45 - pk * .75 - (angry ? .25 : 0); n2.rotation.x = .1 - pk * .3; hd.rotation.x = .35 + pk * .5; jaw.rotation.x = angry ? .25 + Math.max(0, S(t * 21)) * .35 : 0; } };
}
