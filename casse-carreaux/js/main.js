import { N, SHAPES, full, fitsAnywhere, toRows } from './regles.js';
import { create, canPlace, cellsOf, place, stuck } from './partie.js';
import { save, persist, wipe } from './save.js';
import * as V from './vue.js';
import * as D from './decor.js';
import { play, note, wake, sleep, enable, load } from './audio.js';
import { bake } from './carreaux.js';
const $ = id => document.getElementById(id), L = V.L, drag = V.drag, fr = n => n.toLocaleString('fr-FR');
let g = null, over = false, shown = 0, goldShown = 0, timers = [];
const later = (f, ms) => timers.push(setTimeout(f, ms));
const goldImg = bake(96).tile[8].toDataURL();

/* ---------- écrans ---------- */
function title() {
  timers.forEach(clearTimeout); timers = []; cancel(); g = null; over = false; $('app').className = 'title'; $('end').hidden = $('tip').hidden = true;
  $('go-free').lastChild.textContent = save.free ? `En cours : ${fr(save.free.score)}` : save.best ? `Record ${fr(save.best)}` : 'Bats ton record';
  $('go-site').firstChild.textContent = `Chantier ${save.level}`; $('go-site').lastChild.textContent = save.site ? 'En cours' : 'Récupère l’or';
  V.setScene('title');
}
function open(mode, again) {
  timers.forEach(clearTimeout); timers = []; cancel(); const old = save[mode]; g = old && !again && !stuck(old) ? old : Object.assign(create(mode === 'site' ? save.level : 0), { rec: save.best });
  save[mode] = g; save.last = mode; persist(); over = false; shown = g.score; goldShown = g.goal; $('app').className = 'play'; $('end').hidden = true; hud(); g.pop ??= 0; D.setScene(sceneOf()); D.lower(); V.setScene('game'); V.show(g, true); dims(); later(() => D.raise(figures(), 90), 350);
  $('tip').hidden = save.seen; $('tip').style.top = `${L.y + L.cell * 6.6}px`; $('tip').textContent = g.start ? 'Glisse une pièce sur le mur. Casse les lignes où brille l’or.' : 'Glisse une pièce sur le mur. Une ligne pleine vole en éclats.';
  play('pose1', { after: .15 });
}
// Sans fin : un nouveau quartier toutes les huit casses. Chantier : le quartier se remplit avec l'or, et finit complet.
const sceneOf = () => g.start ? g.level - 1 : Math.floor(g.pop / D.COUNT), figures = () => g.start ? g.pop : g.pop % D.COUNT;
function grow(res) {
  const was = figures(), game = g; if (g.start) g.pop = res.won ? D.COUNT : Math.min(D.COUNT - 1, Math.max(g.pop + 1, Math.floor(D.COUNT * (1 - g.goal / g.start)))); else if (res.clean) g.pop = (Math.floor(g.pop / D.COUNT) + 1) * D.COUNT; else g.pop++;   // mur nu : on change de quartier
  const full = !g.start && g.pop % D.COUNT === 0; if (g.start && g.pop === was) return;
  V.gather(res.hit, D.spot(was), 230, () => {
    if (g !== game) return; if (full || sceneOf() % D.SCENES.length === D.current()) { D.raise(full ? D.COUNT : figures(), 80); play('surgit'); }
    if (full) { D.cheer(); play('gagne', { after: .15, vol: .6 }); later(D.lower, 2000); later(() => { D.setScene(sceneOf()); V.word(D.SCENES[D.current()].name, L.x + L.cell * 4, L.y + L.cell * .9, Math.min(44, L.cell * .85), '#ffc92e', 250, 1300); later(() => D.raise(figures(), 90), 300); }, 2450); }
  });
}
const mode = () => g.start ? 'site' : 'free';
function hud() {
  const m = $('main'); if (g.start) { m.innerHTML = `<img alt="Or restant :" src="${goldImg}"><span>${goldShown}</span>`; $('sub').textContent = `Chantier ${g.level}`; } else { m.textContent = fr(Math.round(shown)); const b = Math.max(save.best, g.score); $('sub').textContent = b ? `Record ${fr(b)}` : 'Sans fin'; }
  const s = $('sub'), on = g.streak > 1; s.className = on ? 'serie' : ''; V.setGlow(on ? g.streak : 0); if (on) s.innerHTML = `Combo ${g.streak} ${[0, 1, 2].map(k => `<i class="${k >= 3 - g.miss ? 'off' : ''}"></i>`).join('')}`;
}
const bump = () => { const m = $('main'); m.classList.remove('hit'); void m.offsetWidth; m.classList.add('hit'); };
function count() { if (!g || g.start) return; const d = g.score - shown; if (Math.abs(d) < 1) { shown = g.score; return hud(); } shown += Math.max(1, d * .16); hud(); requestAnimationFrame(count); }
const dims = () => { const r = toRows(g.board); V.setDim(g.tray.map(p => !!p && !fitsAnywhere(r, SHAPES[p.s]))); };

/* ---------- poser ---------- */
const WORDS = ['', '', 'Bien !', 'Super !', 'Génial !', 'Incroyable !'], TINT = ['', '', '#7fe3ff', '#8df06a', '#ff9bc4', '#ffc92e'];
function drop(i, x, y) {
  const piece = g.tray[i], m = $('main').getBoundingClientRect(), goldTo = { x: m.x + m.width / 2 - 20, y: m.y + m.height / 2, hit: () => { if (!g) return; goldShown = Math.max(g.goal, goldShown - 1); play('or', { rate: 1 + Math.random() * .1 }); hud(); bump(); } };
  const res = place(g, i, x, y), at = V.placed(g, res, i, goldTo); navigator.vibrate?.(res.lines ? [12, 40, 25] : 10);
  play(`pose${1 + Math.floor(Math.random() * 3)}`, { rate: 1.1 - SHAPES[piece.s].cells.length * .025 });
  if (!save.seen) { save.seen = true; }
  if (res.lines) {
    play(`casse${1 + Math.floor(Math.random() * 2)}`, { after: .06, vol: Math.min(1.3, .75 + res.lines * .18) }); const n = Math.min(9, 2 + res.lines * 2); for (let k = 0; k < n; k++) note(Math.min(8, g.streak - 1) + k, .06 + k * .06);
    const big = res.clean ? 'Fantastique !' : WORDS[Math.min(5, res.lines)], mid = L.x + L.cell * 4, y0 = Math.max(L.y + L.cell, Math.min(at.y, L.y + L.cell * 6.5));
    // Combo, félicitations et points, empilés là où la pièce s'est posée
    const rows = []; if (g.streak > 1) rows.push([`Combo ${g.streak}`, Math.min(58, L.cell * (.95 + Math.min(.3, g.streak * .03))), '#ffc92e']); if (big) rows.push([big, Math.min(60, L.cell * 1.1), res.clean ? '#ffc92e' : TINT[Math.min(5, res.lines)]]); rows.push([`+${fr(res.points)}`, Math.min(46, L.cell * .85), '#ffffff']);
    const tall = rows.reduce((a, r) => a + r[1], 0); let y = Math.max(L.y + L.cell * .7, Math.min(y0 - tall / 2, L.y + L.cell * 7.6 - tall)); rows.forEach(([w, size, c], k) => { V.word(w, rows.length > 1 ? (at.x + mid) / 2 : at.x, y + size / 2, size, c, 70 + k * 110, 1050); y += size * 1.02; }); bump();
  }
  if (res.lines) grow(res); hud(); count(); dims(); const s = mode();
  if (!g.start && g.score > save.best) { if (g.rec && save.best <= g.rec) V.word('Nouveau record !', L.x + L.cell * 4, L.y + L.cell * .8, Math.min(40, L.cell * .75), '#ffc92e', 700, 1300); save.best = g.score; }
  if (res.won) { save.level++; save.site = null; win(); } else if (res.lost) { save[s] = null; lose(); }
  persist(); $('say').textContent = res.lines ? `${res.lines} ligne${res.lines > 1 ? 's' : ''}, ${res.points} points` : '';
}
function ending(head, text, go) { $('end').querySelector('h2').textContent = head; $('end-text').textContent = text; $('end-go').textContent = go; $('end').hidden = false; }
function win() { over = true; V.setDim([false, false, false]); V.burstAll(900); play('casse1', { after: .95 }); play('casse2', { after: 1.25 }); play('gagne', { after: .8 }); later(D.cheer, 1250); later(() => ending('Chantier terminé', `Tout l’or est récupéré, avec ${fr(g.score)} points.`, `Chantier ${save.level}`), 2000); }
function lose() {
  over = true; const wait = V.busy() ? 900 : 350; later(() => { V.word('Plus de place !', L.x + L.cell * 4, L.y + L.cell * 4, Math.min(56, L.cell * 1.05), '#ffffff', 1050, 1300); V.fill(); play('perdu', { after: .4 }); }, wait);
  later(() => g.start ? ending('Plus de place', `Il restait ${g.goal} carreau${g.goal > 1 ? 'x' : ''} d’or.`, 'Réessayer') : ending(g.score > g.rec ? 'Nouveau record !' : 'Plus de place', g.score > g.rec ? `${fr(g.score)} points.` : `${fr(g.score)} points. Ton record est de ${fr(save.best)}.`, 'Rejouer'), wait + 2300);
}

/* ---------- glisser ---------- */
let id = null, from, grab;
const slotAt = (x, y) => L.slots.findIndex(s => x >= s.x && x <= s.x + s.w && y >= s.y - 14 && y <= s.y + s.h + 24);
function cancel() { if (drag.on) { drag.back = { i: drag.i, x: drag.x, y: drag.y, t: performance.now() }; } drag.on = false; drag.ghost = drag.lines = null; id = null; V.tick(); }
function lift(i) { drag.on = true; drag.i = i; drag.k = 0; drag.back = null; drag.ghost = drag.lines = null; play('prise'); $('tip').hidden = true; }
// La case valable la plus proche de la pièce, à moins d'une case de distance
function aim() {
  const p = g.tray[drag.i], q = SHAPES[p.s], inside = (v, max) => drag.over ? Math.max(0, Math.min(max, v)) : v, fx = inside((drag.x - L.x) / L.cell, N - q.w), fy = inside((drag.y - L.y) / L.cell, N - q.h); let best = null, d = .95;
  for (let y = Math.floor(fy); y <= Math.floor(fy) + 1; y++) for (let x = Math.floor(fx); x <= Math.floor(fx) + 1; x++) { const e = Math.hypot(x - fx, y - fy); if (e < d && canPlace(g, drag.i, x, y)) { d = e; best = { x, y }; } }
  if (best?.x === drag.ghost?.x && best?.y === drag.ghost?.y) return; drag.ghost = best; drag.lines = best ? full(g.board, cellsOf(p, best.x, best.y)) : null;
}
function follow(e) {
  // Téléphone : la pièce flotte au-dessus du doigt, qui la cacherait. Souris et tablette, où les cases sont plus larges que le doigt : elle est tenue par son centre.
  const p = SHAPES[g.tray[drag.i].s], float = e.pointerType !== 'mouse' && Math.min(L.W, L.H) < 600, gain = float ? 1.18 : 1;
  drag.x = e.clientX + (e.clientX - from.x) * (gain - 1) - p.w * L.cell / 2; drag.y = e.clientY + (e.clientY - from.y) * (gain - 1) - (float ? (p.h + 1.5) * L.cell : p.h * L.cell / 2);
  // Doigt sur le mur, pièce qui dépasse du bord : elle vise la place la plus proche à l'intérieur
  drag.over = !float && e.clientX >= L.x && e.clientY >= L.y && e.clientX <= L.x + L.cell * N && e.clientY <= L.y + L.cell * N; aim(); V.tick();
}
const pad = $('jeu');
pad.addEventListener('pointerdown', e => {
  wake(); if (!g || over || id != null || e.button) return; const i = slotAt(e.clientX, e.clientY); if (i < 0 || !g.tray[i]) return; if (drag.on) cancel();
  id = e.pointerId; from = { x: e.clientX, y: e.clientY }; try { pad.setPointerCapture(id); } catch { /* pointeur déjà parti */ } lift(i); follow(e);
});
addEventListener('pointermove', e => { if (id === e.pointerId && drag.on) follow(e); });
addEventListener('pointerup', e => {
  if (id !== e.pointerId) return; id = null; if (!drag.on) return; const t = drag.ghost, i = drag.i;
  if (t) { drag.on = false; drag.ghost = drag.lines = null; drop(i, t.x, t.y); } else { if (drag.y + SHAPES[g.tray[i].s].h * L.cell / 2 < L.y + L.cell * N) play('refus'); cancel(); }
});
addEventListener('pointercancel', e => { if (id === e.pointerId) cancel(); });
// Clavier
pad.addEventListener('keydown', e => {
  if (!g || over || id != null) return; const k = '123'.indexOf(e.key); if (k >= 0 && g.tray[k]) { wake(); lift(k); const s = SHAPES[g.tray[k].s]; drag.cx = Math.floor((N - s.w) / 2); drag.cy = Math.floor((N - s.h) / 2); }
  else if (!drag.on) return; else if (e.key === 'Escape') return cancel();
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (e.repeat) return; const { i, cx, cy } = drag; if (canPlace(g, i, cx, cy)) { drag.on = false; drag.ghost = drag.lines = null; drop(i, cx, cy); } else play('refus'); return; }
  else { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!m) return; e.preventDefault(); const s = SHAPES[g.tray[drag.i].s]; drag.cx = Math.max(0, Math.min(N - s.w, drag.cx + m[0])); drag.cy = Math.max(0, Math.min(N - s.h, drag.cy + m[1])); }
  drag.x = L.x + drag.cx * L.cell; drag.y = L.y + drag.cy * L.cell - 6; drag.ghost = null; aim(); V.tick();
});
// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
pad.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) stop(e); }, hard);
document.addEventListener('contextmenu', stop);

/* ---------- boutons ---------- */
$('go-free').onclick = () => { wake(); open('free'); }; $('go-site').onclick = () => { wake(); open('site'); };
$('menu').onclick = title; $('end-menu').onclick = title; $('end-go').onclick = () => { wake(); open(mode(), true); };
$('open-settings').onclick = () => { wake(); cancel(); $('set-sound').checked = save.sound; const w = $('wipe'); w.textContent = 'Effacer ma progression'; delete w.dataset.sure; $('restart').hidden = over; $('settings').showModal(); };
$('close').onclick = () => $('settings').close(); $('settings').onclick = e => { if (e.target === $('settings') && e.clientY < $('settings').getBoundingClientRect().top) $('settings').close(); };
$('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); if (!save.sound) sleep(); persist(); wake(); };
$('restart').onclick = () => { $('settings').close(); open(mode(), true); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); $('settings').close(); title(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { cancel(); sleep(); } else { wake(); V.tick(); } });
let sized; addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(() => { cancel(); V.layout(); }, 60); });

enable(save.sound); load(); open(save.last); document.fonts?.load('800 40px Bricolage').catch(() => { });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
