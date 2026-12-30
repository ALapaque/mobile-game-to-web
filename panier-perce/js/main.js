import { W, R, STEP, LEAK, ball, step, launch, rest, place } from './regles.js';
import { level, endless, NEWS } from './niveaux.js';
import { FLOORS, floorOf, pieces, pigeon } from './decor.js';
import { BALLS, drawBall } from './ballons.js';
import { view, resize, draw, burst, word, clearBits, COLORS } from './vue.js';
import { save, persist, wipe } from './save.js';
import { play, wake, sleep, enable } from './audio.js';
const $ = id => document.getElementById(id), cv = $('jeu'), PULL = 165, calm = matchMedia('(prefers-reduced-motion:reduce)');
const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), fr = n => n.toLocaleString('fr-FR');
let now = 0; export let s; enable(save.sound);

/* ---------- la partie ---------- */
function start(mode, title = false) {
  const free = mode === 'free', lv = free ? endless(Date.now() % 1e9) : level(save.level); clearBits();
  s = { mode, free, title, lv, hoops: lv.hoops, bars: lv.bars, plumes: lv.plumes, pieces: [], seed: free ? 1 : save.level, floor: floorOf(save.level, 0, free), prev: 0, fade: 1, skin: save.ball,
    phase: 'aim', cur: 0, hold: 0, ball: ball(), rel: { x: 0, y: 20, vx: 0, vy: 0 }, aim: null, dots: null, t: 0, leak: 0, spare: 3, streak: 0, best: 0, clean: 0, score: 0, got: 0, shots: 0, later: [], show: true, made: 0 };
  s.hoops[0].done = true; reveal(); s.pieces.forEach(p => { if (p.i === 0) p.t = now - 9; }); view.cam = camera(); $('end').hidden = true; $('app').classList.toggle('title', title); if (!free) save.last = 'level'; else save.last = 'free'; persist(); hud(); tip();
}
const camera = () => s.hoops[s.cur].y - view.h * (s.phase === 'won' || s.phase === 'over' ? .46 : .7);
// Montre les paniers à venir et prépare le décor qui va avec
function reveal() {
  const to = s.title ? 1 : Math.min(s.cur + 2, s.lv.count);
  for (let i = 0; i <= to; i++) { const h = s.hoops[i]; if (!h || h.show) continue; h.show = now + (i > s.cur ? .12 * (i - s.cur) : -9); h.label = i ? String(i) : 'GO'; if (i && (i % 2 || h.gold)) h.bird = { x: i % 4 < 2 ? -16 : 16, left: h.x > W / 2 };
    const up = s.hoops[i + 1]?.y ?? h.y - 230; for (const p of pieces(s.seed, i, h.y, up, floorOf(save.level, i, s.free))) s.pieces.push({ ...p, i }); }
  const top = s.hoops[to].y; for (const o of s.bars) if (o.y > top) o.show = true; s.pieces = s.pieces.filter(p => p.i > s.cur - 5);
  after(.5, () => s.lv.grow(s.cur + 4));   // la suite se fabrique pendant que le ballon est posé
}
const after = (d, f) => { s.later.push({ at: now + d, f }); };
function hud() {
  $('main').textContent = s.free ? fr(s.score) : `Niveau ${save.level}`; $('main').classList.toggle('score', s.free);
  $('spare').ariaLabel = `${s.spare} pigeon${s.spare > 1 ? 's' : ''} de secours`; [...$('spare').children].forEach((e, i) => e.classList.toggle('off', i >= s.spare)); $('plumes').textContent = fr(save.plumes);
}
function tip() { const n = !s.free && !s.title && NEWS.find(q => q[0] === save.level); $('tip').hidden = !n; if (n) $('tip').textContent = n[2]; }

const SCALE = [0, 2, 4, 7, 9]; const note = (n, at, v = 1) => play('note', 2 ** ((SCALE[n % 5] + 12 * Math.min(1, Math.floor(n / 5))) / 12), at, v);
function shootBall(a, p) {
  const h = s.hoops[s.hold], b = s.ball = ball(), q = rest(h, s.t, a); b.x = q.x; b.y = q.y; [b.vx, b.vy] = launch(a, p); b.from = s.hold; b.w = clamp(b.vx / 60, -9, 9);
  s.phase = 'fly'; s.hold = -1; s.aim = s.dots = null; s.board = false; s.shots++; h.kick = 9; play('tire', .9 + p * .3); $('say').textContent = '';
}
function fallThrough() { const b = s.ball, p = place(s.hoops[s.hold], s.t); Object.assign(b, { from: s.hold, free: false, behind: true, vx: 0, vy: 60, x: p.x, y: p.y + 34 }); s.phase = 'fly'; s.hold = -1; s.aim = s.dots = null; play('dechire'); word(p.x, p.y - 20, 'Percé !'); }
function land(i) {
  const b = s.ball, h = s.hoops[i], p = place(h, s.t); s.phase = 'aim'; s.hold = i; s.leak = 0; s.rel = { x: b.x - p.x, y: b.y - p.y, vx: b.vx * .5, vy: Math.min(620, b.vy) * .8 }; b.behind = false; play('filet', .95 + Math.random() * .1); h.kick = 6;
  if (i <= s.cur) { if (i < s.cur) { s.cur = i; s.streak = 0; } return; }
  const skip = i - s.cur - 1, clean = !b.touched && !s.board; let pts = 1 + 2 * skip; s.streak = clean ? s.streak + 1 : 0; if (clean) { s.clean++; pts += Math.min(5, s.streak); } if (b.wall) pts++; if (s.board) pts++; s.best = Math.max(s.best, s.streak);
  for (let j = s.cur + 1; j <= i; j++) { const q = s.hoops[j]; if (q.done) continue; q.done = true; s.made++; if (q.bird) { q.bird.t = now + .1; after(.1, () => { play('pigeon', .95 + Math.random() * .15, 0, .8); play('vol', 1, .15, .6); }); } for (const e of s.pieces) if (e.i === j) { e.t = now + .38 + .1 * (j - s.cur - 1); } }
  after(.38, () => play('surgit', .9 + Math.random() * .2)); s.score += pts; s.cur = i; note(s.made - 1, .1); if (clean) note(s.made + 1, .22, .8);
  const c = COLORS(s.floor); burst(p.x, p.y + 10, clean ? 22 : 10, c, { v: clean ? 330 : 220 }); if (h.bird) burst(p.x, p.y - 85, 7, ['#b9c3e4', '#fff'], { kind: 'plume', v: 170, up: 60, life: 1.6 });
  const msg = skip ? 'Panier sauté !' : clean ? (s.streak > 1 ? `Ficelle ×${s.streak}` : 'Ficelle !') : s.board ? 'Planche !' : b.wall ? 'Par le mur !' : ''; if (msg) word(p.x, p.y - 112, msg, skip || s.streak > 2); $('say').textContent = `Panier ${i}. ${msg}`;
  if (clean && s.streak % 3 === 0 && s.spare < 3) { s.spare++; after(.5, () => { word(p.x, p.y - 145, 'Un pigeon revient'); }); }
  if (s.free) { const f = floorOf(1, i, true); if (f !== s.floor) { s.prev = s.floor; s.floor = f; s.fade = 0; after(.7, () => word(W / 2, view.cam + view.h * .34, FLOORS[f].name, true)); } $('main').classList.remove('hit'); void $('main').offsetWidth; $('main').classList.add('hit'); }
  $('tip').hidden = true; hud(); if (h.gold) win(h, p); else reveal();
}
function win(h, p) {
  s.phase = 'won'; h.kick = 14; const c = COLORS(s.floor); save.level++; persist(); const n = save.level - 1;
  after(.75, () => { play('gagne'); burst(p.x, p.y - 20, 70, c, { v: 520, up: 320, life: 1.8 }); s.pieces.forEach((e, i) => { e.t = now + i * .05; }); if (!calm.matches) s.flock = [...Array(11)].map((_, i) => ({ t: now + i * .09, x: (i * 137) % 400, v: (i % 2 ? 1 : -1) * (30 + i * 9), u: 230 + (i * 53) % 150, s: .8 + (i % 3) * .3 })); play('vol', .9, .1); }); after(1, () => burst(90, p.y - 120, 40, c, { v: 380, life: 1.6 })); after(1.25, () => burst(310, p.y - 160, 40, c, { v: 380, life: 1.6 }));
  after(1.5, () => end(`Niveau ${n} réussi`, [s.clean ? `${s.clean} ficelle${s.clean > 1 ? 's' : ''}` : '', s.got ? `${s.got} plume${s.got > 1 ? 's' : ''}` : '', s.spare === 3 ? 'aucun pigeon dérangé' : ''].filter(Boolean).join(', ') || `${s.shots} tirs`, `Niveau ${save.level}`));
}
function lost() {
  s.streak = 0; s.ball.behind = false;
  if (s.spare > 0) { s.spare--; hud(); s.phase = 'carry'; s.show = true; s.carry = { t: 0, x: clamp(s.ball.x, 40, 360), y: view.cam + view.h + 60, left: s.hoops[s.cur].x < s.ball.x }; play('vol'); play('pigeon', 1.05, .1, .7); return; }
  s.phase = 'over'; s.show = false; play('perdu'); const rec = s.free && s.score > save.best; if (rec) { save.best = s.score; persist(); }
  after(.7, () => s.free ? end(rec ? 'Nouveau record !' : `${fr(s.score)} points`, rec ? `${fr(s.score)} points, ${s.made} paniers` : `${s.made} paniers. Ton record : ${fr(save.best)}`, 'Rejouer') : end('Plus de pigeons', `Il restait ${s.lv.count - s.cur} panier${s.lv.count - s.cur > 1 ? 's' : ''} avant le panier doré.`, 'Réessayer'));
}
function end(h, p, go) { $('end').querySelector('h2').textContent = h; $('end-text').textContent = p; $('end-go').textContent = go; $('end').hidden = false; $('end-go').focus({ preventScroll: true }); }

/* ---------- le temps qui passe ---------- */
function carry(dt) {
  const c = s.carry, b = s.ball; c.t += dt; const u = Math.min(1, c.t / 1), e = u * u * (3 - 2 * u), q = rest(s.hoops[s.cur], s.t); b.x = lerp(c.x, q.x, e) + Math.sin(u * Math.PI) * (c.left ? 50 : -50); b.y = lerp(c.y, q.y - 60, e) + 0; b.a *= .9;
  if (u >= 1) { s.carry = null; s.phase = 'aim'; s.hold = s.cur; s.leak = 0; s.rel = { x: 0, y: -40, vx: 0, vy: 80 }; play('filet', 1.1, .08, .7); }
}
function settle(dt) {
  const h = s.hoops[s.hold], r = s.rel, pull = s.aim ? s.aim.p : 0, k = s.aim ? 900 : 330, c = s.aim ? 50 : 15, n = 4;
  h.tilt = lerp(h.tilt || 0, s.aim ? s.aim.a : 0, 1 - Math.exp(-(s.aim ? 30 : 12) * dt));
  for (let i = 0; i < n; i++) { const q = dt / n; r.vx += (-k * r.x - c * r.vx) * q; r.vy += (k * (20 + pull * 24 - r.y) - c * r.vy) * q; r.x = clamp(r.x + r.vx * q, -13, 13); r.y = Math.min(62, r.y + r.vy * q); }
  const p = place(h, s.t), C = Math.cos(h.tilt), S = Math.sin(h.tilt); s.ball.x = p.x + C * r.x - S * r.y; s.ball.y = p.y + S * r.x + C * r.y; s.ball.a *= Math.exp(-3 * dt);
}
let acc = 0, heard = 0;
function fly(dt) {
  acc += dt; const b = s.ball, near = s.hoops.filter(h => h.show && h.i >= s.cur - 2 && h.i <= s.cur + 3), bars = s.bars.filter(o => o.show);
  while (acc >= STEP && s.phase === 'fly') {
    acc -= STEP; s.t += STEP; const r = step(b, near, bars, s.t); if (b.free) b.behind = false;
    if (r?.in != null) { land(r.in); break; }
    if (r && now - heard > .05) { heard = now; const v = clamp(r.force / 700, .15, 1); play(r.hit === 'mur' ? 'rebond' : r.hit, .95 + Math.random() * .1, 0, v); if (r.hit === 'planche') s.board = true; if (r.hit === 'arceau' || r.hit === 'filet') { const h = near.reduce((a, q) => Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? q : a); h.kick = 5 * v; h.wob = clamp(b.vx / 60, -6, 6); } }
    for (const o of s.plumes) if (!o.got && Math.abs(o.x - b.x) < 32 && Math.abs(o.y - b.y) < 32) { o.got = true; s.got++; save.plumes++; persist(); play('plume', 1 + .06 * (s.got % 3)); burst(o.x, o.y, 5, ['#fff'], { kind: 'plume', v: 130, up: 30, life: .8 }); hud(); }
  }
  if (s.phase === 'fly' && b.y > view.cam + view.h + 50 && b.vy > 0) lost();
  if (s.streak > 2 && s.phase === 'fly') burst(b.x, b.y, 1, ['#ffc928', '#ff7a1c', '#ff4a26'], { kind: 'feu', v: 40, up: 0, life: .45 });
}
function aimDots() {
  if (!s.aim || s.phase !== 'aim') { s.dots = null; return; }
  const h = s.hoops[s.hold], b = ball(), q = rest(h, s.t, s.aim.a), lv = s.free ? s.cur * 1.1 : save.level, T = lv < 4 ? .78 : lerp(.66, .46, Math.min(1, lv / 45)); b.x = q.x; b.y = q.y; [b.vx, b.vy] = launch(s.aim.a, s.aim.p); s.dots = [];
  const every = Math.round(.046 / STEP); for (let n = 1; n * STEP < T; n++) { step(b, [], [], 0); if (n % every === 0 && n > every) s.dots.push({ x: b.x, y: b.y }); } s.hot = s.streak > 1;
}
function hand() {
  if (s.title || s.free || save.level > 1 || s.phase !== 'aim' || s.aim || s.cur > 1) { s.hand = null; return; }
  const h = s.hoops[s.hold], to = s.hoops[s.hold + 1]; s.hand = { x: 200, y: h.y + 66, dx: -Math.sign(to.x - h.x) * 32, dy: 74 };
}
let last = 0, raf = 0;
function tick(ms) {
  raf = requestAnimationFrame(tick); const dt = Math.min(.04, (ms - last) / 1000 || .016); last = ms; now += dt; advance(dt); draw(s, dt, now);
}
function advance(dt) {
  if (s.later.length) { const due = s.later.filter(l => l.at <= now); s.later = s.later.filter(l => l.at > now); const me = s; for (const l of due) if (s === me) l.f(); }
  if (s.phase === 'fly') fly(dt); else { s.t += dt; acc = 0; }
  if (s.phase === 'carry') carry(dt);
  if (s.hold >= 0) { settle(dt); if (s.phase === 'aim' && s.hoops[s.hold].leak && s.shots && !s.title) { const was = s.leak; s.leak += dt; if (Math.floor(was) !== Math.floor(s.leak) && s.leak < LEAK) play('plume', .5, 0, .7); if (s.leak > LEAK) fallThrough(); } }
  for (const h of s.hoops) { if (h.i !== s.hold && h.tilt) h.tilt *= Math.exp(-14 * dt); if (h.wob) h.wob *= Math.exp(-6 * dt); }
  if (s.fade < 1) s.fade = Math.min(1, s.fade + dt * 1.4);
  aimDots(); hand(); const want = Math.min(camera(), s.phase === 'fly' ? s.ball.y - 90 : 1e9); view.cam = lerp(view.cam, want, 1 - Math.exp(-(calm.matches ? 20 : 5) * dt));
}
const run = on => { cancelAnimationFrame(raf); last = performance.now(); if (on) raf = requestAnimationFrame(tick); };

/* ---------- toucher et clavier ---------- */
let grab = null;
const aimAt = e => { const dx = grab.x - e.clientX, dy = grab.y - e.clientY, l = Math.hypot(dx, dy); s.aim = l < 16 ? null : { a: clamp(Math.atan2(dx, -dy), -2, 2), p: clamp((l - 16) / (PULL - 16), 0, 1) }; };
cv.addEventListener('pointerdown', e => { wake(); if (s.title || grab || (e.pointerType === 'mouse' && e.button)) return; grab = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch { } });
cv.addEventListener('pointermove', e => { if (grab?.id === e.pointerId && s.phase === 'aim') aimAt(e); });
cv.addEventListener('pointerup', e => { if (grab?.id !== e.pointerId) return; if (s.phase === 'aim' && s.aim) { aimAt(e); if (s.aim) shootBall(s.aim.a, s.aim.p); } grab = null; });
cv.addEventListener('pointercancel', () => { grab = null; s.aim = null; });
cv.addEventListener('keydown', e => {
  if (s.title || s.phase !== 'aim') return; const k = e.key, m = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, .03], ArrowDown: [0, -.03] }[k];
  if (m) { e.preventDefault(); s.aim ||= { a: 0, p: .5 }; s.aim.a = clamp(s.aim.a + m[0], -2, 2); s.aim.p = clamp(s.aim.p + m[1], 0, 1); } else if ((k === ' ' || k === 'Enter') && s.aim) { e.preventDefault(); wake(); shootBall(s.aim.a, s.aim.p); }
});
for (const t of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(t, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest('dialog')) e.preventDefault(); }, { passive: false });

/* ---------- écrans ---------- */
function menu() { start(save.last === 'free' ? 'free' : 'level', true); $('go-level').querySelector('b').textContent = `Niveau ${save.level}`; $('go-level').querySelector('span').textContent = FLOORS[floorOf(save.level)].name; $('go-free').querySelector('span').textContent = save.best ? `Record ${fr(save.best)}` : 'Sans fin'; $('go-free').querySelector('b').textContent = save.best ? 'Sans fin' : 'Grimpe'; }
const go = m => { wake(); start(m); cv.focus({ preventScroll: true }); };
$('go-level').onclick = () => go('level'); $('go-free').onclick = () => go('free'); $('end-go').onclick = () => go(s.mode); $('end-menu').onclick = $('menu').onclick = () => menu();
const stop = d => { run(false); grab = null; s.aim = null; d.showModal(); }; for (const d of document.querySelectorAll('dialog')) { d.addEventListener('close', () => { if (!document.hidden) run(true); }); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.querySelector('.close').onclick = () => d.close(); }
for (const b of document.querySelectorAll('.reglages')) b.onclick = () => { $('set-sound').checked = save.sound; $('restart').hidden = s.title; stop($('settings')); };
$('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); persist(); if (save.sound) { wake(); play('rebond'); } };
$('restart').onclick = () => { $('settings').close(); start(s.mode); };
let sure = 0; $('wipe').onclick = e => { if (Date.now() - sure > 4000) { sure = Date.now(); e.target.textContent = 'Toucher encore pour tout effacer'; return; } sure = 0; e.target.textContent = 'Effacer ma progression'; wipe(); $('settings').close(); menu(); };
function shop() {
  $('purse').textContent = `${fr(save.plumes)} plume${save.plumes > 1 ? 's' : ''}`;
  $('balls').replaceChildren(...BALLS.map(b => { const e = document.createElement('button'), c = document.createElement('canvas'), own = save.owned.includes(b.id), on = save.ball === b.id; c.width = c.height = 168; drawBall(c.getContext('2d'), b.id, 84, 84, 80, -.35); const n = document.createElement('b'), t = document.createElement('span'); n.textContent = b.name; t.textContent = on ? 'En jeu' : own ? 'Choisir' : `${b.price} plumes`; e.append(c, n, t); e.className = on ? 'on' : own ? '' : save.plumes < b.price ? 'cher' : 'neuf'; e.ariaPressed = on; e.disabled = !own && save.plumes < b.price;
    e.onclick = () => { if (!own) { save.plumes -= b.price; save.owned.push(b.id); play('gagne', 1.2, 0, .6); } else play('rebond'); save.ball = s.skin = b.id; persist(); hud(); shop(); }; return e; }));
}
$('go-balls').onclick = () => { wake(); shop(); stop($('shop')); };
$('spare').innerHTML = ('<i>' + pigeon('pose') + '</i>').repeat(3);
document.addEventListener('visibilitychange', () => { if (document.hidden) { sleep(); run(false); grab = null; if (s) s.aim = null; } else if (!document.querySelector('dialog[open]')) run(true); });
addEventListener('pageshow', e => { if (e.persisted) run(true); });
let sized; addEventListener('resize', () => { resize(); clearTimeout(sized); sized = setTimeout(resize, 250); view.cam = camera(); });
resize(); menu(); run(true); document.fonts?.load('900 27px Anybody').catch(() => { });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
