// Boîte à outils 3D : des formes simples, fusionnées en un seul objet, et une matière commune qui connaît l'état de chaque maison.
import * as T from '../../dernier-pont/vendor/three.module.min.js';
export { T };

/* Les cases de uM : 0 à 15 les maisons des joueurs, puis le lieu du conte, les lanternes, les torches, les yeux de la forêt et le reste.
   x : lumière, y : maison éteinte pour de bon, z : maison choisie */
export const LIEU = 16, RUE = 17, TORCHE = 18, YEUX = 19, FIXE = 20;
export const U = { uM: { value: Array.from({ length: 21 }, () => new T.Vector4()) }, uT: { value: 0 }, uNeige: { value: 0 }, uPluie: { value: 0 }, uVent: { value: 1 } };

const boite = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10, ouvert) => new T.CylinderGeometry(a, b, h, n, 1, !!ouvert), cone = (r, h, n = 10) => new T.ConeGeometry(r, h, n), boule = (r, a = 8, b = 6) => new T.SphereGeometry(r, a, b), tore = (r, e, arc = 6.2832, n = 14) => new T.TorusGeometry(r, e, 5, n, arc);
function plaque(pts, d) { return new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p))), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); }
const tour = (pts, n = 12) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
export const G = { boite, cyl, cone, boule, tore, plaque, tour };

/** Une pièce : g forme, c couleur, p place, r rotation, s échelle, m case de uM, v vitre, n lueur la nuit, b balancement. */
export const P = (g, c, p = [0, 0, 0], o = {}) => { if (o.s) g.scale(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s])); if (o.r) { g.rotateX(o.r[0]); g.rotateY(o.r[1]); g.rotateZ(o.r[2]); } g.translate(...p); return { g, c, m: o.m, v: o.v, n: o.n, b: o.b }; };
/** Pose un groupe de pièces ailleurs. */
export const pose = (l, [x, y, z], ry = 0, s = 1) => { l = l.flat(9).filter(Boolean); for (const p of l) { if (s !== 1) p.g.scale(s, s, s); if (ry) p.g.rotateY(ry); p.g.translate(x, y, z); } return l; };
export const range = (l, m, garde) => l.flat(9).filter(Boolean).map(p => (p.m = garde ? p.m ?? m : m, p));

export function fusionne(l) {
  l = l.flat(9).filter(Boolean); for (const p of l) if (p.g.index) p.g = p.g.toNonIndexed(); let n = 0; for (const p of l) n += p.g.attributes.position.count;
  const A = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), F = new Float32Array(n * 4), col = new T.Color(); let i = 0;
  for (const p of l) { const a = p.g.attributes.position, k = a.count; A.set(a.array, i * 3); N.set(p.g.attributes.normal.array, i * 3); col.set(p.c); const f = [p.m ?? FIXE, p.v ? 1 : 0, p.n || 0, p.b || 0]; for (let j = i; j < i + k; j++) { C[j * 3] = col.r; C[j * 3 + 1] = col.g; C[j * 3 + 2] = col.b; F.set(f, j * 4); } i += k; p.g.dispose(); }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(A, 3)); o.setAttribute('normal', new T.BufferAttribute(N, 3)); o.setAttribute('color', new T.BufferAttribute(C, 3)); o.setAttribute('fx', new T.BufferAttribute(F, 4)); return o;
}

/* Le grain du papier */
export const grain = (() => { const n = 128, d = new Uint8Array(n * n * 4); let s = 9; const R = () => (s = s * 16807 % 2147483647) / 2147483647, L = [4, 8, 16, 32].map(k => ({ k, v: Array.from({ length: k * k }, R) }));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let o = 0; for (const { k, v } of L) { const u = x * k / n, w = y * k / n, i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), z = (i, j) => v[(j % k) * k + i % k]; o += ((z(i, j) * (1 - p) + z(i + 1, j) * p) * (1 - q) + (z(i, j + 1) * (1 - p) + z(i + 1, j + 1) * p) * q) / Math.sqrt(k / 4) / 2.7; } d.set([o * 255, R() * 255, 0, 255], (y * n + x) * 4); }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();

export function matiere(o = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uGrain: { value: grain } });
    s.vertexShader = 'attribute vec4 fx; uniform vec4 uM[21]; uniform float uT, uVent; varying vec4 vF; varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vF = vec4(uM[int(fx.x + .5)].xyz, fx.y + fx.z * 2.); vO = position;
      float ph = position.x * .7 + position.z;
      #ifdef USE_INSTANCING
        ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z; vO += instanceMatrix[3].xyz;
      #endif
      transformed.x += sin(uT * 1.6 + ph) * fx.w * uVent; transformed.z += cos(uT * 1.2 + ph) * fx.w * .6 * uVent;`);
    s.fragmentShader = 'uniform sampler2D uGrain; uniform float uNeige, uPluie; varying vec4 vF; varying vec3 vO;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 gq = vO.xy * .9 + vO.z * vec2(.73, .41); vec4 gr = texture2D(uGrain, gq * .16);
      diffuseColor.rgb *= .84 + .3 * gr.r + .07 * gr.g; diffuseColor.rgb *= 1. - .22 * uPluie;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .55, .15))) * vec3(.42, .43, .5), vF.y * .88);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      float haut = (vec4(normal, 0.) * viewMatrix).y; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .92, 1.), uNeige * smoothstep(.3, .62, haut + (gr.r - .5) * .3) * step(vF.w, .5));`)
      .replace('#include <opaque_fragment>', `
      float vitre = step(.5, mod(vF.w, 2.)), lueur = floor(vF.w * .5 + .01);
      outgoingLight = mix(outgoingLight, mix(outgoingLight * .5, vec3(1., .66, .24) * 1.25, vF.x), vitre);
      outgoingLight = mix(outgoingLight, diffuseColor.rgb * 1.5, min(1., lueur) * vF.x);
      outgoingLight += (diffuseColor.rgb * .85 + vec3(.3, .17, .05)) * vF.z * (1. - vitre);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'papier' + (o.map ? 1 : 0); return m;
}
export const toile = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return Object.assign(t, o); };
