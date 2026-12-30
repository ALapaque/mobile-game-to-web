// Personnages et objets construits en code : aucune image à télécharger.
import * as T from '../vendor/three.module.min.js';

// Fusionne des formes simples en une géométrie colorée par sommet.
// limb = [hauteur du pivot, amplitude] : le shader fait balancer bras et jambes.
export function build(parts) {
  const P = [], N = [], C = [], L = [], col = new T.Color();
  for (const p of parts) {
    let g = p.g;
    if (p.s) g.scale(...p.s);
    if (p.r) { g.rotateX(p.r[0]); g.rotateY(p.r[1]); g.rotateZ(p.r[2]); }
    g.translate(...p.p);
    g = g.index ? g.toNonIndexed() : g;
    const a = g.attributes.position; col.set(p.c);
    for (let i = 0; i < a.count; i++) {
      P.push(a.getX(i), a.getY(i), a.getZ(i));
      N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
      C.push(col.r, col.g, col.b); L.push(...(p.limb || [0, 0]));
    }
  }
  const o = new T.BufferGeometry(), f = (n, a, k) => o.setAttribute(n, new T.Float32BufferAttribute(a, k));
  f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('limb', L, 2);
  return o;
}
export const box = (w, h, d) => new T.BoxGeometry(w, h, d);
export const cyl = (a, b, h, n = 11) => new T.CylinderGeometry(a, b, h, n);
export const ball = (r, a = 14, b = 10) => new T.SphereGeometry(r, a, b);
export const dome = (r, k = .55) => new T.SphereGeometry(r, 16, 7, 0, 6.2832, 0, Math.PI * k);

// Le soldat regarde vers -z.
export function soldier() {
  const blue = 0x1f5fe0, dark = 0x173a8f, skin = 0xf0b48c, boot = 0x23263a, vest = 0x0f2f78;
  return build([
    { g: cyl(.11, .09, .42), p: [-.12, .25, 0], c: dark, limb: [.46, .75] }, { g: box(.17, .12, .28), p: [-.12, .06, -.04], c: boot, limb: [.46, .75] },
    { g: cyl(.11, .09, .42), p: [.12, .25, 0], c: dark, limb: [.46, -.75] }, { g: box(.17, .12, .28), p: [.12, .06, -.04], c: boot, limb: [.46, -.75] },
    { g: cyl(.24, .2, .46), p: [0, .68, 0], c: blue }, { g: box(.4, .3, .34), p: [0, .72, 0], c: vest }, { g: box(.3, .34, .16), p: [0, .74, .24], c: 0xffc61a },
    { g: cyl(.07, .07, .42), p: [-.24, .76, -.16], r: [1.25, .35, 0], c: blue }, { g: cyl(.07, .07, .38), p: [.25, .72, -.14], r: [1.25, -.2, 0], c: blue },
    { g: ball(.08), p: [-.13, .72, -.38], c: skin }, { g: ball(.08), p: [.2, .7, -.3], c: skin },
    { g: ball(.2), p: [0, 1.08, 0], c: skin }, { g: dome(.255), p: [0, 1.1, 0], c: blue }, { g: cyl(.275, .275, .045, 12), p: [0, 1.1, -.01], c: dark },
    { g: box(.3, .08, .06), p: [0, 1.17, -.23], c: 0xffc61a },
  ]);
}

export function zombie(o = {}) {
  const { skin = 0x86b84a, shirt = 0x7b4a8c, pants = 0x4a4560, fat = 1, arms = 1, hair = 0x3d3324, extra = [] } = o, dk = new T.Color(skin).multiplyScalar(.72).getHex(), red = 0xa32638;
  return build([
    { g: cyl(.1 * fat, .08, .44), p: [-.13 * fat, .24, 0], c: pants, limb: [.46, .6] }, { g: box(.15, .1, .27), p: [-.13 * fat, .05, .04], c: dk, limb: [.46, .6] },
    { g: cyl(.1 * fat, .08, .44), p: [.13 * fat, .24, 0], c: pants, limb: [.46, -.6] }, { g: box(.15, .1, .27), p: [.13 * fat, .05, .04], c: dk, limb: [.46, -.6] },
    { g: cyl(.23 * fat, .19 * fat, .5), p: [0, .7, .02], r: [.12, 0, 0], c: shirt }, { g: box(.2, .17, .06), p: [.06, .7, .2 * fat], c: red },
    { g: cyl(.07 * arms, .06 * arms, .5), p: [-.25 * fat, .86, .25], r: [1.45, 0, 0], c: skin, limb: [.86, .22] }, { g: ball(.09 * arms), p: [-.25 * fat, .89, .52], c: dk, limb: [.86, .22] },
    { g: cyl(.07 * arms, .06 * arms, .5), p: [.25 * fat, .8, .25], r: [1.6, 0, 0], c: skin, limb: [.86, -.22] }, { g: ball(.09 * arms), p: [.25 * fat, .79, .52], c: dk, limb: [.86, -.22] },
    { g: ball(.23), p: [0, 1.12, .07], c: skin }, { g: dome(.24, .42), p: [0, 1.15, .03], r: [-.25, 0, 0], c: hair },
    { g: ball(.062, 8, 6), p: [-.09, 1.14, .265], c: 0xfff6c8 }, { g: ball(.075, 8, 6), p: [.09, 1.13, .26], c: 0xfff6c8 },
    { g: ball(.028, 6, 4), p: [-.09, 1.13, .325], c: 0x9c1020 }, { g: ball(.028, 6, 4), p: [.09, 1.12, .335], c: 0x9c1020 },
    { g: box(.17, .07, .05), p: [0, 1, .27], c: 0x3a1420 }, { g: box(.035, .04, .03), p: [-.04, 1.02, .3], c: 0xf4efd8 }, { g: box(.035, .04, .03), p: [.04, .99, .3], c: 0xf4efd8 },
    ...extra,
  ]);
}

const spikes = (n, r, y, c, h = .3) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return { g: cyl(0, .05, h, 5), p: [Math.cos(a) * r, y, Math.sin(a) * r + .05], r: [Math.sin(a) * .5, 0, -Math.cos(a) * .5], c }; });
export const bosses = {
  colosse: () => zombie({ skin: 0x6fa05a, shirt: 0x54606e, pants: 0x34394a, fat: 1.7, arms: 2.3, extra: [
    { g: ball(.2), p: [-.42, 1, 0], c: 0x8d98a5 }, { g: ball(.2), p: [.42, 1, 0], c: 0x8d98a5 }, ...spikes(5, .3, 1.06, 0xd8dde2, .22), { g: box(.62, .12, .5), p: [0, .5, .02], c: 0xd9442e }] }),
  cracheuse: () => zombie({ skin: 0xb6cf3a, shirt: 0x2f7f6a, pants: 0x244b46, fat: 1.55, hair: 0x5a7a14, extra: [
    { g: ball(.36), p: [0, .66, .1], c: 0xd4ea4e }, { g: ball(.1), p: [-.17, .84, .36], c: 0xf3ff9a }, { g: ball(.08), p: [.2, .7, .4], c: 0xf3ff9a }, { g: ball(.07), p: [.02, .55, .44], c: 0xf3ff9a }, { g: ball(.14), p: [0, .98, .22], c: 0xd4ea4e }] }),
  boucher: () => zombie({ skin: 0xc98a7a, shirt: 0xf1ebe0, pants: 0x5b2a2a, fat: 1.5, arms: 1.7, hair: 0x702020, extra: [
    { g: box(.5, .56, .05), p: [0, .62, .34], c: 0xf7f2e8 }, { g: box(.24, .2, .06), p: [.05, .6, .36], c: 0xb01d2e },
    { g: cyl(.04, .04, .4), p: [.4, .84, .72], r: [1.5, 0, 0], c: 0x6b4327 }, { g: box(.05, .42, .5), p: [.4, 1, 1], c: 0xdfe5ea }, { g: box(.055, .08, .5), p: [.4, 1.2, 1], c: 0xb01d2e }] }),
  reine: () => zombie({ skin: 0x9fc6c0, shirt: 0xb3205f, pants: 0xb3205f, fat: 1.1, hair: 0x2b1238, extra: [
    { g: cyl(.26, .6, .62, 12), p: [0, .34, 0], c: 0xb3205f }, { g: cyl(.52, .62, .1, 12), p: [0, .08, 0], c: 0xffc61a },
    ...spikes(7, .17, 1.42, 0xffc61a, .26), { g: cyl(.2, .2, .08, 12), p: [0, 1.32, .02], c: 0xffc61a }, { g: ball(.3), p: [0, 1.0, -.18], c: 0x2b1238 }] }),
};

const G0 = 0x2b2f3d, G1 = 0x565d70;
export const gun = [
  () => build([{ g: box(.07, .09, .3), p: [0, 0, -.1], c: G0 }, { g: box(.06, .16, .08), p: [0, -.1, .02], c: G1 }]),
  () => build([{ g: box(.09, .12, .44), p: [0, 0, -.12], c: G0 }, { g: box(.06, .26, .08), p: [0, -.16, -.12], c: 0xffc61a }, { g: box(.05, .05, .2), p: [0, .02, -.42], c: G1 }]),
  () => build([{ g: cyl(.055, .055, .8), p: [0, .03, -.3], r: [1.571, 0, 0], c: G0 }, { g: box(.1, .1, .24), p: [0, -.03, -.36], c: 0xb5622d }, { g: box(.09, .14, .34), p: [0, -.05, .14], c: 0xb5622d }]),
  () => build([{ g: box(.1, .14, .6), p: [0, 0, -.16], c: 0x3f5a35 }, { g: box(.05, .05, .4), p: [0, .02, -.6], c: G0 }, { g: box(.07, .24, .1), p: [0, -.16, -.2], c: G0 }, { g: box(.05, .08, .22), p: [0, .12, -.14], c: 0xd9442e }]),
  () => build([{ g: cyl(.12, .12, 1.05, 10), p: [0, .12, -.2], r: [1.571, 0, 0], c: 0x4d6b3a }, { g: cyl(.06, .17, .28, 10), p: [0, .12, -.82], r: [-1.571, 0, 0], c: 0xd9442e }, { g: cyl(.16, .12, .16, 10), p: [0, .12, .36], r: [1.571, 0, 0], c: G0 }]),
  () => build([...[0, 1, 2, 3, 4].map(i => ({ g: cyl(.032, .032, .8, 6), p: [Math.cos(i * 1.257) * .09, Math.sin(i * 1.257) * .09, -.5], r: [1.571, 0, 0], c: G1 })), { g: cyl(.15, .15, .1, 10), p: [0, 0, -.78], r: [1.571, 0, 0], c: G0 }, { g: cyl(.17, .17, .4, 10), p: [0, 0, 0], r: [1.571, 0, 0], c: 0xffc61a }, { g: box(.2, .2, .2), p: [.16, -.08, .04], c: G0 }]),
];

export const crate = () => { const w = 0xc07a3a, d = 0x7d4a22, m = 0xffc61a, a = [{ g: box(2.7, 1.3, 1.1), p: [0, .65, 0], c: w }];
  for (const y of [.12, 1.2]) a.push({ g: box(2.84, .2, 1.24), p: [0, y, 0], c: d });
  for (const x of [-1.32, 1.32]) a.push({ g: box(.22, 1.36, 1.24), p: [x, .66, 0], c: d });
  for (const x of [-.45, .45]) a.push({ g: box(.06, 1, 1.14), p: [x, .65, 0], c: d });
  a.push({ g: box(2.86, .06, 1.26), p: [0, 1.31, 0], c: m }); return build(a); };
export const barrel = () => build([{ g: cyl(.42, .42, 1.05, 14), p: [0, .53, 0], c: 0xe0352b }, { g: cyl(.45, .45, .09, 14), p: [0, .3, 0], c: 0x9c1d1d }, { g: cyl(.45, .45, .09, 14), p: [0, .78, 0], c: 0x9c1d1d }, { g: cyl(.36, .36, .06, 14), p: [0, 1.07, 0], c: 0x5b1414 }, { g: box(.4, .3, .1), p: [0, .55, .39], c: 0xffc61a }]);
export const car = c => build([{ g: box(1.5, .5, 3), p: [0, .5, 0], c }, { g: box(1.3, .45, 1.5), p: [0, .95, .15], c: 0x2a3040 }, { g: box(1.32, .08, 1.52), p: [0, 1.2, .15], c },
  ...[[-.7, -.95], [.7, -.95], [-.7, .95], [.7, .95]].map(([x, z]) => ({ g: cyl(.3, .3, .25, 10), p: [x, .3, z], r: [0, 0, 1.571], c: 0x20222c })), { g: box(1.3, .14, .08), p: [0, .58, 1.5], c: 0xffe9a8 }]);
export const tower = c => build([...[-1, 1].flatMap(s => [{ g: box(1.1, 30, 1.6), p: [s * 6.6, 5, 0], c }, { g: box(1.5, 1, 2), p: [s * 6.6, 1.2, 0], c: 0xe9e2d6 }]), { g: box(14.2, 1.6, 1.3), p: [0, 14, 0], c }, { g: box(14.2, 1.2, 1.2), p: [0, 18.5, 0], c }]);

export const material = (time, opt = {}) => {
  const m = new T.MeshLambertMaterial({ vertexColors: true, ...opt });
  m.onBeforeCompile = s => {
    s.uniforms.uTime = time;
    s.vertexShader = 'attribute vec2 limb;attribute vec2 phase;uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = position;
      float w = sin(uTime * phase.y + phase.x);
      if (limb.y != 0.0) { float a = w * limb.y, c = cos(a), q = sin(a); vec3 k = transformed - vec3(0., limb.x, 0.); transformed = vec3(k.x, limb.x + k.y * c - k.z * q, k.y * q + k.z * c); }
      if (phase.y > 0.) transformed.y += abs(cos(uTime * phase.y + phase.x)) * .07;`);
  };
  return m;
};
