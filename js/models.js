// Personnages et objets construits en code : aucune image à télécharger.
import * as T from '../vendor/three.module.min.js';

let HD = true;                                       // false : version légère, pour ce qui est loin
let MID = false;                                     // vrai : mêmes détails, formes moins fines, pour les foules
export const light = f => { HD = false; try { return f(); } finally { HD = true; } };
export const crowd = f => { MID = true; try { return f(); } finally { MID = false; } };
const seg = n => MID ? Math.max(5, Math.ceil(n * .6)) : n;

/* Fusionne des formes simples en une géométrie colorée par sommet.
   limb = [hanche, amplitude, genou, pli] : le shader fait marcher bras et jambes.
   m = brillance (0 tissu, 1 métal), hi = pièce de détail absente de la version légère. */
export function build(parts) {
  const P = [], N = [], C = [], L = [], S = [], col = new T.Color();
  for (const p of parts) {
    if (!p || (p.hi && !HD)) continue;
    let g = p.g;
    if (p.s) g.scale(...p.s);
    if (p.r) { g.rotateX(p.r[0]); g.rotateY(p.r[1]); g.rotateZ(p.r[2]); }
    g.translate(...p.p);
    g = g.index ? g.toNonIndexed() : g;
    const a = g.attributes.position, n = g.attributes.normal; col.set(p.c);
    for (let i = 0; i < a.count; i++) {
      P.push(a.getX(i), a.getY(i), a.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i));
      C.push(col.r, col.g, col.b); L.push(...(p.limb || [0, 0, 0, 0])); S.push(p.m || 0);
    }
  }
  const o = new T.BufferGeometry(), f = (n, a, k) => o.setAttribute(n, new T.Float32BufferAttribute(a, k));
  f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('limb', L, 4); f('gloss', S, 1);
  return o;
}
export const box = (w, h, d) => new T.BoxGeometry(w, h, d);
export function rbox(w, h, d, r = .04) {             // boîte aux arêtes arrondies
  if (!HD || (MID && Math.max(w, h, d) < .34)) return box(w, h, d);
  const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3).toNonIndexed(), a = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), H = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i); const q = [v.x, v.y, v.z], e = q.map(t => Math.abs(t) > .4 ? Math.sign(t) : 0), s = q.map(Math.sign);
    v.set(...e).normalize(); n.setXYZ(i, v.x, v.y, v.z); a.setXYZ(i, s[0] * H[0] + v.x * r, s[1] * H[1] + v.y * r, s[2] * H[2] + v.z * r);
  }
  return g;
}
export const cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, HD ? seg(n) : Math.min(n, 6));
export const cap = (r, h) => HD ? new T.CapsuleGeometry(r, h, MID ? 1 : 3, seg(9)) : new T.CylinderGeometry(r, r, h + r, 6);
export const ball = (r, a = 14, b = 10) => new T.SphereGeometry(r, HD ? seg(a) : 7, HD ? seg(b) : 5);
export const dome = (r, k = .55) => new T.SphereGeometry(r, HD ? seg(18) : 8, HD ? seg(8) : 4, 0, 6.2832, 0, Math.PI * k);
export const ring = (r, t, arc = 6.2832) => new T.TorusGeometry(r, t, HD ? (MID ? 3 : 6) : 3, HD ? seg(18) : 8, arc);
const shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex();

// Le soldat regarde vers -z : c'est surtout son dos que l'on voit.
export function soldier() {
  const blue = 0x2463e2, dark = 0x183c93, navy = 0x10275f, skin = 0xf0b48c, boot = 0x2a2430, strap = 0x6b4a2c, steel = 0xaab4c6, yellow = 0xffc61a;
  const leg = s => { const U = [.48, .75 * s], K = [...U, .27, -1.1], x = -.12 * s; return [
    { g: cap(.098, .13), p: [x, .39, 0], c: dark, limb: [...U, 0, 0] }, { g: rbox(.07, .13, .15, .02), p: [x * 1.75, .38, 0], c: navy, limb: [...U, 0, 0], hi: 1 },
    { g: cap(.078, .12), p: [x, .2, 0], c: dark, limb: K }, { g: rbox(.14, .1, .08, .03), p: [x, .28, -.07], c: 0x39435c, limb: K, m: .4, hi: 1 },
    { g: cyl(.098, .1, .13), p: [x, .115, 0], c: boot, limb: K }, { g: rbox(.17, .1, .29, .035), p: [x, .055, -.045], c: boot, limb: K, m: .25 }, { g: box(.175, .025, .3), p: [x, .013, -.045], c: 0x6a5a4e, limb: K, hi: 1 }]; };
  return build([...leg(1), ...leg(-1),
    { g: cyl(.235, .19, .42, 14), p: [0, .68, 0], c: blue }, { g: rbox(.43, .3, .35, .07), p: [0, .73, 0], c: navy },
    { g: cyl(.215, .215, .06, 14), p: [0, .51, 0], c: strap }, { g: rbox(.1, .09, .06, .02), p: [-.13, .52, .2], c: strap, hi: 1 }, { g: rbox(.1, .09, .06, .02), p: [.13, .52, .2], c: strap, hi: 1 },
    ...[-.15, .15].flatMap(x => [{ g: box(.05, .33, .37), p: [x, .75, 0], c: strap, hi: 1 }]),
    { g: rbox(.31, .31, .17, .05), p: [0, .73, .26], c: yellow }, { g: rbox(.27, .13, .06, .025), p: [0, .665, .36], c: 0xe39a00, hi: 1 }, { g: box(.05, .3, .03), p: [0, .75, .345], c: strap, hi: 1 },
    { g: cyl(.065, .065, .36), p: [0, .92, .26], r: [0, 0, 1.571], c: 0x7f8f5a }, ...[-.11, .11].map(x => ({ g: cyl(.07, .07, .025), p: [x, .92, .26], r: [0, 0, 1.571], c: strap, hi: 1 })),
    { g: cyl(.008, .01, .5, 5), p: [-.15, 1.1, .3], r: [.12, 0, .1], c: 0x22252f, hi: 1 }, { g: ball(.02, 6, 5), p: [-.175, 1.35, .33], c: 0xe8372c, hi: 1 },
    { g: ball(.105, 12, 8), p: [-.245, .87, -.01], c: blue }, { g: ball(.105, 12, 8), p: [.245, .87, -.01], c: blue }, { g: rbox(.02, .1, .1, .008), p: [-.345, .86, 0], c: yellow, hi: 1 }, { g: rbox(.02, .1, .1, .008), p: [.345, .86, 0], c: yellow, hi: 1 },
    { g: cap(.066, .3), p: [-.24, .77, -.18], r: [1.25, .35, 0], c: blue }, { g: cap(.066, .26), p: [.25, .74, -.15], r: [1.25, -.2, 0], c: blue }, { g: ball(.078, 10, 8), p: [-.13, .72, -.4], c: boot }, { g: ball(.078, 10, 8), p: [.19, .7, -.33], c: boot },
    { g: cyl(.09, .1, .1), p: [0, .93, 0], c: skin }, { g: ball(.195), p: [0, 1.07, -.01], c: skin }, { g: dome(.262, .56), p: [0, 1.085, .005], c: blue, m: .55 }, { g: ring(.262, .024), p: [0, 1.045, .005], r: [1.571, 0, 0], c: dark, m: .4 },
    { g: rbox(.07, .035, .5, .015), p: [0, 1.335, .01], c: dark, hi: 1, m: .4 }, { g: ring(.268, .021), p: [0, 1.12, .005], r: [1.571, 0, 0], c: strap, hi: 1 },
    { g: rbox(.3, .1, .08, .03), p: [0, 1.17, -.235], c: 0x22252f, hi: 1 }, { g: rbox(.25, .06, .03, .012), p: [0, 1.17, -.272], c: 0x8fd6ff, m: 1, hi: 1 }, { g: rbox(.09, .07, .02, .008), p: [0, 1.15, .262], c: yellow, hi: 1 }, { g: ball(.05, 8, 6), p: [.26, 1.03, 0], c: steel, m: .8, hi: 1 },
  ]);
}

const EYE = 0xfff3c4;
export function zombie(o = {}) {
  const { skin = 0x86b84a, shirt = 0x7b4a8c, pants = 0x4a4560, fat = 1, arms = 1, hair = 0x3d3324, sleeve = shirt, shoe = 0x3a2c28, bald = false, extra = [] } = o;
  const dk = shade(skin, .66), lt = shade(skin, 1.22), red = 0x9c2036, bone = 0xefe6cc, F = Math.min(fat, 1.7);
  const leg = s => { const U = [.48, .6 * s], K = [...U, .27, .75], x = -.13 * F * s; return [
    { g: cap(.092 * F, .13), p: [x, .39, 0], c: pants, limb: [...U, 0, 0] }, { g: cap(.07 * F, .1), p: [x, .22, 0], c: s > 0 ? pants : skin, limb: K },
    s > 0 ? { g: cyl(.078 * F, .1 * F, .06), p: [x, .14, 0], c: shade(pants, .75), limb: K, hi: 1 } : { g: cyl(.09 * F, .1 * F, .05), p: [x, .28, 0], c: shade(pants, .75), limb: K, hi: 1 },
    { g: rbox(.15 * Math.sqrt(F), .1, .28, .04), p: [x, .055, .05], c: s > 0 ? shoe : dk, limb: K }, ...(s < 0 ? [-.045, 0, .045].map(t => ({ g: ball(.027, 6, 5), p: [x + t, .04, .195], c: skin, limb: K, hi: 1 })) : [])]; };
  const arm = s => { const y = s < 0 ? .88 : .82, A = [y, .22 * -s, y, 0], x = .25 * F * s, w = .066 * arms; return [
    { g: ball(.098 * Math.max(1, arms * .9), 11, 8), p: [x, y, .02], c: sleeve }, { g: cap(w * 1.08, .16), p: [x, y - .01, .13], r: [1.5, 0, 0], c: sleeve, limb: A }, { g: cyl(w * 1.45, w * 1.2, .05, 9), p: [x, y - .01, .24], r: [1.5, 0, 0], c: shade(sleeve, .72), limb: A, hi: 1 },
    { g: cap(w, .2), p: [x, y - .005, .36], r: [1.6, 0, 0], c: skin, limb: A }, { g: rbox(.1 * arms, .06 * arms, .11 * arms, .025), p: [x, y, .52], c: skin, limb: A },
    ...[-1, 0, 1].map(i => ({ g: cap(.017 * arms, .06 * arms), p: [x + i * .034 * arms, y - .01, .52 + .1 * arms], r: [1.9, 0, 0], c: dk, limb: A, hi: 1 })), { g: rbox(.05, .02, .09, .008), p: [x + .02 * s, y + w * .95, .36], c: red, limb: A, hi: 1 }]; };
  return build([...leg(1), ...leg(-1), ...arm(-1), ...arm(1),
    { g: cyl(.235 * fat, .185 * fat, .42, 14), p: [0, .7, .02], r: [.12, 0, 0], c: shirt }, { g: cyl(.2 * fat, .2 * fat, .07, 14), p: [0, .5, 0], c: shade(pants, .8) },
    ...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i / 7 * 6.283; return { g: cyl(.055 * fat, 0, .1, 4), p: [Math.cos(a) * .17 * fat, .475, Math.sin(a) * .17 * fat], c: shade(shirt, .8), hi: 1 }; }),
    { g: rbox(.17, .2, .05, .02), p: [.07 * fat, .68, .195 * fat], r: [-.12, 0, .1], c: 0x5b1424 }, ...[0, 1, 2].map(i => ({ g: cap(.013, .1), p: [.07 * fat, .625 + i * .055, .225 * fat], r: [0, 0, 1.45], c: bone, hi: 1 })),
    { g: box(.1, .035, .02), p: [-.1 * fat, .78, .215 * fat], r: [0, 0, .5], c: red, hi: 1 }, { g: ring(.12, .03), p: [0, .925, .03], r: [1.7, 0, 0], c: shade(shirt, .75), hi: 1 },
    { g: cyl(.085, .1, .12), p: [0, .95, .04], c: dk },
    { g: ball(.225, 16, 12), p: [0, 1.13, .07], s: [1, 1.06, .98], c: skin }, { g: rbox(.27, .13, .22, .05), p: [0, 1.0, .13], c: skin }, { g: ball(.06, 8, 6), p: [-.225, 1.1, .05], s: [.5, 1, .8], c: dk }, { g: ball(.06, 8, 6), p: [.225, 1.1, .05], s: [.5, 1, .8], c: dk },
    { g: ball(.082, 10, 8), p: [-.09, 1.145, .235], c: dk, hi: 1 }, { g: ball(.095, 10, 8), p: [.092, 1.14, .23], c: dk, hi: 1 }, { g: ball(.062, 10, 8), p: [-.09, 1.145, .268], c: EYE, m: 1 }, { g: ball(.075, 10, 8), p: [.092, 1.135, .262], c: EYE, m: 1 },
    { g: ball(.028, 7, 6), p: [-.085, 1.14, .325], c: 0xb3121f }, { g: ball(.028, 7, 6), p: [.085, 1.128, .333], c: 0xb3121f }, { g: ball(.013, 5, 4), p: [-.085, 1.14, .35], c: 0x180508, hi: 1 }, { g: ball(.013, 5, 4), p: [.085, 1.128, .358], c: 0x180508, hi: 1 },
    { g: rbox(.14, .035, .05, .012), p: [-.1, 1.215, .245], r: [0, 0, -.3], c: dk, hi: 1 }, { g: rbox(.14, .035, .05, .012), p: [.1, 1.22, .245], r: [0, 0, .25], c: dk, hi: 1 }, { g: rbox(.05, .05, .04, .012), p: [0, 1.07, .285], c: dk, hi: 1 },
    { g: rbox(.19, .085, .05, .018), p: [0, 1.0, .235], c: 0x3a0f1c }, ...[-.065, -.02, .03, .07].map((x, i) => ({ g: box(.03, i % 2 ? .035 : .045, .025), p: [x, 1.028, .262], c: bone, hi: i % 2 })), ...[-.04, .045].map(x => ({ g: box(.032, .035, .025), p: [x, .972, .262], c: bone, hi: 1 })),
    { g: box(.02, .09, .02), p: [.03, .945, .258], c: red, hi: 1 }, { g: box(.012, .13, .02), p: [-.17, 1.17, .22], r: [0, .6, .35], c: red, hi: 1 }, { g: ball(.05, 7, 5), p: [-.12, 1.0, .2], c: lt, hi: 1 },
    ...(bald ? [{ g: dome(.15, .5), p: [.04, 1.27, .05], c: 0xe58c98, m: .5 }, ...[-.05, 0, .05].map(x => ({ g: ring(.1, .022, 3.14), p: [.04 + x, 1.3, .05], r: [0, 1.571, 0], c: 0xc9667a, m: .5, hi: 1 })), { g: ring(.15, .018), p: [.04, 1.28, .05], r: [1.571, 0, 0], c: red, hi: 1 }]
      : [{ g: dome(.238, .44), p: [0, 1.155, .035], r: [-.28, 0, 0], c: hair }, ...[0, 1, 2, 3, 4, 5].map(i => ({ g: cyl(0, .045, .13, 5), p: [Math.cos(i * 1.05) * .11, 1.375 - (i % 2) * .02, .02 + Math.sin(i * 1.05) * .11], r: [Math.sin(i * 1.05) * .7 - .2, 0, -Math.cos(i * 1.05) * .7], c: hair, hi: 1 }))]),
    ...extra,
  ]);
}
// Des habitants différents, pour que la horde ne soit pas faite de clones
export const walkers = [
  () => zombie({ extra: [{ g: box(.24, .035, .02), p: [-.02, .84, .222], r: [-.12, 0, 0], c: 0xd9b4e4, hi: 1 }, { g: box(.38, .035, .02), p: [0, .58, .2], c: 0xd9b4e4, hi: 1 }] }),
  () => zombie({ skin: 0x9bbf6a, shirt: 0xe9e4da, pants: 0x39424f, bald: true, extra: [{ g: rbox(.07, .27, .03, .01), p: [-.03, .74, .236], r: [-.12, 0, .12], c: 0xc9252f }, { g: rbox(.075, .06, .04, .012), p: [-.01, .9, .2], c: 0xc9252f }, { g: rbox(.09, .1, .02, .01), p: [-.13, .8, .215], c: 0xcfc8ba, hi: 1 }, { g: box(.05, .07, .02), p: [.13, .55, .19], c: 0x3f8fd0, hi: 1 }] }),
  () => zombie({ skin: 0x7fae72, shirt: 0xe58a2b, pants: 0x35608f, hair: 0x6d2f1d, extra: [{ g: rbox(.4, .42, .15, .06), p: [0, 1.06, -.12], c: 0x6d2f1d }, { g: cap(.055, .2), p: [-.2, 1.0, .06], c: 0x6d2f1d }, { g: cap(.055, .26), p: [.2, .97, .04], c: 0x6d2f1d }, { g: rbox(.3, .13, .05, .02), p: [0, .57, .2], c: 0xc06d18, hi: 1 }, { g: ring(.16, .05, 4), p: [0, .9, -.02], r: [1.571, 0, 2.2], c: 0xc06d18, hi: 1 }] }),
];
export const runner = () => zombie({ skin: 0xa8c85a, shirt: 0xd9352b, pants: 0xf0ece2, sleeve: 0xf0ece2, fat: .86, hair: 0x1f1a18, shoe: 0xf4f4f4, extra: [
  { g: ring(.226, .028), p: [0, 1.22, .055], r: [1.35, 0, 0], c: 0xf4f4f4 }, { g: box(.035, .17, .02), p: [-.07, .75, .2], r: [-.12, 0, 0], c: 0xffffff }, { g: box(.11, .035, .02), p: [-.11, .83, .19], r: [-.12, 0, 0], c: 0xffffff }] });
const plates = (r, n, y, c) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return { g: ball(.028, 6, 5), p: [Math.cos(a) * r, y, Math.sin(a) * r], c, m: 1, hi: 1 }; });
const chain = (y, r, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return { g: ring(.045, .015), p: [Math.cos(a) * r, y + Math.sin(a * 2) * .03, Math.sin(a) * r], r: [i % 2 ? 1.571 : 0, -a, 0], c: 0xaab4c0, m: 1, hi: 1 }; });
export const brute = () => zombie({ skin: 0x5f9a52, shirt: 0x3d4f78, pants: 0x4a3b32, fat: 1.65, arms: 1.9, bald: true, extra: [
  { g: rbox(.3, .3, .06, .03), p: [-.2, .78, .36], r: [-.12, -.3, 0], c: 0x8b95a3, m: .8 }, ...chain(.6, .39, 14), { g: ball(.17), p: [-.42, .98, 0], c: 0x8b95a3, m: .8 }, { g: cyl(0, .05, .18, 6), p: [-.47, 1.18, 0], r: [0, 0, .3], c: 0xdfe5ea, m: 1 }, { g: rbox(.05, .4, .05, .015), p: [.16, 1.02, -.2], r: [.3, 0, -.5], c: 0x7d4a22, hi: 1 }] });

const spikes = (n, r, y, c, h = .3, m = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return { g: cyl(0, .05, h, 7), p: [Math.cos(a) * r, y, Math.sin(a) * r + .05], r: [Math.sin(a) * .5, 0, -Math.cos(a) * .5], c, m }; });
export const bosses = {
  colosse: () => zombie({ skin: 0x6fa05a, shirt: 0x54606e, pants: 0x34394a, fat: 1.7, arms: 2.3, extra: [
    ...[-1, 1].flatMap(s => [{ g: dome(.24, .6), p: [s * .43, .98, 0], c: 0x8d98a5, m: .9 }, { g: ring(.235, .025), p: [s * .43, .93, 0], r: [1.571, 0, 0], c: 0x5b6470, m: .9 }, ...[0, 1, 2].map(i => ({ g: cyl(0, .045, .2, 7), p: [s * (.4 + i * .075), 1.26 - i * .07, .02], r: [0, 0, -s * (.1 + i * .45)], c: 0xe3e8ec, m: 1 })),
      { g: cyl(.18, .18, .1, 14), p: [s * .43, .86, .4], r: [1.55, 0, 0], c: 0x5b6470, m: .9 }]),
    ...spikes(6, .27, 1.05, 0xd8dde2, .18), ...chain(.52, .4, 16), { g: rbox(.7, .13, .6, .04), p: [0, .48, .02], c: 0x7a2f22 }, { g: cyl(.13, .13, .05, 16), p: [0, .5, .35], r: [1.571, 0, 0], c: 0xffc61a, m: 1 },
    { g: rbox(.36, .3, .06, .03), p: [-.12, .78, .37], r: [-.12, 0, 0], c: 0x8d98a5, m: .9 }, { g: box(.4, .04, .03), p: [-.12, .78, .41], c: 0xd9442e }, { g: rbox(.3, .06, .1, .02), p: [0, 1.235, .2], c: 0x5b6470, m: .9 }] }),
  cracheuse: () => zombie({ skin: 0xa9c43a, shirt: 0x2f7f6a, pants: 0x244b46, fat: 1.55, hair: 0x5a7a14, extra: [
    { g: ball(.36, 20, 14), p: [0, .66, .1], c: 0xc6de45, m: .7 }, ...[[-.17, .84, .36, .1], [.2, .7, .4, .085], [.02, .55, .45, .07], [-.24, .62, .34, .06], [.08, .87, .39, .05], [-.05, .7, .46, .055], [.27, .87, .24, .06], [-.32, .75, .2, .07], [.26, .5, .33, .05]].flatMap(([x, y, z, r]) => [{ g: ball(r, 12, 9), p: [x, y, z], c: 0xf3ff9a, m: 1 }, { g: ring(r * .98, .014), p: [x * .97, y, z * .96], c: 0x7f9420, hi: 1 }]),
    { g: ball(.16), p: [0, .97, .2], c: 0xd4ea4e, m: .7 }, ...[-1, 1].flatMap(s => [{ g: ball(.09), p: [s * .16, 1.0, .22], c: 0xc6de45, m: .7 }, { g: cyl(.04, .07, .22, 9), p: [s * .3, 1.08, -.08], r: [-.5, 0, -s * .5], c: 0x7f9420 }]), ...[-.05, .02, .07].map((x, i) => ({ g: cap(.018, .08 + i * .03), p: [x, .9 - i * .015, .34], c: 0xe4ff4a, m: 1 }))] }),
  boucher: () => zombie({ skin: 0xc98a7a, shirt: 0xf1ebe0, pants: 0x5b2a2a, fat: 1.5, arms: 1.7, sleeve: 0xc98a7a, bald: true, extra: [
    { g: rbox(.52, .6, .05, .02), p: [0, .6, .35], c: 0xf7f2e8 }, { g: rbox(.42, .16, .05, .02), p: [0, .5, .38], c: 0xddd3c2 }, ...[[.05, .68, .2, .15], [-.14, .5, .12, .16], [.17, .43, .1, .1], [-.05, .4, .06, .14], [.19, .78, .07, .05]].map(([x, y, w, h]) => ({ g: rbox(w, h, .03, .012), p: [x, y, .385], c: 0xb01d2e, m: .6 })),
    ...[-.17, .17].map(x => ({ g: box(.05, .2, .05), p: [x, .93, .28], r: [-.5, 0, 0], c: 0x7a4b2c })), { g: cyl(.38, .38, .06, 18), p: [0, .5, 0], c: 0x7a4b2c }, { g: cyl(.19, .22, .14, 16), p: [0, 1.36, .04], c: 0xf7f2e8 }, { g: ball(.2), p: [0, 1.46, .04], s: [1, .5, 1], c: 0xfffaf0 },
    { g: cyl(.045, .04, .44), p: [.4, .84, .74], r: [1.5, 0, 0], c: 0x6b4327 }, { g: box(.05, .44, .54), p: [.4, 1, 1.02], c: 0xdfe5ea, m: 1 }, { g: box(.03, .07, .54), p: [.4, 1.24, 1.02], c: 0xffffff, m: 1 }, { g: box(.055, .16, .34), p: [.4, 1.14, 1.1], c: 0xb01d2e, m: .7 }, { g: cyl(.045, .045, .06, 10), p: [.4, 1.12, .84], r: [0, 0, 1.571], c: 0x3a2028 },
    { g: ring(.07, .018, 4.4), p: [-.37, .62, .3], c: 0xaab4c0, m: 1 }, { g: cap(.012, .2), p: [-.37, .77, .3], c: 0xaab4c0, m: 1 }] }),
  reine: () => zombie({ skin: 0x9fc6c0, shirt: 0xb3205f, pants: 0xb3205f, fat: 1.1, hair: 0x2b1238, extra: [
    { g: cyl(.26, .62, .64, 26), p: [0, .34, 0], c: 0xb3205f }, ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283; return { g: cap(.045, .5), p: [Math.cos(a) * .45, .34, Math.sin(a) * .45], r: [-Math.sin(a) * .52, 0, Math.cos(a) * .52], c: i % 2 ? 0xcf3b7c : 0x8a1448 }; }),
    { g: ring(.6, .045), p: [0, .07, 0], r: [1.571, 0, 0], c: 0xffc61a, m: 1 }, { g: ring(.27, .035), p: [0, .64, 0], r: [1.571, 0, 0], c: 0xffc61a, m: 1 }, { g: ball(.06, 10, 8), p: [0, .65, .29], c: 0x35d0ff, m: 1 },
    { g: cyl(.21, .2, .1, 20), p: [0, 1.32, .02], c: 0xffc61a, m: 1 }, ...spikes(9, .185, 1.44, 0xffc61a, .24), ...Array.from({ length: 9 }, (_, i) => ({ g: ball(.026, 7, 6), p: [Math.cos(i * .698) * .23, 1.58, Math.sin(i * .698) * .23 + .05], c: i % 2 ? 0x35d0ff : 0xff4a6a, m: 1 })),
    { g: ball(.3, 18, 12), p: [0, 1.0, -.2], c: 0x2b1238 }, { g: rbox(.5, .7, .16, .07), p: [0, .75, -.28], c: 0x2b1238 }, { g: new T.CylinderGeometry(.46, .3, .4, 22, 1, true, 1.9, 2.5), p: [0, 1.0, -.03], c: 0xffd9ec }, ...plates(.17, 12, .9, 0xf6f0ff)] }),
};

const G0 = 0x2b2f3d, G1 = 0x5d6579, GM = .7;
export const gun = [
  () => build([{ g: rbox(.07, .085, .3, .015), p: [0, .01, -.1], c: G0, m: GM }, { g: rbox(.06, .16, .08, .015), p: [0, -.09, .02], r: [.2, 0, 0], c: 0x5a3b28 }, { g: box(.074, .012, .2), p: [0, .035, -.12], c: G1, m: GM, hi: 1 }, { g: cyl(.02, .02, .06, 8), p: [0, .02, -.27], r: [1.571, 0, 0], c: G1, m: GM, hi: 1 }, { g: box(.02, .025, .03), p: [0, .062, -.22], c: G1, hi: 1 }]),
  () => build([{ g: rbox(.09, .11, .42, .02), p: [0, 0, -.12], c: G0, m: GM }, { g: rbox(.055, .26, .08, .015), p: [0, -.16, -.16], r: [-.12, 0, 0], c: 0xffc61a }, { g: cyl(.032, .032, .2, 10), p: [0, .02, -.42], r: [1.571, 0, 0], c: G1, m: GM }, { g: box(.05, .13, .06), p: [0, -.1, .03], c: G0 }, { g: box(.03, .03, .22), p: [0, 0, .18], c: G1, m: GM, hi: 1 }, { g: box(.05, .12, .03), p: [0, -.03, .29], c: G0, hi: 1 }, ...[0, 1, 2].map(i => ({ g: box(.096, .05, .015), p: [0, .01, -.2 - i * .045], c: G1, hi: 1 }))]),
  () => build([{ g: cyl(.04, .04, .8, 12), p: [0, .05, -.3], r: [1.571, 0, 0], c: G0, m: GM }, { g: cyl(.032, .032, .62, 10), p: [0, -.02, -.26], r: [1.571, 0, 0], c: G1, m: GM }, { g: rbox(.1, .09, .22, .03), p: [0, -.02, -.36], c: 0xb5622d }, ...[0, 1, 2, 3].map(i => ({ g: box(.105, .095, .012), p: [0, -.02, -.29 - i * .045], c: 0x8a431b, hi: 1 })), { g: rbox(.08, .12, .3, .03), p: [0, -.05, .17], r: [.14, 0, 0], c: 0xb5622d }, { g: rbox(.09, .11, .16, .02), p: [0, .01, .01], c: G0, m: GM }, ...[0, 1, 2].map(i => ({ g: cyl(.018, .018, .06, 7), p: [.06, .02, -.02 + i * .045], c: 0xd9352b, hi: 1 }))]),
  () => build([{ g: rbox(.09, .13, .5, .02), p: [0, 0, -.12], c: 0x4d6b3a }, { g: cyl(.024, .024, .4, 10), p: [0, .02, -.6], r: [1.571, 0, 0], c: G0, m: GM }, { g: cyl(.038, .038, .1, 10), p: [0, .02, -.8], r: [1.571, 0, 0], c: G1, m: GM }, { g: rbox(.06, .24, .1, .02), p: [0, -.16, -.2], r: [-.25, 0, 0], c: G0 }, { g: cyl(.035, .035, .22, 10), p: [0, .125, -.12], r: [1.571, 0, 0], c: G0, m: GM }, { g: cyl(.028, .028, .01, 10), p: [0, .125, -.235], r: [1.571, 0, 0], c: 0x8fd6ff, m: 1, hi: 1 }, { g: rbox(.07, .13, .2, .03), p: [0, -.02, .22], c: 0x3f5a35 }, { g: box(.05, .13, .06), p: [0, -.11, .02], c: G0 }, ...[0, 1, 2, 3].map(i => ({ g: box(.1, .03, .02), p: [0, .06, -.24 - i * .04], c: G0, hi: 1 }))]),
  () => build([{ g: cyl(.115, .115, 1.05, 16), p: [0, .12, -.2], r: [1.571, 0, 0], c: 0x4d6b3a }, { g: cyl(0, .13, .22, 14), p: [0, .12, -.93], r: [-1.571, 0, 0], c: 0xd9442e, m: .5 }, { g: cyl(.13, .1, .12, 14), p: [0, .12, -.76], r: [-1.571, 0, 0], c: 0xb0311f, m: .5 }, { g: cyl(.17, .115, .18, 16), p: [0, .12, .38], r: [1.571, 0, 0], c: G0, m: GM }, ...[-.45, 0, .2].map(z => ({ g: cyl(.125, .125, .05, 16), p: [0, .12, z], r: [1.571, 0, 0], c: 0x2f4423, hi: 1 })), { g: rbox(.05, .1, .16, .02), p: [.12, .2, -.3], c: G0, hi: 1 }, { g: box(.05, .14, .06), p: [0, -.05, -.25], c: G0 }, { g: cyl(.12, .12, .06, 16), p: [0, .12, -.1], r: [1.571, 0, 0], c: 0xffc61a }]),
  () => build([...[0, 1, 2, 3, 4, 5].map(i => ({ g: cyl(.028, .028, .8, 8), p: [Math.cos(i * 1.047) * .09, Math.sin(i * 1.047) * .09, -.5], r: [1.571, 0, 0], c: G1, m: 1 })), ...[-.8, -.5].map(z => ({ g: cyl(.14, .14, .06, 16), p: [0, 0, z], r: [1.571, 0, 0], c: G0, m: GM })), { g: cyl(.16, .17, .36, 16), p: [0, 0, 0], r: [1.571, 0, 0], c: 0xffc61a, m: .4 }, { g: cyl(.175, .175, .05, 16), p: [0, 0, -.12], r: [1.571, 0, 0], c: G0, m: GM }, { g: rbox(.2, .24, .26, .03), p: [.2, -.1, .04], c: 0x3f5a35 }, ...[0, 1, 2, 3].map(i => ({ g: cyl(.018, .018, .12, 7), p: [.1 + i * .035, .06 - i * .03, .04], r: [1.571, 0, 0], c: 0xe0a83a, m: 1, hi: 1 })), { g: cyl(.02, .02, .22, 8), p: [0, .2, 0], r: [1.571, 0, 0], c: G0, hi: 1 }]),
];

export const crate = () => {
  const wood = [0xc88444, 0xb9753a, 0xd08f4e, 0xae6b33], d = 0x74441f, iron = 0x59606e, a = [{ g: box(2.6, 1.2, 1), p: [0, .65, 0], c: 0x4a2b16 }];
  for (let i = 0; i < 5; i++) a.push({ g: rbox(2.66, .225, .08, .02), p: [0, .19 + i * .235, .52], c: wood[i % 4] }, { g: rbox(2.66, .06, .19, .02), p: [0, 1.28, -.42 + i * .21], c: wood[(i + 1) % 4] });
  for (const x of [-1.27, 1.27]) a.push({ g: rbox(.24, 1.34, .16, .03), p: [x, .67, .54], c: d }, { g: rbox(.24, .08, 1.16, .03), p: [x, 1.33, 0], c: d }, { g: rbox(.12, 1.3, 1.08, .03), p: [x * 1.03, .66, 0], c: wood[1] });
  for (const y of [.1, 1.24]) for (const x of [-1.27, 1.27]) { a.push({ g: rbox(.32, .24, .05, .02), p: [x, y, .625], c: iron, m: .9 }); for (const s of [-.09, .09]) a.push({ g: ball(.03, 7, 5), p: [x + s, y, .655], c: 0xc6ced8, m: 1 }); }
  for (const s of [-1, 1]) a.push({ g: rbox(.13, 1.05, .07, .02), p: [s * .72, .67, .6], r: [0, 0, s * .75], c: d });
  a.push({ g: ring(.16, .035, 3.14), p: [1.36, .7, 0], r: [0, 1.571, 0], c: 0xd9c08a }, { g: ring(.16, .035, 3.14), p: [-1.36, .7, 0], r: [0, 1.571, 0], c: 0xd9c08a });
  return build(a);
};
export const barrel = () => build([{ g: cyl(.41, .41, 1.02, 22), p: [0, .53, 0], c: 0xd8342a, m: .45 }, ...[.05, .37, .7, 1.03].map(y => ({ g: ring(.415, .03), p: [0, y, 0], r: [1.571, 0, 0], c: 0x8f1c1a, m: .5 })), { g: cyl(.37, .37, .03, 20), p: [0, 1.045, 0], c: 0x6f1715, m: .4 }, { g: cyl(.06, .06, .06, 10), p: [.18, 1.07, .1], c: 0xb9c1cc, m: 1 },
  { g: cyl(.415, .415, .28, 22), p: [0, .535, 0], c: 0xffc61a }, { g: cyl(0, .2, .02, 3), p: [0, .53, .415], r: [1.571, 0, 0], c: 0x22252f }, { g: box(.035, .1, .02), p: [0, .55, .43], c: 0xffc61a }, { g: rbox(.12, .2, .02, .008), p: [-.25, .2, .34], r: [0, -.6, 0], c: 0x7a3b22 }]);

/* ---------- décor ---------- */
export const car = (c, burnt) => { const glass = burnt ? 0x1b1c22 : 0x4b6a86, w = []; for (const x of [-.72, .72]) for (const z of [-.95, .95]) w.push({ g: cyl(.29, .29, .22, 16), p: [x, .29, z], r: [0, 0, 1.571], c: 0x1d1e26 }, { g: cyl(.15, .15, .24, 12), p: [x, .29, z], r: [0, 0, 1.571], c: 0x8a93a2, m: .9 });
  return build([{ g: rbox(1.5, .42, 3.05, .13), p: [0, .5, 0], c, m: .7 }, { g: rbox(1.28, .46, 1.5, .16), p: [0, .9, .12], c, m: .7 }, { g: rbox(1.31, .3, 1.3, .06), p: [0, .92, .12], c: glass, m: 1 }, { g: rbox(1.12, .3, 1.54, .06), p: [0, .9, .12], c: glass, m: 1 }, ...w,
    { g: rbox(1.52, .13, .14, .04), p: [0, .36, 1.52], c: 0x3a3f4c }, { g: rbox(1.52, .13, .14, .04), p: [0, .36, -1.52], c: 0x3a3f4c }, ...[-.52, .52].flatMap(x => [{ g: ball(.1, 10, 8), p: [x, .56, 1.5], c: 0xfff1b8, m: 1 }, { g: rbox(.24, .1, .06, .02), p: [x, .58, -1.52], c: 0xd3222f, m: .8 }]),
    { g: rbox(1.1, .04, .8, .015), p: [.06, .76, 1.05], r: [-.22, 0, .05], c: shade(c, .8), m: .6 }, { g: rbox(.02, .2, .7, .008), p: [.765, .55, .1], c: 0x7a3b22 }, { g: box(.3, .02, .5), p: [-.3, 1.14, .1], c: shade(c, .6) }]); };
export const lamp = () => build([{ g: cyl(.16, .2, .3), p: [0, .15, 0], c: 0x565d70 }, { g: cyl(.055, .08, 5.2, 10), p: [0, 2.7, 0], c: 0x565d70, m: .5 }, { g: cap(.045, 1.1), p: [.55, 5.28, 0], r: [0, 0, 1.4], c: 0x565d70, m: .5 }, { g: rbox(.6, .1, .24, .04), p: [1.2, 5.36, 0], c: 0x3a3f4c, m: .5 }, { g: box(.5, .03, .18), p: [1.2, 5.3, 0], c: 0xfff3c8, m: 1 }, { g: rbox(.34, .46, .04, .015), p: [0, 2.6, .1], c: 0x0b57d8 }]);
export const sandbags = () => { const a = []; for (let y = 0; y < 3; y++) for (let i = 0; i < 4 - y; i++) a.push({ g: ball(.2, 10, 7), p: [0, .12 + y * .19, (i - (3 - y) / 2) * .46], s: [1.05, .62, 1.3], c: [0xc9ac78, 0xb99a68, 0xd4b988][(i + y) % 3] }); return build(a); };
export const cone = () => build([{ g: rbox(.36, .05, .36, .015), p: [0, .03, 0], c: 0x2b2f3d }, { g: cyl(.04, .14, .5, 14), p: [0, .3, 0], c: 0xff6a1f }, { g: cyl(.075, .1, .1, 14), p: [0, .34, 0], c: 0xffffff }]);
export const barrier = () => build([{ g: rbox(.1, .3, 1.7, .03), p: [0, .75, 0], c: 0xf4efe6 }, ...[-.6, -.2, .2, .6].map(z => ({ g: box(.11, .31, .18), p: [0, .75, z], c: 0xd3222f })), ...[-.65, .65].flatMap(z => [{ g: box(.07, .8, .07), p: [.12, .4, z], r: [0, 0, .25], c: 0x565d70 }, { g: box(.07, .8, .07), p: [-.12, .4, z], r: [0, 0, -.25], c: 0x565d70 }, { g: ball(.08, 9, 7), p: [0, .97, z], c: 0xffb02a, m: 1 }])]);
export const drum = () => build([{ g: cyl(.27, .25, .7, 16), p: [0, .35, 0], c: 0x5a4238 }, { g: ring(.27, .025), p: [0, .68, 0], r: [1.571, 0, 0], c: 0x3a2a26 }, { g: ring(.265, .02), p: [0, .36, 0], r: [1.571, 0, 0], c: 0x3a2a26 }, { g: cyl(.24, .24, .02, 14), p: [0, .64, 0], c: 0xff8a2a, m: 1 }, ...[0, 1, 2].map(i => ({ g: box(.06, .4, .06), p: [Math.cos(i * 2) * .1, .72, Math.sin(i * 2) * .1], r: [.3, i, .3], c: 0x3a2418 }))]);
export const rubble = () => build([0, 1, 2, 3, 4, 5, 6].map(i => ({ g: new T.DodecahedronGeometry(.1 + (i * 37 % 7) * .025), p: [Math.cos(i * 2.4) * .12 * (i % 4), .08, Math.sin(i * 2.4) * .2 * (i % 4)], c: [0xb9b0a6, 0x9b9189, 0xcac2b8][i % 3] })));
export const railing = () => build([{ g: cyl(.065, .065, 2.52, 8), p: [0, 1.12, 0], r: [1.571, 0, 0], c: 0xffffff, m: .4 }, { g: box(.05, .07, 2.52), p: [0, .78, 0], c: 0xe0e0e0 }, { g: box(.05, .07, 2.52), p: [0, .22, 0], c: 0xe0e0e0 }, { g: rbox(.15, 1.2, .15, .03), p: [0, .6, 1.2], c: 0xffffff }, { g: ball(.1, 10, 8), p: [0, 1.24, 1.2], c: 0xffffff, m: .4 }, ...[0, 1, 2, 3, 4, 5, 6].map(i => ({ g: box(.03, .56, .03), p: [0, .5, -1.0 + i * .31], c: 0xd0d0d0 }))]);
export const tower = () => {                          // blanc : la teinte du pont est donnée à l'affichage
  const a = [], w = 0xffffff, d = 0xd2d2d2, X = 7.5;
  for (const s of [-1, 1]) {
    a.push({ g: box(1, 40, 1.7), p: [s * X, 6, 0], c: w }, { g: box(1.16, 40, .5), p: [s * X, 6, 0], c: d }, { g: box(.4, 40, 1.86), p: [s * X, 6, 0], c: d }, { g: box(1.7, 1.2, 2.5), p: [s * X, .3, 0], c: 0xe9e2d6 }, { g: box(1.4, .5, 2.1), p: [s * X, 1.1, 0], c: 0xcfc6b8 }, { g: box(1.3, .6, 2), p: [s * X, 26.2, 0], c: w }, { g: cyl(.12, .2, 1.4, 8), p: [s * X, 27, 0], c: d }, { g: ball(.26, 10, 8), p: [s * X, 27.8, 0], c: 0xff3b30, m: 1 });
    for (let y = 2.4; y < 25; y += 1.5) a.push({ g: box(1.08, .1, 1.78), p: [s * X, y, 0], c: d }, ...[-.36, .36].map(x => ({ g: ball(.055, 6, 4), p: [s * X + x, y + .3, .87], c: d, m: .5 })));
  }
  for (const [y, h] of [[17.6, 1.3], [23.4, 1.1]]) { a.push({ g: box(14.2, h, 1.1), p: [0, y, 0], c: w }, { g: box(14.2, .16, 1.34), p: [0, y - h / 2, 0], c: d }, { g: box(14.2, .16, 1.34), p: [0, y + h / 2, 0], c: d }); for (let x = -6; x <= 6; x += 1.5) a.push({ g: box(.14, h, 1.2), p: [x, y, 0], c: d }); }
  for (let i = -2; i < 2; i++) for (const s of [-1, 1]) a.push({ g: box(.26, 5, .3), p: [i * 3.5 + 1.75, 20.5, 0], r: [0, 0, s * .78], c: d });
  return build(a);
};
export const islet = () => { const a = [{ g: new T.DodecahedronGeometry(5, 1), p: [0, -1.6, 0], s: [1.3, .62, 1], c: 0x9a8574 }, { g: new T.DodecahedronGeometry(3.6, 1), p: [2.4, -.2, 1], s: [1, .7, 1], c: 0x86715f }, { g: new T.DodecahedronGeometry(4, 1), p: [-.5, .5, -.4], s: [1.2, .42, 1], c: 0x7d9a4e }];
  for (let i = 0; i < 7; i++) { const x = Math.cos(i * 2.4) * (1 + i * .42), z = Math.sin(i * 2.4) * (.8 + i * .35), h = 1.6 + i % 3 * .5; a.push({ g: cyl(.1, .16, 1, 6), p: [x, 2.2, z], c: 0x5b3d28 }, ...[0, 1, 2].map(k => ({ g: cyl(0, .95 - k * .22, h * .7, 7), p: [x, 2.9 + k * h * .36, z], c: [0x47733a, 0x568544, 0x659650][k] }))); } return build(a); };
export const boat = () => build([{ g: rbox(2.2, 1.3, 7, .4), p: [0, .3, 0], c: 0xc8452f }, { g: rbox(2.3, .3, 7.1, .12), p: [0, 1, 0], c: 0xf4efe6 }, { g: rbox(1.7, 1.5, 2, .12), p: [0, 1.8, -1.6], c: 0xf4efe6 }, { g: box(1.74, .5, 1.6), p: [0, 2.1, -1.6], c: 0x2a3040 }, { g: cyl(.3, .35, 1.4, 12), p: [0, 3, -2], c: 0xc8452f }, { g: cyl(.05, .07, 3.6, 6), p: [0, 2.6, 1], c: 0x6b4327 }, { g: rbox(1.2, .7, 1.2, .08), p: [.1, 1.4, 2], c: 0x3f7fa8 }]);

/* ---------- matière commune ---------- */
// Bruit doux précalculé : une lecture de texture au lieu de dizaines de calculs par pixel.
export const noise = (() => {
  const N = 256, C = 64, g = new Float32Array(C * C * 4).map(Math.random), d = new Uint8Array(N * N * 4), e = t => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x * C / N, Y = y * C / N, i = Math.floor(X), j = Math.floor(Y), u = e(X - i), v = e(Y - j), i1 = (i + 1) % C, j1 = (j + 1) % C; for (let k = 0; k < 4; k++) d[(y * N + x) * 4 + k] = 255 * ((g[(j * C + i) * 4 + k] * (1 - u) + g[(j * C + i1) * 4 + k] * u) * (1 - v) + (g[(j1 * C + i) * 4 + k] * (1 - u) + g[(j1 * C + i1) * 4 + k] * u) * v); }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();
export const uniforms = { uNoise: { value: noise }, uTime: { value: 0 }, uSun: { value: new T.Vector3(0, 1, 0) }, uRim: { value: new T.Color() }, uSunC: { value: new T.Color() } };
const WALK = `attribute vec4 limb; attribute vec2 phase; uniform float uTime;
  vec3 turn(vec3 v, float a){ float c = cos(a), q = sin(a); return vec3(v.x, v.y * c - v.z * q, v.y * q + v.z * c); }
  void walk(inout vec3 v, bool dir){ if (limb.y == 0.) return; float t = uTime * phase.y + phase.x, go = step(.001, phase.y);
    float bend = go * limb.w * max(0., -cos(t) * sign(limb.y) * sign(limb.w)); vec3 k = vec3(0., limb.z, 0.), h = vec3(0., limb.x, 0.);
    if (dir) { v = turn(turn(v, bend), sin(t) * limb.y * go); return; }
    v = turn(v - k, bend) + k; v = turn(v - h, sin(t) * limb.y * go) + h; }`;
const MOVE = 'vec3 transformed = position; walk(transformed, false); if (phase.y > 0.) transformed.y += abs(cos(uTime * phase.y + phase.x)) * .06;';
export function material() {
  const m = new T.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = WALK + 'attribute float gloss; varying float vGloss; varying vec3 vObj;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nwalk(objectNormal, true); vGloss = gloss; vObj = position;').replace('#include <begin_vertex>', MOVE);
    s.fragmentShader = `uniform vec3 uSun, uRim, uSunC; uniform sampler2D uNoise; varying float vGloss; varying vec3 vObj;
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec2 nq = vObj.xy + vObj.z * vec2(.73, .41); diffuseColor.rgb *= mix(.80 + .34 * texture2D(uNoise, nq * .14).r, 1., vGloss * .6) * (.93 + .14 * texture2D(uNoise, nq * .6).g);      // usure et grain
        diffuseColor.rgb *= mix(.62, 1., smoothstep(-.05, .6, vObj.y));                                           // pieds dans l'ombre`)
      .replace('#include <opaque_fragment>', `vec3 V = normalize(vViewPosition); float up = max(0., dot(normal, normalize(uSun + V)));
        outgoingLight += uSunC * vGloss * (pow(up, 46.) * .9 + pow(up, 9.) * .13);
        outgoingLight += uRim * pow(1. - max(0., dot(normal, V)), 3.) * .42;
        #include <opaque_fragment>`);
  };
  return m;
}
export function depthMaterial() {
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  m.onBeforeCompile = s => { s.uniforms.uTime = uniforms.uTime; s.vertexShader = WALK + '\n' + s.vertexShader.replace('#include <begin_vertex>', MOVE); };
  return m;
}
