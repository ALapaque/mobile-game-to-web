import { obstacle, group, canGo, holds, hint } from './regles.js';
import { level, plan, done } from './niveaux.js';
import { save, persist, wipe } from './save.js';
import { INK, HEADS, PAD, lookOf, cloth, hanger } from './dessin.js';
import { PLACES, hills } from './decor.js';
import { createWorld, T } from './monde.js';
import { play, note, wake, sleep, enable } from './audio.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)'), cv = $('board'), root = document.documentElement.style;
const SPARE = 4, HINTS = 3, V3 = T.Vector3, clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), world = createWorld(cv), W = world.W;
let g, lv, look, out, V = [], B = [], over = false, lost = false, mark = -1, streak = 0, place = -1, caught = 0, ready = false, lifted = 1, party = 0;
let spinV = 0, goal = null, still = 0; const hog = { t: 9, kind: '' };
const timers = new Set(), later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); f(); go(); }, calm.matches ? Math.min(ms, 120) : ms); timers.add(t); };

/* ---------- niveau ---------- */
const blank = (hints = HINTS, flaw = false) => ({ level: save.level, n: 0, out: [], spare: SPARE, flaw, hints });
function open(keep = null) {
  timers.forEach(clearTimeout); timers.clear(); const l = save.level; lv = level(l); g = keep || save.game || blank(); if (g.n && g.n !== lv.pins.length || g.out.some(i => i < 0 || i >= lv.pins.length)) g = blank(); g.n = lv.pins.length; save.game = g; persist();
  out = new Set(g.out); look = lookOf(lv.look); over = lost = false; mark = -1; streak = 0; party = 0; touches.clear(); goal = null; spinV = 0;
  V = lv.pins.map((p, i) => ({ c: look.heads[(p.mate != null ? Math.min(i, p.mate) : i) % look.heads.length], born: calm.matches ? 1 : 0, wait: .45 + (p.y + 2) * .035 + Math.random() * .1, fly: -1, bump: null, wob: 0, red: 0, lit: 0, shift: 0, gone: out.has(i), flying: false, back: null }));
  B = lv.buttons.map(b => ({ off: holds(b, out) ? 0 : 1, wob: 0 })); W.yaw = calm.matches ? 0 : -1.6; W.pitch = 0; W.spin = 0; W.lift = 0; goal = [0, .06]; lifted = calm.matches ? 0 : 1;
  $('next').hidden = true; $('tools').hidden = false; $('bravo').textContent = ''; world.dress(lv, look); decorate(); layout(); play('tissu', 1.1); say(''); later(() => say(intro()), 900); if (!calm.matches) for (const k of [0, 1, 2]) later(() => play('plante', .9 + k * .12), 560 + k * 130); hud(); keys(); go();
}
function intro() {
  const l = save.level; if (out.size) return '';
  if (l === 1) return 'Touche une épingle : elle part du côté de sa tête.'; if (l === 2) return 'Fais tourner le vêtement avec ton doigt : il y en a derrière !'; if (l === 3) return 'Voie barrée ? Tu perds une épingle de secours.'; if (l === 4) return 'Garde le doigt posé pour voir la trajectoire.';
  if (l === 5) return 'Les boutons sont cousus : contourne-les.'; if (l === 6) return 'Certaines épingles passent par-dessus les autres.'; if (l === 9) return 'Deux épingles reliées par un fil partent ensemble.'; if (l === 14) return 'Un bouton doré saute après ce nombre d’épingles.';
  return plan(l).big ? `Grande pièce : ${lv.pins.length} épingles !` : (l - 1) % 10 ? '' : `Bienvenue ! Voici ${PLACES[place].name.toLowerCase()}.`;
}
let hush; const say = (t, ms = 5200) => { clearTimeout(hush); if (t) $('say').textContent = t; $('say').classList.toggle('muet', !t); if (t) hush = setTimeout(() => say(''), ms); };
const CUSHION = [[34, -24], [54, -8], [76, 8], [96, 24]];
$('cushion').innerHTML = `<svg viewBox="0 0 130 92"><g id="spares">${CUSHION.map(([x, a], i) => `<g><g transform="translate(${x} 42) rotate(${a})"><path d="M0 8V-24" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0 8V-24" stroke="#dbe2f2" stroke-width="2.500"/><circle cy="-27" r="8.500" fill="${INK}"/><circle cy="-27" r="7" fill="${['#ffc414', '#1f6be6', '#fff', '#14a05a'][i]}"/><circle cx="-2.300" cy="-29.300" r="2" fill="#fff"/></g></g>`).join('')}</g><path d="M4 66C4 42 28 34 65 34s61 8 61 32-24 25-61 25S4 88 4 66Z" fill="#e0303a" stroke="${INK}" stroke-width="3"/><path d="M65 36C44 46 38 70 44 90M65 36c21 10 27 34 21 54M65 36C30 38 14 56 14 80M65 36c35 2 51 20 51 44" fill="none" stroke="#9c1530" stroke-width="2.500"/><path d="M15 58c4-9 13-13 23-15" fill="none" stroke="#ff9a96" stroke-width="5" stroke-linecap="round"/><path d="M65 34c-9-3-17 1-22 7 9 2 14 1 18-1-2 6-1 11 4 16 5-5 6-10 4-16 4 2 9 3 18 1-5-6-13-10-22-7Z" fill="#14a05a" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/></svg>`;
function hud() {
  const n = lv.pins.length - out.size; $('level').textContent = `Niveau ${save.level - (over ? 1 : 0)}`; $('left').textContent = n ? `${n} épingle${n > 1 ? 's' : ''}` : 'Fini !';
  [...$('spares').children].forEach((e, i) => e.classList.toggle('lost', i >= g.spare)); $('cushion').setAttribute('aria-label', `${g.spare} épingles de secours`); $('hint').disabled = lost || (!g.hints && mark < 0); $('hint').lastElementChild.textContent = `Indice (${g.hints})`;
}
function side(p) { const o = []; if (p.dz) o.push(p.dz > 0 ? 'l’avant' : 'l’arrière'); if (p.dy) o.push(p.dy > 0 ? 'le bas' : 'le haut'); if (p.dx) o.push(p.dx > 0 ? 'la droite' : 'la gauche'); return o.join(' et '); }
/** Un bouton invisible par épingle, pour le clavier et les lecteurs d'écran. */
function keys() {
  const K = $('keys'), was = document.activeElement?.dataset?.i; K.replaceChildren(...lv.pins.flatMap((p, i) => { if (out.has(i) || over || lost) return []; const b = document.createElement('button'); b.dataset.i = i; b.setAttribute('aria-label', `Épingle ${HEADS[V[i].c][2]}, ${p.z >= 2 ? 'devant' : p.z <= -2 ? 'au dos' : 'sur le côté'}, vers ${side(p)}${p.mate != null ? ', reliée par un fil' : ''}`); b.onclick = () => { wake(); pull(i); }; b.onfocus = () => { if (b.matches(':focus-visible')) { V.forEach((v, j) => { v.lit = j === i ? 1 : 0; }); show(i); go(); } }; b.onblur = () => { V[i].lit = 0; go(); }; return [b]; })); if (was) (K.querySelector(`[data-i="${was}"]`) || K.firstChild)?.focus();
}
const show = i => { const a = world.facing(i), now = W.yaw; goal = [now + Math.atan2(Math.sin(a - now), Math.cos(a - now)), .06]; spinV = 0; };

/* ---------- mise en page ---------- */
function layout() {
  const r = $('table').getBoundingClientRect(), foot = document.querySelector('footer').getBoundingClientRect().top; world.frame(innerWidth, innerHeight, { left: r.left, top: r.top, width: r.width, height: foot - 10 - r.top });
  const h = W.floor / innerHeight * 100; root.setProperty('--sol', h + '%'); const top = world.screen0(); root.setProperty('--bulle-x', top[0] + 'px'); root.setProperty('--bulle-y', top[1] + 'px');
}

/* ---------- le décor et le hérisson ---------- */
/** Le lieu change tous les dix niveaux. */
function decorate() {
  const k = Math.floor((g.level - 1) / 10) % PLACES.length, p = PLACES[k]; if (k !== place) { place = k; world.place(p); $('loin').innerHTML = hills(p); root.setProperty('--ciel', p.sky); root.setProperty('--tapis', p.mat); } else if (!out.size) world.pieces().forEach(q => { q.on = false; });
  caught = out.size; later(raise, 700);
}
/** Pose autant de pièces que la part du niveau déjà faite. */
function raise() {
  const P = world.pieces(), n = over ? P.length : 1 + Math.floor((P.length - 1) * out.size / lv.pins.length + 1e-9); let k = 0;
  P.forEach((p, i) => { if (i < n && !p.on) { p.wait = k++ * .09; later(() => world.burst(world.pieceAt(i), 10, .6), 150 + k * 90); } p.on = i < n; }); if (k) { play('tissu', 1.5, 0, .6); play('bouton', 1.15, .16, .7); } go();
}
const act = kind => { if (calm.matches) return; hog.kind = kind; hog.t = 0; };

/* ---------- jouer ---------- */
function pull(i) {
  if (over || lost || out.has(i) || V[i].born < .6) return; if (!canGo(lv, out, i)) return bump(i);
  const them = group(lv, i); them.forEach(j => out.add(j)); g.out = [...out]; persist(); mark = -1; V.forEach(v => { v.lit = 0; }); if (streak++ === 0 || save.level < 5) say('');
  them.forEach(j => { const v = V[j]; v.fly = 0; v.flying = true; v.bump = null; v.edge = world.leave(j); }); W.squash = 1; play('tire', .92 + Math.random() * .16); note(streak); navigator.vibrate?.(8);
  lv.buttons.forEach((b, j) => { if (b.k && !holds(b, out) && !B[j].off) { B[j].off = .001; play('bouton', 1, .08); } });
  later(raise, 260); if (out.size === lv.pins.length) finish(); hud(); keys(); go();
}
function bump(i) {
  if (V[i].bump) return; let j = i, ob = obstacle(lv, out, i); if (!ob) { j = lv.pins[i].mate; ob = obstacle(lv, out, j); }
  const v = V[j], p = lv.pins[j], dist = Math.max(.1, ob.t * Math.hypot(p.dx, p.dy, p.dz) - .5); v.bump = { t: 0, d: dist, ob, hit: false, dur: Math.min(.3, .09 + dist * .035) }; streak = 0; g.flaw = true; g.spare--; persist(); $('cushion').classList.remove('hit'); void $('cushion').offsetWidth; $('cushion').classList.add('hit'); act('peur');
  if (g.spare <= 0) { lost = true; later(lose, 750); } else if (save.level < 5) say('Bloquée ! Regarde ce qui est devant sa tête.'); hud(); go();
}
function lose() { play('casse'); play('perdu', 1, .25); act('peur'); say('Plus d’épingles de secours !', 9000); $('tools').hidden = true; $('next').textContent = 'Reprendre ce vêtement'; $('next').hidden = false; keys(); }
function finish() {
  const l = save.level, clean = !g.flaw; over = true; mark = -1; if (clean && !save.clean.includes(l)) save.clean.push(l); save.level++; save.game = null; persist(); goal = [Math.round(W.yaw / (2 * Math.PI)) * 2 * Math.PI, .05]; spinV = 0;
  later(() => {
    party = .001; play('gagne'); play('tissu', 1.1); act('roue'); $('tools').hidden = true; $('next').textContent = 'Niveau suivant'; $('next').hidden = false; say(''); $('bravo').textContent = clean ? 'Sans un accroc !' : ['Tiré à quatre épingles !', 'Du sur-mesure !', 'Quelle allure !', 'Cousu main !'][l % 4]; raise();
    world.pieces().forEach((p, i) => later(() => { p.hop = calm.matches ? 0 : 1.8; }, 200 + i * 70)); if (!calm.matches) for (let i = 0; i < 6; i++) later(() => world.burst(new V3((Math.random() - .5) * 2.4, (Math.random() - .2) * 1.6, 1), 26, 1.5), i * 170);
  }, 750);
}
$('next').onclick = () => { wake(); if (lost) open(blank(g.hints, true)); else open(); };
$('hint').onclick = () => { wake(); if (over || lost) return; if (mark >= 0) return pull(mark); if (!g.hints) return; g.hints--; persist(); mark = hint(lv, out); group(lv, mark).forEach(j => { V[j].lit = 2; }); show(mark); say('Celle-ci peut partir.'); hud(); go(); };

/* ---------- animation ---------- */
const travel = t => t < .08 ? -.2 * Math.sin(t / .08 * Math.PI / 2) : -.2 + 7 * (t - .08) + 62 * (t - .08) ** 2;      // un petit recul, puis elle file
const back = t => { const q = t - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }, a0 = new V3(), a1 = new V3(), a2 = new V3();
const curve = (b, t, o) => { const u = 1 - t; return o.set(0, 0, 0).addScaledVector(b.a, u * u * u).addScaledVector(b.b, 3 * u * u * t).addScaledVector(b.c, 3 * u * t * t).addScaledVector(b.e, t * t * t); };
/** Au bord du vêtement, l'épingle vire et va se planter sur le dos du hérisson. */
function home(i, v) { const { p, d } = world.world(i, v.shift), k = .9 * (1 + Math.abs(d.z)), e = world.hogPoint(); v.back = { a: p.clone(), b: p.clone().addScaledVector(d, k), c: e.clone().add(new V3(0, 1.1, .35)), e, t: 0, k: 0, p: p.clone(), d: d.clone(), ms: .46 + p.distanceTo(e) * .06 }; }
function step(dt) {
  let live = false; time += dt; if (lifted > 0) { lifted = Math.max(0, lifted - dt / .75); live = true; if (!lifted) W.squash = 1; }
  V.forEach((v, i) => {
    if (v.gone) return; if (v.born < 1) { if (v.wait > 0) v.wait -= dt; else v.born = Math.min(1, v.born + dt * 4.5); live = true; }
    if (v.back) { const b = v.back; live = true; b.t = Math.min(1, b.t + dt / b.ms); const t = b.t; curve(b, t, b.p); b.k = t; b.d.copy(curve(b, Math.min(1, t + .03), a0)).sub(curve(b, Math.max(0, t - .03), a1)).normalize(); if (t > .55) { a2.set(.15, .95, .1); b.d.lerp(a2, (t - .55) / .45).normalize(); } if (t >= 1) { v.gone = true; caught++; act('saut'); play('plante', 1.05 + Math.random() * .2); if (!calm.matches) world.burst(b.p, 3, .35); } return; }
    if (v.fly >= 0) { v.fly += dt; live = true; v.shift = travel(v.fly); if (calm.matches) { v.gone = true; caught++; } else if (v.shift >= v.edge) home(i, v); return; }
    if (v.bump) { const b = v.bump; b.t += dt; live = true; v.shift = b.t < b.dur ? b.d * (b.t / b.dur) ** 1.6 : b.d * (1 - back(clamp((b.t - b.dur) / .34))); if (!b.hit && b.t >= b.dur) { b.hit = true; play('bute', .95 + Math.random() * .1); navigator.vibrate?.(30); v.red = 1; W.squash = .7; const o = b.ob.pin != null ? V[b.ob.pin] : b.ob.button != null ? B[b.ob.button] : null; if (o) { o.wob = 1; o.red = 1; } } if (b.t > b.dur + .34) { v.bump = null; v.shift = 0; } }
    if (v.wob > 0 || v.red > 0) { v.wob = Math.max(0, v.wob - dt * 2.4); v.red = Math.max(0, v.red - dt * 1.3); live = true; }
  });
  for (const b of B) { if (b.off > 0 && b.off < 1) { b.off = Math.min(1, b.off + dt * 1.6); live = true; } if (b.wob > 0) { b.wob = Math.max(0, b.wob - dt * 2.4); live = true; } }
  // rotation : suit le doigt, puis glisse en ralentissant ; ou va montrer une épingle
  if (goal && !dragging) { const k = 1 - Math.exp(-dt * 6); W.yaw += (goal[0] - W.yaw) * k; W.pitch += (goal[1] - W.pitch) * k; live = true; if (Math.abs(goal[0] - W.yaw) + Math.abs(goal[1] - W.pitch) < .002) goal = null; }
  else if (!dragging && Math.abs(spinV) > .02) { W.yaw += spinV * dt; spinV *= Math.exp(-dt * 3.2); live = true; }
  if (party) { party += dt; const t = party; W.spin = calm.matches ? 0 : t < 1.5 ? (1 - (1 - t / 1.5) ** 3) * Math.PI * 4 : Math.PI * 4 + Math.sin((t - 1.5) * .9) * .45; W.lift = calm.matches ? 0 : Math.max(0, Math.sin(Math.min(1, t / .9) * Math.PI)) * .16; live = !calm.matches || t < 1; } else W.lift = lifted ? (1 - (1 - lifted) ** 2) * 0 + lifted * lifted * 3.4 : 0;
  W.squash *= Math.exp(-dt * 9); const wob = Math.abs(W.squash) > .01; if (wob) live = true;
  hog.t += dt; const t = hog.t; if (hog.kind === 'saut' && t < .38) world.hogPose(Math.sin(t / .38 * Math.PI) * .32, t < .07 ? t * 9 : t > .32 ? .6 : -.4, 0, 0); else if (hog.kind === 'peur' && t < .55) world.hogPose(0, .3, 0, Math.sin(t * 38) * (1 - t / .55)); else if (hog.kind === 'roue' && t < 1.5) world.hogPose(Math.abs(Math.sin(t / 1.5 * Math.PI * 2)) * .7, 0, 1 - (1 - t / 1.5) ** 2, 0); else world.hogPose(0, Math.sin(time * 2.2) * .12, 0, 0); if (t < 1.6) live = true;
  return live;
}
const S = { V: [], B: [], aim: [], t: 0, out: 0, spines: 0 }; let raf = 0, was = 0, time = 0;
function frame(now) {
  raf = 0; const dt = Math.max(0, Math.min(.04, (now - was) / 1000)); world.watch((now - was) / 1000); was = now; let live = step(dt / 2); live = step(dt / 2) || live;
  const held = [...touches.values()].find(p => p.on); Object.assign(S, { V, B, t: time, out: out.size, aim: held && save.chalk && held.pin >= 0 && !out.has(held.pin) ? group(lv, held.pin).filter(i => i >= 0) : [], spines: Math.ceil(world.spines * caught / lv.pins.length) }); if (mark >= 0) group(lv, mark).forEach(j => { V[j].lit = Math.sin(time * 7) > -.3 ? 2 : 0; });
  live = world.render(S, dt) || live || touches.size > 0 || mark >= 0; still = live ? 0 : still + 1; if (still < 20 || (!calm.matches && !document.querySelector('dialog[open]'))) raf = requestAnimationFrame(frame);
}
function go() { still = 0; if (!raf && !document.hidden) { was = performance.now(); raf = requestAnimationFrame(frame); } }
world.onready = go;

/* ---------- toucher : une touche retire, un glissé fait tourner, deux doigts tournent aussi ---------- */
const touches = new Map(); let dragging = false;
cv.addEventListener('pointerdown', e => { wake(); if (e.button) return; try { cv.setPointerCapture(e.pointerId); } catch { } const p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pin: over || lost ? -1 : world.pick(e.clientX, e.clientY, V), t: performance.now(), on: false }; touches.set(e.pointerId, p); spinV = 0; if (p.pin >= 0) { V[p.pin].lit = 1; setTimeout(() => { if (touches.get(e.pointerId) === p && p.pin >= 0) { p.on = true; } }, 170); } go(); });
const letGo = p => { if (p.pin >= 0) group(lv, p.pin).forEach(j => { if (j !== mark) V[j].lit = 0; }); p.pin = -1; p.on = false; };
cv.addEventListener('pointermove', e => {
  const p = touches.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.drag) { if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 9) return; p.drag = dragging = true; letGo(p); goal = null; }
  const now = performance.now(), k = 2.7 / Math.min(innerWidth, 460), n = touches.size; W.yaw += dx * k / n; W.pitch = clamp(W.pitch + dy * k * .8 / n, -.75, .95); spinV = spinV * .6 + dx * k / Math.max(.008, (now - (p.at || now - 16)) / 1000) * .4; p.at = now; p.x = e.clientX; p.y = e.clientY; go();
});
const up = ok => e => { const p = touches.get(e.pointerId); if (!p) return; touches.delete(e.pointerId); if (p.drag) { dragging = [...touches.values()].some(q => q.drag); if (performance.now() - (p.at || 0) > 70) spinV = 0; spinV = clamp(spinV, -9, 9); } const i = p.pin; letGo(p); if (ok && !p.drag && i >= 0) pull(i); go(); };
cv.addEventListener('pointerup', up(true)); cv.addEventListener('pointercancel', up(false));
document.addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; const d = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, -.25], ArrowDown: [0, .25] }[e.key]; if (d) { goal = [(goal?.[0] ?? W.yaw) + d[0], clamp((goal?.[1] ?? W.pitch) + d[1], -.75, .95)]; go(); } });
// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
cv.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) stop(e); }, hard);
document.addEventListener('contextmenu', stop);
let size = ''; addEventListener('resize', () => { const k = `${innerWidth}x${innerHeight}`; if (ready && k !== size) { size = k; layout(); go(); } });
cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload());

/* ---------- penderie et réglages ---------- */
function rail() {
  const all = done(save.level), shown = all.slice(-60).reverse(), clean = new Set(save.clean); $('count').textContent = all.length ? `${all.length} vêtement${all.length > 1 ? 's' : ''} fini${all.length > 1 ? 's' : ''}${all.length > 60 ? ', les 60 derniers sont ici' : ''}.` : 'Finis un niveau pour y suspendre ton premier vêtement.';
  $('clothes').replaceChildren(...shown.map(d => { const f = document.createElement('figure'), c = document.createElement('canvas'), k = 90, im = cloth(d.garment, lookOf(d.look), k), x = c.getContext('2d'); c.width = im.width; c.height = 300; const t = d.garment.peg || d.garment.anse ? 24 : 30; x.translate(im.width / 2, 12); if (!d.garment.peg) hanger(x, d.garment, k, t); const z = Math.min(1, (288 - t) / ((d.garment.h + PAD) * k)); x.drawImage(im, -im.width * z / 2, t - PAD * k * z, im.width * z, im.height * z); if (d.garment.peg) hanger(x, d.garment, k, d.garment.pompon ? t - 18 : t); const n = document.createElement('figcaption'), m = document.createElement('div'); n.textContent = d.garment.name; m.textContent = `Niveau ${d.level}`; f.append(c, n, m); if (clean.has(d.level)) { const s = document.createElement('small'); s.textContent = 'Sans accroc'; f.append(s); } return f; }));
}
$('open-rail').onclick = () => { wake(); rail(); $('rail').showModal(); };
$('open-settings').onclick = () => { wake(); $('set-sound').checked = save.sound; $('set-chalk').checked = save.chalk; const w = $('wipe'); w.textContent = 'Effacer ma progression'; delete w.dataset.sure; $('restart').hidden = over; $('settings').showModal(); };
for (const d of document.querySelectorAll('dialog')) { d.querySelector('[data-close]').onclick = () => d.close(); d.onclose = go; d.onclick = e => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); }; }
$('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); persist(); wake(); };
$('set-chalk').onchange = e => { save.chalk = e.target.checked; persist(); };
$('restart').onclick = () => { $('settings').close(); open(blank(g.hints, g.flaw)); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); $('settings').close(); open(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { sleep(); cancelAnimationFrame(raf); raf = 0; } else { wake(); go(); } });

enable(save.sound); size = `${innerWidth}x${innerHeight}`; Promise.race([document.fonts?.load('700 20px Swashed') ?? 0, new Promise(ok => setTimeout(ok, 1200))]).catch(() => { }).then(() => { ready = true; open(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
