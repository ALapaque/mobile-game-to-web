import { newRun, step, strike } from './sim.js';
import { UPGRADES, WEAPONS, bossName, themeFor, ROAD } from './data.js';
import { createView } from './view.js';
import { save, persist, wipe } from './save.js';
import { play, wake, sleep } from './audio.js';

const $ = id => document.getElementById(id), fmt = n => Math.floor(n).toLocaleString('fr-FR');
let view, G, screen = 'menu', back = 'menu', last = 0, acc = 0, paid = false;

try { view = createView($('game'), save.light ? 'légère' : 'haute'); } catch (e) {
  console.error(e); $('menu').style.display = 'none'; $('fatal').hidden = false;
  $('fatal').textContent = 'Ce navigateur ne peut pas afficher la 3D (WebGL). Essaie avec une version récente de Chrome, Safari ou Firefox.';
  throw e;
}
const go = s => { screen = s; document.body.dataset.screen = s; };
const text = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
const buzz = p => { if (save.vibe) navigator.vibrate?.(p); };

/* ---------- menu et atelier ---------- */
function menu() {
  G = newRun(save.level, save.up); view.reset(save.level); go('menu'); shop();
  text('level-name', `Niveau ${save.level}`); text('boss-name', `Boss : ${bossName(save.level)}`);
  document.querySelector('meta[name=theme-color]').content = '#' + themeFor(save.level).fog.toString(16).padStart(6, '0');
}
$('shop').append(...UPGRADES.map(u => {
  const b = document.createElement('button'); b.id = 'up-' + u.id; b.append(...['b', 'small', 'span'].map(t => document.createElement(t))); b.children[0].textContent = u.name;
  b.onclick = () => {
    const l = save.up[u.id], c = u.cost(l); wake();
    if (l >= u.max || save.coins < c) return play('bad');
    save.coins -= c; save.up[u.id]++; persist(); play('coin'); buzz(12);
    G = newRun(save.level, save.up); shop(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  };
  return b;
}));
function shop() {
  text('coins', fmt(save.coins));
  for (const u of UPGRADES) {
    const l = save.up[u.id], max = l >= u.max, b = $('up-' + u.id), poor = !max && save.coins < u.cost(l), s = b.children[2];
    b.children[1].textContent = u.show(l); s.textContent = max ? 'Max' : fmt(u.cost(l));
    if (!max) { const i = document.createElement('i'); i.className = 'coin'; s.prepend(i); }
    b.classList.toggle('poor', poor); b.classList.toggle('max', max); b.setAttribute('aria-disabled', poor || max);
  }
}

/* ---------- partie ---------- */
function start() {
  wake(); G = newRun(save.level, save.up); view.reset(save.level); paid = false; acc = 0; go('hud');
  $('toast').textContent = ''; $('boss-bar').hidden = true; $('hint').classList.remove('off');
}
function toast(t, cls) { const s = document.createElement('span'); s.textContent = t; s.className = cls || ''; $('toast').replaceChildren(s); }
function events() {
  for (const e of G.fx) {
    view.fx(e);
    if (e.k === 'shot') play('shot', e.w);
    if (e.k === 'zdie') play('zdie');
    if (e.k === 'sdie') { play('sdie'); buzz(Math.min(60, 12 * e.n)); }
    if (e.k === 'gate') { play(e.gun ? 'gun' : e.good ? 'good' : 'bad'); toast(e.text, e.gun ? 'gun' : e.good ? '' : 'bad'); }
    if (e.k === 'loot') { play(e.gun ? 'gun' : 'good'); toast(e.text, e.gun ? 'gun' : ''); buzz(25); }
    if (e.k === 'item') { play('good'); toast(e.text); }
    if (e.k === 'boom' && e.r > 1) play('boom');
    if (e.k === 'slam' || e.k === 'crash') { play('slam'); buzz(70); }
    if (e.k === 'splat') play('sdie');
    if (e.k === 'boss') { play('boss'); buzz([80, 60, 80]); $('boss-bar').hidden = false; text('boss-label', bossName(G.level)); text('boss-hint', G.boss.hint); $('boss-hint').style.opacity = 1; }
    if (e.k === 'bossdie') { play('boom'); play('won'); buzz([60, 40, 160]); }
    if (e.k === 'lost') { play('lost'); buzz(200); }
  }
  G.fx.length = 0;
}
function hud() {
  text('run-coins', fmt(G.coins)); text('gun-name', WEAPONS[G.weapon].name);
  text('track-text', G.phase === 'run' ? `Niveau ${G.level}` : 'Boss'); $('track-fill').style.transform = `scaleX(${Math.min(1, G.dist / G.length)})`;
  text('strike-n', String(G.strikes)); $('strike').disabled = !G.strikes || G.strikeCd > 0 || G.phase === 'won' || G.phase === 'lost';
  const b = [G.rage > 0 && ['rage', `Rage ${Math.ceil(G.rage)} s`], G.shield > 0 && ['shield', `Bouclier ${Math.ceil(G.shield)} s`]].filter(Boolean), key = b.join();
  if ($('boosts').dataset.k !== key) { $('boosts').dataset.k = key; $('boosts').replaceChildren(...b.map(([c, t]) => { const e = document.createElement('em'); e.className = c; e.textContent = t; return e; })); }
  if (G.boss) { $('boss-fill').style.transform = `scaleX(${Math.max(0, G.boss.hp / G.boss.max)})`; if (G.boss.t > 6) $('boss-hint').style.opacity = 0; }
  else if (G.phase !== 'boss') $('boss-bar').hidden = true;
}
function bank() {                                   // les pièces sont versées dès la fin, avant l'écran de résultat
  if (paid) return; paid = true;
  save.coins += Math.floor(G.coins) + G.reward; if (G.phase === 'won') save.level++; save.seen = true; persist();
}
function finish() {
  const won = G.phase === 'won', row = (a, b) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; };
  $('end').className = 'screen modal ' + (won ? 'won' : 'lost');
  text('end-title', won ? 'Pont libéré' : 'Escouade perdue');
  text('end-text', won ? `Il restait ${G.n} soldat${G.n > 1 ? 's' : ''} debout.` : 'Tu gardes tes pièces : renforce-toi et recommence.');
  $('end-rows').replaceChildren(row('Zombies abattus', fmt(G.kills)), row('Pièces ramassées', fmt(G.coins)), ...(won ? [row('Prime du boss', fmt(G.reward))] : []), row('Total', '+' + fmt(Math.floor(G.coins) + G.reward)));
  text('end-go', won ? 'Continuer' : 'Améliorer'); go('end');
}

/* ---------- commandes ---------- */
const cv = $('game'), keys = new Set(); let drag = null;
cv.addEventListener('pointerdown', e => { if (screen !== 'hud' || drag) return; wake(); drag = { id: e.pointerId, x: e.clientX, from: G.tx }; try { cv.setPointerCapture(e.pointerId); } catch { /* pointeur déjà levé */ } });
cv.addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId) return;
  const unit = ROAD * 2 / Math.min(innerWidth, innerHeight * .7);
  G.tx = Math.max(-ROAD, Math.min(ROAD, drag.from + (e.clientX - drag.x) * unit * 1.25));
  if (Math.abs(G.tx) === ROAD) { drag.from = G.tx; drag.x = e.clientX; }   // le doigt reprend tout de suite dans l'autre sens
  if (Math.abs(e.clientX - drag.x) > 12) $('hint').classList.add('off');
});
for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, e => { if (drag?.id === e.pointerId) drag = null; });
addEventListener('keydown', e => {
  if (screen === 'hud') {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.key === ' ' && !e.repeat) doStrike(); if (e.key === 'Escape') pause();
    keys.add(e.key.toLowerCase());
  } else if (e.key === 'Escape' && screen === 'paused') resume();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
function pause() { if (screen === 'hud' && G.phase !== 'won' && G.phase !== 'lost') { go('paused'); drag = null; keys.clear(); } }
function resume() { wake(); go('hud'); }
function doStrike() { wake(); if (strike(G)) buzz(40); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sleep(); } else wake(); });
addEventListener('blur', () => keys.clear());
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());

$('play').onclick = start; $('pause').onclick = pause; $('resume').onclick = resume; $('strike').onclick = e => { doStrike(); e.currentTarget.blur(); };
$('quit').onclick = () => { bank(); menu(); }; $('end-go').onclick = () => { wake(); menu(); };
$('open-settings').onclick = () => { $('set-sound').checked = save.sound; $('set-vibe').checked = save.vibe; $('set-rich').checked = view.quality !== 'légère'; text('wipe', 'Effacer ma progression'); delete $('wipe').dataset.sure; go('settings'); };
$('close-settings').onclick = menu;
$('set-sound').onchange = e => { save.sound = e.target.checked; persist(); if (save.sound) { wake(); play('good'); } };
$('set-vibe').onchange = e => { save.vibe = e.target.checked; persist(); buzz(40); };
$('set-rich').onchange = e => { save.light = !e.target.checked; persist(); view.setQuality(save.light ? 'légère' : 'haute'); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); menu(); } };

/* ---------- installation ---------- */
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone, framed = (() => { try { return self !== top; } catch { return true; } })();
let prompt; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; $('install').hidden = false; });
$('install').onclick = async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice; prompt = null; $('install').hidden = true; };
addEventListener('appinstalled', () => { $('install').hidden = true; });
if (!installed && !framed && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))) $('ios-tip').hidden = false;
if (!framed && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });

/* ---------- boucle ---------- */
const DT = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (screen === 'hud') {
    const dir = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('q') || keys.has('a') ? 1 : 0);
    if (dir) { G.tx = Math.max(-ROAD, Math.min(ROAD, G.tx + dir * 13 * dt)); $('hint').classList.add('off'); }
    acc += dt; while (acc >= DT) { step(G, DT); acc -= DT; }
    if (G.t > 5) $('hint').classList.add('off');
    if (G.phase === 'won' || G.phase === 'lost') { bank(); if (G.endT > (G.phase === 'won' ? 2 : 1.4)) finish(); }
    events(); hud(); view.watch(dt);
  }
  view.draw(G, screen === 'paused' ? 0 : dt, screen === 'menu' || screen === 'settings');
}
if (/[?&]debug/.test(location.search)) window.jeu = { get G() { return G; }, save, view, start, menu };
menu(); requestAnimationFrame(frame);
document.fonts?.load('40px Bungee').catch(() => { });
