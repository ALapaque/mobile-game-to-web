import { newRun, step, strike } from './sim.js';
import { UPGRADES, WEAPONS, STEPS, bossName, themeFor, ROAD, setLanes, lanesFor } from './data.js';
import { createView } from './view.js';
import { save, persist, wipe } from './save.js';
import { play, wake, sleep, music, groans } from './audio.js';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = id => document.getElementById(id), fmt = n => Math.floor(n).toLocaleString('fr-FR');
let combo = 0, slow = 0, slowK = 1, view, G, screen = 'menu', back = 'menu', last = 0, paid = false;

setLanes(lanesFor(save.level));
try { view = createView($('game'), save.light ? 'légère' : 'haute'); } catch (e) {
  console.error(e); $('menu').style.display = 'none'; $('fatal').hidden = false;
  $('fatal').textContent = 'Ce navigateur ne peut pas afficher la 3D (WebGL). Essaie avec une version récente de Chrome, Safari ou Firefox.';
  throw e;
}
const go = s => { const mode = { menu: 'menu', settings: 'menu', hud: G?.phase === 'boss' ? 'boss' : 'run', paused: 'pause' }[s]; if (mode) music(mode); screen = s; document.body.dataset.screen = s; };
const text = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
function anim(e, frames, o) { return e.animate && !calm() ? e.animate(frames, { duration: 400, easing: 'cubic-bezier(.2,.9,.3,1.2)', ...o }) : null; }
const flash = c => { const f = $('flash'); f.style.color = c; anim(f, [{ opacity: .95 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' }); };
const hold = (t, k) => { if (!calm()) { slow = t; slowK = k; } };          // bref ralenti sur les grands moments
function roll(id, from, to, ms, sign = '') {                              // compteur qui défile
  const e = $(id), t0 = performance.now(), key = e.dataset.roll = String(t0); if (calm() || from === to) { e.textContent = sign + fmt(to); return; }
  (function f(n) { if (e.dataset.roll !== key) return; const u = Math.min(1, (n - t0) / ms); e.textContent = sign + fmt(from + (to - from) * (1 - (1 - u) ** 3)); if (sign && u < 1) play('tick', u); if (u < 1) requestAnimationFrame(f); })(t0);
}
function flyCoins(from, to, n = 7) {
  if (calm()) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'coin fly'; document.body.append(c); const x = a.x + a.width / 2 - 12, y = a.y + a.height / 2 - 12, X = b.x + b.width / 2 - 12, Y = b.y + b.height / 2 - 12, k = (Math.random() - .5) * 150;
    c.animate([{ transform: `translate(${x}px,${y}px) scale(.6)` }, { transform: `translate(${(x + X) / 2 + k}px,${(y + Y) / 2 - 30}px) scale(1.25)`, offset: .5 }, { transform: `translate(${X}px,${Y}px) scale(.5)` }], { duration: 420, delay: i * 35, easing: 'ease-in', fill: 'both' }).onfinish = () => c.remove(); }
}
const buzz = p => { if (save.vibe) navigator.vibrate?.(p); };

/* ---------- menu et atelier ---------- */
// Première nouveauté atteinte mais pas encore annoncée : une seule par partie.
const news = () => STEPS.find((s, i) => i >= save.step && s.level <= save.level);
function menu() {
  G = newRun(save.level, save.up); view.reset(save.level); go('menu'); shop();
  text('level-name', `Niveau ${save.level}`); text('boss-name', `Boss : ${bossName(save.level)}`);
  const s = news(); text('news', s ? `Nouveau : ${s.name.toLowerCase()}` : ''); $('news').hidden = !s;
  document.querySelector('meta[name=theme-color]').content = '#' + themeFor(save.level).fog.toString(16).padStart(6, '0');
}
$('shop').append(...UPGRADES.map(u => {
  const b = document.createElement('button'); b.id = 'up-' + u.id; b.append(...['b', 'small', 'span'].map(t => document.createElement(t))); b.children[0].textContent = u.name;
  b.onclick = () => {
    const l = save.up[u.id], c = u.cost(l); wake();
    if (l >= u.max || save.coins < c) return play('bad');
    const had = save.coins; save.coins -= c; save.up[u.id]++; persist(); buzz([12, 30, 25]);
    G = newRun(save.level, save.up); view.fx({ k: 'buy', id: u.id, w: save.up.weapon }); shop(); roll('coins', had, save.coins, 450); flyCoins($('coins'), b);
    play('cash'); setTimeout(() => play({ squad: 'land', weapon: 'whoosh', armor: 'shield', strike: 'jet', loot: 'coin' }[u.id] || 'power'), 230); if (u.id === 'weapon') setTimeout(() => play('slot'), 950); else setTimeout(() => play('good'), 420);
    b.classList.remove('bought'); void b.offsetWidth; b.classList.add('bought');
    const gain = document.createElement('em'); gain.textContent = { squad: '+1', damage: '+12 %', armor: '+5 %', strike: '+1', loot: '+10 %' }[u.id] || 'Nouveau'; b.append(gain); setTimeout(() => gain.remove(), 950);
  };
  return b;
}));
function shop() {
  delete $('coins').dataset.roll; text('coins', fmt(save.coins));
  for (const u of UPGRADES) {
    const l = save.up[u.id], max = l >= u.max, b = $('up-' + u.id), poor = !max && save.coins < u.cost(l), s = b.children[2];
    b.children[1].textContent = u.show(l); s.textContent = max ? 'Max' : fmt(u.cost(l));
    if (!max) { const i = document.createElement('i'); i.className = 'coin'; s.prepend(i); }
    b.classList.toggle('poor', poor); b.classList.toggle('max', max); b.classList.toggle('can', !poor && !max); b.setAttribute('aria-disabled', poor || max);
  }
}

/* ---------- partie ---------- */
function start() {
  wake(); G = newRun(save.level, save.up); view.reset(save.level); paid = false; combo = 0; go('hud');
  slow = 0; $('toast').textContent = ''; $('boss-bar').hidden = true; $('hint').classList.remove('off');
  const s = news(); text('hint', s ? s.hint : 'Glisse le doigt pour choisir ta voie');
  if (s) { save.step = STEPS.indexOf(s) + 1; persist(); toast(s.name, 'gun big', 'Nouveau'); play('good'); }
}
function toast(t, cls, top) { const s = document.createElement('span'); s.className = cls || ''; if (top) { const m = document.createElement('small'); m.textContent = top; s.append(m); } s.append(t); $('toast').replaceChildren(s); }
const bump = id => anim($(id), [{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-4deg)' }, { transform: 'scale(1)' }]);
function weapon(name) { play('whoosh'); setTimeout(() => play('slot'), 880); toast(name, 'gun big', 'Nouvelle arme'); flash('#ffb03a'); buzz([20, 40, 60]); setTimeout(() => bump('gun-name'), 900); }
function events() {
  for (const e of G.fx) {
    view.fx(e);
    if (e.k === 'shot') play('shot' + e.w);
    if (e.k === 'zdie') play(e.big ? 'bigdie' : 'zdie', e.x);
    if (e.k === 'sdie') { play('sdie', e.x); buzz(Math.min(60, 12 * e.n)); }
    if (e.k === 'gate') {
      if (e.gun) weapon(e.text); else { play(e.good ? (e.kind === 'dmg' || e.kind === 'rate' ? 'power' : 'good') : 'bad'); toast(e.text, !e.good ? 'bad' : e.kind === 'dmg' || e.kind === 'rate' ? 'gun' : ''); flash(!e.good ? '#ff2438' : e.kind === 'add' || e.kind === 'mul' ? '#4f9dff' : '#ff9a1e'); buzz(e.good ? 20 : [40, 30, 60]); if (e.d > 0) for (let i = 0; i < Math.min(8, e.d); i++) setTimeout(() => play('land'), 380 + i * 60);  }
    }
    if ((e.k === 'gate' && e.good) || e.k === 'loot') { const n = combo++; for (let i = 0; i < 3; i++) setTimeout(() => play('tick', 0, .8 + Math.min(n, 8) * .07 + i * .16), 400 + i * 90); } if (e.k === 'gate' && !e.good) combo = 0;
    if (e.k === 'loot') { if (e.gun) weapon(e.text); else { play('power'); toast(e.text, e.n ? '' : 'gun'); flash('#ffc61a'); } buzz(35); }
    if (e.k === 'item') { play({ rage: 'rage', shield: 'shield', cash: 'coin' }[e.kind] || 'power'); toast(e.text, e.kind === 'rage' ? 'bad' : e.kind === 'cash' ? 'gun' : ''); flash({ rage: '#ff3d1e', shield: '#57b6ff', cash: '#ffc61a' }[e.kind] || '#fff'); buzz(25); if (e.kind === 'strike') bump('strike'); if (e.kind === 'cash') bump('run-coins'); }
    if (e.k === 'reveal') play(e.good ? 'slot' : 'bad', e.x);
    if (e.k === 'strike') { play('jet'); }
    if (e.k === 'boom' && e.r > 1) play('boom', e.x);
    if (e.k === 'slam' || e.k === 'crash') { play(e.k === 'crash' && e.style === 'ice' ? 'ice' : e.k, e.x); buzz(70); }
    if (e.k === 'splat') play({ ice: 'ice', fire: 'boom', candy: 'boom' }[e.style] || 'splat', e.x);
    if ('guard wind beam roll jump blink drain'.includes(e.k)) play(e.k, e.x);
    if (e.k === 'boss') { music('boss'); play('cry' + G.boss.cry[0], 0, G.boss.cry[1] * (G.boss.big ? .88 : 1)); buzz([80, 60, 80]); $('boss-bar').hidden = false; text('boss-label', bossName(G.level)); text('boss-hint', G.boss.hint); $('boss-hint').style.opacity = 1; }
    if (e.k === 'bossdie') { play('boom', e.x); play('bigdie', e.x, .7); music('off'); setTimeout(() => play('won'), 450); flash('#ffe08a'); hold(.45, .45); buzz([60, 40, 160]); }
    if (e.k === 'lost') { music('off'); play('lost'); buzz(200); }
  }
  G.fx.length = 0;
}
function hud() {
  text('run-coins', fmt(G.coins)); text('gun-name', WEAPONS[G.weapon].name);
  text('track-text', G.phase === 'run' ? `Niveau ${G.level}` : 'Boss'); $('track-fill').style.transform = `scaleX(${Math.min(1, G.dist / G.length)})`;
  text('strike-n', String(G.strikes)); $('strike').disabled = !G.strikes || G.strikeCd > 0 || G.phase === 'won' || G.phase === 'lost';
  const up = (a, b) => Math.round((a / b - 1) * 100), dm = up(G.dmgMul, G.base.dmg), rt = up(G.rateMul, G.base.rate);
  const b = [dm > 0 && ['power', `Dégâts +${dm} %`], rt > 0 && ['power', `Cadence +${rt} %`], G.rage > 0 && ['rage', `Rage ${Math.ceil(G.rage)} s`], G.shield > 0 && ['shield', `Bouclier ${Math.ceil(G.shield)} s`]].filter(Boolean), key = b.join();
  if ($('boosts').dataset.k !== key) { $('boosts').dataset.k = key; $('boosts').replaceChildren(...b.map(([c, t]) => { const e = document.createElement('em'); e.className = c; e.textContent = t; if (!($('boosts').dataset.seen || '').includes(t.replace(/\d+ s/, ''))) anim(e, [{ transform: 'scale(0)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }]); return e; })); $('boosts').dataset.seen = key; }
  if (G.boss) { $('boss-fill').style.transform = `scaleX(${Math.max(0, G.boss.hp / G.boss.max)})`; if (G.boss.t > 6) $('boss-hint').style.opacity = 0; }
  else if (G.phase !== 'boss') $('boss-bar').hidden = true;
}
function bank() {                                   // les pièces sont versées dès la fin, avant l'écran de résultat
  if (paid) return; paid = true;
  save.coins += Math.floor(G.coins) + G.reward; if (G.phase === 'won') save.level++; save.seen = true; if (!save.light) save.ratio = view.ratio; persist();
}
function finish() {
  const won = G.phase === 'won', row = (a, b) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; };
  $('end').className = 'screen modal ' + (won ? 'won' : 'lost');
  text('end-title', won ? 'Pont libéré' : 'Escouade perdue');
  text('end-text', won ? `Il restait ${G.n} soldat${G.n > 1 ? 's' : ''} debout.` : 'Tu gardes tes pièces : renforce-toi et recommence.');
  $('end-rows').replaceChildren(row('Zombies abattus', fmt(G.kills)), row('Pièces ramassées', fmt(G.coins)), ...(won ? [row('Prime du boss', fmt(G.reward))] : []), row('Total', '+' + fmt(Math.floor(G.coins) + G.reward)));
  text('end-go', won ? 'Continuer' : 'Améliorer'); go('end');
  const sum = $('end-rows').lastChild.lastChild; sum.id = 'end-sum'; const rows = [...$('end-rows').children]; rows.forEach((d, i) => anim(d, [{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], { delay: 260 + i * 130, duration: 300, fill: 'backwards' }));
  anim($('end-title'), [{ opacity: 0, transform: 'scale(2.4) rotate(-7deg)' }, { opacity: 1, transform: 'scale(.94) rotate(1deg)', offset: .7 }, { transform: 'none' }], { duration: 480 });
  const tot = Math.floor(G.coins) + G.reward; sum.textContent = '+0'; setTimeout(() => { if (screen === 'end') { roll('end-sum', 0, tot, 900, '+'); setTimeout(() => { bump('end-sum'); play('coin'); }, calm() ? 0 : 920); } }, calm() ? 0 : 320 + rows.length * 130);
}

/* ---------- commandes ---------- */
const cv = $('game'), keys = new Set(); let drag = null, slid = 0;
// Le dernier doigt posé commande, où qu'il soit sur l'écran ; un doigt oublié ou un geste interrompu ne bloque jamais l'escouade.
const grab = e => { drag = { id: e.pointerId, x: e.clientX, from: G.tx, far: 0 }; };
addEventListener('pointerdown', e => { if (screen !== 'hud' || e.target.closest?.('#pause')) return; wake(); grab(e); });
addEventListener('pointermove', e => {
  if (screen !== 'hud' || (e.pointerType === 'mouse' && !e.buttons)) return;
  if (!drag) grab(e); if (drag.id !== e.pointerId) return;
  const unit = ROAD * 2 / Math.min(cv.clientWidth, cv.clientHeight * .7);
  drag.far = Math.max(drag.far, Math.abs(e.clientX - drag.x)); if (drag.far > 14) slid = performance.now();
  if (e.target.closest?.('#strike') && drag.far <= 14) return;             // un simple appui sur Frappe ne déplace pas l'escouade
  G.tx = Math.max(-ROAD, Math.min(ROAD, drag.from + (e.clientX - drag.x) * unit * 1.25));
  if (Math.abs(G.tx) === ROAD) { drag.from = G.tx; drag.x = e.clientX; }   // le doigt reprend tout de suite dans l'autre sens
  if (drag.far > 12) $('hint').classList.add('off');
});
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (drag?.id === e.pointerId) drag = null; });
// iPhone : ni zoom à deux doigts, ni double appui, ni défilement de la page, même quand touch-action est ignoré.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
cv.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('.card')) stop(e); }, hard);
let tapped = 0; document.addEventListener('touchend', e => { const n = e.timeStamp; if (n - tapped < 350 && !e.target.closest?.('button,label,input,a')) stop(e); tapped = n; }, hard);
// Si la page est quand même agrandie, on la remet à sa taille.
const vp = document.querySelector('meta[name=viewport]'), size = vp.content;
window.visualViewport?.addEventListener('resize', () => { if (visualViewport.scale > 1.01) { vp.content = size.replace('initial-scale=1,', 'initial-scale=1.0001,'); requestAnimationFrame(() => { vp.content = size; scrollTo(0, 0); }); } });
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
addEventListener('pointerup', wake); document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !b.id.startsWith('up-') && b.id !== 'strike') play('click'); });
document.addEventListener('contextmenu', e => e.preventDefault());

$('play').onclick = start; $('pause').onclick = pause; $('resume').onclick = resume; $('strike').onclick = e => { if (performance.now() - slid > 250) doStrike(); e.currentTarget.blur(); };
$('quit').onclick = () => { bank(); menu(); }; $('end-go').onclick = () => { wake(); menu(); };
$('open-settings').onclick = () => { $('set-sound').checked = save.sound; $('set-music').checked = save.music; $('set-vibe').checked = save.vibe; $('set-rich').checked = view.quality !== 'légère'; text('wipe', 'Effacer ma progression'); delete $('wipe').dataset.sure; go('settings'); };
$('close-settings').onclick = menu;
$('set-music').onchange = e => { save.music = e.target.checked; persist(); wake(); };
$('set-sound').onchange = e => { save.sound = e.target.checked; persist(); if (save.sound) { wake(); play('good'); } };
$('set-vibe').onchange = e => { save.vibe = e.target.checked; persist(); buzz(40); };
$('set-rich').onchange = e => { save.light = !e.target.checked; persist(); save.ratio = 0; persist(); view.setQuality(save.light ? 'légère' : 'haute'); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); menu(); } };

if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });

/* ---------- boucle ---------- */
// Le jeu avance d'exactement une image à chaque affichage, avec une durée lissée : pas d'à-coups entre deux images.
let pace = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.min(.1, (now - last) / 1000 || 0); last = now;
  pace += (Math.min(raw, 1 / 24) - pace) * (Math.abs(raw - pace) > .012 ? .5 : .12); const dt = pace;
  if (screen === 'hud') {
    const dir = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('q') || keys.has('a') ? 1 : 0);
    if (dir) { G.tx = Math.max(-ROAD, Math.min(ROAD, G.tx + dir * 13 * dt)); $('hint').classList.add('off'); }
    slow = Math.max(0, slow - dt); const d = dt * (slow > 0 ? slowK : 1), n = Math.ceil(d / .02); for (let i = 0; i < n; i++) step(G, d / n);
    if (G.t > 5) $('hint').classList.add('off');
    if (G.phase === 'won' || G.phase === 'lost') { bank(); if (G.endT > (G.phase === 'won' ? 3 : 1.4)) finish(); }
    events(); hud(); if (G.phase === 'run' || G.phase === 'boss') groans(G.zombies); view.watch(raw);
  }
  view.draw(G, screen === 'paused' ? 0 : dt, screen === 'menu' || screen === 'settings');
}
if (/[?&]debug/.test(location.search)) window.jeu = { get G() { return G; }, save, view, start, menu };
view.setQuality(save.light ? 'légère' : 'haute', save.ratio); menu(); view.warm(G); requestAnimationFrame(frame);
Promise.all(['84px Bungee', '800 44px "Barlow Condensed"'].map(f => document.fonts.load(f, '0dégâts×'))).then(() => view.repaintText()).catch(() => { });
