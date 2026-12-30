import { deal, links, isFree, covered, blockers, pairs, reshuffle, levelInfo, rng } from './regles.js';
import { FIGURES } from './figures.js';
import { KOIS, mine, drawKoi, CW, CH } from './carpes.js';
import { NAMES } from './dessins.js';
import { save, persist, wipe } from './save.js';
import { play, wake, sleep, enable } from './audio.js';
import { pond } from './etang.js';
import { table, loaded } from './table.js';
import { suite, compte, place, saison, SAISONS } from './jardin.js';

const $ = id => document.getElementById(id), HINTS = 3, MIXES = 3, SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
const water = pond($('pond')), T = table($('tiles'));
let g, L, sel = -1, past = [], busy = 0, over = false, won = false, combo = 0, lastPair = -9, ahead = -1, stuckTimer;
const clock = () => performance.now() / 1000, left = () => g.on.filter(Boolean).length, say = t => { $('say').textContent = t; };
const lock = s => { busy = clock() + s; };

/* ---------- niveau ---------- */
function open(again) {
  clearTimeout(stuckTimer); const s = save.game;
  if (again || !s || s.pos.length % 2 || !s.on.some(Boolean)) { const d = deal(save.level, again && s ? Math.floor(Math.random() * 1e6) : 0); save.game = { level: save.level, pos: d.pos, kind: d.kind, back: d.back, on: d.pos.map(() => true), decor: [], hints: HINTS, mixes: MIXES }; }
  g = save.game; L = links(g.pos, g.on); past = []; sel = ahead = -1; over = won = false; combo = 0; persist();
  T.set(g, i => save.dim && !isFree(L, g.on, i)); lock(T.drop()); [0, .16, .34, .5].forEach((t, i) => play('pose', .92 + i * .05, .3 + t, .8));
  $('won').hidden = $('next').hidden = true; $('tools').hidden = $('state').hidden = $('area').hidden = false; water.party(false); water.stock(mine(save.level)); water.season(saison(save.level)); plan = suite(save.level, g.pos.length / 2);
  $('level').textContent = `Niveau ${save.level}`; $('figure').textContent = `${FIGURES[levelInfo(save.level).fig][0]} ${SAISONS[saison(save.level)].nom}`;
  say(save.level === 1 ? 'Touche deux tuiles identiques.' : levelInfo(save.level).hidden && save.level === 8 ? 'Certaines tuiles se retournent quand elles se libèrent.' : ''); draw(); layout(); replant(); check();
}

/* ---------- jardin ---------- */
// Chaque paire fait surgir un morceau du jardin, posé dans l'eau que les tuiles laissent voir.
let plan = []; const done = () => (g.pos.length - left()) / 2, spot = d => ({ k: d[0], x: d[1] * innerWidth, y: d[2] * innerHeight });
function replant() { water.clear(); g.decor.length = Math.min(g.decor.length, compte(done(), g.pos.length / 2)); for (const d of g.decor) water.sprout(spot(d), 0, true); water.life(done() / (g.pos.length / 2), true); }
const CRIS = { grenouille: 'coa', canard: 'coin' };
function bloom(x, y) {
  const all = g.pos.length / 2, n = Math.min(plan.length, compte(done(), all)); water.life(done() / all);
  for (let j = 0; g.decor.length < n; j++) {
    const k = plan[g.decor.length], top = $('left').getBoundingClientRect().bottom, low = $('tools').getBoundingClientRect().top; const s = place(k, g.decor.map(spot), { l: 0, r: innerWidth, t: top + 6, b: low - 8 }, water.unit, [x, y], (a, b) => T.hit(a, b) >= 0);
    g.decor.push([k, +(s.x / innerWidth).toFixed(4), +(s.y / innerHeight).toFixed(4)]); T.seeds(x, y, s.x, s.y); water.sprout(s, .4 + j * .15); const o = g; setTimeout(() => { if (g !== o) return; play('surgit', .9 + Math.random() * .25); if (CRIS[k]) play(CRIS[k], 1, .25); }, 400 + j * 150);
  }
  persist0();
}
const persist0 = () => { if (save.game) persist(); };

function draw() {
  const n = left() / 2, k = mine(save.level).length; $('left').textContent = `${n} paire${n > 1 ? 's' : ''}`; $('koi-count').textContent = `${k}/${KOIS.length}`; $('open-kois').setAttribute('aria-label', `Mes carpes : ${k} sur ${KOIS.length}`);
  $('undo').disabled = !past.length; $('hint').disabled = !g.hints; $('mix').disabled = !g.mixes; $('hint').lastChild.textContent = g.hints; $('mix').lastChild.textContent = g.mixes;
}
function reveal() { const l = g.back.map((b, i) => i).filter(i => g.back[i] && g.on[i] && isFree(L, g.on, i)); if (!l.length) return; for (const i of l) g.back[i] = false; T.flip(l); play('retour', 1, .1); }
function calm() { $('mix').classList.remove('call'); $('undo').classList.remove('call'); if (!won) { $('next').hidden = true; $('tools').hidden = false; } over = false; }
function check() {
  clearTimeout(stuckTimer); calm(); if (!left() || pairs(L, g.on, g.kind).length) return;
  stuckTimer = setTimeout(() => { over = true; play('coince', .8); say(g.mixes ? 'Plus aucune paire libre. Mélange les tuiles.' : past.length ? 'Plus aucune paire libre. Annule quelques coups, ou recommence dans les réglages.' : 'Plus aucune paire libre. Recommence dans les réglages.'); $(g.mixes ? 'mix' : 'undo').classList.add('call'); }, 700);
}
const snap = () => ({ pos: g.pos, kind: g.kind, on: [...g.on], back: [...g.back] });

/* ---------- jouer ---------- */
function choose(i) {
  T.hint([]); if (sel === i) { sel = -1; T.select(-1); play('prend', .85, 0, .6); return; }
  if (!isFree(L, g.on, i)) {
    const b = blockers(L, g.on, i); play('coince'); navigator.vibrate?.(20); T.shake([i, ...b]); say(covered(L, g.on, i) ? 'Il y a une tuile posée dessus.' : 'Coincée : il faut un côté libre, à gauche ou à droite.'); return;
  }
  if (sel < 0 || g.kind[sel] !== g.kind[i]) { sel = i; T.select(i); play('prend', .97 + Math.random() * .06); say(''); $('area').setAttribute('aria-label', NAMES[g.kind[i]]); return; }
  match(sel, i);
}
function match(a, b) {
  past.push(snap()); const t = clock(); combo = t - lastPair < 4.5 ? combo + 1 : 1; lastPair = t; const n = combo, last = left() === 2;
  T.fly(a, b, (x, y) => {
    bloom(x, y); if (n % 3 === 0) water.leap(x, y); play('clac', .97 + Math.random() * .06); play('harpe', 2 ** (SCALE[Math.min(n - 1, SCALE.length - 1)] / 12)); navigator.vibrate?.(12); if (n > 1) T.pop(`×${n}`, x, y - 40, 28 + Math.min(n, 8) * 2);
  }, (x, y) => { water.ripple(x, y, 1.2); water.come(x, y); play('plouf', .92 + Math.random() * .16); if (last) win(x, y); });
  g.on[a] = g.on[b] = false; sel = -1; T.select(-1); say(''); L = links(g.pos, g.on); reveal(); T.redraw(); if (last) { won = true; save.level++; save.game = null; } persist(); draw0(last); if (!last) check();
}
const draw0 = last => { if (last) { $('left').textContent = '0 paire'; $('undo').disabled = $('hint').disabled = $('mix').disabled = true; } else draw(); };
function win(x, y) {
  const was = save.level - 1, id = KOIS.findIndex(k => k.at === was); water.party(true); water.stock(mine(save.level), id); water.come(innerWidth / 2, innerHeight * .72, 5);
  [[.1, .5, .3], [.35, .25, .6], [.6, .75, .55], [.9, .5, .75]].forEach(([t, a, b]) => setTimeout(() => { water.ripple(innerWidth * a, innerHeight * b, 1.3); T.burst(innerWidth * a, innerHeight * b, 10); }, t * 1000));
  [.5, 1, 1.5, 2.3].forEach((t, i) => setTimeout(() => { if (won) water.leap(innerWidth * (.2 + i * .2), innerHeight * .75); }, t * 1000)); if (saison(was) === 3) play('grillon', 1, .8);
  play('gagne', 1, .15); if (id > 0) play('arrive', 1, 1.9);
  $('tools').hidden = $('state').hidden = $('area').hidden = true; $('next').hidden = $('won').hidden = false; say(''); $('won-title').textContent = ['Belle pêche !', 'Eau claire !', 'Carpe duo !'][was % 3];
  $('newcomer').hidden = id < 0; $('feed').hidden = false; if (id >= 0) { portrait($('new-koi'), id); $('new-name').textContent = KOIS[id].name; $('new-text').textContent = KOIS[id].text; }
}
water.onsplash = () => play('plouf', .8, 0, .8);
water.onbite = () => play('miam', .8 + Math.random() * .5);
function portrait(c, id) { const k = c.getContext('2d'); k.setTransform(c.width / CW, 0, 0, c.height / CH, 0, 0); k.clearRect(0, 0, CW, CH); drawKoi(k, KOIS[id], rng(KOIS[id].seed)); }

/* ---------- aides ---------- */
$('undo').onclick = () => {
  wake(); if (!past.length || clock() < busy || won) return; const s = past.pop(), was = g.on, moved = s.pos !== g.pos || s.kind !== g.kind; Object.assign(g, s, { back: s.back.map((b, i) => b && g.back[i]) });
  L = links(g.pos, g.on); sel = -1; T.select(-1); T.hint([]); if (moved) T.sort(); T.back(g.on.map((v, i) => i).filter(i => g.on[i] && (moved || !was[i]))); combo = 0; play('retour'); while (g.decor.length > compte(done(), g.pos.length / 2)) water.sink(spot(g.decor.pop())); water.life(done() / (g.pos.length / 2)); say(''); persist(); draw(); check();
};
// Parmi les paires libres, on montre celle qui laisse le plus de chances de finir.
$('hint').onclick = () => {
  wake(); if (!g.hints || clock() < busy || won) return; const all = pairs(L, g.on, g.kind); if (!all.length) return check(); let best = all[0], top = -1;
  for (const p of all.slice(0, 24)) { let s = 0; for (let t = 0; t < 8; t++) { const on = [...g.on]; on[p[0]] = on[p[1]] = false; for (let o; (o = pairs(L, on, g.kind)).length;) { const [a, b] = o[Math.floor(Math.random() * o.length)]; on[a] = on[b] = false; } s += on.some(Boolean) ? 0 : 1; } if (s > top) { top = s; best = p; } if (s === 8) break; }
  g.hints--; sel = -1; T.select(-1); T.hint(best); play('harpe', 1.5, 0, .8); play('harpe', 2, .12, .7); say(''); persist(); draw();
};
$('mix').onclick = () => {
  wake(); if (!g.mixes || clock() < busy || won || left() < 4 && pairs(L, g.on, g.kind).length) return; const m = reshuffle(g.pos, g.on, g.kind, Math.floor(Math.random() * 1e9)); if (!m) return;
  past.push(snap()); g.mixes--; clearTimeout(stuckTimer); calm(); sel = -1; T.select(-1); T.hint([]); play('melange'); lock(1.1); combo = 0; g.pos = m.pos; g.kind = m.kind; L = links(g.pos, g.on); persist();
  // les dessins ne changent à l'écran qu'une fois les tuiles réunies
  const now = g, old = past.at(-1); g.pos = old.pos; g.kind = old.kind; draw(); say('');
  T.swirl(() => { if (g !== now) return; g.pos = m.pos; g.kind = m.kind; T.sort(); reveal(); persist(); check(); play('pose', 1, .5); });
};
$('next').onclick = () => { wake(); play('prend'); open(); };

/* ---------- toucher ---------- */
$('area').addEventListener('pointerdown', e => { wake(); if (e.button || won || clock() < busy) return; ahead = -1; const i = T.hit(e.clientX, e.clientY); if (i >= 0) return choose(i); T.hint([]); if (sel >= 0) { sel = -1; T.select(-1); } water.ripple(e.clientX, e.clientY, .8); water.come(e.clientX, e.clientY, 2); play('plouf', 1.25, 0, .45); });
$('pond').parentElement.addEventListener('pointerdown', e => { if (!won || $('won').hidden || e.target.closest('button,a,dialog')) return; wake(); water.feed(e.clientX, e.clientY); play('plouf', 1.3, 0, .5); $('feed').hidden = true; });
$('area').addEventListener('keydown', e => {
  if (won || clock() < busy) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], free = g.on.map((_, i) => i).filter(i => isFree(L, g.on, i));
  if (d) { e.preventDefault(); if (ahead < 0 || !g.on[ahead]) ahead = free[0]; else { const [x, y] = T.center(ahead); let best = Infinity, to = ahead; for (const i of free) { const [a, b] = T.center(i), f = (a - x) * d[0] + (b - y) * d[1], s = Math.abs((a - x) * d[1]) + Math.abs((b - y) * d[0]); if (f > 4 && f + s * 2 < best) { best = f + s * 2; to = i; } } ahead = to; } T.hint([ahead]); $('area').setAttribute('aria-label', NAMES[g.kind[ahead]]); }
  if ((e.key === 'Enter' || e.key === ' ') && ahead >= 0 && !e.repeat) { e.preventDefault(); wake(); choose(ahead); }
});
// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
$('area').addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) stop(e); }, hard);
document.addEventListener('contextmenu', stop);

/* ---------- réglages et carpes ---------- */
$('open-settings').onclick = () => { wake(); for (const k of ['sound', 'music', 'dim']) $('set-' + k).checked = save[k]; const w = $('wipe'); w.textContent = 'Effacer ma progression'; delete w.dataset.sure; $('restart').hidden = won; $('settings').showModal(); };
for (const d of document.querySelectorAll('dialog')) d.onclick = e => { if (e.target.dataset.close != null || (e.target === d && e.clientY < d.getBoundingClientRect().top)) d.close(); };
for (const k of ['sound', 'music', 'dim']) $('set-' + k).onchange = e => { save[k] = e.target.checked; enable(save.sound, save.music); persist(); wake(); T.redraw(); };
$('restart').onclick = () => { $('settings').close(); open(true); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); $('settings').close(); open(); } };
$('open-kois').onclick = () => {
  wake(); const has = mine(save.level); $('koi-list').replaceChildren(...KOIS.map((k, i) => { const li = document.createElement('li'), c = document.createElement('canvas'), h = document.createElement('h3'), p = document.createElement('p'), mineIt = has.includes(i); c.width = 354; c.height = 155; portrait(c, i); h.textContent = mineIt ? k.name : 'Pas encore là'; p.textContent = mineIt ? k.text : `Elle arrive après le niveau ${k.at}.`; if (!mineIt) li.className = 'far'; li.append(c, h, p); return li; })); $('kois').showModal(); $('kois').scrollTop = 0;
};
document.addEventListener('visibilitychange', () => document.hidden ? sleep() : wake());

/* ---------- image par image ---------- */
function layout() { const w = innerWidth, h = innerHeight; water.resize(w, h); T.resize(w, h, $('area').hidden ? null : $('area').getBoundingClientRect()); }
let before = 0; addEventListener('resize', layout);
function tick(ms) { requestAnimationFrame(tick); const t = ms / 1000, real = t - before; before = t; if (document.hidden) return; water.frame(Math.min(.05, real), real); T.frame(t); }
enable(save.sound, save.music); await loaded; await document.fonts?.load('700 30px "Kaisei Decol"').catch(() => { });
T.frame(clock()); open(); portrait($('koi-icon'), 0); layout(); requestAnimationFrame(tick);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
