import { MORCEAUX, SCENES } from './morceaux.js';
import { build } from './partition.js';
import { LIEUX, scene, croco, chocolat } from './scene.js';
import * as P from './piste.js';
import * as A from './audio.js';
import { save, persist, wipe } from './save.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const RATES = [1, 1.15, 1.3], rate = l => l < 3 ? RATES[l] : 1.3 + (l - 2) * .1, CHANCES = 2, PER = 4, OPEN = 2;   // vitesses des bis, reprises par partie, morceaux par lieu, morceaux ouverts d'avance dans chaque lieu
const lieu = i => LIEUX[SCENES[Math.floor(i / PER)]], done = i => save.titres[MORCEAUX[i].id]?.v || 0, open = i => { const a = i - i % PER; return i % PER < [0, 1, 2, 3].filter(k => done(a + k)).length + OPEN; };
const star = (on, extra = '') => `<svg viewBox="0 0 100 100" ${extra} aria-hidden="true"><path d="M50 8l12.500 27.500l30 3.500l-22 20.500l6 29.500L50 74.500L23.500 89l6-29.500L7.500 39l30-3.500Z" fill="${on ? '#ffc928' : '#e6d6c2'}" stroke="#2b1216" stroke-width="6" stroke-linejoin="round"/></svg>`;
const fr = n => n.toLocaleString('fr-FR');

/* ---------- la boîte de chocolats ---------- */
const PAPER = `<svg viewBox="0 0 100 100"><path d="${[...Array(48)].map((_, i) => { const a = i / 48 * Math.PI * 2, r = i % 2 ? 43 : 48; return `${i ? 'L' : 'M'}${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`; }).join('')}Z" fill="#fffaf0" stroke="#2b1216" stroke-width="2.500" stroke-linejoin="round"/><circle cx="50" cy="50" r="35" fill="#e6d0b4"/><path d="${[...Array(24)].map((_, i) => { const a = i / 24 * Math.PI * 2; return `M${(50 + Math.cos(a) * 35).toFixed(1)} ${(50 + Math.sin(a) * 35).toFixed(1)}L${(50 + Math.cos(a) * 43).toFixed(1)} ${(50 + Math.sin(a) * 43).toFixed(1)}`; }).join('')}" stroke="#c9ab86" stroke-width="2"/></svg>`;
const watch = new IntersectionObserver(es => es.forEach(e => { if (e.intersectionRatio > .4) up(e.target.firstChild, 8); else if (!e.isIntersecting) up(e.target.firstChild, 0); }), { threshold: [0, .45] });
function up(s, n) { s.querySelectorAll('.pop').forEach((p, i) => { p.style.transitionDelay = i < n && n === 8 ? i * .05 + 's' : ''; p.classList.toggle('up', i < n); }); }
const current = () => { const i = MORCEAUX.findIndex((_, k) => !done(k)); return i < 0 ? 0 : i; };
const rang = () => { save.level = MORCEAUX.findIndex((_, k) => !done(k)) + 1 || MORCEAUX.length; };
function menu() {
  if (Object.keys(save.titres).length) { rang(); persist(); }
  stop(); $('jeu').hidden = true; $('boite').hidden = false; document.title = 'Croque-Notes'; $('vedette').innerHTML = croco('#ffc928', '#d99a1e'); const c = current();
  $('go').innerHTML = `${Object.keys(save.titres).length ? 'Continuer' : 'Jouer'}<small>${MORCEAUX[c].name}</small>`; $('go').onclick = () => choose(c);
  $('programme').innerHTML = SCENES.map((s, k) => `<section class="lieu" style="background:${LIEUX[s].lane}"><div class="bandeau"><div class="scene" style="background:${LIEUX[s].sky}">${scene(LIEUX[s]).replace(/<span class="pianiste">[\s\S]*$/, '')}</div><h2>${LIEUX[s].name}</h2></div><ul>${MORCEAUX.slice(k * PER, k * PER + PER).map((m, j) => { const i = k * PER + j, v = done(i), o = open(i); return `<li><button class="choco" data-i="${i}" ${o ? '' : 'disabled'} aria-label="${m.name}, ${m.by}${o ? `, ${Math.min(3, v)} étoiles sur 3` : ', pas encore ouvert'}"><span class="caissette">${PAPER}${chocolat(i).replace('<svg', '<svg class="bon"')}</span><b>${m.name}</b><span>${m.by}</span><i>${o ? [0, 1, 2].map(n => star(v > n)).join('') : ''}</i></button></li>`; }).join('')}</ul></section>`).join('');
  $('programme').querySelectorAll('.bandeau').forEach(b => watch.observe(b)); $('programme').querySelectorAll('.choco').forEach(b => { b.onclick = () => choose(+b.dataset.i); });
}
function choose(i) { A.wake(); A.play(i % 2 ? 'croque1' : 'croque2', .8); begin(i, 0); }

/* ---------- une partie ---------- */
let G = null, mode = 'menu', raf = 0, last = 0, base = 0, now = 0, ptr = new Map(), down = [0, 0, 0, 0], view = {}, pops = [], hands = [], jaw, hat, waiting = false;
function begin(i, lvl) {
  const m = MORCEAUX[i], song = build(m, rate(lvl)); let gap = 9; for (let k = 1; k < song.tiles.length; k++) { const d = song.tiles[k].t - song.tiles[k - 1].t; if (d > .01) gap = Math.min(gap, d); }
  song.tiles.forEach(t => { t.hit = null; t.off = null; });
  G = { i, m, lvl, song, tiles: song.tiles, gap, from: 0, next: 0, bi: 0, score: 0, combo: 0, best: 0, parfait: 0, left: CHANCES, raised: 0, label: 'Joue !' };
  const l = lieu(i), c = $('ciel'); c.innerHTML = scene(l); c.style.background = l.sky; c.style.setProperty('--beat', song.beat * (song.beat < .45 ? 2 : 1) + 's'); pops = [...c.querySelectorAll('.pop')]; hands = [c.querySelector('.main.g'), c.querySelector('.main.d')]; jaw = c.querySelector('.croco .machoire'); hat = c.querySelector('.croco .canotier');
  $('boite').hidden = true; $('jeu').hidden = false; $('fiche').hidden = true; document.title = m.name + ' · Croque-Notes'; P.clear(); layout(); hud();
  $('titre').querySelector('h2').textContent = m.name; $('titre').querySelector('p').textContent = m.by; $('aide').textContent = i === 0 && !done(0) ? 'Touche les chocolats sur les pointillés. Garde le doigt appuyé sur les longues barres.' : '';
  const v = Math.min(done(i), 2); $('vitesses').innerHTML = v ? [0, 1, 2].filter(k => k <= v).concat(lvl > 2 ? [lvl] : []).map(k => `<button data-l="${k}" aria-pressed="${k === lvl}">×${rate(k).toLocaleString('fr-FR')}</button>`).join('') : ''; $('vitesses').querySelectorAll('button').forEach(b => { b.onclick = () => begin(i, +b.dataset.l); });
  $('titre').classList.remove('parti'); c.offsetWidth; arm(0, 'Joue !'); raise();
}
function layout() {
  if (!G) return; const W = $('jeu').clientWidth, H = $('jeu').clientHeight, wide = W > H * 1.1, safe = parseFloat(getComputedStyle(document.querySelector('#jeu header')).paddingTop) || 8;
  const pw = wide ? Math.min(W * .5, H * .95) : Math.min(W, H * .72), x = wide ? W - pw : (W - pw) / 2, sh = wide ? H - 14 : Math.round(safe + Math.max(150, Math.min(H * .25, 290))), top = wide ? 0 : sh + 14, sw = wide ? W - pw : W;
  const c = $('ciel'); c.style.height = sh + 'px'; c.style.width = sw + 'px'; const inner = Math.min(sh - safe - 8, sw * .62); pops.forEach((p, k) => { p.style.height = Math.round(inner * lieu(G.i).set[k][2] / 100 * (p.classList.contains('fil') ? 1.15 : 1)) + 'px'; if (p.classList.contains('fil')) p.style.top = (p.classList.contains('lune') ? safe : 0) + 'px'; }); c.querySelector('.pianiste').style.height = Math.round(inner * .8) + 'px';
  $('rampe').style.cssText = `top:${sh}px;width:${sw}px`; document.querySelector('#jeu header').style.width = sw + 'px'; const v = $('piste'); v.style.left = x + 'px'; v.style.top = top + 'px'; $('score').style.cssText = `left:${x}px;width:${pw}px;top:${top + 10 + (wide ? safe : 0)}px`; Object.assign($('titre').style, { left: x + 'px', width: pw + 'px', top: top + 'px' });
  P.fit(pw, H - top, G.gap, lieu(G.i)); if (mode !== 'joue') run();
}
/** Fige la piste sur la touche k : la musique repart quand on la touche. */
function arm(k, label) { mode = 'pret'; A.hush(); G.next = k; G.label = label; now = G.tiles[k].t; for (let j = k; j < G.tiles.length; j++) { G.tiles[j].hit = G.tiles[j].off = null; G.tiles[j].bad = false; } G.from = Math.max(0, k - 6); G.bi = G.song.back.findIndex(e => e.t >= now - .002); if (G.bi < 0) G.bi = G.song.back.length; ptr.clear(); down = [0, 0, 0, 0]; $('ciel').classList.remove('joue'); view.wrong = null; run(); }
function launch() { base = performance.now() / 1000 - now; mode = 'joue'; $('titre').classList.add('parti'); $('ciel').classList.add('joue'); }
const progress = () => G.tiles.filter(t => t.hit != null).length / G.tiles.length;
function hud() { $('score').textContent = G.score ? fr(G.score) : ''; $('rampe').firstChild.style.transform = `scaleX(${G ? progress() : 0})`; }
/** Un élément du décor de plus à chaque huitième du morceau. Au bis, tout l'orchestre est déjà là. */
function raise() { const n = G.lvl ? 8 : 1 + Math.round(7 * progress()); if (n <= G.raised) return; pops.forEach((p, k) => { p.style.transitionDelay = G.lvl && !G.raised ? k * .06 + 's' : ''; if (k < n) p.classList.add('up'); }); G.raised = n; }
const playing = L => G.raised >= lieu(G.i).quand[L];

function frame(ts) {
  raf = 0; const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
  if (mode === 'joue') {
    now = performance.now() / 1000 - base; const ck = A.clock(), lag = A.lag(), B = G.song.back;
    if (ck != null) { const off = ck - now - lag; while (G.bi < B.length && B[G.bi].t < now + lag + .16) { const e = B[G.bi++]; if (!playing(e.L) || e.t < now - .1) continue; e.k === 'coup' ? A.drum(e.p, e.v, off + e.t) : A.note(e.k, e.p, { vol: e.v, when: off + e.t, dur: e.d, tail: .06, pan: { tuba: -.35, accordeon: .3, clarinette: .4, synthe: .4 }[e.k] || 0 }); } }
    const late = Math.min(.4, Math.max(.21, P.TH * .9 / P.speed));
    for (let k = G.from; k < G.tiles.length; k++) { const t = G.tiles[k]; if (t.t > now) break; if (t.hit == null && now - t.t > late) { fault(t); break; } if (t.hold && t.hit != null && t.off == null) { if (now >= t.t + t.hold) finish(t, true); else if (Math.random() < .25) P.crumbs(t.lane, P.LINE, 1); } }
    while (G.from < G.tiles.length && now - G.tiles[G.from].t - G.tiles[G.from].hold > 1.2 && G.tiles[G.from].hit != null) G.from++;
    if (mode === 'joue' && now > G.song.end + .15 && G.tiles.at(-1).hit != null) win();
  }
  P.draw({ now, tiles: G.tiles, from: G.from, down, flash: Math.floor(ts / 110), next: G.next, label: mode === 'pret' ? G.label : '', pulse: ts / 1000, wrong: view.wrong }, dt);
  if (mode === 'joue' || mode === 'pret' || mode === 'rate' || P.busy()) run();
}
function run() { if (!raf && G && !$('jeu').hidden) raf = requestAnimationFrame(frame); }
function stop() { cancelAnimationFrame(raf); raf = 0; if (mode !== 'menu') A.hush(); mode = 'menu'; }

/* ---------- toucher ---------- */
async function press(lane, id) {
  if (!G) return; A.wake();
  if (mode === 'pret') {
    const t = G.tiles[G.next], mate = G.tiles[G.next + 1], twin = mate?.t === t.t; if (lane !== t.lane && !(twin && lane === mate.lane)) return; down[lane]++; ptr.set(id, { lane }); if (waiting) return; waiting = true; const g = G;
    for (let k = 0; k < 20 && A.clock() == null; k++) await new Promise(ok => setTimeout(ok, 20)); waiting = false; if (G !== g || mode !== 'pret') return; launch(); hit(t, ptr.get(id)); if (twin) hit(mate); return;
  }
  if (mode !== 'joue') return; now = performance.now() / 1000 - base; down[lane]++; const p = { lane }; ptr.set(id, p);
  let t = null; for (let k = G.from; k < G.tiles.length; k++) { const q = G.tiles[k]; if ((q.t - now) * P.speed > P.LINE) break; if (q.lane === lane && q.hit == null) { t = q; break; } }
  if (!t) { const prev = G.tiles.filter(q => q.lane === lane && q.hit != null && now - q.t - q.hold < .4).at(-1); if (!prev) fault(null, lane); return; }
  if (t.t - now > .46) return;                           // trop tôt : sans effet
  hit(t, p);
}
function release(id) { const p = ptr.get(id); if (!p) return; ptr.delete(id); down[p.lane] = Math.max(0, down[p.lane] - 1); const t = p.tile; if (mode === 'joue' && t && t.off == null) { now = performance.now() / 1000 - base; if (now < t.t + t.hold - .16) { p.mute?.(); finish(t, false); } else finish(t, true); } }
function hit(t, p) {
  const e = now - t.t, d = Math.abs(e), q = d < .075 ? 2 : d < .15 ? 1 : 0; t.hit = now; G.combo = q === 2 ? G.combo + 1 : 0; if (q === 2) { G.parfait++; G.best = Math.max(G.best, G.combo); } G.score += [40, 70, 100][q] + Math.min(50, G.combo);
  // Un peu en avance : la note attend son temps, la musique reste en place
  const ck = A.clock(), when = ck == null ? 0 : ck + Math.max(0, Math.min(.11, -e) - A.lag()); let mute; for (const n of t.notes) for (const [k, v] of n.k ? [[n.k, 1]] : G.m.voix || [['piano', 1.05]]) { const stop = A.note(k, n.p, { vol: v * (t.duo ? .67 : 1), when: when + n.dt, dur: Math.max(n.k ? .2 : .35, n.d * 1.05), tail: .1, solo: true }), old = mute; mute = stop ? () => { old?.(); stop(); } : old; }
  if (t.hold && p) { p.tile = t; p.mute = mute; } else if (t.hold) t.off = t.t + t.hold;
  P.crumbs(t.lane, P.LINE + e * P.speed, q === 2 ? 9 : 5); if (q === 2) P.ring(t.lane); P.word(t.lane, q === 2 ? (G.combo > 2 ? `Parfait ×${G.combo}` : 'Parfait') : q ? 'Super' : 'Bien', q === 2);
  if (!calm) { hands[t.lane < 2 ? 0 : 1]?.animate([{ transform: 'none' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(3px)' }, { transform: 'none' }], 170); jaw?.animate([{ transform: 'none' }, { transform: 'translateY(9px) scaleY(1.15)' }, { transform: 'none' }], 170); if (q === 2 && G.combo % 10 === 0) hat?.animate([{ transform: 'none' }, { transform: 'translateY(-26px) rotate(14deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
  hud(); raise();
}
function finish(t, full) { t.off = Math.min(now, t.t + t.hold); G.score += Math.round(60 * Math.max(0, (t.off - t.t) / t.hold)) + (full ? 20 : 0); if (full) { P.ring(t.lane); } hud(); }
const cv = $('piste'), laneAt = e => { const r = cv.getBoundingClientRect(); return Math.max(0, Math.min(3, Math.floor((e.clientX - r.left) / r.width * 4))); };
cv.addEventListener('pointerdown', e => { e.preventDefault(); if (e.button > 0) return; cv.setPointerCapture?.(e.pointerId); press(laneAt(e), e.pointerId); });
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(k, e => release(e.pointerId));
for (const k of ['touchstart', 'touchmove', 'contextmenu', 'gesturestart', 'dblclick']) $('jeu').addEventListener(k, e => { if (e.target === cv || k === 'gesturestart' || k === 'dblclick') e.preventDefault(); }, { passive: false });
const KEYS = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 };
addEventListener('keydown', e => { if ($('jeu').hidden || e.repeat) return; if (e.code in KEYS) press(KEYS[e.code], e.code); else if (e.code === 'Space' && mode === 'pret' && e.target.tagName !== 'BUTTON') { const l = G.tiles[G.next].lane; press(l, 'Space'); } else if (e.code === 'Escape' && mode === 'joue') halt(); });
addEventListener('keyup', e => release(e.code));

/* ---------- raté, pause, bravo ---------- */
function sheet(title, text, stars, buttons) {
  const f = $('fiche'); $('etoiles').innerHTML = stars; f.children[1].textContent = title; f.children[2].textContent = text; const c = $('choix'); c.innerHTML = ''; let two = null;
  buttons.forEach(([t, fn], k) => { const b = document.createElement('button'); b.className = k ? 'autre' : 'grand'; b.textContent = t; b.onclick = () => { A.wake(); f.hidden = true; fn(); }; if (k && buttons.length > 2) { if (!two) { two = document.createElement('div'); two.className = 'duo'; c.append(two); } two.append(b); } else c.append(b); });
  f.hidden = true; f.offsetWidth; f.hidden = false; c.querySelector('button').focus({ preventScroll: true });
}
function fault(t, lane = null) {
  const g = G, pct = Math.round(progress() * 100); mode = 'rate'; A.hush(); A.play('aie', .9); $('ciel').classList.remove('joue'); view.wrong = lane; if (t) t.bad = true; const at = t ? t.i : Math.max(G.from, G.tiles.findIndex(q => q.hit == null)); G.combo = 0; ptr.clear(); down = [0, 0, 0, 0]; run();
  if (!calm) { cv.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], 320); $('ciel').querySelector('.croco .tete').animate([{ transform: 'none' }, { transform: 'rotate(-9deg) translateY(12px)' }, { transform: 'rotate(7deg) translateY(12px)' }, { transform: 'none' }], 900); hat?.animate([{ transform: 'none' }, { transform: 'translateY(-46px) rotate(-40deg)' }, { transform: 'none' }], { duration: 900, easing: 'ease-out' }); }
  setTimeout(() => {
    if (G !== g || mode !== 'rate') return; mode = 'fiche'; const bar = G.tiles[at].bar, from = G.tiles.findIndex(q => q.bar === bar), again = [['Recommencer', () => begin(g.i, g.lvl)], ['La boîte', menu]];
    sheet(t ? 'Un chocolat oublié !' : 'Croqué dans le vide !', `Tu en étais à ${pct} % du morceau.`, '', G.left ? [[`Reprendre ici (encore ${G.left})`, () => { G.left--; arm(from, 'Joue !'); hud(); }], ...again] : again);
  }, 1000);
}
function halt() { if (mode !== 'joue') return; const g = G; mode = 'fiche'; A.hush(); $('ciel').classList.remove('joue'); const k = Math.max(0, G.tiles.findIndex(t => t.hit == null)); sheet('Pause', G.m.name, '', [['Continuer', () => G.tiles[k].hit == null ? arm(k, 'Joue !') : begin(g.i, g.lvl)], ['Recommencer', () => begin(g.i, g.lvl)], ['La boîte', menu]]); }
const ENDS = ['Quel régal !', 'Croquant à souhait !', 'Bravo, maestro !', 'La salle en redemande !'];
function win() {
  mode = 'fin'; const g = G, m = G.m, old = save.titres[m.id] || { v: 0, b: 0 }, record = G.score > old.b, v = Math.max(old.v, G.lvl + 1); save.titres[m.id] = { v, b: Math.max(old.b, G.score) }; rang(); persist();
  $('ciel').classList.add('joue'); up($('ciel'), 8); A.play('bravo', 1.6); A.play('rot', .8, 1, 1.1); P.confetti(calm ? 0 : 90); run(); if (!calm) { pops.forEach((p, k) => p.firstChild.animate([{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 420, delay: k * 60, iterations: 3 })); setTimeout(() => { if (G === g) { P.confetti(60); run(); } }, 700); }
  const nx = [...MORCEAUX.keys()].map(k => (g.i + 1 + k) % MORCEAUX.length).find(k => open(k) && !done(k)) ?? (g.i + 1) % MORCEAUX.length, pct = Math.round(G.parfait / G.tiles.length * 100);
  setTimeout(() => { if (G !== g || mode !== 'fin') return; const s = Math.min(3, v); sheet(MORCEAUX.every((_, k) => done(k)) && !old.v ? 'Boîte terminée !' : ENDS[(g.i + g.lvl) % ENDS.length], `${fr(g.score)} points${record && old.b ? ', ton record' : ''}. ${pct} % de touches parfaites.`, [0, 1, 2].map(k => star(k < s, k < s ? `class="gagne" style="--i:${k}"` : '')).join(''), [[`Suivant : ${MORCEAUX[nx].name}`, () => begin(nx, 0)], [`Bis, ×${rate(g.lvl + 1).toLocaleString('fr-FR')}`, () => begin(g.i, g.lvl + 1)], ['La boîte', menu]]); }, 1200);
}

/* ---------- réglages et page ---------- */
$('pause').onclick = halt; $('menu').onclick = menu;
$('open-settings').onclick = () => { $('set-sound').checked = save.sound; $('settings').showModal(); };
$('close').onclick = () => $('settings').close(); $('settings').onclick = e => { if (e.target === $('settings')) $('settings').close(); };
$('set-sound').onchange = e => { save.sound = e.target.checked; persist(); A.wake(); A.volume(); if (save.sound) A.note('piano', 72, { solo: true }); };
let sure; $('wipe').onclick = e => { const b = e.target; if (!sure) { b.textContent = 'Toucher encore pour tout effacer'; sure = setTimeout(() => { sure = 0; b.textContent = 'Effacer ma progression'; }, 3500); return; } clearTimeout(sure); sure = 0; b.textContent = 'Effacer ma progression'; wipe(); $('settings').close(); menu(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { halt(); A.sleep(); } else if (mode !== 'menu') A.wake(); });
addEventListener('resize', () => { if (mode === 'joue') halt(); layout(); });
document.fonts?.load('20px Caprasimo').catch(() => { });
menu(); if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
export const essai = () => ({ mode, now: mode === 'joue' ? performance.now() / 1000 - base : now, tiles: G?.tiles, next: G?.next, score: G?.score, raised: G?.raised });   // pour tools/robot.mjs
