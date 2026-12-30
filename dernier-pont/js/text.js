// Tous les chiffres et mots de la scène viennent d'une seule image préparée au chargement.
// Pendant la partie, changer un nombre ne redessine donc aucune texture.
import * as T from '../vendor/three.module.min.js';
import { WEAPONS } from './data.js';

const FONT = 'Bungee, Impact, sans-serif', FONT2 = '"Barlow Condensed", sans-serif-condensed, sans-serif', S = 1024;
export const WORDS = ['soldats', 'dégâts', 'cadence', ...WEAPONS.map(w => w.name)];

export function createText(scene) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  let cells = {};                                                      // nom → [u, v, largeur, hauteur, avance]
  function paint() {
    c.clearRect(0, 0, S, S); cells = {}; let x = 4, y = 4, row = 0; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
    const cell = (key, w, h, f, adv = w) => { w = Math.ceil(w); if (x + w > S - 4) { x = 4; y += row + 6; row = 0; } f(x, y); cells[key] = [x / S, 1 - (y + h) / S, w / S, h / S, w, h, adv]; x += w + 6; row = Math.max(row, h); };
    for (const [k, a, b] of [['bad', '#e5303e', '#9c1622'], ['power', '#f58a0b', '#b85a00'], ['good', '#1f6bf0', '#0a3fa6'], ['mystery', '#8a3fe0', '#5217a0']]) cell(k, 330, 166, (x, y) => {
      const w = 330, h = 166, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.save(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, w, h, 20); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(x + 7, y + 7, w - 14, h - 14, 14); c.fill(); c.clip();
      c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = -h; i < w; i += 30) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); c.lineTo(x + i + h + 13, y); c.lineTo(x + i + 13, y + h); c.fill(); } c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(x, y, w, h * .3);
      for (const px of [19, w - 19]) for (const py of [19, h - 19]) { c.fillStyle = '#e8edf5'; c.beginPath(); c.arc(x + px, y + py, 4.5, 0, 7); c.fill(); } c.restore(); });
    for (const ch of '0123456789+−×÷%?') {
      c.font = `84px ${FONT}`; const w = c.measureText(ch).width;
      cell('o' + ch, w + 24, 104, (x, y) => { c.font = `84px ${FONT}`; c.lineWidth = 18; c.strokeStyle = '#1b1530'; c.strokeText(ch, x + 12, y + 56); c.fillStyle = '#fff'; c.fillText(ch, x + 12, y + 56); }, w);
      cell('p' + ch, w + 12, 104, (x, y) => { c.font = `84px ${FONT}`; c.fillStyle = 'rgba(10,10,40,.45)'; c.fillText(ch, x + 6, y + 60); c.fillStyle = '#fff'; c.fillText(ch, x + 4, y + 55); }, w);
    }
    WORDS.forEach((t, i) => { const f = i < 3 ? `800 44px ${FONT2}` : `38px ${FONT}`; c.font = f; cell(t, c.measureText(t).width + 10, 56, (x, y) => { c.font = f; c.fillStyle = 'rgba(10,10,40,.45)'; c.fillText(t, x + 5, y + 32); c.fillStyle = '#fff'; c.fillText(t, x + 3, y + 29); }); });
    tex.needsUpdate = true;
  }
  paint();
  function layer(max, over) {
    const q = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    const at = 'pouc'.split('').map((n, i) => { const a = new T.InstancedBufferAttribute(new Float32Array(max * (i ? 4 : 3)), i ? 4 : 3); a.usage = T.DynamicDrawUsage; g.setAttribute('i' + n, a); return a; }); g.instanceCount = 0;
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { map: { value: tex } }, transparent: true, depthTest: !over, depthWrite: !over,
      vertexShader: `attribute vec3 ip; attribute vec4 io, iu, ic; varying vec2 t; varying vec4 k; void main(){ t = iu.xy + uv * iu.zw; k = ic; vec2 d = io.xy + position.xy * io.zw; ${over ? 'vec4 v = viewMatrix * vec4(ip, 1.); v.xy += d;' : 'vec4 v = viewMatrix * vec4(ip + vec3(d, 0.), 1.);'} gl_Position = projectionMatrix * v; }`,
      fragmentShader: 'uniform sampler2D map; varying vec2 t; varying vec4 k; void main(){ vec4 q = texture2D(map, t); q *= k; if (q.a < .03) discard; gl_FragColor = q;\n#include <colorspace_fragment>\n}' }));
    m.frustumCulled = false; m.renderOrder = over ? 9 : 3; scene.add(m); let n = 0; const col = new T.Color();
    const quad = (key, x, y, z, ox, oy, w, h, color, a) => { const u = cells[key]; if (!u || n >= max) return; at[0].setXYZ(n, x, y, z); at[1].setXYZW(n, ox, oy, w, h); at[2].setXYZW(n, u[0], u[1], u[2], u[3]); col.set(color); at[3].setXYZW(n++, col.r, col.g, col.b, a); };
    const str = (st, t, x, y, z, oy, h, color, a, max) => { let w = 0; for (let i = 0; i < t.length; i++) w += cells[st + t[i]]?.[6] || 0; let k = h / 104; if (max && w * k > max) k = max / w; let px = -w * k / 2; for (let i = 0; i < t.length; i++) { const u = cells[st + t[i]]; if (!u) continue; quad(st + t[i], x, y, z, px + u[6] * k / 2, oy, u[4] * k, u[5] * k, color, a); px += u[6] * k; } };
    return { quad, str, word(t, x, y, z, oy, h, sy, max) { const u = cells[t]; if (!u) return; let k = h / 56; if (u[4] * k > max) k = max / u[4]; quad(t, x, y, z, 0, oy, u[4] * k, 56 * k * sy, 0xffffff, 1); },
      start() { n = 0; }, end(warm) { g.instanceCount = warm ? Math.max(1, n) : n; m.visible = g.instanceCount > 0; if (n) for (const a of at) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } } };
  }
  return { signs: layer(160, false), over: layer(140, true), paint };
}
