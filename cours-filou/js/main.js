import { newRun, step, act, revive } from './sim.js';
import { POWERS, COSTS, SKINS, power, reviveCost, missions, missionPay, MAX_MULT, LIFE } from './data.js';
import { ZONES, zoneAt } from './monde.js';
import { createView } from './vue.js';
import { save, persist, wipe } from './save.js';
import { play, wake, sleep, music } from './audio.js';

const $ = id => document.getElementById(id), fmt = n => Math.floor(n).toLocaleString('fr-FR'), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null)); return e; }, coin = () => el('i', 'coin');
const text = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; }, buzz = p => { if (save.vibe) navigator.vibrate?.(p); };
const anim = (e, f, o) => e.animate && !calm() ? e.animate(f, { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.2)', ...o }) : null, pop = e => anim(e, [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 220 });
let view, G, screen = 'menu', last = 0, tune = 0, tuneT = 0, zone = 0, best = false, paid = false, done = [];

try { view = createView($('game')); } catch (e) { console.error(e); document.body.dataset.screen = 'fatal'; $('fatal').hidden = false; throw e; }
const mult = () => Math.min(MAX_MULT, 1 + save.set);
const go = s => { screen = s; document.body.dataset.screen = s; const m = { menu: 'menu', shop: 'menu', skins: 'menu', goals: 'menu', settings: 'menu', hud: 'run', paused: 'pause' }[s]; if (m) music(m); view.V.close = s === 'skins'; };

/* ---------- menu ---------- */
const COURSE = 'Voici Filou, renard et voleur de baguettes.';
function menu() { G = newRun({ up: save.up, mult: mult() }); view.reset(); view.wear(save.skin); view.V.turn = 0; go('menu'); refresh(); }
function refresh() {
  for (const e of document.querySelectorAll('[data-coins]')) e.textContent = fmt(save.coins); text('best', save.best ? `Record : ${fmt(save.best)}` : COURSE);
  const M = missions(save.set); text('goal-count', `${M.filter((m, i) => save.prog[i] >= m.n).length}/3`); text('mult', `×${mult()}`);
  $('open-shop').classList.toggle('can', POWERS.some(p => save.up[p.id] < COSTS.length && COSTS[save.up[p.id]] <= save.coins)); $('open-skins').classList.toggle('can', SKINS.some(s => !save.skins.includes(s.id) && s.cost <= save.coins));
}
const goalRow = (m, v) => { const ok = v >= m.n, bar = el('span', 'bar-in'); bar.style.transform = `scaleX(${Math.min(1, v / m.n)})`; return el('li', ok ? 'ok' : '', el('b', '', m.text), el('div', 'gauge', bar, el('em', '', ok ? 'Réussi' : `${fmt(v)} / ${fmt(m.n)}`))); };
function goals() { $('goal-list').replaceChildren(...missions(save.set).map((m, i) => goalRow(m, save.prog[i]))); text('goal-text', mult() < MAX_MULT ? `Réussis les trois pour gagner ${fmt(missionPay(save.set))} pièces et passer tes points à ×${mult() + 1}.` : `Réussis les trois pour gagner ${fmt(missionPay(save.set))} pièces.`); go('goals'); }
const ICON = { aimant: '<path d="M6 4v8a6 6 0 0012 0V4h-4v8a2 2 0 01-4 0V4z"/><path d="M6 7h4M14 7h4"/>', ressort: '<path d="M4 9c0-3 3-5 7-5h9v5zM6 13h11M7 16h9M6 19h11"/>', double: '<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.400 20l1.3-6.2L3 9.5l6.3-.7z"/>', casserole: '<path d="M3 8h12v6a4 4 0 01-4 4H7a4 4 0 01-4-4zM15 10h6"/>', volant: '<path d="M12 2l6 8-6 8-6-8zM12 2v16M6 10h12M12 18c-3 1 2 3-1 4"/>' };
const icon = id => { const s = el('span', 'ico'); s.style.setProperty('--c', { aimant: '#e2432f', ressort: '#23899f', double: '#8a3fd6', casserole: '#5d6b7d', volant: '#c98200' }[id]); s.innerHTML = `<svg viewBox="0 0 24 24">${ICON[id]}</svg>`; return s; };
function shop() {
  $('shop-list').replaceChildren(...POWERS.map(p => {
    const l = save.up[p.id], max = l >= COSTS.length, c = COSTS[l], b = el('button', 'buy' + (max ? ' max' : save.coins < c ? ' poor' : ''), max ? 'Max' : coin(), max ? null : fmt(c)); b.setAttribute('aria-label', max ? `${p.name}, au maximum` : `Améliorer ${p.name} pour ${fmt(c)} pièces`);
    b.onclick = () => { if (max || save.coins < c) { play('no'); return anim(b, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 160 }); } save.coins -= c; save.up[p.id]++; persist(); play('cash'); buzz([10, 30, 20]); shop(); refresh(); const row = $('shop-list').children[POWERS.indexOf(p)]; anim(row, [{ transform: 'scale(1)', background: '#ffd35c' }, { transform: 'scale(1.04)', background: '#ffd35c' }, { transform: 'none' }], { duration: 450 }); };
    return el('li', '', icon(p.id), el('div', '', el('b', '', p.name), el('small', '', p.text), el('span', 'pips', ...COSTS.map((_, i) => el('i', i < l ? 'on' : '')), el('em', '', `${fmt(p.time(l))} s`))), b);
  })); go('shop');
}
let look = 0;
function skins(i = SKINS.findIndex(s => s.id === save.skin)) {
  look = (i + SKINS.length) % SKINS.length; const s = SKINS[look], own = save.skins.includes(s.id), b = $('skin-go'); view.wear(s.id); text('skin-name', s.name); b.replaceChildren(...(own ? [save.skin === s.id ? 'Portée' : 'Porter'] : [coin(), fmt(s.cost)])); b.className = 'go' + (own ? save.skin === s.id ? ' worn' : '' : save.coins < s.cost ? ' poor' : '');
  $('skin-dots').replaceChildren(...SKINS.map((k, j) => el('i', (j === look ? 'on ' : '') + (save.skins.includes(k.id) ? 'own' : '')))); if (screen !== 'skins') go('skins');
}
$('skin-go').onclick = () => { const s = SKINS[look]; if (!save.skins.includes(s.id)) { if (save.coins < s.cost) { play('no'); return; } save.coins -= s.cost; save.skins.push(s.id); play('cash'); } save.skin = s.id; persist(); play('wear'); buzz(30); view.fx({ k: 'dress' }, G); skins(look); refresh(); };
$('skin-prev').onclick = () => { play('lane'); skins(look - 1); }; $('skin-next').onclick = () => { play('lane'); skins(look + 1); };

/* ---------- course ---------- */
function start() {
  wake(); G = newRun({ up: save.up, mult: mult(), learn: !save.seen }); view.reset(); view.wear(save.skin); paid = best = false; zone = 0; tune = 0; done = missions(save.set).map((m, i) => save.prog[i] >= m.n); go('hud'); $('toast').replaceChildren(); $('tip').className = ''; $('revive').hidden = true; for (const p of POWERS) chips[p.id].hidden = true;
  play('honk'); setTimeout(() => play('wings'), 250); if (!save.seen) tip('cote');
}
const chips = Object.fromEntries(POWERS.map(p => { const bar = el('span', 'left'), c = el('div', 'chip', icon(p.id), bar); c.hidden = true; c.bar = bar; $('chips').append(c); return [p.id, c]; }));
const toast = (t, cls = '', sub) => { $('toast').replaceChildren(el('span', cls, t, sub ? el('small', '', sub) : null)); };
const TIPS = { cote: ['Glisse à gauche ou à droite', 'cote'], haut: ['Glisse vers le haut pour sauter', 'haut'], bas: ['Glisse vers le bas pour rouler', 'bas'] };
function tip(id) { const t = TIPS[id]; $('tip').className = t ? 'on ' + t[1] : ''; if (t) text('tip-text', t[0]); else if (!save.seen) { save.seen = true; persist(); toast('À toi de jouer !'); } }
function events() {
  for (const e of G.fx) {
    view.fx(e, G); const k = e.k;
    if (k === 'coin') { tune = Math.min(12, tune + 1); tuneT = .7; play('coin', e.x, 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][tune] / 12) * .72); buzz(6); }
    if (k === 'jump') play(e.spring ? 'spring' : 'jump'); if (k === 'roll') play('roll'); if (k === 'lane') play('lane', e.side * 2); if (k === 'land') play(e.roof ? 'wood' : 'land');
    if (k === 'bump') { play('bump'); setTimeout(() => play('honk'), 260); buzz([40, 30, 40]); toast('Attention à l’oie !', 'bad'); } if (k === 'smash') { play('smash'); buzz(50); } if (k === 'saved') { play('shield'); play('crash'); toast('Sauvé par la casserole', 'good'); buzz([50, 30, 50]); }
    if (k === 'bravo' && e.up) { play('surgit', 0, 2 ** ([0, 2, 4, 7, 9, 12, 14][e.l - 1] / 12) * .84); if (e.l === LIFE.steps) { play('foule'); toast(['Tout le village est là !', 'Tout le port est là !', 'Même les tournesols !', 'Quelle fête !'][zoneAt(G.d)], 'good'); buzz([15, 40, 15, 40, 30]); } }
    if (k === 'horn') play(Math.random() < .5 ? 'horn' : 'bell', (e.l - 1) * 3); if (k === 'off') { play('fizzle'); if (e.id === 'volant') music('run'); }
    if (k === 'power') { play({ aimant: 'magnet', ressort: 'spring', casserole: 'shield', volant: 'kite' }[e.id] || 'power'); if (e.id !== 'aimant') play('power'); toast(power(e.id).name, 'good', power(e.id).text); buzz(30); if (e.id === 'volant') music('fly'); }
    if (k === 'tip') tip(e.id); if (k === 'die') { play(e.by === 'oie' ? 'honk' : 'crash'); setTimeout(() => play('honk'), 420); setTimeout(() => play('honk', 0, 1.12), 800); music('off'); buzz(200); $('tip').className = ''; }
  } G.fx.length = 0;
}
let steps = 0;
function hud(dt) {
  text('score', fmt(G.score)); text('run-coins', fmt(G.stats.pieces)); text('run-mult', `×${G.mult * (G.on.double > 0 ? 2 : 1)}`); $('run-mult').classList.toggle('hot', G.on.double > 0);
  for (const p of POWERS) { const c = chips[p.id], v = p.id === 'volant' ? G.fly : G.on[p.id], on = v > 0; if (c.hidden === on) { c.hidden = !on; if (on) anim(c, [{ transform: 'scale(0)' }, { transform: 'none' }]); } if (on) { c.bar.style.transform = `scaleX(${Math.min(1, v / p.time(save.up[p.id]))})`; c.classList.toggle('end', v < 2); } }
  if ((tuneT -= dt) < 0) tune = 0; const z = zoneAt(G.d); if (z !== zone) { zone = z; toast(ZONES[z].name, 'zone'); play(ZONES[z].cue); }
  if (!best && save.best && G.score > save.best) { best = true; toast('Nouveau record !', 'good'); play('done'); }
  if (!G.air && G.roll <= 0 && (steps += G.v * dt) > 2.5) { steps = 0; play('step'); }
  missions(save.set).forEach((m, i) => { if (!done[i] && !m.sum && G.stats[m.stat] >= m.n) { done[i] = true; toast('Défi réussi', 'good', m.text); play('done'); } });
}
function fallen() { const c = reviveCost(G.revives); if (save.coins < c || G.revives > 2) return finish(); text('revive-cost', fmt(c)); $('revive').hidden = false; go('fallen'); anim($('revive-bar'), [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 5000, easing: 'linear' }); fallen.at = performance.now(); }
$('revive-go').onclick = () => { if (screen !== 'fallen') return; const c = reviveCost(G.revives); if (save.coins < c) return; save.coins -= c; persist(); revive(G); music('run'); play('cash'); play('power'); view.fx({ k: 'power', id: 'casserole' }, G); view.V.gz = 5; go('hud'); };
$('revive-no').onclick = () => { if (screen === 'fallen') finish(); };
function bank() {                                       // pièces, record et défis sont enregistrés avant l'écran de résultat
  if (paid) return null; paid = true; const S = G.stats, M = missions(save.set); save.coins += S.pieces; const rec = G.score > save.best && G.score > 0; save.best = Math.max(save.best, Math.floor(G.score)); save.far = Math.max(save.far, Math.floor(G.d)); if (save.seen === false && G.d > 130) save.seen = true;
  save.prog = M.map((m, i) => save.prog[i] >= m.n ? m.n : m.sum ? Math.min(m.n, save.prog[i] + (m.stat === 'courses' ? 1 : S.pieces)) : Math.min(m.n, Math.floor(S[m.stat])) >= m.n ? m.n : Math.max(save.prog[i], Math.floor(S[m.stat])));
  const all = M.every((m, i) => save.prog[i] >= m.n), shown = M.map((m, i) => [m, save.prog[i]]), pay = missionPay(save.set); if (all) { save.coins += pay; save.set++; save.prog = [0, 0, 0]; } if (!save.light) save.ratio = view.ratio; persist(); return { rec, all, shown, pay };
}
function finish() {
  $('revive').hidden = true; const r = bank(); if (!r) return menu(); go('end'); $('end-card').scrollTop = 0; play(r.rec ? 'record' : 'lost'); text('end-title', r.rec ? 'Nouveau record !' : G.by === 'oie' ? 'L’oie t’a pincé' : 'Quelle gamelle !'); $('end-card').classList.toggle('rec', r.rec);
  text('end-dist', `${fmt(G.d)} m`); text('end-coins', fmt(G.stats.pieces)); text('end-best', fmt(save.best)); $('end-goals').replaceChildren(...r.shown.map(([m, v]) => goalRow(m, v))); $('end-all').hidden = !r.all; text('end-all', `Trois défis réussis : +${fmt(r.pay)} pièces, points ×${mult()}`); if (r.all) setTimeout(() => play('done'), 1500);
  const e = $('end-score'), t0 = performance.now(); (function f(n) { const u = calm() ? 1 : Math.min(1, (n - t0) / 900); e.textContent = fmt(G.score * (1 - (1 - u) ** 3)); if (u < 1) { play('tick'); requestAnimationFrame(f); } else pop(e); })(t0); refresh();
}
const pause = () => { if (screen === 'hud' && G.phase === 'run') { go('paused'); drag = null; } };
function resume() { wake(); go('hud'); view.V.hold = 1.2; toast('Prêt ?'); }

/* ---------- gestes : un coup de doigt suffit, et on peut enchaîner sans le lever ---------- */
let drag = null; const cv = $('game');
const send = a => { wake(); act(G, a); };
addEventListener('pointerdown', e => { if (e.target.closest?.('button,a,.card')) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dir: '' }; if (screen === 'hud') wake(); });
addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, ax = Math.abs(dx), ay = Math.abs(dy);
  if (screen === 'menu' || screen === 'skins') { view.V.turn += dx * .012; drag.x = e.clientX; drag.y = e.clientY; return; } if (screen !== 'hud') return;
  if (e.timeStamp - drag.t > 260 && Math.max(ax, ay) < 9) { drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp; return; }      // doigt posé qui tremble
  const need = Math.min(26, innerWidth * .06), dir = ax > ay * 1.15 ? dx < 0 ? 'left' : 'right' : ay > ax * 1.15 ? dy < 0 ? 'up' : 'down' : ''; if (!dir) return;
  // Après un geste, continuer tout droit ne le répète pas, sauf un vrai grand glissement de côté.
  const want = dir === drag.dir ? (dir === 'left' || dir === 'right' ? innerWidth * .3 : 1e9) : need; if (Math.max(ax, ay) < want) return; send(dir); drag.dir = dir; drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp;
});
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (drag?.id === e.pointerId) drag = null; });
// iPhone : ni zoom, ni double appui, ni défilement de la page, même quand touch-action est ignoré.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard); cv.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('.card')) stop(e); }, hard);
let tapped = 0; document.addEventListener('touchend', e => { const n = e.timeStamp; if (n - tapped < 350 && !e.target.closest?.('button,label,input,a')) stop(e); tapped = n; }, hard);
const vp = document.querySelector('meta[name=viewport]'), size = vp.content; window.visualViewport?.addEventListener('resize', () => { if (visualViewport.scale > 1.01) { vp.content = size.replace('initial-scale=1,', 'initial-scale=1.0001,'); requestAnimationFrame(() => { vp.content = size; scrollTo(0, 0); }); } });
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'up', q: 'left', a: 'left', d: 'right', z: 'up', w: 'up', s: 'down' };
addEventListener('keydown', e => { if (screen === 'hud') { const a = KEYS[e.key] || KEYS[e.key.toLowerCase()]; if (a) { e.preventDefault(); if (!e.repeat) send(a); } if (e.key === 'Escape') pause(); } else if (e.key === 'Escape') { if (screen === 'paused') resume(); else if (['shop', 'skins', 'goals', 'settings'].includes(screen)) menu(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sleep(); } else wake(); });
addEventListener('pointerup', wake); document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !b.matches('.buy,#skin-go,#skin-prev,#skin-next,#play,#revive-go')) play('click'); }); document.addEventListener('contextmenu', e => e.preventDefault());

$('play').onclick = start; $('pause').onclick = pause; $('resume').onclick = resume; $('quit').onclick = () => { bank(); menu(); }; $('end-again').onclick = start; $('end-menu').onclick = menu;
$('open-goals').onclick = goals; $('open-shop').onclick = shop; $('open-skins').onclick = () => skins(); for (const b of document.querySelectorAll('[data-close]')) b.onclick = menu;
$('open-settings').onclick = () => { for (const k of ['sound', 'music', 'vibe']) $('set-' + k).checked = save[k]; $('set-rich').checked = !save.light; text('wipe', 'Effacer ma progression'); delete $('wipe').dataset.sure; go('settings'); };
for (const k of ['sound', 'music', 'vibe']) $('set-' + k).onchange = e => { save[k] = e.target.checked; persist(); wake(); music(); if (k === 'sound') play('power'); if (k === 'vibe') buzz(40); };
$('set-rich').onchange = e => { save.light = !e.target.checked; save.ratio = 0; persist(); view.setQuality(save.light ? 'légère' : 'haute'); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); menu(); } };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });

/* ---------- boucle : une image à la fois, avec une durée lissée ---------- */
let pace = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame); if (window.jeu?.hold) return; const raw = Math.min(.1, (now - last) / 1000 || 0); last = now; pace += (Math.min(raw, 1 / 24) - pace) * (Math.abs(raw - pace) > .012 ? .5 : .12); let dt = pace;
  if (screen === 'hud' || screen === 'fallen' || screen === 'end') {
    if (screen === 'hud' && view.V.hold > 0) { view.V.hold -= dt; dt = 0; if (view.V.hold <= 0) toast('C’est parti !'); }                                  // reprise après une pause : le temps de se remettre
    const n = Math.ceil(dt / .0125); for (let i = 0; i < n; i++) step(G, dt / n); if (screen === 'hud') { events(); if (G.phase === 'run') { if (dt) hud(dt); view.watch(raw); } else if (G.endT > 1.5) fallen(); } if (screen === 'fallen' && now - fallen.at > 5000) finish();
  }
  if (screen === 'paused') return void view.draw(G, 0, 'hud');
  if (view.draw(G, pace === dt || screen !== 'hud' ? dt : 0, ['hud', 'fallen', 'end'].includes(screen) ? 'hud' : 'menu') && screen === 'hud') play('firework');
}
if (/[?&]debug/.test(location.search)) window.jeu = { get G() { return G; }, set G(g) { G = g; }, save, view, start, menu, go, send, step, get screen() { return screen; } };
view.wear(save.skin); view.setQuality(save.light ? 'légère' : 'haute', save.ratio); menu(); view.warm(G); $('load').remove(); requestAnimationFrame(frame);
