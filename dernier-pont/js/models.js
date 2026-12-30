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
  const { skin = 0x86b84a, shirt = 0x7b4a8c, pants = 0x4a4560, fat = 1, arms = 1, hair = 0x3d3324, sleeve = shirt, shoe = 0x3a2c28, bald = false, mask = false, extra = [] } = o;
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
    ...(mask ? [] : bald ? [{ g: dome(.15, .5), p: [.04, 1.27, .05], c: 0xe58c98, m: .5 }, ...[-.05, 0, .05].map(x => ({ g: ring(.1, .022, 3.14), p: [.04 + x, 1.3, .05], r: [0, 1.571, 0], c: 0xc9667a, m: .5, hi: 1 })), { g: ring(.15, .018), p: [.04, 1.28, .05], r: [1.571, 0, 0], c: red, hi: 1 }]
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
const GOLD = 0xffc61a, STEEL = 0x8d98a5, BONE = 0xefe6cc;
const gown = (r0, r1, h, c, c2, n = 12) => [{ g: cyl(r0, r1, h, 26), p: [0, h / 2 + .02, 0], c }, ...Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, m = (r0 + r1) / 2 + .02; return { g: cap(.04, h * .72), p: [Math.cos(a) * m, h / 2 + .02, Math.sin(a) * m], r: [-Math.sin(a) * (r1 - r0) / h, 0, Math.cos(a) * (r1 - r0) / h], c: i % 2 ? c2 : shade(c, .78), hi: 1 }; })];
const inside = g => { const i = g.index.array, n = g.attributes.normal.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } for (let k = 0; k < n.length; k++) n[k] *= -1; return g; };
const cape = (c, c2, r = .5) => [{ g: new T.CylinderGeometry(.3, r, .95, 22, 1, true, 1.75, 2.8), p: [0, .52, -.04], c }, { g: inside(new T.CylinderGeometry(.29, r - .015, .94, 22, 1, true, 1.75, 2.8)), p: [0, .52, -.03], c: c2 }, { g: new T.CylinderGeometry(.4, .24, .36, 22, 1, true, 1.7, 2.9), p: [0, 1.05, -.04], c }, { g: inside(new T.CylinderGeometry(.39, .23, .36, 22, 1, true, 1.7, 2.9)), p: [0, 1.05, -.035], c: c2 }];
const flask = (x, y, z, c, k = 1) => [{ g: ball(.09 * k, 12, 9), p: [x, y, z], c, m: 1 }, { g: cyl(.03 * k, .035 * k, .1 * k, 10), p: [x, y + .11 * k, z], c: 0xdff4ff, m: 1 }, { g: cyl(.034 * k, .034 * k, .03 * k, 10), p: [x, y + .17 * k, z], c: 0x8a5a34 }];
const horn = (s, c, k = 1) => [{ g: cyl(.045 * k, .07 * k, .2 * k, 10), p: [s * .27, 1.28, .04], r: [0, 0, -s * 1.15], c }, { g: cyl(0, .047 * k, .24 * k, 10), p: [s * (.33 + .06 * k), 1.38 + .05 * k, .04], r: [0, 0, -s * .25], c }];
const fur = (r, y, n, c, h = .2) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return { g: cyl(.07, 0, h, 5), p: [Math.cos(a) * r, y, Math.sin(a) * r], r: [-Math.sin(a) * .35, 0, Math.cos(a) * .35], c }; });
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
  docker: () => zombie({ skin: 0x7f9f6a, shirt: 0xf07a1c, pants: 0x2f4a73, fat: 1.6, arms: 2, sleeve: 0x2c3140, bald: true, extra: [
    { g: dome(.27, .55), p: [0, 1.17, .05], c: GOLD, m: .5 }, { g: cyl(.33, .33, .035, 20), p: [0, 1.185, .08], c: 0xe0a400, m: .5 }, { g: rbox(.06, .05, .5, .02), p: [0, 1.43, .05], c: 0xe0a400 }, { g: cyl(.07, .08, .07, 12), p: [0, 1.3, .31], r: [1.3, 0, 0], c: 0xfff6c8, m: 1 },
    ...[.6, .8].map(y => ({ g: cyl(.375 + (y - .6) * .1, .365, .05, 22), p: [0, y, .02], c: 0xe9f24a, m: .6 })), ...[-.17, .17].map(x => ({ g: rbox(.06, .4, .05, .015), p: [x, .75, .36], r: [-.1, 0, 0], c: 0xe9f24a, m: .6 })),
    ...[-1, 1].flatMap(s => [{ g: cyl(.2, .2, .5, 16), p: [s * .46, 1.12, -.16], r: [.25, 0, s * .25], c: s > 0 ? 0xd8342a : 0x2f6fb0, m: .45 }, ...[-.16, .16].map(y => ({ g: ring(.205, .02), p: [s * (.46 - y * .25), 1.12 + y, -.16 + y * .25], r: [1.571 + .25, 0, s * .25], c: 0x3a2a26, hi: 1 }))]),
    ...chain(.56, .4, 16), { g: ring(.1, .03, 4.4), p: [.4, .66, .56], c: STEEL, m: 1 }, { g: cap(.02, .14), p: [.4, .8, .56], c: STEEL, m: 1 }] }),
  spectre: () => zombie({ skin: 0xbfeeff, shirt: 0x6b7fd6, pants: 0x6b7fd6, fat: 1.1, bald: false, hair: 0x5468bd, sleeve: 0x7f93ea, extra: [
    ...gown(.24, .52, .62, 0x6b7fd6, 0x9fb2ff), ...fur(.47, .06, 12, 0x8fa3f2, .26), { g: dome(.3, .66), p: [0, 1.14, -.03], r: [-.35, 0, 0], c: 0x5468bd }, { g: cyl(0, .16, .34, 14), p: [0, 1.4, -.16], r: [-.85, 0, 0], c: 0x5468bd },
    ...[-1, 1].map(s => ({ g: ball(.1, 12, 9), p: [s * .093, 1.14, .25], c: 0xe9fdff, m: 1 })), ...chain(.7, .33, 14), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => ({ g: ring(.045, .015), p: [s * .28, .72 - i * .085, .5], r: [0, i % 2 ? 1.571 : 0, 0], c: STEEL, m: 1 }))),
    ...[0, 1, 2, 3].map(i => ({ g: ball(.07 - i * .008, 10, 8), p: [Math.cos(i * 1.7) * .62, .75 + i * .2, Math.sin(i * 1.7) * .45], c: 0xd8fbff, m: 1 }))] }),
  mariee: () => zombie({ skin: 0xb9d3a2, shirt: 0xf6f0ea, pants: 0xf6f0ea, fat: 1.1, hair: 0x4a2430, extra: [
    ...gown(.24, .68, .64, 0xf6f0ea, 0xffffff, 16), { g: ring(.66, .045), p: [0, .07, 0], r: [1.571, 0, 0], c: 0xe9d5d8 }, { g: cyl(.27, .27, .06, 20), p: [0, .64, 0], c: 0xd64a78 }, { g: ball(.07), p: [0, .64, .27], c: 0xd64a78 },
    { g: new T.CylinderGeometry(.2, .52, 1.1, 22, 1, true, 1.7, 2.9), p: [0, .84, -.1], c: 0xffffff }, { g: ball(.27, 16, 12), p: [0, 1.06, -.09], c: 0x4a2430 }, ...Array.from({ length: 7 }, (_, i) => { const a = i / 6 * 3.1416; return { g: ball(.05, 8, 6), p: [Math.cos(a) * .22, 1.32 + Math.sin(a) * .07, .1], c: i % 2 ? 0xff8fb0 : 0xffffff }; }),
    ...Array.from({ length: 9 }, (_, i) => ({ g: ball(.065, 9, 7), p: [Math.cos(i * .7) * .1 * (i ? 1 : 0), .88 + Math.sin(i * .7) * .1 * (i ? 1 : 0), .68], c: [0xb3173a, 0xe0466a, 0xffffff][i % 3] })), { g: cyl(.07, .02, .2, 10), p: [0, .78, .62], r: [.4, 0, 0], c: 0x3f7a3a }, ...plates(.17, 12, .92, 0xffffff), { g: rbox(.16, .2, .03, .01), p: [-.3, .3, .5], r: [-.6, 0, .3], c: 0xa3263a }] }),
  savant: () => zombie({ skin: 0x9fd07a, shirt: 0xf3f6f8, pants: 0x3a4356, fat: 1.35, arms: 1.3, hair: 0xf2f2f2, extra: [
    { g: cyl(.3, .4, .5, 20), p: [0, .42, 0], c: 0xf3f6f8 }, { g: rbox(.025, .5, .03, .008), p: [0, .46, .37], r: [-.16, 0, 0], c: 0xaab4c0 }, ...[.62, .75, .88].map(y => ({ g: ball(.022, 7, 5), p: [.05, y, .33], c: 0x2b2f3d })),
    ...Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283; return { g: cyl(0, .07, .36, 6), p: [Math.cos(a) * .24, 1.33 + Math.max(0, -Math.sin(a)) * .05, Math.sin(a) * .16 - .04], r: [Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0], c: i % 2 ? 0xffffff : 0xd9dee4 }; }),
    ...[-1, 1].flatMap(s => [{ g: cyl(.095, .095, .09, 14), p: [s * .1, 1.15, .29], r: [1.571, 0, 0], c: 0x2b2f3d, m: .6 }, { g: cyl(.075, .075, .1, 14), p: [s * .1, 1.15, .3], r: [1.571, 0, 0], c: 0xff4a5a, m: 1 }]), { g: ring(.235, .03), p: [0, 1.15, .06], r: [1.571, 0, 0], c: 0x2b2f3d },
    { g: cyl(.11, .15, .5, 14), p: [.36, .86, .72], r: [1.571, 0, 0], c: 0x6b7688, m: .9 }, ...[.6, .75, .9].map(z => ({ g: ring(.15, .025), p: [.36, .86, z], c: 0xff4a5a, m: 1 })), { g: ball(.1, 12, 9), p: [.36, .86, 1.0], c: 0xff9aa0, m: 1 }, ...flask(-.36, .92, .6, 0x5af08a, 1.2), { g: cyl(.13, .13, .42, 14), p: [0, .84, -.38], c: 0x6b7688, m: .9 }, { g: ball(.13, 12, 9), p: [0, 1.06, -.38], c: 0xff4a5a, m: 1 }] }),
  clown: () => zombie({ skin: 0xf4f0ea, shirt: 0xf2c21c, pants: 0x3f59d8, fat: 1.55, arms: 1.4, sleeve: 0xd9352b, shoe: 0xd9352b, bald: true, extra: [
    { g: ball(.4, 20, 14), p: [0, .68, .02], s: [1, .82, .98], c: 0xf2c21c }, ...[[0, .85, .33], [-.2, .68, .33], [.21, .7, .32], [0, .52, .33]].map(([x, y, z], i) => ({ g: ball(.075, 10, 8), p: [x, y, z], c: [0xd9352b, 0x3f59d8, 0x2fae5a, 0xd9352b][i] })),
    ...[[-.27, 1.25], [-.33, 1.08], [-.24, 1.38], [.27, 1.25], [.33, 1.08], [.24, 1.38]].map(([x, y]) => ({ g: ball(.14, 11, 8), p: [x, y, .02], c: 0xff5a2a })), { g: ball(.075, 12, 9), p: [0, 1.08, .32], c: 0xff2030, m: .8 }, { g: ring(.11, .025, 3.14), p: [0, 1.04, .255], r: [0, 0, 3.1416], c: 0xd9202c },
    ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283; return { g: ball(.085, 9, 7), p: [Math.cos(a) * .27, .95, Math.sin(a) * .27 + .02], c: i % 2 ? 0xffffff : 0x3f59d8 }; }), { g: cyl(0, .13, .3, 16), p: [.06, 1.5, .03], r: [0, 0, -.2], c: 0x3f59d8 }, { g: ball(.05), p: [.095, 1.66, .03], c: 0xffffff },
    ...[[-.4, .98, .62, 0xd9352b], [.4, .98, .62, 0x2b2f3d], [0, 1.72, .5, 0x2b2f3d], [-.3, 1.5, .6, 0x2b2f3d], [.32, 1.5, .6, 0xd9352b]].flatMap(([x, y, z, c]) => [{ g: ball(.11, 12, 9), p: [x, y, z], c, m: .8 }, { g: cyl(.015, .015, .08, 6), p: [x + .03, y + .13, z], r: [0, 0, -.3], c: 0xd9c08a }, { g: ball(.03, 6, 5), p: [x + .045, y + .18, z], c: 0xffd23a, m: 1 }])] }),
  comte: () => zombie({ skin: 0xc4cbd8, shirt: 0x24202e, pants: 0x1c1924, fat: 1.25, arms: 1.2, hair: 0x15121c, shoe: 0x15121c, extra: [
    ...cape(0x17141f, 0xb0142c, .62), { g: cyl(0, .09, .2, 4), p: [0, 1.24, .2], r: [2.5, 0, 0], c: 0x15121c }, { g: rbox(.22, .36, .05, .02), p: [0, .74, .25], r: [-.12, 0, 0], c: 0xf4f0ea }, { g: rbox(.2, .26, .05, .02), p: [0, .66, .27], r: [-.12, 0, 0], c: 0xb0142c }, { g: ring(.1, .02), p: [0, .84, .28], c: GOLD, m: 1 }, { g: ball(.045), p: [0, .83, .3], c: 0xff2a48, m: 1 },
    ...[-1, 1].flatMap(s => [{ g: cyl(0, .022, .1, 7), p: [s * .05, .96, .28], r: [3.1416, 0, 0], c: 0xffffff }, { g: cyl(0, .06, .2, 6), p: [s * .26, 1.2, .03], r: [0, 0, -s * .5], c: 0xaab2c2 }, { g: rbox(.09, .05, .1, .02), p: [s * .13, .92, .16], r: [0, 0, s * .4], c: 0xf4f0ea },
      ...[0, 1, 2].map(i => ({ g: cyl(0, .16, .42, 3), p: [s * (.62 + i * .13), .98 - i * .13, -.16], r: [0, 0, -s * (.8 + i * .35)], c: 0x2c2636 }))]), ...plates(.29, 3, .56, GOLD)] }),
  yeti: () => zombie({ skin: 0x86b6d6, shirt: 0xf4f8fb, pants: 0xf4f8fb, fat: 1.7, arms: 2.4, sleeve: 0xf4f8fb, hair: 0xffffff, shoe: 0xdfeaf2, extra: [
    { g: ball(.44, 20, 14), p: [0, .74, 0], s: [1, 1, .9], c: 0xf4f8fb }, ...fur(.4, .5, 14, 0xdfeaf2, .3), ...fur(.44, .74, 14, 0xffffff, .28), ...fur(.36, .95, 12, 0xeaf3f8, .26), { g: ball(.2, 12, 9), p: [0, .7, .32], s: [1.1, 1.2, .5], c: 0xb7d6ea },
    { g: ball(.27, 16, 12), p: [0, 1.17, -.02], c: 0xffffff }, ...fur(.24, 1.24, 10, 0xffffff, .18), ...horn(1, 0x5b6f8c, 1.2), ...horn(-1, 0x5b6f8c, 1.2), ...[-1, 1].flatMap(s => [{ g: cyl(0, .03, .12, 7), p: [s * .075, 1.05, .28], c: 0xffffff }, { g: ball(.19, 12, 9), p: [s * .44, .92, .02], c: 0xffffff }, ...fur(.13, .82, 6, 0xeaf3f8, .2).map(q => ({ ...q, p: [q.p[0] + s * .44, q.p[1], q.p[2] + .14] }))])] }),
  sorciere: () => zombie({ skin: 0xa9d6ec, shirt: 0x2c5fa8, pants: 0x2c5fa8, fat: 1.1, hair: 0xe9f6ff, extra: [
    ...gown(.24, .6, .62, 0x2c5fa8, 0x7cc6f0, 14), ...spikes(12, .55, .14, 0xc9f1ff, .22), { g: cyl(.42, .42, .035, 24), p: [0, 1.29, .02], c: 0x1f4682 }, { g: cyl(.09, .24, .32, 18), p: [0, 1.45, .01], c: 0x1f4682 }, { g: cyl(0, .09, .26, 14), p: [.05, 1.7, -.03], r: [-.2, 0, -.4], c: 0x1f4682 }, { g: cyl(.235, .245, .06, 18), p: [0, 1.34, .01], c: 0x9fe6ff, m: 1 },
    { g: rbox(.42, .6, .14, .06), p: [0, .9, -.17], c: 0xe9f6ff }, { g: cyl(.025, .03, 1.5, 9), p: [.38, .85, .56], c: 0x5a7fa8 }, ...[0, 1, 2, 3, 4].map(i => ({ g: new T.OctahedronGeometry(.1 - (i > 0) * .035).scale(1, 2, 1), p: [.38 + (i ? Math.cos(i * 1.571) * .1 : 0), 1.72 - (i ? .08 : 0), .56 + (i ? Math.sin(i * 1.571) * .1 : 0)], c: 0xb9f3ff, m: 1 })),
    ...[0, 1, 2].map(i => ({ g: new T.OctahedronGeometry(.07).scale(1, 1.8, 1), p: [Math.cos(i * 2.1 + .5) * .75, 1.1 + i * .15, Math.sin(i * 2.1 + .5) * .5], c: 0xd8fbff, m: 1 }))] }),
  viking: () => zombie({ skin: 0x9dbf83, shirt: 0x6b4a2c, pants: 0x4a3b32, fat: 1.55, arms: 1.9, hair: 0xd9822b, extra: [
    { g: dome(.27, .55), p: [0, 1.16, .04], c: STEEL, m: .9 }, { g: ring(.265, .03), p: [0, 1.17, .04], r: [1.571, 0, 0], c: GOLD, m: 1 }, { g: rbox(.05, .16, .05, .015), p: [0, 1.13, .3], c: GOLD, m: 1 }, ...horn(1, BONE, 1.4), ...horn(-1, BONE, 1.4),
    ...[-.13, -.065, 0, .065, .13].map((x, i) => ({ g: cyl(.06, .015, .34 - Math.abs(i - 2) * .06, 8), p: [x, .84 + Math.abs(i - 2) * .03, .31], r: [-.1, 0, 0], c: i % 2 ? 0xd9822b : 0xc06d18 })), ...fur(.4, .95, 14, 0x8a6a48, .24), { g: cyl(.38, .38, .08, 20), p: [0, .5, 0], c: 0x3a2418 }, { g: ball(.08), p: [0, .5, .38], c: GOLD, m: 1 },
    { g: cyl(.42, .42, .06, 26), p: [-.42, .78, .7], r: [1.571, 0, 0], c: 0xc9382b }, ...[0, 1].map(i => ({ g: box(.13, .82, .03), p: [-.42, .78, .735], r: [0, 0, i * 1.571], c: 0xf4efe6 })), { g: ring(.42, .035), p: [-.42, .78, .7], c: STEEL, m: 1 }, { g: dome(.13), p: [-.42, .78, .72], r: [1.571, 0, 0], c: GOLD, m: 1 },
    { g: cyl(.035, .035, 1.15, 9), p: [.44, 1.0, .62], c: 0x6b4327 }, ...[-1, 1].map(s => ({ g: cyl(.24, .24, .05, 16, 1), p: [.44 + s * .15, 1.4, .62], r: [1.571, 0, 0], s: [.75, 1, 1], c: 0xdfe5ea, m: 1 })), { g: box(.12, .2, .08), p: [.44, 1.4, .62], c: 0x5b6470, m: 1 }] }),
  catcheur: () => zombie({ skin: 0xc99a6a, shirt: 0xc99a6a, pants: 0x1f49c4, fat: 1.65, arms: 2.3, sleeve: 0xc99a6a, mask: true, shoe: 0xd9202c, extra: [
    { g: ball(.262, 18, 13), p: [0, 1.14, .02], c: 0xd9202c, m: .5 }, ...[-1, 1].flatMap(s => [{ g: ring(.095, .025), p: [s * .093, 1.14, .275], c: GOLD, m: .8 }, { g: ball(.066, 10, 8), p: [s * .093, 1.14, .275], c: EYE, m: 1 }, { g: ball(.03, 7, 6), p: [s * .088, 1.135, .335], c: 0x180508 }, { g: cyl(0, .06, .24, 3), p: [s * .16, 1.36, .06], r: [0, 0, -s * .5], c: GOLD }]), { g: cyl(0, .06, .2, 4), p: [0, 1.41, .08], c: GOLD, m: .6 }, { g: ring(.075, .025), p: [0, 1.0, .255], r: [0, 0, 0], c: 0xffffff },
    { g: ball(.17, 12, 9), p: [-.17, .86, .24], s: [1, .7, .6], c: 0xd6a878 }, { g: ball(.17, 12, 9), p: [.17, .86, .24], s: [1, .7, .6], c: 0xd6a878 }, { g: cyl(.35, .33, .16, 22), p: [0, .5, .01], c: 0x1f49c4, m: .5 }, { g: cyl(.37, .37, .09, 22), p: [0, .58, .01], c: 0x2b2118 }, { g: cyl(.17, .17, .07, 18), p: [0, .58, .36], r: [1.571, 0, 0], c: GOLD, m: 1 }, { g: new T.CylinderGeometry(.08, .08, .08, 5), p: [0, .58, .38], r: [1.571, 0, 0], c: 0xd9202c, m: .8 }, ...[-1, 1].map(s => ({ g: rbox(.14, .12, .05, .02), p: [s * .24, .58, .29], r: [0, s * .7, 0], c: GOLD, m: 1 })),
    ...cape(0x1f49c4, GOLD, .56)] }),
  blizzard: () => zombie({ skin: 0x7fb3d9, shirt: 0x3a6fae, pants: 0x2a4f86, fat: 1.7, arms: 2.1, sleeve: 0x3a6fae, hair: 0xffffff, extra: [
    ...cape(0x244a85, 0xeaf6ff, .72), ...fur(.45, .96, 18, 0xffffff, .24), { g: cyl(.23, .22, .1, 20), p: [0, 1.31, .03], c: 0x9fe6ff, m: 1 }, ...spikes(9, .2, 1.48, 0xc9f1ff, .4), ...[-.12, -.04, .04, .12].map((x, i) => ({ g: cyl(.07, 0, .46 - Math.abs(i - 1.5) * .1, 7), p: [x, .8 + Math.abs(i - 1.5) * .04, .33], r: [-.08, 0, 0], c: i % 2 ? 0xffffff : 0xd3e9f6 })),
    ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => ({ g: new T.OctahedronGeometry(.1).scale(1, 2.4 - i * .3, 1), p: [s * (.36 + i * .08), 1.1 - i * .06, -.02], r: [0, 0, -s * (.2 + i * .35)], c: 0xb9f3ff, m: 1 }))), { g: rbox(.72, .1, .62, .04), p: [0, .5, .02], c: 0xeaf6ff }, { g: new T.OctahedronGeometry(.12), p: [0, .52, .37], c: 0x5ad8ff, m: 1 },
    { g: cyl(.04, .04, 1.3, 9), p: [.44, .9, .62], c: 0x6b8fb8 }, { g: rbox(.52, .3, .3, .06), p: [.44, 1.58, .62], c: 0xb9f3ff, m: 1 }, ...[-1, 1].map(s => ({ g: cyl(0, .13, .22, 6), p: [.44 + s * .35, 1.58, .62], r: [0, 0, -s * 1.571], c: 0xe2fbff, m: 1 }))] }),
  chimiste: () => zombie({ skin: 0x8fbf3a, shirt: 0xe8d23a, pants: 0xe8d23a, fat: 1.55, arms: 1.5, sleeve: 0xe8d23a, shoe: 0x22252f, mask: true, extra: [
    { g: ball(.275, 18, 13), p: [0, 1.15, -.01], c: 0xe8d23a }, { g: rbox(.36, .2, .1, .06), p: [0, 1.17, .24], c: 0x22252f, m: .5 }, { g: rbox(.3, .14, .06, .03), p: [0, 1.17, .285], c: 0x9dff5a, m: 1 }, { g: cyl(.1, .12, .12, 14), p: [0, 1.0, .3], r: [1.571, 0, 0], c: 0x3a3f4c }, ...[-1, 1].map(s => ({ g: cyl(.075, .075, .12, 12), p: [s * .14, .97, .28], r: [1.3, 0, s * .6], c: 0x6b7688, m: .7 })),
    { g: rbox(.5, .045, .04, .012), p: [0, .52, .33], c: 0x22252f }, { g: cyl(.16, .16, .04, 3), p: [0, .75, .36], r: [1.45, 0, 0], c: 0x22252f }, { g: cyl(.06, .06, .05, 10), p: [0, .75, .375], r: [1.45, 0, 0], c: 0x9dff5a, m: 1 }, ...[-.17, .17].flatMap(x => [{ g: cyl(.15, .15, .55, 16), p: [x, .84, -.42], c: 0x6fbf2a, m: .7 }, { g: dome(.15), p: [x, 1.11, -.42], c: 0x4a5a2a, m: .7 }, { g: ring(.152, .02), p: [x, .84, -.42], r: [1.571, 0, 0], c: 0x22252f }]),
    ...flask(.42, .95, .62, 0xc8ff3a, 1.9), ...flask(-.42, .95, .62, 0xff5ad0, 1.9)] }),
  infirmiere: () => zombie({ skin: 0xa8c89a, shirt: 0xfbfbfb, pants: 0xfbfbfb, fat: 1.15, hair: 0xb5432a, extra: [
    ...gown(.23, .46, .46, 0xfbfbfb, 0xe8eef2, 12).map(q => ({ ...q, p: [q.p[0], q.p[1] + .14, q.p[2]] })), { g: rbox(.3, .42, .04, .02), p: [0, .5, .33], r: [-.35, 0, 0], c: 0xffd9e2 }, ...[0, 1].map(i => ({ g: box(i ? .07 : .2, i ? .2 : .07, .03), p: [0, .78, .28], c: 0xe0203a })), { g: ball(.27, 16, 12), p: [0, 1.08, -.09], c: 0xb5432a }, ...[-1, 1].map(s => ({ g: ball(.13, 11, 8), p: [s * .27, 1.02, -.08], c: 0xb5432a })),
    { g: rbox(.34, .17, .16, .05), p: [0, 1.38, .06], r: [-.15, 0, 0], c: 0xffffff }, ...[0, 1].map(i => ({ g: box(i ? .035 : .11, i ? .11 : .035, .02), p: [0, 1.38, .15], c: 0xe0203a })), { g: rbox(.24, .1, .06, .03), p: [0, 1.0, .27], c: 0xcfeaf2 },
    { g: cyl(.13, .13, .62, 16), p: [.34, .9, .76], r: [1.571, 0, 0], c: 0xdff4ff, m: 1 }, { g: cyl(.115, .115, .36, 14), p: [.34, .9, .86], r: [1.571, 0, 0], c: 0xe0203a, m: 1 }, { g: cyl(.17, .17, .04, 16), p: [.34, .9, .44], r: [1.571, 0, 0], c: 0x6b7688, m: .8 }, { g: cyl(.02, .06, .14, 10), p: [.34, .9, 1.13], r: [1.571, 0, 0], c: 0x6b7688, m: .8 }, { g: cyl(.006, .014, .4, 7), p: [.34, .9, 1.38], r: [1.571, 0, 0], c: 0xffffff, m: 1 },
    { g: rbox(.32, .24, .14, .04), p: [-.36, .66, .52], c: 0xe0203a }, ...[0, 1].map(i => ({ g: box(i ? .05 : .15, i ? .15 : .05, .02), p: [-.36, .66, .6], c: 0xffffff }))] }),
  artificier: () => zombie({ skin: 0x8fa56a, shirt: 0x5a6b3a, pants: 0x46522f, fat: 1.55, arms: 1.7, hair: 0x2b2f22, extra: [
    { g: dome(.285, .52), p: [0, 1.17, .03], c: 0x46522f, m: .3 }, { g: cyl(.32, .32, .03, 20), p: [0, 1.18, .05], c: 0x3a4428 }, { g: rbox(.4, .09, .1, .03), p: [0, 1.26, .27], c: 0x22252f }, ...[-.09, .09].map(x => ({ g: cyl(.07, .07, .05, 12), p: [x, 1.27, .32], r: [1.571, 0, 0], c: 0xffa52e, m: 1 })), { g: cyl(.025, .03, .16, 8), p: [.1, 1.0, .36], r: [1.3, 0, .3], c: 0x7a3b22 }, { g: ball(.028, 7, 5), p: [.13, 1.02, .44], c: 0xff6a1e, m: 1 },
    { g: rbox(.6, .36, .1, .04), p: [0, .7, .32], c: 0x46522f }, ...[-.2, -.1, 0, .1, .2].map((x, i) => ({ g: cyl(.045, .045, .3, 10), p: [x, .7, .4], c: i % 2 ? 0xd9352b : 0xb8261f })), { g: box(.52, .05, .05), p: [0, .7, .42], c: 0x22252f },
    ...[-1, 1].flatMap(s => [{ g: cyl(.15, .17, .75, 16), p: [s * .4, 1.18, -.12], r: [.75, 0, 0], c: 0x3a4428, m: .6 }, { g: ring(.155, .03), p: [s * .4, 1.45, .13], r: [-.82, 0, 0], c: 0x22252f, m: .6 }, { g: cyl(0, .13, .26, 12), p: [s * .4, 1.52, .2], r: [.75, 0, 0], c: 0xd9442e, m: .6 }]), { g: rbox(.46, .4, .22, .05), p: [0, .76, -.38], c: 0x6b4a2c }, ...[-.13, 0, .13].map(x => ({ g: cyl(0, .06, .22, 10), p: [x, 1.05, -.38], c: 0xd9442e, m: .6 }))] }),
  cyborg: () => zombie({ skin: 0x86a878, shirt: 0x5b6470, pants: 0x3a4150, fat: 1.6, arms: 2.1, sleeve: 0x8d98a5, bald: true, shoe: 0x5b6470, extra: [
    { g: new T.SphereGeometry(.25, 16, 12, 0, 3.1416), p: [0, 1.14, .055], r: [0, 1.571, 0], c: STEEL, m: 1 }, { g: cyl(.09, .09, .08, 14), p: [.1, 1.14, .29], r: [1.571, 0, 0], c: 0x22252f, m: .8 }, { g: ball(.065, 12, 9), p: [.1, 1.14, .325], c: 0xff2030, m: 1 }, { g: cyl(.012, .02, .3, 7), p: [.2, 1.45, 0], c: 0xc6ced8, m: 1 }, { g: ball(.035, 8, 6), p: [.2, 1.61, 0], c: 0xff2030, m: 1 },
    { g: rbox(.66, .42, .2, .07), p: [0, .76, .25], c: STEEL, m: .9 }, { g: cyl(.13, .13, .08, 18), p: [0, .78, .36], r: [1.571, 0, 0], c: 0x22252f, m: .7 }, { g: cyl(.095, .095, .1, 16), p: [0, .78, .365], r: [1.571, 0, 0], c: 0x35d0ff, m: 1 }, ...[-.25, .25].flatMap(x => [.62, .9].map(y => ({ g: ball(.03, 7, 5), p: [x, y, .355], c: 0x3a4150, m: 1 }))),
    ...[-1, 1].flatMap(s => [{ g: rbox(.3, .26, .32, .08), p: [s * .47, 1.0, 0], c: STEEL, m: .9 }, { g: box(.06, .03, .33), p: [s * .47, 1.14, 0], c: 0xff8a1e, m: .6 }, { g: cyl(.12, .12, .1, 14), p: [s * .4, .85, .3], r: [1.571, 0, 0], c: 0xff8a1e, m: .6 }, { g: cyl(.07, .09, .3, 12), p: [s * .17, 1.12, -.34], r: [-.3, 0, 0], c: 0x3a4150, m: .8 }]), { g: rbox(.5, .46, .2, .06), p: [0, .8, -.33], c: 0x3a4150, m: .8 }, ...[0, 1, 2].map(i => ({ g: cyl(.055, .055, .44, 10), p: [.4 + Math.cos(i * 2.1) * .07, .84 + Math.sin(i * 2.1) * .07, .8], r: [1.571, 0, 0], c: 0x3a4150, m: 1 }))] }),
  empereur: () => zombie({ skin: 0x8a6fae, shirt: 0x7a1530, pants: 0x3a1020, fat: 1.7, arms: 2.1, sleeve: 0x7a1530, hair: 0x1c1024, extra: [
    ...cape(0x4a0c22, GOLD, .76), { g: cyl(.24, .22, .13, 20), p: [0, 1.32, .03], c: GOLD, m: 1 }, ...spikes(8, .21, 1.5, GOLD, .34), ...Array.from({ length: 8 }, (_, i) => ({ g: ball(.035, 8, 6), p: [Math.cos(i * .785) * .235, 1.32, Math.sin(i * .785) * .235 + .03], c: i % 2 ? 0xff2a48 : 0x5affc0, m: 1 })), ...horn(1, 0x2b1a30, 1.7), ...horn(-1, 0x2b1a30, 1.7),
    { g: rbox(.68, .4, .16, .07), p: [0, .77, .28], c: GOLD, m: 1 }, { g: ball(.11, 14, 10), p: [0, .79, .37], c: 0xff2a48, m: 1 }, ...[-1, 1].flatMap(s => [{ g: ring(.12, .02, 3.14), p: [s * .19, .78, .37], r: [0, 0, s * 1.571], c: 0x7a1530 }, { g: dome(.27, .6), p: [s * .46, .97, 0], c: GOLD, m: 1 }, ...[0, 1, 2].map(i => ({ g: cyl(0, .06, .32, 8), p: [s * (.4 + i * .1), 1.28 - i * .08, 0], r: [0, 0, -s * (.1 + i * .45)], c: 0x2b1a30, m: .6 })), { g: cyl(.2, .17, .16, 14), p: [s * .43, .86, .36], r: [1.571, 0, 0], c: GOLD, m: 1 }]),
    { g: rbox(.74, .12, .64, .04), p: [0, .49, .02], c: GOLD, m: 1 }, { g: rbox(.26, .42, .05, .02), p: [0, .3, .36], c: 0x7a1530 }, { g: cyl(.04, .04, 1.35, 10), p: [.46, .9, .66], c: 0x2b1a30, m: .6 }, { g: ball(.15, 16, 12), p: [.46, 1.7, .66], c: 0xff5a2a, m: 1 }, ...[0, 1, 2, 3].map(i => ({ g: cyl(0, .045, .3, 7), p: [.46 + Math.cos(i * 1.571) * .15, 1.68, .66 + Math.sin(i * 1.571) * .15], r: [Math.sin(i * 1.571) * .3, 0, -Math.cos(i * 1.571) * .3], c: GOLD, m: 1 }))] }),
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

// barrage qui ferme une voie : blocs de béton rayés, poutre à pointes et deux feux
export const wall = () => build([...[-.86, .86].flatMap(x => [{ g: rbox(1.62, .34, .74, .06), p: [x, .17, 0], c: 0xb9b4ae }, { g: rbox(1.56, .62, .36, .07), p: [x, .6, 0], c: 0xd2cdc6 }]),
  ...Array.from({ length: 8 }, (_, i) => ({ g: box(.21, .34, .02), p: [-1.47 + i * .42, .62, .185], r: [0, 0, -.45], c: i % 2 ? 0xffffff : 0xd8342a })),
  { g: cyl(.07, .07, 3.4, 10), p: [0, 1.02, 0], r: [0, 0, 1.571], c: 0x6a4a34 }, ...Array.from({ length: 11 }, (_, i) => ({ g: cyl(0, .06, .5, 7), p: [-1.55 + i * .31, 1.2, .14], r: [.75, 0, i % 2 ? .25 : -.25], c: 0xc6ced8, m: .9 })),
  ...[-1.62, 1.62].flatMap(x => [{ g: cyl(.05, .05, .5, 8), p: [x, 1.1, 0], c: 0x3a4152, m: .6 }, { g: ball(.12, 10, 8), p: [x, 1.42, 0], c: 0xff8a1e }])]);
export const keg = () => build([{ g: cyl(.8, .8, 2, 22), p: [0, 0, 0], r: [0, 0, 1.571], c: 0xd8342a, m: .45 }, ...[-.98, -.35, .35, .98].map(x => ({ g: ring(.81, .06), p: [x, 0, 0], r: [0, 1.571, 0], c: 0x8f1c1a, m: .5 })), { g: cyl(.815, .815, .5, 22), p: [0, 0, 0], r: [0, 0, 1.571], c: 0xffc61a }, ...[-1.01, 1.01].map(x => ({ g: cyl(.2, .2, .04, 12), p: [x, .35, 0], r: [0, 0, 1.571], c: 0xb9c1cc, m: 1 }))]);
export const snowball = () => build([{ g: ball(.95, 18, 13), p: [0, 0, 0], c: 0xf4fbff }, ...Array.from({ length: 14 }, (_, i) => { const y = 1 - (i + .5) / 7, q = Math.sqrt(1 - y * y), a = i * 2.4; return { g: ball(.26, 9, 7), p: [Math.cos(a) * q * .8, y * .8, Math.sin(a) * q * .8], c: i % 2 ? 0xd8ecf8 : 0xffffff }; })]);

/* ---------- la fête : ce qui surgit sur le pont quand l'escouade réussit ---------- */
export const planter = () => build([{ g: rbox(1.1, .42, .62, .06), p: [0, .21, 0], c: 0xf4efe6 }, { g: rbox(1.16, .09, .68, .03), p: [0, .42, 0], c: 0x2463e2 }, { g: ball(.42, 12, 8), p: [0, .5, 0], s: [1.2, .55, .7], c: 0x4f9a3c },
  ...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = .14 + i * .034, x = Math.cos(a) * r * 1.25, z = Math.sin(a) * r * .8, h = .86 + i % 3 * .1; return [{ g: cyl(.016, .016, .4, 5), p: [x, h - .2, z], c: 0x3f7f30 }, { g: ball(.115, 9, 6), p: [x, h, z], s: [1, .62, 1], c: [0xff5a7a, 0xffc61a, 0xffffff][i % 3] }, { g: ball(.045, 6, 5), p: [x, h + .07, z], c: i % 3 === 1 ? 0xe8602c : 0xffb000 }]; }).flat()]);
export const flag = c => build([{ g: cyl(.18, .22, .16, 12), p: [0, .08, 0], c: 0x565d70 }, { g: cyl(.035, .045, 3.5, 8), p: [0, 1.8, 0], c: 0xf4efe6, m: .5 }, { g: ball(.09, 10, 8), p: [0, 3.6, 0], c: 0xffc61a, m: 1 },
  ...Array.from({ length: 7 }, (_, i) => ({ g: box(.215, .95 - i * .05, .03), p: [.14 + i * .2, 2.98 - i * .02, Math.sin(i * .95) * .11], r: [0, -Math.cos(i * .95) * .5, 0], c: i === 3 ? 0xffffff : c }))]);
export const fan = (shirt, pants, skin, hair) => build([...[-1, 1].flatMap(s => [{ g: cap(.085, .3), p: [s * .11, .27, 0], c: pants }, { g: rbox(.15, .1, .25, .03), p: [s * .11, .05, .03], c: 0x2a2430 },
  { g: cap(.06, .28), p: [s * .33, 1.12, 0], r: [0, 0, -s * .5], c: shirt }, { g: ball(.075, 9, 7), p: [s * .44, 1.36, 0], c: skin }, { g: ball(.028, 6, 5), p: [s * .07, 1.17, .17], c: 0x1b1530 }]),
  { g: cyl(.2, .22, .46, 12), p: [0, .7, 0], c: shirt }, { g: ball(.19, 14, 10), p: [0, 1.13, 0], c: skin }, { g: dome(.205, .5), p: [0, 1.16, -.015], c: hair }, { g: rbox(.13, .05, .03, .01), p: [0, 1.06, .175], c: 0x8c2a34 }]);
export const tree = () => build([{ g: cyl(.34, .26, .46, 12), p: [0, .23, 0], c: 0xc8603a }, { g: ring(.34, .04), p: [0, .46, 0], r: [1.571, 0, 0], c: 0xe07a4a }, { g: cyl(.07, .1, .9, 8), p: [0, .85, 0], c: 0x7a5232 }, ...[[0, 1.75, 0, .58], [.36, 1.45, .1, .4], [-.36, 1.5, -.08, .42], [.08, 2.2, 0, .38]].map(([x, y, z, r], i) => ({ g: new T.IcosahedronGeometry(r, 1), p: [x, y, z], c: [0x5aa83e, 0x4a9636, 0x6bb84a, 0x7cc858][i] })), ...Array.from({ length: 8 }, (_, i) => ({ g: ball(.07, 7, 5), p: [Math.cos(i * 2.4) * .52, 1.35 + i * .11, Math.sin(i * 2.4) * .5], c: i % 2 ? 0xff5a4a : 0xffc61a }))]);
export const stall = () => build([{ g: rbox(1.5, .72, .8, .05), p: [0, .36, 0], c: 0xc78a4e }, { g: rbox(1.62, .08, .92, .03), p: [0, .76, 0], c: 0xf4efe6 }, ...[-.68, .68].flatMap(x => [-.34, .34].map(z => ({ g: cyl(.035, .035, 1.7, 7), p: [x, .95, z], c: 0xf4efe6 }))),
  ...Array.from({ length: 7 }, (_, i) => ({ g: box(.25, .05, 1.25), p: [-.75 + i * .25, 1.88, 0], r: [.16, 0, 0], c: i % 2 ? 0xffffff : 0xe8372c })), ...Array.from({ length: 7 }, (_, i) => ({ g: ball(.125, 8, 6), p: [-.75 + i * .25, 1.77, .62], s: [1, .9, .3], c: i % 2 ? 0xffffff : 0xe8372c })),
  ...Array.from({ length: 9 }, (_, i) => ({ g: ball(.11, 8, 6), p: [-.55 + i % 5 * .27, .88 + (i > 4 ? .13 : 0), .18 - (i > 4 ? .12 : 0)], c: [0xff8a1e, 0xe8372c, 0x8cc84a][i % 3] }))]);
export const spot = () => build([{ g: cyl(.34, .4, .2, 14), p: [0, .1, 0], c: 0x3a4152, m: .4 }, ...[-.3, .3].map(x => ({ g: rbox(.07, .6, .12, .02), p: [x, .46, 0], c: 0x565d70, m: .5 })), { g: cyl(.3, .21, .5, 16), p: [0, .78, 0], c: 0x232733, m: .6 }, { g: cyl(.26, .26, .03, 16), p: [0, 1.04, 0], c: 0xfff3c8, m: 1 }]);
export const balloon = (a, b) => { const n = 12, k = []; for (let i = 0; i < n; i++) k.push({ g: new T.SphereGeometry(2.1, 3, 12, i / n * 6.2832, 6.2832 / n, 0, 2.55), p: [0, 4, 0], s: [1, 1.12, 1], c: i % 2 ? a : b });
  return build([...k, { g: cyl(1.18, .5, 1, 16), p: [0, 1.62, 0], c: a }, ...[-1, 1].flatMap(x => [-1, 1].map(z => ({ g: cyl(.02, .02, 1, 4), p: [x * .36, .85, z * .36], c: 0x4a3a30 }))), { g: rbox(.85, .62, .85, .08), p: [0, .2, 0], c: 0xa8703c }, { g: rbox(.93, .1, .93, .04), p: [0, .5, 0], c: 0x7a4a24 }]); };
export const whale = () => build([{ g: ball(1.5, 22, 16), p: [0, 0, 0], s: [1, .92, 2], c: 0x2f6fb0 }, { g: ball(1.42, 20, 14), p: [0, -.24, -.25], s: [.98, .86, 1.98], c: 0xe6f1f7 }, { g: ball(.7, 14, 10), p: [0, .15, 3.1], s: [.8, .7, 1.7], c: 0x2f6fb0 },
  ...[-1, 1].flatMap(s => [{ g: ball(.62, 12, 8), p: [s * .7, .3, 4.4], r: [0, s * .55, 0], s: [1.4, .2, .7], c: 0x2a629e }, { g: ball(.7, 12, 8), p: [s * 1.6, -.6, -.3], s: [1.3, .2, .65], r: [0, 0, -s * .5], c: 0x2a629e }, { g: ball(.13, 9, 7), p: [s * 1.24, .05, -1.75], c: 0x14202e }, { g: ball(.05, 6, 5), p: [s * 1.33, .1, -1.8], c: 0xffffff }])]);
