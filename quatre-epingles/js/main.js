import { head, obstacle, group, canGo, holds, hint } from './regles.js';
import { level, plan, done } from './niveaux.js';
import { save, persist, wipe } from './save.js';
import { INK, HEADS, PAD, lookOf, cloth, shade, mat, pin, shine, fold, button, hanger } from './dessin.js';
import { play, note, wake, sleep, enable } from './audio.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)'), cv = $('board'), ctx = cv.getContext('2d');
const FONT = 'Swashed,Georgia,serif', SPARE = 4, HINTS = 3;
let g, lv, look, out, V = [], B = [], bits = [], art = null, dark = null, desk = null;
let W = 0, H = 0, dpr = 1, box = null, u = 30, s = 100, cx = 0, top = 0;                // u : une case, s : une unité de vêtement
let scene = 'play', clock = 0, over = false, lost = false, mark = -1, streak = 0, time = 0;
const held = new Map(), timers = new Set(), later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); f(); }, calm.matches ? Math.min(ms, 120) : ms); timers.add(t); };

/* ---------- niveau ---------- */
const blank = (part, hints = HINTS, flaw = false) => ({ level: save.level, part, n: 0, out: [], spare: SPARE, flaw, hints });
function open(part = 0, keep = null) {
  timers.forEach(clearTimeout); timers.clear(); const l = save.level, saved = save.game; g = keep || saved || blank(part); if (g.part >= plan(l).parts) g = blank(0);
  lv = level(l, g.part); if (g.n && g.n !== lv.pins.length || g.out.some(i => i < 0 || i >= lv.pins.length)) g = blank(g.part); g.n = lv.pins.length; save.game = g; persist();
  out = new Set(g.out); look = lookOf(lv.look); over = lost = false; mark = -1; streak = 0; bits = []; held.clear();
  V = lv.pins.map((p, i) => ({ c: look.heads[lv.pins[i].mate != null ? Math.min(i, lv.pins[i].mate) % look.heads.length : i % look.heads.length], a: Math.atan2(p.dy, p.dx), l: Math.hypot(p.dx, p.dy) * p.n, unit: Math.hypot(p.dx, p.dy), born: calm.matches ? 1 : 0, wait: .3 + p.y * .025 + p.x * .008, fly: -1, bump: null, wob: 0, red: 0, gone: out.has(i) }));
  $('next').hidden = true; $('tools').hidden = false; $('say').className = '';
  B = lv.buttons.map(b => ({ off: holds(b, out) ? 0 : 1, wob: 0 })); layout(); scene = calm.matches ? 'play' : 'enter'; clock = 0; play('tissu', 1.15);
  if (!calm.matches) later(() => play('plante', .9), 420), later(() => play('plante', 1.1), 540);
  say(intro()); hud(); keys(); go();
}
function intro() {
  const l = save.level, parts = plan(l).parts; if (g.out.length) return '';
  if (l === 1) return 'Touche une épingle : elle part du côté de sa tête.'; if (l === 2) return 'Garde le doigt posé pour voir où elle va.'; if (l === 3) return 'Si la voie est barrée, tu perds une épingle de secours.';
  if (l === 5) return 'Les boutons sont cousus : contourne-les.'; if (l === 9 && !g.part) return 'Deux épingles reliées par un fil partent ensemble.'; if (l === 14 && !g.part) return 'Le bouton doré saute après le nombre d’épingles indiqué.'; if (l === 7 && !g.part) return 'Deux vêtements à finir aujourd’hui.';
  return plan(l).big ? `Grande pièce : ${lv.pins.length} épingles.` : parts > 1 ? `Vêtement ${g.part + 1} sur ${parts} : ${lv.garment.name.toLowerCase()}` : '';
}
const say = t => { $('say').textContent = t; };
const CUSHION = [[34, -24], [54, -8], [76, 8], [96, 24]];
$('cushion').innerHTML = `<svg viewBox="0 0 130 92"><g id="spares">${CUSHION.map(([x, a], i) => `<g><g transform="translate(${x} 42) rotate(${a})"><path d="M0 8V-24" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0 8V-24" stroke="#dbe2f2" stroke-width="2.500"/><circle cy="-27" r="8.500" fill="${INK}"/><circle cy="-27" r="7" fill="${['#ffc414', '#1f6be6', '#fff', '#14a05a'][i]}"/><circle cx="-2.300" cy="-29.300" r="2" fill="#fff"/></g></g>`).join('')}</g><path d="M4 66C4 42 28 34 65 34s61 8 61 32-24 25-61 25S4 88 4 66Z" fill="#e0303a" stroke="${INK}" stroke-width="3"/><path d="M65 36C44 46 38 70 44 90M65 36c21 10 27 34 21 54M65 36C30 38 14 56 14 80M65 36c35 2 51 20 51 44" fill="none" stroke="#9c1530" stroke-width="2.500"/><path d="M15 58c4-9 13-13 23-15" fill="none" stroke="#ff9a96" stroke-width="5" stroke-linecap="round"/><path d="M65 34c-9-3-17 1-22 7 9 2 14 1 18-1-2 6-1 11 4 16 5-5 6-10 4-16 4 2 9 3 18 1-5-6-13-10-22-7Z" fill="#14a05a" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/></svg>`;
function hud() {
  const n = lv.pins.length - out.size; $('level').textContent = `Niveau ${save.level - (over ? 1 : 0)}`; $('left').textContent = n ? `${n} épingle${n > 1 ? 's' : ''}` : 'Fini !'; $('tape').firstElementChild.style.width = n ? `calc(${n / lv.pins.length} * (100% - 12px) + 12px)` : '0';
  [...$('spares').children].forEach((e, i) => e.classList.toggle('lost', i >= g.spare)); $('cushion').setAttribute('aria-label', `${g.spare} épingles de secours`); $('hint').disabled = lost || (!g.hints && mark < 0); $('hint').lastElementChild.textContent = `Indice (${g.hints})`;
}
const SIDE = { '1,0': 'la droite', '-1,0': 'la gauche', '0,1': 'le bas', '0,-1': 'le haut', '1,1': 'le bas à droite', '1,-1': 'le haut à droite', '-1,1': 'le bas à gauche', '-1,-1': 'le haut à gauche' };
/** Un bouton invisible par épingle, pour le clavier et les lecteurs d'écran. */
function keys() {
  const K = $('keys'), focus = document.activeElement?.dataset?.i; K.replaceChildren(...lv.pins.flatMap((p, i) => { if (out.has(i) || over || lost) return []; const b = document.createElement('button'), [x, y] = at(...head(p)); b.dataset.i = i; b.style.cssText = `left:${x - box.x - u / 2}px;top:${y - box.y - u / 2}px;width:${u}px;height:${u}px`; b.setAttribute('aria-label', `Épingle ${HEADS[V[i].c][2]}, vers ${SIDE[[p.dx, p.dy]]}${p.mate != null ? ', reliée par un fil' : ''}`); b.onclick = () => { wake(); pull(i); }; return [b]; })); if (focus) (K.querySelector(`[data-i="${focus}"]`) || K.firstChild)?.focus();
}

/* ---------- mise en page ---------- */
const at = (x, y) => [cx + (x - lv.grid.half) * u, top + (lv.grid.y0 + y * lv.grid.cell) * s];
function layout() {
  const r = $('table').getBoundingClientRect(); W = innerWidth; H = innerHeight; dpr = Math.min(3, devicePixelRatio || 1); box = r; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const gm = lv.garment, extra = gm.pompon || gm.anse ? .24 : 0, th = r.height - 70; s = Math.min((Math.min(r.width, 620) - 18) / 2.02, th / (gm.h + extra)); u = s * lv.grid.cell; cx = r.x + r.width / 2; top = r.y + 16 + (th - (gm.h + extra) * s) / 2 + extra * s;
  art = cloth(gm, look, s * dpr); dark = shade(art); under(); desk = document.createElement('canvas'); desk.width = cv.width; desk.height = cv.height; const c = desk.getContext('2d'); c.scale(dpr, dpr); const [ox, oy] = at(0, 0); mat(c, W, H, ox, oy, u);
}

/** La couleur du tissu sous le milieu de chaque épingle, pour son pli. */
function under() {
  const c = document.createElement('canvas'), k = 12; c.width = Math.ceil(art.width / k); c.height = Math.ceil(art.height / k); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(art, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data;
  lv.pins.forEach((p, i) => { const [px, py] = at(p.x + p.dx * p.n * .38, p.y + p.dy * p.n * .38), X = Math.floor(((px - cx) * dpr + art.width / 2) / k), Y = Math.floor((py - top + PAD * s) * dpr / k), o = (Y * c.width + X) * 4; V[i].under = `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`; });
}

/* ---------- jouer ---------- */
function pull(i) {
  if (over || lost || out.has(i) || !['play', 'enter'].includes(scene)) return; if (scene === 'enter') { if (clock < .5) return; V.forEach(v => { v.born = 1; }); scene = 'play'; }
  if (!canGo(lv, out, i)) return bump(i);
  const them = group(lv, i); them.forEach(j => out.add(j)); g.out = [...out]; persist(); if (mark >= 0) mark = -1; if (streak++ === 0 || save.level < 4) say('');
  them.forEach((j, k) => { const v = V[j]; v.fly = 0; v.hole = 1; v.bump = null; }); play('tire', .92 + Math.random() * .16); note(streak); 
  lv.buttons.forEach((b, j) => { if (b.k && !holds(b, out) && !B[j].off) { B[j].off = .001; play('bouton', 1, .08); const [x, y] = at(b.x, b.y); burst(x, y, 10, ['#ffc414', '#fff']); } });
  if (out.size === lv.pins.length) finish(); hud(); keys(); go();
}
function bump(i) {
  if (V[i].bump) return; const them = group(lv, i); let j = i, ob = obstacle(lv, out, i); if (!ob) { j = them[1]; ob = obstacle(lv, out, j); }
  const v = V[j], dist = Math.max(.12, ob.t * v.unit - .42); v.bump = { t: 0, d: dist, ob, hit: false, dur: Math.min(.3, .09 + dist * .035) }; streak = 0; g.flaw = true; g.spare--; persist(); $('cushion').classList.remove('hit'); void $('cushion').offsetWidth; $('cushion').classList.add('hit');
  if (g.spare <= 0) { lost = true; later(lose, 750); } else if (save.level < 4) say('Bloquée ! Regarde ce qui est devant sa tête.'); hud(); go();
}
function lose() { play('casse'); play('perdu', 1, .25); say('Plus d’épingles de secours !'); $('tools').hidden = true; $('next').textContent = 'Reprendre ce vêtement'; $('next').hidden = false; keys(); go(); }
function finish() {
  const parts = plan(save.level).parts, last = g.part + 1 >= parts, clean = !g.flaw; over = last; mark = -1; held.clear();
  if (last) { const l = save.level; if (clean && !save.clean.includes(l)) save.clean.push(l); save.level++; save.game = null; } else save.game = blank(g.part + 1, g.hints, g.flaw); persist();
  later(() => { scene = 'lift'; clock = 0; play('tissu'); play('cintre', 1, .3); go(); }, 420);
  if (!last) return later(() => { scene = 'leave'; clock = 0; play('tissu', 1.2); go(); later(() => open(), 430); }, 1750);
  later(() => { play('gagne'); $('tools').hidden = true; $('next').textContent = 'Niveau suivant'; $('next').hidden = false; $('say').className = 'big'; say(clean ? 'Sans un accroc !' : ['Tiré à quatre épingles !', 'Du sur-mesure !', 'Quelle allure !', 'Cousu main !'][save.level % 4]); for (let i = 0; i < 5; i++) later(() => { burst(W * (.15 + Math.random() * .7), box.y + box.height * (.15 + Math.random() * .4), 16, HEADS.map(h => h[0]), 1.5); go(); }, i * 160); go(); }, 900);
}
$('next').onclick = () => { wake(); if (lost) open(g.part, blank(g.part, g.hints, true)); else open(); };
$('hint').onclick = () => { wake(); if (over || lost || scene !== 'play') return; if (mark >= 0) return pull(mark); if (!g.hints) return; g.hints--; persist(); mark = hint(lv, out); say('Celle-ci peut partir.'); hud(); go(); };

/* ---------- animation ---------- */
const clamp = t => Math.min(1, Math.max(0, t)), out3 = t => 1 - (1 - t) ** 3, back = t => { const q = t - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
function burst(x, y, n, cols, k = 1) { if (calm.matches) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, p = (90 + Math.random() * 230) * k; bits.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p - 160 * k, a, w: (Math.random() - .5) * 12, c: cols[i % cols.length], l: 1, k: i % 3 }); } }
function step(dt) {
  let live = false; clock += dt; if (scene === 'enter') { live = true; if (clock > .5 && V.every(v => v.gone || v.born >= 1)) scene = 'play'; } if (scene !== 'play') live = true;
  V.forEach((v, i) => {
    if (v.gone) return; if (v.born < 1) { if (v.wait > 0) v.wait -= dt; else v.born = Math.min(1, v.born + dt * 5); live = true; }
    if (v.fly >= 0) { v.fly += dt; live = true; if (travel(v.fly) * u > W + H) v.gone = true; }
    if (v.bump) { const b = v.bump; b.t += dt; live = true; if (!b.hit && b.t >= b.dur) { b.hit = true; play('bute', .95 + Math.random() * .1); navigator.vibrate?.(30); v.red = 1; const o = b.ob.pin != null ? V[b.ob.pin] : B[b.ob.button]; o.wob = 1; o.red = 1; } if (b.t > b.dur + .34) v.bump = null; }
    if (v.wob > 0 || v.red > 0) { v.wob = Math.max(0, v.wob - dt * 2.4); v.red = Math.max(0, v.red - dt * 1.5); live = true; }
  });
  for (const b of B) { if (b.off > 0 && b.off < 1) { b.off = Math.min(1, b.off + dt * 1.6); live = true; } if (b.wob > 0) { b.wob = Math.max(0, b.wob - dt * 2.4); live = true; } }
  bits = bits.filter(b => { b.vy += 620 * dt; b.vx *= 1 - dt * 1.4; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; b.l -= dt * .75; return b.l > 0; });
  return live || bits.length > 0 || mark >= 0 || held.size > 0;
}
const travel = t => t < .07 ? -.16 * Math.sin(t / .07 * Math.PI / 2) : -.16 + 9 * (t - .07) + 95 * (t - .07) ** 2;   // un petit recul, puis elle file
function shift(v) { if (v.fly >= 0) return travel(v.fly); const b = v.bump; if (!b) return 0; return b.t < b.dur ? b.d * (b.t / b.dur) ** 1.6 : b.d * (1 - back(clamp((b.t - b.dur) / .34))); }

/** Le vêtement sur le tapis, soulevé, ou pendu au cintre. */
function garment() {
  const gm = lv.garment, w = art.width / dpr, h = art.height / dpr, flat = scene === 'play' || scene === 'enter';
  if (flat) { const k = scene === 'enter' ? 1 - out3(clamp(clock / .45)) : 0, y = top - PAD * s + k * H; ctx.globalAlpha = .28; ctx.drawImage(dark, cx - w / 2 + 3, y + 5 + k * 20, w, h); ctx.globalAlpha = 1; ctx.drawImage(art, cx - w / 2, y, w, h); return; }
  const leave = scene === 'leave', k = leave ? 1 : out3(clamp(clock / .55)), t = leave ? 3 : clock, z = 1 - .2 * k, hx = cx + (leave ? out3(clamp(clock / .4)) ** 2 * W * 1.2 : 0), hy = box.y + 26 + (over ? 6 : 0), sw = calm.matches ? 0 : (leave ? .22 * clamp(clock * 5) : .15 * Math.exp(-t * .75) * Math.sin(t * 4.6 - 1) * k + .012 * Math.sin(time * 1.3)), drop = s * (gm.peg || gm.anse ? .24 : .3) * z;
  const ty = top + (hy + drop - top) * k, S = s * z; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); const ry = hy - s * .02 - (1 - k) * 90; ctx.moveTo(0, ry - s * .09); ctx.lineTo(W, ry - s * .09); ctx.stroke(); ctx.strokeStyle = '#e9edf8'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(sw); if (!gm.peg) { ctx.save(); ctx.translate(0, -(1 - k) * 160); hanger(ctx, gm, S, drop); ctx.restore(); }
  // le tissu ondule : on le dessine par bandes
  const N = 36, dh = h * z / N, y0 = ty - hy - PAD * S; ctx.globalAlpha = .2; ctx.drawImage(dark, -w * z / 2 + 10 + 12 * k, y0 + 10 + 14 * k, w * z, h * z); ctx.globalAlpha = 1; { for (let i = 0; i < N; i++) { const q = i / N, dx = calm.matches ? 0 : Math.sin(time * 5 - q * 5) * q * q * S * (.025 + .13 * Math.exp(-t * 1.1)) * k; ctx.drawImage(art, 0, art.height * i / N, art.width, art.height / N + 1, -w * z / 2 + dx, y0 + i * dh, w * z, dh + .7); } } ctx.globalAlpha = 1;
  if (gm.peg) { ctx.translate(0, -(1 - k) * 160); hanger(ctx, gm, S, gm.pompon ? drop - S * .2 : drop); } ctx.restore();
}
function onePin(i, lift) {
  const p = lv.pins[i], v = V[i], q = v.born < 1 ? v.born : 1; if (q <= 0) return; const [hx, hy] = at(...head(p)), d = shift(v) * u, r = v.wob ? Math.sin(v.wob * 26) * v.wob * .09 : 0, c = Math.cos(v.a), sn = Math.sin(v.a), x = hx + c * d, y = hy + sn * d - (1 - out3(q)) * 26, len = v.l * u * (.35 + .65 * q), up = lift ? 9 : 2.5;
  ctx.globalAlpha = q * (lift ? .22 : .32); ctx.strokeStyle = ctx.fillStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = u * .16; ctx.beginPath(); ctx.moveTo(x + up * .6 - c * len, y + up - sn * len); ctx.lineTo(x + up * .6, y + up); ctx.stroke(); ctx.beginPath(); ctx.arc(x + up * .6, y + up, u * .3, 0, 7); ctx.fill(); ctx.globalAlpha = q;
  const sel = [...held.values()].includes(i) || mark === i; if (sel || v.red > 0) { ctx.strokeStyle = v.red > 0 ? '#e0303a' : '#fff'; ctx.globalAlpha = v.red > 0 ? clamp(v.red * 1.6) : mark === i ? .75 + .25 * Math.sin(time * 7) : 1; ctx.lineWidth = u * .42; ctx.beginPath(); ctx.moveTo(x - c * len, y - sn * len); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = u * .16; ctx.beginPath(); ctx.arc(x, y, u * (.4 + (mark === i ? .05 * Math.sin(time * 7) : 0)), 0, 7); ctx.stroke(); ctx.globalAlpha = q; }
  ctx.save(); ctx.translate(x, y); ctx.rotate(v.a + r); pin(ctx, len, u, v.c); if (!lift && q === 1 && !v.bump) fold(ctx, len, u, v.under); ctx.restore(); shine(ctx, x, y, u, v.c); ctx.globalAlpha = 1;
}
function threads() {
  lv.pins.forEach((p, i) => { const j = p.mate; if (j == null || j < i || V[i].gone || V[i].fly > .12 || V[i].born < 1 || V[j].born < 1) return; const e = [i, j].map(k => { const [x, y] = at(...head(lv.pins[k])), d = shift(V[k]) * u; return [x + Math.cos(V[k].a) * d, y + Math.sin(V[k].a) * d]; }), [[ax, ay], [bx, by]] = e, mx = (ax + bx) / 2, my = (ay + by) / 2 + Math.min(40, Math.hypot(ax - bx, ay - by) * .18); for (const [c, w] of [[INK, .15], ['#fff', .085]]) { ctx.strokeStyle = c; ctx.lineWidth = u * w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); for (const [x, y] of e) { ctx.beginPath(); ctx.arc(x, y, u * .33, 0, 7); ctx.stroke(); } } });
}
function paint() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(desk, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); garment();
  const flat = scene === 'play' || scene === 'enter', dy = scene === 'enter' && clock < .45 ? (1 - out3(clock / .45)) * H : 0;
  if (flat) {
    V.forEach((v, i) => { if (v.hole) { const p = lv.pins[i], [x, y] = at(p.x, p.y), [a, b] = at(...head(p)); ctx.fillStyle = INK + '55'; for (const t of [.25, .5]) { ctx.beginPath(); ctx.arc(x + (a - x) * t, y + (b - y) * t, u * .05, 0, 7); ctx.fill(); } } });
    lv.buttons.forEach((b, j) => { const o = B[j].off; if (o >= 1) return; const [x, y] = at(b.x, b.y); ctx.save(); ctx.translate(x + (j % 2 ? 1 : -1) * o * 90, y + dy - (o ? Math.sin(o * 2.6) * 130 - o * o * 260 : 0)); ctx.rotate(o * 9 + (B[j].wob ? Math.sin(B[j].wob * 24) * B[j].wob * .2 : 0)); ctx.globalAlpha = 1 - o ** 4; button(ctx, 0, 0, u * (1 + o * .5), b.k ? Math.max(1, b.k - out.size) : 0, look.tint[3], FONT); ctx.restore(); });
    if (save.chalk) for (const i of held.values()) if (i >= 0) { const p = lv.pins[i], [x, y] = at(...head(p)), v = V[i], L = W + H; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.setLineDash([u * .3, u * .32]); ctx.lineDashOffset = -time * u * 2; for (const [c, w] of [[INK + 'aa', .2], ['#fff', .12]]) { ctx.strokeStyle = c; ctx.lineWidth = u * w; ctx.beginPath(); ctx.moveTo(x + Math.cos(v.a) * u * .6, y + Math.sin(v.a) * u * .6); ctx.lineTo(x + Math.cos(v.a) * L, y + Math.sin(v.a) * L); ctx.stroke(); } ctx.setLineDash([]); }
    const top2 = [], low = []; V.forEach((v, i) => { if (!v.gone) (v.fly >= 0 || v.bump ? top2 : low).push(i); }); low.forEach(i => onePin(i, false)); threads(); top2.forEach(i => onePin(i, true));
  } else V.forEach((v, i) => { if (!v.gone && v.fly >= 0) onePin(i, true); });
  for (const b of bits) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.globalAlpha = clamp(b.l * 2.5); ctx.fillStyle = ctx.strokeStyle = b.c; if (b.k === 0) { ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill(); ctx.fillStyle = INK; for (const q of [-2, 2]) { ctx.beginPath(); ctx.arc(q, 0, 1.1, 0, 7); ctx.fill(); } } else if (b.k === 1) { ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-4, -8, 0, 0); ctx.quadraticCurveTo(4, 8, 9, 0); ctx.stroke(); } else ctx.fillRect(-5, -3, 10, 6); ctx.restore(); } ctx.globalAlpha = 1;
}
let raf = 0, was = 0;
function frame(now) { const dt = Math.max(0, Math.min(.034, (now - was) / 1000)); was = now; time += dt; raf = 0; const live = step(dt); paint(); if (live && !(over && calm.matches && clock > 1)) raf = requestAnimationFrame(frame); }
function go() { if (!raf && !document.hidden) { was = performance.now(); raf = requestAnimationFrame(frame); } }

/* ---------- toucher ---------- */
function near(x, y) {
  let best = -1, bd = Math.max(20, u * .75); lv.pins.forEach((p, i) => { if (out.has(i)) return; const [ax, ay] = at(p.x, p.y), [bx, by] = at(...head(p)), dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)), d = Math.min(Math.hypot(x - ax - t * dx, y - ay - t * dy), Math.hypot(x - bx, y - by) - u * .22); if (d < bd) { bd = d; best = i; } }); return best;
}
cv.addEventListener('pointerdown', e => { wake(); if (e.button || over || lost) return; try { cv.setPointerCapture(e.pointerId); } catch { } held.set(e.pointerId, near(e.clientX, e.clientY)); go(); });
cv.addEventListener('pointermove', e => { if (held.has(e.pointerId)) held.set(e.pointerId, near(e.clientX, e.clientY)); });
cv.addEventListener('pointerup', e => { if (!held.has(e.pointerId)) return; held.delete(e.pointerId); const i = near(e.clientX, e.clientY); wake(); if (i >= 0) pull(i); go(); });
cv.addEventListener('pointercancel', e => { held.delete(e.pointerId); go(); });
// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
cv.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) stop(e); }, hard);
document.addEventListener('contextmenu', stop);
// Le vêtement ne change pas de taille quand le bas de l'écran change à la fin d'un niveau.
let size = ''; const fit = () => { const k = `${innerWidth}x${innerHeight}`; if (lv && k !== size) { size = k; layout(); keys(); go(); } }; addEventListener('resize', fit);

/* ---------- penderie et réglages ---------- */
function rail() {
  const all = done(save.level), shown = all.slice(-60).reverse(), clean = new Set(save.clean); $('count').textContent = all.length ? `${all.length} vêtement${all.length > 1 ? 's' : ''} fini${all.length > 1 ? 's' : ''}${all.length > 60 ? ', les 60 derniers sont ici' : ''}.` : 'Finis un niveau pour y suspendre ton premier vêtement.';
  $('clothes').replaceChildren(...shown.map(d => { const f = document.createElement('figure'), c = document.createElement('canvas'), k = 90, im = cloth(d.garment, lookOf(d.look), k), x = c.getContext('2d'); c.width = im.width; c.height = 300; const t = d.garment.peg || d.garment.anse ? 24 : 30; x.translate(im.width / 2, 12); if (!d.garment.peg) hanger(x, d.garment, k, t); const z = Math.min(1, (288 - t) / ((d.garment.h + PAD) * k)); x.drawImage(im, -im.width * z / 2, t - PAD * k * z, im.width * z, im.height * z); if (d.garment.peg) hanger(x, d.garment, k, d.garment.pompon ? t - 18 : t); const n = document.createElement('figcaption'); n.textContent = `${d.garment.name}`; const lvl = document.createElement('div'); lvl.textContent = `Niveau ${d.level}`; f.append(c, n, lvl); if (clean.has(d.level)) { const m = document.createElement('small'); m.textContent = 'Sans accroc'; f.append(m); } return f; }));
}
$('open-rail').onclick = () => { wake(); rail(); $('rail').showModal(); };
$('open-settings').onclick = () => { wake(); $('set-sound').checked = save.sound; $('set-chalk').checked = save.chalk; const w = $('wipe'); w.textContent = 'Effacer ma progression'; delete w.dataset.sure; $('restart').hidden = over || !['play', 'enter'].includes(scene); $('settings').showModal(); };
for (const d of document.querySelectorAll('dialog')) { d.querySelector('[data-close]').onclick = () => d.close(); d.onclick = e => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); }; }
$('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); persist(); wake(); };
$('set-chalk').onchange = e => { save.chalk = e.target.checked; persist(); };
$('restart').onclick = () => { $('settings').close(); open(g.part, blank(g.part, g.hints, g.flaw)); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); $('settings').close(); open(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { sleep(); cancelAnimationFrame(raf); raf = 0; } else { wake(); go(); } });

enable(save.sound); open(); size = `${innerWidth}x${innerHeight}`; document.fonts?.ready.then(() => { layout(); go(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
