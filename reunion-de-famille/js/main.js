import { deal, clone, group, can, move, draw, won, advise, stuck, names, fam, chief } from './regles.js';
import { LEVELS } from './niveaux.js';
import { CHAPTERS, scene } from './decor.js';
import { save, persist, wipe } from './save.js';
import { play, note, wake, sleep, enable, load } from './audio.js';

const $ = id => document.getElementById(id), app = $('app'), css = document.documentElement.style, calm = matchMedia('(prefers-reduced-motion:reduce)');
const PER = 10, HINTS = 3, COLS = 4, CHAISE = '<svg viewBox="0 0 24 24"><path d="M7 3v18M7 13h10v8M7 4h6v9"/></svg>';
let lv, ch, s, g, words, past = [], sel = null, over = true, busy = false, drag = null, idle = 0;   // sel : 'w' ou numéro de colonne
let el = new Map(), pops = [], places = [], chairs = [], counts = [], W = 0, H = 0, L = {};

/* ---------- niveau ---------- */
// Après le dernier niveau, les plus difficiles reviennent dans un autre ordre.
const index = l => l <= LEVELS.length ? l - 1 : 90 + ((l - LEVELS.length - 1) * 37) % (LEVELS.length - 90);
const chapter = l => CHAPTERS[Math.floor((l - 1) / PER) % CHAPTERS.length];
/** Une partie gardée n'est reprise que si elle contient bien toutes les cartes du niveau. */
function valid(q) {
  try {
    const all = [...lv.c.flat(), ...lv.p].sort((a, b) => a - b), seated = q.slots.flatMap(x => x ? x.got : []), out = q.done.flatMap(f => all.filter(c => fam(c) === f));
    const now = [...q.cols.flatMap(c => [...c.h, ...c.o]), ...q.stock, ...q.waste, ...seated, ...out].sort((a, b) => a - b);
    return q.cols.length === COLS && q.left >= 0 && now.length === all.length && now.every((c, i) => c === all[i]) && q.slots.every(x => !x || x.got.every(c => fam(c) === x.f)) && q.cols.every(c => c.o.every(x => fam(x) === fam(c.o[0])));
  } catch { return false; }
}
function open(again) {
  const n = index(save.level); lv = LEVELS[n]; words = names(lv); g = save.game; const sig = lv.f.join();
  const resume = !again && g?.sig === sig && valid(g.s) && !won(g.s); if (!resume) g = { level: save.level, sig, s: deal(lv), hints: HINTS, chair: 1, more: 1, wrong: 0 };
  s = g.s; s.size = lv.f.map(f => f.split('|').length - 1); save.game = g; persist(); past = []; sel = null; drag = null; over = false; idle = 0;
  ch = chapter(save.level); for (const v of ['sky', 'cloth', 'line', 'dark', 'back']) css.setProperty('--' + v, ch[v]); document.querySelector('meta[name=theme-color]').content = ch.sky;
  $('level').textContent = `Niveau ${save.level}`; $('scene').className = ''; $('scene').innerHTML = scene(ch); pops = [...$('scene').querySelectorAll('.pop')]; $('photo').hidden = true; $('jeu').hidden = $('outils').hidden = false;
  build(); measure(); if (!resume) for (const [c, d] of el) { d.classList.add('dos'); put(d, L.px, L.py); d.style.zIndex = 800; }
  $('cartes').offsetWidth; if (!resume) { lv.c.forEach((c, i) => c.forEach((x, k) => { el.get(x).style.transitionDelay = (k * 4 + i) * .045 + 's'; })); play('melange'); } paint(); setTimeout(() => el.forEach(d => { d.style.transitionDelay = ''; }), 900);
  $('scene').offsetWidth; raise();
  say(resume ? '' : TIPS[save.level] || '', 12000);
}
const TIPS = { 1: 'Pose les mots de la même famille ensemble. Le chef, la carte jaune, prend une chaise, puis ses mots le rejoignent.', 2: 'Rien à poser ? Touche la pioche, en bas à droite. Chaque carte tirée coûte un coup.', 3: 'Toutes les chaises sont prises ? Pose le chef sur un mot de sa famille en attendant.', 5: 'Une colonne vide accepte n’importe quelle carte.' };
const cap = t => t[0].toUpperCase() + t.slice(1);
const text = c => cap(words[fam(c)][c & 15]);
function build() {
  $('cartes').innerHTML = ''; el = new Map();
  for (const c of [...lv.c.flat(), ...lv.p]) {
    const d = document.createElement('button'); d.className = 'carte' + (chief(c) ? ' chef' : ''); d.innerHTML = `<span class="in"><span class="face">${chief(c) ? `<span class="rang">${s.size[fam(c)]} mots</span>` : ''}<span class="mot"><span></span></span></span><span class="envers"></span></span>`;
    d.querySelector('.mot span').textContent = text(c); d.onpointerdown = e => grab(e, c); d.onclick = e => { if (!e.detail) { wake(); tap(where(c)); } }; $('cartes').append(d); el.set(c, d);
  }
  $('places').innerHTML = ''; places = Array.from({ length: COLS }, (_, i) => { const d = document.createElement('button'); d.className = 'vide'; d.setAttribute('aria-label', `Colonne ${i + 1}, vide`); d.onclick = () => { wake(); target({ col: i }); }; $('places').append(d); return d; });
  seats();
}
function seats() {
  $('chaises').innerHTML = ''; chairs = s.slots.map((_, i) => { const d = document.createElement('button'); d.className = 'chaise'; d.innerHTML = CHAISE; d.onclick = () => { wake(); target({ slot: i }); }; $('chaises').append(d); return d; });
  $('cartes').querySelectorAll('.compte').forEach(e => e.remove()); counts = s.slots.map(() => { const d = document.createElement('span'); d.className = 'compte'; d.hidden = true; $('cartes').append(d); return d; });
}

/* ---------- mise en page ---------- */
const pen = document.createElement('canvas').getContext('2d');
const wide = (t, font) => { pen.font = font; return pen.measureText(t).width; };
function measure() {
  W = app.clientWidth; H = app.clientHeight; const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; app.append(probe); const cs = getComputedStyle(probe), st = parseFloat(cs.paddingTop) || 0, sb = parseFloat(cs.paddingBottom) || 0; probe.remove();
  const land = W > H * 1.1, PW = land ? Math.round(W * .47) : W, gap = 8, bottom = Math.max(12, sb), n = s.slots.length;
  // Zone des colonnes : ax à ax + aw
  const aw = Math.min(land ? W - PW - 16 : W - 16, 600), ax = Math.round(land ? PW + (W - PW - aw) / 2 : (W - aw) / 2), cw = Math.min(Math.floor((aw - gap * 3) / 4), land ? 86 : 132), cH = Math.round(Math.min(cw * 1.18, land ? 84 : H * .128)), step = cw + (aw - cw * 4) / 3;
  const low = H - bottom - cH, sh = land ? low - 24 : Math.round(st + Math.max(118, Math.min(320, (H - st) * .255))), top = land ? Math.max(18, st + 14) : sh + 25;
  const hh = Math.round(cH * .74), sw = Math.min(cw, Math.floor((aw - gap * (n - 1)) / n)), sg = n > 1 ? Math.min(step - cw + (cw - sw), (aw - sw * n) / (n - 1)) : 0, sx = ax + (aw - sw * n - sg * (n - 1)) / 2;
  L = { land, PW, sh, cw, ch: cH, top: top + hh + 16, floor: land ? H - Math.max(10, sb) : low - 12, x: i => Math.round(ax + i * step), sx: i => Math.round(sx + i * (sw + sg)), sy: top, sw, hh, px: land ? PW - 12 - cw : Math.round(ax + 3 * step), py: low, wx: land ? PW - 24 - cw * 2 : Math.round(ax + 2 * step) };
  css.setProperty('--cw', cw + 'px'); css.setProperty('--ch', cH + 'px'); const box = (d, x, y, w, h) => Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  box($('scene'), 0, 0, PW, sh); box($('nappe'), 0, sh, W, H - sh); if (land) box($('nappe'), 0, 0, W, H); app.classList.toggle('large', land);
  document.querySelector('header').style.width = PW + 'px'; const ox = land ? 12 : ax; box($('outils'), ox, low, L.wx - ox - 20, cH); box($('photo'), land ? PW : 0, land ? 0 : sh + 10, land ? W - PW : W, land ? H : H - sh - 10 - sb);
  Object.assign($('pioche').style, { left: L.px + 'px', top: low + 'px' }); places.forEach((d, i) => Object.assign(d.style, { left: L.x(i) + 'px', top: L.top + 'px' })); chairs.forEach((d, i) => box(d, L.sx(i), L.sy, sw, hh)); counts.forEach((d, i) => Object.assign(d.style, { left: L.sx(i) + sw / 2 + 'px', top: L.sy + hh + 1 + 'px' }));
  Object.assign($('say').style, { left: ax + aw / 2 + 'px', top: (land ? H - Math.max(10, sb) : low - 16) + 'px' });
  pops.forEach((p, i) => { const f = ch.set[i][2] / 100, guest = p.classList.contains('convive'); p.style.height = Math.round(Math.min(PW * (guest ? .5 : .62), guest ? (sh - Math.max(10, st) - 42) / .76 : sh - st * .8) * f) + 'px'; if (p.classList.contains('fil')) p.style.top = Math.round(st * .8) + 'px'; });
  // Taille des mots : le plus long morceau doit tenir en largeur
  for (const [c, d] of el) {
    const t = text(c), boss = chief(c), fonts = boss ? '400 100px Ranchers' : '700 100px Asap', room = (boss ? Math.min(sw, cw) : cw) - 13, long = Math.max(...t.split(/[ -]/).map((x, i, a) => wide(x + (i < a.length - 1 && t.includes('-') ? '-' : ''), fonts))) / 100, whole = wide(t, fonts) / 100;
    // Coupe le texte comme la page le fera, et réduit tant que ça dépasse en hauteur
    const bits = t.split(/(?<=[ -])/).map(x => wide(x.trimEnd(), fonts) / 100), space = wide(' ', fonts) / 100, tall = boss ? hh - 17 : cH - 22; let f = Math.min(boss ? Math.min(cw * .235, 27) : Math.min(cw * .2, 23), room / long), lines;
    do { lines = 1; let x = 0; for (const b of bits) { if (x && x + b * f > room) { lines++; x = 0; } x += (b + space) * f; } if (lines * f <= tall) break; f *= .95; } while (f > 8);
    d.style.setProperty('--f', f.toFixed(1) + 'px'); d.style.setProperty('--g', Math.min(boss ? 18 : 17, (cw - 9) / whole).toFixed(1) + 'px');
  }
  const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
}
const put = (d, x, y) => { d.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; };
/** Où est cette carte ? 'w', une colonne, { slot } ou null. */
const where = c => s.waste.at(-1) === c ? 'w' : s.cols.findIndex(k => k.o.includes(c) || k.h.includes(c));
/** Décalages d'une colonne, resserrés s'il n'y a pas la place. */
function rows(c) {
  let a = 11, b = 25; const room = L.floor - L.top - L.ch, need = c.h.length * a + Math.max(0, c.o.length - 1) * b; if (need > room) { a = 6; b = Math.max(17, Math.min(25, (room - c.h.length * a) / Math.max(1, c.o.length - 1))); }
  return [...c.h.map((x, i) => [x, i * a, true]), ...c.o.map((x, i) => [x, c.h.length * a + i * b, false])];
}
function paint() {
  const show = (c, x, y, z, { dos = false, live = false, cover = false, seat = false, pick = false, gone = false } = {}) => {
    const d = el.get(c); if (!d) return; const held = drag?.on && drag.cards.includes(c); if (!held) { put(d, x, y); d.style.zIndex = z; }
    for (const [k, v] of Object.entries({ dos, prenable: live && !over, couverte: cover, assise: seat, choisie: pick, tiree: held })) d.classList.toggle(k, !!v); d.style.width = seat ? L.sw + 'px' : ''; d.style.height = seat ? L.hh + 'px' : ''; d.tabIndex = live ? 0 : -1; d.hidden = gone; d.setAttribute('aria-label', dos ? 'Carte cachée' : (chief(c) ? 'Chef de famille : ' : '') + text(c));
  };
  s.cols.forEach((c, i) => rows(c).forEach(([x, y, dos], k, all) => show(x, L.x(i), L.top + y, 10 + i * 40 + k, { dos, live: !dos, cover: !dos && k < all.length - 1, pick: sel === i && !dos })));
  s.stock.forEach((c, i) => show(c, L.px, L.py - Math.min(4, i), 600 + i, { dos: true, gone: i < s.stock.length - 3 && !dealing }));
  s.waste.forEach((c, i) => { const k = s.waste.length - 1 - i; show(c, L.wx - Math.min(2, k) * 6, L.py, 650 + i, { live: !k, pick: !k && sel === 'w', gone: k > 3 }); });
  s.slots.forEach((q, i) => { if (q) q.got.forEach(c => show(c, L.sx(i), L.sy, chief(c) ? 560 : 500, { seat: true })); counts[i].hidden = !q; if (q) counts[i].textContent = `${q.got.length - 1} sur ${s.size[q.f]}`; });
  for (const f of s.done) el.forEach((d, c) => { if (fam(c) === f && !d.classList.contains('part')) d.hidden = true; });
  chairs.forEach((d, i) => { d.classList.toggle('vise', drag?.to?.slot === i); d.setAttribute('aria-label', s.slots[i] ? `Chaise ${i + 1} : ${words[s.slots[i].f][0]}` : `Chaise ${i + 1}, libre`); }); places.forEach((d, i) => { d.classList.toggle('vise', drag?.to?.col === i && !s.cols[i].o.length); d.hidden = s.cols[i].o.length > 0; });
  $('coups').textContent = `${s.left} coup${s.left > 1 ? 's' : ''}`; $('titre').classList.toggle('peu', s.left <= 5 && !over); $('pioche').firstElementChild.textContent = s.stock.length || ''; $('pioche').classList.toggle('retour', !s.stock.length && s.waste.length > 0); $('pioche').setAttribute('aria-label', s.stock.length ? `Piocher, ${s.stock.length} cartes` : 'Reprendre les cartes de la pioche');
  $('undo').disabled = !past.length; $('hint').disabled = !g.hints; $('hint').lastElementChild.textContent = g.hints; $('chair').disabled = !g.chair; $('chair').lastElementChild.textContent = '+1';
}
let dealing = false;
/** Fait surgir le décor au rythme des cartes placées et des familles réunies. Le premier convive attend déjà. */
function raise() { const seated = s.slots.reduce((n, q) => n + (q ? q.got.length : 0), s.done.reduce((n, f) => n + s.size[f] + 1, 0)), n = 1 + Math.round((pops.length - 1) * (seated / el.size + s.done.length / s.size.length) / 2); let up = 0; pops.forEach((p, i) => { if (i < n && !p.classList.contains('up')) { p.style.setProperty('--d', up * .12 + 's'); up++; } p.classList.toggle('up', i < n); }); return up; }
let hush; const say = (t, ms = 4000) => { clearTimeout(hush); $('say').textContent = t; if (t) hush = setTimeout(() => { $('say').textContent = ''; }, ms); };

/* ---------- jouer ---------- */
const keep = () => { past.push(JSON.stringify(s)); if (past.length > 150) past.shift(); };
const unlight = () => document.querySelectorAll('.indice').forEach(e => e.classList.remove('indice'));
function refuse(from, to) {
  const f = fam(group(s, from)[0]), cards = group(s, from), t = text(cards.at(-1)); g.wrong++; sel = null; play('faux'); navigator.vibrate?.(20); paint();
  cards.forEach(c => { const d = el.get(c); d.classList.remove('non'); d.offsetWidth; d.classList.add('non'); setTimeout(() => d.classList.remove('non'), 400); });
  const q = to.slot != null && s.slots[to.slot], col = to.col != null && s.cols[to.col];
  say(to.slot != null ? q ? `« ${t} » n’est pas dans la famille « ${words[q.f][0]} ».` : 'Seul un chef de famille prend une chaise libre.' : fam(col.o[0]) === f ? 'Un chef ferme sa pile. Donne-lui une chaise d’abord.' : `« ${t} » et « ${text(col.o.at(-1))} » ne sont pas de la même famille.`, 2800);
}
function go(from, to) {
  if (!can(s, from, to)) { const c = to.col != null && s.cols[to.col]; if (to.col === from || (c && !c.o.length)) { sel = null; return paint(); } return refuse(from, to); }
  unlight(); say(''); keep(); const cards = [...group(s, from)], r = move(s, from, to); sel = null; idle = 0; navigator.vibrate?.(8);
  if (r.seated != null) {
    play('assis'); const q = s.slots[to.slot], n = q ? q.got.length : s.size[r.seated]; cards.forEach((_, i) => note(Math.max(0, n - cards.length + i), .05 + i * .09)); hop(); burst(L.sx(to.slot) + L.sw / 2, L.sy + L.hh / 2, 8, .55);
    if (r.full != null) { cards.forEach(c => Object.assign(el.get(c).style, { zIndex: 950 })); depart(r.full, to.slot, cards); } else setTimeout(() => { if (raise()) play('surgit'); }, 380);
  } else play('pose');
  if (r.flip != null) play('retourne', { after: .12 });
  persist(); paint(); if (r.seated != null) { const c = counts[to.slot]; c.classList.remove('bat'); c.offsetWidth; c.classList.add('bat'); }
  after();
}
/** La famille au complet quitte sa chaise et rejoint la scène, où quelqu'un surgit. */
function depart(f, slot, last) {
  const all = [...el].filter(([c]) => fam(c) === f), next = pops.filter(p => !p.classList.contains('up'))[0] || pops[0], x = L.PW * parseFloat(next.style.left) / 100; say(`Famille « ${words[f][0]} » au complet !`, 2600);
  all.forEach(([c, d], i) => { d.classList.remove('dos', 'choisie', 'tiree', 'prenable'); d.classList.add('part', 'assise'); d.style.width = L.sw + 'px'; d.style.height = L.hh + 'px'; put(d, L.sx(slot), L.sy); d.offsetWidth; d.style.zIndex = 950 + i; d.style.transitionDelay = .12 + i * .035 + 's'; d.style.transform = `translate(${Math.max(20, Math.min(L.PW - 20, x)) - L.sw / 2}px,${L.sh * .55}px) scale(.25) rotate(${i % 2 ? 200 : -160}deg)`; });
  setTimeout(() => { all.forEach(([, d]) => { d.hidden = true; d.classList.remove('part'); d.style.transitionDelay = ''; }); if (!s.done.includes(f)) return paint(); }, 1000);
  setTimeout(() => { if (raise()) { play('surgit'); play('verre', { after: .15 }); } hop(true); burst(Math.max(30, Math.min(L.PW - 30, x)), L.sh * .5, 26, 1.1, true); }, 560);
}
function hop(all) { pops.filter(p => p.matches('.convive.up')).forEach((p, i) => { if (!all && i % 2 !== s.left % 2) return; p.classList.remove('hop'); p.offsetWidth; p.classList.add('hop'); setTimeout(() => p.classList.remove('hop'), 520); }); }
function pull() {
  if (over || busy) return; unlight(); sel = null; if (!s.stock.length && !s.waste.length) return say('La pioche est vide.', 2000); if (!s.left) return after(); keep(); const what = draw(s); play(what === 'carte' ? 'tire' : 'melange'); if (what === 'carte') el.get(s.waste.at(-1)).style.transitionDelay = ''; else say(''); idle++; persist(); paint(); after();
}
$('pioche').onclick = () => { wake(); pull(); };
function after() {
  if (won(s)) return win(); if (s.left <= 0) return lose('Plus de coups !');
  if (stuck(s)) lose('Plus rien à poser !', true); else if (save.level < 8 && idle > s.stock.length + s.waste.length + 1 && idle % 6 === 0) say('Un doute ? L’indice montre un bon coup.', 3500);
}
function tap(from) {
  if (over || busy) return; if (sel != null && sel !== from && from !== 'w') return target({ col: from }); if (from === 'w' ? !s.waste.length : !s.cols[from]?.o.length) return;
  sel = sel === from ? null : from; play('prend'); say(''); paint();
}
function target(to) { if (over || busy) return; if (sel == null) { if (to.slot != null && !s.slots[to.slot]) say('Une chaise pour un chef de famille, la carte jaune.', 2500); return; } go(sel, to); }
function grab(e, c) {
  if (over || busy || drag || (e.button || 0) > 0) return; const from = where(c); if (from === -1) return; wake(); const d = el.get(c), cards = [...group(s, from)], r = app.getBoundingClientRect(), base = cards.map(x => { const b = el.get(x).getBoundingClientRect(); return [b.left - r.left, b.top - r.top]; }); d.setPointerCapture?.(e.pointerId); drag = { id: e.pointerId, from, cards, x: e.clientX, y: e.clientY, on: false, to: null };
  d.onpointermove = e => {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on) { if (Math.hypot(dx, dy) < 7) return; drag.on = true; sel = null; unlight(); say(''); play('prend'); }
    cards.forEach((x, i) => { put(el.get(x), base[i][0] + dx, base[i][1] + dy); }); const cx = base.at(-1)[0] + dx + L.cw / 2, cy = base[0][1] + dy + L.ch / 2, py = e.clientY - r.top; let best = null, far = L.cw * .95;
    // La cible la plus proche : une chaise en haut, sinon une colonne sur toute sa hauteur
    if (Math.min(cy, py) < L.sy + L.hh + 14) s.slots.forEach((_, i) => { const q = Math.hypot(L.sx(i) + L.sw / 2 - cx, (L.sy + L.hh / 2 - Math.min(cy, py)) * .5); if (q < far) { far = q; best = { slot: i }; } });
    else if (cy < L.floor + L.ch * .4) s.cols.forEach((_, i) => { const q = Math.abs(L.x(i) + L.cw / 2 - cx); if (q < far) { far = q; best = { col: i }; } });
    if (best?.col === from) best = null; drag.to = best; paint(); s.cols.forEach((q, i) => q.o.length && el.get(q.o.at(-1)).firstElementChild.firstElementChild.classList.toggle('vise', best?.col === i));
  };
  const end = ok => e => {
    if (!drag || e.pointerId !== drag.id) return; d.onpointermove = d.onpointerup = d.onpointercancel = null; const { on, to } = drag; drag = null; document.querySelectorAll('.vise').forEach(e => e.classList.remove('vise'));
    if (!ok) return paint(); if (!on) return tap(from); cards.forEach(x => el.get(x).classList.remove('tiree')); $('cartes').offsetWidth; if (to) go(from, to); else { play('pose', { vol: .5 }); paint(); }
  };
  d.onpointerup = end(true); d.onpointercancel = end(false);
}
function undo() { if (!past.length || busy) return; const n = s.slots.length; g.s = s = JSON.parse(past.pop()); while (s.slots.length < n) s.slots.push(null); over = false; sel = null; el.forEach(d => { d.classList.remove('part'); d.style.transitionDelay = ''; }); unlight(); say(''); play('pose', { vol: .6 }); persist(); paint(); raise(); }
$('undo').onclick = () => { wake(); undo(); };
$('hint').onclick = () => {
  wake(); if (over || busy || !g.hints) return; unlight(); sel = null; paint(); const m = advise(s); g.hints--; persist(); paint(); play('verre'); if (!m) { $('pioche').classList.add('indice'); return say('Pioche une carte.', 2500); }
  const [from, to] = m; group(s, from).forEach(c => el.get(c).classList.add('indice')); if (to.slot != null) { chairs[to.slot].classList.add('indice'); s.slots[to.slot]?.got.forEach(c => el.get(c).classList.add('indice')); } else if (s.cols[to.col].o.length) el.get(s.cols[to.col].o.at(-1)).classList.add('indice'); else places[to.col].classList.add('indice');
  setTimeout(unlight, 3200);
};
function addChair() { if (!g.chair || busy) return; g.chair = 0; s.slots.push(null); over = false; seats(); measure(); play('assis'); persist(); paint(); chairs.at(-1).animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: calm.matches ? 1 : 400, easing: 'cubic-bezier(.3,1.7,.5,1)' }); say('Une chaise de plus pour ce niveau.', 2500); }
$('chair').onclick = () => { wake(); if (!over) addChair(); };

/* ---------- fin ---------- */
function lose(title, blocked) {
  over = true; paint(); setTimeout(() => {
    if (!over) return; play('perdu'); const left = s.size.length - s.done.length, d = $('lost'); d.children[0].textContent = title; d.children[1].textContent = blocked ? 'Même la pioche ne donne plus rien. Reviens en arrière ou fais de la place.' : `Il restait ${left} famille${left > 1 ? 's' : ''} à réunir.`;
    $('more').hidden = !!blocked || !g.more; $('lost-chair').hidden = !blocked || !g.chair; $('lost-undo').hidden = !past.length; d.showModal();
  }, 500);
}
$('lost').oncancel = e => e.preventDefault();
$('more').onclick = () => { wake(); $('lost').close(); g.more = 0; s.left += 10; over = false; persist(); paint(); say('Dix coups de plus !', 2500); };
$('lost-chair').onclick = () => { wake(); $('lost').close(); addChair(); }; $('lost-undo').onclick = () => { wake(); $('lost').close(); undo(); };
$('again').onclick = () => { wake(); $('lost').close(); turn(true); };
const ENDS = ['Tout le monde est là !', 'Personne ne manque à l’appel.', 'Quelle belle tablée !', 'On ne bouge plus… souriez !', 'La famille, c’est sacré.'];
function win() {
  over = true; const was = save.level, left = s.left; save.level++; save.game = null; persist(); paint(); busy = true;
  setTimeout(() => { pops.forEach((p, i) => { p.style.setProperty('--d', i * .04 + 's'); p.classList.add('up'); }); $('scene').classList.add('fete'); play('gagne'); for (let k = 0; k < 5; k++) setTimeout(() => burst(L.PW * (.12 + .19 * k), L.sh * .75, 20, 1.5, true), k * 110); }, 1150);
  setTimeout(() => {
    play('photo'); $('flash').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }); $('jeu').hidden = $('outils').hidden = true; say('');
    // Le cliché : la scène telle qu'elle est, dans un cadre blanc
    const box = $('photo'), room = box.clientHeight || (L.land ? H : H - L.sh), k = Math.min(1, ((L.land ? W - L.PW : W) - 90) / L.PW, (room || 400) * (L.land ? .44 : .5) / L.sh), f = box.querySelector('figure>div'), c = $('scene').cloneNode(true); c.removeAttribute('id'); c.removeAttribute('style'); c.className = 'fete'; Object.assign(c.style, { position: 'relative', width: L.PW + 'px', height: L.sh + 'px', background: ch.sky, overflow: 'hidden', transform: `scale(${k})`, transformOrigin: '0 0' });
    f.style.width = L.PW * k + 5 + 'px'; f.style.height = L.sh * k + 5 + 'px'; f.replaceChildren(c); box.querySelector('figcaption').textContent = ch.name; box.children[1].textContent = was === LEVELS.length ? `${LEVELS.length} niveaux ! Les plus corsés reviennent, dans un autre ordre.` : `${ENDS[was % ENDS.length]} ${g.wrong ? '' : 'Et sans une erreur ! '}Il restait ${left} coup${left > 1 ? 's' : ''}.`;
    box.hidden = false; busy = false; $('next').focus({ preventScroll: true });
  }, 2350);
}
/** Une nappe propre recouvre l'écran, puis se retire sur le niveau suivant. */
async function turn(again) {
  if (busy) return; busy = true; const p = $('rideau'), c = chapter(save.level), first = (save.level - 1) % PER === 0; for (const v of ['cloth', 'line']) p.style.setProperty('--' + v, c[v]); p.children[0].textContent = `Niveau ${save.level}`; p.children[1].textContent = c.name; p.hidden = false; play('nappe');
  const slide = (a, b, e) => calm.matches ? null : p.animate([{ transform: `translateY(${a}%)` }, { transform: `translateY(${b}%)` }], { duration: 380, easing: e, fill: 'forwards' }).finished.catch(() => { });
  await slide(105, 0, 'cubic-bezier(.2,.8,.3,1)'); open(again); el.forEach(d => { d.style.visibility = 'hidden'; }); await new Promise(ok => setTimeout(ok, calm.matches ? 0 : first ? 850 : 350)); el.forEach(d => { d.style.visibility = ''; }); await slide(0, -105, 'ease-in'); p.getAnimations().forEach(a => a.cancel()); p.hidden = true; busy = false;
}
$('next').onclick = () => { wake(); turn(true); };

/* ---------- confettis ---------- */
const cv = $('confettis'), ctx = cv.getContext('2d'), COL = ['#ffd21f', '#fff', '#e8322c', '#4fc3f7', '#ff7fa3', '#6fbf3a']; let bits = [], raf = 0, last = 0;
function burst(x, y, n, force, paper) { if (calm.matches) return; for (let i = 0; i < n && bits.length < 220; i++) { const a = Math.random() * 6.3, v = (60 + Math.random() * 190) * force; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (paper ? 260 : 50), r: paper ? 4 + Math.random() * 5 : 3 + Math.random() * 3, a, w: (Math.random() - .5) * 12, life: 1, d: paper ? .5 : 1.7, c: COL[Math.floor(Math.random() * (paper ? 6 : 2))], paper }); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; ctx.clearRect(0, 0, W, H); bits = bits.filter(b => (b.life -= dt * b.d) > 0 && b.y < H + 20);
  for (const b of bits) { b.vy += (b.paper ? 420 : 160) * dt; if (b.paper) { b.vx *= 1 - dt; b.vy = Math.min(b.vy, 190); } b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.c; ctx.globalAlpha = Math.min(1, b.life * 3); if (b.paper) { ctx.scale(1, Math.cos(b.a * 1.7)); ctx.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); } else { ctx.beginPath(); ctx.arc(0, 0, b.r * b.life, 0, 7); ctx.fill(); } ctx.restore(); }
  raf = bits.length ? requestAnimationFrame(tick) : 0;
}

/* ---------- réglages ---------- */
const box = $('settings'); let sure = 0;
$('open-settings').onclick = () => { wake(); sure = 0; $('wipe').textContent = 'Effacer ma progression'; box.showModal(); }; $('close').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };
$('set-sound').checked = save.sound; enable(save.sound); $('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); persist(); if (save.sound) { wake(); setTimeout(() => play('pose'), 80); } else sleep(); };
$('restart').onclick = () => { box.close(); if (!over) turn(true); };
$('wipe').onclick = () => { if (busy) return; if (!sure++) { $('wipe').textContent = 'Toucher encore pour tout effacer'; return; } wipe(); box.close(); turn(true); };
// iOS : pas de zoom, ni par pincement ni par double toucher
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('dialog')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else if (save.sound) wake(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { sel = null; paint(); } });
app.addEventListener('scroll', () => { app.scrollTop = app.scrollLeft = 0; });   // un focus ne doit pas décaler la table
let sized; new ResizeObserver(() => { clearTimeout(sized); sized = setTimeout(() => { if (W === app.clientWidth && H === app.clientHeight) return; measure(); paint(); }, 60); }).observe(app);
load(); open(); after();
// Les polices changent la taille des mots
document.fonts?.load('20px Ranchers').then(() => document.fonts.load('700 20px Asap')).then(() => { measure(); paint(); }).catch(() => { });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
