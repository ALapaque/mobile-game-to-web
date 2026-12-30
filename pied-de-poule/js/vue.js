// Affichage : lit l'état de l'action et le dessine, sans jamais le modifier.
import { T, U, Batch, puffs, state, material, box, cyl, build, ball as sphere, cone, cap, rbox, canvasTex, noise } from './forme.js';
import { GOAL, R, KZ, foeAt, hop, holeAt, mateOf } from './regles.js';
import { createHen, createKeeper, beast, cloth, ballSkin } from './poules.js';
import { LOOK, createPlace, pitch, boards, createSky } from './lieux.js';
const still = matchMedia('(prefers-reduced-motion: reduce)'), C = h => new T.Color(h), PARTY = [0xe2352e, 0xffc51f, 0xffffff, 0x2f7fd0, 0xff7fae, 0x55c06a].map(C), ease = k => k * k * (3 - 2 * k), G = GOAL;

export function createView(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = true;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, .5, .3, 260), mat = material(), sky = createSky(scene); scene.fog = new T.Fog(0xffffff, 34, 120);
  const hemi = new T.HemisphereLight(0xffffff, 0x888888, 2), sun = new T.DirectionalLight(0xffffff, 3); sun.position.set(9, 19, 21); sun.target.position.set(0, 0, 9); scene.add(hemi, sun, sun.target); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 17, bottom: -15, near: 1, far: 60 }); sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0008; sun.shadow.normalBias = .035; sun.shadow.radius = 2.5; sun.castShadow = true;
  const flat = (w, h, m, x, y, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), m); o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o; };
  const outM = material(), out = new T.Mesh(build([{ g: new T.PlaneGeometry(260, 200, 1, 1).rotateX(-Math.PI / 2), p: [0, -.02, -30], c: 0xffffff }]), outM); out.receiveShadow = true; scene.add(out);
  const fieldM = new T.MeshLambertMaterial(), field = flat(32, 34, fieldM, 0, 0, 12), boardM = new T.MeshLambertMaterial(), board = new T.Mesh(new T.PlaneGeometry(13, .92), boardM); board.position.set(0, .46, -3.6); scene.add(board); const back = new T.Mesh(build([{ g: rbox(13.2, .98, .16, .04), p: [0, .47, -3.7], c: 0xffffff }]), mat); back.castShadow = true; scene.add(back);
  const E = {}, stripTex = document.createElement('canvas').getContext('2d'); // couleurs moyennes

  /* but, filet, bâche */
  const w = G.w / 2, posts = new T.Mesh(build([[-1, 1].map(s => ({ g: cyl(.085, .085, G.h + .08, 14), p: [s * (w + .085), G.h / 2, 0], c: 0xffffff, m: .7 })), { g: cyl(.085, .085, G.w + .34, 14), r: [0, 0, 1.5708], p: [0, G.h + .085, 0], c: 0xffffff, m: .7 }, [-1, 1].map(s => [{ g: cyl(.04, .04, 1.8, 8), r: [1.5708, 0, 0], p: [s * (w + .085), .04, -.85], c: 0xdfe6ec }, { g: cyl(.04, .04, 2.95, 8), r: [-.52, 0, 0], p: [s * (w + .085), 1.3, -1], c: 0xdfe6ec }])]), mat); posts.castShadow = true; scene.add(posts);
  const netT = canvasTex(64, 64, c => { c.clearRect(0, 0, 64, 64); c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(0, 0, 64, 64); }, { repeat: true }), bulge = { value: new T.Vector4(0, 0, 0, 0) }, bulgeZ = { value: -1.6 };
  const side = (a, b, c, d, nx, ny) => { const g = new T.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, uv = g.attributes.uv; const lu = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), lv = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]); for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5, q = k => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v; p.setXYZ(i, q(0), q(1), q(2)); uv.setXY(i, u * lu * 4.4, v * lv * 4.4); } return g; };
  const netM = new T.MeshBasicMaterial({ map: netT, transparent: true, side: T.DoubleSide, depthWrite: false, opacity: .8 }); netM.onBeforeCompile = s => { s.uniforms.bulge = bulge; s.vertexShader = 'uniform vec4 bulge;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 bd = position - bulge.xyz; transformed.z -= bulge.w * exp(-dot(bd, bd) * .9); transformed.y -= sin(uv.x * .71) * .02;'); };
  for (const g of [side([-w, 0, -1.75], [w, 0, -1.75], [w, G.h, -.35], [-w, G.h, -.35], 20, 10), side([-w, G.h, -.35], [w, G.h, -.35], [w, G.h, 0], [-w, G.h, 0], 8, 1), side([-w, 0, -1.75], [-w, 0, 0], [-w, G.h, 0], [-w, G.h, -.35], 4, 6), side([w, 0, -1.75], [w, 0, 0], [w, G.h, 0], [w, G.h, -.35], 4, 6)]) { const m = new T.Mesh(g, netM); m.renderOrder = 1; scene.add(m); }
  const hole = [new T.Vector3(0, 0, -1), new T.Vector3(0, 0, -1)], tarp = new T.Mesh(new T.PlaneGeometry(G.w, G.h, 24, 6), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { h: { value: hole }, t: U.uTime, hit: { value: new T.Vector3(0, 0, 0) }, light: { value: 1 } }, vertexShader: 'varying vec2 p; uniform float t; uniform vec3 hit; void main(){ vec3 q = position; p = q.xy + vec2(0., 1.3); vec2 d = p - hit.xy; q.z += sin(p.x * 1.7 + t * 1.6) * .04 - hit.z * exp(-dot(d, d) * .8); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }',
    fragmentShader: `varying vec2 p; uniform vec3 h[2]; uniform float light, t; void main(){ float d = min(h[0].z > 0. ? length(p - h[0].xy) - h[0].z : 9., h[1].z > 0. ? length(p - h[1].xy) - h[1].z : 9.); if (d < 0.) discard; vec2 c = step(.5, fract(p * 1.55)); vec3 k = mix(vec3(1., .97, .9), vec3(.80, .05, .06), (c.x + c.y) * .5); k *= .93 + .07 * sin(p.x * 1.7 + t * 1.6 + 1.); if (d < .13) k = d < .1 ? vec3(1., .62, .02) : vec3(.35, .05, .05); gl_FragColor = vec4(k * light, 1.);
      #include <colorspace_fragment>
    }` })); tarp.position.set(0, G.h / 2, .02); scene.add(tarp);

  /* joueurs */
  const jersey = cloth(), hen = createHen(mat, jersey.t, 0xd92b2b), mate = createHen(mat, jersey.t, 0xd92b2b); scene.add(hen.root, mate.root); let keeper = null, wallGeo = null, foes = null, team = '';
  const ballM = new T.MeshLambertMaterial(), ball = new T.Mesh(new T.SphereGeometry(R, 26, 18), ballM); ball.castShadow = ball.userData.cast = true; scene.add(ball);
  const hay = new Batch(scene, build([{ g: rbox(1.7, 1.05, .85, .1), p: [0, .52, 0], c: 0xf0c04a }, [-.45, .45].map(x => ({ g: rbox(.07, 1.07, .87, .02), p: [x, .525, 0], c: 0xa8602a })), Array.from({ length: 26 }, (_, i) => ({ g: box(.035, .035, .3), p: [Math.sin(i * 7.1) * .78, .12 + (i * .37 % .85), .4], r: [Math.sin(i * 3) * .5, Math.cos(i * 5) * .9, 0], c: i % 2 ? 0xffe08a : 0xd19a2e }))]), 3, mat, { cast: true });
  const corn = new Batch(scene, build([{ g: sphere(.17, 14, 10), s: [.85, 1.25, .62], p: [0, .02, 0], c: 0xffc928, m: 1, e: 1 }, { g: sphere(.07, 8, 6), p: [0, -.17, 0], s: [1, .8, .7], c: 0xfff6d8 }]), 2, mat, { cast: true });
  const chick = new Batch(scene, build([{ g: sphere(.24, 12, 9), p: [0, .22, 0], c: 0xffffff, t: 1 }, { g: sphere(.17, 12, 9), p: [0, .5, .03], c: 0xffffff, t: 1 }, { g: cone(.05, .11, 6), p: [0, .48, .22], r: [1.571, 0, 0], c: 0xf08a1c }, [-1, 1].map(s => [{ g: sphere(.028, 6, 5), p: [s * .075, .54, .175], c: 0x1d1520 }, { g: sphere(.1, 8, 6), s: [.4, 1, .8], p: [s * .23, .26, 0], r: [0, 0, s * .5], c: 0xffe9b0 }])]), 60, mat, {});
  const bit = new Batch(scene, build([{ g: box(.17, .03, .11), c: 0xffffff, t: 1 }]), 200, mat, {}), plume = new Batch(scene, build([{ g: sphere(.09, 8, 6), s: [.5, 1.7, .16], c: 0xffffff, t: 1 }]), 60, mat, {}), bits = [];
  const glow = puffs(scene, 320, true), dust = puffs(scene, 200, false), CH = [0xffd84a, 0xffffff, 0xffb14a, 0xe8a06a].map(C), HAYC = [0xffe08a, 0xd19a2e].map(C), WH = [C(0xffffff)];
  const mark = new T.Mesh(new T.RingGeometry(.62, .8, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false })); mark.renderOrder = 2; scene.add(mark); const arrow = new T.Mesh(build([{ g: cone(.26, .5, 12), r: [Math.PI, 0, 0], c: 0xffc51f, e: 2 }]), mat); scene.add(arrow);

  let place = null, placeId = '', quality = 'haute', ratio = 1; const pitches = {}, ads = {}, V = { t: 0, shake: 0, cheer: 0, net: 0, tarp: 0, cam: null, from: null, k: 1, slow: 1, jug: 0, close: 0, ky: 0, trail: 0, run: 0 };
  const eye = new T.Vector3(), aim = new T.Vector3(), M4 = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), AX = new T.Vector3();

  function setPlace(id) {
    if (id === placeId) return; placeId = id; if (place) { scene.remove(place.root); place.dispose(); } place = createPlace(id, mat); scene.add(place.root); const L = LOOK[id];
    fieldM.map = pitches[id] ||= pitch(id); fieldM.needsUpdate = true; boardM.map = ads[id] ||= boards(id); boardM.needsUpdate = true; outM.color.set(L.out); sky.set(L); scene.fog.color.set(L.hor); hemi.color.set(L.sky); hemi.groundColor.set(L.floor); hemi.intensity = L.hemi; sun.color.set(L.sun); sun.intensity = L.sunP; U.uRim.value.set(L.rim); U.uSunC.value.set(L.sun).multiplyScalar(1); U.uNight.value = L.night; tarp.material.uniforms.light.value = L.night ? .82 : 1; netM.opacity = id === 'montagne' || id === 'plage' ? 1 : .8; netM.color.set(id === 'montagne' ? 0x5a76a8 : id === 'plage' ? 0xffffff : 0xffffff);
  }
  function setTeam(t) { if (team === t.id) return; team = t.id; if (keeper) { scene.remove(keeper.root); keeper.root.traverse(o => o.geometry?.dispose()); } keeper = createKeeper(mat, t); scene.add(keeper.root); wallGeo?.dispose(); wallGeo = beast(t); if (foes) { foes.mesh.geometry = wallGeo; } else foes = new Batch(scene, wallGeo, 8, mat, { cast: true }); foes.mesh.geometry = wallGeo; }
  function wear(j, b) { if (E.j !== j.id) { E.j = j.id; jersey.set(j); hen.tint(j.s); mate.tint(j.s); } if (E.b !== b) { E.b = b; ballM.map?.dispose(); ballM.map = ballSkin(b); ballM.needsUpdate = true; } }
  /** Lève les n premiers éléments du décor. */
  function raise(n, fast) { place.list.forEach((p, i) => { const on = i < n; if (on !== p.on) { p.on = on; p.wait = on && !fast ? (i - (V.n || 0)) * .13 : 0; } }); V.n = n; }
  const count = () => place.list.length;

  function resize() { const a = canvas.clientWidth || innerWidth, b = canvas.clientHeight || innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(a, b, false); cam.aspect = a / Math.max(1, b); tune.n = tune.t = 0; }
  const tune = { t: 0, n: 0, last: 0, done: false }, best = () => Math.min(devicePixelRatio || 1, 2);
  function setQuality(q) { quality = q; const rich = state.rich = q !== 'légère'; ratio = rich ? best() : Math.min(best(), 1.25); sun.castShadow = rich; Object.assign(tune, { t: 0, n: 0, last: 0, done: false }); resize(); }
  // Baisse la finesse si le téléphone ne suit pas.
  function watch(dt) { if (tune.done || dt > .09) return; tune.t += dt; if (++tune.n < 100) return; const avg = tune.t / tune.n; tune.t = tune.n = 0; if (avg < .0195 || (tune.last && avg > tune.last * .93)) { tune.done = avg >= .0195; return; } tune.last = avg; if (ratio > 1) { ratio = Math.max(1, ratio - .25); resize(); } else tune.done = true; }

  const throwBits = (n, x, y, z, o = {}) => { for (let i = 0; i < n && bits.length < 200; i++) bits.push({ x: x + (Math.random() - .5) * (o.w || 1), y: y + Math.random() * .5, z: z + (Math.random() - .5) * .5, vx: (Math.random() - .5) * (o.p || 5), vy: (o.up ?? 3) + Math.random() * (o.p || 5), vz: (Math.random() - .3) * (o.p || 5) * .7, a: Math.random() * 6, w: 4 + Math.random() * 10, t: 0, life: o.life || 2.4, g: o.g || 5, f: o.f, c: (o.c || PARTY)[Math.floor(Math.random() * (o.c || PARTY).length)] }); };
  function fx(e, S) {
    const b = S.ball;
    if (e.k === 'frappe') { hen.kick(); for (let i = 0; i < 10; i++) dust.emit(b.x, .1, b.z, { c: LOOK[placeId].b, vx: (Math.random() - .5) * 3, vy: 1 + Math.random() * 2, vz: 1 + Math.random() * 2, g: 6, s0: .12, s1: .3, life: .5, a: .9 }); throwBits(2, b.x, .6, b.z, { f: 1, c: WH, g: 1.5, p: 2, up: 1 }); }
    if (e.k === 'rebond' && e.v > 2) for (let i = 0; i < 5; i++) dust.emit(b.x, .08, b.z, { c: LOOK[placeId].b, vx: (Math.random() - .5) * 2, vz: (Math.random() - .5) * 2, vy: .6, s0: .15, s1: .5, life: .4, a: .6 });
    if (e.k === 'grain') { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; glow.emit(e.x, e.y, e.z, { c: 0xffd23a, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, s0: .55, s1: .1, life: .5, a: .95 }); } }
    if (e.k === 'passe') { mate.cheer(.35); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; glow.emit(b.x + Math.cos(a) * .6, .15, b.z + Math.sin(a) * .6, { c: 0xffffff, vx: Math.cos(a) * 2, vz: Math.sin(a) * 2, vy: .6, s0: .4, s1: .1, life: .5, a: .8 }); } }
    if (e.k === 'mur') { V.shake = .35; const hayed = e.f.k === 'botte'; throwBits(hayed ? 16 : 9, b.x, b.y, b.z, { f: !hayed, c: hayed ? HAYC : WH, g: hayed ? 9 : 2, p: 4, up: 1 }); V.hit = e.f; V.hitT = .4; }
    if (e.k === 'arret') { V.shake = .3; keeper.mood(1); V.joy = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; glow.emit(b.x, b.y, .6, { c: 0xfff0b0, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, s0: .5, s1: .1, life: .35, a: .9 }); } }
    if (e.k === 'poteau') { V.shake = .4; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; glow.emit(b.x, b.y, .1, { c: 0xffffff, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, s0: .45, s1: .08, life: .35, a: 1 }); } }
    if (e.k === 'bache') { tarp.material.uniforms.hit.value.set(e.x, e.y, .7); V.tarp = 1; }
    if (e.k === 'but') { V.shake = .5; V.cheer = 3; bulge.value.set(S.sx, S.sy, -1.2, 1); V.net = 1; hen.cheer(2.4); mate.cheer(2.4); if (S.keeper) keeper.mood(-1); throwBits(46, -3.6, .4, .4, { p: 6, up: 5, w: .5 }); throwBits(46, 3.6, .4, .4, { p: 6, up: 5, w: .5 }); if (S.top) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; glow.emit(S.sx, S.sy, -.1, { c: i % 2 ? 0xffd23a : 0xffffff, vx: Math.cos(a) * (3 + i % 3), vy: Math.sin(a) * (3 + i % 3), s0: .7, s1: .1, life: .7, a: 1 }); } if (LOOK[placeId].night) for (let k = 0; k < 3; k++) rocket(k); }
  }
  const rocket = k => { const x = (k - 1) * 4.5 + Math.random() * 2, y = 9 + Math.random() * 3, c = PARTY[Math.floor(Math.random() * 6)].getHex(); setTimeout(() => { for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, v = 3 + (i % 3) * 1.6; glow.emit(x, y, -16, { c, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1.6, s0: 1, s1: .15, life: 1.2, a: 1 }); } }, k * 260); };

  /** Place la caméra : reprend celle des règles, pour que le trait et le ballon coïncident au pixel près. */
  function setCam(c) { X.set(...c.right); Y.set(...c.up); Z.set(...c.fwd).negate(); M4.makeBasis(X, Y, Z); return { p: new T.Vector3(...c.pos), q: new T.Quaternion().setFromRotationMatrix(M4), f: 2 * Math.atan(c.tv) * 57.29578 }; }
  function aimCam(c, cut) { V.from = cut || !V.cam ? null : { p: cam.position.clone(), q: cam.quaternion.clone(), f: cam.fov }; V.cam = setCam(c); V.k = V.from ? 0 : 1; V.push = 0; }
  const ready = () => V.k >= 1;

  function decor(dt) {
    const spring = still.matches ? 0 : 1; chick.start(); V.cheer = Math.max(0, V.cheer - dt);
    for (const p of place.list) {
      if (p.wait > 0) { p.wait -= dt; } else { const to = p.on ? 1 : 0; if (spring) { p.v += ((to - p.up) * (p.on ? 130 : 90) - p.v * (p.on ? 11 : 18)) * dt; p.up += p.v * dt; } else p.up = to; if (Math.abs(to - p.up) < .001 && Math.abs(p.v) < .01) { p.up = to; p.v = 0; } }
      const u = p.up, g = p.g; g.visible = u > .02; if (!g.visible) continue; const sway = still.matches ? 0 : Math.sin(V.t * 1.4 + p.d * 20) * (.012 + (V.cheer > 0 ? .02 : 0));
      if (p.sky) { g.position.y = p.y + (1 - u) * 13 + (still.matches ? 0 : Math.sin(V.t * .8 + p.d * 30) * .18); g.rotation.z = sway * 2; } else { g.rotation.x = -(1 - u) * 1.55; g.rotation.z = sway; g.scale.setScalar(p.s * (.55 + .45 * Math.min(1.1, u))); }
      if (p.spin) p.spin.rotation.z += dt * (.35 + (V.cheer > 0 ? 1.6 : 0));
      if (p.stand && u > .6) for (let i = 0; i < 15; i++) { const r = Math.floor(i / 5), k = i * 1.7 + p.d * 40, j = V.cheer > 0 ? Math.abs(Math.sin(V.t * 9 + k)) * .5 : Math.max(0, Math.sin(V.t * 2.2 + k)) * .05, x = -2 + (i % 5) + Math.sin(k) * .12, z = .1 - r, c = Math.cos(p.ry), s = Math.sin(p.ry), e = Math.min(1, (u - .6) * 2.5) * .98; chick.add(g.position.x + (x * c + z * s) * p.s, (.7 + r * .75 + j) * p.s, g.position.z + (-x * s + z * c) * p.s, e, e, e, p.ry + Math.sin(k + V.t) * .25, CH[i * 7 % 4]); }
    } chick.end();
  }

  /** mode : menu, vestiaire, jeu */
  function draw(S, dt, mode, o = {}) {
    V.t += dt; U.uTime.value = V.t; const menu = mode !== 'jeu'; glow.start(); dust.start(); decor(dt);
    foes?.start(); hay.start(); corn.start(); bit.start(); plume.start(); V.hitT = Math.max(0, (V.hitT || 0) - dt);
    V.net *= Math.exp(-dt * 2.6); bulge.value.w = V.net * (.75 + Math.sin(V.t * 22) * .25 * V.net); V.tarp *= Math.exp(-dt * 5); tarp.material.uniforms.hit.value.z = V.tarp * .7;
    const b = ball.position;
    if (menu) {
      V.jug = (V.jug + dt / .82) % 2; const u = V.jug % 1, left = V.jug >= 1, calm = still.matches; hen.root.position.set(0, 0, 9); hen.root.rotation.y = o.turn || 0; hen.pose(dt, mode === 'menu' && !calm ? 'jongle' : 'attend', { u, left, look: 0 }); mate.root.visible = false; keeper.root.visible = false; tarp.visible = false; mark.visible = arrow.visible = false;
      if (mode === 'menu' && !calm) { const x = left ? -.17 : .17; b.set(x * (1 - u) - x * u, .42 + Math.sin(u * Math.PI) * 1.62, 9 + .62); ball.rotation.x -= dt * 5; } else b.set(.78, R, 9.3); ball.scale.setScalar(1);
      const wide = cam.aspect > .8, f = mode === 'menu' ? [wide ? -1.4 : 0, 1.9, 16.6, wide ? -1.4 : 0, .55] : [0, 1.6, 15.2, 0, .18]; eye.set(f[0], f[1], f[2]); aim.set(f[3], f[4], 9); if (V.mode !== mode && V.mode !== 'vestiaire' && V.mode !== 'menu') { cam.position.copy(eye); V.fx = 1; } cam.position.lerp(eye, 1 - Math.exp(-dt * 6)); V.aim ||= aim.clone(); if (V.fx) { V.aim.copy(aim); V.fx = 0; } V.aim.lerp(aim, 1 - Math.exp(-dt * 6)); cam.lookAt(V.aim); const fov = cam.aspect > .7 ? 40 : 46; if (cam.fov !== fov) { cam.fov = fov; } cam.updateProjectionMatrix(); V.cam = null;
    } else {
      const a = S.a, B = S.ball, M = a.mate, step = S.step, shooter = step ? mate : hen, other = step ? hen : mate, F = S.from, fly = S.k >= 0;
      // tireuse
      const gx = step ? 0 : M ? M.x * .4 : 0, ang = Math.atan2(gx - F.x, -F.z), run = o.run || 0, q = fly ? 1 : run, off = .5 + (1 - q) * .45, lat = .3 + (1 - q) * .62; shooter.root.visible = true; shooter.root.position.set(F.x - Math.sin(ang) * off + Math.cos(ang) * lat, 0, F.z - Math.cos(ang) * off - Math.sin(ang) * lat); shooter.root.rotation.y = ang + (S.out === 'but' && S.end > .3 ? Math.min(1, (S.end - .3) * 3) * Math.PI : 0); shooter.pose(dt, run > 0 && !fly ? 'course' : S.out === 'rate' && S.end > .2 ? 'triste' : 'attend', { look: 0 });
      other.root.visible = !!M; if (M) { const at = step ? a.ball : M; other.root.position.set(at.x + (step ? .8 : .1), 0, at.z - (step ? 0 : .25)); other.root.rotation.y = step ? Math.PI : Math.atan2(F.x - M.x, F.z - M.z) + (S.out === 'passe' ? Math.PI * Math.min(1, S.end * 2) : 0); other.pose(dt, 'attend', { look: 0 }); }
      const wait = !!mateOf(S) && !S.out; mark.visible = arrow.visible = wait; if (wait) { const s = 1 + Math.sin(V.t * 5) * .1; mark.position.set(M.x, .04, M.z); mark.scale.setScalar(s); arrow.position.set(M.x, 2.15 + Math.abs(Math.sin(V.t * 4)) * .28, M.z); arrow.rotation.y = V.t * 2; }
      // adversaires
      for (const f of a.foes) { const x = foeAt(f, S.t), h = hop(f, S.k), hit = V.hit === f && V.hitT > 0 ? Math.sin(V.hitT / .4 * Math.PI) : 0; if (f.k === 'botte') hay.add(x, 0, f.z, 1 + hit * .06, 1 - hit * .1, 1, .08); else { const sq = 1 + Math.sin(V.t * 4 + f.x * 3) * .012 - hit * .2 + (h > .05 ? .05 : 0); foes.add(x, h + (V.joy > 0 ? Math.abs(Math.sin(V.t * 10 + x)) * .3 : 0), f.z, 2 - sq, sq, 2 - sq, Math.atan2(B.x - x, Math.max(2, B.z - f.z)) * .5, undefined, -hit * .25, f.amp ? Math.cos(S.t * f.w + f.ph) * -.09 : 0); } } V.joy = Math.max(0, (V.joy || 0) - dt);
      keeper.root.visible = !!S.keeper; if (S.keeper) keeper.pose(dt, S.keeper, S.k);
      tarp.visible = !!a.holes; if (a.holes) hole.forEach((h, i) => { const q = a.holes[i]; q ? h.set(holeAt(q, S.t), q.y, q.r) : h.set(0, 0, -1); });
      const g = S.grain; if (g && !g.got) { corn.add(g.x, g.y + Math.sin(V.t * 3) * .07, g.z, 1.45, 1.45, 1.45, V.t * 2); glow.add(g.x, g.y, g.z, 1.5 + Math.sin(V.t * 5) * .15, 0xffb52e, .5); }
      // ballon : il roule autour de l'axe de sa course
      b.set(B.x, B.y, B.z); const sp = Math.hypot(B.vx, B.vz); if (fly && sp > .2) { AX.set(B.vz / sp, 0, -B.vx / sp); Q2.setFromAxisAngle(AX, Math.min(.6, sp * dt / R * .55)); ball.quaternion.premultiply(Q2); V.trail += sp * dt; while (V.trail > .3 && !S.out) { V.trail -= .3; glow.emit(B.x, B.y, B.z, { c: 0xfff3c4, s0: .5, s1: .12, life: .5, a: .55 }); } }
      // caméra : de la précédente à la nouvelle, puis elle suit un peu le ballon une fois l'action jouée
      if (V.k < 1) V.k = Math.min(1, V.k + dt / (still.matches ? .01 : .85)); const e = ease(V.k), c = V.cam; if (V.from) { cam.position.lerpVectors(V.from.p, c.p, e); cam.quaternion.slerpQuaternions(V.from.q, c.q, e); cam.fov = V.from.f + (c.f - V.from.f) * e; } else { cam.position.copy(c.p); cam.quaternion.copy(c.q); cam.fov = c.f; }
      V.push = S.out === 'but' ? Math.min(1, (V.push || 0) + dt * .9) : 0; if (V.push && !still.matches) { const p = ease(V.push); cam.position.x += (B.x * .5 - cam.position.x) * p * .45; cam.position.z += (6.5 - cam.position.z) * p * .13; }
      cam.updateProjectionMatrix();
    }
    V.mode = mode;
    for (let i = bits.length - 1; i >= 0; i--) { const q = bits[i]; q.t += dt; if (q.t > q.life) { bits.splice(i, 1); continue; } const d = Math.exp(-dt * (q.f ? 2.6 : 1.4)); q.vy -= q.g * dt; q.vx *= d; q.vz *= d; q.vy *= d; q.x += (q.vx + Math.sin(q.t * 5 + q.a) * .6) * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < .03) { q.y = .03; q.vx = q.vz = 0; q.w = 0; } const s = Math.min(1, (q.life - q.t) * 3); (q.f ? plume : bit).add(q.x, q.y, q.z, s * (q.f ? 1.2 : 1.35), undefined, undefined, q.a, q.c, q.a + q.t * q.w, q.t * q.w * .7); }
    if (state.warming) { glow.add(0, 1, 0, .1, 0xffffff, .1); dust.add(0, 1, 0, .1, 0xffffff, .1); }
    foes?.end(); hay.end(); corn.end(); bit.end(); plume.end(); glow.step(dt, 0); dust.step(dt, 0); glow.end(); dust.end();
    V.shake = Math.max(0, V.shake - dt * 1.6); if (V.shake && !still.matches) { const s = V.shake * V.shake * .3; cam.position.x += Math.sin(V.t * 61) * s; cam.position.y += Math.cos(V.t * 53) * s; }
    cam.updateMatrixWorld(); U.uSun.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cam.matrixWorldInverse); renderer.render(scene, cam);
  }
  function reset() { bits.length = 0; glow.clear(); dust.clear(); V.shake = V.cheer = V.net = V.tarp = V.joy = 0; hen.cheer(0); mate.cheer(0); }
  addEventListener('resize', resize);
  return { draw, fx, setPlace, setTeam, wear, raise, count, setQuality, watch, aimCam, ready, reset, resize, V, renderer, scene, cam, hen, get aspect() { return cam.aspect; }, get place() { return placeId; }, get ratio() { return ratio; } };
}
