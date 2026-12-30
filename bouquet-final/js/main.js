import { COMBOS, BONUS, METEO, ENCHANT, SUIT_FR, base, combo, options, rankName, figure } from './regles.js';
import * as P from './partie.js';
import { ART, art, suit, bust, rocket as fusee, tool, TICKET, INK, star } from './dessins.js';
import { place, scene } from './decor.js';
import * as feux from './feux.js';
import { save, persist, wipe } from './save.js';
import { play, note, wake, sleep, enable, load } from './audio.js';

const $ = id => document.getElementById(id), app = $('app'), css = document.documentElement.style;
const nf = n => Math.abs(n) >= 1e7 ? n.toLocaleString('fr-FR', { notation: 'compact', maximumFractionDigits: 2 }) : n.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
let g = save.g, sel = new Set(), busy = false, fast = false, skip = null, z = {}, pops = [], els = new Map(), shown = 0, scenic = 0, tip = null;
const sayMeteo = w => `${METEO[w.k].name} : ${METEO[w.k].text(w.s).replace(/^./, c => c.toLowerCase())}`;
const store = () => { save.g = g; persist(); };
const wait = ms => new Promise(ok => { const t = setTimeout(ok, fast ? ms * .12 : ms); skip = () => { clearTimeout(t); ok(); }; });
const again = (e, cls) => { e.classList.remove(cls); e.offsetWidth; e.classList.add(cls); e.addEventListener('animationend', () => e.classList.remove(cls), { once: true }); };
const tie = t => t.replace(/ ([:!?])/g, '\u00a0$1');   // pas de ponctuation seule en début de ligne
const put = (e, x, y, w, h) => Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });

/* ---------- mise en page ---------- */
function layout() {
  const W = app.clientWidth, H = app.clientHeight, probe = document.createElement('i'); probe.style.cssText = 'position:absolute;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; app.append(probe); const cs = getComputedStyle(probe), top = Math.max(10, parseFloat(cs.paddingTop) || 0), low = Math.max(12, parseFloat(cs.paddingBottom) || 0); probe.remove();
  // En largeur : le ciel et le score à gauche, les cartes à droite
  const wide = W > H * 1.15, PW = wide ? Math.round(W * .44) : W, rx = wide ? PW : 0, RW = W - rx, k = wide ? Math.min(1.15, Math.max(.7, H / 560)) : Math.min(1.25, Math.max(.7, (H - top - low) / 770));
  const act = Math.round(Math.max(46, 56 * Math.min(1, k))), bar = Math.round(Math.max(34, 38 * Math.min(1, k))), cw = Math.round(Math.min(90 * k, RW * .25)), ch = Math.round(cw * 1.4), tab = Math.round(62 * k);
  const ya = H - low - act, yb = ya - 10 - bar, yh = yb - 12 - ch, bw = Math.round(Math.min(64 * k, (PW - 24 - 28) / 5)), bh = Math.round(bw * 1.3);
  const pw = Math.min(cw * .9, (RW - 20 - 24) / 5), ph = pw * 1.4; let yt, yp, ybo, yi, sh;
  if (wide) { yt = Math.max(top, yh - 26 - tab); yp = Math.max(4, yt - 12 - ph); ybo = H - low - bh - 4; yi = ybo - 34; sh = yi - 18; }
  else { yt = yh - 24 * k - tab; yp = yt - 12 * k - ph; ybo = yp - 12 * k - bh; yi = ybo - 32 * k; sh = Math.round(yi - 14); if (g?.phase === 'stand') { sh = Math.round(Math.max(top + 80, sh * .7)); ybo = sh + 20; } }
  z = { W, H, PW, rx, RW, k, cw, ch, pw, ph, yh, yp, sh, wide, top };
  css.setProperty('--cw', cw + 'px'); css.setProperty('--bw', bw + 'px'); css.setProperty('--k', k);
  put($('ciel'), 0, 0, PW, sh + 2); put($('lueur'), 0, 0, PW, sh); $('nappe').style.clipPath = wide ? `polygon(0 ${sh}px,${PW}px ${sh}px,${PW}px 0,100% 0,100% 100%,0 100%)` : ''; put($('nappe'), 0, wide ? 0 : sh, W, wide ? H : H - sh);
  Object.assign(document.querySelector('header').style, { top: top + 'px', width: PW + 'px' }); put($('meche'), 8, sh - 9, PW - 34, 20); Object.assign($('infos').style, { top: yi + 'px', width: PW + 'px', left: 0 }); put($('bonus'), 0, ybo, PW, bh);
  put($('mot'), rx, yp, RW, ph); put($('table'), rx + 12, yt, RW - 24, tab); put($('barre'), rx, yb, RW, bar); put($('actions'), rx, ya, RW, act);
  const menu = !g, py = wide ? (menu ? sh + 16 : top) : menu ? sh + 22 : ybo + bh + 8; put($('panneau'), rx, py, RW, H - py - low + 4); if (menu && wide) put($('panneau'), rx, top, RW, H - top - low);
  pops.forEach((p, i) => { const f = place(scenic).set[i][2] / 100, fil = p.classList.contains('fil'); p.style.height = Math.round(Math.min(PW * .62, fil ? sh * .8 : (sh - Math.min(top + 26, sh * .34))) * f) + 'px'; if (fil) p.style.top = Math.round(Math.min(top + 40, sh * .3)) + 'px'; });
  feux.size(W, H); $('feux').style.clipPath = ''; hand(true); fuse();
}

/* ---------- le ciel, le score ---------- */
function sky(soir) {
  if (scenic === soir) return; scenic = soir; const c = place(soir); for (const v of ['sky', 'page', 'deep']) css.setProperty('--' + v, c[v]); document.querySelector('meta[name=theme-color]').content = c.sky; $('ciel').innerHTML = scene(c); pops = [...$('ciel').querySelectorAll('.pop')];
}
/** Lève le décor au fil du score. */
function raise(part) { $('ciel').offsetWidth; const n = 1 + Math.round((pops.length - 1) * Math.min(1, part)); let up = 0; pops.forEach((p, i) => { if (i < n && !p.classList.contains('up')) { p.style.transitionDelay = up++ * .06 + 's'; } p.classList.toggle('up', i < n); }); return up; }
const wave = x => 10 + 5 * Math.sin(x * 9.4);
{ const pts = [...Array(61)].map((_, i) => `${(i / 60 * 400).toFixed(1)} ${wave(i / 60).toFixed(1)}`).join('L'); for (const id of ['corde', 'tresse', 'cendre']) $(id).setAttribute('d', 'M' + pts); $('cendre').setAttribute('pathLength', 100); $('cendre').style.strokeDasharray = '100 200'; $('bout').innerHTML = fusee(); $('etincelle').firstChild.innerHTML = `<path d="${star(20, 20, 18, .35, 7)}" fill="#ff8a1f"/><path d="${star(20, 20, 11, .4, 7)}" fill="#fff3a8"/>`; }
function fuse() { const p = g ? Math.min(1, shown / P.goal(g)) : 0; $('cendre').style.strokeDashoffset = 100 * (1 - p); $('cendre').style.opacity = p ? 1 : 0; $('etincelle').style.left = p * 100 + '%'; $('etincelle').style.top = wave(p) + 'px'; }
let counting = 0;
function tally(to, ms = 600) {
  const from = shown, t0 = performance.now(), id = ++counting; shown = to; fuse(); if (fast || !ms) return void ($('score').textContent = nf(to));
  const step = now => { if (id !== counting) return; const k = Math.min(1, (now - t0) / ms); $('score').textContent = nf(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
function head() {
  if (!g) return; const next = P.now(g); $('titre').firstChild.textContent = `Soir ${g.soir}`; $('titre').lastChild.textContent = P.MANCHES[g.manche] + (next ? ` · ${METEO[next.k].name}` : ''); $('tickets').lastChild.textContent = g.tickets; $('goal').textContent = nf(P.goal(g));
  $('toss').lastChild.textContent = `${g.jets} restante${g.jets > 1 ? 's' : ''}`; $('fire').lastChild.textContent = `${g.tirs} tir${g.tirs > 1 ? 's' : ''}`;
}
$('tickets').insertAdjacentHTML('afterbegin', TICKET);
function shelf(fresh = -1) {
  const n = Math.max(P.SLOTS, g?.bonus.length || 0); $('bonus').innerHTML = Array.from({ length: n }, (_, i) => { const b = g?.bonus[i]; return b ? `<button class="jeton r${BONUS[b.k].rare}${i === fresh ? ' neuf' : ''}${tip === i ? ' on' : ''}" style="--c:${ART[b.k][0]}" data-i="${i}" aria-label="${BONUS[b.k].name}">${art(b.k)}</button>` : '<i></i>'; }).join('');
}

/* ---------- les cartes ---------- */
const face = c => { const f = figure(c); return `<b>${rankName(c.r)}</b>${suit(c.s)}<span>${f ? bust(c.r, c.s) : suit(c.s)}</span>${c.e ? `<em class="e${c.e}">${{ p: '+30', m: '+5', x: '×1,5', t: '1 T' }[c.e]}</em>` : ''}`; };
const label = c => `${{ 11: 'Valet', 12: 'Dame', 13: 'Roi', 14: 'As' }[c.r] || c.r} de ${SUIT_FR[c.s].slice(0, -1)}${c.e ? ', ' + ENCHANT[c.e] : ''}`;
function dress(e, c, hidden) { const key = `${c.r}${c.s}${c.e}${hidden}`; if (e.key === key) return; e.key = key; e.className = `carte${figure(c) ? ' fig' : ''}${hidden ? ' cache' : ''}`; e.style.setProperty('--c', INK[c.s]); e.innerHTML = face(c); e.setAttribute('aria-label', hidden ? 'Carte cachée' : label(c)); }
function make(id) {
  const e = document.createElement('button'); e.style.transform = `translate(${z.W + 20}px,${z.yh + 60}px) rotate(20deg)`; $('cartes').append(e);
  e.onpointerdown = ev => { if (ev.button) return; e.fait = true; pick(id); }; e.onclick = () => { if (e.fait) { e.fait = false; return; } pick(id); }; els.set(id, e); return e;
}
/** Range la main en éventail. Les cartes qui ne sont plus en main s'en vont. */
function hand(quick) {
  if (!g || g.phase !== 'jeu' && !busy) { for (const e of els.values()) e.remove(); els.clear(); return; }
  const n = g.hand.length, step = n > 1 ? Math.min(z.cw * .94, (z.RW - 18 - z.cw) / (n - 1)) : 0, x0 = z.rx + (z.RW - step * (n - 1) - z.cw) / 2; let fresh = 0;
  for (const [id, e] of els) if (!g.hand.includes(id) && !e.hold) { els.delete(id); e.remove(); }
  g.hand.forEach((id, i) => {
    let e = els.get(id); const isNew = !e; e ||= make(id); if (e.hold) return; dress(e, P.byId(g, id), g.hidden.includes(id)); if (isNew) { e.offsetWidth; e.style.transitionDelay = fresh * .05 + 's'; setTimeout(() => play('glisse'), fresh * 50); fresh++; } else e.style.transitionDelay = '';
    const m = i - (n - 1) / 2, on = sel.has(id); e.style.zIndex = i; e.setAttribute('aria-pressed', on); e.style.transform = `translate(${x0 + i * step}px,${z.yh + m * m * .55 * z.k - (on ? 20 * z.k : 0)}px) rotate(${on ? 0 : m * 1.3}deg)`;
  });
  // L'ordre au clavier suit l'ordre de la main
  if (!quick) g.hand.forEach(id => $('cartes').append(els.get(id)));
}
function pick(id) {
  wake(); close(); if (busy || !g || g.phase !== 'jeu' || !g.hand.includes(id)) return; if (sel.has(id)) sel.delete(id); else if (sel.size >= 5) { say('5 cartes au maximum.'); play('refus'); return; } else sel.add(id);
  play('prend', { rate: 1 + sel.size * .06 }); navigator.vibrate?.(6); hand(true); preview();
}
let hush; function say(t, ms = 2600) { clearTimeout(hush); $('mot').textContent = tie(t); if (t) hush = setTimeout(rest, ms); }
/** Ce que dit la table quand il ne se passe rien. */
function rest() { clearTimeout(hush); const w = g && P.now(g); $('mot').textContent = tie(!g || g.phase !== 'jeu' ? '' : w ? sayMeteo(w) : g.soir === 1 && !g.manche ? (g.score ? 'Pas de bonne main ? Choisis des cartes à remplacer, puis Défausser.' : 'Choisis de 1 à 5 cartes, puis Feu ! Les points sont multipliés par le multi.') : ''); }
function preview() {
  const ids = g.hand.filter(i => sel.has(i)), calc = [0, 0]; $('toss').disabled = busy || !ids.length || !g.jets; $('fire').disabled = busy || !ids.length; $('total').hidden = true;
  if (!ids.length) $('nom').innerHTML = 'Choisis tes cartes'; else if (ids.some(i => g.hidden.includes(i))) $('nom').innerHTML = 'Surprise !<small>Une carte est cachée</small>';
  else { const c = combo(ids.map(i => P.byId(g, i)), options(g.bonus)), l = g.levels[c.k] || 1; [calc[0], calc[1]] = base(c.k, l); if (P.now(g)?.k === 'rosee') { calc[0] = Math.ceil(calc[0] / 2); calc[1] = Math.ceil(calc[1] / 2); } $('nom').innerHTML = COMBOS[c.k].name + `<small>${P.refuse(g, ids) ? P.refuse(g, ids) : `Niveau ${l}`}</small>`; }
  $('points').textContent = nf(calc[0]); $('multi').textContent = nf(calc[1]);
}

/* ---------- tirer ---------- */
const fr = n => nf(n).replace('.', ',');
function float(x, y, r) { const t = r.wet ? ['non', 'Mouillé'] : r.x ? ['x', '×' + fr(r.x)] : r.m && !r.p ? ['m', `+${r.m} Multi`] : r.p && !r.m ? ['p', '+' + r.p] : r.p ? ['p', `+${r.p} et +${r.m} Multi`] : ['t', `+${r.t} ticket${r.t > 1 ? 's' : ''}`], d = document.createElement('span'); d.className = 'gain ' + t[0]; d.textContent = t[1]; app.append(d); const w = d.offsetWidth / 2 + 4; put(d, Math.max(w, Math.min(z.W - w, x)), y); d.style.width = d.style.height = ''; d.addEventListener('animationend', () => d.remove()); setTimeout(() => d.remove(), 1200); }
const NUM = { points: 0, multi: 0 }; const show = (id, v) => { if (NUM[id] === v) return; NUM[id] = v; $(id).textContent = nf(v); again($(id), 'tape'); };
async function shoot() {
  wake(); close(); if (busy || g?.phase !== 'jeu') return; const ids = g.hand.filter(i => sel.has(i)), why = P.refuse(g, ids); if (why) { say(why); play('refus'); return; }
  busy = true; fast = false; const old = [...g.hand], aim = P.goal(g), tickets = g.tickets, r = P.shoot(g, ids); sel.clear(); if (r.record) { save.best = Math.max(save.best, g.best); if (save.best === g.best) save.bestCombo = g.bestCombo; } if (r.won && g.won && g.soir === P.SOIRS && g.manche === 2) save.wins++; save.soir = Math.max(save.soir, g.soir); store();
  $('toss').disabled = $('fire').disabled = true; clearTimeout(hush); $('mot').textContent = ''; $('fire').lastChild.textContent = `${g.tirs} tir${g.tirs > 1 ? 's' : ''}`;
  // Les cartes montent sur la table
  const cards = r.ids.map(i => els.get(i)), n = cards.length, gap = 6, x0 = z.rx + (z.RW - n * z.pw - (n - 1) * gap) / 2, s = z.pw / z.cw, at = [];
  for (const i of old) { const e = els.get(i); if (e) e.hold = true; }
  cards.forEach((e, i) => { dress(e, P.byId(g, r.ids[i]), false); e.style.transitionDelay = i * .04 + 's'; e.style.zIndex = 20 + i; e.setAttribute('aria-pressed', false); at.push([x0 + i * (z.pw + gap) + z.pw / 2, z.yp]); e.style.transform = `translate(${x0 + i * (z.pw + gap) - (z.cw - z.pw) / 2}px,${z.yp - (z.ch - z.ph) / 2}px) scale(${s})`; }); play('pose');
  await wait(330); cards.forEach((e, i) => e.classList.toggle('hors', !r.combo.idx.includes(i))); $('nom').innerHTML = COMBOS[r.combo.k].name + `<small>Niveau ${g.levels[r.combo.k] || 1}</small>`; NUM.points = NUM.multi = -1; show('points', r.start[0]); show('multi', r.start[1]); play('siffle', { vol: .5 }); await wait(260);
  const pace = Math.max(75, Math.min(250, 2600 / r.steps.length)); let up = 0, coins = tickets;
  for (const q of r.steps) {
    if (q.card != null) { const [x, y] = at[q.card]; again(cards[q.card], 'touche'); float(x, y + 4, q); if (q.wet) play('refus'); else { note(up++); feux.sparks(x, y, 5, r.ids[q.card] != null ? P.byId(g, r.ids[q.card]).s : 'or', .7); } }
    else { const e = $('bonus').children[q.bonus]; if (e) { again(e, 'bond'); const b = e.getBoundingClientRect(), a = app.getBoundingClientRect(); float(b.left - a.left + b.width / 2, b.top - a.top + b.height + 6, q); } if (q.on != null) again(cards[q.on], 'touche'); if (q.hold != null) { const h = els.get(r.held[q.hold]); if (h) again(h, 'touche'); } if (q.x) play('fois', { rate: 1 + up * .02 }); else note(up++, q.m ? 'multi' : 'compte'); }
    if (q.t) { coins += q.t; $('tickets').lastChild.textContent = coins; } show('points', q.P); show('multi', q.M); await wait(q.x ? Math.max(pace, 220) : pace);
  }
  await wait(200); $('total').textContent = `+${nf(r.total)}`; $('total').hidden = false; navigator.vibrate?.(20);
  salute(r, aim); const part = Math.min(1, g.score / aim); tally(g.score, 700); await wait(260); if (raise(part)) play('surgit'); $('tickets').lastChild.textContent = r.won ? coins : g.tickets;
  // Elles s'envolent avec la fusée
  await wait(620); cards.forEach((e, i) => { e.style.transitionDelay = i * .04 + 's'; e.style.transform = `translate(${z.PW * (.2 + .15 * i)}px,${z.sh * .35}px) scale(.1) rotate(${i * 90}deg)`; e.style.opacity = 0; });
  r.blown.forEach(i => { const e = els.get(i); if (e) { e.style.transform = `translate(${z.W + 60}px,${z.yh - 180}px) rotate(220deg)`; e.style.opacity = 0; } }); if (r.blown.length) { say('L’orage emporte 2 cartes.'); play('melange', { rate: 1.4 }); } await wait(280);
  for (const e of els.values()) e.hold = false; $('total').hidden = true;
  if (r.won) { await wait(200); play('gagne'); play('foule', { after: .1 }); const last = g.soir === P.SOIRS && g.manche === 2; finale(last ? 26 : 8, last); $('nom').textContent = last ? 'Bouquet final !' : 'Objectif atteint !'; $('points').textContent = $('multi').textContent = '0'; await wait(last ? 3200 : 1200); }
  if (g.phase === 'perdu') { await wait(300); play('perdu'); raise(0); }
  busy = false; fast = false; view();
}
/** Chaque combinaison a sa gerbe : deux pour une paire, un escalier pour une suite, la famille pour une couleur… */
function salute(r, aim) {
  const lit = r.combo.idx.map(i => P.byId(g, r.ids[i])?.s || 'or'), big = Math.min(1, r.total / aim), power = Math.min(z.PW, 560) * (.13 + .17 * Math.sqrt(big)), one = lit[0] || 'or', top = z.top + 50, room = Math.max(20, z.sh * .72 - top);
  const S = { haute: [[.5, .4, 'rond']], paire: [[.3, .4, 'rond'], [.7, .3, 'rond']], double: [[.2, .5, 'rond'], [.4, .2, 'rond'], [.62, .5, 'anneau'], [.82, .2, 'anneau']], brelan: [[.22, .5, 'rond'], [.5, .1, 'rond'], [.78, .5, 'rond']], suite: [[.12, .9, 'rond'], [.31, .7, 'rond'], [.5, .45, 'rond'], [.69, .2, 'rond'], [.88, 0, 'rond']], couleur: [[.22, .5, one], [.52, .15, one], [.8, .5, one]], full: [[.18, .6, 'rond'], [.5, .05, 'rond'], [.82, .6, 'rond'], [.35, .3, 'anneau'], [.66, .3, 'anneau']], carre: [[.2, .1, 'saule'], [.42, .5, 'rond'], [.62, .1, 'saule'], [.84, .5, 'rond']], quinte: [[.15, .5, one], [.33, .1, 'saule'], [.5, .4, one], [.68, .1, 'saule'], [.86, .5, one]], cinq: [[.12, .4, 'saule'], [.3, .1, 'saule'], [.5, .4, 'saule'], [.7, .1, 'saule'], [.88, .4, 'saule']] }[r.combo.k];
  play('siffle'); S.forEach(([x, y, shape], i) => setTimeout(() => feux.rocket(z.PW * x, z.sh + 10, top + room * y, { hue: SUIT_FR[shape] ? shape : lit[i % lit.length] || 'or', shape, power }, () => { play(i ? 'boum' : big > .45 ? 'gros' : 'boum', { rate: 1 + i * .05, vol: i ? .7 : 1 }); if (i === S.length - 1 && big > .3) play('crepite', { after: .1 }); if (!i) cheer(); }), i * 110));
}
const cheer = () => { const f = $('ciel').querySelector('.foule'); if (!f) return; f.classList.remove('saute'); f.offsetWidth; f.classList.add('saute'); };
function finale(n, last) { const hues = ['or', 'coeur', 'trefle', 'pique', 'carreau']; for (let i = 0; i < n; i++) setTimeout(() => feux.rocket(z.PW * (.1 + .8 * Math.random()), z.sh + 10, z.top + 30 + Math.random() * z.sh * .45, { hue: hues[i % 5], shape: last && i % 3 === 0 ? 'saule' : i % 4 === 1 ? 'anneau' : i % 5 === 4 ? ['coeur', 'trefle', 'pique', 'carreau'][i % 4] : 'rond', power: Math.min(z.PW, 560) * (.16 + Math.random() * .12) }, () => { play(i % 6 ? 'boum' : 'gros', { rate: .9 + Math.random() * .3, vol: .6 }); if (i % 4 === 0) cheer(); }), i * (last ? 130 : 120)); }
function toss() {
  wake(); close(); if (busy || g?.phase !== 'jeu' || !sel.size || !g.jets) return; const ids = [...sel]; sel.clear(); busy = true; $('toss').disabled = $('fire').disabled = true;
  ids.forEach((i, k) => { const e = els.get(i); e.hold = true; e.style.transitionDelay = k * .03 + 's'; e.style.transform = `translate(${z.rx - z.cw * 1.6}px,${z.yh + 40}px) rotate(-40deg)`; }); play('melange', { rate: 1.6, vol: .7 });
  const t = P.toss(g, ids); store(); setTimeout(() => { for (const i of ids) { els.get(i)?.remove(); els.delete(i); } busy = false; head(); hand(); preview(); rest(); if (t) { say(`+${t} tickets`); play('caisse'); } }, 260);
}

/* ---------- les écrans ---------- */
function view() {
  tip = null; close(); app.classList.toggle('menu', !g); app.classList.toggle('calme', g?.phase !== 'jeu'); app.classList.toggle('stand', g?.phase === 'stand'); const p = $('panneau'); p.hidden = g?.phase === 'jeu'; p.className = ''; p.innerHTML = ''; p.scrollTop = 0; sky(g?.soir || 1); $('infos').style.visibility = '';
  if (g) { shown = g.phase === 'stand' ? 0 : g.score; $('score').textContent = nf(shown); } head(); shelf(); layout();
  if (!g) { welcome(); raise(1); return; } if (g.phase === 'jeu') { raise(g.score / P.goal(g)); sel.clear(); hand(); preview(); rest(); return; }
  ({ gain: won, stand, perdu: lost })[g.phase](); p.style.animation = 'none'; p.offsetWidth; p.style.animation = '';
}
function welcome() {
  const p = $('panneau'); p.className = 'accueil'; p.innerHTML = `<div class="eventail" aria-hidden="true">${[[14, 'pique'], [13, 'coeur'], [12, 'trefle'], [11, 'carreau'], [14, 'coeur']].map(([r, s], i) => `<span class="carte${r < 14 ? ' fig' : ''}" style="--c:${INK[s]};--i:${i};--a:${(i - 2) * 12}deg">${face({ r, s, e: '' })}</span>`).join('')}</div><h1>Bouquet Final</h1><p>Un poker où chaque main tire un feu d’artifice.</p><button class="grand" data-do="new">Nouvelle partie</button>${save.soir ? `<div class="chiffres"><span><b>${save.soir}</b>meilleur soir</span><span><b>${nf(save.best)}</b>meilleur tir</span><span><b>${save.seen.length}/${Object.keys(BONUS).length}</b>cartes bonus</span></div><button class="plain" data-do="album">Mes cartes bonus</button>` : '<p>Huit soirs de fête, 40 cartes bonus. Tiens jusqu’au bouquet final !</p>'}`;
}
function won() {
  raise(1); const sum = g.gains.reduce((s, l) => s + l[1], 0), last = g.soir === P.SOIRS && g.manche === 2;
  $('panneau').innerHTML = `<div class="tete"><h2>${last ? 'Bouquet final !' : 'Objectif atteint !'}</h2></div>${last ? '<p>Tu as gagné la partie ! Tu peux continuer : les objectifs grimpent encore plus vite.</p>' : ''}<ul class="compte">${g.gains.map(([t, n], i) => `<li style="--i:${i}">${t}<b>+${n}</b></li>`).join('')}</ul><button class="grand" data-do="collect">Encaisser ${sum} tickets ${TICKET}</button>${last ? '<button class="plain" data-do="end">Finir en beauté</button>' : ''}`;
}
const offerText = o => tie(o.type === 'bonus' ? BONUS[o.k].text : o.type === 'fusee' ? `${COMBOS[o.k].name} passe au niveau ${(g.levels[o.k] || 1) + 1} : +${COMBOS[o.k].up[0]} Points, +${COMBOS[o.k].up[1]} Multi.` : typeof P.RETOUCHES[o.k].text === 'function' ? P.RETOUCHES[o.k].text(o.s) : P.RETOUCHES[o.k].text);
function stand() {
  const p = $('panneau'), next = P.now(g), top = p.scrollTop; $('score').textContent = '0'; if (g.touch) return retouch(); raise(.35);
  const price = (o, i) => `<button class="prix${P.priceOf(o) > g.tickets && !o.sold ? ' cher' : ''}" data-buy="${i}" ${o.sold ? 'disabled' : ''} aria-label="Acheter pour ${P.priceOf(o)} tickets">${o.sold ? 'Vendu' : P.priceOf(o) + ' ' + TICKET}</button>`;
  const one = (o, i) => o.type === 'bonus' ? `<div class="offre${o.sold ? ' vendu' : ''}"><span class="jeton r${BONUS[o.k].rare}" style="--c:${ART[o.k][0]}">${art(o.k)}</span><div><h3>${BONUS[o.k].name}</h3>${BONUS[o.k].text}</div>${price(o, i)}</div>` : '';
  const two = (o, i) => o.type === 'bonus' ? '' : `<div class="offre${o.sold ? ' vendu' : ''}">${o.type === 'fusee' ? fusee() : tool(o.k, o.s)}<h3>${o.type === 'fusee' ? `Fusée ${COMBOS[o.k].name.toLowerCase()}` : P.RETOUCHES[o.k].name}</h3><p>${offerText(o)}</p>${price(o, i)}</div>`;
  p.innerHTML = `<div class="tete"><h2>Le stand</h2><button class="prix${g.reroll > g.tickets ? ' cher' : ''}" data-do="reroll">Autres cartes ${g.reroll} ${TICKET}</button></div>${g.offers.map(one).join('')}<div class="duo">${g.offers.map(two).join('')}</div><button class="grand" data-do="go">${P.MANCHES[g.manche]} : ${nf(P.goal(g))} points${next ? `<small>${tie(sayMeteo(next))}</small>` : ''}</button>`; p.scrollTop = top;
}
let chosen = new Set();
function retouch() {
  const t = P.RETOUCHES[g.touch.k], ids = g.touch.ids.filter(i => P.byId(g, i)), p = $('panneau'); p.innerHTML = `<div class="tete"><h2>${t.name}</h2></div><p>${typeof t.text === 'function' ? t.text(g.touch.s) : t.text}</p><div class="choix"></div><button class="grand" data-do="touch"></button>`;
  const box = p.querySelector('.choix'), ok = p.lastChild, label2 = () => { ok.textContent = chosen.size ? 'Valider' : 'Passer'; };
  ids.sort((a, b) => P.byId(g, b).r - P.byId(g, a).r).forEach(id => { const e = document.createElement('button'); dress(e, P.byId(g, id), false); e.setAttribute('aria-pressed', chosen.has(id)); e.onclick = () => { if (chosen.has(id)) chosen.delete(id); else { if (chosen.size >= t.n) { if (t.n > 1) return play('refus'); chosen.clear(); box.querySelectorAll('.carte').forEach(q => q.setAttribute('aria-pressed', false)); } chosen.add(id); } play('prend'); e.setAttribute('aria-pressed', chosen.has(id)); label2(); }; box.append(e); }); label2();
}
function lost() {
  const need = P.goal(g) - g.score; $('panneau').innerHTML = `<div class="tete"><h2>${g.won ? 'Quelle fête !' : 'La fête est finie'}</h2></div><p>${need > 0 ? `Il manquait ${nf(need)} points au soir ${g.soir}, ${P.MANCHES[g.manche].toLowerCase()}.` : 'Le ciel s’en souviendra.'}</p><ul class="compte"><li style="--i:0">Soir atteint<b>${g.soir}</b></li><li style="--i:1">Meilleur tir${g.bestCombo ? `, ${COMBOS[g.bestCombo].name.toLowerCase()}` : ''}<b>${nf(g.best)}</b></li><li style="--i:2">Ton record<b>${nf(save.best)}</b></li></ul><button class="grand" data-do="new">Nouvelle partie</button><button class="plain" data-do="home">Retour</button>`;
}
const DO = {
  new() { g = P.start(); scenic = 0; store(); play('melange'); view(); }, home() { g = null; store(); view(); }, album() { album(); },
  collect() { P.collect(g); store(); play('caisse'); scenic !== g.soir && play('surgit'); view(); }, end() { g.phase = 'perdu'; g.score = Math.max(g.score, P.goal(g)); store(); view(); },
  reroll() { if (!P.reroll(g)) return play('refus'); store(); play('melange', { rate: 1.5 }); head(); stand(); },
  go() { P.deal(g); store(); play('melange'); view(); },
  touch() { P.touch(g, [...chosen]); chosen.clear(); store(); play('multi'); feux.sparks(z.rx + z.RW / 2, z.H * .6, 24, 'or', 1.6); stand(); },
};
$('panneau').onclick = e => {
  const b = e.target.closest('button'); if (!b || busy) return; wake(); close(); if (b.dataset.do) return DO[b.dataset.do](); if (b.dataset.buy == null) return;
  const i = +b.dataset.buy, o = g.offers[i], n = g.bonus.length, why = P.buy(g, i); if (why) { play('refus'); bubble(b, `<h3>Pas possible</h3>${why}`); return; }
  if (o.type === 'bonus' && !save.seen.includes(o.k)) save.seen.push(o.k); chosen.clear(); store(); play('caisse'); if (o.type === 'fusee') { play('siffle'); feux.rocket(z.PW / 2, z.sh, z.top + z.sh * .3, { power: z.PW * .15 }, () => play('boum')); } head(); shelf(g.bonus.length > n ? n : -1); stand();
};

/* ---------- la bulle ---------- */
function close() { if ($('bulle').hidden) return; $('bulle').hidden = true; tip = null; $('bonus').querySelectorAll('.on').forEach(e => e.classList.remove('on')); }
function bubble(from, html) { const b = $('bulle'), a = app.getBoundingClientRect(), r = from.getBoundingClientRect(); b.innerHTML = html; b.hidden = false; const w = b.offsetWidth, h = b.offsetHeight; let y = r.bottom - a.top + 9; if (y + h > z.H - 10) y = r.top - a.top - h - 9; b.style.left = Math.max(12, Math.min(z.W - w - 12, r.left - a.left + r.width / 2 - w / 2)) + 'px'; b.style.top = Math.max(10, y) + 'px'; b.style.animation = 'none'; b.offsetWidth; b.style.animation = ''; }
function inspect(i) {
  tip = i; const b = g.bonus[i], d = BONUS[b.k]; shelf(); const mir = b.k === 'miroir' ? P.BONUS_AT(g, i) : null;
  bubble($('bonus').children[i], `<h3>${d.name}</h3>${d.text}${d.now ? `<strong>En ce moment : ${d.now(b, g)}</strong>` : ''}${b.k === 'miroir' ? `<strong>En ce moment : ${mir ? BONUS[mir].name : 'rien à sa droite'}</strong>` : ''}<div><button data-move="-1" aria-label="Déplacer à gauche" ${i ? '' : 'disabled'}><svg viewBox="0 0 20 20"><path d="M14 3v14L4 10Z"/></svg></button><button class="vendre">Vendre ${P.resale(b)} ${TICKET}</button><button data-move="1" aria-label="Déplacer à droite" ${i < g.bonus.length - 1 ? '' : 'disabled'}><svg viewBox="0 0 20 20"><path d="M6 3v14l10-7Z"/></svg></button></div>`);
}
$('bonus').onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; wake(); const i = +b.dataset.i; if (tip === i) return close(); play('prend'); inspect(i); };
$('bulle').onclick = e => {
  const b = e.target.closest('button'); if (!b) return close(); if (busy || tip == null) return;
  if (b.dataset.move) { const j = P.move(g, tip, +b.dataset.move); store(); play('pose'); inspect(j); } else { P.sell(g, tip); store(); play('caisse'); close(); }
  shelf(); head(); if (g.phase === 'jeu') { hand(true); preview(); } else if (g.phase === 'stand') stand();
};
$('titre').onclick = () => { if (busy || !g) return; wake(); if (!$('bulle').hidden) return close(); const w = METEO[g.meteo.k]; bubble($('titre'), `<h3>Soir ${g.soir} : ${place(g.soir).name}</h3><ol>${P.MANCHES.map((m, i) => `<li class="${i === g.manche ? 'ici' : i < g.manche ? 'fait' : ''}">${m}<b>${nf(P.goal({ ...g, manche: i }))}</b></li>`).join('')}</ol><strong>Météo du grand soir : ${w.name}</strong>${w.text(g.meteo.s)}`); };

/* ---------- boutons, fenêtres ---------- */
$('fire').onclick = shoot; $('toss').onclick = toss;
// Toucher l'écran pendant le décompte l'accélère
app.addEventListener('pointerdown', e => { if (busy) { fast = true; skip?.(); } else if (!e.target.closest('#bulle,#bonus,#titre,.carte,#panneau')) close(); });
const order = k => { $('barre').querySelectorAll('[data-sort]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sort === k)); };
$('barre').onclick = e => { const k = e.target.dataset?.sort; if (!k || busy || !g) return; wake(); g.sort = k; P.order(g); store(); order(k); play('glisse'); hand(); };
const open = id => { wake(); close(); $(id).showModal(); $(id).scrollTop = 0; };
document.querySelectorAll('dialog').forEach(d => { d.onclick = e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }; });
$('open-combos').onclick = () => { $('liste').innerHTML = Object.keys(COMBOS).reverse().filter(k => k !== 'cinq' || g.plays.cinq).map(k => { const l = g.levels[k] || 1, [p, m] = base(k, l); return `<div><h3>${COMBOS[k].name}${l > 1 ? `<i>niveau ${l}</i>` : ''}</h3><p>${COMBOS[k].ex}</p><span><b>${p}</b> × <b>${m}</b></span></div>`; }).join(''); open('combos'); };
function album() {
  const all = Object.keys(BONUS), tell = k => { $('detail').innerHTML = k ? `<b>${BONUS[k].name}.</b> ${BONUS[k].text}` : `${save.seen.length} sur ${all.length}. Achète une carte au stand pour la découvrir, puis touche-la ici pour revoir son effet.`; };
  $('album').innerHTML = all.map(k => save.seen.includes(k) ? `<button class="r${BONUS[k].rare}" style="--c:${ART[k][0]}" data-k="${k}" aria-label="${BONUS[k].name}">${art(k)}</button>` : '<button class="inconnue" disabled aria-label="Pas encore découverte">?</button>').join(''); $('album').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { play('prend'); tell(b.dataset.k); } }; tell(); open('collection');
}
$('open-collection').onclick = () => { $('settings').close(); album(); };
let sure = null; const twice = (b, text, go) => { const el = $(b); el.onclick = () => { if (sure !== b) { sure = b; el.textContent = 'Toucher encore pour confirmer'; return; } sure = null; el.textContent = text; $('settings').close(); go(); }; };
twice('quit', 'Abandonner la partie', () => { if (busy) return; g = null; store(); view(); }); twice('wipe', 'Effacer mes records', () => { const k = g; wipe(); g = k; store(); if (!g) view(); });
$('open-settings').onclick = () => { if (busy) return; sure = null; $('quit').textContent = 'Abandonner la partie'; $('wipe').textContent = 'Effacer mes records'; $('quit').hidden = !g; open('settings'); };
$('set-sound').checked = save.sound; enable(save.sound); $('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); persist(); if (save.sound) { wake(); setTimeout(() => play('multi'), 80); } else sleep(); };
// iOS : pas de zoom, ni par pincement ni par double toucher ; seuls le stand et les fenêtres défilent
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('dialog,#panneau') || e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else if (save.sound) wake(); });
let sized; new ResizeObserver(() => { clearTimeout(sized); sized = setTimeout(() => { if (!busy) { close(); layout(); } }, 60); }).observe(app);
feux.init($('feux'), $('lueur')); order(g?.sort || 'rang'); load(); view();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
