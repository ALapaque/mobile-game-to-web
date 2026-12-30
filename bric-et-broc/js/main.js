import { COLS, ROWS, N, TOP, PER, SLOTS, CHAINS, RESERVES, PRIX, BALAI, COLLE, isItem, isRes, isBox, isDust, movable, lvl, merges, value, orders, pay, bonus, draw, free, drop, pair, found, open as chains } from './regles.js';
import { pic, svg, S, D, L, INK } from './objets.js';
import { GENS, lieu, scene, bric, broc } from './decor.js';
import { save, persist, wipe, stock, start, learn } from './save.js';
import { play, note, wake, sleep, enable, load } from './audio.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)'), css = document.documentElement.style, app = $('app'), PEOPLE = Object.keys(GENS), fr = n => n.toLocaleString('fr-FR');
const name = c => isRes(c) ? RESERVES[c[1]].nom : CHAINS[c.at(-2)].noms[lvl(c) - 1], art = c => isRes(c) ? RESERVES[c[1]].art : CHAINS[c.at(-2)].arts[lvl(c) - 1];
const wait = ms => new Promise(ok => setTimeout(ok, calm.matches ? Math.min(ms, 60) : ms));
let g = save, place, els = [], cellEl = [], pops = [], sel = -1, drag = null, over = false, glue = false, sold = null, cur = 31, held = -1, idle = 0, epoch = 0;
let W = 0, H = 0, PW = 0, u = 50, bx = 0, by = 0, sh = 0, bh = 80, oh = 56, barY = 0, perch = [0, 0, 60];

/* ---------- mise en page ---------- */
function layout() {
  W = app.clientWidth; H = app.clientHeight; const p = document.createElement('div'); p.style.cssText = 'position:absolute;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; app.append(p); const cs = getComputedStyle(p), st = parseFloat(cs.paddingTop) || 0, sb = parseFloat(cs.paddingBottom) || 0; p.remove();
  const wide = W > H * 1.15, bar = 74 + Math.max(4, sb * .7), top = Math.max(10, st); PW = wide ? Math.min(W * .46, 560) : W; const bw = wide ? W - PW : W;
  const least = Math.max(152 + st * .7, H * .27); u = Math.floor(Math.min((bw - 12) / COLS, (H - 14 - (wide ? 14 : bar + least)) / ROWS, 84)); const tw = u * COLS, th = u * ROWS;
  bx = Math.round((wide ? PW : 0) + (bw - tw) / 2); by = Math.round(wide ? (H - th) / 2 : H - bar - th - 4); sh = wide ? H - bar - 10 : by - 12; barY = H - bar;
  oh = Math.round(Math.max(46, Math.min(62, sh * .22, PW / 3 * .5))); bh = Math.round(Math.min(PW * .26, sh * .34, 130)); const hide = Math.round(oh * .8), sol = Math.round(hide - 12 + bh * .52), box = (d, x, y, w, h) => Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  css.setProperty('--u', u + 'px'); css.setProperty('--bh', bh + 'px'); css.setProperty('--oh', oh + 'px'); css.setProperty('--sous', top + 40 + 'px'); css.setProperty('--pw', PW + 'px'); css.setProperty('--ph', Math.round(Math.min(PW * .5, (sh - sol - top - 4))) + 'px');
  box($('scene'), 0, 0, PW, sh); $('sol').style.height = sol + 'px'; $('decor').style.bottom = sol - 5 + 'px'; box($('nappe'), 0, wide ? 0 : sh, W, wide ? H : H - sh);
  box($('clients'), 0, sh - hide - bh + 12, PW, bh - 12 + oh); css.setProperty('--cache', oh - 14 + 'px');
  box($('table'), bx, by, tw, th); $('cases').style.gridTemplate = `repeat(${ROWS},1fr)/repeat(${COLS},1fr)`; box($('bar'), 0, barY + 2, PW, 68);
  document.querySelector('header').style.width = PW + 'px'; const fh = Math.max(200, H - by - th * .55); Object.assign($('fin').style, { left: 0, width: PW + 'px', bottom: 0, minHeight: fh + 'px', paddingBottom: Math.max(16, sb) + 'px' }); Object.assign($('say').style, { left: PW / 2 + 'px', top: Math.round(top + 58) + 'px' });
  const f = Math.round(Math.max(42, Math.min(70, bh * .66))); $('bric').style.width = f + 'px'; perch = [PW / 3 - f * .5, sh - oh * .3 - f * .98, f]; if (!flying) seat();
  const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); els.forEach((e, i) => e && at(e, i));
}
const X = i => (i % COLS) * u, Y = i => Math.floor(i / COLS) * u, mid = i => [bx + X(i) + u / 2, by + Y(i) + u / 2];
const at = (e, i) => { e.style.transform = `translate(${X(i)}px,${Y(i)}px)`; };

/* ---------- la table ---------- */
function make(i, cls = '') {
  const c = g.cells[i]; els[i]?.remove(); els[i] = null; if (!c) return null; const e = document.createElement('div'); e.className = `o ${isRes(c) ? 'res' : isBox(c) ? 'box' : isDust(c) ? 'poussiere' : ''} ${cls}`;
  e.innerHTML = isBox(c) ? `<img src="${pic('carton')}" alt="">` : `<img src="${pic(art(c))}" alt="" draggable="false">` + (isDust(c) ? `<img src="${pic('toile')}" alt="">` : ''); at(e, i); $('objets').append(e); els[i] = e; return e;
}
const bump = (e, cls) => { if (!e) return; e.classList.remove('saut', 'non', 'presse', 'appel'); e.offsetWidth; e.classList.add(cls); };
function board() { $('objets').innerHTML = ''; els = Array(N).fill(null); g.cells.forEach((_, i) => make(i)); }
/** Tout ce qui dépend de la table : objets demandés, clients prêts, panneau du bas. */
function paint() {
  const want = new Set(); g.act.forEach((o, k) => { const c = $('clients').children[k]; if (!o || busy.has(k)) return; const f = found(g.cells, o); f.forEach((i, q) => { if (i >= 0) want.add(i); const s = c.querySelectorAll('.note>span')[q]; if (s) s.className = o.ok[q] ? 'donne' : i >= 0 ? 'la' : ''; }); const ready = !over && f.every(i => i !== -1); if (ready && !c.classList.contains('pret') && !c.classList.contains('cache')) play('cui', { vol: .5 }); c.classList.toggle('pret', ready); c.setAttribute('aria-label', `Client ${k + 1}, demande ${o.it.map(name).join(' et ')}${ready ? ', prêt à être servi' : ''}`); });
  els.forEach((e, i) => { if (e) e.classList.toggle('demande', want.has(i)); });
  cellEl.forEach((c, i) => { c.className = ((i % COLS + Math.floor(i / COLS)) % 2 ? 'b' : '') + (sel === i || held === i ? ' choisi' : '') + (keys && cur === i ? ' ici' : '') + (drag?.on && drag.over === i ? merges(g.cells[drag.i], g.cells[i]) ? ' vise' : ' vise libre' : ''); });
  $('coins').textContent = fr(g.coins - owed); $('lieu').textContent = `${place.nom}, ${g.served}/${PER}`; panel();
}
let keys = false;
function panel() {
  const [b, s] = $('fiche').children, act = $('agir'), c = g.cells[sel] || ''; act.hidden = true; b.textContent = ''; act.onclick = null;
  if (glue) { b.textContent = 'Colle magique'; s.textContent = 'Touche l’objet à améliorer.'; act.hidden = false; act.textContent = 'Annuler'; act.onclick = () => { glue = false; paint(); }; return; }
  if (sold) { b.textContent = 'Vendu !'; s.textContent = `${name(sold.c)}, ${sold.v} pièce${sold.v > 1 ? 's' : ''}`; act.hidden = false; act.textContent = 'Annuler'; act.onclick = unsell; return; }
  if (isItem(c)) { b.textContent = name(c); s.textContent = lvl(c) === TOP ? 'Le plus beau de sa famille' : `Niveau ${lvl(c)} sur ${TOP}`; act.hidden = false; act.textContent = value(c) ? `Vendre ${value(c)}` : 'Jeter'; act.onclick = () => { wake(); sell(sel); }; return; }
  if (isRes(c) && g.level > 1) { const k = +c[1]; b.textContent = name(c); s.textContent = `Niveau ${g.up[k] + 1} sur 5`; if (g.up[k] < 4) { act.hidden = false; act.textContent = 'Améliorer'; act.onclick = shop; } return; }
  s.textContent = tip();
}
function tip() {
  if (g.act.some(o => o && found(g.cells, o).every(i => i !== -1))) return 'Un client peut être servi. Touche-le !'; const full = free(g.cells, 31) < 0, p = pair(g.cells);
  if (full && !p) return 'Plus de place : glisse un objet sur moi, je le rachète.'; if (full) return 'La table est pleine, fusionne des objets.'; if (g.level > 1 || g.served > 3) return 'Touche ici pour voir le catalogue.';
  return p ? 'Glisse un objet sur son jumeau.' : 'Touche la malle pour en sortir un objet.';
}
let hush; const say = (t, ms = 3200) => { clearTimeout(hush); $('say').textContent = t; if (t) hush = setTimeout(() => { $('say').textContent = ''; }, ms); };

/* ---------- les gestes ---------- */
function known(i) { const c = g.cells[i], first = learn(c); if (first && lvl(c) > 1) say(`Nouveau : ${name(c)}`); }
function produce(i) {
  const k = +g.cells[i][1], to = free(g.cells, i); bump(els[i], 'presse'); if (to < 0) { play('refus'); bump(els[i], 'non'); say('Plus de place sur la table.'); return; }
  const asked = g.act.flatMap(o => o ? o.it.filter((_, q) => !o.ok[q]) : []).map(c => c[0]); g.cells[to] = draw(k, g.up[k], g.level, asked); play('sort', { rate: .9 + Math.random() * .25 }); navigator.vibrate?.(6);
  const e = make(to, 'saut'); e.style.transition = 'none'; at(e, i); e.offsetWidth; e.style.transition = ''; e.style.transitionDuration = '.28s'; at(e, to); setTimeout(() => { e.style.transitionDuration = ''; }, 300); known(to); done();
}
function done() { if (isItem(g.cells[sel] || '') === false && !isRes(g.cells[sel] || '')) sel = -1; settle(); persist(); paint(); }
/** Une réserve débloquée attend parfois qu'une case se libère. */
function settle() { stock().forEach(([, i]) => { make(i, 'saut'); burst(...mid(i), 16, 1); play('colle'); sel = i; }); }
function release(a, b) {
  const c = g.cells[a], r = drop(g.cells, a, b); sold = null; if (!r) { at(els[a], a); if (a !== b) { play('refus'); bump(els[b], 'non'); if (isBox(g.cells[b])) say('Fusionne juste à côté du carton pour l’ouvrir.'); else if (isDust(g.cells[b])) say(`Apporte ${name(g.cells[b]).toLowerCase()} pour libérer l’objet.`); } return paint(); }
  if (r.t === 'merge') {
    els[a].remove(); els[a] = null; make(b, 'saut'); const L = lvl(g.cells[b]); play('fusion', { rate: .9 + L * .06 }); note(L, .03); note(L + 2, .11); if (L > 4) note(L + 4, .19); navigator.vibrate?.(12); burst(...mid(b), 8 + L * 3, .7 + L * .08); sel = b; known(b);
    r.opened.forEach(i => unbox(i));
  } else { const e = els[a]; els[a] = els[b]; els[b] = e; at(e, b); if (els[a]) at(els[a], a); play('pose', { vol: r.t === 'swap' ? 1 : .8 }); sel = b; }
  done();
}
function unbox(i) { play('carton', { rate: .95 + Math.random() * .2 }); paper(...mid(i)); if (g.cells[i]) { make(i, 'saut'); if (isItem(g.cells[i])) known(i); } else { els[i]?.remove(); els[i] = null; coins(3, ...mid(i)); } }
function coins(n, x, y, show = n) { g.coins += n; persist(); for (let k = 0; k < Math.min(9, 2 + show / 4); k++) { if (calm.matches) break; const to = $('shop').getBoundingClientRect(), r = app.getBoundingClientRect(); bits.push({ coin: 1, x, y, sx: x + (Math.random() - .5) * 70, sy: y - 20 - Math.random() * 50, x0: x, y0: y, tx: to.left - r.left + 33, ty: to.top - r.top + 24, t: -k * .05 }); } run(); }
function sell(i) { const c = g.cells[i]; if (!isItem(c)) return; const v = value(c); g.cells[i] = ''; els[i].remove(); els[i] = null; const b = $('broc').getBoundingClientRect(), r = app.getBoundingClientRect(); if (v) { play('vend'); coins(v, b.left - r.left + 30, b.top - r.top + 10); } else play('pose'); sel = -1; done(); sold = { c, v, i }; paint(); }
function unsell() { const { c, v, i } = sold, to = g.cells[i] ? free(g.cells, i) : i; if (to < 0 || g.coins < v) return; g.coins -= v; g.cells[to] = c; make(to, 'saut'); play('pose'); sold = null; sel = to; done(); }
function tap(i) {
  const c = g.cells[i]; sold = null;
  if (glue) { if (isItem(c) && lvl(c) < TOP) { glue = false; g.coins -= COLLE; g.cells[i] = c[0] + (lvl(c) + 1); make(i, 'saut'); play('colle'); burst(...mid(i), 26, 1.2); known(i); sel = i; return done(); } if (isItem(c)) { say('Cet objet est déjà le plus beau.'); return; } glue = false; }
  if (isBox(c)) { bump(els[i], 'non'); play('refus', { vol: .6 }); say('Fusionne juste à côté du carton pour l’ouvrir.'); } else if (isDust(c)) { bump(els[i], 'non'); play('refus', { vol: .6 }); say(`Sous la toile : ${name(c).toLowerCase()}. Apporte le même objet.`); }
  else if (isRes(c)) { sel = i; produce(i); } else if (c) { sel = sel === i ? -1 : i; if (sel === i) { play('prend'); bump(els[i], 'saut'); els[i].classList.remove('saut'); } } else sel = -1; paint();
}
const cellAt = (x, y) => { const a = Math.floor((x - bx) / u), b = Math.floor((y - by) / u); return a < 0 || b < 0 || a >= COLS || b >= ROWS ? -1 : b * COLS + a; }, here = e => { const r = app.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const inside = (el, x, y, m = 8) => { const r = el.getBoundingClientRect(), a = app.getBoundingClientRect(); return x > r.left - a.left - m && x < r.right - a.left + m && y > r.top - a.top - m && y < r.bottom - a.top + m; };
$('table').onpointerdown = e => {
  if (over || drag || (e.button || 0) > 0) return; wake(); poke(); keys = false; held = -1; const [x, y] = here(e), i = cellAt(x, y); if (i < 0) return; $('table').setPointerCapture?.(e.pointerId); drag = { i, id: e.pointerId, x, y, on: false, over: -1, touch: e.pointerType === 'touch' };
};
$('table').onpointermove = e => {
  if (!drag || e.pointerId !== drag.id) return; const [x, y] = here(e), el = els[drag.i]; if (!drag.on) { if (Math.hypot(x - drag.x, y - drag.y) < 7 || !movable(g.cells[drag.i]) || glue) return; drag.on = true; sel = -1; sold = null; el.classList.add('tire'); el.classList.remove('saut', 'appel'); play('prend'); }
  const up = drag.touch ? u * .3 : 0; el.style.transform = `translate(${x - bx - u / 2}px,${y - by - u / 2 - up}px)`; const o = cellAt(x, y - up * .5); $('broc').classList.toggle('faim', isItem(g.cells[drag.i]) && inside($('broc'), x, y)); if (o !== drag.over) { drag.over = o; paint(); }
};
const lift = ok => e => {
  if (!drag || e.pointerId !== drag.id) return; const d = drag, [x, y] = here(e); drag = null; $('broc').classList.remove('faim'); if (!d.on) { if (ok) tap(d.i); return; } const c = g.cells[d.i]; els[d.i].classList.remove('tire'); if (!ok) { at(els[d.i], d.i); return paint(); }
  if (inside($('broc'), x, y) && isItem(c)) return sell(d.i);
  const k = [...$('clients').children].findIndex(q => inside(q, x, y, 0)); if (k >= 0 && y < by && g.act[k] && !busy.has(k)) { const q = g.act[k].it.findIndex((v, q) => v === c && !g.act[k].ok[q]); if (q >= 0) { at(els[d.i], d.i); return give(k, [[q, d.i]]); } play('refus'); say('Ce client demande autre chose.'); at(els[d.i], d.i); return paint(); }
  if (d.over < 0) { at(els[d.i], d.i); return paint(); } release(d.i, d.over);
};
$('table').onpointerup = lift(true); $('table').onpointercancel = lift(false);
// Au clavier : flèches, puis Entrée pour prendre et poser
$('table').onkeydown = e => {
  const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[e.key]; if (over) return; if (m) { e.preventDefault(); const x = cur % COLS + (Math.abs(m) === 1 ? m : 0), y = Math.floor(cur / COLS) + (Math.abs(m) === 1 ? 0 : m / COLS); if (x >= 0 && x < COLS && y >= 0 && y < ROWS) cur = y * COLS + x; keys = true; const c = g.cells[cur]; $('table').setAttribute('aria-label', `Ligne ${Math.floor(cur / COLS) + 1}, colonne ${cur % COLS + 1} : ${!c ? 'vide' : isBox(c) ? 'carton' : name(c) + (isDust(c) ? ', sous une toile' : '')}`); return paint(); }
  if (e.key !== 'Enter' && e.key !== ' ') { if (e.key === 'Escape') { held = -1; glue = false; paint(); } return; } e.preventDefault(); wake(); poke(); keys = true; if (held >= 0) { const a = held; held = -1; if (a !== cur) release(a, cur); return paint(); } if (isItem(g.cells[cur]) && !glue) { held = cur; sel = cur; play('prend'); return paint(); } tap(cur);
};

/* ---------- les clients ---------- */
function dress(k) {
  const o = g.act[k], c = $('clients').children[k]; c.classList.remove('pret', 'joie'); if (!o) { c.classList.add('cache'); c.tabIndex = -1; return; }
  const who = PEOPLE[(g.level * 3 + o.k) % PEOPLE.length]; c.innerHTML = `<span class="fenetre"><span class="buste">${svg(GENS[who](), 100, 104)}</span></span><span class="note">${o.it.map(v => `<span><img src="${pic(art(v))}" alt=""></span>`).join('')}</span>`; c.tabIndex = 0; c.offsetWidth; c.classList.remove('cache');
}
function serve(k) {
  if (over) return; wake(); poke(); const o = g.act[k], c = $('clients').children[k]; if (!o || busy.has(k) || c.classList.contains('cache')) return; const f = found(g.cells, o).map((i, q) => [q, i]).filter(([, i]) => i >= 0);
  if (!f.length) { play('refus', { vol: .6 }); const q = o.ok.indexOf(false), v = o.it[q]; say(`Il me faut : ${o.it.filter((_, q) => !o.ok[q]).map(v => name(v).toLowerCase()).join(' et ')}.`); const r = els[g.cells.indexOf('G' + RESERVES.findIndex(r => r.chains.some(([a]) => a === v[0])))]; bump(r, 'appel'); return; } give(k, f);
}
/** Donne des objets [n° dans la commande, case]. La table change tout de suite, la pie fait le spectacle. */
function give(k, list) {
  const o = g.act[k], c = $('clients').children[k], run = epoch; sold = null; glue = false; const go = list.map(([q, i]) => { const v = g.cells[i]; o.ok[q] = true; g.cells[i] = ''; const from = mid(i); els[i].remove(); els[i] = null; return [v, from, c.querySelectorAll('.note>span')[q]]; }), full = o.ok.every(Boolean);
  const last = full && g.served + 1 === PER, sum = pay(o.it); c.classList.remove('pret'); sel = -1; if (drag && list.some(([, i]) => i === drag.i)) drag = null;
  if (full) { busy.add(k); g.served++; g.coins += sum; owed += sum; const it = orders(g.level)[g.next]; g.act[k] = it ? { k: g.next++, it, ok: it.map(() => false) } : null; if (last) over = true; }
  settle(); persist(); paint(); const tx = PW / 3 * (k + .5), ty = sh - oh * .3;
  carry(go, tx, ty).then(async () => {
    const gone = () => run !== epoch; if (gone()) return; if (!full) return paint(); c.classList.add('joie'); play('merci'); burst(tx, ty - bh * .5, 20, 1.1); owed -= sum; coins(0, tx, ty, sum); paint(); await wait(260); if (gone()) return; if (raise()) play('surgit');
    await wait(520); if (gone()) return; c.classList.add('cache'); if (last) return win(); await wait(330); if (gone()) return; dress(k); busy.delete(k); paint(); setTimeout(() => gone() || paint(), 460);
  });
}
const busy = new Set(); let owed = 0;   // clients en train d'être servis, et pièces pas encore arrivées dans la caisse
/** Lève autant d'éléments du décor que de clients servis. */
function raise(all) { const n = all ? pops.length : 1 + Math.round((pops.length - 1) * g.served / PER); let up = 0; pops.forEach((p, i) => { if (i < n && !p.classList.contains('up')) up++; p.classList.toggle('up', i < n); }); return up; }

/* ---------- Bric la pie ---------- */
let flying = 0, pos = [0, 0]; const B = $('bric'); B.innerHTML = bric();
function seat() { pos = [perch[0], perch[1]]; B.style.transform = `translate(${pos[0]}px,${pos[1]}px)`; }
function hopTo(x, y, ms, load) {
  const [a, b] = pos, dir = x < a - 4 ? -1 : 1, up = Math.min(90, 30 + Math.hypot(x - a, y - b) * .16), fr = [...Array(13)].map((_, i) => { const t = i / 12, e = t * t * (3 - 2 * t); return [a + (x - a) * e, b + (y - b) * e - Math.sin(t * Math.PI) * up]; }); pos = [x, y];
  const o = { duration: ms, fill: 'forwards' }; load?.animate(fr.map(([x, y]) => ({ transform: `translate(${x + perch[2] * .5 - u * .5}px,${y + perch[2] * .62}px)` })), o); const A = B.animate(fr.map(([x, y]) => ({ transform: `translate(${x}px,${y}px) scaleX(${dir})` })), o); return A.finished.catch(() => { }).then(() => { B.style.transform = `translate(${x}px,${y}px) scaleX(${dir})`; A.cancel(); });
}
const ghost = (c, [x, y]) => { const e = document.createElement('div'); e.className = 'vole'; e.style.width = u + 'px'; e.innerHTML = `<img src="${pic(art(c))}" alt="">`; e.style.transform = `translate(${x - u / 2}px,${y - u / 2}px)`; app.append(e); return e; };
function carry(go, tx, ty) {
  if (calm.matches) return Promise.resolve(); const f = perch[2], gs = go.map(([c, m]) => ghost(c, m)), end = () => { gs.forEach(e => e.remove()); go.forEach(([, , s]) => { if (s) s.className = 'donne'; }); };
  const alone = k => { const [x, y] = go[k][1]; return gs[k].animate([{ transform: `translate(${x - u / 2}px,${y - u / 2}px)` }, { transform: `translate(${(x + tx) / 2 - u / 2}px,${(y + ty) / 2 - u * 1.6}px) scale(1.15)`, offset: .5 }, { transform: `translate(${tx - u / 2}px,${ty - u / 2}px) scale(.7)` }], { duration: 420, delay: 60 * k, fill: 'forwards', easing: 'ease-in-out' }).finished.catch(() => { }); };
  // La pie est déjà partie : les objets y vont tout seuls. Sinon elle porte le premier et les autres la suivent.
  if (flying) { play('ailes', { rate: 1.3 }); return Promise.all(go.map((_, k) => alone(k))).then(end); }
  flying = 1; B.classList.add('vol'); play('ailes'); const [x, y] = go[0][1], job = hopTo(x - f * .5, y - f * .62 - u * .5, 300).then(() => { play('cui', { vol: .8 }); go.slice(1).forEach((_, k) => alone(k + 1)); return hopTo(tx - f * .5, ty - f * .62 - u * .5, 420, gs[0]); }).then(end);
  job.then(() => hopTo(perch[0], perch[1], 340)).then(() => { flying = 0; B.classList.remove('vol'); seat(); }); return job;
}

/* ---------- éclats, papier, pièces ---------- */
const cv = $('eclats'), ctx = cv.getContext('2d'); let bits = [], raf = 0, last = 0; const COL = ['#ffc53d', '#fff6e4', '#ff7fa6', '#5fd0c4', '#e0483e', '#8fb2ff'];
function burst(x, y, n, force, conf) { if (calm.matches) return; for (let i = 0; i < n && bits.length < 220; i++) { const a = Math.random() * 6.3, v = (60 + Math.random() * 170) * force; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (conf ? 260 : 50), r: conf ? 5 + Math.random() * 5 : 4 + Math.random() * 4, a, w: (Math.random() - .5) * 12, life: 1, d: conf ? .45 : 1.9, c: COL[Math.floor(Math.random() * (conf ? 6 : 3))], conf }); } run(); }
function paper(x, y) { if (calm.matches) return; for (let i = 0; i < 9; i++) bits.push({ x: x + (Math.random() - .5) * u * .6, y: y + (Math.random() - .5) * u * .6, vx: (Math.random() - .5) * 190, vy: -60 - Math.random() * 130, r: 5 + Math.random() * 6, a: Math.random() * 6, w: (Math.random() - .5) * 10, life: 1, d: 1.7, c: i % 3 ? '#d8a066' : '#f4dcae', conf: 1 }); run(); }
function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; ctx.clearRect(0, 0, W, H); bits = bits.filter(b => b.coin ? (b.t += dt * 1.6) < 1 : (b.life -= dt * b.d) > 0 && b.y < H + 20); ctx.lineWidth = 2; ctx.strokeStyle = INK;
  for (const b of bits) {
    if (b.coin) { const t = Math.max(0, b.t), q = t * t, o = 2 * t * (1 - t); b.x = b.x0 * (1 - t) ** 2 + b.sx * o + b.tx * q; b.y = b.y0 * (1 - t) ** 2 + (b.sy - 60) * o + b.ty * q; if (b.t < 0) continue; ctx.beginPath(); ctx.ellipse(b.x, b.y, 8 * Math.max(.25, Math.abs(Math.cos(t * 11))), 8, 0, 0, 7); ctx.fillStyle = '#ffc53d'; ctx.fill(); ctx.stroke(); continue; }
    b.vy += (b.conf ? 420 : 200) * dt; if (b.conf) { b.vx *= 1 - dt; b.vy = Math.min(b.vy, 190); } b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.c; ctx.globalAlpha = Math.min(1, b.life * 3);
    if (b.conf) { ctx.scale(1, Math.cos(b.a * 1.7)); ctx.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); } else { ctx.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, l = (i % 2 ? .36 : 1) * b.r * (.5 + b.life * .7); ctx.lineTo(Math.cos(w) * l, Math.sin(w) * l); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke(); } ctx.restore();
  }
  raf = bits.length ? requestAnimationFrame(tick) : 0;
}

/* ---------- niveaux ---------- */
const lower = p => p.nom[0].toLowerCase() + p.nom.slice(1);
function open() {
  epoch++; place = lieu(g.level); over = g.served >= PER; sel = -1; glue = false; sold = null; drag = null; owed = 0; busy.clear();
  for (const [k, v] of Object.entries({ sky: place.sky, sol: place.sol, nappe: place.nappe, fonce: place.fonce, case: place.case, case2: place.case2 })) css.setProperty('--' + k, v); document.querySelector('meta[name=theme-color]').content = place.sky;
  $('level').textContent = `Niveau ${g.level}`; $('decor').innerHTML = scene(place); pops = [...$('decor').querySelectorAll('.pop')]; stock(); g.cells.forEach(learn); persist(); board(); layout(); [0, 1, 2].forEach(dress); $('fin').hidden = true; $('decor').offsetWidth; raise(); paint(); if (over) win();
}
function win() {
  over = true; raise(true); play('gagne'); play('merci', { after: .25 }); for (let k = 0; k < 5; k++) setTimeout(() => burst(PW * (.12 + .19 * k), sh * .7, 22, 1.5, true), k * 110); const next = lieu(g.level + 1), more = RESERVES.flatMap(r => r.chains).find(c => c[1] === g.level + 1);
  $('fin').children[0].textContent = place.fin; $('fin').children[1].textContent = `Prime : ${bonus(g.level)} pièces.` + (more ? ` Bientôt au stand : ${CHAINS[more[0]].nom.toLowerCase()} !` : ''); $('next').textContent = `Direction ${lower(next)}`; $('fin').hidden = false; $('next').focus({ preventScroll: true });
}
let turning = false;
async function turn(change) {
  if (turning) return; turning = true; const r = $('rideau'), anim = async (a, b, ms, ease) => { if (!calm.matches) await r.animate([{ transform: `translateY(${a}%)` }, { transform: `translateY(${b}%)` }], { duration: ms, easing: ease, fill: 'forwards' }).finished.catch(() => { }); };
  r.children[0].innerHTML = broc(); r.children[1].textContent = 'On remballe !'; r.children[2].textContent = ''; r.hidden = false; play('rideau'); await anim(-102, 0, 420, 'cubic-bezier(.5,0,.6,1)'); change(); open(); pops.forEach(p => p.classList.remove('up')); r.children[1].textContent = place.nom; r.children[2].textContent = `Niveau ${g.level}`; await wait(900); play('rideau'); await anim(0, -102, 420, 'cubic-bezier(.5,0,.7,1)'); r.hidden = true; r.getAnimations().forEach(a => a.cancel()); turning = false; raise(); play('surgit');
}
$('next').onclick = () => { wake(); turn(() => { g.coins += bonus(g.level); g.level++; Object.assign(g, start(g.level)); persist(); }); };

/* ---------- atelier, catalogue, réglages ---------- */
const TOOL = { balai: svg(L('M70 8L42 54', INK, 11) + L('M70 8L42 54', '#c9743c', 5) + S('M30 46l24 15l-10 32q-20 2-34-14Z', '#ffc53d') + L('M24 74l-6 8M33 80l-6 9', INK, 3)), colle: svg(S('M42 22h16l4 14q14 4 14 18v32q0 8-8 8H32q-8 0-8-8V54q0-14 14-18Z', '#7b4fd0') + S('M44 6h12v16H44Z', '#ffc53d') + D(50, 66, 15, '#fff6e4') + S('M50 55l3.500 7.500l8 1l-6 5.500l1.500 8l-7-4l-7 4l1.500-8l-6-5.500l8-1Z', '#ffc53d', { w: 2.400, dx: 0, dy: 0 })) };
const GAIN = ['Sort parfois des objets de niveau 2', 'Sort plus d’objets de niveau 2', 'Sort aussi des objets de niveau 3', 'Sort souvent des objets de niveau 3'];
function shop() {
  wake(); const list = RESERVES.map((r, k) => { const on = r.at <= g.level, up = g.up[k]; return { img: `<img src="${pic(r.art)}" alt="" ${on ? '' : 'style="filter:brightness(0);opacity:.2"'}>`, t: on ? `${r.nom}, niveau ${up + 1}` : 'Réserve mystère', d: !on ? `Arrive au niveau ${r.at}` : up < 4 ? GAIN[up] : 'Au maximum', p: on && up < 4 ? PRIX[up] : 0, go: () => { g.up[k]++; const i = g.cells.indexOf('G' + k); if (i >= 0) { bump(els[i], 'saut'); burst(...mid(i), 20, 1); } play('colle'); } }; });
  const box = g.cells.map((c, i) => isBox(c) ? i : -1).filter(i => i >= 0); list.push({ img: TOOL.balai, t: 'Coup de balai', d: box.length ? 'Ouvre un carton' : 'Plus aucun carton', p: box.length ? BALAI : 0, go: () => { const i = box.sort((a, b) => Math.hypot(a % 7 - 3, (a / 7 | 0) - 4) - Math.hypot(b % 7 - 3, (b / 7 | 0) - 4))[0]; g.cells[i] = g.cells[i].replace(/^cd?/, ''); $('atelier').close(); unbox(i); } }, { img: TOOL.colle, t: 'Colle magique', d: 'Améliore l’objet de ton choix', p: COLLE, free: true, go: () => { glue = true; $('atelier').close(); } });
  $('offres').innerHTML = ''; list.forEach(o => { const d = document.createElement('div'); d.className = 'offre'; d.innerHTML = `${o.img}<div><b>${o.t}</b><span>${o.d}</span></div>`; if (o.p) { const b = document.createElement('button'); b.textContent = o.p; b.setAttribute('aria-label', `${o.t}, ${o.p} pièces`); b.disabled = g.coins < o.p || over; b.onclick = () => { if (!o.free) { g.coins -= o.p; play('vend'); } o.go(); done(); if ($('atelier').open) shop(); }; d.append(b); } $('offres').append(d); });
  $('caisse').textContent = `Tu as ${fr(g.coins)} pièces.`; if (!$('atelier').open) $('atelier').showModal();
}
$('shop').onclick = shop;
$('fiche').onclick = () => { wake(); $('familles').innerHTML = Object.entries(CHAINS).map(([c, f]) => { const on = chains(g.level).includes(c), n = g.seen[c] || 0; return `<section><h3>${on || n ? f.nom : 'Famille à découvrir'}</h3><div>${f.arts.map((a, k) => `<img src="${pic(a)}" alt="${k < n ? f.noms[k] : 'à découvrir'}" class="${k < n ? '' : 'inconnu'}">`).join('')}</div></section>`; }).join(''); $('album').showModal(); };
$('broc').innerHTML = broc(); $('broc').onclick = () => { wake(); if (over) return; if (isItem(g.cells[sel] || '')) sell(sel); else say('Glisse un objet sur moi, je te le rachète !'); };
document.querySelectorAll('dialog').forEach(d => { d.onclick = e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }; });
let sure = 0; $('open-settings').onclick = () => { wake(); sure = 0; $('wipe').textContent = 'Effacer ma progression'; $('settings').showModal(); };
$('set-sound').checked = g.sound; enable(g.sound); $('set-sound').onchange = e => { g.sound = e.target.checked; enable(g.sound); persist(); if (g.sound) { wake(); setTimeout(() => play('pose'), 80); } else sleep(); };
$('wipe').onclick = () => { if (!sure++) { $('wipe').textContent = 'Toucher encore pour tout effacer'; return; } $('settings').close(); turn(wipe); };

/* ---------- petits rappels et démarrage ---------- */
function poke() { clearTimeout(idle); idle = setTimeout(nudge, 7000); }
function nudge() { poke(); if (over || drag || document.hidden || document.querySelector('dialog[open]')) return; const p = pair(g.cells); if (p) p.forEach(i => bump(els[i], 'appel')); else if (free(g.cells, 31) >= 0 && !g.act.some(o => o && found(g.cells, o).every(i => i !== -1))) bump(els[g.cells.indexOf('G0')], 'appel'); }
$('cases').innerHTML = '<i></i>'.repeat(N); cellEl = [...$('cases').children];
$('clients').innerHTML = [...Array(SLOTS)].map((_, k) => `<button class="client cache" style="left:${k * 100 / SLOTS}%"></button>`).join(''); [...$('clients').children].forEach((c, k) => { c.onclick = () => serve(k); });
// iOS : pas de zoom, ni par pincement ni par double toucher
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('dialog')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else if (g.sound) wake(); });
let sized; new ResizeObserver(() => { clearTimeout(sized); sized = setTimeout(layout, 60); }).observe(app);
load(); open(); poke();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
