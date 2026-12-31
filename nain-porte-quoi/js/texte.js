// Textes posés dans la 3D : chiffres et mots courts, tous pris dans une seule image, dessinés en un lot.
import { T, U, BEND, state } from '../../cours-filou/js/forme.js';
const MOTS = ['dégâts', 'cadence', 'santé', 'tir', 'Perce', '+1 nain', 'Bouée', '6 secondes', 'Spécial', 'rechargé', 'nuée', 'surprise', 'gros lot'], SIGNES = [...'0123456789+−%×?,kMG '];
export function textes(scene, max) {
  const W = 1024, S = 104, cv = document.createElement('canvas'), c = cv.getContext('2d'), cell = {}; cv.width = W; cv.height = 512; c.font = `900 ${S * .78}px Overpass, sans-serif`; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; let x = 4, y = 0;
  for (const t of [...SIGNES, ...MOTS]) { const w = Math.ceil(c.measureText(t).width) + 6; if (x + w > W) { x = 4; y += S; } c.fillText(t, x + 3, y + S * .77); cell[t] = { u: x / W, v: 1 - (y + S) / 512, w: w / W, h: S / 512, k: w / S }; x += w + 4; }
  const tex = new T.CanvasTexture(cv); tex.anisotropy = 8; const q = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const at = (n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(max * k), k); a.usage = T.DynamicDrawUsage; g.setAttribute(n, a); return a; }, P = at('a', 4), R = at('r', 4), K = at('k', 4), Z = at('z', 1); g.instanceCount = 0;
  const mesh = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uBend: U.uBend, tex: { value: tex } }, vertexShader: `uniform vec2 uBend; attribute vec4 a, r, k; attribute float z; varying vec2 u; varying vec4 col; void main(){ u = r.xy + uv * r.zw; col = k; vec4 wp = vec4(a.xyz, 1.); wp.xy += position.xy * vec2(a.w, z); ${BEND} gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform sampler2D tex; varying vec2 u; varying vec4 col; void main(){ float m = texture2D(tex, u).a; if (m < .02) discard; gl_FragColor = vec4(col.rgb, col.a * m);
      #include <colorspace_fragment>
    }` })); mesh.frustumCulled = false; mesh.renderOrder = 3; scene.add(mesh); let i = 0; const col = new T.Color();
  const send = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true; };
  return {
    start() { i = 0; },
    /** Écrit t centré en (x, y, z), h : hauteur de la ligne. Un mot connu est un seul morceau, sinon signe par signe. */
    add(t, x, y, z, h, hex = 0xffffff, alpha = 1) { const L = cell[t] ? [cell[t]] : [...t].map(s => cell[s]).filter(Boolean), kern = cell[t] ? 0 : -.05; let w = 0; for (const l of L) w += (l.k + kern) * h; let p = x - w / 2; col.set(hex); for (const l of L) { if (i >= max) return; const a = l.k * h; P.setXYZW(i, p + a / 2, y, z, a); Z.setX(i, h); R.setXYZW(i, l.u, l.v, l.w, l.h); K.setXYZW(i++, col.r, col.g, col.b, alpha); p += a + kern * h; } },
    end() { if (state.warming && !i) this.add('0', 0, -40, 0, .01); g.instanceCount = i; mesh.visible = i > 0; if (i) { send(P, i * 4); send(R, i * 4); send(K, i * 4); send(Z, i); } },
  };
}
export const court = n => n < 1000 ? String(Math.ceil(n)) : n < 1e6 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0).replace('.', ',') + 'k' : n < 1e9 ? (n / 1e6).toFixed(n < 1e7 ? 1 : 0).replace('.', ',') + 'M' : (n / 1e9).toFixed(1).replace('.', ',') + 'G';
