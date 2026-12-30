import { SHAPES, HORIZ, VERT, UP, RIGHT, DOWN, LEFT, start, frozen, grid, fits, doorAt, leave, nextOut } from './regles.js';
import { LEVELS } from './niveaux.js';
import { save, persist, wipe } from './save.js';
import { play, wake, sleep, enable } from './audio.js';
import { land, scene, guest, PER } from './decor.js';
import { FRUITS, PAD, jelly, caramel, tray, gate, spots, canvas, forget } from './dessin.js';

const $ = id => document.getElementById(id), cv = $('board'), g = cv.getContext('2d'), RIM = .46, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), OUTWARD = [[0, -1], [1, 0], [0, 1], [-1, 0]];
let S, L, game, base, s = 40, ox = 0, oy = 0, dpr = 1, view = new Map(), ghosts = [], drops = [], bumps = [], drag = null, picked = null, help = null, eating = false, over = false, streak = 0, streakT = 0, left = 0, running = false, lastSec = -1, jobs = [];

/* ---------- niveau ---------- */
// Après le dernier niveau, les plus durs reviennent en miroir : ce sont d'autres plateaux à lire.
function levelMap(l) {
  if (l <= LEVELS.length) return LEVELS[l - 1];
  const k = l - LEVELS.length - 1, from = 52, count = LEVELS.length - from, src = LEVELS[from + (k * 37) % count], t = 1 + Math.floor(k / count) % 3;
  const flip = (shape, fx, fy) => { const q = SHAPES[shape], key = c => c.map(([x, y]) => y * 9 + x).sort((a, b) => a - b).join(), want = key(q.cells.map(([x, y]) => [fx ? q.w - 1 - x : x, fy ? q.h - 1 - y : y])); return SHAPES.findIndex(p => p.w === q.w && p.h === q.h && key(p.cells) === want); };
  const fx = !!(t & 1), fy = !!(t & 2), { w, h } = src;
  return { w, h, t: src.t, b: src.b.map(([q, x, y, ...r]) => [flip(q, fx, fy), fx ? w - x - SHAPES[q].w : x, fy ? h - y - SHAPES[q].h : y, ...r]),
    d: src.d.map(([side, at, len, c]) => { const v = side % 2 === 0; return [v ? (fy ? 2 - side : side) : (fx ? 4 - side : side), (v ? fx : fy) ? (v ? w : h) - at - len : at, len, c]; }), m: src.m.map(i => { const x = i % w, y = (i - x) / w; return (fy ? h - 1 - y : y) * w + (fx ? w - 1 - x : x); }) };
}
function keep() {
  const at = L.b.map((_, id) => { const b = S.blocks.find(b => b.id === id); return b ? [b.x, b.y, b.color, b.core] : [-1, -1, -1, -1]; });
  Object.assign(game, { at, left: Math.ceil(left), out: S.out }); save.game = game; persist();
}
function restore(d) {
  if (!d || d.at.length !== L.b.length || d.at.some(a => a.length !== 4) || d.at.every(a => a[0] < 0)) return false;
  const T = start(L); T.out = d.out; T.blocks = T.blocks.filter(b => { const [x, y, c, k] = d.at[b.id]; if (x < 0) return false; if (c >= FRUITS.length || c < 0 || k >= FRUITS.length) return true; Object.assign(b, { x, y, color: c, core: k }); return true; });
  if (T.blocks.some(b => { const o = grid(T, b); return !fits(T, o, b.shape, b.x, b.y); }) || (save.clock && d.left < 1)) return false;
  S = T; return true;
}
function open(again) {
  L = levelMap(save.level); const d = again ? null : save.game;
  if (restore(d)) { game = { ...d }; left = Math.max(1, d.left); } else { S = start(L); game = { level: save.level, hints: 3, spoon: 1, more: 1 }; left = L.t; }
  save.game = null; view = new Map(S.blocks.map(b => [b.id, { x: b.x, y: b.y, qx: 0, qy: 0, vx: 0, vy: 0, lean: 0, vl: 0, blink: 1 + Math.random() * 5, born: calm ? 1 : 0, ready: false, crack: 0 }]));
  ghosts = []; drops = []; bumps = S.doors.map(() => 0); drag = picked = help = null; eating = over = running = false; streak = 0; lastSec = -1;
  $('level').textContent = `Niveau ${save.level}`; $('tools').hidden = false; $('end').hidden = $('bravo').hidden = true; furnish(); layout(); status(); intro(); if (d) keep(); kick();
}
const NEWS = [
  ['walls', () => S.walls.size, 'Les carrés de chocolat ne bougent pas.'],
  ['axis', () => S.blocks.some(b => b.axis), 'Une gelée à flèches glisse seulement dans ce sens.'],
  ['ice', () => S.blocks.some(b => frozen(S, b)), 'Le caramel casse quand assez de gelées sont sorties. Le chiffre fait le compte.'],
  ['core', () => S.blocks.some(b => b.core >= 0), 'Gelée fourrée : l’enrobage sort d’abord, puis le cœur, chacun par sa porte.'],
];
function intro() {
  if (save.level === 1) return say('Glisse la gelée à la fraise vers la porte à la fraise.');
  const pays = 'pays' + save.level; if (save.level > 1 && (save.level - 1) % PER === 0 && !save.seen.includes(pays)) { save.seen.push(pays); persist(); return say(`Nouveau pays : ${land(save.level).name}.`); }
  const n = NEWS.find(([k, has]) => !save.seen.includes(k) && has()); say(n ? n[2] : ''); if (n) { save.seen.push(n[0]); persist(); }
}
let hush = 0; const say = t => { clearTimeout(hush); if (t) { $('say').textContent = t; hush = setTimeout(say, 5200, ''); } $('say').classList.toggle('off', !t); };
function status() {
  const n = S.blocks.reduce((a, b) => a + 1 + (b.core >= 0), 0); $('left').textContent = n > 1 ? `Encore ${n} à sortir` : n ? 'Encore 1 à sortir' : 'Plateau vide';
  $('hint').textContent = `Indice (${game.hints})`; $('hint').disabled = !game.hints && !help; $('spoon').disabled = !game.spoon; $('spoon').classList.toggle('on', eating); clock();
}
function clock() { const n = Math.max(0, Math.ceil(left)), c = $('clock'); c.hidden = !save.clock; const t = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; if (c.textContent !== t) c.textContent = t; c.classList.toggle('hurry', n <= 10 && running && !over); }

/* ---------- le pays des gelées ---------- */
// Chaque couche du niveau a sa place : les gelées sorties s'y installent, et le décor pousse avec elles.
let seats = [], pops = [];
function furnish() {
  const c = land(save.level), d = $('decor'); d.classList.remove('fete'); for (const k of ['sky', 'soil', 'drop']) d.style.setProperty('--' + k, c[k]); document.querySelector('meta[name=theme-color]').content = c.sky;
  $('scene').innerHTML = scene(save.level); pops = [...$('scene').querySelectorAll('.surgit')]; $('invites').innerHTML = ''; document.querySelectorAll('.vol,.perle').forEach(e => e.remove());
  const n = Math.max(6, Math.round(innerWidth / 26)); [...$('sol').children].forEach((p, k) => { let q = `M0 0Q100 ${6 - k * 2} 200 1T400 0V${14 - k * 3}`; for (let i = 0; i < n; i++) { const h = 3 + (i * 7 % 5) * 2.6; q += `q0 ${h} ${-200 / n} ${h}t${-200 / n} ${-h}`; } p.setAttribute('d', q + 'Z'); });
  // Une place par couche, distribuées un peu partout plutôt que de gauche à droite
  const all = L.b.flatMap((b, id) => b[6] >= 0 ? [[id, b[3]], [id, b[6]]] : [[id, b[3]]]), T = all.length, step = [7, 5, 3].find(k => T % k) || 1;
  seats = all.map(([id, color], i) => ({ id, color, x: 5 + 90 * ((i * step % T) + .5) / T, w: Math.min(38, innerWidth * .92 / T), taken: false }));
  for (const q of seats) { const b = S.blocks.find(b => b.id === q.id); if (!(b && (q.color === b.color || q.color === b.core)) && q.id !== game.ate) sit(q); }
  raise(0);
}
function sit(q) { q.taken = true; const e = document.createElement('span'); e.style.cssText = `left:${q.x}%;width:${q.w}px;--t:${-(q.x * 1.3 % 1.5).toFixed(2)}s`; e.innerHTML = guest(q.color); $('invites').append(e); return e; }
/** Fait pousser le décor en proportion des sorties. */
function raise(wait) {
  const n = 1 + Math.round((pops.length - 1) * Math.min(1, S.out / seats.length)), here = pops; let k = 0;
  pops.forEach((p, i) => { if (i >= n || p.dataset.la) return; p.dataset.la = 1; const t = wait + k++ * 110; if (!t) return p.classList.add('la'); setTimeout(() => { if (here !== pops) return; p.classList.add('la'); if (wait) play('surgit', .94 + i * .035); }, t); });
}
/** La gelée sortie s'envole de la porte (px, py en cases) jusqu'à sa place. */
function welcome(b, px, py) {
  const q = seats.find(q => q.id === b.id && q.color === b.color && !q.taken), here = seats; if (!q) return; q.taken = true;
  if (calm) return queueMicrotask(() => { sit(q); raise(0); });
  const r = cv.getBoundingClientRect(), d = $('decor').getBoundingClientRect(), x0 = r.x + (ox + px * s) / dpr, y0 = r.y + (oy + py * s) / dpr, x1 = d.x + d.width * q.x / 100, y1 = d.bottom + 6 - q.w * .48, e = document.createElement('div');
  e.className = 'vol'; e.style.cssText = `width:${q.w}px;margin:${-q.w * .48}px 0 0 ${-q.w / 2}px;visibility:hidden`; e.innerHTML = guest(q.color); document.body.append(e);
  const top = Math.min(y0, y1) - 46, N = 14, k = Math.sqrt(y0 - top) / (Math.sqrt(y0 - top) + Math.sqrt(y1 - top));
  const pts = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, y = top + (t < k ? (1 - t / k) ** 2 * (y0 - top) : ((t - k) / (1 - k)) ** 2 * (y1 - top)); return { transform: `translate(${x0 + (x1 - x0) * t}px,${y}px) rotate(${(x1 > x0 ? 1 : -1) * 360 * t}deg) scale(${1.4 - .4 * t})`, visibility: 'visible' }; });
  e.animate(pts, { duration: 620, delay: 260 }).onfinish = () => {
    e.remove(); if (here !== seats) return;
    sit(q).animate(['scale(1.5,.5)', 'scale(.8,1.25)', 'scale(1.12,.88)', ''].map(t => ({ transform: 'translateX(-50%) ' + t })), { duration: 420, easing: 'ease-out' }); pearls(x1, y1, FRUITS[q.color]); raise(90);
  };
}
function pearls(x, y, [, a, , l]) {
  for (let i = 0; i < 9; i++) {
    const p = document.createElement('i'), t = -Math.PI * (i + .5) / 9, v = 34 + Math.random() * 34, X = x + Math.cos(t) * v, Y = y + Math.sin(t) * v; p.className = 'perle'; p.style.background = [a, l, '#fff'][i % 3]; document.body.append(p);
    p.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${X}px,${Y}px)`, offset: .5, easing: 'ease-in' }, { transform: `translate(${X + (X - x) * .3}px,${y + 12}px) scale(.2)` }], { duration: 520 + Math.random() * 160, easing: 'ease-out' }).onfinish = () => p.remove();
  }
}

/* ---------- mise en page ---------- */
const scale = S => Math.max(12, Math.floor(Math.min(cv.width / (S.w + 2 * RIM + .3), cv.height / (S.h + 2 * RIM + .5), 92 * dpr)));
function cook(S, b, s) { jelly(b.shape, b.color, b.core, b.axis, s); if (b.core >= 0) jelly(b.shape, b.core, -1, b.axis, s); if (frozen(S, b)) caramel(b.shape, s); }
function layout() {
  const r = $('stage').getBoundingClientRect(); if (!r.width || !r.height) return; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  s = scale(S); forget(s);
  ox = Math.round((cv.width - S.w * s) / 2); oy = Math.round((cv.height - S.h * s) / 2); base = tray(S, s, RIM);
  // Une gelée calculée par image, pour ne jamais figer l'écran ; après un changement de taille, tout de suite
  jobs = S.blocks.map(b => { const v = view.get(b.id), run = () => { cook(S, b, s); v.ready = true; }; if (v.born > 0) { run(); return null; } return run; }).filter(Boolean);
  kick();
}
new ResizeObserver(() => { if (S) layout(); }).observe($('stage'));

/* ---------- dessin ---------- */
let frame = 0, last = 0; const kick = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };
const back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
function face(b, v, x, y, held, ice) {
  const { face: [fx, fy], wide } = spots(b.shape), cx = x + (fx + .5) * s, cy = y + (fy + .47) * s; let lx = 0, ly = 0;
  if (!held && drag) { const d = view.get(drag.id), dx = d.x - v.x - fx, dy = d.y - v.y - fy, l = Math.hypot(dx, dy) || 1; lx = dx / l; ly = dy / l; } else if (held) { lx = clamp(v.lean * 9, -1, 1); ly = clamp((v.qy - v.qx) * 5, -1, 1); }
  const shut = ice || v.blink < .13, big = (held ? 1.14 : 1) * wide;
  for (const k of [-1, 1]) {
    const ex = cx + k * .155 * s * wide;
    if (shut) { g.strokeStyle = '#2b0d12'; g.lineWidth = s * .035; g.lineCap = 'round'; g.beginPath(); g.arc(ex, cy - s * .02, s * .075 * wide, .35, Math.PI - .35); g.stroke(); continue; }
    g.fillStyle = '#fffdf8'; g.beginPath(); g.ellipse(ex, cy, s * .105 * big, s * .125 * big, 0, 0, 7); g.fill();
    g.fillStyle = '#2b0d12'; g.beginPath(); g.ellipse(ex + lx * s * .04, cy + ly * s * .045 + s * .005, s * .064 * big, s * .076 * big, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lx * s * .04 - s * .022, cy + ly * s * .045 - s * .03, s * .023 * big, 0, 7); g.fill();
  }
  g.strokeStyle = '#2b0d12'; g.fillStyle = '#2b0d12'; g.lineWidth = s * .03; g.lineCap = 'round'; g.beginPath();
  if (held) { g.ellipse(cx, cy + s * .19 * wide, s * .045 * wide, s * .055 * wide, 0, 0, 7); g.fill(); } else { g.arc(cx, cy + s * .145 * wide, s * .06 * wide, .5, Math.PI - .5); g.stroke(); }
}
function body(b, v, held) {
  if (!v.ready) return;
  const q = SHAPES[b.shape], im = jelly(b.shape, b.color, b.core, b.axis, s), p = Math.round(PAD * s), ice = frozen(S, b), grow = !v.ready ? 0 : v.born >= 1 ? 1 : Math.max(0, back(clamp(v.born, 0, 1))), lift = held ? s * .05 : 0;
  const w = q.w * s, h = q.h * s, px = ox + v.x * s, py = oy + v.y * s - s * .04 - lift, sx = (1 + clamp(v.qx - v.qy * .5, -.16, .16)) * grow, sy = (1 + clamp(v.qy - v.qx * .5, -.16, .16)) * grow; if (!grow) return;
  g.save(); g.translate(px + w / 2, py + h * .85); g.transform(sx, 0, clamp(v.lean, -.12, .12), sy, 0, 0); g.translate(-w / 2, -h * .85);
  g.drawImage(im.img, -p, -p); if (ice) g.drawImage(caramel(b.shape, s), -p, -p);
  face(b, v, 0, 0, held, ice);
  if (ice) { const [cx, cy] = spots(b.shape).one; g.font = `${s * .56}px Shrikhand, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * .13; g.strokeStyle = '#5a2304'; const n = b.ice - S.out; g.strokeText(n, (cx + .48) * s, (cy + .55) * s); g.fillStyle = '#fff8ec'; g.fillText(n, (cx + .48) * s, (cy + .55) * s); }
  g.restore();
}
function shade(b, v, held) { if (!v.ready) return; const im = jelly(b.shape, b.color, b.core, b.axis, s).shade, q = SHAPES[b.shape], p = PAD * s + im.m, e = held ? 1.8 : 1; if (v.born < .4) return; g.drawImage(im.img, ox + v.x * s - p + s * .05 * e, oy + v.y * s - p + s * .13 * e, q.w * s + 2 * p, q.h * s + 2 * p); }
function outline(b, x, y) { g.beginPath(); for (const [cx, cy] of SHAPES[b.shape].cells) g.roundRect(ox + (x + cx + .08) * s, oy + (y + cy + .08) * s, s * .84, s * .84, s * .2); }
function doorBox(d) { const t = (RIM + .1) * s, a = d.at * s, l = d.len * s, W = S.w * s, H = S.h * s; return d.side === UP ? [ox + a, oy - t + s * .05, l, t] : d.side === DOWN ? [ox + a, oy + H - s * .05, l, t] : d.side === LEFT ? [ox - t + s * .05, oy + a, t, l] : [ox + W - s * .05, oy + a, t, l]; }

function tick(now) {
  frame = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now; if (rest) { for (const v of view.values()) v.blink = Math.max(.12, v.blink - (now - rest) / 1000); rest = 0; } let busy = !!drag || !!help || eating;
  if (running && !over && save.clock && !$('settings').open) { left -= dt; const n = Math.ceil(left); if (n !== lastSec) { lastSec = n; clock(); if (n <= 10 && n > 0) play('tic', n % 2 ? 1 : 1.12); } if (left <= 0) { left = 0; lose(); } busy = true; }
  if (jobs.length) { jobs.shift()(); busy = true; }
  if (streakT > 0) streakT -= dt; else streak = 0;
  if (drag) follow(dt);
  for (const b of S.blocks) {
    const v = view.get(b.id), held = drag?.id === b.id; if (v.born < 1 && v.ready) { v.born += dt / .42; busy = true; }
    if (!held) { const k = 1 - Math.exp(-dt * 26); v.x += (b.x - v.x) * k; v.y += (b.y - v.y) * k; if (Math.abs(b.x - v.x) + Math.abs(b.y - v.y) < .002) { v.x = b.x; v.y = b.y; } else busy = true; }
    for (let i = 0; i < 2; i++) { const h = dt / 2; v.vx += (-520 * v.qx - 13 * v.vx) * h; v.qx += v.vx * h; v.vy += (-520 * v.qy - 13 * v.vy) * h; v.qy += v.vy * h; v.vl += (-420 * v.lean - 11 * v.vl) * h; v.lean += v.vl * h; }
    if (Math.abs(v.qx) + Math.abs(v.qy) + Math.abs(v.lean) + (Math.abs(v.vx) + Math.abs(v.vy) + Math.abs(v.vl)) * .05 > .002) busy = true; else v.qx = v.qy = v.lean = v.vx = v.vy = v.vl = 0;
    v.blink -= dt; if (v.blink < 0) v.blink = 2 + Math.random() * 5;
  }
  g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base.img, ox - base.m, oy - base.m);
  const order = [...S.blocks].sort((a, b) => (drag?.id === a.id) - (drag?.id === b.id) || a.y - b.y || a.x - b.x), heldId = drag?.id;
  for (const b of order) shade(b, view.get(b.id), b.id === heldId);
  // Sorties : la gelée passe sous la porte, donc rien ne dépasse du marbre
  g.save(); g.beginPath(); g.rect(ox, oy, S.w * s, S.h * s); g.clip();
  ghosts = ghosts.filter(e => { e.t += dt / e.d; if (e.t >= 1) return false; busy = true; const b = e.b, q = SHAPES[b.shape], [dx, dy] = OUTWARD[e.side], k = e.t < .16 ? -.12 * Math.sin(e.t / .16 * Math.PI) : ((e.t - .16) / .84) ** 2 * ((dy ? q.h : q.w) + .4), th = 1 - .13 * Math.sin(Math.min(1, e.t * 1.300) * Math.PI), im = jelly(b.shape, b.color, b.core, b.axis, s).img, p = PAD * s;
    g.save(); g.translate(ox + (e.x + dx * k + q.w / 2) * s, oy + (e.y + dy * k + q.h / 2 - .04) * s); g.scale(dy ? th : 2 - th, dy ? 2 - th : th); g.drawImage(im, -q.w * s / 2 - p, -q.h * s / 2 - p); face(b, { x: e.x, y: e.y, blink: 1, lean: dx, qx: 0, qy: dy }, -q.w * s / 2, -q.h * s / 2, true, false); g.restore(); return true; });
  g.restore();
  for (const b of order) if (b.id !== heldId) body(b, view.get(b.id), false);
  // Portes : celles de la gelée tenue respirent
  const mine = drag && S.blocks.find(b => b.id === drag.id);
  S.doors.forEach((d, i) => { const [x, y, w, h] = doorBox(d), v = d.side % 2 === 0, call = mine?.color === d.color ? .06 + .05 * Math.sin(now / 130) : 0; if (bumps[i] > .01) { bumps[i] *= Math.exp(-dt * 5); busy = true; } const k = 1 + call + bumps[i] * .28 * Math.cos(bumps[i] * 14), [dx, dy] = OUTWARD[d.side];
    g.save(); g.translate(x + w / 2 + dx * call * s, y + h / 2 + dy * call * s); g.scale(v ? 1 + call * .4 : k, v ? k : 1 + call * .4); if (call) { g.shadowColor = FRUITS[d.color][3]; g.shadowBlur = s * .35; } g.drawImage(gate(d.len, d.color, d.side, s, RIM), -w / 2, -h / 2, w, h); g.restore(); });
  if (mine) body(mine, view.get(mine.id), true);
  if (eating) { g.lineWidth = s * .05; g.strokeStyle = `rgba(201,22,79,${.55 + .4 * Math.sin(now / 160)})`; for (const b of S.blocks) { const c = spots(b.shape).face; g.beginPath(); g.arc(ox + (b.x + c[0] + .5) * s, oy + (b.y + c[1] + .5) * s, s * .4, 0, 7); g.stroke(); } }
  if (help) showHelp(now);
  if (picked != null && document.activeElement === cv && !drag) { const b = S.blocks.find(b => b.id === picked); if (b && kb) { outline(b, b.x, b.y); g.strokeStyle = '#c9164f'; g.lineWidth = s * .05; g.stroke(); } }
  drops = drops.filter(p => { p.t -= dt; if (p.t <= 0) return false; busy = true; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; const k = Math.min(1, p.t * 3.5), r = p.r * s * k; g.save(); g.translate(ox + p.x * s, oy + p.y * s); g.rotate(p.a);
    if (p.icon != null) { const im = jelly(p.icon % 2, p.icon % 8, -1, 0, s).img; g.scale(p.r, p.r); g.globalAlpha = Math.min(1, p.t * 2); g.drawImage(im, -im.width / 2, -im.height / 2); }
    else { g.fillStyle = p.c; g.beginPath(); if (p.shard) { g.moveTo(-r, r * .6); g.lineTo(r * .3, -r); g.lineTo(r, r * .8); } else g.arc(0, 0, r, 0, 7); g.fill(); if (!p.shard) { g.fillStyle = '#ffffffaa'; g.beginPath(); g.arc(-r * .3, -r * .35, r * .3, 0, 7); g.fill(); } } g.restore(); return true; });
  const wait = Math.min(...S.blocks.map(b => view.get(b.id).blink));
  if (busy || wait < .13) frame = requestAnimationFrame(tick); else { rest = now; clearTimeout(idle); if (!calm && wait < 99) idle = setTimeout(kick, (wait - .1) * 1000); }
}
let idle = 0, rest = 0;
function burst(x, y, dir, color, n = 22) { if (calm) n = 6; const [, a, d, c] = FRUITS[color]; for (let i = 0; i < n; i++) { const t = Math.atan2(dir[1], dir[0]) + (Math.random() - .5) * 2.2 + (Math.random() < .3 ? Math.PI : 0), v = 2 + Math.random() * 6; drops.push({ x: x + (Math.random() - .5) * .6, y: y + (Math.random() - .5) * .6, vx: Math.cos(t) * v, vy: Math.sin(t) * v - 1.500, g: 13, r: .04 + Math.random() * .085, a: 0, va: 0, t: .45 + Math.random() * .45, c: [a, c, a, '#fff'][i % 4] }); } }
function shards(b) { for (const [x, y] of SHAPES[b.shape].cells) for (let i = 0; i < (calm ? 2 : 9); i++) drops.push({ x: b.x + x + Math.random(), y: b.y + y + Math.random(), vx: (Math.random() - .5) * 7, vy: -Math.random() * 6, g: 18, r: .05 + Math.random() * .1, a: Math.random() * 6, va: (Math.random() - .5) * 16, t: .5 + Math.random() * .4, shard: true, c: ['#e8972f', '#ffd38a', '#a9550f'][i % 3] }); }

/* ---------- glisser ---------- */
const at = e => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.x) * dpr - ox) / s, ((e.clientY - r.y) * dpr - oy) / s]; };
// La gelée sous le doigt, avec un peu de tolérance autour
function under(x, y) { let best = null, d = .3; for (const b of S.blocks) for (const [cx, cy] of SHAPES[b.shape].cells) { const q = Math.hypot(Math.max(b.x + cx - x, 0, x - b.x - cx - 1), Math.max(b.y + cy - y, 0, y - b.y - cy - 1)); if (q < d) { d = q; best = b; } } return best; }
cv.addEventListener('pointerdown', e => {
  wake(); kb = false; if (over || drag || e.button) return; const [x, y] = at(e), b = under(x, y); if (!b) return;
  if (eating) return eat(b);
  running = true; const v = view.get(b.id); kick();
  if (frozen(S, b)) { v.vl += 3; play('choc', 1.5); return say(`Encore ${b.ice - S.out} ${b.ice - S.out > 1 ? 'sorties' : 'sortie'} pour casser ce caramel.`); }
  try { cv.setPointerCapture(e.pointerId); } catch { /* doigt déjà levé */ }
  v.x = b.x; v.y = b.y; v.vy -= 2.2; say(''); drag = { pid: e.pointerId, id: b.id, gx: x - b.x, gy: y - b.y, tx: b.x, ty: b.y, o: grid(S, b), hit: 0, moved: false }; play('prend', .95 + Math.random() * .12);
});
addEventListener('pointermove', e => { if (!drag || drag.pid !== e.pointerId) return; const [x, y] = at(e); drag.tx = x - drag.gx; drag.ty = y - drag.gy; });
const drop = e => { if (!drag || (e && drag.pid !== e.pointerId)) return; const d = drag; follow(1 / 60); if (!drag) return; drag = null; const b = S.blocks.find(b => b.id === d.id), v = view.get(b.id); settle(b, Math.round(v.x), Math.round(v.y), d.moved); v.vy += 1.6; };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); cv.addEventListener('lostpointercapture', drop);
// Place libre pour une gelée posée entre deux cases
const EPS = .02, room = (b, o, x, y) => { for (const X of new Set([Math.floor(x + EPS), Math.ceil(x - EPS)])) for (const Y of new Set([Math.floor(y + EPS), Math.ceil(y - EPS)])) if (!fits(S, o, b.shape, X, Y)) return false; return true; };
function follow(dt) {
  const b = S.blocks.find(b => b.id === drag.id), v = view.get(b.id), o = drag.o, x0 = v.x, y0 = v.y, tx = b.axis === VERT ? b.x : drag.tx, ty = b.axis === HORIZ ? b.y : drag.ty, STEP = .08; let hx = 0, hy = 0;
  for (let n = 0; n < 160; n++) {
    const dx = clamp(tx - v.x, -STEP, STEP), dy = clamp(ty - v.y, -STEP, STEP); let go = false; hx = hy = 0;
    if (Math.abs(dx) > .001) { if (room(b, o, v.x + dx, v.y)) { v.x += dx; go = true; } else { hx = Math.sign(dx); const r = Math.round(v.x); if (Math.abs(r - v.x) <= STEP && room(b, o, r, v.y)) v.x = r; } }
    if (Math.abs(dy) > .001) { if (room(b, o, v.x, v.y + dy)) { v.y += dy; go = true; } else { hy = Math.sign(dy); const r = Math.round(v.y); if (Math.abs(r - v.y) <= STEP && room(b, o, v.x, r)) v.y = r; } }
    if (!go) {
      // Coin : si le passage est presque en face, on y glisse tout seul
      const rx = Math.round(v.x), ry = Math.round(v.y), ax = Math.abs(tx - v.x), ay = Math.abs(ty - v.y);
      if (hy && ay > .15 && ay >= ax && rx !== v.x && b.axis !== VERT && room(b, o, rx, v.y + hy * STEP) && room(b, o, rx, v.y)) { v.x += clamp(rx - v.x, -STEP, STEP); continue; }
      if (hx && ax > .15 && ax >= ay && ry !== v.y && b.axis !== HORIZ && room(b, o, v.x + hx * STEP, ry) && room(b, o, v.x, ry)) { v.y += clamp(ry - v.y, -STEP, STEP); continue; }
      break;
    }
  }
  const mx = v.x - x0, my = v.y - y0; if (Math.abs(mx) + Math.abs(my) > .01) drag.moved = true;
  if (help && help.id !== b.id) help = null;
  v.vx += (Math.abs(mx) - Math.abs(my) * .5) * 5; v.vy += (Math.abs(my) - Math.abs(mx) * .5) * 5; v.vl -= mx * 7;
  const hit = (hx && Math.abs(tx - v.x) > .1 ? hx + 2 : 0) * 10 + (hy && Math.abs(ty - v.y) > .1 ? hy + 2 : 0);
  if (hit && hit !== drag.hit && Math.abs(mx) + Math.abs(my) > .03) { play('choc', .9 + Math.random() * .2, 0, clamp((Math.abs(mx) + Math.abs(my)) * 3, .25, 1)); if (hx) v.vx -= 3; if (hy) v.vy -= 3; nudge(b, v, hx, hy); } drag.hit = hit;
  // Contre sa porte : elle l'aspire
  const X = Math.round(v.x), Y = Math.round(v.y), d = hit && Math.abs(v.x - X) < .4 && Math.abs(v.y - Y) < .4 && room(b, o, X, Y) && doorAt(S, o, b, X, Y);
  if (d && (OUTWARD[d.side][0] * (tx - X) > .12 || OUTWARD[d.side][1] * (ty - Y) > .12)) { drag = null; exit(b, X, Y, d); }
}
function nudge(b, v, hx, hy) { for (const c of S.blocks) { if (c === b) continue; const near = SHAPES[b.shape].cells.some(([x, y]) => SHAPES[c.shape].cells.some(([p, q]) => Math.abs(v.x + x + hx - c.x - p) < .7 && Math.abs(v.y + y + hy - c.y - q) < .7)); if (near) { const w = view.get(c.id); w.vx -= hx ? 2.2 : 0; w.vy -= hy ? 2.2 : 0; w.vl -= hx * 1.500; } } }
function settle(b, x, y, moved) {
  b.x = x; b.y = y; if (!moved) return; if (help?.id === b.id && !help.door && help.x === x && help.y === y) help = null;
  const d = doorAt(S, grid(S, b), b, x, y); if (d) exit(b, x, y, d); else { keep(); kick(); }
}
function exit(b, x, y, d) {
  b.x = x; b.y = y; const v = view.get(b.id), q = SHAPES[b.shape], [dx, dy] = OUTWARD[d.side], was = S.blocks.filter(c => frozen(S, c)), old = { ...b };
  if (help) help = null; ghosts.push({ b: old, x, y, side: d.side, t: 0, d: .36 + .05 * (dy ? q.h : q.w) }); bumps[S.doors.indexOf(d)] = 1;
  const px = dx ? (dx > 0 ? S.w : 0) : x + q.w / 2, py = dy ? (dy > 0 ? S.h : 0) : y + q.h / 2; setTimeout(() => { burst(px, py, [dx, dy], old.color); kick(); }, 190); welcome(old, px, py);
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; play('sort', .94 + Math.random() * .12); play('note', 2 ** ((scale[Math.min(streak, 10)] - 5) / 12), .14); streak++; streakT = 7; navigator.vibrate?.(18);
  if (leave(S, b)) view.delete(b.id); else { Object.assign(v, { x, y, born: .25, vx: 0, vy: 0 }); }
  after(was);
}
function after(was) {
  const broke = was.filter(c => S.blocks.includes(c) && !frozen(S, c)); broke.forEach((c, i) => { shards(c); const v = view.get(c.id); v.vy -= 4; v.vx += 3; play('craque', .95 + i * .08, .08 + i * .06); });
  say(''); if (!S.blocks.length) win(); else keep(); status(); kick();
}
function eat(b) {
  eating = false; game.spoon = 0; game.ate = b.id; running = true; const was = S.blocks.filter(c => c !== b && frozen(S, c)), q = SHAPES[b.shape]; for (const [x, y] of q.cells) burst(b.x + x + .5, b.y + y + .5, [0, -1], b.color, 12);
  while (!leave(S, b)); view.delete(b.id); help = null; play('miam'); after(was); raise(500);
}
function win() {
  const N = start(levelMap(save.level + 1)), z = scale(N); setTimeout(() => { if (over) { jobs = N.blocks.map(b => () => cook(N, b, z)); kick(); } }, 900);   // le niveau suivant se prépare pendant la fête
  over = true; drag = null; const was = save.level; save.level++; save.game = null; persist(); play('gagne', 1, .3); $('tools').hidden = true; $('end').hidden = false; $('more').hidden = true; $('next').textContent = 'Niveau suivant';
  const sec = Math.ceil(left); $('bravo').hidden = false; $('bravo').innerHTML = `Plateau vide !<span>${was === LEVELS.length ? `Tu as fini les ${LEVELS.length} niveaux. La suite les retourne.` : save.clock ? `${sec} seconde${sec > 1 ? 's' : ''} d’avance` : ''}</span>`;
  const here = seats; setTimeout(() => { if (here === seats) $('decor').classList.add('fete'); }, 1100);
  if (!calm) setTimeout(() => { for (let i = 0; i < 26; i++) drops.push({ x: Math.random() * S.w, y: -2 - Math.random() * 5, vx: (Math.random() - .5) * 2, vy: 1 + Math.random() * 3, g: 7, r: .32 + Math.random() * .3, a: Math.random() * 6, va: (Math.random() - .5) * 6, t: 2 + Math.random() * 1.4, icon: Math.floor(Math.random() * 16) }); kick(); }, 380);
}
function lose() { over = true; drag = null; eating = false; help = null; for (const b of S.blocks) { const v = view.get(b.id); v.vl += (Math.random() - .5) * 6; } keep(); save.game = null; persist(); play('perdu'); $('tools').hidden = true; $('end').hidden = false; $('more').hidden = !game.more; $('next').textContent = 'Recommencer'; say('Temps écoulé.'); clock(); }

/* ---------- indices ---------- */
function showHelp(now) {
  const b = S.blocks.find(b => b.id === help.id); if (!b) { help = null; return; } const [dx, dy] = help.door ? OUTWARD[help.door.side] : [0, 0], t = (now % 1500) / 1500, k = Math.min(1, t * 1.5) ** .7, x = b.x + (help.x + dx * .5 - b.x) * k, y = b.y + (help.y + dy * .5 - b.y) * k;
  outline(b, b.x, b.y); g.lineWidth = s * .06; g.strokeStyle = '#fff'; g.stroke(); outline(b, help.x, help.y); g.fillStyle = '#c9164f38'; g.fill();
  g.globalAlpha = .75 * (1 - Math.max(0, t - .7) / .3); const im = jelly(b.shape, b.color, b.core, b.axis, s).img; g.drawImage(im, ox + (x - PAD) * s, oy + (y - PAD) * s); g.globalAlpha = 1;
}
$('hint').onclick = () => {
  wake(); if (over || drag || help || !game.hints) return; eating = false; running = true; const r = nextOut(S, 30000);
  if (!r) { status(); return say('Rien de simple ici. Écarte quelques gelées, ou mange celle qui gêne.'); }
  game.hints--; help = r[0]; const f = FRUITS[S.blocks.find(b => b.id === help.id).color][0]; say(help.door ? `La gelée ${f} peut sortir.` : `Déplace la gelée ${f} jusque-là.`); status(); keep(); kick();
};
$('spoon').onclick = () => { wake(); if (over || !game.spoon) return; eating = !eating; help = null; say(eating ? 'Touche la gelée à manger. C’est une par niveau.' : ''); status(); kick(); };
$('more').onclick = () => { wake(); game.more = 0; left = 30; over = false; running = true; lastSec = -1; $('tools').hidden = false; $('end').hidden = true; say(''); keep(); status(); kick(); };
$('next').onclick = () => { wake(); open(true); };

/* ---------- clavier ---------- */
let kb = false;
cv.addEventListener('keydown', e => {
  if (over || drag) return; const ids = S.blocks.map(b => b.id); const i = ids.indexOf(picked);
  if ((e.key === 'Tab' && !e.shiftKey && i < ids.length - 1) || e.key.toLowerCase() === 'n') { e.preventDefault(); kb = true; picked = ids[(i + 1) % ids.length]; return kick(); }
  const m = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key), b = S.blocks[i]; if (m < 0 || !b) return; e.preventDefault(); wake(); running = kb = true; if (eating || frozen(S, b) || b.axis === (m % 2 ? VERT : HORIZ)) return;
  const x = b.x + OUTWARD[m][0], y = b.y + OUTWARD[m][1]; if (fits(S, grid(S, b), b.shape, x, y)) { play('prend'); settle(b, x, y, true); } else { const d = doorAt(S, grid(S, b), b, b.x, b.y); if (d?.side === m) exit(b, b.x, b.y, d); else play('choc'); }
});
// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
cv.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) stop(e); }, hard);
document.addEventListener('contextmenu', stop);

/* ---------- réglages ---------- */
$('open-settings').onclick = () => { wake(); drop(); $('set-sound').checked = save.sound; $('set-clock').checked = save.clock; const w = $('wipe'); w.textContent = 'Effacer ma progression'; delete w.dataset.sure; $('restart').hidden = over; $('settings').showModal(); };
$('close').onclick = () => $('settings').close(); $('settings').onclick = e => { if (e.target === $('settings') && e.clientY < $('settings').getBoundingClientRect().top) $('settings').close(); };
$('settings').addEventListener('close', kick);
$('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); if (!save.sound) sleep(); persist(); wake(); };
$('set-clock').onchange = e => { save.clock = e.target.checked; persist(); if (save.clock && left < 1) left = 30; clock(); };
$('restart').onclick = () => { $('settings').close(); open(true); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); $('settings').close(); open(true); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { sleep(); if (S && !over) { drop(); running = false; if (S.blocks.length) keep(); } } else { wake(); kick(); } });

enable(save.sound); open(); document.fonts?.ready.then(kick);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
