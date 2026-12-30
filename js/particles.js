// Nuages de points orientés vers la caméra : lueurs, feu, fumée, poussière.
import * as T from '../vendor/three.module.min.js';

export function createPuffs(scene, max, additive) {
  const base = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
  const A = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), C = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); A.usage = C.usage = T.DynamicDrawUsage; g.setAttribute('a', A); g.setAttribute('c', C); g.instanceCount = 0;
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
    vertexShader: 'attribute vec4 a, c; varying vec2 u; varying vec4 k; varying float s; void main(){ u = uv * 2. - 1.; k = c; s = a.x * 3. + a.w * 5.; vec4 v = viewMatrix * vec4(a.xyz, 1.); v.xy += position.xy * a.w; gl_Position = projectionMatrix * v; }',
    fragmentShader: `varying vec2 u; varying vec4 k; varying float s;
      void main(){ float r = length(u); ${additive ? 'float a = pow(max(0., 1. - r), 2.2);' : 'float n = sin(u.x * 5. + s) * sin(u.y * 6. - s) * .16 + sin(u.x * 11. - s * 2.) * sin(u.y * 9. + s) * .08; float a = smoothstep(1., .35, r + n);'}
        vec3 q = k.rgb${additive ? '' : ' * (.82 + .3 * smoothstep(-.8, .8, u.y))'}; gl_FragColor = vec4(q, a * k.a); #include <colorspace_fragment>
      }`.replace(' #include', '\n#include') });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = additive ? 5 : 4; scene.add(mesh);
  let i = 0; const col = new T.Color(), live = [];
  return {
    start() { i = 0; },
    add(x, y, z, size, c, a) { if (i >= max) return; col.set(c); A.setXYZW(i, x, y, z, size); C.setXYZW(i++, col.r, col.g, col.b, a); },
    // particule qui vit t secondes : grossit de s0 à s1 et s'éteint
    emit(x, y, z, o) { if (live.length < max * .7) live.push({ x, y, z, vx: 0, vy: 0, vz: 0, t: 0, life: .6, s0: .3, s1: 1, a: .7, c: 0xffffff, ...o }); },
    step(dt, roll) { for (let j = live.length - 1; j >= 0; j--) { const p = live[j]; p.t += dt; const u = p.t / p.life; if (u >= 1) { live[j] = live[live.length - 1]; live.pop(); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + roll) * dt; if (u > 0) this.add(p.x, p.y, p.z, p.s0 + (p.s1 - p.s0) * Math.sqrt(u), p.c, p.a * Math.min(1, (1 - u) * 1.6) * Math.min(1, u * 9)); } },
    end() { g.instanceCount = i; A.needsUpdate = C.needsUpdate = true; }, clear() { live.length = 0; },
  };
}
