// Affichage : lit l'état de la course et le dessine, sans jamais le modifier.
import { T, U, Batch, puffs, state, bend, box } from './forme.js';
import * as D from './decor.js';
import { createWorld, ZONES, zoneAt } from './monde.js';
import { createFox, createGoose } from './filou.js';
import { laneX } from './sim.js';
import { ROOF, UNIT, FLY, POWERS } from './data.js';

const TINT = { aimant: 0xff5a4a, ressort: 0x4fd0e8, double: 0xc07aff, casserole: 0xdfe9f5, volant: 0xffc83a }, H = Math.PI / 2, WHITE = new T.Color(1, 1, 1), still = matchMedia('(prefers-reduced-motion: reduce)');
export function createView(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, .5, .3, 220); scene.fog = new T.Fog(0xffffff, 42, 138);
  const hemi = new T.HemisphereLight(0xffffff, 0x888888, 2), sun = new T.DirectionalLight(0xffffff, 3); sun.position.set(9, 17, 7); sun.target.position.set(0, 0, -11); scene.add(hemi, sun, sun.target);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 24, bottom: -17, near: 1, far: 52 }); sun.shadow.mapSize.set(1024, 1536); sun.shadow.bias = -.001; sun.shadow.normalBias = .03; sun.shadow.radius = 2.5;
  const world = createWorld(scene), mat = world.mat, cast = { cast: true }, B = {}, lot = (k, f, max, o) => { B[k] = new Batch(scene, f(), max, mat, o); };
  D.low.forEach((f, i) => lot('bas' + i, f, 14, cast)); D.high.forEach((f, i) => lot('haut' + i, f, 14, cast)); lot('mi', D.mid, 14, cast); D.vans.forEach((f, i) => lot('van' + i, f, 26, cast)); lot('ramp', D.ramp, 8, cast); lot('tri', D.trike, 8, cast); lot('coin', D.coin, 150, cast); for (const k in D.bonus) lot(k, D.bonus[k], 3, cast);
  B.bit = new Batch(scene, box(.2, .07, .2).toNonIndexed(), 160, bend(new T.MeshLambertMaterial()), {}); const FX = new Float32Array(36 * 4); B.bit.mesh.geometry.setAttribute('fx', new T.BufferAttribute(FX, 4));
  const disc = (c, o) => { const m = new T.Mesh(new T.CircleGeometry(.5, 26).rotateX(-H), new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, ...o })); m.renderOrder = 2; scene.add(m); return m; };
  const blob = disc(0x20122a, { opacity: .3 }), bubble = new T.Mesh(new T.SphereGeometry(1.05, 22, 16), new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: .16, depthWrite: false, fog: false })); scene.add(bubble); bubble.visible = false;
  const glow = puffs(scene, 420, true), dust = puffs(scene, 260, false), goose = createGoose(mat); scene.add(goose.root);
  let fox, quality = 'haute', ratio = 1; const bits = [], eye = new T.Vector3(), aim = new T.Vector3(), c1 = new T.Color();
  const V = { t: 0, x: 0, fov: 0, shake: 0, swing: 1, gx: 0, gz: 6, step: 0, cheer: 0, turn: 0, flip: false, bend: 0, zone: 0, land: 0, sway: 0, dd: 0 };
  function wear(id) { if (fox?.skin === id) return; if (fox) { scene.remove(fox.root); fox.root.traverse(o => o.geometry?.dispose()); } fox = createFox(mat, id); scene.add(fox.root); fox.root.traverse(o => { if (o.isMesh) o.castShadow = state.rich; }); fox.pose(0, 'repos'); }

  function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); cam.aspect = w / Math.max(1, h); V.base = Math.min(76, Math.max(52, 2 * Math.atan(.355 / cam.aspect) * 57.3)); V.fov = V.base; cam.fov = V.fov; cam.updateProjectionMatrix(); tune.n = tune.t = 0; }
  const tune = { t: 0, n: 0, last: 0, done: false }, best = () => Math.min(devicePixelRatio || 1, 2);
  function setQuality(q, start) { quality = q; const rich = state.rich = q !== 'légère'; ratio = rich ? Math.min(best(), start || 2) : Math.min(best(), 1.25); scene.traverse(o => { if (o.userData.cast) o.castShadow = rich; }); sun.castShadow = rich; renderer.shadowMap.needsUpdate = true; Object.assign(tune, { t: 0, n: 0, last: 0, done: false }); resize(); }
  // Baisse la finesse si le téléphone ne suit pas, sans rien recompiler en pleine course.
  function watch(dt) { if (tune.done || dt > .09) return; tune.t += dt; if (++tune.n < 100) return; const avg = tune.t / tune.n; tune.t = tune.n = 0; if (tune.last && avg > tune.last * .93) { tune.done = true; if (avg > .03 && avg < .036) { ratio = Math.min(best(), ratio + .25); resize(); } return; } if (avg < .0195) { tune.last = 0; return; } tune.last = avg; if (ratio > 1) { ratio = Math.max(1, ratio - .25); resize(); } else tune.done = true; }

  function burst(x, y, z, n, colors, p = 1) { for (let i = 0; i < n && bits.length < 150; i++) bits.push({ x: x + (Math.random() - .5), y: y + Math.random() * .8, z, vx: (Math.random() - .5) * 8 * p, vy: 2 + Math.random() * 6 * p, vz: (Math.random() - .7) * 7 * p, a: Math.random() * 6, b: Math.random() * 6, w: 6 + Math.random() * 12, s: .6 + Math.random() * 1.1, t: 0, c: new T.Color(colors[i % colors.length]) }); }
  const ringOf = (n, f) => { for (let i = 0; i < n; i++) f(i / n * 6.283, i); };
  function fx(e, G) {
    const x = G.x, y = G.y;
    if (e.k === 'coin') { for (let i = 0; i < 4; i++) glow.emit(e.x + (Math.random() - .5) * .4, e.y + (Math.random() - .5) * .4, -.2, { c: 0xffd75a, vx: (Math.random() - .5) * 3, vy: 1 + Math.random() * 3, s0: .4, s1: .08, life: .35, a: .95, stay: 1 }); glow.emit(e.x, e.y, 0, { c: 0xffc83a, s0: .6, s1: 1.7, life: .2, a: .5, stay: 1 }); }
    if (e.k === 'jump') { V.flip = !e.spring && Math.random() < .3; ringOf(e.spring ? 12 : 6, a => dust.emit(x, y + .12, .1, { c: 0xf3e4c8, vx: Math.cos(a) * 2.3, vz: Math.sin(a) * 2.3, vy: .5, s0: .25, s1: .8, life: .4, a: .5 })); if (e.spring) ringOf(14, a => glow.emit(x, y + .2, 0, { c: 0x5fe0ff, vx: Math.cos(a) * 3, vz: Math.sin(a) * 3, vy: 2, s0: .5, s1: .1, life: .45, stay: 1 })); }
    if (e.k === 'land') { V.land = 1; ringOf(8, a => dust.emit(x, y + .1, 0, { c: 0xf3e4c8, vx: Math.cos(a) * 2.6, vz: Math.sin(a) * 2, vy: .4, s0: .25, s1: .9, life: .42, a: .5 })); }
    if (e.k === 'bump') { V.shake = .5; ringOf(7, a => glow.emit(x + Math.cos(a) * .5, y + 1.75, Math.sin(a) * .4, { c: 0xffe27a, vx: Math.cos(a) * 1.5, vy: 1, s0: .45, s1: .1, life: .6, stay: 1 })); }
    if (e.k === 'smash') { V.shake = .6; burst(laneX(e.o.l), .6, 0, 22, [0xd9a566, 0xa9713f, 0xe8452e, 0xffc32e]); }
    if (e.k === 'saved') { V.shake = .7; burst(x, y + 1.4, 0, 14, [0xc9d2dc, 0xe2362c, 0xffffff]); ringOf(12, a => glow.emit(x, y + 1, 0, { c: 0xbfe4ff, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, s0: .7, s1: .1, life: .5, stay: 1 })); }
    if (e.k === 'power') { ringOf(20, (a, i) => glow.emit(x + Math.cos(a) * .7, y + .3 + i * .07, Math.sin(a) * .7, { c: TINT[e.id], vx: Math.cos(a) * 1.5, vy: 3, vz: Math.sin(a) * 1.5, s0: .6, s1: .1, life: .7, stay: 1 })); }
    if (e.k === 'die') { V.shake = 1; burst(x, y + .8, -.4, 16, [0xf07a24, 0xffffff, 0xe2362c, 0xd99441], .8); ringOf(12, a => dust.emit(x, y + .4, 0, { c: 0xf3e4c8, vx: Math.cos(a) * 3, vy: 1 + Math.random(), vz: Math.sin(a) * 3, s0: .4, s1: 1.7, life: .8, a: .6 })); if (e.by === 'oie') ringOf(16, a => dust.emit(x, y + 1, .4, { c: 0xffffff, vx: Math.cos(a) * 2, vy: 2 + Math.random() * 2, vz: Math.sin(a) * 2, g: 5, s0: .2, s1: .2, life: 1.2, a: .95 })); }
    if (e.k === 'bravo') { world.bravo(); if (e.up) { const n = e.l === 7 ? 26 : 10; for (const s of [-1, 1]) for (let i = 0; i < n / 2; i++) glow.emit(s * (3.9 + Math.random() * 1.5), .3 + Math.random(), -5 - Math.random() * 16, { c: [0xffd75a, 0xff7ab0, 0x5fe0ff][i % 3], vy: 3 + Math.random() * 4, vx: -s * Math.random(), g: 4, s0: .55, s1: .1, life: 1, a: .95 }); if (e.l === 7) for (const s of [-1, 1]) burst(s * 4.4, 1.5, -11, 24, [0xffc22e, 0xe2432f, 0x2c9fb5, 0xffffff, 0xff7ab0], 1.1); } else if (e.l === 7) for (const s of [-1, 1]) burst(s * 4.4, 1.2, -12, 6, [0xffc22e, 0xe2432f, 0x2c9fb5, 0xffffff], .9); }
    if (e.k === 'dress') { V.cheer = 1.3; ringOf(26, (a, i) => glow.emit(Math.cos(a) * .8, .2 + i * .07, Math.sin(a) * .8, { c: [0xffd75a, 0xff7ab0, 0x5fe0ff][i % 3], vy: 1.5, vx: Math.cos(a), s0: .5, s1: .1, life: .9, stay: 1 })); burst(0, 1.2, 0, 18, [0xffc22e, 0xe2432f, 0x2c9fb5, 0xffffff], .7); }
  }

  function obstacles(G, zone) {
    for (const o of G.obs) {
      const x = laneX(o.l), z = G.d - o.s; if (z < -140) continue; const Z = ZONES[zoneAt(o.s)], q = zoneAt(o.s);
      if (o.k === 'bas') B['bas' + (o.w === 3 ? 0 : o.w ? Z.low : 1)].add(x, 0, z + .3);
      else if (o.k === 'mi') B.mi.add(x, 0, z + .1); else if (o.k === 'haut') B['haut' + (o.w ? Z.high : 0)].add(x, 0, z);
      else if (o.k === 'tri') { B.tri.add(x, Math.abs(Math.sin(V.t * 22)) * .025, z, 1, 1, 1, 0, D.TINTS[(o.w + 1) % 5], 0, Math.sin(V.t * 13) * .02); for (const s of [-.5, .5]) glow.add(x + s, .98, z + .1, 1.1 + Math.sin(V.t * 9) * .15, 0xffe9a0, .8); if (o.go && Math.random() < .25) dust.emit(x, .3, z - 3, { c: 0xe8e0d8, vy: .8, s0: .2, s1: .9, life: .7, a: .4 }); }
      else for (let i = 0, n = Math.round(o.len / UNIT); i < n; i++) { const w = (o.w + i * 3) % 5, k = q === 2 ? (w < 3 ? 1 : 0) : q === 3 ? (w < 4 ? 2 : 0) : w === 4 && q === 0 ? 1 : 0; B['van' + k].add(x, 0, z - i * UNIT, 1, 1, 1, 0, k === 2 ? D.FAIR[(w + i) % 5] : D.TINTS[w]); if (!i && o.ramp) B.ramp.add(x, 0, z); }
    }
    const a = V.t * 3.4; for (const c of G.coins) { if (c.got) continue; const z = G.d - c.s; if (z < -120) continue; B.coin.add(c.x, c.y + Math.sin(V.t * 4 + c.s * .7) * .05, z, 1.12, 1.12, 1.12, a + c.s * .35); if (z > -45) glow.add(c.x, c.y, z, 1.05, 0xffb52e, .22 + cur().night * .2); }
    for (const i of G.items) { if (i.got) continue; const z = G.d - i.s, y = i.y + .12 + Math.sin(V.t * 3) * .12; B[i.k].add(i.x, y, z, 1.15, 1.15, 1.15, V.t * 1.9); glow.add(i.x, y, z, 3.1 + Math.sin(V.t * 5) * .3, TINT[i.k], .62); glow.add(i.x, .15, z, 2, TINT[i.k], .4); if (z > -40 && Math.random() < .2) glow.emit(i.x + (Math.random() - .5), y - .4, z, { c: TINT[i.k], vy: 1.6, s0: .35, s1: .05, life: .7, a: .9 }); }
  }
  const cur = () => world.cur;

  function draw(G, dt, scr) {
    V.t += dt; U.uTime.value = V.t; const menu = scr === 'menu', over = G.phase === 'over', roll = V.last !== undefined && G.d >= V.last ? G.d - V.last : 0; V.last = G.d; V.dd = roll;
    const M = world.mood(G.d); scene.fog.color.copy(M.hor); hemi.color.copy(M.sky); hemi.groundColor.copy(M.floor); hemi.intensity = M.hemi; sun.color.copy(M.sun); sun.intensity = M.sunP; U.uRim.value.copy(M.rim); U.uSunC.value.copy(M.sun).multiplyScalar(.5 + M.sunP * .16);
    V.bend += ((menu ? 0 : Math.sin(G.d * .0052) * .00115 + Math.sin(G.d * .0021 + 1) * .0007) - V.bend) * Math.min(1, dt * 1.5); U.uBend.value.set(V.bend, .00105);
    glow.start(); dust.start(); for (const k in B) B[k].start(); if (menu) world.showAll(); else if (scr !== 'warm') world.show(G.level); world.draw(G.d, glow, dt, G.v); obstacles(G); const boom = world.fireworks(dt, M.night > .7);

    /* Filou */
    const fly = G.fly > 0, tx = laneX(G.lane), vx = Math.abs(tx - G.x) > .02 ? Math.sign(tx - G.x) * 13 : 0, mode = menu ? 'repos' : over ? 'chute' : fly ? 'vol' : G.roll > 0 ? 'roulade' : G.air ? 'saut' : 'course';
    V.cheer = Math.max(0, V.cheer - dt); V.land = Math.max(0, V.land - dt * 5); const f = fox.root; f.position.set(menu ? 0 : G.x, menu ? 0 : G.y, over ? -Math.min(0, 0) + (G.by === 'choc' ? Math.min(.9, G.endT * 2.4) : 0) : 0);
    fox.pot.visible = G.on.casserole > 0 && !menu; fox.magnet.visible = G.on.aimant > 0 && !menu; fox.kite.visible = fly; fox.springs.forEach(s => { s.visible = G.on.ressort > 0 && !menu; });
    V.swing += ((menu ? 1 : 0) - V.swing) * (1 - Math.exp(-dt * 4.2)); if (scr === 'warm') V.swing = 0; f.rotation.y = menu ? Math.PI + .28 + V.turn : V.swing > .02 ? V.swing * 2.6 : 0; const sq = V.land * .13; f.scale.set(1.08 + sq, 1.08 - sq, 1.08 + sq);
    fox.pose(dt, mode, { vx, vy: G.vy, flip: V.flip && G.on.ressort <= 0, cadence: 9.5 + G.v * .38, cheer: Math.min(1, V.cheer * 2) }); fox.root.visible = !(G.grace > .4 && !fly && !over && G.revives && Math.sin(V.t * 40) > .55);
    const gy = floorOf(G); blob.position.set(f.position.x, gy + .035, f.position.z); blob.scale.setScalar(1.15 / (1 + (f.position.y - gy) * .25)); blob.material.opacity = state.rich ? .14 : .32; blob.visible = f.position.y - gy < 5;
    bubble.visible = scr === 'warm' || (G.on.casserole > 0 && !menu); bubble.position.set(f.position.x, f.position.y + (G.roll > 0 ? .5 : .95), 0); bubble.material.opacity = .07 + Math.sin(V.t * 5) * .035; if (G.on.casserole < 2) bubble.material.opacity *= Math.sin(V.t * 18) > 0 ? 1 : .2;
    if (!menu && !over && !G.air) { V.step += roll; if (V.step > 1.5) { V.step = 0; dust.emit(G.x + (Math.random() - .5) * .3, G.y + .1, .35, { c: M.night > .5 ? 0xb9a9d8 : 0xf0dfc0, vy: .7, vx: (Math.random() - .5), s0: .15, s1: .65, life: .45, a: .42 }); } }
    if (G.on.aimant > 0 && !over) for (let i = 0; i < 2; i++) { const a = V.t * 5 + i * 3.14; glow.add(G.x + Math.cos(a) * 1.1, G.y + 1 + Math.sin(a * 1.3) * .4, Math.sin(a) * 1.1, .6, TINT.aimant, .8); }
    if (G.on.double > 0 && !over && Math.random() < .5) glow.emit(G.x + (Math.random() - .5) * .8, G.y + Math.random() * 1.5, .3, { c: TINT.double, vy: 1, s0: .45, s1: .05, life: .6, a: .9 });

    /* l'oie */
    const near = G.chase > 0, show = !menu && (near || G.t < 3.2 || (over && G.by === 'oie') || (over && G.endT > .5)), gz = over ? (G.endT > .25 ? 1.35 : 2.2) : near ? 2.35 + Math.sin(V.t * 2) * .18 : G.t < 3.2 ? 2.6 + Math.max(0, G.t - 1.2) * 2.8 : 9; V.gz += ((show ? gz : 9) - V.gz) * Math.min(1, dt * (over ? 5 : 3)); V.gx += (G.x - V.gx) * Math.min(1, dt * 6);
    goose.root.visible = scr === 'warm' || (!menu && V.gz < 8); goose.root.position.set(V.gx + (over ? 0 : Math.sin(V.t * 3) * .22), G.y > 1 && !G.air && !fly ? G.y : Math.max(0, over ? G.y : 0), V.gz); goose.root.scale.setScalar(1.12); goose.pose(dt, over ? 'pique' : 'course');

    /* éclats */
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > 1.4) { bits.splice(i, 1); continue; } b.vy -= 20 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt + roll * .8; if (b.y < .06) { b.y = .06; b.vy *= -.35; b.vx *= .6; b.vz *= .6; } B.bit.add(b.x, b.y, b.z, b.s, b.s, b.s, b.a + b.t * b.w, b.c, b.b + b.t * b.w); }
    if (scr === 'warm') { glow.add(0, 1, 0, .1, 0xffffff, .1); dust.add(0, 1, 0, .1, 0xffffff, .1); }
    for (const k in B) B[k].end(); world.end(); glow.step(dt, roll); dust.step(dt, roll); glow.end(); dust.end();

    /* caméra */
    const k = 1 - Math.exp(-dt * 9), s = V.swing * V.swing * (3 - 2 * V.swing), fast = (G.v - 11) / 16, h = Math.max(0, G.y); V.x += ((menu ? 0 : G.x * .74) - V.x) * k; V.h = (V.h || 0) + ((menu ? 0 : fly ? h * .78 : Math.max(gy, h * .35) * .85) - (V.h || 0)) * (1 - Math.exp(-dt * 5));
    V.shake = Math.max(0, V.shake - dt * 2.2); const sh = still.matches ? 0 : V.shake * V.shake * .28, so = over ? Math.min(1, G.endT * 1.6) : 0;
    const wide = cam.aspect > .8 ? 1 : 0; eye.set(V.x + Math.sin(V.t * 61) * sh, 4.4 + V.h - so * .9 + Math.cos(V.t * 53) * sh, 7.1 + so * .1); aim.set(V.x * .86, 1.55 + V.h * .92 - so * .5, -5.2);
    c1; eye.lerp(E1.set(.35 - wide * 1.6, 1.5, 4.55 + (V.close ? -.5 : .55)), s); aim.lerp(E2.set(wide * -.2, V.close ? .55 : .82, 0), s); cam.position.copy(eye); cam.lookAt(aim); const fov = V.base + fast * 7 + (fly ? 5 : 0) + (V.base - 6 - (V.base + fast * 7)) * s; if (Math.abs(fov - V.fov) > .02) { V.fov += (fov - V.fov) * Math.min(1, dt * 3); cam.fov = V.fov; cam.updateProjectionMatrix(); }
    world.sky.position.set(0, 0, 0); cam.updateMatrixWorld(); U.uSun.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cam.matrixWorldInverse); renderer.render(scene, cam); return boom;
  }
  const E1 = new T.Vector3(), E2 = new T.Vector3();
  const floorOf = G => { let f = 0; if (G.fly > 0) return 0; for (const o of G.obs) if ((o.k === 'char' || o.k === 'tri') && Math.abs(laneX(o.l) - G.x) < 1.1) { if (G.d > o.s - .3 && G.d < o.s + o.len) f = ROOF; else if (o.ramp && G.d > o.s - 4.4 && G.d <= o.s) f = Math.max(f, ROOF * (G.d - o.s + 4.4) / 4.4); } return Math.min(f, Math.max(0, G.y + .1)); };
  // Tout est dessiné une fois avant le menu, puis plus rien ne se prépare en pleine course.
  function warm(G) { state.warming = true; fox.kite.visible = true; draw(G, .001, 'warm'); fox.root.traverse(o => { o.userData.v = o.visible; o.visible = true; }); renderer.render(scene, cam); fox.root.traverse(o => { o.visible = o.userData.v; }); state.warming = false; V.swing = 1; draw(G, .001, 'menu'); }
  function reset() { bits.length = 0; glow.clear(); dust.clear(); V.last = undefined; V.gz = 3.2; V.shake = 0; V.x = 0; V.h = 0; }
  addEventListener('resize', resize);
  return { draw, fx, wear, warm, watch, reset, setQuality, V, renderer, scene, cam, get ratio() { return ratio; }, get quality() { return quality; } };
}
