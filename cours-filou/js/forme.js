// Boîte à outils 3D : formes fusionnées, lots d'objets, matière commune et horizon courbé.
import * as T from '../../dernier-pont/vendor/three.module.min.js';

export const U = { uBend: { value: new T.Vector2() }, uTime: { value: 0 }, uNight: { value: 0 }, uRim: { value: new T.Color() }, uSun: { value: new T.Vector3(0, 1, 0) }, uSunC: { value: new T.Color() } };
// Le monde s'incurve au loin : la route tourne et plonge derrière l'horizon. Sans uBend, un matériau reste droit (ombres).
T.ShaderChunk.common = 'uniform vec2 uBend;\n' + T.ShaderChunk.common;
export const BEND = 'float bq = max(0., -wp.z - 4.); wp.x += bq * bq * uBend.x; wp.y -= bq * bq * uBend.y;';
T.ShaderChunk.project_vertex = `vec4 wp = vec4(transformed, 1.);
#ifdef USE_INSTANCING
  wp = instanceMatrix * wp;
#endif
wp = modelMatrix * wp; ${BEND}
vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;`;
export const bend = m => { const f = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { s.uniforms.uBend = U.uBend; f?.call(m, s, r); }; m.customProgramCacheKey = () => m.userData.key || 'b'; return m; };

/* Fusionne des formes simples, colorées par sommet. m : brillance, e : éclat la nuit, t : partie teintée par l'exemplaire, w : balancement au vent */
export function build(parts) {
  const P = [], N = [], C = [], F = [], col = new T.Color();
  for (const p of parts.flat(9)) {
    if (!p) continue; let g = p.g; if (p.s) g.scale(...(Array.isArray(p.s) ? p.s : [p.s, p.s, p.s]));
    if (p.r) { g.rotateX(p.r[0]); g.rotateY(p.r[1]); g.rotateZ(p.r[2]); } g.translate(...(p.p || [0, 0, 0])); g = g.index ? g.toNonIndexed() : g;
    const a = g.attributes.position, n = g.attributes.normal; col.set(p.c);
    for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); const k = p.f ? p.f(a.getX(i), a.getY(i), a.getZ(i)) : 1; C.push(col.r * k, col.g * k, col.b * k); F.push(p.m || 0, p.e || 0, p.t ? 1 : 0, p.w || 0); }
  }
  const o = new T.BufferGeometry(), f = (n, a, k) => o.setAttribute(n, new T.Float32BufferAttribute(a, k)); f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('fx', F, 4); return o;
}
// Déplace ou tourne un groupe de formes
export const move = (parts, [x, y, z], ry = 0) => parts.flat(9).filter(Boolean).map(p => { const g = p.g; if (p.s) g.scale(...(Array.isArray(p.s) ? p.s : [p.s, p.s, p.s])); if (p.r) { g.rotateX(p.r[0]); g.rotateY(p.r[1]); g.rotateZ(p.r[2]); } g.translate(...(p.p || [0, 0, 0])); if (ry) g.rotateY(ry); return { ...p, s: 0, r: 0, p: [x, y, z] }; });
export const box = (w, h, d) => new T.BoxGeometry(w, h, d);
export function rbox(w, h, d, r = .05, n = 2) {       // boîte aux arêtes arrondies
  const g = new T.BoxGeometry(w, h, d, n + 1, n + 1, n + 1), a = g.attributes.position, m = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3(), H = [w / 2, h / 2, d / 2]; r = Math.min(r, ...H);
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i); ['x', 'y', 'z'].forEach((k, j) => { const u = v[k] / H[j]; q[k] = Math.sign(u) * (H[j] - r); if (Math.abs(u) < .99) { const e = n > 1 ? u * (n + 1) : 0; q[k] = Math.abs(e) > .5 ? Math.sign(u) * (H[j] - r) : 0; v[k] = q[k]; } });
    v.sub(q); if (v.lengthSq() < 1e-9) v.fromBufferAttribute(m, i); v.normalize(); m.setXYZ(i, v.x, v.y, v.z); a.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r);
  } return g;
}
export const cyl = (a, b, h, n = 12, open) => new T.CylinderGeometry(a, b, h, n, 1, !!open);
export const cap = (r, h, n = 10) => new T.CapsuleGeometry(r, h, 4, n);
export const ball = (r, a = 14, b = 10) => new T.SphereGeometry(r, a, b);
export const dome = (r, k = .5, a = 16) => new T.SphereGeometry(r, a, 7, 0, 6.2832, 0, Math.PI * k);
export const ring = (r, t, arc = 6.2832, n = 18) => new T.TorusGeometry(r, t, 6, n, arc);
export const cone = (r, h, n = 12) => new T.ConeGeometry(r, h, n);
export const lathe = (pts, n = 16) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
export function plate(pts, d) { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); }

export const noise = (() => { const n = 128, d = new Uint8Array(n * n * 4); let s = 9; const R = () => (s = s * 16807 % 2147483647) / 2147483647, L = [4, 8, 16, 32].map(k => ({ k, v: Array.from({ length: k * k * 2 }, R) }));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = [0, 0]; for (const { k, v } of L) { const u = x * k / n, w = y * k / n, i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, sa = a * a * (3 - 2 * a), sb = b * b * (3 - 2 * b), q = (i, j, c) => v[((j % k) * k + i % k) * 2 + c]; for (const c of [0, 1]) o[c] += ((q(i, j, c) * (1 - sa) + q(i + 1, j, c) * sa) * (1 - sb) + (q(i, j + 1, c) * (1 - sa) + q(i + 1, j + 1, c) * sa) * sb) / Math.sqrt(k / 4) / 2.7; } const i = (y * n + x) * 4; d[i] = o[0] * 255; d[i + 1] = o[1] * 255; d[i + 2] = R() * 255; d[i + 3] = 255; }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();

const VERT = `attribute vec4 fx; varying vec4 vFx; varying vec3 vObj; uniform float uTime;
`, SWAY = `#include <begin_vertex>
  vFx = fx; vObj = position; if (fx.w > 0.) { float ph = 0.;
  #ifdef USE_INSTANCING
    ph = instanceMatrix[3].x * 1.7 + floor(instanceMatrix[0].x * 97.);
  #endif
    transformed.x += sin(uTime * 2.1 + ph + position.z * 1.3) * fx.w * .09; transformed.z += cos(uTime * 1.7 + ph + position.x * 1.1) * fx.w * .07; }`;
export function material(o = {}) {
  const { grain = 1, ...rest } = o, m = new T.MeshLambertMaterial({ vertexColors: true, ...rest });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uNoise: { value: noise } });
    s.vertexShader = VERT + s.vertexShader.replace('#include <begin_vertex>', SWAY).replace('#include <color_vertex>', `vColor = vec3(color);
      #ifdef USE_INSTANCING_COLOR
        vColor *= mix(vec3(1.), instanceColor, fx.z);
      #endif`);
    s.fragmentShader = `uniform vec3 uSun, uRim, uSunC; uniform float uNight; uniform sampler2D uNoise; varying vec4 vFx; varying vec3 vObj;
      ` + s.fragmentShader.replace('#include <color_fragment>', `diffuseColor.rgb *= vColor.rgb; vec3 base = diffuseColor.rgb;
        ${grain ? 'vec2 nq = vObj.xy + vObj.z * vec2(.73, .41); diffuseColor.rgb *= mix(.84 + .28 * texture2D(uNoise, nq * .11).r, 1., vFx.x * .6) * (.92 + .15 * texture2D(uNoise, nq * .9).g); diffuseColor.rgb *= mix(.7, 1., smoothstep(-.05, .7, vObj.y));' : ''}`)
      .replace('#include <opaque_fragment>', `vec3 V = normalize(vViewPosition); float up = max(0., dot(normal, normalize(uSun + V)));
        outgoingLight += uSunC * vFx.x * (pow(up, 50.) * .8 + pow(up, 9.) * .13); outgoingLight += uRim * pow(1. - max(0., dot(normal, V)), 3.) * .4;
        outgoingLight = mix(outgoingLight, base * 1.35, min(1., vFx.y * max(uNight, step(1.5, vFx.y))));
        #include <opaque_fragment>`);
  };
  m.userData.key = 'forme' + grain; return bend(m);
}

const dummy = new T.Object3D(), white = new T.Color(1, 1, 1);
export const state = { warming: false, rich: true };
function send(a, n) { a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true; }
// Un lot d'objets identiques, dessinés en une fois. Rien n'est créé en pleine course.
export class Batch {
  constructor(scene, geo, max, mat, { cast, receive = true } = {}) {
    const m = this.mesh = new T.InstancedMesh(geo, mat, max); this.max = max; this.i = 0; m.frustumCulled = false; m.count = 0; m.setColorAt(0, white); m.instanceMatrix.usage = m.instanceColor.usage = T.DynamicDrawUsage; m.castShadow = !!cast; m.receiveShadow = receive; m.userData.cast = !!cast; scene.add(m);
  }
  start() { this.i = 0; }
  add(x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, c = white, rx = 0, rz = 0) {
    if (this.i >= this.max) return; const i = this.i++, m = this.mesh.instanceMatrix.array, k = this.mesh.instanceColor.array, o = i * 16;
    if (rx || rz) { dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sz); dummy.rotation.set(rx, ry, rz); dummy.updateMatrix(); dummy.matrix.toArray(m, o); }
    else { const C = ry ? Math.cos(ry) : 1, S = ry ? Math.sin(ry) : 0; m[o] = C * sx; m[o + 1] = 0; m[o + 2] = -S * sx; m[o + 3] = 0; m[o + 4] = 0; m[o + 5] = sy; m[o + 6] = 0; m[o + 7] = 0; m[o + 8] = S * sz; m[o + 9] = 0; m[o + 10] = C * sz; m[o + 11] = 0; m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1; }
    k[i * 3] = c.r; k[i * 3 + 1] = c.g; k[i * 3 + 2] = c.b;
  }
  end() { const n = this.i, m = this.mesh; if (state.warming && !n) this.add(0, -40, 0, .01); m.count = this.i; m.visible = m.count > 0; if (this.i) { send(m.instanceMatrix, this.i * 16); send(m.instanceColor, this.i * 3); } }
}

// Lueurs (additif) et poussières, toujours face à la caméra
export function puffs(scene, max, additive) {
  const q = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const A = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), C = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); A.usage = C.usage = T.DynamicDrawUsage; g.setAttribute('a', A); g.setAttribute('c', C); g.instanceCount = 0;
  const mesh = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, uniforms: { uBend: U.uBend },
    vertexShader: `uniform vec2 uBend; attribute vec4 a, c; varying vec2 u; varying vec4 k; void main(){ u = uv * 2. - 1.; k = c; vec4 wp = vec4(a.xyz, 1.); ${BEND} vec4 v = viewMatrix * wp; v.xy += position.xy * a.w; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec2 u; varying vec4 k; void main(){ float r = length(u); float a = ${additive ? 'pow(max(0., 1. - r), 2.2)' : 'smoothstep(1., .3, r)'}; gl_FragColor = vec4(k.rgb, a * k.a);
      #include <colorspace_fragment>
    }` })); mesh.frustumCulled = false; mesh.renderOrder = additive ? 5 : 4; scene.add(mesh);
  let i = 0; const col = new T.Color(), live = [], bin = [], put = (x, y, z, s, r, g, b, a) => { if (i >= max) return; A.setXYZW(i, x, y, z, s); C.setXYZW(i++, r, g, b, a); };
  return {
    start() { i = 0; }, add(x, y, z, s, c, a) { col.set(c); put(x, y, z, s, col.r, col.g, col.b, a); }, clear() { live.length = 0; },
    emit(x, y, z, o) { if (live.length > max * .6) return; const p = bin.pop() || {}; col.set(o.c ?? 0xffffff); Object.assign(p, { x, y, z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, g: o.g || 0, t: 0, life: o.life || .5, s0: o.s0 ?? .3, s1: o.s1 ?? .8, a: o.a ?? .7, r: col.r, gg: col.g, b: col.b, stay: o.stay || 0 }); live.push(p); },
    step(dt, roll) { for (let j = live.length - 1; j >= 0; j--) { const p = live[j]; p.t += dt; const u = p.t / p.life; if (u >= 1) { bin.push(p); live[j] = live[live.length - 1]; live.pop(); continue; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + (p.stay ? 0 : roll); put(p.x, p.y, p.z, p.s0 + (p.s1 - p.s0) * Math.sqrt(u), p.r, p.gg, p.b, p.a * Math.min(1, (1 - u) * 1.8)); } },
    end() { if (state.warming && !i) put(0, -40, 0, .01, 1, 1, 1, 1); g.instanceCount = i; mesh.visible = i > 0; if (i) { send(A, i * 4); send(C, i * 4); } },
  };
}
export function canvasTex(w, h, draw, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (o.repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
export { T };
