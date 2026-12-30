// La scène 3D : vêtement rembourré, épingles, boîte à musique, pièces de feutrine et hérisson. Lit l'état de la partie sans le modifier.
import * as T from '../../dernier-pont/vendor/three.module.min.js';
import { HEADS, INK, fabric, buttonTop, ruler } from './dessin.js';
import { head } from './regles.js';
import { piece } from './decor.js';
export { T };
const V3 = T.Vector3, Q = T.Quaternion, X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1), HALF = 1.5, FOV = 24, TILT = .24;
const mix = (a, b, t) => a + (b - a) * t, clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), tex = cv => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

/** Un lot de formes identiques, dessinées en une fois. */
class Lot {
  constructor(parent, geo, mat, max, shadow) { const m = this.mesh = new T.InstancedMesh(geo, mat, max); m.frustumCulled = false; m.castShadow = shadow; m.count = 0; m.setColorAt(0, new T.Color(1, 1, 1)); this.max = max; this.i = 0; parent.add(m); }
  start() { this.i = 0; } add(matrix, color) { if (this.i < this.max) { this.mesh.setMatrixAt(this.i, matrix); this.mesh.setColorAt(this.i++, color); } }
  end() { const m = this.mesh; m.count = this.i; m.visible = this.i > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
}

export function createWorld(canvas) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .1, 100), toy = new T.Group(), stage = new T.Group(), plate = new T.Group(); scene.add(toy, stage); stage.add(plate);
  // Un petit studio de panneaux lumineux, pour les reflets des têtes et de l'acier
  { const s = new T.Scene(), panel = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; s.background = new T.Color('#8d93b8'); panel('#fff', 7, 5, 4, -5, 7, 5); panel('#fff', 2.5, 3, 8, 8, 1, 2); panel('#ffd9c9', 1.6, 12, 5, 0, -7, 2); panel('#fff', 2, 8, 3, 0, 2, -8); const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(s, .03).texture; p.dispose(); }
  const hemi = new T.HemisphereLight('#ffffff', '#b9a3c4', 1.25), sun = new T.DirectionalLight('#fff6ea', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0012; sun.shadow.normalBias = .012; sun.shadow.radius = 3; scene.add(hemi, sun, sun.target);
  const std = o => new T.MeshStandardMaterial({ roughness: .9, envMapIntensity: .25, ...o });
  const pearl = std({ roughness: .16, envMapIntensity: .9 }), steel = std({ roughness: .28, metalness: .85, envMapIntensity: 1.5 }), rim = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  const rod = new T.CylinderGeometry(1, 1, 1, 10).translate(0, -.5, 0), ball = new T.SphereGeometry(1, 22, 16);
  const heads = new Lot(scene, ball, pearl, 130, true), rods = new Lot(scene, rod, steel, 130, true), lineH = new Lot(scene, ball, rim, 130), lineR = new Lot(scene, rod, rim, 130), glowMat = new T.MeshBasicMaterial({ transparent: true, opacity: .9, side: T.BackSide }), glowH = new Lot(scene, ball, glowMat, 8), glowR = new Lot(scene, rod, glowMat, 8), chalk = new Lot(scene, new T.CapsuleGeometry(1, 3, 4, 8), new T.MeshBasicMaterial(), 60);
  const confetti = new Lot(scene, new T.BoxGeometry(1, .6, .08), new T.MeshLambertMaterial({ side: T.DoubleSide }), 200), bits = [];
  const COL = HEADS.map(h => new T.Color(h[0])), WHITE = new T.Color('#fff'), STEEL = new T.Color('#dfe6f5'), RED = new T.Color('#e8303a'), DARK = new T.Color(INK), GOLD = new T.Color('#ffd23f'), c0 = new T.Color(), c1 = new T.Color();
  const W = { yaw: 0, pitch: 0, w: 1, h: 1, s: 100, cy: 0, ratio: 1, squash: 0, lift: 0, spin: 0 }; let lv, look, C = .2, gh = 2, body, sewn = [], cords = [], pieces = [];

  /* ---------- le vêtement ---------- */
  const drop = o => { o.traverse?.(m => { m.geometry?.dispose(); for (const k of [m.material].flat()) if (k && k !== pearl && k !== steel) { k.map?.dispose(); k.dispose?.(); } }); o.removeFromParent(); };
  function dress(level, lk) {
    lv = level; look = lk; const g = lv.garment; C = lv.grid.cell; gh = g.h; [...toy.children].forEach(drop); sewn = []; cords = [];
    const t = HALF * C, shape = new T.Shape(g.shape.map(([x, y]) => new T.Vector2(x, gh / 2 - y))), bev = Math.min(.085, t * .6), geo = new T.ExtrudeGeometry(shape, { depth: (t - bev) * 2, bevelThickness: bev, bevelSize: .075, bevelOffset: -.075, bevelSegments: 5, curveSegments: 1 }).translate(0, 0, -(t - bev)); smooth(geo);
    const [lr, lg, lb] = new T.Color(look.tint[0]).toArray(), light = lr * .3 + lg * .59 + lb * .11 > .55; const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1.2) / 2.4, 1 - (gh / 2 - p.getY(i) + .2) / (gh + .4)); body = new T.Mesh(geo, std({ map: tex(fabric(g, look, 420)), color: light ? '#e4deea' : '#ffffff', roughness: 1, envMapIntensity: .12 })); body.castShadow = body.receiveShadow = true; toy.add(body);
    // le passepoil fait le tour, au milieu de l'épaisseur
    const vif = new T.Color(look.tint[3]), path = new T.CatmullRomCurve3(thin(g.shape).map(([x, y]) => new V3(x, gh / 2 - y, 0)), true, 'catmullrom', .08), pipe = new T.Mesh(new T.TubeGeometry(path, 260, .036, 8, true), std({ color: vif, roughness: .7 })); pipe.castShadow = true; toy.add(pipe);
    if (g.pompon) { const m = new T.Mesh(fluffy(.25), std({ color: vif, roughness: 1 })); m.position.y = gh / 2 - .02; m.castShadow = m.receiveShadow = true; toy.add(m); }
    if (g.anse) { const k = new T.CatmullRomCurve3([[-.42, .55], [-.4, .15], [-.22, -.06], [0, -.11], [.22, -.06], [.4, .15], [.42, .55]].map(([x, y]) => new V3(x, gh / 2 - y, 0))), m = new T.Mesh(new T.TubeGeometry(k, 40, .06, 10), std({ color: vif, roughness: .6 })); m.castShadow = true; toy.add(m); }
    lv.buttons.forEach(b => {
      const r = C * .42, sg = Math.sign(b.z), m = new T.Group(), rimM = new T.Mesh(new T.CylinderGeometry(r, r * 1.04, C * .24, 26).rotateX(Math.PI / 2), std({ color: b.k ? '#d99a00' : vif.clone().multiplyScalar(.75), roughness: .4, envMapIntensity: .6 })), face = new T.Mesh(new T.CircleGeometry(r * .97, 26), std({ map: tex(buttonTop(b.k, look.tint[3], 'Swashed,Georgia,serif')), roughness: .35, envMapIntensity: .5 }));
      face.position.z = sg * C * .125; if (sg < 0) face.rotation.y = Math.PI; rimM.castShadow = true; m.add(rimM, face); m.position.copy(at(b.x, b.y, b.z)); m.position.z = sg * (t + C * .12); toy.add(m); sewn.push({ m, face, k: b.k, z0: m.position.z });
    });
    lv.pins.forEach((p, i) => { if (p.mate > i) { const m = new T.Mesh(new T.BufferGeometry(), std({ color: light ? INK : '#ffffff', roughness: .6 })); m.castShadow = true; toy.add(m); cords.push({ a: i, b: p.mate, m, k: '' }); } });
  }
  /** Coins adoucis pour que le passepoil tourne sans se tordre. */
  const thin = s => { const o = []; s.forEach((p, i) => { const q = s[(i + 1) % s.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!l) return; if (o.length && Math.hypot(o.at(-1)[0] - p[0], o.at(-1)[1] - p[1]) < .03) return; o.push(p); if (l > .25) for (const t of [.08, .5, .92]) o.push([mix(p[0], q[0], t), mix(p[1], q[1], t)]); }); return o; };
  /** Normales continues sur l'arrondi du bord. */
  function smooth(geo) { const p = geo.attributes.position, n = geo.attributes.normal, sum = new Map(), id = i => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`; for (let i = 0; i < p.count; i++) { const k = id(i), v = sum.get(k) || sum.set(k, new V3()).get(k); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); } for (let i = 0; i < p.count; i++) { if (Math.abs(n.getZ(i)) > .999) continue; const v = sum.get(id(i)); if (v.lengthSq() > .01) { const q = v.clone().normalize(); n.setXYZ(i, q.x, q.y, q.z); } } }
  function fluffy(r) { const g = new T.IcosahedronGeometry(r, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 + .07 * Math.sin(x * 19 + y * 7) * Math.sin(y * 23 + z * 5) * Math.sin(z * 17 + x * 11) * 2; p.setXYZ(i, x * r * k, y * r * k, z * r * k); } g.computeVertexNormals(); return g; }
  /** Un point de la grille, dans le repère du vêtement. La seconde couche d'épingles se serre contre la première. */
  const deep = z => Math.abs(z) > 2 ? Math.sign(z) * (2 + (Math.abs(z) - 2) * .72) : z;
  function at(x, y, z, v = new V3()) { return v.set((x - lv.grid.half) * C, gh / 2 - lv.grid.y0 - y * C, deep(z) * C); }
  const way = (p, v = new V3()) => v.set(p.dx, -p.dy, p.dz).normalize();

  /* ---------- la boîte à musique ---------- */
  const R = 158, top = new T.MeshStandardMaterial({ color: '#7cc79a', roughness: 1, envMapIntensity: .1 }), tape = tex(ruler()); tape.wrapS = T.RepeatWrapping; tape.repeat.set(3, 1);
  { const cyl = (a, b, h, y, m, p = plate) => { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, 72), m); o.position.y = y; o.receiveShadow = true; p.add(o); return o; }; const wood = std({ color: '#e2a56c', roughness: .6 }), band = new T.MeshBasicMaterial({ map: tape }); cyl(R, R, 15, -7.5, [band, top, top]); cyl(R + 5, R + 9, 13, -21, wood, stage); cyl(R + 9.500, R + 9.500, 2.500, -28.500, std({ color: INK }), stage); }
  const post = new T.Mesh(new T.CylinderGeometry(3.500, 3.500, 1, 14), std({ color: '#ffd23f', roughness: .3, metalness: .5, envMapIntensity: 1 })); stage.add(post);
  function place(p) {
    pieces.forEach(q => drop(q.g)); top.color.set(p.mat); pieces = p.set.map((d, i) => {
      const s = piece(d), g = new T.Group(), a = i * 2.4 + .9, h = d[2] * (s.up ? 1.15 : 1.4), m = new T.Mesh(new T.PlaneGeometry(h * s.w / s.h, h).translate(0, h / 2, 0), new T.MeshBasicMaterial({ transparent: true, alphaTest: .4 })), back = new T.Mesh(m.geometry, new T.MeshBasicMaterial({ color: INK, transparent: true, alphaTest: .4 })); back.position.set(1.6, -.6, -3); m.visible = back.visible = false; const card = new T.Group(); card.add(back, m); g.add(card);
      const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = s.W; cv.height = s.H; cv.getContext('2d').drawImage(im, 0, 0, s.W, s.H); m.material.map = back.material.alphaMap = null; m.material.map = tex(cv); const sh = document.createElement('canvas'); sh.width = s.W; sh.height = s.H; const c = sh.getContext('2d'); c.drawImage(im, 0, 0, s.W, s.H); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, s.W, s.H); back.material.map = tex(sh); m.material.needsUpdate = back.material.needsUpdate = true; m.visible = back.visible = true; onready(); }; im.src = s.url;
      const y = s.up ? 58 + (i % 3) * 10 : 0; if (y) { const rod = new T.Mesh(new T.CylinderGeometry(1.300, 1.300, y + 6, 8).translate(0, (y + 6) / 2, 0), new T.MeshBasicMaterial({ color: INK })); g.add(rod); } card.position.y = y;
      const r = s.up ? 92 : 120 + (i % 2) * 14; g.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); plate.add(g); g.scale.setScalar(.0001); return { g, card, up: s.up, k: 0, v: 0, on: false, wait: 0, hop: 0, ph: i * 1.7 };
    });
  }
  let onready = () => { };

  /* ---------- le hérisson ---------- */
  const hog = new T.Group(), hogIn = new T.Group(); hog.add(hogIn); stage.add(hog); const spots = [];
  {
    const add = (geo, color, p, s = [1, 1, 1], o = {}, parent = hogIn) => { const m = new T.Mesh(geo, std({ color, ...o })); m.position.set(...p); m.scale.set(...s); m.castShadow = true; parent.add(m); return m; }, S = new T.SphereGeometry(1, 28, 20);
    add(S, '#8a4f32', [-3, 22, 0], [25, 22, 21]); add(S, '#ffdcb0', [15, 17, 0], [15, 14, 14.500]); const snout = add(new T.SphereGeometry(1, 22, 16), '#ffdcb0', [28, 14, 0], [11, 7, 7.500]); add(S, INK, [38.500, 16, 0], [3.600, 3.400, 3.600], { roughness: .15, envMapIntensity: 1 });
    for (const z of [-1, 1]) { const e = new T.Group(); e.position.set(24, 22, z * 8.500); hogIn.add(e); add(S, INK, [0, 0, 0], [2.700, 3.400, 2.700], { roughness: .1, envMapIntensity: 1 }, e); add(S, '#fff', [1.700, 1.500, z * 1.300], [1, 1, 1], { emissive: '#ffffff', emissiveIntensity: .7 }, e); hogIn.userData['e' + z] = e; add(S, '#e8b98c', [9, 31, z * 12], [5, 5.500, 3]); add(S, '#ff9db5', [21, 14, z * 12], [3.500, 2.500, 2]); for (const x of [-14, 10]) add(S, '#e8b98c', [x, 3, z * 10], [6.500, 3.600, 5]); }
    const scarf = add(new T.TorusGeometry(14, 2.900, 10, 30), '#ffd23f', [7, 17, 0], [1, 1, 1], { roughness: .6 }); scarf.rotation.y = Math.PI / 2; scarf.rotation.x = .15; add(new T.BoxGeometry(2, 14, 6), '#ffd23f', [10, 9, 14], [1, 1, 1], { roughness: .6 });
    const q = new T.InstancedMesh(new T.ConeGeometry(1.900, 9, 6).translate(0, 3, 0), std({ color: '#5b2f1f', roughness: .8 }), 130), M = new T.Matrix4(), r = new Q(); let n = 0; for (let i = 0; i < 260 && n < 130; i++) { const y = 1 - (i + .5) / 260 * 2, a = i * 2.39996, k = Math.sqrt(1 - y * y), d = new V3(Math.cos(a) * k, y, Math.sin(a) * k); if (d.y < -.25 || d.x > .42 + d.y * .3) continue; r.setFromUnitVectors(Y, new V3(d.x - .35, d.y + .15, d.z).normalize()); M.compose(new V3(-3 + d.x * 24, 22 + d.y * 21, d.z * 20), r, new V3(1, 1, 1)); q.setMatrixAt(n++, M); } q.count = n; q.castShadow = true; hogIn.add(q);
    for (let i = 0; i < 18; i++) { const a = .35 + (i % 6) * .42, b = [-.62, 0, .62][Math.floor(i / 6)] + (i % 2 ? .16 : -.1), d = new V3(-Math.cos(a) * .9, Math.sin(a), Math.sin(b) * 1.1).normalize(); spots.push({ d, p: new V3(-3 + d.x * 24, 22 + d.y * 21, d.z * 20), c: (i * 4 + 1) % 7, k: 0 }); } spots.sort((a, b) => (a.p.x * 7 + a.p.z * 13) % 11 - (b.p.x * 7 + b.p.z * 13) % 11);
  }

  /* ---------- cadrage ---------- */
  /** Le bas du tissu au milieu du vêtement (l'entrejambe pour un pantalon) : c'est là que le mât s'enfonce. */
  const under = s => Math.max(...s.map(([x, y], i) => { const [a, b] = s[(i + 1) % s.length]; return x * a <= 0 && x !== a ? mix(y, b, x / (x - a)) : 0; }));
  function frame(w, h, box) {
    W.w = w; W.h = h; const best = Math.min(devicePixelRatio || 1, 2); W.ratio = Math.min(W.ratio0 || best, best); gl.setPixelRatio(W.ratio); gl.setSize(w, h, false);
    const band = clamp(box.height * .245, 74, 168), room = box.height - band, z = C * 2.72, tall = gh + z * .5 + (lv.garment.pompon || lv.garment.anse ? .2 : 0) + C * 2.7; W.s = Math.min((Math.min(box.width, 560) - 10) / (2 + C * 2.7), room / tall); W.cy = box.top + room / 2 + (lv.garment.pompon || lv.garment.anse ? .08 * W.s : 0); W.cx = box.left + box.width / 2; W.floor = box.top + box.height - band * .5;
    const d = h / (2 * Math.tan(FOV * Math.PI / 360) * W.s); cam.aspect = w / h; cam.near = d * .4; cam.far = d * 2.2; cam.position.set(0, d * Math.sin(TILT), d * Math.cos(TILT)); cam.lookAt(0, 0, 0); cam.setViewOffset(w, h, w / 2 - W.cx, h / 2 - W.cy, w, h); W.zoom = W.zoom || 1; cam.zoom = 1; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const k = Math.min(box.width * .4, 200) / R * clamp(band / 118, .72, 1.25); W.k = k / W.s; stage.scale.setScalar(W.k); stage.position.y = -(W.floor - W.cy) / W.s / Math.cos(TILT); hog.position.set(-Math.min(box.width * .42, 230) / k + 36, 0, R * .66); hog.rotation.y = -.55; hog.scale.setScalar(1.22);
    const y0 = gh / 2 - under(lv.garment.shape) - stage.position.y; post.scale.y = Math.max(1, y0 / W.k + 12); post.position.y = post.scale.y / 2;
    const r = 2; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r * 1.35, near: .1, far: 14 }); sun.shadow.camera.updateProjectionMatrix(); sun.position.set(-2.600, 4.600, 4.800); sun.target.position.set(0, -.2, 0);
  }

  /* ---------- épingles ---------- */
  const m4 = new T.Matrix4(), q0 = new Q(), v0 = new V3(), v1 = new V3(), v2 = new V3(), s0 = new V3(), toyQ = new Q();
  /** Une épingle : tête en `p`, dirigée vers `d`, longueur et taille en unités du monde. */
  function draw(p, d, len, u, color, red = 0, glow = 0) {
    q0.setFromUnitVectors(Y, d); const put = (L, r, l, c, g = 0) => { s0.set(r, l, r); m4.compose(v2.copy(p).addScaledVector(d, g), q0, s0); L.add(m4, c); }, col = red ? c0.copy(COL[color]).lerp(RED, red) : COL[color];
    put(rods, u * .052, len, red ? c1.copy(STEEL).lerp(RED, red) : STEEL); put(lineR, u * .084, len + u * .035, DARK, 0); s0.setScalar(u * .285); m4.compose(p, q0, s0); heads.add(m4, col); s0.setScalar(u * .322); m4.compose(p, q0, s0); lineH.add(m4, DARK);
    if (glow) { const c = red ? RED : glow > 1 ? GOLD : WHITE; s0.setScalar(u * .43); m4.compose(p, q0, s0); glowH.add(m4, c); put(glowR, u * .19, len + u * .1, c); }
  }
  const lots = [heads, rods, lineH, lineR, glowH, glowR, chalk, confetti];
  /** Position de la tête et direction d'une épingle dans le monde, avancée de `shift` cases. */
  function world(i, shift = 0, p = new V3(), d = new V3()) { const e = lv.pins[i], h = head(e); at(...h, p); way(e, d); p.addScaledVector(d, shift * C); p.applyMatrix4(toy.matrixWorld); d.applyQuaternion(toyQ).normalize(); return { p, d }; }
  const length = p => { at(p.x, p.y, p.z, v0); at(...head(p), v1); return v0.distanceTo(v1) + (p.up ? C * 1.1 : 0); };
  /** Où sort la bulle du hérisson, en pixels. */
  const screen0 = () => { stage.updateMatrixWorld(true); const [x, y] = pr(hogIn.localToWorld(new V3(34, 38, 0))); return [x, y]; };
  const hogPoint = (v = new V3()) => hogIn.localToWorld(v.set(-6, 50, 0));
  /** Place du bord de l'écran pour une épingle qui s'en va : distance en cases jusqu'à sortir du vêtement. */
  const leave = i => { const p = lv.pins[i], G = lv.grid; let [x, y, z] = head(p), n = 0; while (n < 30 && x > -2.5 && x < G.W + 2.5 && y > -2.5 && y < G.H + 2.5 && Math.abs(z) < 5) { x += p.dx; y += p.dy; z += p.dz; n++; } return n * Math.hypot(p.dx, p.dy, p.dz) + .4; };

  function pose(t) { toy.rotation.set(W.pitch, 0, 0); toyQ.setFromAxisAngle(X, W.pitch).multiply(q0.setFromAxisAngle(Y, W.yaw + W.spin)); toy.quaternion.copy(toyQ); const q = W.squash; toy.scale.set(1 + q * .05, 1 - q * .06, 1 + q * .05); toy.position.set(0, W.lift, 0); toy.updateMatrixWorld(true); plate.rotation.y = (W.yaw + W.spin) * 1; stage.updateMatrixWorld(true); }
  /** S : l'état affiché, fourni par main.js. */
  function render(S, dt) {
    pose(S.t); lots.forEach(l => l.start()); const near = [];
    S.V.forEach((v, i) => {
      if (v.gone || v.born <= 0) return; const p = lv.pins[i], len = length(p); if (v.back) { const b = v.back; draw(b.p, b.d, len * mix(1, .5, b.k), C * mix(1, W.k * 16 / C, b.k), v.c); return; }
      const { p: w, d } = world(i, v.shift, v0.clone(), new V3()), k = v.born; if (v.wob) d.applyAxisAngle(Z, Math.sin(v.wob * 26) * v.wob * .1); if (k < 1) w.addScaledVector(d, (1 - k) * C * 3); draw(w, d, len * mix(.3, 1, k), C * mix(.4, 1, k), v.c, v.red, v.lit);
    });
    spots.forEach((s, i) => { const on = i < S.spines ? 1 : 0; s.k += (on - s.k) * Math.min(1, dt * 14); if (s.k > .02) { const r = hogIn.matrixWorld, d = s.d.clone().transformDirection(r); draw(s.p.clone().addScaledVector(s.d, 9 + s.k * 12 + (i % 3) * 2.500).applyMatrix4(r), d, W.k * 26, W.k * 17 * s.k, s.c); } });
    // la craie : la trajectoire de l'épingle tenue
    for (const i of S.aim) { const { p, d } = world(i, 0, v0.clone(), new V3()), n = 26; q0.setFromUnitVectors(Y, d); for (let k = 0; k < n; k++) { const f = (k + (S.t * 2.5) % 1) * C * .55 + C * .5; s0.set(C * .06, C * .06, C * .06); m4.compose(p.clone().addScaledVector(d, f), q0, s0); chalk.add(m4, WHITE); } }
    // boutons, fils, pièces
    sewn.forEach((b, i) => { const s = S.B[i]; b.m.visible = s.off < 1; const o = s.off, sg = Math.sign(b.z0); b.m.position.z = b.z0 + sg * o * C * 7; b.m.position.y = at(lv.buttons[i].x, lv.buttons[i].y, 0, v0).y + (Math.sin(o * 2.6) * 1.2 - o * o * 2.4) * C * 3; b.m.scale.setScalar(o ? 1 - o * .6 : 1 + (s.wob ? Math.sin(s.wob * 24) * s.wob * .16 : 0)); b.m.rotation.z = o * 12; const n = b.k ? Math.max(1, b.k - S.out) : 0; if (b.k && n !== s.n) { s.n = n; b.face.material.map?.dispose(); b.face.material.map = tex(buttonTop(n, look.tint[3], 'Swashed,Georgia,serif')); } });
    for (const c of cords) { const a = S.V[c.a], b = S.V[c.b]; c.m.visible = !(a.gone || b.gone || a.flying || b.flying || a.born < 1 || b.born < 1); const key = (a.shift || 0).toFixed(2) + (b.shift || 0).toFixed(2); if (!c.m.visible || c.k === key) continue; c.k = key; const e = [c.a, c.b].map(i => { const p = lv.pins[i], v = at(...head(p)); return v.addScaledVector(way(p, v1), (S.V[i].shift || 0) * C); }), l = e[0].distanceTo(e[1]), mid = e[0].clone().add(e[1]).multiplyScalar(.5), side = Math.sign(e[0].z + e[1].z) || 1; mid.z += side * (C * .5 + l * .22); mid.y -= l * .2; const cv = new T.QuadraticBezierCurve3(e[0], mid, e[1]); c.m.geometry.dispose(); const g = new T.TubeGeometry(cv, 24, C * .05, 7); c.m.geometry = g; if (!c.r) { c.r = [0, 1].map(() => { const m = new T.Mesh(new T.TorusGeometry(C * .3, C * .055, 8, 22), c.m.material); c.m.add(m); return m; }); } c.r.forEach((m, j) => { m.position.copy(e[j]); m.quaternion.setFromUnitVectors(Z, way(lv.pins[[c.a, c.b][j]], v1)); }); }
    let live = false; for (const p of pieces) { if (p.wait > 0) { p.wait -= dt; live = true; continue; } const goal = p.on ? 1 : 0; for (let n = 0; n < 2; n++) { p.v += ((goal - p.k) * 260 - p.v * 15) * dt / 2; p.k += p.v * dt / 2; } if (Math.abs(goal - p.k) > .003 || Math.abs(p.v) > .01) live = true; p.hop = Math.max(0, p.hop - dt); if (p.hop) live = true; const k = Math.max(.0001, p.k), j = p.hop ? Math.abs(Math.sin(p.hop * 7)) : 0; p.g.visible = k > .01; p.g.scale.set(k * (1 - j * .05), k * (1 + j * .08), k); p.g.position.y = j * 13; p.g.rotation.y = -plate.rotation.y; p.card.rotation.z = (1 - Math.min(1, p.k)) * -1.300 + Math.sin(S.t * 1.7 + p.ph) * (p.up ? .07 : .022); }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; } b.v.y -= 4.200 * dt; b.v.multiplyScalar(1 - dt * 1.300); b.p.addScaledVector(b.v, dt); q0.setFromAxisAngle(b.a, b.t * b.w); s0.setScalar(b.s * Math.min(1, (b.life - b.t) * 3)); m4.compose(b.p, q0, s0); confetti.add(m4, b.c); live = true; }
    const blink = S.t % 4.300 < .13 ? .1 : 1; for (const z of [-1, 1]) hogIn.userData['e' + z].scale.y = blink;
    lots.forEach(l => l.end()); gl.render(scene, cam); return live;
  }
  /** Le hérisson bouge : hauteur, écrasement, tour, frisson. */
  function hogPose(y, sq, turn, shiver) { hogIn.position.y = y * 34; hogIn.scale.set(1 + sq * .14, 1 - sq * .16, 1 + sq * .14); hogIn.rotation.set(shiver * .22, turn * Math.PI * 2, shiver * .16); }
  function burst(p, n, k = 1, unit = 1 / W.s) { for (let i = 0; i < n && bits.length < 200; i++) { const a = Math.random() * 6.3, e = Math.random() * 1.6 - .4, r = (70 + Math.random() * 210) * unit * k; bits.push({ p: p.clone(), v: new V3(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r + 150 * unit * k, Math.sin(a) * Math.cos(e) * r), a: new V3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), w: 5 + Math.random() * 10, s: (6 + Math.random() * 6) * unit, c: COL[i % COL.length], t: 0, life: 1 + Math.random() * .8 }); } }

  /* ---------- toucher ---------- */
  const caster = new T.Raycaster(), pr = v => { v.project(cam); return [(v.x + 1) / 2 * W.w, (1 - v.y) / 2 * W.h, v.z]; };
  /** L'épingle sous le doigt : la plus proche à l'écran, si le vêtement ne la cache pas. */
  function pick(x, y, V) {
    const u = C * W.s, list = []; lv.pins.forEach((p, i) => { if (V[i].gone || V[i].flying) return; const { p: a, d } = world(i, 0, new V3(), new V3()), len = length(p) - (p.up ? C * .7 : 0), b = a.clone().addScaledVector(d, -len), A = pr(a.clone()), B = pr(b.clone()), dx = B[0] - A[0], dy = B[1] - A[1], l = dx * dx + dy * dy, t = l ? clamp(((x - A[0]) * dx + (y - A[1]) * dy) / l) : 0, dist = Math.min(Math.hypot(x - A[0] - t * dx, y - A[1] - t * dy), Math.max(0, Math.hypot(x - A[0], y - A[1]) - u * .25)); if (dist < Math.max(19, u * .62)) { const q = a.lerp(b, t); list.push({ i, v: dist, q, z: q.distanceTo(cam.position) }); } });
    // à distance égale, celle de devant passe avant
    const front = Math.min(...list.map(o => o.z)); list.forEach(o => { o.v += (o.z - front) * W.s * .3; }); list.sort((a, b) => a.v - b.v);
    for (const o of list) { v0.copy(o.q).sub(cam.position); const far = v0.length(); caster.set(cam.position, v0.normalize()); const hit = caster.intersectObject(body, false)[0]; if (!hit || hit.distance > far - C * .3) return o.i; } return -1;
  }
  /** L'angle qui montre le mieux l'épingle i. */
  const facing = i => { const p = lv.pins[i], z = p.z + p.dz * p.n / 2; if (Math.abs(z) >= 2) return z > 0 ? 0 : Math.PI; const x = p.x + p.dx * p.n / 2 - lv.grid.half; return x > 0 ? -.75 : .75; };
  function screen(i) { const { p } = world(i, 0, new V3(), new V3()); return pr(p); }
  let slow = 0, seen = 0; function watch(dt) { if (dt > .08) return; slow += dt; if (++seen < 90) return; const avg = slow / seen; slow = seen = 0; if (avg > .024 && W.ratio > 1.25) { W.ratio0 = W.ratio - .35; gl.setPixelRatio(W.ratio = W.ratio0); gl.setSize(W.w, W.h, false); } }
  return { W, dress, place, frame, render, pick, facing, leave, world, screen, screen0, hogPoint, hogPose, burst, watch, toy, stage, pieces: () => pieces, set onready(f) { onready = f; }, gl, spines: spots.length, pieceAt: (i, v = new V3()) => pieces[i].card.getWorldPosition(v) };
}
