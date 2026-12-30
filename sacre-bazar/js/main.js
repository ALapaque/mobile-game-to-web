import { objet, OBJETS, COULEURS, FAMILLES } from './objets.js';
import { LARGE, PER, piece, niveau, refus, pris, range, bons } from './regles.js';
import { DECORS, decor, tapis, assis, file, dort, boite } from './decor.js';
import { save, persist, wipe } from './save.js';
import { play, note, wake, sleep, enable, load } from './audio.js';

const $ = id => document.getElementById(id), HINTS = 3, calm = matchMedia('(prefers-reduced-motion:reduce)');
const css = document.documentElement.style, app = $('app');
let lv, g, salle, over = false, busy = false, sel = null, drag = null, top = 0, tour = 0;       // tour : change à chaque pièce, pour oublier les effets en retard
let caseEl = [], tagEl = [], objEl = [], boxEl = [], pops = [], pos = [], ordre = [];
let u = 34, W = 0, H = 0, PW = 0, x0 = 0, haut = 100, meubleY = 0, solY = 0, outilY = 0, perche = [0, 0, 100];

/* ---------- pièce ---------- */
const lieu = i => g.at.findIndex(l => l.includes(i));                                          // la case où est l'objet, ou -1
const cache = i => lv.objs[i].box >= 0 && !g.ouverts.includes(lv.objs[i].box) && lieu(i) < 0;  // encore dans un carton fermé
const nom = i => OBJETS[lv.objs[i].k].nom;
const el = (cls, box, tag = 'div') => { const d = document.createElement(tag); d.className = cls; $(box).append(d); return d; };
const tache = c => `<svg viewBox="0 0 24 24" style="--k:${COULEURS[c][1]}"><path class="tache" d="M12 3q5-2 6 3q5 1 3 6q2 6-4 6q-3 5-7 1q-7 1-6-5q-4-4 1-7q1-5 7-4Z"/></svg>`;
const ESC = '<svg viewBox="0 0 24 24"><path d="M3 21v-6h6v-6h6V3h6v18Z"/></svg>', CROC = '<svg viewBox="0 0 24 24" ><path fill="none" stroke-width="3" d="M9 3v11a5 5 0 0 0 10 0v-2"/></svg>';
const picto = f => `<svg viewBox="0 0 24 24">${FAMILLES[f][1]}</svg>`;

function open(again) {
  tour++; lv = niveau(save.level); g = save.game; const all = g?.at?.flat() || [];
  const neuf = again || !g || g.sig !== lv.sig || g.at.length !== lv.cases.length || new Set(all).size < all.length || all.some(i => i >= lv.objs.length) || g.at.some((l, k) => pris(l, lv.objs) > lv.cases[k].w || l.some(i => refus(lv.cases[k], lv.objs[i])));
  if (neuf) g = { level: save.level, sig: lv.sig, at: lv.cases.map(() => []), keys: [], ouverts: [], hints: HINTS };
  save.game = g; persist(); over = false; sel = null; drag = null; top = 0; salle = DECORS[piece(save.level).id];
  for (const v of ['mur', 'papier', 'sol', 'motif', 'bois', 'fond']) css.setProperty('--' + v, salle[v]); document.querySelector('meta[name=theme-color]').content = salle.mur;
  $('level').textContent = `Niveau ${save.level}`; $('piece').textContent = piece(save.level).nom;
  $('decor').innerHTML = decor(salle); pops = [...$('decor').children]; $('tapis').innerHTML = tapis(salle.tapis); $('tapis').classList.remove('up');
  build(); layout(); $('fin').hidden = true; $('tools').hidden = false; pose('assis'); paint(); $('decor').offsetWidth;
  if (lv.objs.every((_, i) => lieu(i) >= 0) && bons(lv, g.at) === lv.objs.length) return win();
  return neuf;
}
function build() {
  for (const b of ['meuble', 'objets', 'etiquettes']) $(b).innerHTML = '';
  caseEl = lv.cases.map((c, k) => {
    const d = el(`case${c.col != null ? ' col' : ''}`, 'meuble'); d.tabIndex = 0; d.role = 'button'; if (c.col != null) d.style.setProperty('--k', COULEURS[c.col][1]);
    d.setAttribute('aria-label', 'Étagère : ' + regle(c)); d.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touche(k); } }; return d;
  });
  tagEl = lv.cases.map(c => { const s = (c.croc ? CROC : '') + (c.cat ? picto(c.cat) : '') + (c.col != null ? tache(c.col) : '') + (c.tri ? ESC : ''); if (!s) return null; const d = el('tag', 'etiquettes'); d.innerHTML = s; return d; });
  objEl = lv.objs.map((o, i) => { const d = el('o', 'objets', 'button'); d.innerHTML = `<span>${objet(o.k, o.c)}</span>`; d.onclick = e => { if (!e.detail) prendre(i); }; return d; });
  boxEl = [...Array(lv.cartons)].map((_, b) => { const d = el('boite', 'objets', 'button'); d.innerHTML = boite(); d.setAttribute('aria-label', 'Carton fermé, à ouvrir'); d.onclick = e => { if (!e.detail) ouvrir(b); }; return d; });
  ordre = lv.objs.map((_, i) => i).sort((a, b) => lv.objs[a].fy - lv.objs[b].fy);
}
const regle = c => [c.croc ? 'ce qui se suspend' : c.cat ? FAMILLES[c.cat][0] : c.col != null ? '' : 'tout ce que tu veux', c.col != null ? `en ${COULEURS[c.col][0]}` : '', c.tri ? 'du plus petit au plus grand' : ''].filter(Boolean).join(', ');

/* ---------- mise en page ---------- */
function layout() {
  W = app.clientWidth; H = app.clientHeight; const cs = getComputedStyle(document.querySelector('header')), bas = Math.max(12, sonde());
  haut = parseFloat(cs.paddingTop) + 50; PW = Math.min(W, Math.max(340, H * .66)); x0 = (W - PW) / 2; outilY = H - bas - 48;
  const rows = lv.rows.length, sum = lv.rows.reduce((a, b) => a + b), units = sum + (rows + 1) * .46, sol = Math.max(150, H * .255), air = Math.max(70, H * .1);
  u = Math.max(12, Math.floor(Math.min((PW - 22) / (LARGE + 1), (outilY - haut - sol - air) / units, 46) * 2) / 2);
  const b = u * .46, side = u * .28, pg = u * .2, mw = LARGE * u + 2 * pg + 2 * side, mh = units * u, reste = outilY - haut - mh - sol - air;
  meubleY = Math.round(haut + air + Math.min(reste * .45, 90)); solY = Math.round(meubleY + mh + 9); const mx = x0 + (PW - mw) / 2;
  css.setProperty('--u', u + 'px'); const box = (d, x, y, w, h) => Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  $('mur').style.height = $('penombre').style.height = solY + 'px'; $('sol').style.top = solY + 'px'; box($('meuble'), mx, meubleY, mw, mh);
  const th = Math.min(outilY - solY - 14, PW * .3); box($('tapis'), x0 + PW * .06, solY + (outilY - solY - th) / 2 + 4, PW * .88, th);
  lv.cases.forEach((c, k) => {
    const m = lv.cases.filter(q => q.k === c.k), j = m.indexOf(c), plus = (3 - m.length) * pg / m.length; c.pw = c.w * u + plus; c.ph = c.h * u; c.px = mx + side + c.x * u + j * (pg + plus); c.py = meubleY + b + c.y * u + c.k * b;
    box(caseEl[k], c.px - mx - 3, c.py - meubleY - 3, c.pw, c.ph); if (tagEl[k]) Object.assign(tagEl[k].style, { left: c.px + c.pw / 2 + 'px', top: c.py + c.ph + b / 2 + 1 + 'px', zIndex: 4000 });
    if (c.croc) { const n = Math.floor(c.w / 2); caseEl[k].innerHTML = [...Array(n)].map((_, i) => `<i style="left:${(i + .5) * 100 / n}%"></i>`).join(''); }
  });
  const dz = meubleY - haut;
  pops.forEach((p, i) => {
    const [, , t, how] = salle.set[i], [, , w, h] = p.firstChild.getAttribute('viewBox').split(' ').map(Number), a = w / h; let ph = t * dz, y = 0;
    if (how === 'pose') { ph = Math.min(ph * 1.05, 130 * t + 20); y = meubleY - ph + 2; } else if (how === 'der') { ph = Math.min(ph * 1.2, PW * .5 / a); y = meubleY - ph + 10; } else if (how === 'mur') { ph = Math.min(ph, 100); y = haut + dz * .42; }
    else if (a > 2) { ph = PW * (t > .6 ? .62 : .97) / a; y = haut - 14; } else ph = haut + dz * .62 * t;
    Object.assign(p.style, { width: ph * a + 'px', height: ph + 'px', top: y + 'px', left: x0 + PW * salle.set[i][1] / 100 + 'px' });
  });
  const bh = Math.min(118, dz * .96); perche = [x0 + PW * .98 - bh * 1.03, meubleY - bh + 3, bh]; if ($('bazar').firstChild) pose($('bazar').firstChild.id);
  objEl.forEach((d, i) => Object.assign(d.style, { width: lv.objs[i].w * u + 'px', height: lv.objs[i].h * u + 'px' })); boxEl.forEach(d => { d.style.width = 3 * u + 'px'; d.style.height = 2.25 * u + 'px'; });
  $('tools').style.cssText = `left:${x0}px;width:${PW}px;top:${outilY}px`; Object.assign($('fin').style, { left: x0 + 'px', width: PW + 'px', top: solY + 6 + 'px', height: H - bas - solY - 4 + 'px' });
  Object.assign($('say').style, { maxWidth: Math.min(230, perche[0] - x0 - 22) + 'px', right: W - perche[0] + 12 + 'px', top: '', bottom: H - meubleY + bh * .34 + 'px' });
  const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
}
function sonde() { const p = el('', 'app'); p.style.cssText = 'position:absolute;visibility:hidden;padding-bottom:env(safe-area-inset-bottom)'; const v = parseFloat(getComputedStyle(p).paddingBottom) || 0; p.remove(); return v; }
/** Centre d'un point du sol */
const auSol = (fx, fy, m = 1) => [x0 + u * m + fx * (PW - 2 * u * m), solY + u * .85 + fy * Math.max(10, outilY - solY - u * 1.75)];
/** Centre d'un objet par terre : il ne dépasse jamais de l'écran. */
function sol(o) { const [x, y] = auSol(o.fx, o.fy), a = o.rot * Math.PI / 180, m = (Math.abs(Math.cos(a)) * o.w + Math.abs(Math.sin(a)) * o.h) * u / 2 + 4; return [Math.min(Math.max(x, x0 + m), x0 + PW - m), y]; }
/** Place les objets d'une case, en laissant un trou de `w` unités devant le n° `trou`. */
function aligne(k, list, trou = -1, w = 0) {
  const c = lv.cases[k], n = list.length + (trou >= 0), out = [], used = (pris(list, lv.objs) + (trou >= 0 ? w : 0)) * u;
  if (c.croc) { const m = Math.floor(c.w / 2), pas = c.pw / m; list.forEach((i, q) => { const s = trou >= 0 && q >= trou ? q + 1 : q; out[q] = [c.px + (s + .5) * pas - u, c.py + u * .1]; }); return out; }
  const gap = Math.max(0, Math.min((c.pw - 6 - used) / (n + 1), u * .3)); let x = c.px - 1 + (c.pw - used - gap * (n - 1)) / 2;
  list.forEach((i, q) => { const o = lv.objs[i]; if (q === trou) x += w * u + gap; out[q] = [x, c.py + c.ph - o.h * u - 3]; x += o.w * u + gap; }); return out;
}
const T = ([x, y, r = 0, s = 1]) => `translate(${x}px,${y}px) rotate(${r}deg)${s !== 1 ? ` scale(${s})` : ''}`;
function calcul() {
  pos = lv.objs.map((o, i) => { const [cx, cy] = cache(i) ? auSol(...lv.boites[o.box], 1.8) : sol(o); return [cx - o.w * u / 2, cy - o.h * u / 2, o.rot, cache(i) ? .2 : 1]; });
  g.at.forEach((list, k) => { const t = drag?.on && drag.vise === k ? drag.rang : -1; aligne(k, list, t, drag ? lv.objs[drag.i].w : 0).forEach((p, q) => { pos[list[q]] = p; }); });
}
function paint() {
  calcul();
  objEl.forEach((d, i) => {
    const k = lieu(i); if (drag?.i !== i || !drag.on) d.style.transform = T(pos[i]); d.className = `o${k >= 0 ? ' range' : ''}${sel === i ? ' choisi' : ''}${drag?.i === i && drag.on ? ' pris' : ''}${d.classList.contains('pof') ? ' pof' : ''}`;
    d.style.zIndex = drag?.i === i ? 4900 : k >= 0 ? 5 : 10 + ordre.indexOf(i); d.style.visibility = cache(i) ? 'hidden' : ''; d.setAttribute('aria-label', `${nom(i)}, ${COULEURS[lv.objs[i].c][0]}${k >= 0 ? ', rangé' : ''}`);
  });
  boxEl.forEach((d, b) => { const [x, y] = auSol(...lv.boites[b], 1.8); d.hidden = g.ouverts.includes(b); d.style.transform = T([x - 1.5 * u, y - 1.1 * u]); d.style.zIndex = 9 + Math.round(lv.objs.length * lv.boites[b][1]); });
  const a = drag?.on ? drag.i : sel;
  caseEl.forEach((d, k) => { d.classList.toggle('oui', a != null && !refus(lv.cases[k], lv.objs[a]) && place(k, a)); d.classList.toggle('vise', !!drag?.on && drag.vise === k); });
  tagEl.forEach((d, k) => { if (!d) return; const l = g.at[k], c = lv.cases[k], bon = range(c, l, lv.objs); d.classList.toggle('plein', bon && l.length > 0 && c.w - pris(l, lv.objs) < 1); d.classList.toggle('rate', !bon); });
  $('hint').disabled = !g.hints; $('hint').lastElementChild.textContent = `Indice (${g.hints})`;
}
const place = (k, i) => pris(g.at[k].filter(j => j !== i), lv.objs) + lv.objs[i].w <= lv.cases[k].w;
/** Le décor se remet en place : une part égale à celle des objets bien rangés. */
function raise() { const part = bons(lv, g.at) / lv.objs.length, n = 1 + Math.round((pops.length - 1) * part); let up = 0; pops.forEach((p, i) => { if (i < n && !p.classList.contains('up')) up++; p.classList.toggle('up', i < n); }); $('penombre').style.opacity = .24 * (1 - part); $('tapis').classList.toggle('up', part >= .5); return up; }
let hush; const say = (t, ms = 4500) => { clearTimeout(hush); $('say').textContent = t; if (t) hush = setTimeout(() => { $('say').textContent = ''; }, ms); };
const secoue = (d, cls) => { d.classList.remove(cls); d.offsetWidth; d.classList.add(cls); d.addEventListener('animationend', () => d.classList.remove(cls), { once: true }); };

/* ---------- Bazar ---------- */
function pose(quoi) {
  const [x, y, h] = perche, b = $('bazar'); if (b.firstChild?.id !== quoi) b.innerHTML = `<div id="${quoi}">${{ assis, file, dort }[quoi]()}</div>`; const d = b.firstChild;
  if (quoi === 'assis') Object.assign(d.style, { width: h * 134 / 130 + 'px', transform: `translate(${x}px,${y}px)` });
  else if (quoi === 'dort') { const w = Math.min(h * 1.5, PW * .36); Object.assign(d.style, { width: w + 'px', transform: `translate(${x0 + PW * .985 - w}px,${meubleY - w * 110 / 170 + 3}px)` }); }
}
function regarde(x, y) { const p = document.querySelector('.pupilles'); if (!p) return; const dx = x - perche[0] - perche[2] * .5, dy = y - perche[1] - perche[2] * .35, d = Math.hypot(dx, dy) || 1; p.style.transform = x == null ? '' : `translate(${dx / d * 3}px,${dy / d * 3}px)`; }
const OUPS = ['Oups.', 'C’est pas moi.', 'Je cherchais juste un truc.', 'Ça tenait mal, aussi.', 'Quoi ? C’était déjà comme ça.', 'J’ai vu une mouche.', 'Un courant d’air, sans doute.', 'Joli, non ?', 'J’ai presque rien touché.'];
const NEUF = { 1: 'Oups. Fais glisser chaque objet sur son étagère !', 2: 'L’étiquette dit ce qui va où.', 4: 'Sans étiquette, tout est permis.', 6: 'Parapluies, sacs, poêles : ça va aux crochets.', 8: 'Touche le carton pour l’ouvrir.', 11: 'La tache de peinture ? Seulement cette couleur.', 21: 'L’escalier : du plus petit au plus grand.' };
/** La pièce est rangée. Bazar passe. Elle ne l'est plus. */
async function cavale() {
  const t = tour; busy = true; if (calm.matches) { busy = false; raise(); return say(NEUF[save.level] || OUPS[save.level % OUPS.length], 6000); }
  const fin = pos.map(p => [...p]), w = Math.min(190, PW * .42), dur = 1050, b = $('bazar'); pops.forEach(p => p.classList.add('up')); $('tapis').classList.add('up'); $('penombre').style.opacity = 0; b.innerHTML = '';
  const debut = []; lv.sol.forEach((l, k) => aligne(k, l).forEach((p, q) => { debut[l[q]] = p; })); boxEl.forEach(d => { d.style.opacity = 0; });
  objEl.forEach((d, i) => { d.style.transition = 'none'; d.style.visibility = ''; d.classList.add('range'); d.style.zIndex = 5; d.style.transform = T(debut[i]); });
  await attend(save.level === 1 ? 1300 : 1000); if (t !== tour) return; play('cavale'); b.innerHTML = `<div id="file" style="width:${w}px">${file()}</div>`;
  const milieu = meubleY + (solY - meubleY) * .5; b.firstChild.animate([0, .25, .5, .75, 1].map((k, q) => ({ transform: `translate(${x0 - w * 1.3 + (PW + w * 1.6) * k}px,${[meubleY - 60, milieu - 40, meubleY + 10, milieu, solY - 90][q]}px)` })), { duration: dur, fill: 'forwards' });
  setTimeout(() => { if (t === tour) { pops.forEach((p, i) => { p.style.transitionDelay = i * .05 + 's'; }); raise(); } }, dur * .5);
  objEl.forEach((d, i) => {
    const o = lv.objs[i], x = debut[i][0], after = Math.max(0, (x - x0) / PW * dur * .8 + 60 + Math.random() * 90), saut = 40 + Math.random() * 70, tourne = fin[i][2] + (Math.random() < .5 ? -360 : 360), f = fin[i];
    d.style.zIndex = 4100 + ordre.indexOf(i); const a = d.animate([{ transform: T(debut[i]), easing: 'cubic-bezier(.2,.6,.5,1)' }, { transform: T([(x + f[0]) / 2, Math.min(debut[i][1], f[1]) - saut, tourne / 2]), offset: .4, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: T([f[0], f[1], tourne, f[3]]), offset: .84 }, { transform: T([f[0], f[1] - 9, tourne, f[3]]), offset: .92 }, { transform: T([f[0], f[1], tourne, f[3]]) }], { duration: 760, delay: after, fill: 'both' });
    a.finished.then(() => { if (t === tour) { d.style.transform = T(f); } a.cancel(); }).catch(() => { }); setTimeout(() => { if (t === tour) { if (i % 2) play('chute', { rate: .8 + Math.random() * .7, vol: .5 + Math.random() * .5 }); nuage(f[0] + o.w * u / 2, f[1] + o.h * u / 2, 2); } }, after + 640);
  });
  await attend(dur * .8 + 1000); if (t !== tour) return; boxEl.forEach(d => { d.style.opacity = ''; }); objEl.forEach(d => { d.offsetWidth; d.style.transition = ''; }); pops.forEach(p => { p.style.transitionDelay = ''; });
  busy = false; pose('assis'); $('bazar').firstChild.animate([{ translate: '0 120%' }, { translate: '0 -12%', offset: .7 }, { translate: '0 0' }], { duration: 420, easing: 'ease-out' }); paint(); say(NEUF[save.level] || OUPS[save.level % OUPS.length], NEUF[save.level] ? 8000 : 3000);
}
const attend = ms => new Promise(ok => setTimeout(ok, ms));

/* ---------- jouer ---------- */
function pourquoi(k, i) {
  const c = lv.cases[k], r = refus(c, lv.objs[i]);
  return r === 'suspend' ? 'Ça se suspend à un crochet.' : r === 'croc' ? 'Ça ne tient pas à un crochet.' : r === 'cat' ? `Ici, seulement ${FAMILLES[c.cat][0]}.` : r === 'col' ? `Ici, seulement du ${COULEURS[c.col][0]}.` : r === 'haut' ? 'Trop grand pour cette étagère.' : place(k, i) ? '' : 'Plus assez de place ici.';
}
function put(i, k, rang = 99) {
  const non = pourquoi(k, i), from = lieu(i); if (non) { say(non, 2600); play('non'); secoue(caseEl[k], 'non'); if ($('assis')) secoue($('assis').firstChild, 'non'); if (from < 0) play('tombe', { after: .1 }); sel = null; return paint(); }
  const avant = bons(lv, g.at); if (from >= 0) g.at[from] = g.at[from].filter(j => j !== i); g.at[k].splice(Math.min(rang, g.at[k].length), 0, i); sel = null; play(lv.cases[k].croc ? 'crochet' : 'pose', { rate: 1.25 - lv.objs[i].w * lv.objs[i].h * .07 }); navigator.vibrate?.(8); persist(); paint();
  secoue(objEl[i], 'pof'); suite(avant, i, k);
}
function suite(avant, i, k) {
  const n = bons(lv, g.at), c = lv.cases[k], l = g.at[k], t = tour, reste = lv.objs.map((_, j) => j).filter(j => lieu(j) < 0);
  if (!range(c, l, lv.objs)) { play('non', { after: .1, vol: .6 }); say('Du plus petit au plus grand !', 2600); if (tagEl[k]) secoue(tagEl[k], 'non'); }
  else if (n > avant) { note(n % 10, .08); const [x, y] = pos[i], o = lv.objs[i]; etoiles(x + o.w * u / 2, y + o.h * u / 2, 7, .8); if (c.w - pris(l, lv.objs) < 1) { l.forEach((j, q) => setTimeout(() => t === tour && secoue(objEl[j], 'pof'), 140 + q * 60)); [0, 2, 4].forEach((s, q) => note(n % 5 + s, .16 + q * .09)); if (tagEl[k]) secoue(tagEl[k], 'saute'); etoiles(c.px + c.pw / 2, c.py + c.ph / 2, 14, 1.2); } }
  setTimeout(() => { if (t === tour && !over && raise()) { play('surgit'); if ($('assis')) secoue($('assis').firstChild, 'saute'); } }, 300);
  if (!reste.length && n === lv.objs.length) return win();
  if (!reste.length) return say('Presque ! Regarde l’escalier.', 4000);
  if (reste.length < 4 && !reste.some(cache)) { const j = reste.find(j => lv.cases.every((c, q) => refus(c, lv.objs[j]) || !place(q, j))); if (j != null) say(`Plus de place pour ${nom(j)}. Déplace autre chose !`, 5000); }
}
/** Pose l'objet par terre, là où le doigt l'a lâché. */
function lache(i, cx, cy) {
  const o = lv.objs[i], k = lieu(i); if (k >= 0) g.at[k] = g.at[k].filter(j => j !== i); const m = u, fx = (cx - x0 - m) / (PW - 2 * m), fy = (cy - solY - u * .85) / Math.max(10, outilY - solY - u * 1.75);
  if (fy > -.25) { o.fx = Math.min(1, Math.max(0, fx)); o.fy = Math.min(1, Math.max(0, fy)); ordre = [...ordre.filter(j => j !== i), i]; } play('tombe'); persist(); paint(); if (k >= 0) raise();
}
function ouvrir(b) {
  if (over || busy || g.ouverts.includes(b)) return; wake(); const [x, y] = auSol(...lv.boites[b], 1.8); play('carton'); g.ouverts.push(b); persist(); say(''); nuage(x, y, 7);
  lv.objs.forEach((o, i) => { if (o.box === b && lieu(i) < 0) { ordre = [...ordre.filter(j => j !== i), i]; const f = sol(o), a = [f[0] - o.w * u / 2, f[1] - o.h * u / 2, o.rot], s = [x - o.w * u / 2, y - o.h * u / 2]; objEl[i].animate([{ transform: T([...s, 0, .3]), easing: 'ease-out' }, { transform: T([(s[0] + a[0]) / 2, Math.min(s[1], a[1]) - u * 3, a[2] / 2]), offset: .45, easing: 'ease-in' }, { transform: T(a) }], { duration: calm.matches ? 1 : 620 }); play('tombe', { after: .5 + Math.random() * .15 }); } }); paint();
}
const libre = i => !g.keys.includes(i);
function prendre(i) { if (over || busy) return; if (!libre(i)) return say('Celui-là est déjà à sa place.', 2200); say(''); sel = sel === i ? null : i; play('prend'); paint(); }
function touche(k) { if (over || busy) return; if (sel != null) put(sel, k); else { say(`Ici : ${regle(lv.cases[k])}.`, 2600); } }
/** L'objet sous le doigt : celui du dessus, sinon le plus proche. */
function sous(x, y) {
  let best = null, z = -1, near = 24, prox = null;
  objEl.forEach((d, i) => { if (cache(i)) return; const o = lv.objs[i], [px, py, r = 0] = pos[i], a = -r * Math.PI / 180, dx = x - px - o.w * u / 2, dy = y - py - o.h * u / 2, lx = Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) - o.w * u / 2, ly = Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) - o.h * u / 2, far = Math.hypot(Math.max(0, lx), Math.max(0, ly)); if (!far && +d.style.zIndex > z) { z = +d.style.zIndex; best = i; } if (far < near && lieu(i) < 0) { near = far; prox = i; } });
  for (const [b, d] of boxEl.entries()) { if (g.ouverts.includes(b)) continue; const [cx, cy] = auSol(...lv.boites[b], 1.8); if (Math.abs(x - cx) < 1.6 * u && Math.abs(y - cy) < 1.2 * u && +d.style.zIndex > z) return { b }; }
  return best != null ? { i: best } : prox != null && y > solY ? { i: prox } : null;
}
const caseA = (x, y, m = 0) => lv.cases.findIndex(c => x > c.px - m && x < c.px + c.pw + m && y > c.py - m && y < c.py + c.ph + m);
app.addEventListener('pointerdown', e => {
  if (e.target.closest('header,#tools,#fin') || over || busy || drag || (e.button || 0) > 0) return; wake(); const r = app.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, s = sous(x, y);
  if (s?.b != null) return ouvrir(s.b); const k = caseA(x, y, 2);
  if (sel != null && k >= 0 && s?.i !== sel) return put(sel, k); if (!s) { if (k >= 0) touche(k); else if (sel != null) { const i = sel; sel = null; if (lieu(i) >= 0 && y > solY) lache(i, x, y); else paint(); } return; }
  if (!libre(s.i)) return say('Celui-là est déjà à sa place.', 2200);
  app.setPointerCapture?.(e.pointerId); drag = { i: s.i, id: e.pointerId, x, y, touch: e.pointerType !== 'mouse', on: false, vise: -1, rang: 0 };
});
app.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const r = app.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, o = lv.objs[drag.i];
  if (!drag.on) { if (Math.hypot(x - drag.x, y - drag.y) < 6) return; drag.on = true; sel = null; say(''); play('prend'); const k = lieu(drag.i); drag.from = k; if (k >= 0) { drag.rg = g.at[k].indexOf(drag.i); g.at[k] = g.at[k].filter(j => j !== drag.i); } paint(); }
  const cx = drag.cx = x, cy = drag.cy = y - (drag.touch ? Math.min(o.h * u * .5 + 14, 62) : 0); objEl[drag.i].style.transform = T([cx - o.w * u / 2, cy - o.h * u / 2, Math.max(-9, Math.min(9, (x - (drag.lx ?? x)) * 1.2)), 1.06]); drag.lx = x; regarde(cx, cy);
  let v = -1, far = u * .9; lv.cases.forEach((c, k) => { if (refus(c, o) || !place(k, drag.i)) return; const d = Math.hypot(Math.max(0, c.px - cx, cx - c.px - c.pw), Math.max(0, c.py - cy, cy - c.py - c.ph)); if (d < far) { far = d; v = k; } });
  const sur = caseA(cx, cy); if (v >= 0 && sur >= 0 && sur !== v) v = -1; let rang = 0; if (v >= 0) { const l = g.at[v]; aligne(v, l).forEach(([px], q) => { if (px + lv.objs[l[q]].w * u / 2 < cx) rang = q + 1; }); }
  if (v !== drag.vise || rang !== drag.rang) { drag.vise = v; drag.rang = rang; paint(); }
});
const fini = ok => e => {
  if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; regarde();
  if (!d.on) return ok ? prendre(d.i) : paint(); if (!ok) { if (d.from >= 0) g.at[d.from].splice(d.rg, 0, d.i); return paint(); }
  if (d.vise >= 0) return put(d.i, d.vise, d.rang); const k = caseA(d.cx, d.cy); if (k >= 0) { put(d.i, k); if (d.from >= 0) { g.at[d.from].splice(d.rg, 0, d.i); persist(); paint(); } return; } lache(d.i, d.cx, d.cy); if (d.from >= 0) raise();
};
app.addEventListener('pointerup', fini(true)); app.addEventListener('pointercancel', fini(false));
$('hint').onclick = () => {
  wake(); if (over || busy || !g.hints || drag) return; const but = i => lv.objs[i].n, tous = lv.objs.map((_, i) => i).filter(i => lieu(i) !== but(i));
  // D'abord un objet par terre dont la place est libre, sinon on fait de la place
  const i = tous.find(i => lieu(i) < 0 && !cache(i) && place(but(i), i)) ?? tous.find(i => lieu(i) < 0 && !cache(i)) ?? tous.find(i => lieu(i) < 0) ?? tous[0] ?? lv.objs.findIndex((_, j) => !range(lv.cases[lieu(j)], g.at[lieu(j)], lv.objs)); if (i == null || i < 0) return;
  g.hints--; const k = but(i), b = lv.objs[i].box, avant = bons(lv, g.at), from = lieu(i); if (cache(i)) ouvrir(b); if (from >= 0) g.at[from] = g.at[from].filter(j => j !== i);
  while (!place(k, i)) { const j = g.at[k].find(j => but(j) !== k && libre(j)); if (j == null) break; g.at[k] = g.at[k].filter(q => q !== j); }
  g.at[k].push(i); const s = lv.sol[k], rg = j => s.includes(j) ? s.indexOf(j) : 50; if (lv.cases[k].tri) g.at[k].sort((a, b) => lv.objs[a].h - lv.objs[b].h || rg(a) - rg(b)); g.keys.push(i); sel = null; persist(); paint(); play('pose'); say(`${nom(i)[0].toUpperCase() + nom(i).slice(1)}, c’est là.`, 2600); secoue(objEl[i], 'pof'); suite(avant, i, k);
};
const FINS = ['Tout est nickel !', 'Chaque chose à sa place.', 'Quelle belle pièce !', 'Rangé comme un chef !', 'Bazar en bâille de bonheur.'];
function win() {
  over = true; sel = null; const was = save.level, t = tour; save.level++; save.game = null; persist(); say('');
  setTimeout(() => {
    if (t !== tour) return; pops.forEach((p, i) => { p.style.transitionDelay = i * .05 + 's'; p.classList.add('up'); }); $('tapis').classList.add('up'); $('penombre').style.opacity = 0; play('gagne'); pose('dort'); play('ronfle', { after: 2.2 });
    [...objEl].sort((a, b) => pos[objEl.indexOf(a)][0] - pos[objEl.indexOf(b)][0]).forEach((d, q) => setTimeout(() => t === tour && secoue(d, 'pof'), q * 45)); for (let k = 0; k < 5; k++) setTimeout(() => t === tour && etoiles(x0 + PW * (.12 + .19 * k), meubleY + (k % 2) * 90 + 30, 14, 1.7), k * 110);
    $('fin').firstElementChild.textContent = was % PER ? FINS[was % FINS.length] : `${piece(was).nom} est finie. On change de pièce !`; $('tools').hidden = true; $('fin').hidden = false; $('next').focus({ preventScroll: true });
  }, 520);
}
/** Une porte se ferme, puis s'ouvre sur la pièce suivante. */
async function entre(again) {
  if (busy) return; busy = true; tour++; const p = $('porte'), q = piece(save.level); $('porte').style.setProperty('--bois', DECORS[q.id].bois); p.querySelector('b').textContent = q.nom; p.querySelector('span').textContent = `Niveau ${save.level}`; p.hidden = false; play('claque', { after: .24 });
  const go = async (a, b, ms, ease) => { if (!calm.matches) await p.animate([{ transform: `perspective(1400px) rotateY(${a}deg)` }, { transform: `perspective(1400px) rotateY(${b}deg)` }], { duration: ms, easing: ease, fill: 'forwards' }).finished.catch(() => { }); };
  await go(100, 0, 300, 'ease-in'); const neuf = open(again); if (neuf) cavaleDans(700); await attend(420); play('porte'); await go(0, -100, 420, 'ease-in'); p.hidden = true; p.getAnimations().forEach(a => a.cancel()); if (!neuf) { busy = false; raise(); }
}
// La pièce apparaît rangée derrière la porte, puis Bazar déboule
const cavaleDans = () => { pops.forEach(p => { p.style.transitionDuration = '0s'; }); const f = cavale(); $('decor').offsetWidth; requestAnimationFrame(() => pops.forEach(p => { p.style.transitionDuration = ''; })); return f; };
$('next').onclick = () => { wake(); entre(true); };

/* ---------- étoiles et poussière, au trait ---------- */
const cv = $('poussiere'), ctx = cv.getContext('2d'); let bits = [], raf = 0, last = 0;
const lance = b => { if (calm.matches || bits.length > 200) return; bits.push(b); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
function etoiles(x, y, n, f) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (70 + Math.random() * 170) * f; lance({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 260, r: 5 + Math.random() * 6, a, w: (Math.random() - .5) * 9, life: 1, d: 1.35, c: ['#f9bd1c', '#fff3d6', '#f58fb5', '#4bae62', '#3387d8'][Math.floor(Math.random() * 5)] }); } }
function nuage(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3; lance({ x, y: y + 6, vx: Math.cos(a) * 55, vy: Math.sin(a) * 22 - 18, g: -10, r: 6 + Math.random() * 8, a: 0, w: 0, life: 1, d: 2.1, c: '#fff3d6', rond: true }); } }
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; ctx.clearRect(0, 0, W, H); ctx.strokeStyle = '#1f2140'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; bits = bits.filter(b => (b.life -= dt * b.d) > 0);
  for (const b of bits) {
    b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; ctx.globalAlpha = Math.min(1, b.life * 4); ctx.fillStyle = b.c; ctx.beginPath(); const r = b.r * (b.rond ? .5 + b.life * .6 : .5 + b.life * .5);
    if (b.rond) ctx.arc(b.x, b.y, r, 0, 7); else { for (let i = 0; i < 10; i++) { const w = b.a + i * Math.PI / 5, l = i % 2 ? r * .48 : r; ctx.lineTo(b.x + Math.cos(w) * l, b.y + Math.sin(w) * l); } ctx.closePath(); } ctx.fill(); ctx.stroke();
  }
  ctx.globalAlpha = 1; raf = bits.length ? requestAnimationFrame(tick) : 0;
}

/* ---------- réglages ---------- */
const box = $('settings'); let sure = 0;
$('legende').innerHTML = [[picto('livres'), 'Cette famille d’objets seulement.'], [tache(0), 'Cette couleur seulement.'], [ESC, 'Du plus petit au plus grand, de gauche à droite.'], [CROC, 'Des crochets, pour ce qui se suspend.']].map(([s, t]) => `<li><span class="tag">${s}</span>${t}</li>`).join('');
$('open-settings').onclick = () => { wake(); sure = 0; $('wipe').textContent = 'Effacer ma progression'; box.showModal(); }; $('close').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };
$('set-sound').checked = save.sound; enable(save.sound); $('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); persist(); if (save.sound) { wake(); setTimeout(() => play('pose'), 80); } else sleep(); };
$('restart').onclick = () => { box.close(); if (!over) entre(true); };
$('wipe').onclick = () => { if (busy) return; if (!sure++) { $('wipe').textContent = 'Toucher encore pour tout effacer'; return; } wipe(); box.close(); entre(true); };
// iOS : pas de zoom, ni par pincement ni par double toucher
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('dialog')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else if (save.sound) wake(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !box.open) { sel = null; paint(); } });
let taille = ''; new ResizeObserver(() => { const s = app.clientWidth + '×' + app.clientHeight; if (s === taille) return; const first = !taille; taille = s; if (!first) { layout(); paint(); } }).observe(app);
load(); if (open()) cavaleDans(); else if (!over) raise();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
