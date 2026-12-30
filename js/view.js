// Affichage 3D : lit l'état de la partie et le dessine, sans jamais le modifier.
import * as T from '../vendor/three.module.min.js';
import * as M from './models.js';
import { slot, radius, gateGood, gateText } from './sim.js';
import { ROAD, MAX_SHOWN, WEAPONS, ZOMBIES, bossFor, isBig, themeFor } from './data.js';

const time = { value: 0 }, dummy = new T.Object3D(), col = new T.Color();
const FONT = 'Bungee, Impact, sans-serif', FONT2 = '"Barlow Condensed", sans-serif-condensed, sans-serif';

export function createView(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .5, 130);
  scene.fog = new T.Fog(0xffffff, 34, 74); scene.background = new T.Color();
  const hemi = new T.HemisphereLight(0xffffff, 0x888888, 2.1), sun = new T.DirectionalLight(0xffffff, 2.4);
  sun.position.set(-6, 12, 7); scene.add(hemi, sun);
  const mat = M.material(time);

  // Un lot d'objets identiques dessinés en une fois
  class Batch {
    constructor(geo, max, material = mat, anim = true) {
      this.mesh = new T.InstancedMesh(geo, material, max); this.max = max; this.i = 0;
      this.mesh.frustumCulled = false; this.mesh.count = 0;
      if (anim) { this.ph = new T.InstancedBufferAttribute(new Float32Array(max * 2), 2); geo.setAttribute('phase', this.ph); }
      this.mesh.setColorAt(0, col.set(1, 1, 1)); scene.add(this.mesh);
    }
    start() { this.i = 0; }
    add(x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, r = 1, g = 1, b = 1, phase = 0, speed = 0, rx = 0, rz = 0) {
      if (this.i >= this.max) return;
      dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sz); dummy.rotation.set(rx, ry, rz); dummy.updateMatrix();
      this.mesh.setMatrixAt(this.i, dummy.matrix); this.mesh.setColorAt(this.i, col.setRGB(r, g, b));
      if (this.ph) this.ph.setXY(this.i, phase, speed);
      this.i++;
    }
    end() { this.mesh.count = this.i; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; if (this.ph) this.ph.needsUpdate = true; }
  }
  const flat = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
  const disc = new T.CircleGeometry(.5, 18).rotateX(-Math.PI / 2);
  const B = {
    shadow: new Batch(disc, 420, flat(0x2a1830, { transparent: true, opacity: .3, depthWrite: false }), false),
    soldier: new Batch(M.soldier(), MAX_SHOWN), walker: new Batch(M.zombie(), 260),
    runner: new Batch(M.zombie({ skin: 0xa8c85a, shirt: 0xe2572b, pants: 0x3a5a86, fat: .85, hair: 0x1f1a18 }), 90),
    brute: new Batch(M.zombie({ skin: 0x5f9a52, shirt: 0x3d4f78, pants: 0x33303f, fat: 1.65, arms: 1.9 }), 16),
    crate: new Batch(M.crate(), 6), barrel: new Batch(M.barrel(), 10),
    bullet: new Batch(new T.BoxGeometry(.09, .09, .9), 700, flat(0xfff0a0), false),
    rocket: new Batch(new T.CylinderGeometry(.05, .13, .6, 8).rotateX(-Math.PI / 2), 200, flat(0xff6a2a), false),
    bit: new Batch(new T.BoxGeometry(.16, .16, .16), 500, new T.MeshLambertMaterial(), false),
    acid: new Batch(M.ball(.4), 16, flat(0xd4ea4e), false), bomb: new Batch(M.ball(.35), 16, flat(0x2b2f3d), false),
  };
  B.coin = new Batch(M.cyl(.2, .2, .07, 16).rotateX(Math.PI / 2), 64, new T.MeshLambertMaterial({ color: 0xffc61a, emissive: 0x7a4a00 }), false);
  B.flash = new Batch(new T.OctahedronGeometry(.17), 40, flat(0xffe98a, { transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }), false);
  B.shadow.mesh.renderOrder = 1;
  const guns = M.gun.map(g => new Batch(g(), MAX_SHOWN + 8));
  const bossB = Object.fromEntries(Object.entries(M.bosses).map(([k, f]) => [k, new Batch(f(), 1)]));

  /* ---- décor ---- */
  const roadTex = canvasTex(256, 1024, (c, w, h) => {
    c.fillStyle = '#b9b2ae'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '60,40,60' : '255,255,255'},${Math.random() * .1})`; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 9, 2 + Math.random() * 9); }
    c.strokeStyle = 'rgba(70,45,60,.35)'; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) { let x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) c.lineTo(x += Math.random() * 30 - 15, y += Math.random() * 26); c.stroke(); }
    c.fillStyle = 'rgba(70,45,60,.28)'; c.fillRect(0, 0, w, 5); c.fillRect(0, h / 2, w, 5);
    c.fillStyle = '#fffdf2'; for (let y = 40; y < h; y += 256) c.fillRect(w / 2 - 5, y, 10, 130);
    c.fillStyle = '#ffd23a'; c.fillRect(12, 0, 6, h); c.fillRect(w - 18, 0, 6, h);
  });
  roadTex.wrapT = T.RepeatWrapping; roadTex.repeat.y = 6;
  const road = new T.Mesh(new T.PlaneGeometry(ROAD * 2 + .6, 120).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: roadTex })); road.position.z = -45;
  const seaU = { t: time, d: { value: 0 }, sea: { value: new T.Color() }, fogC: { value: new T.Color() }, glow: { value: new T.Color() } };
  const sea = new T.Mesh(new T.PlaneGeometry(300, 200).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: seaU,
    vertexShader: 'varying vec3 p; varying float dz; void main(){ p = (modelMatrix * vec4(position, 1.)).xyz; vec4 v = viewMatrix * vec4(p, 1.); dz = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `uniform float t, d; uniform vec3 sea, fogC, glow; varying vec3 p; varying float dz;
      void main(){ vec2 q = vec2(p.x * .32, (p.z - d * .7) * 1.05);
        q += .45 * vec2(sin(q.y * 1.3 + t * .9), cos(q.x * 1.1 - t * .7));
        float a = sin(q.x * 1.2 + t * .6) + sin(q.y * 2.1 - t * .9) + sin((q.x + q.y) * 1.6 + t * .5);
        vec3 c = mix(sea * .72, sea * 1.18, smoothstep(-1.6, 1.8, a));
        float path = exp(-abs(p.x) * .045);
        float crest = smoothstep(1.35, 1.6, a) * (1. - smoothstep(1.75, 2.2, a));
        c = mix(c, glow, crest * (.16 + .5 * path));
        c = mix(c, fogC, smoothstep(30., 88., dz));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` })); sea.position.set(0, -11, -50);
  // ciel : dégradé, astre, nuages et silhouette de ville au bout du pont
  const skyC = document.createElement('canvas'); skyC.width = 1024; skyC.height = 512; const skyT = new T.CanvasTexture(skyC); skyT.colorSpace = T.SRGBColorSpace;
  const sky = new T.Mesh(new T.PlaneGeometry(230, 115), new T.MeshBasicMaterial({ map: skyT, fog: false, depthWrite: false })); sky.position.set(0, 26, -96); sky.renderOrder = -2; scene.add(sky);
  function paintSky(t) {
    const c = skyC.getContext('2d'), hex = n => '#' + n.toString(16).padStart(6, '0'), hz = 372, g = c.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, hex(t.top)); g.addColorStop(.92, hex(t.fog)); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); c.fillStyle = hex(t.fog); c.fillRect(0, hz, 1024, 140);
    for (const [r, a] of [[150, .16], [108, .24], [74, 1]]) { c.globalAlpha = a; c.fillStyle = hex(t.glow); c.beginPath(); c.arc(512, hz - 62, r, 0, 7); c.fill(); }
    let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 16; i++) { const x = R() * 1024, y = 60 + R() * 230, w = 40 + R() * 80; c.globalAlpha = .28; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - w, y, w * 2, 9, 5); c.roundRect(x - w * .55, y - 9, w * 1.2, 10, 5); c.fill(); }
    c.fillStyle = hex(t.city);
    for (const [al, hh] of [[.4, 74], [.85, 44]]) { c.globalAlpha = al; for (let x = 0; x < 1024;) { const w = 12 + R() * 28, h = 14 + R() * hh; c.fillRect(x, hz - h, w, h + 2); if (R() < .3) c.fillRect(x + w / 2 - 1, hz - h - 14, 2, 14); x += w + R() * 5; } }
    c.globalAlpha = 1; const f = c.createLinearGradient(0, hz - 40, 0, hz); f.addColorStop(0, hex(t.fog) + '00'); f.addColorStop(1, hex(t.fog)); c.fillStyle = f; c.fillRect(0, hz - 40, 1024, 42);
    skyT.needsUpdate = true;
  }
  // particules d'ambiance : braises, lucioles, neige ou spores selon le pont
  const MN = 90, moteP = new Float32Array(MN * 3).map((_, i) => i % 3 === 0 ? Math.random() * 26 - 13 : i % 3 === 1 ? Math.random() * 11 : Math.random() * 46 - 38);
  const moteG = new T.BufferGeometry(); moteG.setAttribute('position', new T.BufferAttribute(moteP, 3));
  const motes = new T.Points(moteG, new T.PointsMaterial({ size: .16, map: canvasTex(32, 32, c => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(.2, '#fff'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }), transparent: true, depthWrite: false, opacity: .9 })); motes.frustumCulled = false; scene.add(motes); let moteDir = 1;
  scene.add(road, sea);
  const steel = new T.MeshLambertMaterial(), side = new T.MeshLambertMaterial({ color: 0xe9e2d6 });
  for (const s of [-1, 1]) { const k = new T.Mesh(M.box(.5, .5, 120), side); k.position.set(s * (ROAD + .5), .1, -45); const r = new T.Mesh(M.box(.14, .14, 120), steel); r.position.set(s * (ROAD + .5), 1.1, -45); const u = new T.Mesh(M.box(.9, 2.2, 120), steel); u.position.set(s * (ROAD + .3), -1.3, -45); scene.add(k, r, u); }
  const posts = new Batch(M.box(.14, 1, .14), 100, steel, false);
  const cables = new Batch(M.box(.07, 1, .07), 160, steel, false), towers = new Batch(M.box(1, 1, 1), 24, steel, false);

  /* ---- panneaux de bonus ---- */
  const gates = new Map(), labels = new Map();
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  function fit(c, text, max, size, font) { do c.font = `${size}px ${font}`; while (c.measureText(text).width > max && (size -= 4) > 16); }
  function drawGate(c, w, h, g) {
    const good = gateGood(g), [big, small] = gateText(g), special = 'gun dmg rate'.includes(g.kind);
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, w, h, 26); c.fill();
    c.fillStyle = !good ? '#d3222f' : special ? '#e07a00' : '#0b57d8'; c.beginPath(); c.roundRect(9, 9, w - 18, h - 18, 19); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (big) { fit(c, big, w - 50, 112, FONT); c.fillText(big, w / 2, h * .42); c.font = `800 44px ${FONT2}`; c.fillText(small, w / 2, h * .81); }
    else { fit(c, small, w - 44, 54, FONT); c.fillText(small, w / 2, h * .8); }
  }
  const panelGeo = new T.PlaneGeometry(ROAD - .3, 2.15), postGeo = M.box(.16, 3.1, .16), beamGeo = M.box(ROAD - .1, .14, .16);
  const white = new T.MeshLambertMaterial({ color: 0xf4efe6 });
  function gateObj(g) {
    const o = new T.Group(), tex = canvasTex(384, 192, (c, w, h) => drawGate(c, w, h, g));
    const p = new T.Mesh(panelGeo, new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: .93, side: T.DoubleSide, fog: false })); p.position.y = 1.85; o.add(p);
    for (const s of [-1, 1]) { const q = new T.Mesh(postGeo, white); q.position.set(s * (ROAD / 2 - .12), 1.5, -.1); o.add(q); }
    const b = new T.Mesh(beamGeo, white); b.position.set(0, 3.05, -.1); o.add(b);
    o.userData = { tex, p }; scene.add(o); return o;
  }
  function drop(o) { scene.remove(o); o.traverse(m => { if (m.material?.map) { m.material.map.dispose(); m.material.dispose(); } }); }
  function label(key, text, color = '#fff', size = 1) {      // petit texte flottant
    let s = labels.get(key);
    if (!s) { s = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(256, 96, () => { }), depthTest: false, fog: false })); s.renderOrder = 9; labels.set(key, s); scene.add(s); }
    if (s.userData.text !== text) { s.userData.text = text; const t = s.material.map, c = t.image.getContext('2d'); c.clearRect(0, 0, 256, 96); c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, text, 236, 68, FONT); c.lineWidth = 13; c.lineJoin = 'round'; c.strokeStyle = '#1b1530'; c.strokeText(text, 128, 50); c.fillStyle = color; c.fillText(text, 128, 50); t.needsUpdate = true; }
    s.scale.set(2.7 * size, 1.01 * size, 1); s.userData.live = true; return s;
  }

  /* ---- icônes de bonus à ramasser ---- */
  const itemTex = {}, itemObjs = new Map();
  const shapes = {
    rage: ['#e8372c', c => { c.moveTo(74, 18); c.lineTo(36, 72); c.lineTo(62, 72); c.lineTo(52, 112); c.lineTo(94, 54); c.lineTo(67, 54); c.closePath(); }],
    shield: ['#0b57d8', c => { c.moveTo(64, 20); c.lineTo(100, 34); c.quadraticCurveTo(100, 88, 64, 110); c.quadraticCurveTo(28, 88, 28, 34); c.closePath(); }],
    strike: ['#2b2f3d', c => { c.moveTo(64, 14); c.lineTo(80, 40); c.lineTo(80, 78); c.lineTo(98, 100); c.lineTo(30, 100); c.lineTo(48, 78); c.lineTo(48, 40); c.closePath(); }],
    cash: ['#e39a00', c => { c.arc(64, 64, 36, 0, 7); c.moveTo(84, 64); c.arc(64, 64, 20, 0, 7, true); }],
  };
  for (const k in shapes) itemTex[k] = canvasTex(128, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = shapes[k][0]; c.beginPath(); c.arc(64, 64, 55, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); shapes[k][1](c); c.fill(); });

  /* ---- effets ---- */
  const bits = [], booms = [], marks = new Map();
  const spray = (x, y, z, n, c, p = 1) => { col.set(c); for (let i = 0; i < n && bits.length < 480; i++) bits.push({ x, y, z, vx: (Math.random() - .5) * 7 * p, vy: 2 + Math.random() * 5 * p, vz: (Math.random() - .5) * 7 * p, t: .5 + Math.random() * .4, s: .6 + Math.random() * .9, r: col.r, g: col.g, b: col.b }); };
  const boomGeo = M.ball(1, 16, 10), boomPool = Array.from({ length: 14 }, () => { const m = new T.Mesh(boomGeo, flat(0xffa52e, { transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  const boom = (x, z, r, c = 0xffa52e) => { const m = boomPool.find(m => !m.visible) || boomPool[0]; m.visible = true; m.position.set(x, .5, z); m.material.color.set(c); m.userData = { t: 0, r }; };
  const shieldM = new T.Mesh(M.ball(1, 24, 14), flat(0x6fb4ff, { transparent: true, opacity: .28, depthWrite: false })); scene.add(shieldM);
  let shake = 0, lunge = 0, lean = 0, lastX = 0, bossFall = null; const pop = [], bodies = [], coins = [];

  function fx(e) {
    if (e.k === 'zdie') {
      if (bodies.length < 70) bodies.push({ x: e.x, z: e.z, type: e.type, t: 0, a: Math.random() * 1.4 - .7, v: e.how ? 5 : 2.4, spin: e.how ? Math.random() * 6 - 3 : 0 });
      for (let i = 0; i < (e.big ? 5 : 1) && coins.length < 60; i++) coins.push({ x: e.x, y: .8, z: e.z, vx: Math.random() * 4 - 2, vy: 5 + Math.random() * 2, t: 0 });
      spray(e.x, .7, e.z, e.big ? 22 : e.how === 'boom' ? 4 : 6, 0x8fc44a, e.big ? 1.4 : 1); if (e.big) shake = Math.max(shake, .2); }
    if (e.k === 'sdie') { spray(e.x, .8, e.z, Math.min(26, 5 * e.n), 0x2f6ff0); shake = Math.max(shake, .12 + Math.min(.4, e.n * .03)); }
    if (e.k === 'block') spray(e.x, .9, e.z, 5, 0x9fd0ff);
    if (e.k === 'hit' && Math.random() < .35) spray(e.x, .8, e.z, 1, 0xffe08a, .6);
    if (e.k === 'boom') { boom(e.x, e.z, e.r); if (e.r > 2.5) { shake = Math.max(shake, .35); spray(e.x, .5, e.z, 14, 0xff8a2a, 1.5); } }
    if (e.k === 'slam') { shake = .6; for (let i = 0; i < 4; i++) spray(e.x + (Math.random() - .5) * 3, .2, e.z - i * 2, 9, 0xcbb9a8, 1.3); }
    if (e.k === 'splat') { boom(e.x, e.z, 1.4, 0xd4ea4e); spray(e.x, .3, e.z, 12, 0xd4ea4e); }
    if (e.k === 'loot') { spray(e.x, .8, e.z, 26, 0xc07a3a, 1.4); spray(e.x, 1.2, e.z, 12, 0xffd23a, 1.2); }
    if (e.k === 'crash') { spray(e.x, .8, e.z, 24, 0xc07a3a, 1.4); shake = .45; }
    if (e.k === 'gate') { spray(0, 1, -.5, e.good ? 12 : 6, e.good ? 0xffffff : 0xd3222f); lunge = 1; }
    if (e.k === 'bossdie') { bossFall = { ...e, t: 0 }; for (let i = 0; i < 5; i++) boom(e.x + (Math.random() - .5) * 3, e.z + (Math.random() - .5) * 2, 2 + Math.random() * 2); spray(e.x, 2, e.z, 90, 0x8fc44a, 2.4); spray(e.x, 2, e.z, 70, 0xffd23a, 2.6); shake = .9; }
  }

  function theme(level) {
    const t = themeFor(level);
    scene.fog.color.set(t.fog); scene.background.set(t.fog); seaU.sea.value.set(t.sea); seaU.fogC.value.set(t.fog); seaU.glow.value.set(t.glow); paintSky(t); motes.material.color.set(t.mote); moteDir = t.name.includes('Givre') ? -1.6 : 1; road.material.color.set(t.road).multiplyScalar(1.75); steel.color.set(t.steel);
    hemi.color.set(t.sky); hemi.groundColor.set(t.ground); sun.color.set(t.sun);
  }
  function reset(level) { theme(level); for (const m of [gates, itemObjs, labels, marks]) { m.forEach(drop); m.clear(); } bits.length = bodies.length = coins.length = pop.length = 0; bossFall = null; boomPool.forEach(b => b.visible = false); shake = 0; }

  let W = 0, H = 0, ratio = Math.min(devicePixelRatio || 1, 2);
  function resize() { W = innerWidth; H = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); cam.aspect = W / Math.max(1, H); const h = 2 * Math.atan(5.75 / 17.5); cam.fov = Math.min(84, Math.max(54, T.MathUtils.radToDeg(2 * Math.atan(Math.tan(h / 2) / cam.aspect)))); cam.updateProjectionMatrix(); }
  let slow = 0;
  function quality(dt) { slow = dt > .03 ? slow + dt : Math.max(0, slow - dt * .5); if (slow > 2.5 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); } }

  function draw(G, dt, menu) {
    time.value += dt;
    for (const k in B) B[k].start(); for (const g of guns) g.start(); for (const k in bossB) bossB[k].start();
    for (const b of [posts, cables, towers]) b.start();
    labels.forEach(l => l.userData.live = false);
    const dist = G.dist, moving = G.phase === 'run' && !menu;

    // décor qui défile
    roadTex.offset.y = (dist / 20) % 1; seaU.d.value = dist;
    for (let i = 0; i < MN; i++) { const k = i * 3; moteP[k] += Math.sin(time.value + i) * dt * .5; moteP[k + 1] += moteDir * dt * (.5 + i % 5 * .2); moteP[k + 2] += (moving ? 6 : .3) * dt; if (moteP[k + 1] > 11) moteP[k + 1] = 0; if (moteP[k + 1] < 0) moteP[k + 1] = 11; if (moteP[k + 2] > 9) moteP[k + 2] -= 46; }
    moteG.attributes.position.needsUpdate = true;
    for (let i = 0; i < 40; i++) { const z = 10 - i * 2.5 + dist % 2.5; for (const s of [-1, 1]) posts.add(s * (ROAD + .5), .6, z); }
    for (let i = -1; i < 3; i++) {
      const z = 2 - i * 48 + (dist + 20) % 48 - 24;
      for (const s of [-1, 1]) towers.add(s * 6.7, 4, z, 1.1, 32, 1.6);
      towers.add(0, 15, z, 14, 1.5, 1.2); towers.add(0, 19, z, 14, 1.1, 1.1);
    }
    for (let i = 0; i < 24; i++) { const z = 6 - i * 4 + dist % 4, u = (((z - (dist + 20) % 48 - 2 + 24) % 48) + 48) % 48 / 48, h = 2.2 + (2 * u - 1) ** 2 * 15; for (const s of [-1, 1]) cables.add(s * 6.1, h / 2 - .2, z, 1, h, 1);
      const u2 = u - 4 / 48, h2 = 2.2 + (2 * (u2 < 0 ? 0 : u2) - 1) ** 2 * 15, len = Math.hypot(4, h - h2); for (const s of [-1, 1]) cables.add(s * 6.1, (h + h2) / 2 - .2, z - 2, 3.4, len + .1, 3.4, 0, 1, 1, 1, 0, 0, Math.atan2(4, h - h2)); }

    // escouade
    const shown = Math.min(G.n, MAX_SHOWN); pop.length = Math.min(pop.length, shown); if (menu) pop.fill(1);
    lean += (Math.max(-.5, Math.min(.5, (G.x - lastX) / Math.max(dt, .008) * .035)) - lean) * Math.min(1, dt * 10); lastX = G.x;
    const spd = moving ? 11 : G.phase === 'boss' ? 7 : 0, gw = guns[G.weapon] || guns[0];
    for (let i = 0; i < shown; i++) {
      const born = pop[i] = Math.min(1, (pop[i] || 0) + dt * 5), sc = born < 1 ? born * (1 + Math.sin(born * Math.PI) * .7) : 1;
      const [sx, sz] = slot(i), x = Math.max(-ROAD + .15, Math.min(ROAD - .15, G.x + sx)), win = G.phase === 'won' ? Math.abs(Math.sin(time.value * 7 + i)) * .5 : 0;
      const e = G.rage > 0 ? 1.7 : 1;
      B.soldier.add(x, win, sz, sc, sc, sc, menu ? Math.sin(time.value * .6 + i) * .12 : -lean, e, G.rage > 0 ? .85 : 1, G.rage > 0 ? .8 : 1, i * 1.7, spd, 0, -lean * .5);
      const kick = G.phase !== 'won' && !menu ? Math.max(0, Math.sin(time.value * 30 + i * 2)) * .06 : 0;
      gw.add(x + .04 * sc, .74 * sc + win, sz - .42 * sc + kick, sc, sc, sc, -lean);
      B.shadow.add(x + .1, .02, sz - .06, .72, 1, .62);
    }
    if (G.n > 0 && !menu) { const l = label('n', String(G.n)); l.position.set(G.x, 2.5, -radius(G) - .1); }
    shieldM.visible = G.shield > 0 && (G.shield > 1.5 || Math.sin(time.value * 25) > 0); if (shieldM.visible) { const r = radius(G) + .75; shieldM.position.set(G.x, .4, 0); shieldM.scale.set(r, r * .7, r * 1.1); }

    // zombies
    for (const z of G.zombies) {
      const s = ZOMBIES[z.type].scale, f = 1 + z.flash * 1.6;
      B[z.type].add(z.x, 0, z.z, s, s, s, (G.x - z.x) * .06, f, f, f, z.ph, z.type === 'runner' ? 13 : z.type === 'brute' ? 4 : 6);
      if (z.z > -45) B.shadow.add(z.x + .1 * s, .02, z.z - .06, .75 * s, 1, .65 * s);
      if (z.type === 'brute' && z.z > -34) label(z, String(Math.ceil(z.hp)), '#ffe08a', .8).position.set(z.x, 2.9, z.z);
    }
    for (const c of G.crates) {
      const f = 1 + c.flash * .8, j = c.flash * Math.sin(time.value * 60) * .05; B.crate.add(c.x + j, 0, c.z, 1, 1, 1, 0, f, f, f);
      if (c.gun >= 0) guns[c.gun].add(c.x, 2.35 + Math.sin(time.value * 3) * .12, c.z, 2.5, 2.5, 2.5, time.value * 1.6);
      else for (let i = -1; i < 2; i++) B.soldier.add(c.x + i * .7, 1.3, c.z, 1, 1, 1, 0);
      if (c.z > -48) label(c, String(Math.ceil(Math.max(0, c.hp))), '#fff', 1).position.set(c.x, .75, c.z + .9);
    }
    for (const b of G.barrels) { const f = 1 + b.flash; B.barrel.add(b.x, 0, b.z, 1, 1, 1, 0, f, f, f); B.shadow.add(b.x + .15, .02, b.z, 1.1, 1, 1); }
    for (const b of G.bullets) b.splash ? B.rocket.add(b.x, .75, b.z) : B.bullet.add(b.x, .75, b.z, 1, 1, Math.min(1.3, Math.abs(b.vz) / 30), Math.atan2(-b.vx, -b.vz));

    // corps qui basculent, pièces qui rejoignent l'escouade
    const roll = moving ? 6 : 0;
    for (let i = bodies.length - 1; i >= 0; i--) { const d = bodies[i]; d.t += dt; if (d.t > 1.1) { bodies.splice(i, 1); continue; }
      const u = Math.min(1, d.t / .38), s = ZOMBIES[d.type].scale, up = d.v > 3 ? Math.sin(u * Math.PI) * 1.3 : 0; d.z += (roll - d.v * (1 - u)) * dt; const w = 1 + Math.max(0, .25 - d.t) * 5;
      B[d.type].add(d.x, .16 * u * s + up - Math.max(0, d.t - .7) * 1.6, d.z, s, s, s, d.a + d.spin * u, w, w, w, 0, 0, -1.5 * u * u); }
    for (let i = coins.length - 1; i >= 0; i--) { const c = coins[i]; c.t += dt; if (c.t < .4) { c.vy -= 16 * dt; c.x += c.vx * dt; c.y = Math.max(.2, c.y + c.vy * dt); c.z += roll * dt; } else { const k = Math.min(1, dt * (4 + (c.t - .4) * 16)); c.x += (G.x - c.x) * k; c.y += (1 - c.y) * k; c.z += (0 - c.z) * k; if (Math.abs(c.z) < 1 && Math.abs(c.x - G.x) < 1 || c.t > 2) { coins.splice(i, 1); continue; } } B.coin.add(c.x, c.y, c.z, 1, 1, 1, c.t * 11); }
    if (!menu && G.phase !== 'won' && G.phase !== 'lost') for (let i = 0; i < Math.min(shown, 26); i++) if (Math.sin(time.value * 34 + i * 2.7) > .55) { const [sx, sz] = slot(i), s = .7 + Math.random() * .7; B.flash.add(Math.max(-ROAD, Math.min(ROAD, G.x + sx)) + .04, .78, sz - 1, s, s, s * 1.7, 0, 1, 1, 1, 0, 0, 0, Math.random() * 3); }
    if (bossFall) { const d = bossFall; d.t += dt; const u = Math.min(1, d.t / .8), s = d.big ? 3.7 : 3; bossB[d.id].add(d.x, .4 * u, d.z - u * 1.5, s, s, s, u * .5, 1, 1, 1, 0, 0, -1.5 * u ** 3); if (u >= 1 && !d.hit) { d.hit = true; shake = .8; for (let i = 0; i < 4; i++) spray(d.x + Math.random() * 4 - 2, .2, d.z - 3, 12, 0xcbb9a8, 1.4); } }

    // boss
    const b = G.boss;
    if (b) {
      const s = b.big ? 3.7 : 3, f = 1 + b.flash * .7, rush = b.act && b.act.t > b.act.wait && !b.act.back;
      bossB[b.id].add(b.x, b.swing > .5 ? (b.swing - .5) * 2.4 : 0, b.z, s, s, s, (G.x - b.x) * .05, f, f, f, 0, rush ? 14 : 4, rush ? .25 : b.swing * .3);
      B.shadow.add(b.x + .3, .03, b.z, s * 1.2, 1, s);
    }
    if (menu) { const p = bossFor(G.level), s = isBig(G.level) ? 3.6 : 3; bossB[p.id].add(0, 0, -9.5, s, s, s, Math.sin(time.value * .5) * .25, 1, 1, 1, 0, 2.2); B.shadow.add(.3, .03, -9.5, s * 1.2, 1, s); }

    // dangers annoncés au sol
    const seen = new Set();
    for (const h of G.hazards) {
      if (h.k === 'bomb') { B.bomb.add(h.x, h.t * 26, h.z); continue; }
      let m = marks.get(h); seen.add(h);
      if (!m) { m = new T.Mesh(h.k === 'lane' ? new T.PlaneGeometry(ROAD, 24).rotateX(-Math.PI / 2) : disc, flat(h.k === 'lane' ? 0xff1f2e : 0xb7e000, { transparent: true, depthWrite: false, fog: false })); if (h.k === 'lane') m.position.set(h.side * ROAD / 2, .04, -6); else { m.position.set(h.x, .05, h.z); m.scale.setScalar(h.r * 2); } marks.set(h, m); scene.add(m); }
      m.material.opacity = .3 + .28 * Math.abs(Math.sin(h.t * 11));
      if (h.k === 'acid') { const u = 1 - h.t / h.t0; if (u > .05) B.acid.add(h.from[0] + (h.x - h.from[0]) * u, 3 * (1 - u) + Math.sin(u * Math.PI) * 5, h.from[1] + (h.z - h.from[1]) * u); }
    }
    marks.forEach((m, h) => { if (!seen.has(h)) { scene.remove(m); m.material.dispose(); marks.delete(h); } });

    // panneaux
    const live = new Set(G.gates);
    for (const g of G.gates) {
      let o = gates.get(g); if (!o) gates.set(g, o = gateObj(g));
      if (g.dirty) { g.dirty = false; const t = o.userData.tex, c = t.image; c.getContext('2d').clearRect(0, 0, c.width, c.height); drawGate(c.getContext('2d'), c.width, c.height, g); t.needsUpdate = true; }
      o.position.set(g.x, 0, g.z); const p = o.userData.p; p.scale.setScalar(1 + g.hot * .04);
      if (g.kind === 'gun' && !g.used) guns[g.v].add(g.x, 2.15, g.z + .5, 2.5, 2.5, 2.5, 1.571);
      if (g.used) { p.material.opacity = Math.max(0, .9 - g.z * (g.taken ? .5 : .12)); if (g.taken) p.position.y = 1.85 + g.z * .5; }
    }
    gates.forEach((o, g) => { if (!live.has(g)) { drop(o); gates.delete(g); } });
    const li = new Set(G.items);
    for (const i of G.items) { let o = itemObjs.get(i); if (!o) { o = new T.Sprite(new T.SpriteMaterial({ map: itemTex[i.kind], fog: false })); o.scale.setScalar(1.7); itemObjs.set(i, o); scene.add(o); } o.position.set(i.x, 1.2 + Math.sin(time.value * 4) * .15, i.z); B.shadow.add(i.x, .02, i.z, 1.1, 1, .8); }
    itemObjs.forEach((o, i) => { if (!li.has(i)) { scene.remove(o); o.material.dispose(); itemObjs.delete(i); } });
    labels.forEach((l, k) => { if (!l.userData.live) { drop(l); labels.delete(k); } });

    // particules
    const v = moving ? 6 : 0;
    for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.t -= dt; if (p.t <= 0) { bits.splice(i, 1); continue; } p.vy -= 17 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + v) * dt; if (p.y < .06) { p.y = .06; p.vy *= -.35; p.vx *= .7; p.vz *= .7; } const s = p.s * Math.min(1, p.t * 4); B.bit.add(p.x, p.y, p.z, s, s, s, p.t * 9, p.r, p.g, p.b); }
    for (const m of boomPool) if (m.visible) { const u = m.userData; u.t += dt * 3.2; if (u.t >= 1) m.visible = false; m.scale.setScalar(u.r * (.35 + .65 * Math.sqrt(u.t))); m.material.opacity = .85 * (1 - u.t); m.position.z += v * dt; }

    for (const k in B) B[k].end(); for (const g of guns) g.end(); for (const k in bossB) bossB[k].end();
    for (const q of [posts, cables, towers]) q.end();
    shake = Math.max(0, shake - dt * 1.6); lunge = Math.max(0, lunge - dt * 3);
    const q = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : shake * shake * .8;
    if (menu) {                                  // on cadre le boss et l'escouade dans l'espace libre entre le panneau et l'atelier
      const top = document.querySelector('.sign').getBoundingClientRect().bottom, bot = document.querySelector('.dock').getBoundingClientRect().top, free = bot > top ? bot - top : H * .4, mid = bot > top ? (top + bot) / 2 : H / 2;
      const d = Math.min(2.4, 9.6 / (2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2)) * free / H) / 14);
      cam.position.set(Math.sin(time.value * .25) * 1.4, 1.2 + 4.2 * d, -5 + 14 * d); cam.lookAt(0, 1.2, -5); cam.setViewOffset(W, H, 0, H / 2 - mid, W, H);
    }
    else { if (cam.view?.enabled) cam.clearViewOffset(); cam.position.set(G.x * .12 + (Math.random() - .5) * q, 13.4 + (Math.random() - .5) * q, 11.2 - lunge * .25); cam.lookAt(G.x * .08, 0, -7.4); }
    renderer.render(scene, cam);
  }
  resize(); addEventListener('resize', resize);
  return { draw, fx, reset, resize, quality, cam, renderer };
}
