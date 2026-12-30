import { CAP, top, run, full, served, locked, amount, pour, won, moves, solve } from './regles.js';
import { LEVELS } from './niveaux.js';
import { save, persist, wipe } from './save.js';
import { SYRUPS, H, FILL, LIP, tilt, height, glow, glass } from './dessin.js';
import { VIEWS, scene } from './decor.js';
import { play, pourSound, wake, sleep, enable } from './audio.js';

const $ = id => document.getElementById(id), HINTS = 3, calm = matchMedia('(prefers-reduced-motion:reduce)');
const cv = $('board'), ctx = cv.getContext('2d');
const NAMES = { grenadine: 'grenadine', citron: 'citron', menthe: 'menthe', curacao: 'curaçao', orange: 'orange', rose: 'rose', violette: 'violette', lagon: 'lagon', caramel: 'caramel', kiwi: 'kiwi', orgeat: 'orgeat', cassis: 'cassis' };

let g, locks, colors, V = [], anims = [], bits = [], past = [], sel = -1, mark = -1, queue = [], over = false, stuck = false, night = false;
let u = 40, W = 0, Hh = 0, dpr = 1, homes = [], rows = [], shelf = null, S = 0;
let view0 = -1, pops = [], order = [], flights = [];   // la vue : ses éléments, les sirops servis dans l'ordre, les gouttes en vol

/* ---------- niveau ---------- */
function shuffled(a, seed) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { seed = (seed * 48271 + 11) % 2147483647; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Après le dernier niveau, les plus durs reviennent, verres et sirops mélangés.
function source(l) { const n = LEVELS.length; if (l <= n) return LEVELS[l - 1].split('|'); const from = 60, k = l - n - 1; return shuffled(LEVELS[from + (k * 37) % (n - from)].split('|'), l * 31 + 7); }
const letters = v => [...v.join('')].sort().join('');

function open(again) {
  const src = source(save.level), start = src.map(s => s.replace(/[*\d]/g, '')), n = new Set(start.join('')).size;
  locks = src.map(s => +(s.match(/\d/)?.[0] || 0)); locks = locks.some(Boolean) ? locks : null;
  colors = shuffled(Object.keys(SYRUPS).slice(0, Math.max(6, Math.min(12, n + 1))), save.level * 7919).slice(0, n);
  g = save.game; if (again || !g || g.v.length !== src.length + (g.extra ? 1 : 0) || letters(g.v) !== letters(start) || won(g.v)) g = { level: save.level, v: start, hid: src.map((s, i) => s.includes('*') ? start[i].length - run(start[i]) : 0), extra: false, hints: HINTS };
  save.game = g; persist(); past = []; anims = []; bits = []; flights = []; sel = mark = -1; queue = []; over = false;
  const hour = Math.floor((save.level - 1) / 10) % 4; document.documentElement.dataset.hour = hour; night = hour === 3;
  V = g.v.map(() => view()); g.v.forEach((_, i) => { sync(i); V[i].straw = full(g.v[i]) ? 1 : 0; V[i].lid = locked(g.v, locks, i) ? 1 : 0; });
  stage(hour); layout(); V.forEach((v, i) => { v.x = homes[i].x; v.y = homes[i].y; if (!calm.matches) { v.drop = 1; v.wait = i * .035; } });
  $('next').hidden = true; $('tools').hidden = false; $('say').className = '';
  const kind = src.some(s => s.includes('*')) ? 'Les couches « ? » se dévoilent en arrivant au-dessus.' : locks ? 'Sers des verres pour ouvrir ceux qui sont couverts.' : '';
  say(save.level === 1 ? 'Touche un verre, puis celui où le verser.' : save.level === 2 ? 'On verse sur le même sirop, ou dans un verre vide.' : kind);
  check(); buttons(); go();
}
const view = () => ({ x: 0, y: 0, up: 0, upv: 0, slosh: 0, sv: 0, angle: 0, wave: 0, wt: 0, layers: [], bubbles: [], straw: 0, lid: 0, need: 0, out: false, in: 0, drop: 0, wait: 0 });
/** Remet les couches affichées en accord avec la partie. */
function sync(i) { const old = V[i].layers; V[i].layers = [...g.v[i]].map((ch, k) => { const hid = k < g.hid[i]; return { c: colors[ch.charCodeAt(0) - 97], h: 1, hid, fog: hid ? 1 : old.length > k && old[k].fog || 0 }; }); }

/* ---------- la vue du bar ---------- */
const syrup = v => colors[v.charCodeAt(0) - 97], paintIn = (el, c) => { const [m, l, d] = SYRUPS[c]; el.style.setProperty('--c', m); el.style.setProperty('--l', l); el.style.setProperty('--d', d); };
/** Combien d'éléments sont levés quand n sirops sur tous sont servis. */
const risen = n => Math.round(pops.length * n / colors.length);
function stage(hour) {
  if (view0 !== hour) { $('scene').innerHTML = scene(VIEWS[hour]) + '<svg id="fanions"></svg>'; pops = [...$('scene').querySelectorAll('.pop')].map((el, i) => ({ el, sky: !!VIEWS[hour].set[i][5] })); view0 = hour; }
  pops.forEach(p => { p.el.classList.remove('up', 'hop'); p.el.style.setProperty('--w', '0s'); }); void $('scene').offsetWidth;
  order = g.v.filter(full).map(syrup); flags(); let i = 0; order.forEach((c, k) => { for (; i < risen(k + 1); i++) raise(i, c, i * .06); });
}
const flagAt = k => { const n = colors.length, t = (k + .5) / n; return [t * W, 4 + 15 * 4 * t * (1 - t)]; };
function flags() {
  if (!W) return; const w = Math.min(15, W / colors.length * .36);
  $('fanions').innerHTML = `<path class="corde" d="M0 4Q${W / 2} ${4 + 30} ${W} 4"/>` + colors.map((_, k) => { const [x, y] = flagAt(k); return `<g><path d="M${x - w} ${y - .5}H${x + w}L${x} ${y + w * 1.75}Z"/></g>`; }).join('');
  order.forEach((c, k) => { const f = $('fanions').children[k + 1]; f.classList.add('mis'); paintIn(f, c); });
}
function raise(i, c, after = 0) { const { el } = pops[i]; paintIn(el, c); el.classList.remove('hop'); el.style.setProperty('--w', after + 's'); el.classList.add('up'); }
/** Où est le milieu d'un élément, dans le repère du canvas. */
function spot(i) { const [, x, h, y] = VIEWS[view0].set[i], t = S + 20; return [x / 100 * W, S - (y + h * .55) / 100 * t]; }
/** Un verre vient d'être servi : une goutte part vers la vue, qui s'anime à son arrivée. */
function celebrate(b) {
  const c = syrup(g.v[b]), k = order.length, from = risen(k), to = risen(k + 1); order.push(c); const [fx, fy] = flagAt(k), x = V[b].x, y = V[b].y - H * u;
  if (calm.matches) return arrive(c, k, from, to);
  flights.push({ x, y, tx: fx, ty: fy + 6, t: -.12, c, land: () => arrive(c, k, from, from) }); for (let i = from; i < to; i++) { const [tx, ty] = spot(i); flights.push({ x, y, tx, ty, t: -.2 - (i - from) * .13, c, land: () => arrive(c, -1, i, i + 1) }); }
}
function arrive(c, k, from, to) {
  if (k >= 0 && order[k] === c) { const f = $('fanions').children[k + 1]; paintIn(f, c); f.classList.add('mis'); const [x, y] = flagAt(k); splash(x, y + 8, c, 5, .5); play('bulle', .9 + k * .05); if (from === to && !over) hop(); }
  for (let i = from; i < to; i++) { if (risen(order.length) <= i) continue; raise(i, c); const [x, y] = spot(i); splash(x, y, c, 9, .8); play('surgit', .9 + i * .05); if (VIEWS[view0].set[i][0] === 'mouette') play('mouette', 1, .3); }
}
/** Tout ce qui est levé sautille, l'un après l'autre. */
function hop() { pops.forEach(({ el }, i) => { if (!el.classList.contains('up') || calm.matches) return; el.classList.remove('hop'); void el.offsetWidth; el.style.setProperty('--w', i * .05 + 's'); el.classList.add('hop'); }); }
/** Après une annulation : les sirops qui ne sont plus servis quittent la vue. */
function fold() { const now = g.v.filter(full).map(syrup); if (now.length === order.length) return; order = order.filter(c => now.includes(c)); flights = []; for (let i = risen(order.length); i < pops.length; i++) { pops[i].el.classList.remove('up', 'hop'); } flags(); }

/* ---------- mise en page ---------- */
function layout() {
  const r = $('bar').getBoundingClientRect(), n = g.v.length; W = r.width; Hh = r.height; dpr = Math.min(3, devicePixelRatio || 1);
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(Hh * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
  S = Math.round(Math.min(190, Math.max(60, Hh * .25))); $('scene').style.height = S + 20 + 'px'; flags(); const free = Hh - S - 10;
  let best = 0, R = 1; for (let q = 1; q <= 4; q++) { const s = Math.min(86, (W - 16) / (Math.ceil(n / q) * 1.4 + .15), free / (q * 3.1 + .05)); if (s > best + .5) { best = s; R = q; } }
  u = best; const per = Math.ceil(n / R), gapY = Math.min(4.1 * u, free / R), total = gapY * R, y0 = S + 8 + (free - total) / 2; homes = []; rows = [];
  for (let q = 0, i = 0; q < R; q++) { const k = Math.min(Math.ceil((n - i) / (R - q)), per), gap = Math.min(1.95 * u, (W - 16) / k), y = y0 + gapY * (q + 1) - .3 * u; rows.push(y); for (let j = 0; j < k; j++, i++) homes.push({ x: W / 2 + (j - (k - 1) / 2) * gap, y, w: gap }); }
  // étagères, dessinées une fois
  shelf = document.createElement('canvas'); shelf.width = cv.width; shelf.height = cv.height; const c = shelf.getContext('2d'); c.scale(dpr, dpr);
  for (const y of rows) {
    c.fillStyle = 'rgba(59,18,48,.17)'; c.beginPath(); c.moveTo(0, y + .2 * u); c.lineTo(W, y + .2 * u); c.lineTo(W, y + .46 * u); c.lineTo(0, y + .46 * u); c.fill();
    c.fillStyle = night ? '#a96a47' : '#dc9a63'; c.fillRect(0, y - .1 * u, W, .22 * u); c.fillStyle = night ? '#7d452c' : '#b9683e'; c.fillRect(0, y + .12 * u, W, .15 * u); c.fillStyle = 'rgba(255,240,210,.45)'; c.fillRect(0, y + .12 * u, W, 1.5);
    c.strokeStyle = 'rgba(90,40,20,.16)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); const yy = y - .06 * u + k * .055 * u; c.moveTo(0, yy); for (let x = 0; x <= W; x += 30) c.lineTo(x, yy + Math.sin(x * .021 + k * 2 + y) * 1.3); c.stroke(); }
  }
  keys();
}
/** Un bouton invisible par verre, pour le clavier et les lecteurs d'écran. */
function keys() {
  const K = $('keys'); while (K.childElementCount > homes.length) K.lastChild.remove();
  homes.forEach((h, i) => { let b = K.children[i]; if (!b) { b = document.createElement('button'); b.type = 'button'; b.onclick = () => { wake(); tap(i); }; K.append(b); } b.style.cssText = `left:${h.x - u * .6}px;top:${h.y - u * 2.6}px;width:${u * 1.2}px;height:${u * 2.75}px`; const v = g.v[i]; b.setAttribute('aria-label', `Verre ${i + 1} : ${locked(g.v, locks, i) ? 'couvert' : v ? [...v].map((ch, k) => k < g.hid[i] ? 'inconnu' : NAMES[colors[ch.charCodeAt(0) - 97]]).reverse().join(', ') : 'vide'}${sel === i ? ', choisi' : ''}`); });
}

/* ---------- jouer ---------- */
const say = t => { $('say').textContent = t; };
function buttons() {
  $('level').textContent = `Niveau ${g.level}`; $('undo').disabled = !past.length; $('hint').disabled = !g.hints && mark < 0; $('hint').lastElementChild.textContent = `Indice (${g.hints})`; $('extra').disabled = g.extra;
  $('undo').classList.toggle('go', stuck); $('extra').classList.toggle('go', stuck && !past.length);
}
function pick(i) { sel = i; if (i >= 0) { V[i].sv += (Math.random() < .5 ? -1 : 1) * 2.2; play('verre', 1.05 + .1 * Math.random()); } mark = -1; keys(); go(); }
function refuse(i) { V[i].shake = 1; play('non'); navigator.vibrate?.(25); }
// Un verre en l'air ou en train de se remplir : les gestes suivants attendent leur tour.
const blocked = i => V[i].out || (sel < 0 && V[i].in > 0);
function tap(i) { if (over || i < 0) return; if (queue.length || blocked(i)) { if (queue.length < 6) queue.push(i); } else act(i); }
function act(i) {
  if (sel < 0) {
    if (locked(g.v, locks, i)) { const n = locks[i] - served(g.v); refuse(i); return say(`Ce verre s’ouvrira quand tu auras servi ${n === 1 ? 'un verre' : n + ' verres'} de plus.`); }
    if (!g.v[i] || full(g.v[i])) return g.v[i] ? refuse(i) : undefined;
    return pick(i);
  }
  if (sel === i) { play('verre', .9); sel = -1; mark = -1; keys(); return go(); }
  const k = amount(g.v, locks, sel, i);
  if (k) return serve(sel, i, k);
  if (g.v[i] && !full(g.v[i]) && !locked(g.v, locks, i)) { if (V[i].in) { sel = -1; queue.unshift(i); return keys(); } return pick(i); };   // plutôt changer de verre
  refuse(i); sel = -1; mark = -1; keys(); go();
}
function serve(a, b, k) {
  past.push({ v: g.v, n: served(g.v) }); if (past.length > 200) past.shift();
  const from = g.v[b].length, dest = homes[b], dir = Math.abs(dest.x - W / 2) < 2 ? (homes[a].x <= dest.x ? 1 : -1) : dest.x > W / 2 ? 1 : -1;
  g.v = pour(g.v, a, b, k); g.hid[a] = Math.min(g.hid[a], g.v[a].length - run(g.v[a])); persist(); sel = mark = -1; stuck = false;
  const slow = calm.matches ? .5 : 1, total = g.v[a].length + k;
  anims.push({ a, b, k, dir, t: 0, v0: total, done: 0, move: .23 * slow, flow: (.24 + .13 * k) * slow, back: .25 * slow, x: V[a].x, y: V[a].y - V[a].up * .42 * u });
  V[a].out = true; V[b].in++; V[a].up = V[a].upv = 0; pourSound((.24 + .13 * k) * slow, from / CAP, (from + k) / CAP, (.23) * slow); if (save.level < 3) say(''); buttons(); keys(); go();
}
/** Un versement est terminé. */
function landed(A) {
  const b = V[A.b]; V[A.a].out = false; V[A.a].angle = 0; V[A.a].sv -= A.dir * 3; sync(A.a);
  while (queue.length && !blocked(queue[0])) act(queue.shift());
  if (!anims.length) { if (won(g.v)) win(); else check(); buttons(); keys(); }
  return b;
}
function filled(A) {
  const b = V[A.b]; b.in--; b.sv += A.dir * 1.4; if (!b.in) sync(A.b);
  const under = V[A.a].layers; g.v[A.a] && under.forEach((l, i) => { if (l.hid && i >= g.hid[A.a]) { l.hid = false; play('bulle', 1.2, .05); } });
  if (full(g.v[A.b]) && !b.in) { b.pop = 1; play('servi', 1 + .06 * served(g.v)); play('glacons', 1.1, .05); splash(b.x, b.y - H * u, b.layers[0].c, 16, 1); celebrate(A.b); navigator.vibrate?.(15); const n = served(g.v); V.forEach((v, i) => { if (v.lid === 1 && locks && locks[i] <= n) { v.lid = .999; play('bouchon', 1, .15); } }); keys(); }
}
/** La partie est-elle bloquée ? Petite recherche, pour n'alerter que quand c'est certain. */
function check() { const s = solve(g.v, locks, 250); stuck = s === null && !won(g.v); if (stuck) say(past.length ? 'Plus aucune issue par ici. Annule quelques gestes.' : 'Plus aucune issue. Ajoute un verre ou recommence.'); }
function win() {
  over = true; const was = save.level; save.level++; save.game = null; persist(); play('gagne', 1, .1); $('tools').hidden = true; $('next').hidden = false; $('say').className = 'big';
  say(was === LEVELS.length ? `${LEVELS.length} tournées servies !` : ['Santé !', 'Tournée servie !', 'Bien frais !', 'À la tienne !'][was % 4]);
  setTimeout(() => { if (over) { hop(); if (view0 === 3) play('feu'); } }, calm.matches ? 0 : 1300);
  V.forEach((v, i) => { v.hop = 1; v.hopWait = i * .06; if (v.layers.length && !calm.matches) splash(v.x, v.y - H * u, v.layers[0].c, 12, 1.6, i * .06); });
}

$('undo').onclick = () => {
  wake(); if (!past.length || over || anims.length) return; const p = past.pop(); g.v = p.v; g.hid = g.hid.map((h, i) => Math.min(h, Math.max(0, g.v[i].length - 1))); sel = mark = -1; queue = []; stuck = false; say(''); play('verre', .85);
  g.v.forEach((_, i) => { const was = V[i].layers.length; sync(i); if (V[i].layers.length !== was) V[i].sv += 2.5; V[i].straw = full(g.v[i]) ? V[i].straw : 0; V[i].lid = locked(g.v, locks, i) ? 1 : V[i].lid === 1 ? .999 : V[i].lid; }); persist(); fold(); buttons(); keys(); go();
};
$('hint').onclick = () => {
  wake(); if (over || anims.length) return; if (mark >= 0) return tap(mark); if (!g.hints) return; const s = solve(g.v, locks, 20000);
  if (!s) { let n = 0; for (let i = past.length - 1; i >= 0; i--) if (solve(past[i].v, locks, 4000)) { n = past.length - i; break; } stuck = true; buttons(); return say(n ? `Cette piste est sans issue. Annule ${n} geste${n > 1 ? 's' : ''} pour repartir du bon pied.` : 'Je ne vois pas d’issue. Ajoute un verre ou recommence.'); }
  g.hints--; persist(); pick(s[0].a); mark = s[0].b; say('Verse ce verre dans celui que montre la flèche.'); buttons(); go();
};
$('extra').onclick = () => { wake(); if (over || anims.length || g.extra) return; past = past.map(p => ({ ...p, v: [...p.v, ''] })); g.v = [...g.v, '']; g.hid.push(0); locks?.push(0); g.extra = true; const v = view(); V.push(v); stuck = false; layout(); Object.assign(v, { x: homes.at(-1).x, y: homes.at(-1).y, drop: 1 }); say('Un verre vide de plus.'); play('glacons'); persist(); buttons(); go(); };
$('next').onclick = () => { wake(); open(true); };

/* ---------- animation ---------- */
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, clamp = t => Math.min(1, Math.max(0, t));
function splash(x, y, c, n, force, after = 0) { if (calm.matches) return; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, s = (3 + Math.random() * 6) * u * force * .75; bits.push({ x, y, vx: Math.cos(a) * s * .6, vy: Math.sin(a) * s, r: (.035 + Math.random() * .06) * u, c: SYRUPS[c][i % 3 ? 0 : 1], life: 1, after }); } }
/** Retire puis ajoute `d` couches du dessus. */
function flow(A, d) {
  const S = V[A.a].layers, D = V[A.b].layers; let c = null, left = d;
  while (left > 1e-6 && S.length) { const l = S.at(-1); c = l.c; const q = Math.min(l.h, left); l.h -= q; left -= q; if (l.h < 1e-6) S.pop(); }
  c ||= A.c; A.c = c; const t = D.at(-1); if (t && t.c === c && !t.hid) t.h += d; else D.push({ c, h: d, hid: false, fog: 0 });
}
function stepPour(A, dt) {
  A.t += dt; const a = V[A.a], b = V[A.b], end = A.move + A.flow, p = clamp((A.t - A.move) / A.flow), vol = A.v0 - A.k * p, ang = tilt(vol / CAP * FILL);
  if (p > A.done) { flow(A, (p - A.done) * A.k); A.done = p; b.wt = 1; if (Math.random() < dt * 40) b.bubbles.push({ x: (Math.random() - .5) * .5, y: -height(b.layers) + .1 + Math.random() * .3, r: .015 + Math.random() * .025, life: 1 }); if (Math.random() < dt * 22) splash(b.x, b.y - height(b.layers) * u, A.c, 1, .42); if (p >= 1) filled(A); }
  const lx = b.x - A.dir * .1 * u, ly = b.y - (H + .34) * u, at = th => { const c = Math.cos(th), s = Math.sin(th), X = LIP[0], Y = LIP[1]; return [lx - A.dir * (X * c - Y * s) * u, ly - (X * s + Y * c) * u]; };
  A.lx = lx; A.ly = ly;
  if (A.t < A.move) { const k = ease(A.t / A.move), th = tilt(A.v0 / CAP * FILL), q = at(th); a.angle = A.dir * th * k; a.x = A.x + (q[0] - A.x) * k; a.y = A.y + (q[1] - A.y) * k - Math.sin(k * Math.PI) * .25 * u; }
  else if (A.t < end) { const q = at(ang); a.angle = A.dir * ang; a.x = q[0]; a.y = q[1]; }
  else { const k = ease(clamp((A.t - end) / A.back)), h = homes[A.a], q = at(ang); a.angle = A.dir * ang * (1 - k); a.x = q[0] + (h.x - q[0]) * k; a.y = q[1] + (h.y - q[1]) * k; }
  return A.t >= end + A.back;
}
/** Avance tout de dt ; vrai tant que quelque chose bouge. */
function step(dt) {
  let live = false; const done = [];
  for (const A of anims) if (stepPour(A, dt)) done.push(A);
  if (done.length) { anims = anims.filter(A => !done.includes(A)); done.forEach(landed); }
  V.forEach((v, i) => {
    const goal = sel === i ? 1 : 0, h = homes[i];
    v.upv += ((goal - v.up) * 420 - v.upv * 26) * dt; v.up += v.upv * dt; v.sv += (-v.slosh * 170 - v.sv * 3.4) * dt; v.slosh = Math.max(-.3, Math.min(.3, v.slosh + v.sv * dt));
    if (!v.out) { v.x += (h.x - v.x) * Math.min(1, dt * 12); v.y += (h.y - v.y) * Math.min(1, dt * 12); }
    v.wt = Math.max(0, v.wt - dt * 2.2); v.wave = v.wt ? Math.sin(time * 26 + i) * v.wt : 0;
    if (v.wait > 0) v.wait -= dt; else v.drop = Math.max(0, v.drop - dt * 3.4); if (v.drop > 0 && v.drop - dt * 3.4 <= 0) v.sv += i % 2 ? 1.6 : -1.6;
    const s = full(g.v[i]) && !v.in && !v.out && v.layers.length ? 1 : 0; if (s && v.straw < 1) v.straw = Math.min(1, v.straw + dt * 3.2);
    if (v.lid > 0 && v.lid < 1) v.lid = Math.max(0, v.lid - dt * 2.4); v.shake = Math.max(0, (v.shake || 0) - dt * 3); if (v.hopWait > 0) v.hopWait -= dt; else v.hop = Math.max(0, (v.hop || 0) - dt * 1.7);
    for (const l of v.layers) if (!l.hid && l.fog > 0) l.fog = Math.max(0, l.fog - dt * 2.6);
    const lim = height(v.layers); v.bubbles = v.bubbles.filter(b => { b.y -= dt * (.7 + b.r * 14); b.x += Math.sin(time * 9 + b.r * 900) * dt * .1; b.life -= dt * .7; return b.life > 0 && b.y > -lim + .03; });
    if (Math.abs(v.upv) > .01 || Math.abs(goal - v.up) > .003 || Math.abs(v.sv) > .02 || Math.abs(v.slosh) > .002 || Math.abs(h.x - v.x) + Math.abs(h.y - v.y) > .3 || v.wt || v.drop || v.hop || v.shake || (s && v.straw < 1) || (v.lid > 0 && v.lid < 1) || v.bubbles.length || v.layers.some(l => !l.hid && l.fog > 0)) live = true;
  });
  bits = bits.filter(b => { if (b.after > 0) { b.after -= dt; return true; } b.vy += 26 * u * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt * 1.15; return b.life > 0 && b.y < Hh + 20; });
  for (const f of flights) { f.t += dt * 1.7; if (f.t > 0) { const [x, y] = arc(f, Math.min(1, f.t)); if (Math.random() < dt * 60) bits.push({ x, y, vx: (Math.random() - .5) * u, vy: 0, r: (.02 + Math.random() * .04) * u, c: SYRUPS[f.c][1], life: .5 }); if (f.t >= 1) f.land(); } } flights = flights.filter(f => f.t < 1);
  return live || flights.length > 0 || anims.length > 0 || bits.length > 0 || mark >= 0;
}
const arc = (f, t) => { const k = t * t * (3 - 2 * t), q = 1 - k, cx = (f.x + f.tx) / 2 + (f.tx > f.x ? -1 : 1) * W * .12, cy = Math.min(f.y, f.ty) - 30; return [q * q * f.x + 2 * q * k * cx + k * k * f.tx, q * q * f.y + 2 * q * k * cy + k * k * f.ty]; };
const spring = k => k >= 1 ? 1 : 1 - Math.cos(k * 9) * (1 - k) ** 2, bounce = k => k * k * (1 + .3 * Math.sin(k * 9));
function place(v) { const hop = v.hop ? Math.abs(Math.sin(v.hop * Math.PI * 2)) * v.hop * .5 : 0; return [v.x + (v.shake ? Math.sin(v.shake * 22) * v.shake * .1 * u : 0), v.y - (v.up * .42 + hop) * u - bounce(v.drop) * Hh * .45]; }
function paint() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(shelf, 0, 0);
  const at = (x, y, a, f) => { ctx.setTransform(u * dpr, 0, 0, u * dpr, x * dpr, y * dpr); if (a) ctx.rotate(a); f(); };
  V.forEach(v => { if (v.out || v.drop > .6) return; const [x, y] = place(v); at(x, y, 0, () => glow(ctx, v.layers, v.up)); });
  const one = v => { if (v.wait > 0 && v.drop) return; const [x, y] = place(v); at(x, y, v.angle, () => glass(ctx, { ...v, straw: spring(v.straw) * (v.straw > 0), need: v.need }, save.signs, night)); };
  V.forEach((v, i) => { v.need = locks ? Math.max(1, (locks[i] || 0) - served(g.v)) : 0; if (!v.out) one(v); });
  for (const A of anims) {     // filet de sirop, de la lèvre du verre à la surface
    const t = A.t - A.move, fall = .07, a = clamp(t / fall), z = clamp((t - A.flow) / fall); if (t <= 0 || z >= 1 || !A.c) continue;
    const b = V[A.b], y1 = b.y - height(b.layers) * u, ya = A.ly + (y1 - A.ly) * z, yb = A.ly + (y1 - A.ly) * a, w = u * (.1 + .05 * Math.min(1, A.k / 3)); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const [c, k] of [[SYRUPS[A.c][0], 1], [SYRUPS[A.c][1], .35]]) { ctx.strokeStyle = c; ctx.lineWidth = w * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A.lx + (z ? A.dir * .1 * u : 0) - (k < 1 ? w * .2 : 0), ya); ctx.quadraticCurveTo(A.lx + A.dir * .1 * u, ya + .1 * u, A.lx + A.dir * .1 * u - (k < 1 ? w * .2 : 0), Math.max(ya, yb)); ctx.stroke(); }
    ctx.fillStyle = SYRUPS[A.c][1]; ctx.globalAlpha = .8; ctx.beginPath(); if (a === 1) ctx.ellipse(A.lx + A.dir * .1 * u, y1, w * (1.1 + .3 * Math.sin(time * 30)), w * .35, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  V.forEach(v => { if (v.out) one(v); });
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (mark >= 0) { const v = V[mark], y = v.y - (H + .32) * u + Math.sin(time * 6) * .09 * u; ctx.fillStyle = '#d3243f'; ctx.strokeStyle = '#fff4df'; ctx.lineWidth = .07 * u; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(v.x, y + .2 * u); ctx.lineTo(v.x - .3 * u, y - .15 * u); ctx.lineTo(v.x + .3 * u, y - .15 * u); ctx.closePath(); ctx.stroke(); ctx.fill(); }
  for (const f of flights) if (f.t > 0) {   // la goutte, étirée dans le sens du vol
    const [x, y] = arc(f, f.t), [ox, oy] = arc(f, Math.max(0, f.t - .05)), a = Math.atan2(y - oy, x - ox), r = .15 * u, s = Math.min(1.2, Math.hypot(x - ox, y - oy) / u); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = SYRUPS[f.c][0]; ctx.beginPath(); ctx.moveTo(-r - s * u * .7, 0); ctx.quadraticCurveTo(-r * .4, -r * 1.1, 0, -r); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(-r * .4, r * 1.1, -r - s * u * .7, 0); ctx.fill(); ctx.fillStyle = SYRUPS[f.c][1]; ctx.beginPath(); ctx.arc(r * .3, -r * .35, r * .3, 0, 7); ctx.fill(); ctx.restore();
  }
  for (const b of bits) if (!(b.after > 0)) { ctx.globalAlpha = Math.min(1, b.life * 2.5); ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
}
let raf = 0, last = 0, time = 0, alive = 0;
function frame(now) {
  const dt = Math.max(0, Math.min(.034, (now - last) / 1000)); last = now; time += dt; raf = 0; let live = false; for (let i = 0; i < 2; i++) live = step(dt / 2) || live;
  paint(); if (live) raf = requestAnimationFrame(frame);
}
function go() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
// De temps en temps, un verre pétille
setInterval(() => { if (document.hidden || raf || calm.matches || $('settings').open) return; const f = V.filter(v => v.layers.length); if (!f.length) return; const v = f[alive++ * 5 % f.length]; v.sv += .7; for (let i = 0; i < 5; i++) v.bubbles.push({ x: (Math.random() - .5) * .5, y: -.2 - Math.random() * .4, r: .014 + Math.random() * .022, life: 1.6 }); go(); }, 2600);

/* ---------- toucher ---------- */
cv.addEventListener('pointerdown', e => {
  wake(); if (e.button) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y; let best = -1, bd = 1e9;
  homes.forEach((h, i) => { const dx = Math.abs(x - h.x), dy = y - h.y; if (dx > Math.max(h.w / 2, .62 * u) || dy > .5 * u || dy < -3.1 * u) return; if (dx < bd) { bd = dx; best = i; } }); if (best >= 0) tap(best); else if (sel >= 0) { sel = mark = -1; keys(); go(); }
});
// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
cv.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) stop(e); }, hard);
document.addEventListener('contextmenu', stop);
new ResizeObserver(() => { if (g && $('bar').clientHeight) { layout(); go(); } }).observe($('bar'));

/* ---------- réglages ---------- */
$('open-settings').onclick = () => { wake(); $('set-sound').checked = save.sound; $('set-signs').checked = save.signs; const w = $('wipe'); w.textContent = 'Effacer ma progression'; delete w.dataset.sure; $('restart').hidden = over; $('settings').showModal(); };
$('close').onclick = () => $('settings').close(); $('settings').onclick = e => { if (e.target === $('settings') && e.clientY < $('settings').getBoundingClientRect().top) $('settings').close(); };
$('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); persist(); wake(); };
$('set-signs').onchange = e => { save.signs = e.target.checked; persist(); go(); };
$('restart').onclick = () => { $('settings').close(); open(true); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); $('settings').close(); open(true); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { sleep(); cancelAnimationFrame(raf); raf = 0; } else { wake(); go(); } });

enable(save.sound); open(); document.fonts?.ready.then(go);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
