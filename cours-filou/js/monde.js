// Les quatre quartiers : village, port, lavandes, fête de nuit. Ciel, sols et décor.
import { T, U, Batch, canvasTex, material, bend, noise, BEND, state } from './forme.js';
import * as D from './decor.js';
import { ZONE, LANE } from './data.js';

const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, H = Math.PI / 2, SIDES = [-1, 1], C = h => new T.Color(h);
export const ZONES = [
  { name: 'Le village', cue: 'rooster', top: 0x2f8fdc, hor: 0xd9eef0, sun: 0xfff0cf, sky: 0xe6f3ff, floor: 0xd9b48a, rim: 0xfff2d8, sunP: 3.1, hemi: 2.0, night: 0, hill: 0x8fb4b8, glow: 0xfff6d8, sunY: .5, low: 0, high: 0 },
  { name: 'Le port', cue: 'gull', top: 0x1f86d8, hor: 0xcdeff5, sun: 0xfff6e2, sky: 0xe2f5ff, floor: 0xc9c2a8, rim: 0xe8faff, sunP: 3.2, hemi: 2.1, night: 0, hill: 0x86b6c8, glow: 0xffffff, sunY: .55, low: 3, high: 1 },
  { name: 'Les lavandes', cue: 'cricket', top: 0x5a86d6, hor: 0xffd2a0, sun: 0xffcf90, sky: 0xffe9dc, floor: 0xb99ad0, rim: 0xffd6a0, sunP: 3.3, hemi: 1.8, night: .25, hill: 0x9a86bd, glow: 0xffe0a0, sunY: .2, low: 2, high: 0 },
  { name: 'La fête', cue: 'firework', top: 0x0f1440, hor: 0x5a3c8c, sun: 0xd6d4ff, sky: 0xb4abf0, floor: 0x9a6a90, rim: 0xb9a0ff, sunP: 2.1, hemi: 2.25, night: 1, hill: 0x2c2358, glow: 0xf4eaff, sunY: .62, low: 1, high: 2 },
];
const KEYS = ['top', 'hor', 'sun', 'sky', 'floor', 'rim', 'hill', 'glow'], NUM = ['sunP', 'hemi', 'night', 'sunY'];
for (const z of ZONES) for (const k of KEYS) z[k] = C(z[k]);
export const zoneAt = s => ((Math.floor(s / ZONE) % 4) + 4) % 4;
const WALLS = [0xf6d9a8, 0xf0b89a, 0xf8ecd2, 0xe9c06a, 0xe8a08a, 0xd9e2d0, 0xf3cdb4].map(C), PORT = [0xffe9b8, 0xf7a58c, 0xa8d8dc, 0xfaf4e6, 0xf6c25e, 0xc9e3b4].map(C), HULL = [0x2c7fb5, 0xe2432f, 0xffffff, 0x2f9a7b, 0xffc22e].map(C), ROW = C(0xffffff);

/* ---------- sols dessinés ---------- */
function paving(c, w, h, o) {                                            // 8 m × 8 m
  const R = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(o.seed), U = w / 8; c.fillStyle = o.joint; c.fillRect(0, 0, w, h);
  const cols = o.wood ? 1 : 18, rows = o.wood ? 20 : 22, cw = w / cols, ch = h / rows;
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols + 1; x++) {
    const off = o.wood ? 0 : (y % 2) * cw / 2, k = R(), g = 2.2 * w / 512; c.fillStyle = o.tones[Math.floor(k * o.tones.length)]; const X = x * cw + off + g / 2, Y = y * ch + g / 2, W = cw - g, HH = ch - g;
    for (const dx of [0, x < 0 ? w : x >= cols ? -w : null]) { if (dx === null) continue; c.beginPath(); c.roundRect(X + dx, Y, W, HH, o.wood ? 2 : cw * .2); c.fill(); }
    if (o.wood) for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(60,36,20,${.05 + R() * .13})`; c.lineWidth = 1 + R() * 1.6; c.beginPath(); const yy = Y + R() * HH, xx = R() * w; c.moveTo(xx, yy); c.lineTo(xx + 30 + R() * 160, yy); c.stroke(); }
    else { c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.roundRect(X + W * .14, Y + HH * .1, W * .6, HH * .26, 3); c.fill(); c.fillStyle = 'rgba(40,20,30,.13)'; c.fillRect(X + W * .1, Y + HH * .84, W * .8, HH * .14); }
  }
  // séparations des trois voies et bordures
  for (const x of [-1.5, -.5, .5, 1.5]) { const X = w / 2 + x * LANE * U, out = Math.abs(x) > 1, lw = (out ? .2 : .11) * U; c.fillStyle = o.line; c.fillRect(X - lw / 2, 0, lw, h); c.fillStyle = 'rgba(40,20,20,.28)'; for (let y = 0; y < h; y += h / 12) c.fillRect(X - lw / 2, y, lw, 2); }
}
function field(c, w, h) { const R = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(5); c.fillStyle = '#b98f62'; c.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { const x = (k + .5) * w / 4; for (let i = 0; i < 1300; i++) { const y = R() * h, d = (R() + R() - 1) * w * .095; c.fillStyle = ['#7a4cc0', '#8d5fd0', '#a77be6', '#6e8f5c', '#5f3aa0', '#b892f0'][Math.floor(R() * 6)]; c.beginPath(); c.arc(x + d, y, (1.5 + R() * 3.4) * w / 256, 0, 7); c.fill(); } } for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${R() < .5 ? '90,60,40' : '235,205,160'},.3)`; c.fillRect(R() * w, R() * h, 2, 2); } }
function earth(c, w, h) { const R = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(9), U = w / 8; c.fillStyle = '#d9b483'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${R() < .5 ? '140,95,60' : '255,236,200'},${R() * .3})`; const s = 1 + R() * 4; c.fillRect(R() * w, R() * h, s, s); } for (let i = 0; i < 90; i++) { c.fillStyle = ['#c9a679', '#ecd0a2', '#b08a5e'][i % 3]; c.beginPath(); c.ellipse(R() * w, R() * h, 3 + R() * 8, 2 + R() * 5, R() * 3, 0, 7); c.fill(); }
  for (const x of [-.5, .5]) for (let i = 0; i < 260; i++) { c.fillStyle = ['#7fa650', '#93b85c', '#6b9142'][i % 3]; c.beginPath(); c.ellipse(w / 2 + x * LANE * U + (R() + R() - 1) * 11, R() * h, 3 + R() * 3, 5 + R() * 5, 0, 0, 7); c.fill(); }
  for (const x of [-1.5, 1.5]) for (let i = 0; i < 900; i++) { c.fillStyle = ['#7fa650', '#93b85c', '#6b9142', '#a9c46c'][i % 4]; c.beginPath(); c.ellipse(w / 2 + x * (LANE + .28) * U + (R() + R() - 1) * 30, R() * h, 3 + R() * 4, 5 + R() * 7, 0, 0, 7); c.fill(); } }

export function createWorld(scene) {
  const mat = material(), solid = o => bend(new T.MeshLambertMaterial(o)), LEN = 176, TILE = 8;
  const strip = (w, seg = 1) => { const g = new T.PlaneGeometry(w, LEN, seg, 44).rotateX(-H).translate(0, 0, -LEN / 2); return g; };          // va de z = 0 à z = -LEN
  const tex = (f, rx, ry, o, s = 512) => { const t = canvasTex(s, s, (c, w, h) => f(c, w, h, o), { repeat: true }); t.repeat.set(rx, ry); return t; };
  const paved = [
    tex(paving, 1, LEN / 8, { seed: 3, joint: '#a58b6c', tones: ['#d9c3a0', '#cdb48f', '#e3d0b0', '#d2ba97', '#c8ad88'], line: '#f7ecd6' }), tex(paving, 1, LEN / 8, { seed: 8, joint: '#5e4a3a', tones: ['#c4a277', '#b8946a', '#cfb087', '#bd9b72'], line: '#f7ecd6', wood: true }),
    tex(earth, 1, LEN / 8), tex(paving, 1, LEN / 8, { seed: 5, joint: '#6d6488', tones: ['#aba3c4', '#9d94b8', '#b8b0d0', '#a49bc0'], line: '#ffe9b0' }),
  ];
  const fieldT = tex(field, 4, LEN / 8, null, 256), sideT = tex((c, w, h) => { c.fillStyle = '#e4d2b0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${i % 2 ? '120,90,60' : '255,250,235'},.18)`; c.fillRect(hash(i) * w, hash(i, 1) * h, 2, 2); } c.strokeStyle = 'rgba(110,85,60,.5)'; c.lineWidth = 2; for (const y of [0, .5]) { c.strokeRect(-4, y * h, w + 8, h * .5); c.beginPath(); c.moveTo(w * (.3 + y * .7), y * h); c.lineTo(w * (.3 + y * .7), (y + .5) * h); c.stroke(); } }, 1, LEN / 4, null, 256);
  const seaM = new T.ShaderMaterial({ uniforms: { uBend: U.uBend, ns: { value: noise }, t: U.uTime, d: { value: 0 }, hor: { value: C(0) }, near: { value: 45 } },
    vertexShader: `uniform vec2 uBend; varying vec3 p; void main(){ vec4 wp = modelMatrix * vec4(position, 1.); p = wp.xyz; ${BEND} gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform sampler2D ns; uniform float t, d; uniform vec3 hor; varying vec3 p; float w(vec2 q){ return texture2D(ns, q * .035 + t * .012).r * .6 + texture2D(ns, q * .09 - t * vec2(.02, .013)).g * .4; }
      void main(){ vec2 q = vec2(p.x, p.z - d); float a = w(q), b = w(q + vec2(.35, 0.)); vec3 c = mix(vec3(.01,.22,.42), vec3(.06,.55,.66), smoothstep(.28, .72, a)); c += vec3(1., .97, .85) * smoothstep(.05, .13, a - b) * .5; float f = smoothstep(.3, .1, abs(p.x - 6.1) - .5 * a) ; c = mix(c, vec3(.9,1.,1.), f * .5 * step(.45, texture2D(ns, q * .2 + t * .03).b * .6 + a * .5)); c = mix(c, hor, smoothstep(38., 128., -p.z)); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` });

  // Un sol par quartier, assez long pour couvrir la vue ; il s'arrête net à la porte du quartier suivant.
  const grounds = paved.map((t, i) => {
    const g = new T.Group(), add = (geo, m, x, y) => { const o = new T.Mesh(geo, m); o.position.set(x, y, 0); o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; };
    add(strip(8, 8), solid({ map: t }), 0, 0);
    const night = i === 3 ? 0xb6a9d8 : 0xffffff, side = () => solid({ map: sideT, color: night });
    if (i !== 2) for (const s of SIDES) if (!(i === 1 && s > 0)) { add(strip(2.4), side(), s * 4.9, .14); const k = new T.BoxGeometry(.24, .3, LEN, 1, 1, 44).translate(0, 0, -LEN / 2); add(k, solid({ color: i === 3 ? 0xb0a6cc : 0xf3e6cc }), s * 3.72, .02); add(strip(26), solid({ color: i === 3 ? 0x6b5c86 : 0xd8c39c }), s * 19, .1); }
    if (i === 1) { add(new T.BoxGeometry(1.5, 1.6, LEN, 1, 1, 44).translate(0, 0, -LEN / 2), solid({ map: sideT }), 4.7, -.68); const m = add(strip(90, 6), seaM, 50, -1.15); m.receiveShadow = false; }
    if (i === 2) for (const s of SIDES) add(strip(32, 6), solid({ map: fieldT }), s * 19.9, .02);
    scene.add(g); return g;
  });

  /* ciel : dégradé, soleil ou lune, nuages, collines, étoiles et feux d'artifice */
  const skyU = { top: { value: C(0) }, hor: { value: C(0) }, hill: { value: C(0) }, glow: { value: C(0) }, night: U.uNight, t: U.uTime, ns: { value: noise }, sunY: { value: .5 }, turn: { value: 0 }, sea: { value: 0 }, pop: { value: Array.from({ length: 4 }, () => new T.Vector4(0, 0, 9, 0)) } };
  const sky = new T.Mesh(new T.SphereGeometry(150, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: skyU,
    vertexShader: 'varying vec3 v; void main(){ v = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); gl_Position = p; }',
    fragmentShader: `uniform vec3 top, hor, hill, glow; uniform float night, t, sunY, turn, sea; uniform sampler2D ns; uniform vec4 pop[4]; varying vec3 v;
      float ridge(float x, float s){ return texture2D(ns, vec2(x * s, s * 3.1)).r * .7 + texture2D(ns, vec2(x * s * 3.7, .3)).g * .3; }
      void main(){ vec3 n = normalize(v); float a = atan(n.x, -n.z), y = n.y + .07, ax = a + turn;
        vec3 c = mix(hor, top, pow(clamp(y * 1.55, 0., 1.), .62));
        vec2 sd = vec2(a - .2, y - sunY); float r = length(sd); c += glow * (exp(-r * 7.) * .38 + exp(-r * 26.) * .4) * (1. - night * .55); float disc = smoothstep(.062, .056, r); vec3 moon = glow * (.82 + .22 * texture2D(ns, sd * 3.).r); c = mix(c, night > .6 ? moon : vec3(1.), disc);
        vec2 q = vec2(ax * .55 + t * .0022, y * 1.7 / (1. + y)); float cl = texture2D(ns, q * .55).r * .55 + texture2D(ns, q * 1.5 + .3).g * .3 + texture2D(ns, q * 4.).r * .15; float cs = texture2D(ns, q * .55 + vec2(.006, .02)).r * .55 + texture2D(ns, q * 1.5 + .3 + vec2(.006, .03)).g * .3 + texture2D(ns, q * 4.).r * .15;
        float cover = smoothstep(.52, .66, cl) * smoothstep(.02, .16, y); c = mix(c, mix(mix(hor, vec3(1.), .75), hor * .86, clamp((cs - cl) * 9. + .35, 0., 1.)) * mix(1., .42, night), cover * .9);
        if (night > .3) { vec2 g = vec2(a * 34., y * 34.), id = floor(g); vec4 h = texture2D(ns, (id + .5) / 128.); vec2 o = fract(g) - .5 - (vec2(texture2D(ns, (id + 17.5) / 128.).b, texture2D(ns, (id + 53.5) / 128.).b) - .5) * .85; c += vec3(1., .95, .85) * smoothstep(.09, .0, length(o)) * step(.62, h.b) * (.6 + .4 * sin(t * 3. + h.b * 90.)) * smoothstep(.3, 1., night) * (1. - cover); }
        for (int i = 0; i < 4; i++) { vec4 p = pop[i]; if (p.z > 1.) continue; vec2 e = vec2(a, y) - p.xy; e.y += p.z * p.z * .05; float R = .2 * (1. - pow(1. - p.z, 3.)), an = atan(e.y, e.x), l = length(e); float ray = pow(abs(cos(an * 9.)), 14.); vec3 k = .55 + .45 * cos(p.w * 6.28 + vec3(0., 2.1, 4.2)); c += k * (ray * smoothstep(R, R * .55, l) * smoothstep(R * .25, R * .8, l) * 1.5 + exp(-l * 30.) * (1. - p.z)) * (1. - p.z) * 1.6; }
        float h1 = .03 + ridge(ax, .23) * .17 * (1. - sea * smoothstep(-.05, .25, a)), h2 = ridge(ax + 4., .5) * .1 * (1. - sea * smoothstep(-.05, .2, a)); c = mix(c, mix(hill, hor, .45), smoothstep(.0035, -.0035, y - h1)); c = mix(c, mix(hill, hor, .12 + clamp(1. - y * 14., 0., 1.) * .5), smoothstep(.003, -.003, y - h2)); c = mix(c, hor, smoothstep(.03, -.03, y));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  const B = {}, lot = (k, f, max, o) => { B[k] = new Batch(scene, f(), max, mat, o); }, cast = { cast: true };
  D.houses.forEach((f, i) => lot('h' + i, f, 26)); lot('gate', D.gate, 2); lot('plane', D.plane, 26, cast); lot('cypress', D.cypress, 34, cast); lot('lav', D.lavender, 190); lot('lamp', D.lamp, 20, cast); lot('tub', D.tub, 24, cast); lot('bench', D.bench, 14, cast); lot('wall', D.wallet, 44);
  lot('mas', D.mas, 5); lot('mill', D.mill, 3); lot('sails', D.sails, 3); lot('boat', D.boat, 14); lot('bollard', D.bollard, 24, cast); lot('light', D.lighthouse, 2); lot('nets', D.nets, 12, cast); lot('stall', D.stall, 22, cast); lot('wheel', D.bigwheel, 2); lot('legs', D.legs, 2); lot('bunting', D.bunting, 10, cast); lot('bulbs', D.bulbs, 14); lot('laundry', D.laundry, 8, cast);
  D.fans.forEach((f, i) => lot('fan' + i, f, 30)); lot('sunflower', D.sunflower, 46); lot('poppy', D.poppy, 46); lot('cafe', D.cafe, 14, cast); lot('balloon', D.balloon, 8); lot('arch', D.arch, 5); lot('dolphin', D.dolphin, 8);
  /* Livre animé. La rue se dresse devant Filou, comme une page qu'on ouvre ; les étages 1 à 7 du décor s'ajoutent au fil des réussites.
     Tout se passe sur les trottoirs ou au-dessus de la rue : la chaussée et ses obstacles ne bougent jamais. */
  const life = { on: Array(8).fill(true), at: Array(8).fill(-9), wave: -9, now: 0, all: true }, still = matchMedia('(prefers-reduced-motion: reduce)');
  const spring = u => u <= 0 ? 0 : u > 1.6 ? 1 : 1 - Math.exp(-4.6 * u) * Math.cos(8.2 * u);
  function rise(layer, s, i, far = 62) {                                  // 0 : replié, 1 : debout, un peu plus en rebondissant
    const ahead = s - life.d, on = layer === 0 || life.on[layer]; if (state.warming || still.matches) return on || state.warming ? 1 : 0;
    let k = 1; if (!(life.all || (layer === 0 && s < 150))) k = spring((far + hash(i, 61) * 14 - ahead) / Math.max(11, life.v * .75));
    if (layer) { const t = life.now - life.at[layer]; k *= on ? spring((t - Math.max(0, ahead) / 75) * 1.35) : Math.max(0, 1 - t / .32); }
    if (k > .5) { const w = (life.now - life.wave) * 80; if (w < 110) { const q = (ahead - w + 4) / 7; k += .17 * Math.exp(-q * q); } } return k;
  }
  const fold = (k, side) => k < .02 ? null : side * Math.min(1.5, (1 - k) * 1.5);           // couché vers l'extérieur, puis relevé
  const cur = {}; for (const k of KEYS) cur[k] = C(0); let popT = 1, popI = 0;

  return {
    mat, cur, sky, B,
    // couleurs du moment, fondues à l'approche d'un nouveau quartier
    mood(d) {
      const p = (d + 30) / ZONE, i = Math.floor(p), u = p - i, A = ZONES[((i % 4) + 4) % 4], Z = ZONES[(((i + (u > .5 ? 1 : -1)) % 4) + 4) % 4], w = 45 / ZONE, k = u > 1 - w ? .5 * (1 - (1 - u) / w) : u < w ? .5 * (1 - u / w) : 0, e = i <= 0 && u < .5 ? 0 : k;
      for (const c of KEYS) cur[c].copy(A[c]).lerp(Z[c], e); for (const c of NUM) cur[c] = A[c] + (Z[c] - A[c]) * e;
      skyU.top.value.copy(cur.top); skyU.hor.value.copy(cur.hor); skyU.hill.value.copy(cur.hill); skyU.glow.value.copy(cur.glow); skyU.sunY.value = cur.sunY; seaM.uniforms.hor.value.copy(cur.hor); U.uNight.value = cur.night; return cur;
    },
    life,
    show(n) { life.all = false; for (let i = 1; i < 8; i++) { const on = i <= n; if (life.on[i] !== on) { life.on[i] = on; life.at[i] = life.now; } } },
    showAll() { life.all = true; life.on.fill(true); life.at.fill(-9); life.wave = -9; },
    bravo() { if (life.now - life.wave > .5) life.wave = life.now; },
    fireworks(dt, on) { const P = skyU.pop.value; for (const p of P) p.z += dt * .62; popT -= dt; if (on && popT < 0) { popT = .55 + Math.random() * 1.1; P[popI = (popI + 1) % 4].set((Math.random() - .5) * .75, .26 + Math.random() * .3, 0, Math.random()); return true; } },
    draw(d, glow, dt, v = 12) {
      life.now += dt; life.d = d; life.v = v;
      for (const k in B) B[k].start(); skyU.turn.value = d * .00035; skyU.sea.value += ((zoneAt(d + 40) === 1 ? 1 : 0) - skyU.sea.value) * Math.min(1, dt * .8 + (state.warming ? 1 : 0)); seaM.uniforms.d.value = d;
      const FAR = d + 150, NEAR = d - 13, t = U.uTime.value;
      // sols : le quartier présent et le suivant
      const z0 = Math.max(0, Math.floor(NEAR / ZONE)), zn = (z0 + 1) * ZONE; grounds.forEach((g, i) => { g.visible = false; });
      { const g = grounds[((z0 % 4) + 4) % 4], end = zn - TILE * Math.max(0, Math.floor((zn - FAR) / TILE)); g.visible = true; g.position.z = -(end - LEN - d); g.children.forEach(c => { c.visible = true; }); if (zn < FAR) { const n = grounds[(((z0 + 1) % 4) + 4) % 4]; n.visible = true; n.position.z = -(zn - d); } }
      if (state.warming) grounds.forEach(g => { g.visible = true; });
      if (zn > NEAR && zn < FAR) B.gate.add(0, 0, d - zn);
      const each = (sp, off, f, far = FAR) => { for (let i = Math.ceil((NEAR - off) / sp); i * sp + off < far; i++) { const s = i * sp + off, z = zoneAt(s); if (s < 60 || Math.abs(s - Math.round(s / ZONE) * ZONE) > sp * .35 + .8) f(i, d - s, s < 0 ? 0 : z, s); } };
      each(7.05, 3, (i, z, q, m) => { for (const s of SIDES) { if (q === 2 || (q === 1 && s > 0)) continue; const u = rise(0, m, i * 2 + s, 60), a = fold(u, s); if (a === null) continue; const k = Math.floor(hash(i, s) * 3), P = q === 1 ? PORT : WALLS; B['h' + k].add(s * (6.35 + hash(i, s + 3) * .35), .1, z, 1, (.94 + hash(i, s + 7) * .2) * (u > 1 ? 1 + (u - 1) * .6 : 1), 1, s < 0 ? 0 : Math.PI, P[Math.floor(hash(i, s + 9) * P.length)], 0, s < 0 ? -a : a); } });
      each(14.1, 6.5, (i, z, q, m) => { const s = i % 2 ? 1 : -1, u = rise(0, m, i, 46), o = rise(1, m, i, 52), up = (1 - o) * 7;      // o : ce qui est tendu au-dessus de la rue descend du ciel
        if (q === 0) { if (u > .02) { if (hash(i) < .6) B.plane.add(s * 5.1, .1, z, .82 * Math.min(1, u + .2), .8 * u, .82 * Math.min(1, u + .2), hash(i, 1) * 6); else B.bench.add(s * 5.2, .12, z, u, u, u, s > 0 ? Math.PI : 0); B.tub.add(-s * 4.6, .13, z, u); } if (o > .02) { if (i % 3 === 0) B.laundry.add(0, 7.3 + up, z + 3, 1, .85, 1); else if (i % 3 === 1) B.bunting.add(0, 6.2 + up, z, 1.12, 1, 1); } }
        if (q === 1) { if (u > .02) { B.lamp.add(-4.5, .13, z, 1, u, 1); if (i % 2) B.nets.add(-5.15, .13, z + 5, u, u, u, .1); } if (o > .02 && i % 3 === 0) B.bunting.add(.3, 5.8 + up, z, 1.2, 1, 1); B.boat.add(8.3 + hash(i) * 1.6, -1.1 + Math.sin(t * 1.3 + i) * .09, z + hash(i, 4) * 3, .92, .92, .92, hash(i, 5) < .5 ? 0 : Math.PI, HULL[Math.floor(hash(i, 2) * 5)], Math.sin(t * .9 + i) * .03, Math.sin(t * 1.1 + i * 2) * .05); if (hash(i, 6) < .5) B.boat.add(17 + hash(i, 7) * 16, -1.1 + Math.sin(t + i) * .1, z, 1.1, 1.1, 1.1, hash(i, 8) * 6, HULL[Math.floor(hash(i, 9) * 5)], 0, Math.sin(t + i) * .06); }
        if (q === 2 && u > .02) { for (const e of SIDES) { if (hash(i, e) < .75) B.cypress.add(e * (5.3 + hash(i, e + 4) * .5), 0, z + e * 2, 1, (.85 + hash(i, e + 2) * .4) * u, 1); } if (hash(i, 20) < .4) B.cypress.add(s * (13 + hash(i, 21) * 12), 0, z, 1.2, 1.3 * u, 1.2); }
        if (q === 3) { if (u > .02) { B.lamp.add(-s * 4.4, .13, z - 5, 1, u, 1, s < 0 ? Math.PI : 0); B.stall.add(s * 5.15, .13, z, .95, .95 * u, .95, s < 0 ? 0 : Math.PI); if (i % 2) B.tub.add(-s * 4.5, .13, z, u); } if (o > .02) B.bulbs.add(0, 5.9 + up, z + 2, 1.1, 1, 1); }
        // étage 4 : terrasses et dauphins ; étage 7 : arches de fleurs, hautes et ouvertes
        const c = rise(4, m, i, 34); if (c > .02 && (q === 0 || (q === 1 && i % 2 === 0))) B.cafe.add(q ? -5.4 : s * 5.35, .13, z + 7, c, c, c, i);
        if (c > .02 && q === 1 && z > -75) { const p = (t * .55 + hash(i, 40)) % 1, h = Math.sin(p * Math.PI * 2); if (p < .5) { B.dolphin.add(7.3 + hash(i, 41) * 2, -1.7 + h * 3.1, z + 6 - p * 9, 1.15 * c, 1.15 * c, 1.15 * c, Math.PI, ROW, Math.cos(p * Math.PI * 2) * .95); } }
      });
      // étages 2, 3, 5 : fleurs géantes, puis des spectateurs de plus en plus nombreux, qui sautent sur place
      each(4.7, 2, (i, z, q, m) => { if (m < 6) return; for (const e of SIDES) { if (q === 1 && e > 0) continue; const n = i * 2 + e;
        if (i % 2) { const u = rise(2, m, n, 32); if (u > .02) B[q === 2 || hash(n, 50) < .4 ? 'sunflower' : 'poppy'].add(e * 4.38, q === 2 ? 0 : .13, z, u * .95, u * (.9 + hash(n, 51) * .3), u * .95, e * -.35); }
        else { const lay = hash(n, 52) < .45 ? 3 : 5, u = rise(lay, m, n, 28); if (u > .02) for (let j = 0; j < 2; j++) { const k = Math.floor(hash(n, 53 + j) * 3), hop = Math.abs(Math.sin(t * (6 + hash(n, 55 + j) * 2) + n + j * 1.7)) * .26; B['fan' + k].add(e * (q === 2 ? 4.95 : 4.55) + e * j * .1, (q === 2 ? .35 : .13) + hop * u, z - j * 1.05, 1.05 * u, (1 + (hop < .05 ? -.07 : .03)) * 1.05 * u, 1.05 * u, e * -.75); } } } }, d + 80);
      each(41, 30, (i, z, q, m) => { const u = rise(6, m, i, 84); if (u > .02) { const s = i % 2 ? 1 : -1; B.balloon.add(s * (11 + hash(i, 70) * 5), -6 + u * (15 + hash(i, 71) * 5) + Math.sin(t * .8 + i) * .5, z, 1.15, 1.15, 1.15, t * .15 + i, HULL[[1, 3, 0, 4][((i % 4) + 4) % 4]], 0, Math.sin(t * .7 + i) * .04); } });
      each(34, 21, (i, z, q, m) => { const u = rise(7, m, i, 42); if (u > .02) B.arch.add(q === 1 ? -.1 : 0, (1 - u) * 13, z); });
      each(5.6, 0, (i, z, q) => { if (q === 1) B.bollard.add(5, .12, z); if (q === 2) for (const e of SIDES) { const h = hash(Math.floor(i / 3), e + 30); if (h < .45) B.wall.add(e * 4.5, 0, z, 1, 1, .86); } });
      each(1.9, 0, (i, z, q, m) => { if (q === 2) for (const e of SIDES) for (let k = 0; k < 2; k++) { const u = rise(0, m, i * 4 + k * 2 + e, 36); if (u > .02) B.lav.add(e * (5.6 + k * 2), .0, z + k * .7, 1.5, (1.35 + hash(i, k + e) * .3) * u, 1.5, hash(i, k) * 6); } }, d + 75);
      each(80, 46, (i, z, q) => { if (q === 2) { B.mas.add(-19, 0, z, 1, 1, 1, .9); B.mill.add(20, 0, z - 25); B.sails.add(18.6, 5.2, z - 23, 1, 1, 1, -.55, ROW, 0, t * .5); } if (q === 3 && i % 2) { /* la grande roue tourne derrière les toits */ B.wheel.add(-13.5, 12, z, 1, 1, 1, .35, ROW, 0, t * .25); B.legs.add(-13.5, 11, z, 1, 1, 1, .35); } if (q === 1) B.light.add(34, -1.4, z - 20, .9, .9, .9); });
    },
    end() { for (const k in B) B[k].end(); },
  };
}
