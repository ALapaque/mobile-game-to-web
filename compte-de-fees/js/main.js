import { parse, right, deduce } from './regles.js';
import { LEVELS } from './niveaux.js';
import { CHAPTERS, ART, scene, fairy } from './decor.js';
import { save, persist, wipe } from './save.js';
import { play, note, wake, sleep, enable, load } from './audio.js';

const $ = id => document.getElementById(id), HINTS = 3, PER = 10, calm = matchMedia('(prefers-reduced-motion:reduce)');
const css = document.documentElement.style, app = $('app');
let lv, ch, g, past = [], state = [], sel = null, over = false, turning = false, drag = null;   // sel : { cell } ou { tile }
let cellEl = [], tints = [], tileEl = [], pops = [], slots = [], u = 40, s = 48, ox = 0, oy = 0, W = 0, H = 0;

const cv = $('poussiere'), ctx = cv.getContext('2d'), flights = []; let bits = [], perch = [0, 0, 70], pos = [0, 0], fly = null, last = 0, raf = 0;

/* ---------- niveau ---------- */
// Après le dernier niveau, les grilles les plus difficiles reviennent dans un autre ordre.
const source = l => l <= LEVELS.length ? LEVELS[l - 1] : LEVELS[90 + ((l - LEVELS.length - 1) * 37) % (LEVELS.length - 90)];
const at = i => g.at.indexOf(i);                                   // quel nombre est sur la case i ?
const get = i => { if (!lv.cells[i].open) return lv.cells[i].n; const t = at(i); return t < 0 ? null : lv.tray[t]; };
const sound = () => lv.eqs.map(e => e.cells.some(i => get(i) == null) ? 0 : right(e, get) ? 1 : 2);
const el = (cls, box, tag = 'div') => { const d = document.createElement(tag); d.className = cls; if (box) $(box).append(d); return d; };

function open(again) {
  const src = source(save.level); lv = parse(src); g = save.game;
  const free = lv.cells.map((c, i) => c.open ? i : -1).filter(i => i >= 0), set = g?.at.filter(i => i >= 0) || [];
  if (again || !g || g.src !== src || g.at.length !== lv.tray.length || set.some(i => !free.includes(i)) || new Set(set).size < set.length || g.keys.some(t => g.at[t] == null || g.at[t] < 0)) g = { level: save.level, src, at: lv.tray.map(() => -1), keys: [], hints: HINTS };
  save.game = g; persist(); past = []; sel = null; over = false; drag = null;
  const k = Math.floor((save.level - 1) / PER); ch = CHAPTERS[k % CHAPTERS.length];
  for (const v of ['sky', 'page', 'deep', 'tile', 'edge']) css.setProperty('--' + v, ch[v]); document.querySelector('meta[name=theme-color]').content = ch.sky;
  $('level').textContent = `Niveau ${save.level}`; $('chapitre').textContent = ch.name; $('ciel').innerHTML = scene(ch); pops = [...$('ciel').querySelectorAll('.pop')];
  build(); layout(); state = sound(); paint(); $('fin').hidden = true; $('tools').hidden = false; home(true);
  $('ciel').offsetWidth; raise(); say(save.level === 1 ? 'Touche une case, puis un nombre. Tu peux aussi le faire glisser.' : save.level === 2 ? 'Bande dorée : juste. Bande rose : à revoir.' : '', 9000);
  if (state.every(v => v === 1)) win();
}
function build() {
  $('grille').innerHTML = ''; $('pieces').innerHTML = ''; $('plateau').querySelectorAll('.place').forEach(e => e.remove()); tints = [];
  for (const cls of ['ombre', 'face', 'teinte']) lv.eqs.forEach(e => { const d = el(`bande ${cls} ${e.h ? 'h' : 'v'}`, 'grille'), a = lv.cells[e.cells[0]], n = e.cells.length * 2 - 1; d.box = [a.x, a.y, e.h ? n : 1, e.h ? 1 : n]; if (cls === 'teinte') tints.push(d); });
  lv.eqs.forEach(e => { e.el = []; [...e.ops, '='].forEach((o, k) => { const a = lv.cells[e.cells[k]], d = el('c signe', 'grille'); d.textContent = o === '-' ? '−' : o; d.box = [a.x + (e.h ? 1 : 0), a.y + (e.h ? 0 : 1)]; e.el.push(d); }); });
  cellEl = lv.cells.map((c, i) => { const d = el(c.open ? 'c trou' : 'c', 'grille', c.open ? 'button' : 'div'); if (c.open) d.onclick = () => { wake(); tapCell(i); }; else d.textContent = c.n; d.box = [c.x, c.y]; return d; });
  slots = lv.tray.map(() => el('place', 'plateau'));
  tileEl = lv.tray.map((n, t) => { const d = el('n', 'pieces', 'button'); d.innerHTML = `<b>${n}</b>`; d.onpointerdown = e => grab(e, t); d.onclick = e => { if (!e.detail) { wake(); tapTile(t); } }; return d; });
}

/* ---------- mise en page ---------- */
let safe = [0, 0];
function layout() {
  W = app.clientWidth; H = app.clientHeight; const probe = el('', 'app'); probe.style.cssText = 'position:absolute;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; const cs = getComputedStyle(probe); safe = [parseFloat(cs.paddingTop) || 0, parseFloat(cs.paddingBottom) || 0]; probe.remove();
  const wide = W > H * 1.15, n = lv.tray.length, PW = wide ? Math.min(W * .46, 520) : W, inner = Math.min(PW, 620) - 24, per = n <= 7 ? n : Math.ceil(n / Math.max(2, Math.ceil(n / 8))), rows = Math.ceil(n / per);
  s = Math.floor(Math.min(H < 700 ? 46 : 54, (inner - (per - 1) * 7) / per)); const bottom = Math.max(12, safe[1]), tray = 14 + rows * (s + 9) + 6 + 52 + bottom, top = Math.max(10, safe[0]) + 54;
  const bw = wide ? W - PW : W, room = wide ? H - 24 - safe[1] : H - tray - top - Math.min(110, Math.max(20, (H - 600) * .45)) - 22;
  u = Math.floor(Math.min(56, (bw - 18) / lv.cols, room / lv.rows)); const gh = u * lv.rows;
  const sh = wide ? H - tray : Math.min(H - tray - gh - 24, H * .46), left = wide ? 0 : H - tray - gh - sh;
  ox = Math.round((wide ? PW : 0) + (bw - u * lv.cols) / 2); oy = Math.round(wide ? (H - gh) / 2 : sh + left / 2 - 2);
  css.setProperty('--u', u + 'px'); css.setProperty('--s', s + 'px');
  const place = (d, x, y, w, h) => Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  place($('ciel'), 0, 0, PW, sh); place($('sol'), 0, sh - 22, PW, 26); $('sol').style.display = wide ? 'none' : '';
  pops.forEach((p, i) => { const f = ch.set[i][2] / 100; p.style.height = Math.round(Math.min(PW * .72, sh - (p.classList.contains('fil') ? 0 : Math.min(top - 14, sh * .4))) * f * (p.classList.contains('fil') ? .9 : 1.05)) + 'px'; });
  document.querySelector('header').style.width = PW + 'px'; place($('plateau'), 0, H - tray, PW, tray);
  for (const d of $('grille').children) { const [x, y, w = 0, h = 0] = d.box; Object.assign(d.style, { left: ox + x * u + 'px', top: oy + y * u + 'px' }); if (w) Object.assign(d.style, { width: w * u + 'px', height: h * u + 'px' }); }
  slots.forEach((d, t) => { const r = Math.floor(t / per), k = Math.min(per, n - r * per), c = t % per; d.x = Math.round((PW - k * (s + 7) + 7) / 2 + c * (s + 7)); d.y = 14 + r * (s + 9); place(d, d.x, d.y, s, s); d.y += H - tray; });
  Object.assign($('tools').style, { left: '14px', width: PW - 28 + 'px', top: H - bottom - 50 + 'px' }); place($('fin'), 0, H - tray, PW, tray - bottom + 6); Object.assign($('say').style, { top: (wide ? H - tray - 14 : Math.max(sh - 2, top + 56)) + 'px', left: PW / 2 + 'px' });
  const f = Math.max(56, Math.min(92, (sh - top) * .62)); $('fee').style.width = f + 'px'; perch = [PW * .19 - f / 2, Math.max(top - 6, sh - f * 1.45), f];
  const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
}
/** Met chaque nombre à sa place : dans la grille ou en bas. */
function paint() {
  tileEl.forEach((d, t) => {
    const i = g.at[t], key = g.keys.includes(t), k = i < 0 ? 1 : u * .88 / s, c = lv.cells[i]; if (drag?.t !== t) d.style.transform = i < 0 ? `translate(${slots[t].x}px,${slots[t].y}px)` : `translate(${ox + c.x * u + u * .06}px,${oy + c.y * u + u * .04}px) scale(${k})`;
    d.className = `n${i >= 0 ? ' pose' : ''}${key ? ' cle' : ''}${sel?.tile === t ? ' choisi' : ''}${drag?.t === t && drag.on ? ' tire' : ''}`; d.setAttribute('aria-label', `${lv.tray[t]}${i >= 0 ? ', posé' : ''}`); d.tabIndex = key ? -1 : 0;
  });
  cellEl.forEach((d, i) => { if (lv.cells[i].open) { d.classList.toggle('choisi', sel?.cell === i); d.classList.toggle('vise', drag?.over === i); d.setAttribute('aria-label', `Ligne ${lv.cells[i].y / 2 + 1}, colonne ${lv.cells[i].x / 2 + 1} : ${get(i) ?? 'vide'}`); } });
  tints.forEach((d, k) => { d.classList.toggle('juste', state[k] === 1); d.classList.toggle('faux', state[k] === 2); });
  $('undo').disabled = !past.length; $('hint').disabled = !g.hints; $('hint').lastElementChild.textContent = `Indice (${g.hints})`;
}
/** Fait surgir autant d'éléments du décor que de calculs justes. */
function raise() { const n = 1 + Math.round((pops.length - 1) * state.filter(v => v === 1).length / state.length); let up = 0; pops.forEach((p, i) => { if (i < n && !p.classList.contains('up')) up++; p.classList.toggle('up', i < n); }); return up; }
let hush; const say = (t, ms = 4500) => { clearTimeout(hush); $('say').textContent = t; if (t) hush = setTimeout(() => { $('say').textContent = ''; }, ms); };

/* ---------- jouer ---------- */
const remember = () => { past.push(JSON.stringify([g.at, g.keys])); if (past.length > 200) past.shift(); };
function put(t, i, key) {
  const from = g.at[t]; if (from === i) return paint(); remember(); const other = i < 0 ? -1 : at(i); if (other >= 0) g.at[other] = from >= 0 && !key ? from : -1; g.at[t] = i; if (key) g.keys.push(t); play(i < 0 ? 'rend' : 'pose'); if (i >= 0) navigator.vibrate?.(8); sel = null;
  // La case vide suivante du même calcul se choisit toute seule
  if (i >= 0 && from < 0) { const e = lv.eqs.find((e) => e.cells.includes(i) && e.cells.some(c => get(c) == null)); if (e) sel = { cell: e.cells.find(c => get(c) == null) }; }
  settle();
}
function settle() {
  const old = state; state = sound(); persist(); paint(); const good = [], bad = []; state.forEach((v, k) => { if (v === 1 && old[k] !== 1) good.push(k); if (v === 2 && lv.eqs[k].cells.some(i => lv.cells[i].open) && old[k] !== 2) bad.push(k); });
  good.forEach((k, j) => cheer(lv.eqs[k], j * .22)); if (bad.length) { play('faux', { after: .08 }); bad.forEach(k => jolt(lv.eqs[k], 'non')); }
  if (good.length) { sprinkle(good); setTimeout(() => { if (raise()) play('surgit'); }, 380); } else raise();
  if (state.every(v => v === 1)) return win(); if (g.at.every(i => i >= 0)) say('Tout est posé, mais les bandes roses sont à revoir.');
}
const parts = e => e.cells.flatMap((i, k) => [at(i) >= 0 ? tileEl[at(i)].firstChild : cellEl[i], e.el[k]]).filter(Boolean);
function jolt(e, cls, step = 0, after = 0) { parts(e).forEach((d, k) => { d.classList.remove(cls); d.offsetWidth; d.style.animationDelay = after + k * step + 's'; d.classList.add(cls); d.addEventListener('animationend', () => { d.classList.remove(cls); d.style.animationDelay = ''; }, { once: true }); }); }
function cheer(e, after) { jolt(e, 'saute', .06, .1 + after); const n = state.filter(v => v === 1).length; e.cells.forEach((_, k) => note(n % 5 + k * 2, .1 + after + k * .12)); }
function tapCell(i) { if (over || turning) return; say(''); if (sel?.tile != null) return put(sel.tile, i); sel = sel?.cell === i ? null : { cell: i }; play('prend', { rate: 1.2 }); paint(); }
function tapTile(t) {
  if (over || turning || g.keys.includes(t)) return; say(''); const i = g.at[t];
  if (i >= 0) { if (sel?.tile != null) return put(sel.tile, i); put(t, -1); sel = { cell: i }; return paint(); }
  if (sel?.cell != null) return put(t, sel.cell); sel = sel?.tile === t ? null : { tile: t }; play('prend'); paint();
}
function grab(e, t) {
  if (over || turning || drag || g.keys.includes(t) || (e.button || 0) > 0) return; wake(); const d = tileEl[t]; d.setPointerCapture?.(e.pointerId); drag = { t, id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', on: false, over: null };
  d.onpointermove = e => {
    if (!drag || e.pointerId !== drag.id) return; if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.on = true; sel = null; say(''); play('prend'); paint(); }
    const r = app.getBoundingClientRect(), k = Math.max(1, u * 1.05 / s), cx = e.clientX - r.left, cy = e.clientY - r.top - (drag.touch ? 34 : 0); d.style.transform = `translate(${cx - s * k / 2}px,${cy - s * k / 2}px) scale(${k})`;
    let best = null, far = u * .95; lv.cells.forEach((c, i) => { if (!c.open || g.keys.includes(at(i))) return; const q = Math.hypot(ox + (c.x + .5) * u - cx, oy + (c.y + .5) * u - cy); if (q < far) { far = q; best = i; } }); if (best !== drag.over) { drag.over = best; paint(); }
  };
  const end = ok => e => { if (!drag || e.pointerId !== drag.id) return; d.onpointermove = d.onpointerup = d.onpointercancel = null; const { on, over: i } = drag; drag = null; if (!on) return ok ? tapTile(t) : paint(); if (!ok) return paint(); if (i != null) put(t, i); else if (g.at[t] >= 0) put(t, -1); else { play('rend'); paint(); } };
  d.onpointerup = end(true); d.onpointercancel = end(false);
}
$('undo').onclick = () => { wake(); if (!past.length || over) return; [g.at, g.keys] = JSON.parse(past.pop()); sel = null; say(''); play('rend'); state = sound(); persist(); paint(); raise(); };
$('hint').onclick = () => {
  wake(); if (over || !g.hints) return; const known = deduce(lv).known, ok = i => get(i) === known[i], order = deduce(lv).order;
  // La case choisie, sinon une case fausse, sinon la plus facile à déduire ensuite
  const i = sel?.cell != null && !ok(sel.cell) ? sel.cell : order.find(i => get(i) != null && !ok(i)) ?? order.find(i => !ok(i)); if (i == null) return;
  const same = lv.tray.map((n, t) => t).filter(t => lv.tray[t] === known[i] && !g.keys.includes(t)), t = same.find(t => g.at[t] < 0) ?? same.find(t => !ok(g.at[t])); if (t == null) return;
  g.hints--; play('fee'); put(t, i, true); if (!over) say(`Le ${known[i]} va ici.`, 2500); burst(ox + (lv.cells[i].x + .5) * u, oy + (lv.cells[i].y + .5) * u, 14, .7);
};
const ENDS = ['Le compte y est !', 'Il était une fois un sans-faute.', 'Tout tombe juste !', 'La fée applaudit !', 'Quel tour de magie !'];
function win() {
  over = true; sel = null; const was = save.level; save.level++; save.game = null; persist(); paint(); say('');
  setTimeout(() => {
    pops.forEach((p, i) => { p.style.transitionDelay = i * .05 + 's'; p.classList.add('up'); }); play('gagne'); play('fee', { after: .2 }); lv.eqs.forEach((e, k) => jolt(e, 'saute', .05, k * .09));
    for (let k = 0; k < 5; k++) setTimeout(() => burst(W * (.12 + .19 * k), oy + (k % 2) * 60, 22, 1.5, true), k * 110); flights.push([[W * .1, H * .2], [W * .8, H * .15], [W * .75, H * .5], [W * .15, H * .5]]); run();
    $('fin').firstElementChild.textContent = was === LEVELS.length ? `${LEVELS.length} niveaux ! Le livre recommence, en plus corsé.` : was % PER ? ENDS[was % ENDS.length] : 'Chapitre fini ! Ils comptèrent heureux.'; tileEl.forEach((d, t) => { if (g.at[t] < 0) d.hidden = true; }); $('tools').hidden = true; $('fin').hidden = false; slots.forEach(d => { d.hidden = true; }); $('next').focus({ preventScroll: true });
  }, 750);
}
/** Une page se tourne sur l'écran, puis s'ouvre sur le niveau suivant. */
async function turn(again) {
  if (turning) return; turning = true; const p = $('tourne'), k = CHAPTERS[Math.floor((save.level - 1) / PER) % CHAPTERS.length]; const [art, , , , args = []] = k.set[(save.level - 1) % PER % k.set.length]; p.children[0].innerHTML = ART[art](...args); p.children[1].textContent = (save.level - 1) % PER ? `Niveau ${save.level}` : k.name; p.children[2].textContent = (save.level - 1) % PER ? '' : `Chapitre ${Math.floor((save.level - 1) / PER) + 1}`; p.hidden = false; play('page');
  const go = async (a, b, ms, ease) => { if (!calm.matches) await p.animate([{ transform: `perspective(1400px) rotateY(${a}deg)` }, { transform: `perspective(1400px) rotateY(${b}deg)` }], { duration: ms, easing: ease, fill: 'forwards' }).finished.catch(() => { }); };
  await go(100, 0, 330, 'ease-out'); open(again); pops.forEach(p => p.classList.remove('up')); await new Promise(ok => setTimeout(ok, (save.level - 1) % PER ? 160 : 700)); await go(0, -100, 360, 'ease-in'); p.hidden = true; p.getAnimations().forEach(a => a.cancel()); turning = false; raise(); play('surgit');
}
$('next').onclick = () => { wake(); turn(true); };

/* ---------- la fée et les paillettes ---------- */
$('fee').innerHTML = fairy();
function home(now) { if (now) { pos = [perch[0], perch[1]]; flights.length = 0; fly = null; } draw(1); }
const draw = dir => { $('fee').style.transform = `translate(${pos[0]}px,${pos[1]}px) scaleX(${dir})`; };
/** La fée suit chaque calcul juste, du premier nombre au résultat. */
function sprinkle(list) { if (calm.matches) return; const f = perch[2], p = (i) => [ox + (lv.cells[i].x + .5) * u - f * .9, oy + (lv.cells[i].y + .5) * u - f * .3]; flights.push(list.flatMap(k => [p(lv.eqs[k].cells[0]), p(lv.eqs[k].cells.at(-1))])); run(); }
const COL = ['#ffcf3a', '#fff3dc', '#ff9ebb', '#8ed4ee', '#e8453c', '#7dd08f'];
function burst(x, y, n, force, paper) { if (calm.matches) return; for (let i = 0; i < n && bits.length < 220; i++) { const a = Math.random() * 6.3, v = (60 + Math.random() * 190) * force; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (paper ? 260 : 60), r: paper ? 5 + Math.random() * 5 : 3 + Math.random() * 4, a, w: (Math.random() - .5) * 12, life: 1, d: paper ? .45 : 1.3, c: COL[Math.floor(Math.random() * (paper ? 6 : 2))], paper }); } run(); }
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!fly && flights.length) { const pts = [[...pos], ...flights.shift(), [perch[0], perch[1]]]; fly = { pts, t: 0 }; if (!over) play('fee'); }
  if (fly) {
    const n = fly.pts.length - 1; fly.t += dt * Math.max(2.6, n / 1.6); const t = Math.min(n - 1e-4, fly.t), k = Math.floor(t), q = j => fly.pts[Math.max(0, Math.min(n, j))], old = pos[0]; pos = [0, 1].map(a => cat(q(k - 1)[a], q(k)[a], q(k + 1)[a], q(k + 2)[a], t - k)); draw(pos[0] < old - .5 ? -1 : 1);
    if (bits.length < 200) for (let i = 0; i < 2; i++) bits.push({ x: pos[0] + perch[2] * .85, y: pos[1] + perch[2] * .25, vx: (Math.random() - .5) * 70, vy: Math.random() * 60, r: 2.5 + Math.random() * 4, a: Math.random() * 6, w: 3, life: 1, d: 1.5, c: COL[i] }); if (fly.t >= n) { fly = null; draw(1); }
  }
  ctx.clearRect(0, 0, W, H); bits = bits.filter(b => (b.life -= dt * b.d) > 0 && b.y < H + 20);
  for (const b of bits) {
    b.vy += (b.paper ? 420 : 160) * dt; if (b.paper) { b.vx *= 1 - dt; b.vy = Math.min(b.vy, 190); } b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.c; ctx.globalAlpha = Math.min(1, b.life * 3);
    if (b.paper) { ctx.scale(1, Math.cos(b.a * 1.7)); ctx.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); } else { const r = b.r * (.4 + b.life * .6), q = r * .3; ctx.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, l = i % 2 ? q : r; ctx.lineTo(Math.cos(w) * l, Math.sin(w) * l); } ctx.fill(); } ctx.restore();
  }
  raf = fly || flights.length || bits.length ? requestAnimationFrame(tick) : 0;
}

/* ---------- réglages ---------- */
const box = $('settings'); let sure = 0;
$('open-settings').onclick = () => { wake(); sure = 0; $('wipe').textContent = 'Effacer ma progression'; box.showModal(); }; $('close').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };
$('set-sound').checked = save.sound; enable(save.sound); $('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); persist(); if (save.sound) { wake(); setTimeout(() => play('pose'), 80); } else sleep(); };
$('restart').onclick = () => { box.close(); if (over) return; turn(true); };
$('wipe').onclick = () => { if (!sure++) { $('wipe').textContent = 'Toucher encore pour tout effacer'; return; } wipe(); box.close(); turn(true); };
// iOS : pas de zoom, ni par pincement ni par double toucher
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('dialog')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else if (save.sound) wake(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !box.open) { sel = null; paint(); } });
let sized; new ResizeObserver(() => { clearTimeout(sized); sized = setTimeout(() => { layout(); paint(); home(true); }, 60); }).observe(app);
load(); open();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
