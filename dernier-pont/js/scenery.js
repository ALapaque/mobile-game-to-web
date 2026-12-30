// Le pont et ce qui l'entoure : route, trottoirs, tours, câbles, épaves, mer, îlots et ciel.
import * as T from '../vendor/three.module.min.js';
import * as M from './models.js';
import { ROAD, LANES, LW } from './data.js';

const WALK = 1.7, edge = () => ROAD + .15 + WALK;                 // largeur du trottoir, position du garde-corps
const SIDES = [-1, 1];
const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const hex = n => '#' + new T.Color(n).getHexString();
export function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

function paintRoad(c, w, h, bump) {                               // 9,6 m × 20 m ; le même dessin sert de couleur et de relief
  const R = seeded(11), g = (v, a) => `rgba(${v},${v},${v},${a})`, U = w / 1024;
  c.fillStyle = bump ? '#999' : '#a8a29f'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) { const v = R() < .5 ? 30 : 235; c.fillStyle = g(v, R() * (bump ? .5 : .2)); const s = (1 + R() * 3) * U; c.fillRect(R() * w, R() * h, s, s); }
  if (!bump) for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = (40 + R() * 150) * U; for (const oy of [-h, 0, h]) { const q = c.createRadialGradient(x, y + oy, 0, x, y + oy, r); q.addColorStop(0, R() < .5 ? 'rgba(60,45,55,.13)' : 'rgba(255,250,240,.1)'); q.addColorStop(1, 'rgba(120,110,110,0)'); c.fillStyle = q; c.fillRect(x - r, y + oy - r, r * 2, r * 2); } }
  for (let i = 0; i < 6; i++) { const x = R() * w * .8, y = R() * h * .85, a = (90 + R() * 190) * U, b = (90 + R() * 210) * U; c.fillStyle = bump ? '#bbb' : `rgba(70,62,70,${.2 + R() * .16})`; c.beginPath(); c.roundRect(x, y, a, b, 6 * U); c.fill(); c.strokeStyle = bump ? '#222' : 'rgba(45,35,45,.45)'; c.lineWidth = 3 * U; c.stroke(); }
  // traces de pneus
  if (!bump) for (const [x0, bend] of [[.2, 60], [.31, 60], [.7, -90], [.81, -90]]) { c.strokeStyle = 'rgba(40,32,40,.2)'; c.lineWidth = 24 * U; c.beginPath(); c.moveTo(x0 * w, h * .12); c.bezierCurveTo(x0 * w, h * .4, x0 * w + bend * U, h * .5, x0 * w + bend * U, h * .85); c.stroke(); }
  // marquage usé
  const paint = (col, x, y, a, b) => { c.fillStyle = bump ? '#c8c8c8' : col; c.fillRect(x, y, a, b); for (let i = 0; i < a * b / (330 * U * U); i++) { c.fillStyle = g(bump ? 130 : 120, .25 + R() * .5); const s = (2 + R() * 6) * U; c.fillRect(x + R() * a, y + R() * b, s, s); } };
  const at = x => w * (.5 + x / (ROAD * 2 + .6)), lanes = [...Array(LANES).keys()];
  for (const i of lanes.slice(1)) for (let y = h * .04; y < h; y += h / 4) paint('#fffaf0', at(i * LW - ROAD) - 17 * U, y, 34 * U, h * .125);
  paint('#ffc93a', 40 * U, 0, 20 * U, h); paint('#ffc93a', w - 60 * U, 0, 20 * U, h);
  c.fillStyle = bump ? '#c8c8c8' : 'rgba(255,250,240,.8)'; for (const i of lanes) { const X = at((i + .5) * LW - ROAD), Y = h * .52; c.beginPath(); c.moveTo(X - 13 * U, Y + 150 * U); c.lineTo(X - 13 * U, Y + 20 * U); c.lineTo(X - 46 * U, Y + 20 * U); c.lineTo(X, Y - 80 * U); c.lineTo(X + 46 * U, Y + 20 * U); c.lineTo(X + 13 * U, Y + 20 * U); c.lineTo(X + 13 * U, Y + 150 * U); c.fill(); }
  // fissures ramifiées
  const crack = (x, y, a, n, lw) => { c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < n; i++) { a += R() * 1.1 - .55; x += Math.cos(a) * 24 * U; y += Math.sin(a) * 24 * U; c.lineTo(x, y); if (R() < .22 && n > 4) { c.stroke(); crack(x, y, a + (R() < .5 ? 1 : -1), Math.floor(n / 2), lw * .6); c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); } } c.stroke(); };
  c.strokeStyle = bump ? '#111' : 'rgba(42,30,40,.62)'; for (let i = 0; i < 9; i++) crack(R() * w, h * (.1 + R() * .8), R() * 6.28, 10, 4.5 * U);
  // joints de dilatation dentés, plaques d'égout
  for (const y of [0, h / 2]) { c.fillStyle = bump ? '#fff' : '#7d828c'; c.fillRect(0, y, w, 26 * U); c.fillStyle = bump ? '#000' : '#2c2831'; for (let x = 0; x < w; x += 32 * U) { c.fillRect(x, y + 7 * U, 16 * U, 7 * U); c.fillRect(x + 16 * U, y + 13 * U, 16 * U, 7 * U); } }
  for (const [x, y] of [[.2, .27], [.77, .78]]) { const X = x * w, Y = y * h; c.fillStyle = bump ? '#ddd' : '#6a6872'; c.beginPath(); c.arc(X, Y, 44 * U, 0, 7); c.fill(); c.strokeStyle = bump ? '#111' : '#37333c'; c.lineWidth = 5 * U; c.stroke(); c.lineWidth = 4 * U; for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(X - 28 * U, Y + i * 9 * U); c.lineTo(X + 28 * U, Y + i * 9 * U); c.stroke(); } }
  if (!bump) for (let i = 0; i < 7; i++) splat(c, R() * w, h * (.1 + R() * .8), (26 + R() * 50) * U, 'rgba(110,22,38,.42)', R);
}
export function splat(c, x, y, r, col, R = Math.random) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, k = r * (.55 + R() * .45); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill(); for (let i = 0; i < 12; i++) { const a = R() * 6.28, d = r * (1 + R() * .9); c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.05 + R() * .13), r * (.04 + R() * .08), a, 0, 7); c.fill(); } }

// Ordre d'apparition de la fête. Sur le trottoir : TROTTOIR ; autour du pont : montgolfières (3) et baleines (6).
const PLACES = [0, 2, 4, 1, 5, 7], N = 8, BULBS = [0xffc61a, 0xff5a7a, 0x5ab8ff, 0x8ce05a], CROWD = 3;
const kindAt = (i, s) => (((i + (s > 0 ? 3 : 0)) % 6) + 6) % 6;                                  // chaque trottoir fait défiler les six
const spring = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 3.4 * (u - 1) ** 3 + 2.4 * (u - 1) ** 2;      // dépasse, puis revient

export function createScenery(scene, Batch, mat, glow, smoke, renderer) {
  const time = M.uniforms.uTime, steel = new T.Color();
  const small = Math.min(screen.width, screen.height) < 500 ? .75 : 1, tw = 1024 * small, th = 2048 * small;
  let laid = LANES; const kerbs = [];
  const roadTex = canvasTex(tw, th, (c, w, h) => paintRoad(c, w, h, false)), bump = canvasTex(tw / 2, th / 2, (c, w, h) => paintRoad(c, w, h, true), false);
  for (const t of [roadTex, bump]) { t.wrapT = T.RepeatWrapping; t.repeat.y = 6; }
  const road = new T.Mesh(new T.PlaneGeometry(1, 120).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: roadTex, bumpMap: bump, bumpScale: 2.2 })); road.position.z = -45; road.receiveShadow = true; scene.add(road);
  const slabTex = canvasTex(128, 256, (c, w, h) => { const R = seeded(5); c.fillStyle = '#d8d1c7'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${R() < .5 ? '70,55,60' : '255,255,255'},${R() * .16})`; c.fillRect(R() * w, R() * h, 2, 2); } c.fillStyle = 'rgba(70,52,60,.55)'; c.fillRect(0, 0, w, 3); c.fillRect(0, h / 2, w, 3); c.fillRect(w / 2, 0, 3, h / 2); });
  slabTex.wrapS = slabTex.wrapT = T.RepeatWrapping; slabTex.repeat.set(1, 60);
  const slab = new T.MeshLambertMaterial({ map: slabTex }), curb = new T.MeshLambertMaterial({ color: 0xf0e8da });
  for (const s of [-1, 1]) {
    const w = new T.Mesh(new T.PlaneGeometry(WALK, 120).rotateX(-Math.PI / 2), slab); w.position.set(s * (ROAD + .3 + WALK / 2), .17, -45); w.receiveShadow = true;
    kerbs.push([w, s, .3 + WALK / 2]); const k = new T.Mesh(M.box(.22, .34, 120), curb); k.position.set(s * (ROAD + .28), .02, -45); kerbs.push([k, s, .28]); k.receiveShadow = true;
    const u = new T.Mesh(M.box(.6, 2.4, 120), new T.MeshLambertMaterial({ color: 0x8d8078 })); u.position.set(s * (ROAD + 1.75), -1.12, -45); kerbs.push([u, s, 1.75]); scene.add(w, k, u);
  }
  const B = {
    rail: new Batch(M.railing(), 72), tower: new Batch(M.tower(), 5), lamp: new Batch(M.lamp(), 14), cable: new Batch(M.build([{ g: M.cyl(.035, .035, 1, 6), p: [0, 0, 0], c: 0xffffff }]), 260),
    car0: new Batch(M.car(0x3f86d8), 5), car1: new Batch(M.car(0xe9e1d2), 5), car2: new Batch(M.car(0x4b3f42, true), 5), bags: new Batch(M.sandbags(), 10), cone: new Batch(M.cone(), 26), barrier: new Batch(M.barrier(), 10), drum: new Batch(M.drum(), 8), rubble: new Batch(M.rubble(), 24),
    islet: new Batch(M.islet(), 8), boat: new Batch(M.boat(), 5),
  };
  Object.assign(B, {
    planter: new Batch(M.planter(), 12), flag0: new Batch(M.flag(0x2463e2), 8), flag1: new Batch(M.flag(0xe8372c), 8), tree: new Batch(M.tree(), 12), stall: new Batch(M.stall(), 12), spot: new Batch(M.spot(), 12),
    fan0: new Batch(M.crowd(() => M.fan(0xffc61a, 0x3a4a7a, 0xf0b48c, 0x5a3a22)), 14), fan1: new Batch(M.crowd(() => M.fan(0xe8505c, 0x4a4048, 0x8a5a3c, 0x1f1a1e)), 14), fan2: new Batch(M.crowd(() => M.fan(0x46b06a, 0x2f3a52, 0xd89a6c, 0xd8b060)), 14),
    balloon0: new Batch(M.balloon(0xe8372c, 0xfff3d8), 2), balloon1: new Batch(M.balloon(0x2463e2, 0xffc61a), 2), whale: new Batch(M.whale(), 2),
  });
  for (const k of ['planter', 'tree', 'stall', 'fan0', 'fan1', 'fan2']) B[k].shadow();
  for (const k of ['rail', 'lamp', 'car0', 'car1', 'car2', 'bags', 'cone', 'barrier', 'drum']) B[k].shadow();

  const seaU = { ns: { value: M.noise }, t: time, d: { value: 0 }, sea: { value: new T.Color() }, fogC: { value: new T.Color() }, glow: { value: new T.Color() } };
  const sea = new T.Mesh(new T.PlaneGeometry(320, 200).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: seaU,
    vertexShader: 'varying vec3 p; varying float dz; void main(){ p = (modelMatrix * vec4(position, 1.)).xyz; vec4 v = viewMatrix * vec4(p, 1.); dz = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `uniform sampler2D ns; uniform float t, d; uniform vec3 sea, fogC, glow; varying vec3 p; varying float dz;
      float wave(vec2 q){ return texture2D(ns, (q * .5 + t * .25) / 64.).r * .6 + texture2D(ns, (q * 1.25 - vec2(t * .35, t * .2)) / 64.).g * .4; }
      void main(){ vec2 q = vec2(p.x * .5, (p.z - d) * 1.1);
        float a = wave(q), dx = wave(q + vec2(.25, 0.)) - a, dy = wave(q + vec2(0., .25)) - a; vec3 N = normalize(vec3(-dx * 2.6, 1., -dy * 2.6)), V = normalize(cameraPosition - p);
        float fr = pow(1. - max(0., dot(N, V)), 3.);
        vec3 c = mix(sea * .5, sea * 1.15, smoothstep(.25, .75, a)); c = mix(c, fogC, fr * .75);
        float sp = pow(max(0., dot(reflect(-V, N), normalize(vec3(0., .42, -1.)))), 60.); c += glow * sp * .9;
        float foam = smoothstep(.62, .8, a) * smoothstep(.35, .8, texture2D(ns, q * 3. / 64.).b); c = mix(c, mix(sea, vec3(1.), .6), foam * .5);
        c = mix(c, fogC, smoothstep(34., 92., dz)); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` })); sea.position.set(0, -11, -50); scene.add(sea);

  /* ciel et ville en ruine */
  const skyC = document.createElement('canvas'); skyC.width = 2048; skyC.height = 1024; const skyT = new T.CanvasTexture(skyC); skyT.colorSpace = T.SRGBColorSpace;
  const sky = new T.Mesh(new T.PlaneGeometry(230, 115), new T.MeshBasicMaterial({ map: skyT, fog: false, depthWrite: false })); sky.position.set(0, 26, -96); sky.renderOrder = -2; scene.add(sky);
  function paintSky(t) {
    const c = skyC.getContext('2d'), W = 2048, hz = 744, R = seeded(7), g = c.createLinearGradient(0, 0, 0, hz); c.globalAlpha = 1;
    g.addColorStop(0, hex(t.top)); g.addColorStop(.94, hex(t.fog)); c.fillStyle = g; c.fillRect(0, 0, W, 1024); c.fillStyle = hex(t.fog); c.fillRect(0, hz, W, 280);
    const halo = c.createRadialGradient(1024, hz - 124, 60, 1024, hz - 124, 620); halo.addColorStop(0, hex(t.glow) + 'cc'); halo.addColorStop(.3, hex(t.glow) + '55'); halo.addColorStop(1, hex(t.glow) + '00'); c.fillStyle = halo; c.fillRect(0, 0, W, hz);
    c.fillStyle = hex(t.glow); c.beginPath(); c.arc(1024, hz - 124, 140, 0, 7); c.fill();
    if (t.night) { for (let i = 0; i < 260; i++) { c.globalAlpha = .3 + R() * .7; c.fillStyle = '#fff'; c.beginPath(); c.arc(R() * W, R() * 520, .8 + R() * 1.8, 0, 7); c.fill(); } c.globalAlpha = .13; c.fillStyle = '#7a83a8'; for (const [x, y, r] of [[970, 570, 26], [1070, 640, 38], [1040, 555, 15], [985, 665, 18]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
    for (let i = 0; i < 26; i++) { const x = R() * W, y = 90 + R() * 480, w = 70 + R() * 150; for (let k = 0; k < 16; k++) { const px = x + (R() - .5) * w * 2, r = (1 - Math.abs(px - x) / w) * 44 + 12, q = c.createRadialGradient(px, y - r * .3, 0, px, y - r * .3, r); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#ffffff00'); c.globalAlpha = .17; c.fillStyle = q; c.fillRect(px - r, y - r * 1.3, r * 2, r * 1.6); } }
    const mix = new T.Color();
    for (const [k, hh, lit] of [[.62, 190, 0], [.32, 130, .1], [0, 84, .22]]) {
      const col = hex(mix.set(t.city).lerp(new T.Color(t.fog), k).getHex());
      for (let x = -20; x < W;) {
        const w = 26 + R() * 62, h = 26 + R() * hh; c.globalAlpha = 1; c.fillStyle = col; c.beginPath(); c.moveTo(x, hz + 4); c.lineTo(x, hz - h);
        if (R() < .4) { c.lineTo(x + w * .3, hz - h + 9); c.lineTo(x + w * .45, hz - h - 7); c.lineTo(x + w * .7, hz - h + 20); c.lineTo(x + w, hz - h + 12); } else if (R() < .4) { c.lineTo(x + w * .2, hz - h); c.lineTo(x + w * .2, hz - h - 14); c.lineTo(x + w * .8, hz - h - 14); c.lineTo(x + w * .8, hz - h); c.lineTo(x + w, hz - h); } else c.lineTo(x + w, hz - h);
        c.lineTo(x + w, hz + 4); c.fill(); if (R() < .3) c.fillRect(x + w / 2, hz - h - 36, 3, 36);
        for (let wy = hz - h + 26; wy < hz - 6; wy += 11) for (let wx = x + 6; wx < x + w - 7; wx += 10) { const on = R() < lit; c.globalAlpha = on ? .95 : .16; c.fillStyle = on ? hex(t.glow) : '#1b1530'; c.fillRect(wx, wy, 5, 6); }
        x += w + R() * 12;
      }
    }
    for (const x of [380, 1390, 1800]) for (let i = 0; i < 26; i++) { const r = 12 + i * 3.6, px = x + i * 6 + (R() - .5) * 20, y = hz - 110 - i * 17, q = c.createRadialGradient(px, y, 0, px, y, r); q.addColorStop(0, '#2a1e30'); q.addColorStop(1, '#2a1e3000'); c.globalAlpha = .3 * (1 - i / 26); c.fillStyle = q; c.fillRect(px - r, y - r, r * 2, r * 2); }
    c.globalAlpha = 1; const f = c.createLinearGradient(0, hz - 60, 0, hz); f.addColorStop(0, hex(t.fog) + '00'); f.addColorStop(1, hex(t.fog)); c.fillStyle = f; c.fillRect(0, hz - 60, W, 66); skyT.needsUpdate = true;
  }

  // Passage de deux à trois voies : la route s'élargit et son marquage est repeint, toujours depuis le menu.
  function lanes() {
    road.scale.x = ROAD * 2 + .6; for (const [m, s, x] of kerbs) m.position.x = s * (ROAD + x); if (laid === LANES) return; laid = LANES;
    for (const [t, b] of [[roadTex, false], [bump, true]]) { paintRoad(t.image.getContext('2d'), t.image.width, t.image.height, b); t.needsUpdate = true; }
  }
  /* La fête : chaque bon panneau relève un élément de plus (dépliage depuis le sol) et fait sauter les autres,
     en une vague qui part de l'escouade vers l'horizon. Tout reste hors de la route. */
  const on = new Uint8Array(N), since = new Float32Array(N).fill(9); let level = 0, hop = 9, joy = false, still = false;
  const wave = z => Math.max(0, 6 - z) * .017;
  const grown = (k, z) => { const t = since[k] - wave(z); return on[k] ? still ? 1 : spring(t / .75) : t < 0 ? 1 : Math.max(0, 1 - (t / .3) ** 2); };
  const jolt = z => { const t = (hop - wave(z)) / .5; return still || t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI); };
  const starts = (k, z, dt) => { const t = since[k] - wave(z); return on[k] && t >= 0 && t < dt; };
  function feast(dist, dt, each, EDGE, steelLight) {
    for (let k = 0; k < N; k++) since[k] += dt; hop += dt; const now = time.value;
    each(2.5, 1.2, 62, 5, (i, z) => { const n = ((i % N) + N) % N; if (n >= level) return; const h = jolt(z); for (const s of SIDES) glow.add(s * EDGE, 1.5 + h * .3, z, (.95 + Math.sin(now * 5 + i) * .15) * (1 + h), BULBS[n % 4], .95); });
    each(5.5, 3, 72, 8, (i, z) => { for (const s of SIDES) {
      const p = kindAt(i, s), k = PLACES[p], e = grown(k, z); if (e < .02) continue;
      const x = s * (ROAD + 1.15), h = jolt(z), sy = e * (1 + h * .22), sx = Math.min(1, e * 1.4) * (1 - h * .08), rx = e < 1 ? -1.45 * (1 - e) : 0, y = .17;
      if (starts(k, z, dt)) for (let j = 0; j < 4; j++) glow.emit(x, .6, z, { vx: Math.random() * 3 - 1.5, vy: 2 + Math.random() * 3, vz: Math.random() * 2, life: .6, s0: .7, s1: .1, c: BULBS[(i + j) & 3], a: 1 });
      if (k === 0) B.planter.add(x, y, z, sx, sy, sx, 0, 1, 1, 1, 0, 0, rx);
      else if (k === 1) B[i & 1 ? 'flag1' : 'flag0'].add(x + s * .25, y, z, sx, sy, sx, (s < 0 ? Math.PI : 0) + Math.sin(now * 2.4 + i) * .3, 1, 1, 1, 0, 0, rx);
      else if (k === 4) B.tree.add(x, y, z, sx, sy, sx, i, T0.tree[0], T0.tree[1], T0.tree[2], 0, 0, rx, Math.sin(now * 1.6 + i) * .03);
      else if (k === 5) B.stall.add(x, y, z, sx, sy, sx, -s * .55, 1, 1, 1, 0, 0, rx);
      else if (k === 7) { B.spot.add(x, y, z, sx, sy, sx, 0, 1, 1, 1, 0, 0, rx); const a = Math.sin(now * .9 + i) * .22 + s * .28; for (let j = 0; j < 7; j++) glow.add(x + Math.sin(a) * j * 1.15, 1.2 + j * 1.1, z - j * .25, (.7 + j * .3) * e, 0xfff0b8, .7 - j * .07); }
      else for (let j = 0; j < CROWD; j++) { const q = i * 3 + j, up = Math.abs(Math.sin(now * (joy ? 9 : 5.5) + q * 1.7)) * (joy ? .5 : .16) + h * .6; B['fan' + (q % 3 + 3) % 3].add(x + s * (j - 1) * .3, y + up * e, z + (j - 1) * .75, sx, sy, sx, -s * .9 + Math.sin(q) * .3, 1, 1, 1, 0, 0, rx, Math.sin(now * 6 + q) * .08); }
    } });
    const b = grown(3, -12); if (b > .01) for (const s of SIDES) { const z = -40 + s * 5; B[s < 0 ? 'balloon0' : 'balloon1'].add(s * (13 + Math.sin(now * .3 + s) * 1.2), -14 + b * 14.5 + Math.sin(now * .9 + s) * .5 + jolt(z) * 1.2, z, 1, 1, 1, now * .15, steelLight, steelLight, steelLight, 0, 0, 0, Math.sin(now * .8 + s) * .05); }
    if (on[6]) for (const s of SIDES) { const c = 4.6, t = now + (s > 0 ? c / 2 : 0), u = (t % c) / 1.9; if (since[6] < t % c || u > 1) continue; const x = s * (EDGE + 4.6), z = -30; B.whale.add(x, -13.5 + Math.sin(u * Math.PI) * 11, z + (u - .5) * -9, 1, 1, 1, 0, 1, 1, 1, 0, 0, (.5 - u) * 2.1, 0);
      if (u < .12 || u > .88) for (let j = 0; j < 2; j++) smoke.emit(x + Math.random() * 3 - 1.5, -10.5, z + (u < .5 ? 4.5 : -4.5), { vx: Math.random() * 4 - 2, vy: 5 + Math.random() * 4, life: .7, s0: .6, s1: 2.2, c: 0xffffff, a: .7 }); }
  }
  let T0 = null;
  return {
    // n : éléments levés (0 à 8) ; bond : les éléments déjà là sautent ; fete : la foule exulte
    party(n, bond, fete, calm) { n = Math.max(0, Math.min(N, n)); level = n; joy = fete; still = calm; if (bond) hop = 0; for (let k = 0; k < N; k++) if (on[k] !== +(k < n)) { on[k] = +(k < n); since[k] = 0; } },
    settle(n) { level = n; joy = false; hop = 9; for (let k = 0; k < N; k++) { on[k] = +(k < n); since[k] = 9; } },
    lanes,
    theme(t) { if (T0 === t) return; T0 = t; road.material.color.set(t.road).multiplyScalar(2.2); slab.color.set(t.road).lerp(new T.Color(0xffffff), .45).multiplyScalar(1.15); steel.set(t.steel); seaU.sea.value.set(t.sea); seaU.fogC.value.set(t.fog); seaU.glow.value.set(t.glow); paintSky(t); },
    draw(dist, detail, dt) {
      roadTex.offset.y = bump.offset.y = dist / 20 % 1; slabTex.offset.y = dist / 2 % 1; seaU.d.value = dist;
      for (const k in B) B[k].start(); const EDGE = edge(), wide = EDGE / 6.35;
      const { r, g, b } = steel, each = (sp, off, far, near, f) => { for (let i = Math.ceil((dist - near - off) / sp); i * sp + off < dist + far; i++) f(i, dist - i * sp - off); };
      each(2.5, 0, 82, 9, (i, z) => { for (const s of SIDES) B.rail.add(s * EDGE, .15, z, 1, 1, 1, 0, r, g, b); });
      each(48, 22, 100, 14, (i, z) => { B.tower.add(0, 0, z, wide, 1, 1, 0, r, g, b); if (Math.sin(time.value * 3) > 0) for (const s of SIDES) glow.add(s * 7.5 * wide, 27.8, z, 2.6, 0xff3020, .8); });
      const high = w => { const u = ((w - 22) % 48 + 48) % 48 / 48; return 2.3 + (2 * u - 1) ** 2 * 22; };
      each(3, 0, 78, 9, (i, z) => { const h = high(i * 3), k = high(i * 3 - 3), len = Math.hypot(3, h - k); for (const s of SIDES) { const x = s * (EDGE + .45); B.cable.add(x, h / 2, z, 1, h, 1, 0, r, g, b); B.cable.add(x, (h + k) / 2, z + 1.5, 4.4, len + .12, 4.4, 0, r, g, b, 0, 0, Math.atan2(3, k - h)); B.cable.add(x, h, z, 6.5, .3, 6.5, 0, r * .7, g * .7, b * .7); } });
      each(16, 7, 78, 8, (i, z) => { const s = i % 2 ? 1 : -1, x = s * (EDGE - .35), ok = hash(i, 9) > .25 && (hash(i, 8) > .3 || Math.sin(time.value * 23 + i) > -.3); B.lamp.add(x, .17, z, 1, 1, 1, s > 0 ? Math.PI : 0); if (ok) { glow.add(x - s * 1.2, 5.42, z, 1.9, 0xffdf9a, .9); if (T0.night) glow.add(x - s * 1.2, 3.5, z, 6, 0xffd58a, .22); } });
      feast(dist, dt, each, EDGE, T0.night ? .8 : 1);
      if (!detail) return;
      // accessoires de trottoir, toujours les mêmes à un endroit donné du pont
      each(5.5, 3, 72, 8, (i, z) => { for (const s of SIDES) {
        const taken = grown(PLACES[kindAt(i, s)], z); if (taken > .5) continue;          // l'épave s'efface quand la fête prend sa place
        const k = hash(i, s), x = s * (ROAD + 1.15), a = hash(i, s + 5) * .7 - .35, y = .17;
        if (k < .16) B['car' + Math.floor(hash(i, 3) * 3)].add(x + s * .02, y - .1, z, .8, .8, .8, a * .5 + (s > 0 ? 0 : Math.PI), 1, 1, 1);
        else if (k < .28) B.bags.add(x - s * .2, y, z, 1, 1, 1, a); else if (k < .40) B.barrier.add(x - s * .35, y, z, 1, 1, 1, a);
        else if (k < .50) { B.drum.add(x, y, z); glow.add(x, 1.25, z, 2 + Math.sin(time.value * 13 + i) * .3, 0xff8a2a, .8); if (Math.random() < .12) { glow.emit(x + Math.random() * .3 - .15, .9, z, { vy: 1.7, life: .55, s0: .6, s1: .15, c: 0xffb03a, a: .9 }); if (Math.random() < .5) smoke.emit(x, 1.4, z, { vy: 1.5, vx: .3, life: 1.6, s0: .4, s1: 1.5, c: 0x4a4048, a: .3 }); } }
        else if (k < .66) for (let j = 0; j < 3; j++) B.cone.add(x - s * .55, y, z + j * 1.1, 1, 1, 1, j, 1, 1, 1, 0, 0, j === 1 && hash(i, 7) < .5 ? 1.4 : 0);
        else if (k < .85) B.rubble.add(x + a, y, z, 1.4, 1.4, 1.4, k * 40);
      } });
      each(31, 5, 90, 0, (i, z) => { const s = hash(i, 2) < .5 ? -1 : 1, x = s * (17 + hash(i, 4) * 22); if (hash(i, 6) < .62) B.islet.add(x, -11.4, z, 1, 1, 1, hash(i) * 6); else B.boat.add(x * .8, -11 + Math.sin(time.value + i) * .15, z, 1, 1, 1, hash(i) * 6, 1, 1, 1, 0, 0, Math.sin(time.value * .8 + i) * .06, .2); });
    },
    end() { for (const k in B) B[k].end(); }, B,
  };
}
