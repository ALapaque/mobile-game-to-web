import { Partie, vise, CHEESE, SLING, PULL, DT } from './regles.js';
import { LEVELS } from './niveaux.js';
import { SOLUTIONS } from './solutions.js';
import { perso, brique, rocher, fronde, crayon, INK, PAPIER, ROUGE, JAUNE } from './dessins.js';
import { CHAPITRES, peindre } from './decor.js';
import { save, persist, wipe } from './save.js';
import { play, note, wake, sleep, enable, load } from './audio.js';

const $ = id => document.getElementById(id), cv = $('jeu'), ctx = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)'), css = document.documentElement.style;
const LEFT = 2.05, GAIN = 1.4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let W = 0, H = 0, D = 1, s = 30, WIDE = 13, gx = 0, gy = 0;                         // s : pixels par mètre ; gx, gy : l'origine du monde
let cur = 1, src, ch, p, phase = 'pret', aim = null, load0 = 0, clock = 0, acc = 0, ended = 0, fails = 0, tirs = 0, taste = false, power = false;
let cloud, pops = [], bits = [], mots = [], fuite = [], trail = [], old = [], waits = [], wind = [], sky, ground, cam = { x: 0, y: 0, z: 1 }, shake = 0, twang = 9;

/* ---------- niveau ---------- */
// Après le niveau 60, les niveaux reviennent avec un fromage de moins.
const PER = 10, idx = l => (l - 1) % LEVELS.length;
function source(l) { const n = LEVELS[idx(l)]; return l <= LEVELS.length ? n : { ...n, fromages: n.fromages.slice(0, Math.max(SOLUTIONS[idx(l)].length, n.fromages.length - 1)) }; }
const chapitre = l => CHAPITRES[Math.floor(idx(l) / PER)];
let shown = 0;
function open(l = cur, keep) {
  if (l !== cur) { fails = 0; taste = false; } cur = l; src = source(l); const c = chapitre(l), fresh = c !== ch; ch = c; p = new Partie(src); phase = 'pret'; aim = null; ended = 0; tirs = 0; power = false; acc = 0; load0 = clock - 9; bits = []; mots = []; fuite = []; trail = []; if (!keep) old = []; waits = src.fromages.map((c, i) => ({ c, i, x: 0, y: 0, at: 0 }));
  $('level').textContent = `Niveau ${l}`; $('chapitre').textContent = ch.nom + (src.vent ? src.vent > 0 ? ' · vent →' : ' · vent ←' : ''); $('titre').setAttribute('aria-label', `Niveau ${l}, ${ch.nom}. Choisir un niveau`); $('fin').hidden = true; $('outils').hidden = false; $('aide').hidden = fails < 2; document.querySelector('meta[name=theme-color]').content = ch.ciel[0]; css.background = ch.ciel[0];
  if (fresh || shown !== l) { WIDE = clamp(LEFT + .45 + Math.max(...src.blocs.map(b => b[1] + b[3] / 2), ...src.rats.map(r => r[1] + .5)), 10.4, 13); layout(); pops.forEach(q => { q.up = false; q.t = -9; }); if (!calm.matches) cam = { x: 7.4, y: 3, z: 1.35 }; } shown = l; raise();
  const k = src.fromages.find(c => c !== 'camembert' && l === PREMIER[c]); say(l === 1 ? 'Pose le doigt, tire en arrière et lâche !' : k ? CHEESE[k].nom + '. ' + CHEESE[k].dit : l === 41 ? 'Le vent se lève : les pointillés en tiennent compte.' : '', 8000);
}
const PREMIER = Object.fromEntries(Object.keys(CHEESE).map(c => [c, 1 + LEVELS.findIndex(n => n.fromages.includes(c))]));
let hush; const say = (t, ms = 4500) => { clearTimeout(hush); $('say').textContent = t; if (t) hush = setTimeout(() => { $('say').textContent = ''; }, ms); };
function raise(all) { const n = all ? pops.length : 1 + Math.round((pops.length - 1) * (p.total - p.reste) / p.total); let up = 0; pops.forEach((q, i) => { if (i < n && !q.up) { q.up = true; q.t = clock + up++ * .09; } else if (i >= n && q.up) { q.up = false; q.t = clock; } }); return up; }

/* ---------- mise en page et dessins préparés ---------- */
const cache = new Map();
/** Dessin mis en cache. Les unités du dessin : 100 = 1 mètre. */
function sprite(key, w, h, pad, draw) { let c = cache.get(key); if (!c) { const k = s * D * 1.25 / 100; c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil((w + 2 * pad) * k)); c.height = Math.max(1, Math.ceil((h + 2 * pad) * k)); const g = c.getContext('2d'); g.scale(k, k); g.translate(pad, pad); draw(g); c.w = (w + 2 * pad) / 100; c.h = (h + 2 * pad) / 100; cache.set(key, c); } return c; }
function layout() {
  W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; D = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); cache.clear();
  const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;visibility:hidden;padding-bottom:env(safe-area-inset-bottom)'; $('app').append(probe); const safe = parseFloat(getComputedStyle(probe).paddingBottom) || 0; probe.remove();
  const band = Math.max(H < 480 ? 70 : 128, H * .2) + safe * .5; gy = H - band; s = Math.min(W / WIDE, (gy - 8) / 9.8); gx = (W - WIDE * s) / 2 + LEFT * s; if (W > WIDE * s * 1.6) gx = W * .5 - 4.6 * s;
  // Le ciel : un dégradé d'imprimeur, avec du grain
  sky = document.createElement('canvas'); sky.width = Math.ceil(W); sky.height = Math.ceil(gy + 40); let g = sky.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, ch.ciel[0]); gr.addColorStop(.62, ch.ciel[1]); gr.addColorStop(1, ch.ciel[2]); g.fillStyle = gr; g.fillRect(0, 0, W, gy + 40);
  for (let i = 0; i < W * gy / 160; i++) { g.fillStyle = i % 2 ? '#ffffff2e' : '#241c3314'; g.fillRect(Math.random() * W, Math.random() * gy, 1 + Math.random() * 1.6, 1 + Math.random() * 1.6); }
  const tall = gy / s, voile = ch.ciel[1]; pops = ch.set.map((e, i) => { const [, x0, w0, y0, how] = e, f = WIDE / 13, x = (x0 + LEFT) * f - LEFT, w2 = w0 * f, y = y0 * f, img = peindre(e, w2 * s * Math.min(D, 2) * 1.05, voile, ch.nuit ? '#33305a' : '#5a4a66'); return { img, x, w: w2 * img.plus, h: w2 * img.plus * img.ratio, y: how === 'ciel' ? Math.min(y, 15 * f) * Math.min(1, tall / f / 22) : y, ciel: how === 'ciel', up: pops[i]?.up || false, t: -9, i }; });
  // Le sol, en trois couches ondulées, jusqu'en bas de l'écran
  const x0 = -(gx / s) - 3, x1 = (W - gx) / s + 3, deep = (H - gy) / s + 2, nu = peindre(['nuage', , , , , [ch.nuit ? '#8e96c6' : '#fff8ea']], 3.4 * s * Math.min(D, 2), ch.ciel[1], ch.nuit ? '#4c5288' : '#8f86a0'), k = s * Math.min(D, 2); ground = document.createElement('canvas'); ground.width = Math.ceil((x1 - x0) * k); ground.height = Math.ceil((deep + .3) * k); cloud = nu; ground.x = x0; ground.w = x1 - x0; ground.h = deep + .3; g = ground.getContext('2d'); g.scale(k / 100, k / 100); g.translate(0, 30);
  const c = crayon(g, INK, 3), L = (x1 - x0) * 100, B = deep * 100, wave = (y, a, n, f) => { let d = `M-20 ${y}`; for (let x = -20; x < L + 20; x += n) d += `q${n / 4} ${-a} ${n / 2} 0t${n / 2} 0`; return d + `V${B + 20}H-20Z`; };
  c(`M-20 0H${L + 20}V${B}H-20Z`, ch.sol[0], 4.5); for (let x = 20; x < L; x += 47 + (x * 7 % 31)) c.l(`M${x} 14l-4-12M${x + 5} 14l1-14M${x + 10} 14l6-11`, 3); c(wave(72, 9, 260), ch.sol[1], 4); c(wave(300, 12, 340), ch.sol[2], 4); for (let x = 60; x < L; x += 210) { c.l(`M${x} ${215 + x % 37}q24-8 50 0M${x + 90} ${150 + x % 23}q16-6 34 0`, 3); }
}
const put = (img, x, y, a = 0, k = 1, ky = k) => { ctx.save(); ctx.translate(x, -y); if (a) ctx.rotate(-a); ctx.scale(k, ky); ctx.drawImage(img, -img.w / 2, -img.h / 2, img.w, img.h); ctx.restore(); };
const tete = (k, mood) => sprite(`${k}|${mood}`, 100, 100, 24, g => perso(g, k, mood));

/* ---------- visée ---------- */
const charge = () => p.queue[0] && phase === 'pret' && clock - load0 > .32;
cv.onpointerdown = e => {
  wake(); if ((e.button || 0) > 0 || aim?.id != null) return; if (phase === 'vol' && !power && tirs) { if (p.pouvoir()) { power = true; return; } }
  if (charge()) { cv.setPointerCapture?.(e.pointerId); aim = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: 0, y: 0, last: 0 }; }
};
cv.onpointermove = e => {
  if (!aim || e.pointerId !== aim.id) return; let x = (e.clientX - aim.sx) / s / GAIN, y = -(e.clientY - aim.sy) / s / GAIN; const l = Math.hypot(x, y); if (l > PULL) { x *= PULL / l; y *= PULL / l; } aim.x = Math.min(.25, x); aim.y = y;
  const f = Math.hypot(aim.x, aim.y); if (Math.abs(f - aim.last) > .28) { if (f > aim.last) play('tend', { rate: .8 + f * .3, min: .12 }); aim.last = f; } if (f > .3 && $('say').textContent && cur > 1) say('');
};
const lache = ok => e => { if (!aim || e.pointerId !== aim.id) return; const a = aim; aim = null; if (ok && Math.hypot(a.x, a.y) > .32) tirer(a.x, a.y); };
cv.onpointerup = lache(true); cv.onpointercancel = lache(false);
function tirer(x, y) { const c = p.queue[0]; waits.shift(); p.tire(x, y); old = trail; trail = []; tirs++; phase = 'vol'; power = c === 'camembert'; twang = 0; play('lache', { rate: c === 'meule' ? .75 : 1 }); navigator.vibrate?.(12); say(''); if (cur === PREMIER[c] && c !== 'camembert') say(c === 'bleu' ? 'Touche pour exploser !' : 'Touche maintenant !', 1600); }
let kb = { a: .5, f: .8 };
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.target.closest?.('button,a')) return; const k = e.key;
  if (k === ' ' && phase === 'vol') { e.preventDefault(); if (!power && p.pouvoir()) power = true; return; } if (!charge()) return;
  if (k.startsWith('Arrow')) { e.preventDefault(); if (k === 'ArrowUp') kb.a += .03; if (k === 'ArrowDown') kb.a -= .03; if (k === 'ArrowRight') kb.f += .03; if (k === 'ArrowLeft') kb.f -= .03; kb.a = clamp(kb.a, -.4, 1.45); kb.f = clamp(kb.f, .3, 1); aim = { x: -Math.cos(kb.a) * kb.f * PULL, y: -Math.sin(kb.a) * kb.f * PULL, last: 0 }; }
  if (k === 'Enter' && aim && aim.id == null) { const a = aim; aim = null; tirer(a.x, a.y); }
});

/* ---------- ce qui se passe ---------- */
const rnd = (a, b) => a + Math.random() * (b - a);
const COL = { bois: ['#dc9d52', '#c07f3c'], pierre: ['#c9c2b3', '#a79f90'], verre: ['#9ddbe6', '#d6f2f5'], poudre: [ROUGE, JAUNE], fumee: [PAPIER, '#e9dcc4'], fete: [ROUGE, '#2f66b0', JAUNE, PAPIER] };
function eclats(x, y, n, col, v, o = {}) { if (calm.matches) n = Math.min(n, 3); for (let i = 0; i < n && bits.length < 200; i++) { const a = rnd(0, TAU), q = rnd(.3, 1) * v; bits.push({ x: x + rnd(-.2, .2) * (o.l || 1), y: y + rnd(-.2, .2) * (o.h || 1), vx: Math.cos(a) * q, vy: Math.sin(a) * q + v * .4, a, w: rnd(-9, 9), r: rnd(.07, .17) * (o.r || 1), life: rnd(.6, 1.1) * (o.t || 1), c: col[i % col.length], g: o.g ?? 9, rond: o.rond, grow: o.grow || 0 }); } }
const CRIS = ['Ouste !', 'Dehors !', 'Oust !', 'Filez !', 'Et toc !', 'Zou !'];
/** Les cris montent d'un cran s'il y en a déjà un au même endroit. */
function crie(m) { while (mots.some(o => Math.abs(o.x - m.x) < 2.6 && Math.abs(o.y + (clock - o.at) * .9 - m.y) < 1)) m.y += .5; if (mots.length < 5) mots.push(m); }
let serie = 0, serieAt = 0;
function evenements() {
  for (const e of p.events) {
    if (e.e === 'choc') { const v = clamp(e.J / 9, .08, 1), k = [e.a, e.b], m = k.find(m => COL[m]) || (k.includes('rat') ? 'rat' : 'sol'); play({ bois: 'bois', pierre: 'pierre', verre: 'bois', poudre: 'bois', rat: 'rat', sol: 'sol' }[m], { vol: v, rate: m === 'verre' ? 1.8 : 1, min: .06 }); if (k.includes('tir') && e.J > 5) { eclats(e.x, e.y, 5, COL.fumee, 2.4, { rond: 1, g: 0, grow: .5, t: .6 }); shake = Math.max(shake, Math.min(.12, e.J * .005)); } }
    if (e.e === 'casse') { const o = e.o; play(o.m === 'bois' ? 'bois2' : o.m === 'pierre' ? 'pierre' : 'verre', { min: .05, rate: o.m === 'pierre' ? .8 : 1 }); eclats(e.x, e.y, clamp(5 + o.l * o.h * 6, 6, 12) | 0, COL[o.m], 3.6, { l: o.l * 2, h: o.h * 2 }); }
    if (e.e === 'ko') {
      serie = clock - serieAt < 1.6 ? serie + 1 : 0; serieAt = clock; note(serie * 2 + 3); note(serie * 2 + 5, .09); play('ouste', { rate: e.o.g === 'cardinal' ? .7 : e.o.g === 'garde' ? .85 : 1 }); fuite.push({ k: e.o.g, r: e.o.r, x: e.x, y: e.y, vx: rnd(1, 3.4), vy: rnd(7.5, 9.5), a: e.a, w: rnd(-9, -5) });
      eclats(e.x, e.y, 9, COL.fumee, 3, { rond: 1, g: -1, grow: .8, r: 1.6 }); eclats(e.x, e.y, 6, [JAUNE, ROUGE], 4.5); crie({ t: e.o.g === 'cardinal' ? 'Au diable !' : CRIS[Math.floor(Math.random() * CRIS.length)], x: e.x, y: e.y + .8, at: clock, c: PAPIER }); navigator.vibrate?.(20);
      setTimeout(() => { if (phase !== 'fin' && raise()) play('surgit'); }, 380);
    }
    if (e.e === 'boum') { play('boum'); shake = .3; eclats(e.x, e.y, 18, ['#fff6df', '#c9d6ea', '#8fb0d8'], 6, { rond: 1, g: -1, grow: 1.6, r: 2.4 }); eclats(e.x, e.y, 12, [ROUGE, JAUNE, INK], 8); crie({ t: 'BOUM !', x: e.x, y: e.y + .5, at: clock, c: JAUNE, big: 1 }); navigator.vibrate?.(35); }
    if (e.e === 'pouvoir') { if (e.c === 'chevre') play('coupe'); if (e.c === 'brie' || e.c === 'meule') play('fonce', { rate: e.c === 'meule' ? .7 : 1.1 }); eclats(e.x, e.y, 8, COL.fumee, 3, { rond: 1, g: 0, grow: .8 }); }
    if (e.e === 'fini' && Math.abs(e.o.p.x - 4) < 9) eclats(e.o.p.x, e.o.p.y, 8, COL.fumee, 1.6, { rond: 1, g: -1, grow: .8 });
  }
  p.events.length = 0;
}
function gagne() {
  phase = 'fin'; const n = src.fromages.length, st = tirs <= Math.ceil(n / 2) ? 3 : tirs < n ? 2 : 1, first = cur >= save.level; if (cur <= 60) { while (save.etoiles.length < cur) save.etoiles.push(0); save.etoiles[cur - 1] = Math.max(save.etoiles[cur - 1], st); } if (first) save.level = cur + 1; persist(); fails = 0;
  raise(true); play('gagne'); if (!calm.matches) for (let i = 0; i < 5; i++) setTimeout(() => eclats(1 + i * 2.2, rnd(6, 10), 14, COL.fete, 5, { r: 1.5, t: 2, g: 5 }), i * 130);
  const last = cur % PER === 0; bilan(st, cur === 60 ? 'Les rats ont fui ! Ils reviendront, plus coriaces.' : last ? `${ch.nom} : la voie est libre !` : ['Belle volée !', 'Les rats plient bagage !', 'Vive la Fronde !', 'Quel panache !', 'Ça sent la victoire !'][cur % 5], 'Niveau suivant');
}
function perd() { phase = 'fin'; fails++; play('perdu'); bilan(0, p.reste > 1 ? `Il reste ${p.reste} rats. On remet ça ?` : 'Il ne reste qu’un rat. On remet ça ?', 'Réessayer'); }
const STAR = '<path d="M35 4l9.500 20.500 22.500 2.500-17 15 5 22-20-11.500-20 11.500 5-22-17-15 22.500-2.500z"/>';
function bilan(st, mot, suite) { say(''); $('etoiles').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 70 70" class="${i < st ? 'on' : ''}" style="--i:${i}">${STAR}</svg>`).join(''); $('etoiles').ariaLabel = `${st} étoile${st > 1 ? 's' : ''} sur 3`; for (let i = 0; i < st; i++) note(i * 2 + 4, .45 + i * .22); $('mot').textContent = mot; $('encore').hidden = !st || st === 3; $('next').textContent = suite; $('next').win = st > 0; $('outils').hidden = true; $('fin').hidden = false; $('next').focus({ preventScroll: true }); }
$('next').onclick = () => { wake(); play('surgit'); open($('next').win ? cur + 1 : cur, !$('next').win); }; $('encore').onclick = () => { wake(); play('surgit'); open(cur, true); };
$('refaire').onclick = () => { wake(); if (tirs) fails++; play('surgit'); open(cur, true); };
$('aide').onclick = () => { wake(); if (tirs) open(cur, true); taste = true; $('aide').hidden = true; say('Suis la ligne rouge.' + (src.fromages[0] === 'camembert' ? '' : ' Point jaune : touche l’écran.'), 6000); };

/* ---------- boucle ---------- */
function avance(dt) {
  clock += dt; twang += dt;
  if (phase === 'vol' || (phase === 'pret' && tirs) || phase === 'fin') {
    acc = Math.min(.1, acc + dt); while (acc >= DT) {
      acc -= DT; p.step(); const l = p.last; if (l && !l.gone && !l.touch && Math.round(p.t * 60) % 4 === 0) { const q = l.b.getPosition(); trail.push([q.x, q.y]); }
    } evenements();
    if (phase !== 'fin') {
      if (!p.reste) { ended += dt; if (ended > 1) gagne(); }
      else if (phase === 'vol' && p.libre) { if (p.queue.length) { phase = 'pret'; load0 = clock; play('saute'); } else if (p.calme) perd(); }
    }
  }
  for (const b of bits) { b.life -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; if (b.rond) { b.vx *= 1 - 3 * dt; b.vy *= 1 - 3 * dt; b.r += b.grow * .25 * dt; } else if (b.y < .05 && b.vy < 0) { b.y = .05; b.vy *= -.35; b.vx *= .6; b.w *= .5; } } bits = bits.filter(b => b.life > 0);
  for (const f of fuite) { f.vy -= 14 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt; } fuite = fuite.filter(f => f.y > -9); mots = mots.filter(m => clock - m.at < 1.1);
  if (src.vent && !calm.matches) { if (wind.length < 9 && Math.random() < dt * 5) wind.push({ x: src.vent > 0 ? -4 : 13, y: rnd(1.5, 13), v: src.vent * rnd(1.3, 2.2), l: rnd(1, 2.2), t: rnd(0, 6) }); for (const w of wind) w.x += w.v * dt; wind = wind.filter(w => w.x > -6 && w.x < 15); } else wind = [];
  // La caméra se rapproche des murailles après le choc, puis recule
  const l = p.last, near = !calm.matches && phase === 'vol' && l?.touch && H > W, z = near ? 1.16 : 1, k = 1 - Math.exp(-dt * (near ? 2.2 : 3.2)); cam.z += (z - cam.z) * k; cam.x += ((near ? 7.6 : cam.x) - cam.x) * k; cam.y += ((near ? 2.6 : cam.y) - cam.y) * k; shake = Math.max(0, shake - dt * .8);
}
const lever = t => { t = clamp(t / .75, 0, 1); return 1 + 3.2 * (t - 1) ** 3 + 2.2 * (t - 1) ** 2; };                    // dépasse puis revient
function dessine() {
  const c = ctx, vue = (f = 1) => { const z = 1 + (cam.z - 1) * f, sx = shake ? Math.sin(clock * 71) * shake * s * .5 : 0, sy = shake ? Math.cos(clock * 83) * shake * s * .5 : 0; c.setTransform(D * s * z, 0, 0, D * s * z, D * (gx + cam.x * s * (1 - z) + sx * f), D * (gy - cam.y * s * (1 - z) + sy * f)); };
  c.setTransform(D, 0, 0, D, 0, 0); c.drawImage(sky, 0, 0); 
  // Deux nuages passent toujours, au loin
  for (const [y, w, v, o] of [[.23, .34, 5, 40], [.4, .22, 3, 250]]) { const l = W * w, x = ((o + (calm.matches ? 0 : clock * v)) % (W + 2 * l)) - l; c.globalAlpha = .75; c.drawImage(cloud, x, gy * y, l, l * cloud.ratio); } c.globalAlpha = 1;
  vue(.45); for (const q of pops) {
    const t = clock - q.t, v = q.up ? (q.t < -5 && t > 5 ? 1 : lever(Math.max(0, t))) : clamp(1 - t / .3, 0, 1) * (q.t === -9 ? 0 : 1); if (v <= .01 || t < 0) continue; const sway = calm.matches ? 0 : Math.sin(clock * .9 + q.i * 1.7); c.save();
    if (q.ciel) { c.translate(q.x + sway * .12, -(q.y + (1 - v) * 9 + sway * .06)); c.drawImage(q.img, -q.w / 2, -q.h, q.w, q.h); } else { c.translate(q.x, -q.y + .15); c.transform(1, 0, sway * .008, v, 0, 0); c.drawImage(q.img, -q.w / 2, -q.h, q.w, q.h); } c.restore();
  }
  vue(); c.lineCap = 'round';
  for (const w of wind) { const d = Math.sign(w.v); c.beginPath(); c.moveTo(w.x, -w.y); c.bezierCurveTo(w.x + d * w.l * .4, -w.y - .16, w.x + d * w.l * .7, -w.y + .16, w.x + d * w.l, -w.y - .05); c.bezierCurveTo(w.x + d * (w.l + .35), -w.y - .2, w.x + d * (w.l + .1), -w.y - .45, w.x + d * (w.l - .05), -w.y - .25); c.strokeStyle = PAPIER; c.lineWidth = .1; c.stroke(); c.strokeStyle = '#5a4a66'; c.lineWidth = .04; c.stroke(); }
  for (const [x, , l, h] of src.rocs) { const m = sprite(`roc${l}|${h}`, l * 100, h * 100 + 30, 6, g => rocher(g, l * 100, h * 100 + 30, ch.roc)); c.drawImage(m, x - m.w / 2, -h - .06, m.w, m.h); }
  c.drawImage(ground, ground.x, -.3, ground.w, ground.h);
  // Fronde, élastique et fromage chargé
  const dos = sprite('dos', 140, 260, 8, g => fronde(g, 1)), face = sprite('face', 140, 260, 8, g => fronde(g, 0)), top = 2.6 + .08, el = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, -y0); c.lineTo(x1, -y1); c.strokeStyle = INK; c.lineWidth = .2; c.stroke(); c.strokeStyle = '#b3402f'; c.lineWidth = .11; c.stroke(); };
  c.drawImage(dos, -.78, -top + .06, dos.w, dos.h);
  const first = p.queue[0], hop = clamp((clock - load0) / .32, 0, 1), ready = phase === 'pret' && first, wob = Math.exp(-twang * 7) * Math.sin(twang * 60) * .35; let hx = SLING.x + wob, hy = SLING.y - .03; if (aim) { hx = SLING.x + aim.x; hy = SLING.y + aim.y; }
  el(.34, 2.18, hx + (ready ? -.05 : 0), hy);
  if (aim && Math.hypot(aim.x, aim.y) > .32) { const pts = vise(aim.x, aim.y, src.vent, 17, 3); pts.forEach(([x, y], i) => { const r = .115 - i * .0035; c.beginPath(); c.arc(x, -y, r + .035, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(x, -y, r, 0, TAU); c.fillStyle = PAPIER; c.fill(); }); }
  if (!aim || taste) for (const [x, y] of phase === 'pret' ? trail.length ? trail : old : trail) { c.beginPath(); c.arc(x, -y, .055, 0, TAU); c.fillStyle = PAPIER + 'cc'; c.fill(); }
  if (taste && phase === 'pret') montre();
  // Murailles et rats
  const scared = phase === 'vol' && p.shots.some(q => !q.gone && !q.touch);
  for (const o of p.blocs) { if (!o.b) continue; const q = o.b.getPosition(), lv = o.hp < o.max * .4 ? 2 : o.hp < o.max * .8 ? 1 : 0; put(sprite(`${o.m}${o.l}|${o.h}|${o.f}|${lv}`, o.l * 100, o.h * 100, 5, g => brique(g, o.m, o.l * 100, o.h * 100, o.f, lv)), q.x, q.y, o.b.getAngle()); }
  p.rats.forEach((o, i) => { if (!o.b) return; const q = o.b.getPosition(), blink = (clock * .7 + i * .37) % 2.3 < .09, sq = scared && !calm.matches ? Math.sin(clock * 26 + i) * .03 : Math.sin(clock * 2.4 + i * 2) * .012; ctx.save(); ctx.translate(q.x, -q.y); ctx.rotate(-o.b.getAngle()); const m = tete(o.g, scared || o.hp < o.max ? 'peur' : blink ? 'cligne' : ''), k = o.r / .4; ctx.scale(k * (1 - sq), k * (1 + sq)); ctx.drawImage(m, -m.w / 2, -m.h / 2, m.w, m.h); ctx.restore(); });
  // Fromages en vol
  for (const o of p.shots) { if (o.gone) continue; const q = o.b.getPosition(), v = o.b.getLinearVelocity(), k = o.r / (o.c === 'meule' ? .42 : .4); if (o.dash && !o.touch) { const n = Math.hypot(v.x, v.y); for (const j of [-.22, 0, .22]) { c.beginPath(); c.moveTo(q.x - v.x / n * .5 - v.y / n * j, -(q.y - v.y / n * .5 + v.x / n * j)); c.lineTo(q.x - v.x / n * 1.5 - v.y / n * j, -(q.y - v.y / n * 1.5 + v.x / n * j)); c.strokeStyle = PAPIER; c.lineWidth = .07; c.stroke(); } } put(tete(o.c, o.touch ? 'cligne' : 'vole'), q.x, q.y, o.c === 'brie' && !o.touch ? Math.atan2(v.y, v.x) : o.b.getAngle(), k); }
  if (ready) { const k = CHEESE[first].r / (first === 'meule' ? .42 : .4), from = [-1, -1]; const x = hop < 1 ? from[0] + (hx - from[0]) * hop : hx, y = hop < 1 ? from[1] + (hy - from[1]) * hop + Math.sin(hop * Math.PI) * 1.5 : hy; put(tete(first, aim ? 'vole' : (clock % 3.1 < .1 ? 'cligne' : '')), x, y, aim ? Math.atan2(-aim.y, -aim.x) * .45 : 0, k); }
  el(-.36, 2.16, hx + (ready ? -.12 : 0), hy - (ready ? .1 : 0)); c.drawImage(face, -.78, -top + .06, face.w, face.h);
  // Ceux qui attendent leur tour, au premier plan
  const file = phase === 'pret' ? p.queue.slice(1) : p.queue; let fx = -1.5; const G = 1.35, fy = -Math.min(2.1, (H - gy) / s * .42); file.forEach((k, i) => { const w = waits[waits.length - file.length + i], z = CHEESE[k].r / (k === 'meule' ? .42 : .4), tx = fx + CHEESE[k].r * G; fx += CHEESE[k].r * 2 * G + .3; w.x = w.at ? w.x + (tx - w.x) * .16 : tx; w.at = 1; const win = phase === 'fin' && !p.reste, j = calm.matches ? 0 : win ? Math.abs(Math.sin(clock * 7 + i)) * .7 : Math.max(0, Math.sin(clock * 2.6 + i * 1.3) - .8) * .8; c.beginPath(); c.ellipse(w.x, -fy, .36 * z * G, .12, 0, 0, TAU); c.fillStyle = '#241c3344'; c.fill(); put(tete(k, win ? 'vole' : (clock + i) % 3.7 < .1 ? 'cligne' : ''), w.x, fy + CHEESE[k].r * G + j, 0, z * G); });
  // Éclats, rats qui s'envolent, cris
  for (const b of bits) { c.globalAlpha = Math.min(1, b.life * 4); c.save(); c.translate(b.x, -b.y); c.rotate(b.a); c.fillStyle = b.c; c.strokeStyle = INK; c.lineWidth = .035; c.beginPath(); if (b.rond) c.arc(0, 0, b.r, 0, TAU); else { c.moveTo(-b.r, -b.r * .6); c.lineTo(b.r * .8, -b.r * .8); c.lineTo(b.r, b.r * .5); c.lineTo(-b.r * .5, b.r * .8); c.closePath(); } c.fill(); c.stroke(); c.restore(); } c.globalAlpha = 1;
  for (const f of fuite) put(tete(f.k, 'ko'), f.x, f.y, f.a, f.r / .4);
  c.textAlign = 'center'; c.lineJoin = 'round'; for (const m of mots) { const t = clock - m.at, k = lever(t * 2.4) * (m.big ? 1.45 : .95); c.save(); c.translate(clamp(m.x, 1, WIDE - LEFT - 1.7), -m.y - t * .9); c.rotate(-.09); c.scale(k / 40, k / 40); c.globalAlpha = clamp((1.1 - t) * 4, 0, 1); c.font = '40px Rozha,Georgia,serif'; c.strokeStyle = INK; c.lineWidth = 8; c.strokeText(m.t, 0, 0); c.fillStyle = m.c; c.fillText(m.t, 0, 0); c.restore(); }
  if (cur === 1 && phase === 'pret' && !aim && !tirs) geste();
}
/** Le coup de pouce : la trajectoire d'un tir gagnant, et où toucher l'écran. */
function montre() {
  const z = SOLUTIONS[idx(cur)]?.[tirs]; if (!z) return; const [a, f, k] = z, c = ctx, key = cur + '|' + tirs;
  if (guide?.key !== key) { const q = new Partie(src), pts = []; let at = null; if (tirs) { pts.push(...vise(-Math.cos(a) * f * PULL, -Math.sin(a) * f * PULL, src.vent, 400, 1)); at = k && pts[Math.round(k * 60) - 1]; } else { const o = q.tire(-Math.cos(a) * f * PULL, -Math.sin(a) * f * PULL); while (!o.touch && !o.gone && q.t < 5) { if (k && !at && q.t >= k) { const b = o.b.getPosition(); at = [b.x, b.y]; q.pouvoir(); if (o.gone) break; } const b = o.b.getPosition(); pts.push([b.x, b.y]); q.step(); } } guide = { key, pts, at: p.queue[0] === 'camembert' ? null : at }; }
  const { pts, at } = guide; c.save(); c.setLineDash([.25, .22]); c.lineDashOffset = -clock * .8; for (const [w, col] of [[.17, PAPIER], [.1, ROUGE]]) { c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, -y)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } c.setLineDash([]);
  if (at) { c.beginPath(); c.arc(at[0], -at[1], .28 + Math.sin(clock * 6) * .05, 0, TAU); c.fillStyle = JAUNE; c.fill(); c.strokeStyle = INK; c.lineWidth = .06; c.stroke(); } c.restore();
}
/** Premier niveau : un doigt montre le geste. */
function geste() {
  const t = clock % 2.2, k = clamp((t - .3) / .9, 0, 1), e = k * k * (3 - 2 * k), x = -e * 1.25, y = SLING.y - .1 - e * .75, c = ctx; c.save(); c.translate(x, -y); c.globalAlpha = clamp(Math.min(t * 5, (1.9 - t) * 5), 0, 1); c.scale(.012, .012); const q = crayon(c, INK, 3); q('M-8 4Q-10-12 2-12Q12-12 12 4V40L22 38Q30 36 34 44L46 78Q50 96 40 116H-6Q-18 96-30 84Q-40 70-28 66Q-20 64-8 74Z', PAPIER, 5); c.restore();
}
let guide; let last = 0, skip = false;
function tick(now) { requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); if (document.hidden || !W) { last = now; return; } const calme = phase === 'pret' && !aim && !bits.length && !fuite.length && cam.z < 1.002 && p.still > 1 && hopOver(); if (calme && dt < .024 && (skip = !skip)) return; last = now; avance(dt); dessine(); }
const hopOver = () => clock - load0 > .5;

/* ---------- choix du niveau, réglages ---------- */
const box = $('settings'), map = $('carte'); let sure = 0;
$('titre').onclick = () => {
  wake(); const max = Math.min(60, Math.max(save.level, cur)); $('liste').innerHTML = CHAPITRES.map((c, k) => `<h3>${c.nom}</h3><div class="cases">${Array.from({ length: PER }, (_, i) => { const l = k * PER + i + 1, st = save.etoiles[l - 1] || 0; return `<button data-l="${l}" class="${l === cur ? 'ici' : ''}" ${l > max ? 'disabled' : ''} aria-label="Niveau ${l}, ${st} étoile${st > 1 ? 's' : ''}">${l}<small>${l < save.level ? [0, 1, 2].map(j => `<i class="${j < st ? '' : 'non'}"></i>`).join('') : ''}</small></button>`; }).join('')}</div>`).join(''); map.showModal(); map.querySelector('.ici')?.scrollIntoView({ block: 'center' });
};
$('liste').onclick = e => { const l = +e.target.closest('button')?.dataset.l; if (!l) return; map.close(); play('surgit'); open(l); };
$('open-settings').onclick = () => { wake(); sure = 0; $('wipe').textContent = 'Effacer ma progression'; box.showModal(); };
for (const d of [box, map]) { d.onclick = e => { if (e.target === d || e.target.classList.contains('ferme')) d.close(); }; }
for (const k of ['sound', 'music']) { $('set-' + k).checked = save[k]; $('set-' + k).onchange = e => { save[k] = e.target.checked; enable(save.sound, save.music); persist(); wake(); if (k === 'sound' && save.sound) setTimeout(() => play('note'), 80); }; } enable(save.sound, save.music);
$('wipe').onclick = () => { if (!sure++) { $('wipe').textContent = 'Toucher encore pour tout effacer'; return; } wipe(); box.close(); open(1); };
// iOS : pas de zoom, ni par pincement ni par double toucher
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('dialog')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else wake(); });
let sized; new ResizeObserver(() => { clearTimeout(sized); sized = setTimeout(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) layout(); }, 60); }).observe($('app'));
document.fonts?.load('40px Rozha').catch(() => { });
load(); open(save.level); requestAnimationFrame(tick);
// Pour les essais automatiques
export const essai = { get etat() { return { phase, cur, reste: p.reste, tirs, file: p.queue.length, charge: !!charge() }; }, vers: (x, y) => [gx + x * s, gy - y * s], get s() { return s; }, open };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
