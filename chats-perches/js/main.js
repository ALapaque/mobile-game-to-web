import { read, solve, next } from './regles.js';
import { LEVELS } from './niveaux.js';
import { save, persist, wipe } from './save.js';
import { cat } from './chat.js';
import { quarter, sky, runner } from './toits.js';
import { play, wake, sleep, enable } from './audio.js';

const $ = id => document.getElementById(id), HINTS = 3;
// Couleurs des façades : [mur, nom]
const WALLS = [['#e2573d', 'rouge'], ['#f0b429', 'jaune'], ['#55a9e0', 'bleue'], ['#86b84f', 'verte'], ['#f4e4c3', 'crème'], ['#a45fb5', 'violette'], ['#f59ab2', 'rose'], ['#178078', 'turquoise'], ['#8794a8', 'grise']];
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20.500C5 15.500 2.500 12 2.500 8.500 2.500 3.500 9 2 12 6.500 15 2 21.500 3.500 21.500 8.500 21.500 12 19 15.500 12 20.500Z"/></svg>';

let L, sol, g, cells = [], walls, past = [], help = null, over = false, busy = false, pieces = [], moving = false;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- niveau ---------- */
// Après le dernier niveau, les plus grands reviennent retournés et tournés : ce sont d'autres façades.
function levelMap(l) {
  if (l <= LEVELS.length) return LEVELS[l - 1];
  const k = l - LEVELS.length - 1, from = 55, count = LEVELS.length - from, s = LEVELS[from + (k * 37) % count], t = 1 + Math.floor(k / count) % 7, n = Math.sqrt(s.length);
  return Array.from(s, (_, i) => { let r = Math.floor(i / n), c = i % n; if (t & 1) r = n - 1 - r; if (t & 2) c = n - 1 - c; if (t & 4) [r, c] = [c, r]; return s[r * n + c]; }).join('');
}
function shuffled(a, seed) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { seed = (seed * 48271 + 11) % 2147483647; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function open(again) {
  L = read(levelMap(save.level)); sol = solve(L)[0]; const size = L.n * L.n;
  g = save.game; if (again || !g || !g.hearts || g.cats.some(i => !sol.includes(i)) || [...g.shut, ...g.bad].some(i => i < 0 || i >= size) || g.cats.length === L.n) g = { level: save.level, cats: [], shut: [], bad: [], hearts: 3, hints: HINTS };
  save.game = g; persist(); past = []; help = null; over = busy = false; tap = null;
  walls = shuffled(WALLS.slice(0, Math.max(6, L.n)), save.level * 7919).slice(0, L.n);
  build(); draw(); raise(); $('next').hidden = true; $('tools').hidden = false; $('house').className = '';
  say(save.level === 1 && !g.cats.length ? 'Une touche ferme les volets. Deux touches installent un chat.' : '');
}
function build() {
  const { n, reg } = L, b = $('board'); b.style.gridTemplate = `repeat(${n},1fr)/repeat(${n},1fr)`;
  cells = reg.map((r, i) => {
    const c = document.createElement('button'), w = walls[r][0]; c.className = 'cell'; c.type = 'button'; c.tabIndex = i ? -1 : 0; c.dataset.i = i;
    c.style.cssText = `--wall:${w};--frame:${mix(w, '#ffffff', .62)};--slat:${mix(w, '#ffffff', .2)};--dark:${mix(w, '#10202f', .38)}`;
    c.innerHTML = '<span class="pane"><i></i><i></i></span>'; return c;
  });
  let d = ''; reg.forEach((r, i) => { const x = L.col(i), y = L.row(i); if (x < n - 1 && reg[i + 1] !== r) d += `M${x + 1} ${y}v1`; if (y < n - 1 && reg[i + n] !== r) d += `M${x} ${y + 1}h1`; });
  b.replaceChildren(...cells); b.insertAdjacentHTML('beforeend', `<svg id="lines" viewBox="0 0 ${n} ${n}"><path d="${d}" stroke-width="${n / 90}"/></svg>`);
  const q = quarter(save.level), root = document.documentElement.style; root.setProperty('--night', q.night); root.setProperty('--step', mix(q.night, '#8fc4e0', .24)); root.setProperty('--soft', mix(q.night, '#ffffff', .72)); root.setProperty('--dim', mix(q.night, '#ffffff', .42)); document.querySelector('meta[name=theme-color]').content = q.night;
  $('sky').innerHTML = sky(q); pieces = [...$('sky').children];
  $('roof').innerHTML = '<svg viewBox="0 0 400 26" preserveAspectRatio="none"><path d="M0 26V18L14 2H386L400 18V26Z" fill="#0e2233"/><path d="M12 9H388M6 16H394" stroke="#24405a" stroke-width="1.500" stroke-dasharray="13 4"/></svg>';
}

/* ---------- affichage ---------- */
const auto = i => save.auto && g.cats.some(c => L.sees[c][i]);
const isShut = i => !g.cats.includes(i) && (g.shut.includes(i) || g.bad.includes(i));
function draw() {
  const { n, reg } = L;
  cells.forEach((c, i) => {
    const home = g.cats.includes(i), shut = isShut(i);
    c.classList.toggle('home', home); c.classList.toggle('shut', shut); c.classList.toggle('bad', g.bad.includes(i));
    if (home && !c.querySelector('.cat')) { c.insertAdjacentHTML('beforeend', cat(reg[i])); c.style.setProperty('--k', g.cats.indexOf(i)); c.style.setProperty('--d', -(i * 1.7 % 5) + 's'); }
    if (!home && !c.classList.contains('angry')) c.querySelector('.cat')?.remove();
    c.classList.toggle('why', !!help && (help.why.includes(i) || home)); c.classList.toggle('do', !!help?.act.includes(i));
    c.setAttribute('aria-label', `Ligne ${L.row(i) + 1}, colonne ${L.col(i) + 1}, maison ${walls[reg[i]][1]}, ${home ? 'chat installé' : shut ? 'volets fermés' : 'fenêtre libre'}`);
  });
  $('board').classList.toggle('help', !!help); $('level').textContent = `Niveau ${save.level}`;
  $('count').innerHTML = cat(0) + `<span>${g.cats.length}/${n}</span>`;
  const had = $('hearts').childElementCount ? $('hearts').querySelectorAll('svg:not(.gone)').length : 3;
  $('hearts').innerHTML = HEART.repeat(3); [...$('hearts').children].forEach((h, k) => { h.classList.toggle('gone', k >= g.hearts); if (k >= g.hearts && k < had) h.classList.add('pop'); }); $('hearts').setAttribute('aria-label', `${g.hearts} vie${g.hearts > 1 ? 's' : ''}`);
  $('undo').disabled = !past.length; const h = $('hint'); h.classList.toggle('go', !!help); h.textContent = help ? 'Fais-le' : `Indice (${g.hints})`; h.disabled = !help && !g.hints;
}
const say = t => { $('say').textContent = t; };
function rule(k, cls) { for (const li of $('rules').children) { li.classList.remove('bad', 'lit'); if (li.dataset.rule === k) { void li.offsetWidth; li.classList.add(cls); } } clearTimeout(rule.t); if (k) rule.t = setTimeout(() => rule(), 2200); }

/* ---------- la vie sur les toits ---------- */
// Une pièce au départ, puis d'autres à chaque chat : au dernier, tout le décor est là.
function raise(wait = 0) {
  const n = 1 + Math.round((pieces.length - 1) * g.cats.length / L.n); let fresh = 0;
  pieces.forEach((p, i) => { if (i >= n || p.classList.contains('up')) return; p.style.transitionDelay = wait + fresh++ * 140 + 'ms'; p.classList.add('up'); }); return fresh;
}
function greet(i) {                                    // la lumière gagne la maison du chat, de proche en proche
  if (calm.matches) return;
  L.reg.forEach((r, j) => { if (r !== L.reg[i] || j === i || g.bad.includes(j)) return; const c = cells[j]; c.style.setProperty('--w', 60 + 70 * Math.max(Math.abs(L.row(i) - L.row(j)), Math.abs(L.col(i) - L.col(j)))); c.classList.add('coucou'); setTimeout(() => c.classList.remove('coucou'), 1500); });
}
function parade() {                                    // trois chats filent sur le faîte
  if (calm.matches) return; const s = $('sky'), W = s.clientWidth;
  for (let k = 0; k < 3; k++) { const d = document.createElement('span'); d.className = 'court'; d.innerHTML = runner; s.append(d); const w = d.offsetWidth, x = u => u * (W + w) - w, h = k === 1 ? .7 : 1;
    d.animate([0, .17, .33, .5, .67, .83, 1].map((u, m) => ({ transform: `translate(${x(u)}px,${m % 2 ? -26 * h : 0}%) rotate(${m % 2 ? 0 : m ? 5 : 0}deg) scale(${h})`, opacity: u && u < 1 ? 1 : 0 })), { duration: 1700, delay: 700 + k * 330, fill: 'both' }).finished.catch(() => { }).then(() => d.remove()); }
}
// La rue défile jusqu'à la maison suivante.
async function walk() {
  if (moving) return; moving = true; const h = $('house'), fresh = !g.hearts;
  const go = (a, b, ease) => calm.matches || fresh ? null : h.animate([{ transform: `translateX(${a}vw)` }, { transform: `translateX(${b}vw)` }], { duration: 300, easing: ease, fill: 'both' }).finished.catch(() => { });
  await go(0, -110, 'ease-in'); open(true); await go(110, 0, 'cubic-bezier(.2,.8,.3,1)'); h.getAnimations().forEach(a => a.cancel()); moving = false;
}

/* ---------- jouer ---------- */
function keep() { past.push(g.shut.slice()); if (past.length > 60) past.shift(); }
function setShut(i, v) { if (g.cats.includes(i) || g.bad.includes(i) || g.shut.includes(i) === v) return false; g.shut = v ? [...g.shut, i] : g.shut.filter(j => j !== i); play(v ? 'volet' : 'loquet'); return true; }
function clearHelp() { if (help) { help = null; rule(); say(''); } }

function putCat(i) {
  if (over || busy || g.cats.includes(i) || g.bad.includes(i)) return;
  clearHelp();
  const rival = g.cats.find(c => L.sees[c][i]);
  if (rival != null) {                                  // la règle est visible à l'écran : pas de vie perdue
    const same = L.reg[rival] === L.reg[i], line = L.row(rival) === L.row(i) || L.col(rival) === L.col(i);
    rule(same ? 'reg' : line ? 'line' : 'near', 'bad'); say(same ? `La maison ${walls[L.reg[i]][1]} a déjà son chat.` : line ? 'Il y a déjà un chat sur cette ligne ou cette colonne.' : 'Trop près d’un autre chat.');
    for (const c of [cells[i], cells[rival]]) { c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); }
    if (!g.shut.includes(i)) { keep(); setShut(i, true); persist(); } return draw();
  }
  past = [];
  if (sol.includes(i)) {
    g.shut = g.shut.filter(j => j !== i); g.cats.push(i); if (save.auto) L.reg.forEach((_, j) => { if (auto(j) && !g.shut.includes(j)) g.shut.push(j); });
    play('miaou' + (1 + g.cats.length % 2), 1 + (L.reg[i] - L.n / 2) * .035); say('');
    const full = g.cats.length === L.n; if (full) win(); else persist();
    draw(); greet(i); if (raise(260)) play('surgit', .9 + g.cats.length * .04, .26); if (full) parade(); return;
  }
  g.hearts--; g.bad.push(i); g.shut = g.shut.filter(j => j !== i); busy = true; play('feulement'); navigator.vibrate?.([40, 30, 70]);
  const c = cells[i], here = L; c.insertAdjacentHTML('beforeend', cat(L.reg[i])); c.classList.add('angry');
  if (g.hearts) say(g.hearts === 1 ? 'Pas ici. Encore une erreur et ils filent tous.' : 'Pas ici.'); else lose();
  persist(); draw(); c.classList.remove('shut');
  setTimeout(() => { if (here !== L || cells[i] !== c) return; c.classList.remove('angry'); busy = false; draw(); }, 650);
}
function win() {
  over = true; $('house').className = 'done'; const was = save.level; save.level++; save.game = null; persist();
  play('gagne', 1, .35); play('miaou3', 1, .9); $('tools').hidden = true; $('next').hidden = false; $('next').textContent = 'Niveau suivant';
  say(was === LEVELS.length ? `Tu as perché les chats des ${LEVELS.length} façades. La suite les mélange.` : 'Tout le monde est perché !');
  setTimeout(() => { $('level').textContent = `Niveau ${was}`; });
}
function lose() { over = true; $('house').className = 'lost'; pieces.forEach((p, i) => { p.style.transitionDelay = 400 + i * 60 + 'ms'; p.classList.remove('up'); }); play('perdu', 1, .5); say('Les chats ont filé.'); $('tools').hidden = true; $('next').hidden = false; $('next').textContent = 'Réessayer'; }

/* ---------- indices ---------- */
const names = us => { const a = us.map(k => walls[k][1]); return a.length === 1 ? `La maison ${a[0]}` : `Les maisons ${a.slice(0, -1).join(', ')} et ${a.at(-1)}`; };
function findHint() {
  const wrong = g.shut.find(i => sol.includes(i) && !g.cats.includes(i));
  if (wrong != null) return { why: [wrong], act: [wrong], reopen: true, text: 'Ces volets-là sont fermés trop vite. Rouvre-les.' };
  const s = next(L, g.cats, i => !isShut(i)); if (!s) return null;
  const line = { row: 'ligne', col: 'colonne' }[s.kind], many = s.k > 1, u = s.units[0];
  if (s.how === 'one') return { why: u.cells, act: [s.place], place: true, rule: u.kind === 'reg' ? 'reg' : 'line', text: u.kind === 'reg' ? `${names([u.k])} n’a plus qu’une fenêtre libre.` : `Cette ${u.kind === 'row' ? 'ligne' : 'colonne'} n’a plus qu’une fenêtre libre.` };
  const h = { why: s.why, act: s.out };
  if (s.how === 'reg-in') return { ...h, rule: 'line', text: many ? `${names(s.units.map(x => x.k))} occupent à elles seules ${s.k} ${line}s. Le reste de ces ${line}s se ferme.` : `${names([u.k])} tient sur une seule ${line}. Le reste de la ${line} se ferme.` };
  if (s.how === 'line-in') return { ...h, rule: 'reg', text: many ? `Ces ${s.k} ${line}s n’ont que ${s.k} couleurs : leurs chats seront là. Ailleurs, ces couleurs se ferment.` : `Sur cette ${line}, il ne reste que la couleur ${walls[s.regs[0]][1]}. Ailleurs, cette maison se ferme.` };
  const who = u.kind === 'reg' ? `la maison ${walls[u.k][1]}` : `la ${u.kind === 'row' ? 'ligne' : 'colonne'} éclairée`;
  return { ...h, rule: 'near', text: `Un chat ${s.out.length > 1 ? 'sur ces fenêtres' : 'à cette fenêtre'} ne laisserait plus de place dans ${who}.` };
}
$('hint').onclick = () => {
  wake(); if (over || busy) return;
  if (help) {
    const h = help; clearHelp();
    if (h.place) return putCat(h.act[0]);
    keep(); h.act.forEach(i => setShut(i, !h.reopen)); persist(); return draw();
  }
  const h = findHint(); if (!h || !g.hints) return; g.hints--; help = h; persist(); say(h.text); rule(h.rule, 'lit'); clearTimeout(rule.t); draw();
};
$('undo').onclick = () => { wake(); if (!past.length || over || busy) return; clearHelp(); g.shut = past.pop(); play('loquet'); persist(); draw(); };
$('next').onclick = () => { wake(); walk(); };

/* ---------- toucher ---------- */
let press = null, tap = null;
const at = e => { const r = $('board').getBoundingClientRect(), b = 4, s = (r.width - 2 * b) / L.n, x = Math.floor((e.clientX - r.x - b) / s), y = Math.floor((e.clientY - r.y - b) / s); return x < 0 || y < 0 || x >= L.n || y >= L.n ? -1 : y * L.n + x; };
$('board').addEventListener('pointerdown', e => {
  wake(); if (over || busy || press || e.button) return; const i = at(e); if (i < 0) return;
  if (tap && tap.i === i && e.timeStamp - tap.t < 380) { tap = null; past.pop(); g.shut = tap0; return putCat(i); }
  press = { id: e.pointerId, i, last: i, drag: false };
});
let tap0 = [];
addEventListener('pointermove', e => {
  if (!press || press.id !== e.pointerId || over || busy) return; const i = at(e); if (i < 0 || i === press.last) return;
  if (!press.drag) { if (g.cats.includes(press.i)) { press.last = i; press.i = i; return; } press.drag = true; press.v = !isShut(press.i); clearHelp(); keep(); setShut(press.i, press.v); }
  // un geste rapide saute des cases : on les parcourt toutes
  const n = L.n, r0 = L.row(press.last), c0 = L.col(press.last), dr = L.row(i) - r0, dc = L.col(i) - c0, m = Math.max(Math.abs(dr), Math.abs(dc));
  for (let k = 1; k <= m; k++) setShut(Math.round(r0 + dr * k / m) * n + Math.round(c0 + dc * k / m), press.v);
  press.last = i; persist(); draw();
});
addEventListener('pointerup', e => {
  if (!press || press.id !== e.pointerId) return; const { i, drag } = press; press = null; tap = null; if (drag || over || busy) return;
  clearHelp(); if (!g.cats.includes(i) && !g.bad.includes(i)) { tap0 = g.shut.slice(); keep(); setShut(i, !g.shut.includes(i)); tap = { i, t: e.timeStamp }; persist(); } draw();
});
addEventListener('pointercancel', () => { press = null; });
$('board').addEventListener('keydown', e => {
  const i = +e.target.dataset.i, n = L.n, r = L.row(i), c = L.col(i); if (!(i >= 0)) return;
  const j = { ArrowLeft: c && i - 1, ArrowRight: c < n - 1 && i + 1, ArrowUp: r && i - n, ArrowDown: r < n - 1 && i + n }[e.key];
  if (e.key.startsWith('Arrow')) { e.preventDefault(); if (j !== false && (j || (j === 0 && (i === 1 && e.key === 'ArrowLeft' || i === n && e.key === 'ArrowUp')))) { cells[i].tabIndex = -1; cells[j].tabIndex = 0; cells[j].focus(); } }
  if (e.key === ' ' && !e.repeat) { e.preventDefault(); wake(); if (over || busy) return; clearHelp(); keep(); setShut(i, !g.shut.includes(i)); persist(); draw(); }
  if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); wake(); putCat(i); }
});
// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
$('board').addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) stop(e); }, hard);
document.addEventListener('contextmenu', stop);

/* ---------- réglages ---------- */
$('open-settings').onclick = () => { wake(); $('set-sound').checked = save.sound; $('set-auto').checked = save.auto; const w = $('wipe'); w.textContent = 'Effacer ma progression'; delete w.dataset.sure; $('restart').hidden = over; $('settings').showModal(); };
$('close').onclick = () => $('settings').close(); $('settings').onclick = e => { if (e.target === $('settings') && e.clientY < $('settings').getBoundingClientRect().top) $('settings').close(); };
$('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); persist(); wake(); };
$('set-auto').onchange = e => { save.auto = e.target.checked; persist(); };
$('restart').onclick = () => { $('settings').close(); open(true); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); $('settings').close(); open(true); } };
document.addEventListener('visibilitychange', () => document.hidden ? sleep() : wake());

enable(save.sound); open();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
