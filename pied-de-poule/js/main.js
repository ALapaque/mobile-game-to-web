import { camera, project, shot, kick, step, relay, newAction, mateOf, R } from './regles.js';
import { action, teamOf, placeOf, cupName, PLACES, TEAMS, JERSEYS, BALLS, PAY, SHOTS, WIN } from './matchs.js';
import { createView } from './vue.js';
import { houndstooth, ballSkin } from './poules.js';
import { state } from './forme.js';
import { save, persist, wipe } from './save.js';
import { play, wake, sleep, music } from './audio.js';

const $ = id => document.getElementById(id), fmt = n => Math.floor(n).toLocaleString('fr-FR'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null)); return e; }, corn = () => el('i', 'corn');
const buzz = p => { if (save.vibe) navigator.vibrate?.(p); }, one = s => s.replace(/^Les /, '');
{ const c = document.createElement('canvas'); c.width = c.height = 32; houndstooth(c.getContext('2d'), 32, 32, '#1d1b22', '#fffaf0', 8); document.documentElement.style.setProperty('--pdp', `url(${c.toDataURL()})`); }

let view, scr = 'menu', G = null, last = 0, S = null, cam = null, trace = null, ghost = 0, preview = null, tab = 'j';
const jerseyOf = id => JERSEYS.find(j => j.id === id);
const ink = $('trait').getContext('2d');

function show(s) { scr = s; document.body.dataset.screen = s; }
function menu() {
  G = S = null; show('menu'); music('menu'); const n = save.level, t = teamOf(n); view.reset(); view.setPlace(PLACES[placeOf(n)]); view.setTeam(t); view.raise(99, true); view.wear(jerseyOf(save.jersey), save.ball);
  $('cup').textContent = cupName(n); $('rival').textContent = `contre ${t.name.replace('Les', 'les')}`; $('match-n').textContent = n; $('best').textContent = save.best ? `Record : ${save.best}` : 'Sans fin'; coins();
}
function coins() { document.querySelectorAll('[data-coins]').forEach(e => { e.textContent = fmt(save.coins); }); }

/* ---------- match ---------- */
function start(free) {
  wake(); play('click'); const n = save.level; G = { free, n: free ? 1 + Math.floor(Math.random() * 900) : n, i: 0, goals: 0, miss: 0, res: [], pay: 0, corn: 0, top: 0, run: 0, wait: 0, phase: 'place' };
  view.reset(); view.setPlace(PLACES[free ? G.n % 4 : placeOf(n)]); view.raise(0, true); view.setTeam(free ? TEAMS[G.n % 8] : teamOf(n)); view.V.cam = null; show('hud'); $('toast').replaceChildren(); next(true); play('start'); setTimeout(() => play((free ? TEAMS[G?.n % 8] : teamOf(n))?.id), 700); music('match');
  toast(free ? 'Tirs au but' : one(teamOf(n).name), '', free ? 'Trois ratés et c’est fini' : `Marque ${WIN} buts sur ${SHOTS} tirs`); setTimeout(() => G && raise(), 350);
}
const raise = () => { const n = view.count(), k = G.free ? Math.min(n, 1 + G.goals) : 1 + Math.round((n - 1) * Math.min(1, G.goals / SHOTS)); view.raise(k); };
function next(cut) {
  if (G.free) view.setTeam(TEAMS[(Math.floor(G.i / 4) + G.n) % 8]); const a = action(G.n, G.i, G.free ? G.i : null); S = newAction(a); G.ev = 0; aim(cut); hud();
}
function aim(cut) { cam = camera(S.from, view.aspect, mateOf(S)); view.aimCam(cam, cut); G.phase = 'place'; G.run = 0; trace = null; ghost = 0; }
const TIPS = { gardien: 'Trace ta frappe jusqu’au but. Plus tu vas vite, plus ça file !', mur: 'Contourne le mur : le ballon suit ton trait', passe: 'Trace d’abord la passe jusqu’à ta coéquipière', tir2: 'À elle de tirer : trace la frappe !', bache: 'Vise un trou de la nappe' };
const tipKey = () => S.step ? 'tir2' : S.a.kind === 'vide' ? 'gardien' : S.a.kind;
function hud() {
  const s = $('score'); if (G.free) s.replaceChildren(el('span', '', 'Buts'), el('b', '', String(G.goals))); else s.replaceChildren(el('span', '', 'Poules'), el('b', '', String(G.goals)), el('b', '', String(G.miss)), el('span', '', one(teamOf(G.n).name).split(' ')[0]));
  $('run-coins').textContent = fmt(save.coins + G.pay);
  $('pips').replaceChildren(...Array.from({ length: G.free ? WIN : SHOTS }, (_, i) => el('i', G.free ? (i < G.miss ? 'rate' : '') : G.res[i] || (i === G.i ? 'now' : ''))));
}
function toast(t, cls = '', sub) { const e = el('span', cls, t); if (sub) e.append(el('small', '', sub)); $('toast').replaceChildren(e); }
const WHY = { mur: ['Dans le mur !', 'Contourne-le, ou lobe-le'], paille: ['Dans la paille !'], arret: ['Arrêté !', 'Une frappe enroulée trompe le gardien'], poteau: ['Poteau !', 'À un œuf près'], cote: ['À côté !'], dessus: ['Au-dessus !'], bache: ['Dans la nappe !', 'Il faut viser le trou'], court: ['Trop court !'] };
function events() {
  for (const e of S.ev) {
    view.fx(e, S); const x = S.ball.x;
    if (e.k === 'frappe') { play('kick', x); play('air', x, .8 + e.p * .3); buzz(12); }
    if (e.k === 'rebond' && e.v > 1.5) play('bounce', x);
    if (e.k === 'grain') { play('corn', x); G.pay += PAY.grain; G.corn++; hud(); }
    if (e.k === 'passe') play('pass', x);
    if (e.k === 'mur') { play(e.f.k === 'botte' ? 'hay' : 'wall', x); if (e.f.k !== 'botte') setTimeout(cry, 180); buzz(30); }
    if (e.k === 'arret') { play('save', x); setTimeout(cry, 260); buzz(30); }
    if (e.k === 'poteau') { play('post', x); buzz([20, 30, 20]); }
    if (e.k === 'bache') play('tarp', x);
    if (e.k === 'but') { play('net', x); play('goal'); buzz([30, 40, 60]); G.goals++; G.res[G.i] = 'but'; G.pay += PAY.but + (S.top ? PAY.top : 0); if (S.top) G.top++; hud(); $('score').querySelector('b').classList.add('pop'); toast('But !', 'but', S.top && !S.a.holes ? 'Pleine lucarne' : null); setTimeout(() => { if (G) { raise(); play('surgit'); } }, 420); if (!G.free && G.goals >= WIN) music('chaud'); }
    if (e.k === 'rate') { G.miss++; G.res[G.i] = 'rate'; hud(); const b = $('score').querySelectorAll('b')[1]; b?.classList.add('pop'); setTimeout(() => play('ooh'), 200); toast(WHY[e.why][0], '', WHY[e.why][1]); }
  } S.ev.length = 0;
}
const cry = () => play((G?.free ? TEAMS[(Math.floor(G.i / 4) + G.n) % 8] : teamOf(G?.n || 1)).id);
function after() {
  if (S.out === 'passe') { if (S.end > .3) { relay(S); aim(); } return; }
  if (S.end < (S.out === 'but' ? 2 : 1.45)) return;
  G.i++; if (G.free ? G.miss >= WIN : G.i >= SHOTS || G.miss > SHOTS - WIN) return finish(); next();
}
function finish() {
  const g = G, won = g.free ? g.goals > save.best : g.goals >= WIN, rows = []; let sum = g.pay; const line = (t, v) => { if (v) rows.push(el('li', '', t, el('span', '', corn(), fmt(v)))); };
  line(g.goals > 1 ? `${g.goals} buts` : '1 but', g.goals * PAY.but); line(g.top > 1 ? `${g.top} tirs d’orfèvre` : 'Tir d’orfèvre', g.top * PAY.top); line('Grains attrapés', g.corn * PAY.grain); if (!g.free && won) { line('Victoire', PAY.win); sum += PAY.win; }
  const cup = !g.free && won && g.n % 8 === 0; if (cup) { line('Coupe gagnée', 60); sum += 60; } save.coins += sum; if (g.free) save.best = Math.max(save.best, g.goals); else if (won) save.level = g.n + 1; persist();
  const li = el('li', 'sum', 'Total', el('span', '', corn(), fmt(sum))); $('end-list').replaceChildren(...rows, li); $('end-card').className = 'card' + (won || g.free ? '' : ' lose');
  $('end-title').textContent = g.free ? (won ? 'Record battu !' : 'Bien joué !') : cup ? 'La coupe !' : won ? 'Victoire !' : 'Défaite'; $('end-score').textContent = g.free ? g.goals : `${g.goals} – ${g.miss}`;
  $('end-text').textContent = g.free ? (won ? 'Tout le poulailler en parle' : `Ton record : ${save.best}`) : cup ? `La ${cupName(g.n)} est à la maison` : won ? (g.miss ? `${teamOf(g.n).name} rentrent bredouilles` : 'Un sans-faute, chapeau') : `Il fallait ${WIN} buts. Ça se jouera au match retour`;
  $('end-go').textContent = g.free ? 'Rejouer' : won ? 'Match suivant' : 'Prendre sa revanche'; $('toast').replaceChildren(); view.raise(won || g.free ? 99 : view.V.n); if (won) { view.V.cheer = 4; view.hen.cheer(4); } G.phase = 'fini'; show('end'); play('end'); setTimeout(() => play(won ? 'win' : 'lost'), 450); music('off'); setTimeout(() => { if (scr === 'end') music('match'); }, 3600);
}

/* ---------- le trait ---------- */
const ndc = e => [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2];
$('game').addEventListener('pointerdown', e => { wake(); if (scr !== 'hud' || !G || trace || !['vise', 'place'].includes(G.phase)) return; try { $('game').setPointerCapture(e.pointerId); } catch { } trace = { id: e.pointerId, pts: [ndc(e)], t: performance.now(), early: G.phase === 'place' }; });
addEventListener('pointermove', e => { if (!trace || e.pointerId !== trace.id || trace.done) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = ndc(q), l = trace.pts[trace.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > .008) { if (trace.pts.length === 1) trace.t = performance.now(); trace.pts.push(p); } } });
function release(e) {
  if (!trace || e.pointerId !== trace.id || trace.done) return; if (!G || G.phase !== 'vise') { trace = null; return; }
  const s = shot(cam, S.from, trace.pts, (performance.now() - trace.t) / 1000, view.aspect); if (!s) { const tap = trace.pts.length < 4; trace = null; if (!tap) { play('no'); tip('Pars du ballon et monte vers le but'); } return; }
  trace.done = performance.now(); G.shot = s; G.phase = 'elan'; $('tip').classList.remove('on'); save.seen[tipKey()] = true; persist();
}
addEventListener('pointerup', release); addEventListener('pointercancel', release);
function tip(t) { $('tip').textContent = t; $('tip').classList.add('on'); }
// Le geste montré à la première fois
function demo() {
  const a = S.a, b = project(cam, [S.from.x, R, S.from.z]), M = mateOf(S), foe = a.foes[0], tgt = M ? [M.x, .5, M.z] : a.holes ? [a.holes[0].x, a.holes[0].y, 0] : [S.from.x > 0 ? -2.3 : 2.3, 1.7, 0], e = project(cam, tgt); let bend = M ? .12 : .16; if (a.kind === 'mur') { const g = a.grain, q = project(cam, [g.x, g.y, g.z]); bend = 0; const s = Math.sign(g.x - foe.x); const e2 = project(cam, [s * 2.3, 1.6, 0]); e[0] = e2[0]; e[1] = e2[1]; bend = (q[0] + s * .14 * Math.min(1, .6 / view.aspect) - (b[0] + e[0]) / 2) * 1.05 / Math.min(1, .6 / view.aspect); }
  return Array.from({ length: 31 }, (_, i) => { const t = i / 30; return [b[0] + (e[0] - b[0]) * t + Math.sin(t * Math.PI) * bend * Math.min(1, .6 / view.aspect), b[1] + (e[1] - b[1]) * t]; });
}
function drawInk(dt) {
  const c = $('trait'), d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } if (!trace && !ghost && !drawInk.on) return; ink.setTransform(d, 0, 0, d, 0, 0); ink.clearRect(0, 0, w, h); drawInk.on = false; if (scr !== 'hud' || !G) return;
  const line = (p, a, k = 1) => { if (p.length < 2) return; const X = q => (q[0] + 1) / 2 * w, Y = q => (1 - q[1]) / 2 * h; ink.lineCap = ink.lineJoin = 'round'; for (const [col, s] of [[`rgba(29,27,34,${a * .55})`, 13], [`rgba(255,250,240,${a})`, 7.5]]) { ink.strokeStyle = col; ink.lineWidth = s * k; ink.beginPath(); ink.moveTo(X(p[0]), Y(p[0])); for (let i = 1; i < p.length - 1; i++) ink.quadraticCurveTo(X(p[i]), Y(p[i]), (X(p[i]) + X(p[i + 1])) / 2, (Y(p[i]) + Y(p[i + 1])) / 2); ink.lineTo(X(p[p.length - 1]), Y(p[p.length - 1])); ink.stroke(); } drawInk.on = true; return [X(p[p.length - 1]), Y(p[p.length - 1])]; };
  if (trace) { let a = 1; if (trace.done) { a = 1 - (performance.now() - trace.done) / 700; if (a <= 0) { if (G.phase !== 'vise') trace = null; return; } } const b = project(cam, [S.from.x, R, S.from.z]); const first = trace.pts[0], n = trace.pts.length, p = trace.pts.map((q, i) => { const k = Math.max(0, 1 - i / Math.max(8, n)); return [q[0] + (b[0] - first[0]) * k, q[1] + (b[1] - first[1]) * k]; }); if (n > 1) line(p, a * .95); return; }
  if (ghost && G.phase === 'vise') { ghost += dt; const u = ghost % 2.1 / 1.25, p = demo(), k = Math.min(1, u) ** .85, n = Math.max(2, Math.round(k * 30)), at = line(p.slice(0, n + 1), u > 1.2 ? Math.max(0, 1 - (u - 1.2) * 2.4) * .8 : .8, .8); if (at && u < 1.35) { ink.fillStyle = '#fffaf0'; ink.strokeStyle = '#1d1b22'; ink.lineWidth = 4; ink.beginPath(); ink.arc(at[0], at[1], 17, 0, 7); ink.fill(); ink.stroke(); } }
}

/* ---------- boucle ---------- */
function frame(now) {
  requestAnimationFrame(frame); const real = (now - last) / 1000, dt = Math.min(.05, Math.max(.001, real)); last = now; if (document.hidden) return; view.watch(real);
  if (scr === 'paused' || (scr === 'settings' && G)) return; if (S && G) {
    if (G.phase === 'place' && view.ready()) { G.phase = 'vise'; if (trace?.early) { trace.early = false; trace.t = Math.max(trace.t, performance.now() - 250); } const k = tipKey(); if (!save.seen[k]) { tip(TIPS[k]); ghost = .001; } else $('tip').classList.remove('on'); }
    if (G.phase === 'elan') { G.run = Math.min(1, G.run + dt / .24); if (G.run >= 1) { kick(S, G.shot); G.phase = 'vol'; } }
    if (G.phase !== 'place' || S.k >= 0) { const slow = S.out === 'but' && S.end < .35 && !calm.matches ? .4 : 1, n = Math.max(1, Math.ceil(dt * slow / .0085)); for (let i = 0; i < n; i++) step(S, dt * slow / n); } else S.t += dt;
    if (G.phase !== 'fini') { events(); if (S.out) after(); }
    if (G) view.draw(S, dt, 'jeu', { run: G.run });
  } else view.draw(null, dt, scr === 'shop' ? 'vestiaire' : 'menu', { turn: scr === 'shop' ? now / 1400 % 6.283 : 0 });
  drawInk(dt);
}

/* ---------- vestiaire ---------- */
function shop(t = tab) {
  tab = t; const L = t === 'j' ? JERSEYS : BALLS, own = t === 'j' ? save.jerseys : save.balls, worn = t === 'j' ? save.jersey : save.ball; preview ||= {}; preview[t] ||= worn;
  for (const k of ['j', 'b']) $('tab-' + k).setAttribute('aria-selected', k === t);
  $('goods').replaceChildren(...L.map(o => { const c = document.createElement('canvas'); c.width = c.height = 124; const g = c.getContext('2d'); if (t === 'j') houndstooth(g, 124, 124, o.a, o.b, 16); else { const tx = ballSkin(o.id); g.drawImage(tx.image, 0, 0, 128, 128, 0, 0, 124, 124); tx.dispose(); } const b = el('button', o.id === preview[t] ? 'on' : '', c, el('span', '', o.name), own.includes(o.id) ? el('small', '', worn === o.id ? 'Porté' : 'À toi') : el('small', '', corn(), fmt(o.cost))); if (t === 'b' && worn === o.id) b.lastChild.textContent = 'En jeu'; b.onclick = () => { preview[t] = o.id; const x = $('goods').scrollLeft; shop(); $('goods').scrollLeft = x; play('click'); }; return el('li', '', b); }));
  view.wear(jerseyOf(preview.j || save.jersey), preview.b || save.ball); const o = L.find(x => x.id === preview[t]), has = own.includes(o.id), b = $('buy'); b.className = 'go' + (has ? worn === o.id ? ' worn' : '' : save.coins < o.cost ? ' poor' : ''); b.replaceChildren(...(has ? [worn === o.id ? (t === 'j' ? 'Déjà sur le dos' : 'Déjà en jeu') : t === 'j' ? 'Porter' : 'Choisir'] : save.coins < o.cost ? ['Il manque', corn(), fmt(o.cost - save.coins)] : ['Acheter', corn(), fmt(o.cost)])); coins();
}
$('buy').onclick = () => { const j = tab === 'j', L = j ? JERSEYS : BALLS, own = j ? save.jerseys : save.balls, o = L.find(x => x.id === preview[tab]); if (!own.includes(o.id)) { if (save.coins < o.cost) return play('no'); save.coins -= o.cost; own.push(o.id); play('cash'); } else play('wear'); save[j ? 'jersey' : 'ball'] = o.id; view.hen.cheer(1.2); persist(); shop(); };
$('tab-j').onclick = () => { play('click'); shop('j'); $('goods').scrollLeft = 0; }; $('tab-b').onclick = () => { play('click'); shop('b'); $('goods').scrollLeft = 0; };

/* ---------- boutons ---------- */
$('play').onclick = () => start(false); $('play-free').onclick = () => start(true); $('open-shop').onclick = () => { wake(); play('click'); preview = null; show('shop'); shop('j'); };
$('end-go').onclick = () => start(G.free); $('end-menu').onclick = $('quit').onclick = () => { play('click'); $('tip').classList.remove('on'); trace = null; ghost = 0; menu(); };
const pause = () => { if (scr === 'hud') { trace = trace?.done ? trace : null; show('paused'); music('off'); } }; $('pause').onclick = () => { play('click'); pause(); }; $('resume').onclick = () => { wake(); play('click'); music('match'); show('hud'); };
$('open-settings').onclick = () => { wake(); play('click'); for (const k of ['sound', 'music', 'vibe']) $('set-' + k).checked = save[k]; $('set-rich').checked = !save.light; $('wipe').textContent = 'Effacer ma progression'; show('settings'); };
for (const k of ['sound', 'music', 'vibe']) $('set-' + k).onchange = e => { save[k] = e.target.checked; persist(); wake(); music(); play('click'); }; $('set-rich').onchange = e => { save.light = !e.target.checked; persist(); view.setQuality(save.light ? 'légère' : 'haute'); };
$('wipe').onclick = e => { if (e.target.textContent !== 'Toucher encore pour tout effacer') { e.target.textContent = 'Toucher encore pour tout effacer'; return; } wipe(); menu(); };
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => { play('click'); menu(); }; });
addEventListener('keydown', e => { if (e.key === 'Escape') scr === 'hud' ? pause() : scr === 'paused' ? $('resume').click() : ['shop', 'settings'].includes(scr) && menu(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sleep(); } else wake(); });
for (const t of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('.card,#goods')) e.preventDefault(); }, { passive: false });
addEventListener('resize', () => { if (S && G && G.phase !== 'vol') { cam = camera(S.from, innerWidth / innerHeight, mateOf(S)); view.aimCam(cam, true); } });

try {
  view = createView($('game')); await Promise.race([Promise.all([document.fonts.load('24px Bowlby'), document.fonts.load('700 20px "Asap Condensed"')]), new Promise(ok => setTimeout(ok, 2500))]);
  view.setQuality(save.light ? 'légère' : 'haute'); menu();
  // Tout est dessiné une fois avant le menu : rien ne se compile en pleine action.
  state.warming = true; const w = newAction(action(4, 1)); w.a = { ...w.a, mate: { x: 1, z: 9 }, foes: [{ k: 'bete', x: 0, z: 8, h: 1.5 }, { k: 'botte', x: 1, z: 8, h: 1 }] }; w.grain = { x: 0, y: 1, z: 7 }; view.aimCam(camera(w.from, view.aspect), true); view.draw(w, .001, 'jeu'); state.warming = false; view.V.mode = 'jeu';
  $('load').remove(); requestAnimationFrame(t => { last = t; frame(t); });
} catch (e) { console.error(e); $('load')?.remove(); $('fatal').hidden = false; }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
if (/[?&]essai/.test(location.search)) window.jeu = { get S() { return S; }, get G() { return G; }, get cam() { return cam; }, get scr() { return scr; }, view, project, save, start, finish, next };
