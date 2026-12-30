// Mise en scène des récompenses : renforts, nouvelles armes, montées en puissance, boosts et achats.
import * as T from '../vendor/three.module.min.js';
import * as M from './models.js';
import { canvasTex } from './scenery.js';

const R = (a, b) => a + Math.random() * (b - a), back = u => { const k = u - 1; return 1 + 2.7 * k ** 3 + 1.7 * k * k; };
export const COLORS = { squad: 0x4f9dff, gun: 0xffa51e, dmg: 0xff5a2a, rate: 0xffd23a, shield: 0x57b6ff, rage: 0xff3d1e, cash: 0xffc61a, strike: 0xd8e2ff, bad: 0xff3344, damage: 0xff5a2a, armor: 0x57b6ff, loot: 0xffc61a, weapon: 0xffa51e };

export function createFeedback(scene, Batch, glow, smoke, guns) {
  const flat = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, ...o });
  const B = {
    chip: new Batch(M.box(1, 1, 1), 260, new T.MeshLambertMaterial(), false),
    arrow: new Batch(M.build([{ g: M.cyl(0, .26, .34, 4), p: [0, .3, 0], r: [0, .785, 0], c: 0xffffff, m: 1 }, { g: M.rbox(.17, .36, .17, .03), p: [0, 0, 0], c: 0xffffff, m: 1 }]), 60),
    jet: new Batch(M.build([{ g: M.cap(.3, 2.6), p: [0, 0, 0], r: [1.571, 0, 0], c: 0x8f9bb0, m: .8 }, { g: M.cyl(0, .3, .9, 12), p: [0, 0, -2], r: [-1.571, 0, 0], c: 0x4a5468, m: .8 }, { g: M.ball(.24, 12, 8), p: [0, .24, -.9], s: [.8, .8, 1.9], c: 0x2b4a78, m: 1 },
      ...[-1, 1].flatMap(s => [{ g: M.box(1.9, .07, .9), p: [s * 1.1, 0, .35], r: [0, -s * .45, 0], c: 0x7c89a0, m: .6 }, { g: M.box(.8, .06, .5), p: [s * .5, .05, 1.45], r: [0, -s * .4, 0], c: 0x7c89a0, m: .6 }, { g: M.box(.06, .75, .6), p: [s * .26, .42, 1.3], r: [-.35, 0, s * -.25], c: 0x4a5468 }, { g: M.cyl(.12, .12, .8, 9), p: [s * .75, -.18, .3], r: [1.571, 0, 0], c: 0xd9442e }, { g: M.cyl(.15, .17, .25, 10), p: [s * .16, 0, 1.75], r: [1.571, 0, 0], c: 0x2b2f3d }])]), 6).shadow(),
    medal: new Batch(M.build([{ g: M.cyl(.74, .74, .16, 30), p: [0, 0, 0], r: [1.571, 0, 0], c: 0xffc61a, m: 1 }, { g: M.ring(.74, .07), p: [0, 0, 0], c: 0xffe27a, m: 1 }]), 12),
  };
  const pool = (n, make) => Array.from({ length: n }, () => { const m = make(); m.visible = false; m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return m; });
  const fade = canvasTex(8, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#000'); g.addColorStop(.75, '#888'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }, false);
  const rings = pool(10, () => new T.Mesh(new T.RingGeometry(.78, 1, 48).rotateX(-Math.PI / 2), flat(0xffffff)));
  const beams = pool(16, () => new T.Mesh(new T.CylinderGeometry(1, 1, 1, 26, 1, true), flat(0xffffff, { alphaMap: fade })));
  const shield = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, 6.2832, 0, 1.75), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: M.uniforms.uTime, k: { value: 1 }, hit: { value: 0 } },
    vertexShader: 'varying vec3 n, v, p; void main(){ p = position; vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(-q.xyz); n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * q; }',
    fragmentShader: `uniform float t, k, hit; varying vec3 n, v, p;
      float hex(vec2 q){ q.x *= 1.1547; q.y += mod(floor(q.x), 2.) * .5; q = abs(fract(q) - .5); return abs(max(q.x * 1.5 + q.y, q.y * 2.) - 1.); }
      void main(){ float f = pow(1. - abs(dot(normalize(n), v)), 2.2), a = atan(p.z, p.x), h = 1. - smoothstep(.0, .13, hex(vec2(a * 3.82, p.y * 4.5)));
        float sweep = smoothstep(.12, .0, abs(fract(t * .45) * 1.6 - .3 - p.y)); float z = min(.95, (.16 + f * .8 + h * (.3 + sweep * .6) + hit * .5) * k);
        gl_FragColor = vec4(mix(vec3(.03, .22, 1.), vec3(.5, .82, 1.), clamp(h * .5 + sweep * .5 + hit, 0., 1.)), z);
        #include <colorspace_fragment>
      }` })); shield.visible = false; shield.renderOrder = 6; scene.add(shield);
  const col = new T.Color(), chips = [], arrows = [], jets = [], show = [], timers = []; let shieldT = 0, bi = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), free = p => p.find(m => !m.visible) || p[0], calm = () => reduced.matches;

  const F = {
    ring(x, z, r, c, o = {}) { const m = free(rings); m.visible = true; m.material.color.set(c); m.userData = { t: 0, r, life: .55, y: .08, a: 1, ...o }; m.position.set(x, m.userData.y, z); },
    beam(x, z, r, h, c, life = .7) { const m = free(beams); m.visible = true; m.material.color.set(c); m.userData = { t: 0, r, h, life }; m.position.set(x, h / 2, z); },
    // le panneau éclate en morceaux
    shatter(x, y, z, w, h, c, n = 34) { for (let i = 0; i < n && chips.length < 250; i++) { const px = R(-w / 2, w / 2), py = R(-h / 2, h / 2); chips.push({ x: x + px, y: y + py, z, vx: px * 2 + R(-1, 1), vy: R(1, 6), vz: R(-9, -1), a: R(0, 6), va: R(-12, 12), b: R(0, 6), s: R(.16, .5), t: R(.7, 1.2), c: Math.random() < .25 ? 0xffffff : c, g: 15 }); } },
    confetti(x, y, z, n, w = 4) { const cs = [0xffc61a, 0x2f7bff, 0xff4a5a, 0x3fc46a, 0xffffff, 0xff8a1e]; for (let i = 0; i < n && chips.length < 250; i++) chips.push({ x: x + R(-w, w) * .3, y, z: z + R(-1, 1), vx: R(-w, w), vy: R(5, 11), vz: R(-3, 3), a: R(0, 6), va: R(-9, 9), b: R(0, 6), s: R(.12, .24), t: R(1.6, 2.6), c: cs[i % 6], g: 7, drag: 1.6 }); },
    // flèches qui montent autour de l'escouade : la puissance augmente
    power(x, r, c, n = 16) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 * 2; arrows.push({ a, r: r + .25 + i % 2 * .35, t: -i * .028, c }); } F.ring(x, 0, r + 2.2, c); F.ring(x, 0, r + 1.2, 0xffffff, { t: -.12 }); F.beam(x, 0, r + .5, 7, c, .8); for (let i = 0; i < 26; i++) { const a = R(0, 6.28); glow.emit(x + Math.cos(a) * r, R(0, .5), Math.sin(a) * r, { vy: R(3, 7), life: R(.4, .9), s0: .7, s1: .1, c, a: 1 }); } },
    weapon(w, x, y, z, to) { show.push({ w, x, y, z, to, t: 0 }); },
    // rideau de pièces
    coins(x, z, n) { for (let i = 0; i < n; i++) timers.push({ t: i * .025, f: () => F.drop?.(x + R(-1, 1), z + R(-.6, .6)) }); },
    jets(y, n = 3) { for (let i = 0; i < n; i++) jets.push({ x: (i - (n - 1) / 2) * 3.1, y: y + Math.abs(i - (n - 1) / 2) * .4, z: 13 + Math.abs(i - (n - 1) / 2) * 3.5, t: 0 }); },
    later(t, f) { timers.push({ t, f }); },
    shieldHit() { shield.material.uniforms.hit.value = 1; },
    get waiting() { return show.length > 0; },
    clear() { for (const a of [chips, arrows, jets, show, timers]) a.length = 0; for (const m of [...rings, ...beams]) m.visible = false; shield.visible = false; shieldT = 0; },
    warm(on) { for (const m of [...rings, ...beams, shield]) m.visible = on; },
    start() { for (const k in B) B[k].start(); bi = 0; for (const b of beams) if (b.userData.held) { b.visible = false; b.userData.held = false; } },
    end() { for (const k in B) B[k].end(); },
    // socle lumineux d'un bonus à ramasser
    pickup(x, y, z, spin, c, r = .75) { B.medal.add(x, y, z, 1, 1, 1, spin); glow.add(x, y, z - .3, 3.6, c, .55); const m = beams.find(b => !b.visible); if (m) { m.visible = true; m.userData = { held: true }; m.material.color.set(c); m.material.opacity = .42 + .12 * Math.sin(M.uniforms.uTime.value * 5); m.scale.set(r, 4.2, r); m.position.set(x, 2.1, z); } },
    step(dt, { x, r, roll, shieldOn, shieldLeft, rage }) {
      const now = M.uniforms.uTime.value;
      for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) timers.splice(i, 1)[0].f();
      for (const m of rings) if (m.visible) { const u = m.userData; u.t += dt; const k = Math.max(0, u.t / u.life); if (k >= 1) { m.visible = false; continue; } const e = 1 - (1 - k) ** 3; m.scale.setScalar(Math.max(.01, u.r * e)); m.material.opacity = u.a * (1 - k); m.position.z += roll * dt; }
      for (const m of beams) if (m.visible && !m.userData.held) { const u = m.userData; u.t += dt; const k = u.t / u.life; if (k >= 1) { m.visible = false; continue; } const w = u.r * (k < .25 ? back(k / .25) : 1 - (k - .25) * .5); m.scale.set(w, u.h, w); m.material.opacity = .65 * (1 - k) ** 1.3; m.position.x += (x - m.position.x) * Math.min(1, dt * 9); }
      for (let i = chips.length - 1; i >= 0; i--) { const p = chips[i]; p.t -= dt; if (p.t <= 0) { chips.splice(i, 1); continue; } p.vy -= p.g * dt; if (p.drag) { p.vy = Math.max(-2.2, p.vy); p.vx -= p.vx * p.drag * dt; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + roll) * dt; if (p.y < .05) { p.y = .05; p.vy *= -.3; p.vx *= .8; p.vz *= .8; p.va *= .6; } p.a += p.va * dt; const s = p.s * Math.min(1, p.t * 4); col.set(p.c); B.chip.add(p.x, p.y, p.z, s, s * .7, .05, p.b, col.r, col.g, col.b, 0, 0, p.a, p.a * .7); }
      for (let i = arrows.length - 1; i >= 0; i--) { const p = arrows[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / .95; if (k >= 1) { arrows.splice(i, 1); continue; } const a = p.a + k * 2.4, s = Math.min(1, k * 6) * Math.min(1, (1 - k) * 3) * 1.05, X = x + Math.cos(a) * p.r, Z = Math.sin(a) * p.r, Y = .3 + k * 3.4; col.set(p.c); B.arrow.add(X, Y, Z, s, s, s, now * 5, col.r * 1.5, col.g * 1.5, col.b * 1.5); glow.add(X, Y - .3, Z, s, p.c, .7); }
      // la nouvelle arme tourne au-dessus de l'escouade puis plonge vers elle
      for (let i = show.length - 1; i >= 0; i--) { const s = show[i]; s.t += dt; const u = Math.min(1, s.t / .3), d = Math.max(0, (s.t - .72) / .2), e = 1 - (1 - u) ** 3; if (d >= 1) { show.splice(i, 1); s.to?.(); continue; }
        const X = s.x + (x - s.x) * e, Y = s.y + (3.7 - s.y) * e + Math.sin(now * 4) * .08 - d * d * 2.9, Z = s.z + (-.4 - s.z) * e, k = (2.4 + 1.8 * back(u)) * (1 - d * .65); guns[s.w].add(X, Y, Z, k, k, k, 1.571 + s.t * 7); glow.add(X, Y, Z - .4, 5.5, 0xffb03a, .75 * (1 - d)); for (let j = 0; j < 2; j++) if (Math.random() < .6) { const a = R(0, 6.28); glow.emit(X + Math.cos(a) * 1.5, Y + Math.sin(a) * 1.5, Z, { vx: -Math.cos(a) * 3, vy: -Math.sin(a) * 3, life: .4, s0: .1, s1: .5, c: 0xffe08a, a: 1 }); } }
      for (let i = jets.length - 1; i >= 0; i--) { const j = jets[i]; j.t += dt; j.z -= 52 * dt; if (j.z < -85) { jets.splice(i, 1); continue; } B.jet.add(j.x, j.y, j.z, 1.15, 1.15, 1.15, 0, 1, 1, 1, 0, 0, 0, Math.sin(now * 5 + i) * .12); for (const s of [-.2, .2]) glow.add(j.x + s, j.y, j.z + 2.4, 1.7, 0xff9a3a, 1); if (!calm()) smoke.emit(j.x, j.y, j.z + 3, { life: .8, s0: .35, s1: 1.1, c: 0xf4f0f0, a: .35 }); }
      shieldT = shieldOn ? shieldT + dt : 0; shield.visible = shieldOn && (shieldLeft > 1.5 || Math.sin(now * 25) > 0);
      if (shield.visible) { const s = (r + .85) * back(Math.min(1, shieldT / .35)), U = shield.material.uniforms; shield.position.set(x, .1, 0); shield.scale.set(s, s * .8, s * 1.12); U.k.value = shieldT < .35 ? 2 - shieldT * 2.8 : 1; U.hit.value = Math.max(0, U.hit.value - dt * 5); }
      if (rage) for (let i = 0; i < 6; i++) { const a = R(0, 6.28), d = r * Math.sqrt(R(.3, 1.1)); glow.emit(x + Math.cos(a) * d, R(0, .4), Math.sin(a) * d * 1.1, { vy: R(2, 4), vz: roll * .3, life: R(.25, .5), s0: R(1, 1.7), s1: .15, c: i % 3 ? 0xff3c0a : 0xffb02a, a: .95 }); }
    },
  };
  return F;
}
