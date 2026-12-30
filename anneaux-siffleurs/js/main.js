import { HEARTS, pos, near, dir, norm, start, asleep, train, stuck, canTurn, step, leave, moves } from './regles.js';
import { LEVELS } from './niveaux.js';
import { save, persist, wipe } from './save.js';
import { play, wake, sleep, enable } from './audio.js';
import { DESERTS, desert, plant, warm, bloom, butterfly, GROW, HATCH } from './jardin.js';
import { R, T, LINK, HEAD, TEETH, RAD, parts, around, ring, cog, body, head, tongue, drawClip, sand, forget, purge } from './dessin.js';

const $ = id => document.getElementById(id), cv = $('board'), g = cv.getContext('2d'), sv = $('sand'), sg = sv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PITCH = 360 / TEETH;
let S, L, game, seats = [], snakes = [], view = [], phase = [], s = 100, ox = 0, oy = 0, dpr = 1, runaways = [], bits = [], garden = [], blooms = [], land = 0, played = 1, party = 0, hot = new Map(), drag = null, help = null, cutting = false, over = false, streak = 0, streakT = 0, picked = -1, kb = false, serial = 0, clicks = 0;

/* ---------- niveau ---------- */
// Après le dernier niveau, les plus durs reviennent en miroir : ce sont d'autres grilles à lire.
function levelMap(l) {
  if (l <= LEVELS.length) return LEVELS[l - 1];
  const k = l - LEVELS.length - 1, from = 50, count = LEVELS.length - from, src = LEVELS[from + (k * 37) % count], t = 1 + Math.floor(k / count) % 3, fx = t & 1, fy = t & 2;
  const turn = a => { if (fx) a = 180 - a; if (fy) a = -a; return ((a % 360) + 360) % 360; }, H = Math.max(...src.r.map(r => r.y)) + 1;
  return { a: src.a, r: src.r.map(r => ({ ...r, x: fx ? 4 - r.x : r.x, y: fy ? H - r.y - (r.x & 1) : r.y, ...(r.g && { g: r.g.map(turn) }), ...(r.e && { e: r.e.map(turn) }) })) };
}
const hearts = () => save.hearts && save.level > 3;
function keep() { Object.assign(game, { turn: S.turn, on: S.on }); save.game = game; persist(); }
function restore(d) {
  if (!d || d.turn.length !== L.r.length || d.on.length !== L.a.length || !d.on.some(Boolean)) return false;
  S.turn = d.turn; S.on = d.on; leave(S); return S.gone.some(v => !v);
}
function open(again) {
  L = levelMap(save.level); S = start(L); const d = again ? null : save.game;
  if (restore(d)) game = { ...d }; else { S = start(L); game = { level: save.level, hearts: HEARTS, hints: 3, cut: 1, more: 1 }; }
  save.game = null; serial++; purge();
  // Deux voisins n'ont jamais la même robe
  const coat = []; L.r.forEach((r, i) => { let k = (i * 7 + save.level * 3) % 10; const by = coat.filter((_, j) => near(r, L.r[j])); while (by.includes(k)) k = (k + 1) % 10; coat.push(k); });
  snakes = L.r.map((r, i) => { const own = L.a.filter(c => c[0] === i).map(([o, h]) => dir(L.r[o], L.r[h])); return parts(r, coat[i], own, [...own, ...L.a.flatMap(([, h], k) => h === i ? [S.at[k]] : [])]); });
  view = L.r.map((_, i) => ({ a: S.turn[i], wob: 0, vw: 0, blink: 1 + Math.random() * 5, lick: 1 + Math.random() * 6, born: calm ? 1 : -i * .035 }));
  // Les dents des roues s'emboîtent dès le départ
  phase = L.r.map(() => null); L.r.forEach((r, i) => { if (!r.c || phase[i] != null) return; phase[i] = 0; const q = [i]; for (const a of q) for (const b of S.mesh[a]) if (phase[b] == null) { const w = dir(L.r[a], L.r[b]), u = (((w - phase[a]) % PITCH) + PITCH) % PITCH; phase[b] = w + 180 + u + PITCH / 2; q.push(b); } });
  runaways = []; bits = []; hot.clear(); played = save.level; land = desert(save.level); garden = []; blooms = []; party = 0; S.gone.forEach((v, i) => { if (v) sow(i, GROW + HATCH); }); drag = help = null; cutting = over = false; streak = 0; picked = -1;
  $('level').textContent = `Niveau ${save.level}`; $('tools').hidden = false; $('end').hidden = true; layout(); status(); intro(); if (d) keep(); kick();
}
const NEWS = [
  ['egg', () => L.r.some(r => r.e), 'Un œuf avalé ne passe pas dans une attache. Choisis le bon sens.'],
  ['cog', () => L.r.some(r => r.c), 'Deux roues dentées qui se touchent tournent ensemble, en sens inverse.'],
  ['nap', () => L.r.some(r => r.z), 'Un serpent endormi se réveille après le nombre de départs affiché.'],
  ['two', () => L.r.some(r => r.g?.length > 1), 'Deux serpents sur un anneau : chaque ouverture peut servir.'],
];
function intro() {
  if (save.level === 1) return say('Fais tourner le serpent pour amener son ouverture sous l’attache.');
  if (save.level === 2) return say('L’anneau fermé part quand plus aucune attache n’est vissée sur lui.');
  if (save.level === 3) return say('Une vis bloque le serpent où elle est plantée. Commence par l’autre.');
  if (save.level === 4 && hearts()) return say('Forcer un serpent bloqué coûte un cœur. Regarde bien où sont les vis.');
  const n = NEWS.find(([k, has]) => !save.seen.includes(k) && has()); say(n ? n[2] : ''); if (n) { save.seen.push(n[0]); persist(); }
}
const say = t => { $('say').textContent = t; };
const heart = c => `<svg class="${c}" viewBox="0 0 24 24"><path d="M12 21C5 15.500 2.500 12 2.500 8.500a5 5 0 0 1 9.500-2.200 5 5 0 0 1 9.500 2.200C21.500 12 19 15.500 12 21Z"/></svg>`;
function status(hurt) {
  const n = S.gone.filter(v => !v).length, h = $('hearts'); $('left').textContent = n > 1 ? `Encore ${n} anneaux` : n ? 'Encore un anneau' : 'Tous libres';
  h.hidden = !hearts(); h.innerHTML = [1, 2, 3].map(k => heart(k <= game.hearts ? '' : hurt && k === game.hearts + 1 ? 'off hurt' : 'off')).join(''); h.setAttribute('aria-label', `${game.hearts} cœur${game.hearts > 1 ? 's' : ''} sur ${HEARTS}`);
  $('hint').textContent = `Indice (${game.hints})`; $('hint').disabled = !game.hints && !help; $('cut').textContent = `Couper (${game.cut})`; $('cut').disabled = !game.cut; $('cut').classList.toggle('on', cutting);
}

/* ---------- mise en page ---------- */
function layout() {
  const w = innerWidth, h = innerHeight, r = $('stage').getBoundingClientRect(); if (!w || !h || !r.width) return; dpr = Math.min(3, devicePixelRatio || 1);
  for (const c of [cv, sv]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  const p = L.r.map(pos), M = .57, x0 = Math.min(...p.map(q => q[0])) - M, x1 = Math.max(...p.map(q => q[0])) + M, y0 = Math.min(...p.map(q => q[1])) - M, y1 = Math.max(...p.map(q => q[1])) + M;
  s = Math.max(24, Math.floor(Math.min(r.width * dpr / (x1 - x0), r.height * dpr / (y1 - y0), 158 * dpr))); forget(s);
  ox = (r.x + r.width / 2) * dpr - (x0 + x1) / 2 * s; oy = (r.y + r.height / 2) * dpr - (y0 + y1) / 2 * s; seats = p.map(([x, y]) => [ox + x * s, oy + y * s]);
  sand(sv, dpr, seats, s, DESERTS[land].sable); blooms.forEach(b => { b.set = false; }); for (const i of seats.keys()) warm(land, crop(i), s); for (const e of runaways) e.mark = null; kick();
}
let sized; new ResizeObserver(() => { clearTimeout(sized); sized = setTimeout(() => { if (S) layout(); }, 60); }).observe($('stage'));

/* ---------- fuite : le serpent se déroule et file hors de l'écran ---------- */
function flee(i, delay) {
  const [cx, cy] = seats[i], c = [(cx) / s, (cy) / s], W = cv.width / s, H = cv.height / s;
  const laid = L.r[i].e?.length > 0; snakes[i].forEach((p, n) => {
    if (laid) p = { ...p, eggs: [] };
    const at = around(p, view[i].a), pts = [], D = .03; for (let u = 0; u < p.len + HEAD * .5; u += D) { const q = at(u); pts.push([q[0] + c[0], q[1] + c[1], q[2]]); }
    let [x, y, a] = pts.at(-1); const exits = [[Math.PI, x], [0, W - x], [-Math.PI / 2, y], [Math.PI / 2, H - y]].map(([t, d]) => [t, d + 1.3 * Math.abs(norm((t - a) / RAD) * RAD)]).sort((q, r) => q[1] - r[1]), goal = exits[Math.min(n, 1)][0];
    for (let u = 0, out = 0; out < p.len + .4 && u < 30; u += D) { const want = goal + .75 * Math.sin(u * 4.2 + i), turn = norm((want - a) / RAD) * RAD; a += clamp(turn * .16, -D / .24, D / .24); x += Math.cos(a) * D; y += Math.sin(a) * D; pts.push([x, y, a]); if (x < -.1 || y < -.1 || x > W + .1 || y > H + .1) out += D; }
    runaways.push({ p, pts, D, t: -delay - n * .12, d: 0, far: (pts.length - 1) * D - p.len, mark: null, sung: false, i });
    seed(pts, D, p.len, delay + n * .12);
  });
  sow(i, -delay - .45 - (snakes[i].length - 1) * .12);
}
const along = (e, u) => { const f = clamp(u / e.D, 0, e.pts.length - 1.001), k = Math.floor(f), t = f - k, a = e.pts[k], b = e.pts[k + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + norm((b[2] - a[2]) / RAD) * RAD * t]; };
/* ---------- le désert fleurit ---------- */
const crop = i => L.r[i].e?.length ? -1 : (i * 5 + Math.floor(i / 6) + played) % 6;
function sow(i, t) { garden.push({ i, d: land, k: crop(i), t, a: i * 1.7, w: 0, vw: 0, jump: 0, vj: 0, coat: snakes[i][0].k, blink: 1 + Math.random() * 3, wig: 0, sung: t > 0, out: t > HATCH, party: false }); }
// Des fleurettes le long de la fuite, sur le sable libre seulement
function seed(pts, D, len, delay) {
  const r = $('stage').getBoundingClientRect(), y0 = r.top * dpr / s + .1, y1 = r.bottom * dpr / s - .1, W = cv.width / s, C = DESERTS[land].f;
  for (let u = len + .3, n = 0; u < (pts.length - 1) * D; u += .24, n++) { const [x, y, a] = pts[Math.floor(u / D)], o = (n % 2 ? .17 : -.17) + .03 * Math.sin(u * 9), X = x - Math.sin(a) * o, Y = y + Math.cos(a) * o, d = u; if (X < .08 || X > W - .08 || Y < y0 || Y > y1 || seats.some(([p, q]) => Math.hypot(p / s - X, q / s - Y) < .54) || blooms.some(b => Math.hypot(b.x - X, b.y - Y) < .15)) continue; blooms.push({ x: X, y: Y, t: -delay - (Math.sqrt(1.21 + 16.8 * d) - 1.1) / 8.4 - .1, c: C[n % 3], r: .042 + .014 * Math.sin(n * 5), a: n * 2, set: false }); }
}
function flourish(p) {   // la plante s'ouvre : pétales, bruit de pousse
  const [x, y] = seats[p.i], C = p.k < 0 ? ['#fff6e0', '#efc06a'] : [DESERTS[land].p[p.k][1], DESERTS[land].p[p.k][3], '#ffffff']; play('pousse', .9 + (p.i * 7 % 5) * .07); p.vj = 2;
  if (!calm) for (let i = 0; i < 9; i++) { const t = i * .7 + Math.random(), v = (1 + Math.random() * 1.8) * s; bits.push({ petal: true, x, y, a: t, va: (Math.random() - .5) * 10, vx: Math.cos(t) * v, vy: Math.sin(t) * v - 1.6 * s, g: 4, r: (.035 + Math.random() * .025) * s, t: .7 + Math.random() * .4, c: C[i % C.length] }); }
}
function grow(p, dt, now) {
  p.t += dt; let busy = p.t < GROW + HATCH; if (p.t > .12 && !p.sung) { p.sung = true; flourish(p); } if (p.k < 0 && p.t > HATCH && !p.out) { p.out = true; play('eclot'); p.vw += 3; }
  // Un serpent qui passe près d'elle fait plier la plante
  if (!calm && p.t > 0) for (const e of runaways) if (e.t > 0) { const [x, y] = along(e, e.p.len + e.d), dx = seats[p.i][0] / s - x, dy = seats[p.i][1] / s - y; if (dx * dx + dy * dy < .32) p.vw += (dx > 0 ? 1 : -1) * dt * 26; }
  if (party > 0 && !p.party && now > party + p.i * 45) { p.party = true; p.vj += 3.4; p.vw += p.i % 2 ? 4 : -4; }
  for (let n = 0; n < 2; n++) { p.vw += (-190 * p.w - 5 * p.vw) * dt / 2; p.w += p.vw * dt / 2; p.vj += (-330 * p.jump - 9 * p.vj) * dt / 2; p.jump += p.vj * dt / 2; }
  if (Math.abs(p.w) + Math.abs(p.jump) + (Math.abs(p.vw) + Math.abs(p.vj)) * .05 > .004) busy = true; else p.w = p.vw = p.jump = p.vj = 0;
  if (p.k < 0) { p.blink -= dt; if (p.blink < 0) p.blink = 2 + Math.random() * 4; if (busy) p.wig = Math.sin(now / 90) * Math.min(1, Math.abs(p.w) * 6 + Math.abs(p.jump) * 6); }
  return busy;
}
// La trace dans le sable, là où la queue vient de passer
function trace(e, u) {
  if (e.mark == null || u - e.mark < .02) { e.mark ??= u; return; }
  sg.lineCap = 'butt'; const n = Math.ceil((u - e.mark) / .05), P = []; for (let i = -1; i <= n; i++) P.push(along(e, e.mark + (u - e.mark) * i / n));
  for (const [o, w, c] of [[.055, .025, DESERTS[land].sable[2]], [-.055, .025, DESERTS[land].sable[2]], [0, .09, DESERTS[land].sable[1]]]) { sg.strokeStyle = c; sg.lineWidth = w * s; sg.beginPath(); for (const [x, y, a] of P) sg.lineTo((x - Math.sin(a) * o) * s, (y + Math.cos(a) * o) * s); sg.stroke(); } e.mark = u;
}

/* ---------- dessin ---------- */
let frame = 0, last = 0, idle = 0, rest = 0; const kick = () => { if (!frame) { clearTimeout(idle); last = 0; frame = requestAnimationFrame(tick); } };
const spring = t => t >= 1 ? 1 : t <= 0 ? 0 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const clipAt = k => { const [o, h] = L.a[k], a = S.at[k] * RAD; return [seats[h][0] + Math.cos(a) * R * s, seats[h][1] + Math.sin(a) * R * s, a, o]; };
function heads(i, v, held) {
  for (const p of snakes[i]) { const [x, y, a] = around(p)(p.len), k = held ? 1.12 : 1, nap = asleep(S, i); g.save(); g.translate(x * s, y * s); g.rotate(a); g.scale(k, k); if (!nap) tongue(g, s, v.lick < .5 ? Math.sin(v.lick / .5 * Math.PI) : held ? .5 + .5 * Math.sin(performance.now() / 60) : 0); head(g, p.k, s, nap || v.blink < .13); g.restore(); }
}
function tick(now) {
  frame = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now; if (rest) { const d = (now - rest) / 1000; for (const v of view) { v.blink = Math.max(.12, v.blink - d); v.lick = Math.max(.48, v.lick - d); } rest = 0; }
  let busy = !!drag || !!help || cutting; if (streakT > 0) streakT -= dt; else streak = 0; if (drag) follow();
  let soon = 9;
  view.forEach((v, i) => {
    if (S.gone[i]) return; if (v.born < 1) { v.born += dt / .4; busy = true; }
    const d = S.turn[i] - v.a; v.a += d * (1 - Math.exp(-dt * 38)); if (Math.abs(d) < .05) v.a = S.turn[i]; else busy = true;
    for (let n = 0; n < 2; n++) { v.vw += (-900 * v.wob - 11 * v.vw) * dt / 2; v.wob += v.vw * dt / 2; } if (Math.abs(v.wob) + Math.abs(v.vw) * .03 > .05) busy = true; else v.wob = v.vw = 0;
    v.blink -= dt; if (v.blink < 0) v.blink = 2 + Math.random() * 5; v.lick -= dt; if (v.lick < 0) v.lick = 3 + Math.random() * 7; soon = Math.min(soon, v.blink - .12, v.lick - .49);
  });
  g.clearRect(0, 0, cv.width, cv.height);
  const live = [...view.keys()].filter(i => !S.gone[i] && view[i].born > 0), put = (i, f) => { const v = view[i], k = spring(v.born); g.save(); g.translate(...seats[i]); g.scale(k, k); f(v); g.restore(); }, spin = v => g.rotate((v.a + v.wob) * RAD);
  if (party && now < party + 1300) busy = true;
  // Fleurettes : une fois ouvertes, elles restent peintes dans le sable
  for (const b of blooms) if (!b.set) { b.t += dt; busy = true; if (b.t <= 0) continue; const k = spring(b.t / .4), c = b.t >= .4 ? sg : g; b.set = b.t >= .4; c.save(); c.translate(b.x * s, b.y * s); c.rotate(b.a); bloom(c, b.c, b.r * s, k); c.restore(); }
  for (const p of garden) { if (grow(p, dt, now)) busy = true; g.save(); g.translate(...seats[p.i]); plant(g, p, s); g.restore(); }
  for (const i of live) if (L.r[i].c) put(i, v => { g.rotate((phase[i] + v.a + v.wob) * RAD); const c = cog(s); g.drawImage(c, -c.width / 2, -c.height / 2); });
  const sprite = i => ring(`${serial}-${i}`, snakes[i], s);
  for (const i of live) put(i, v => { const m = sprite(i), h = drag?.i === i ? 1.6 : 1; g.globalAlpha = .42; g.translate(.03 * s * h, .06 * s * h); spin(v); g.drawImage(m.shade, -m.w / 2 - m.m, -m.w / 2 - m.m); });
  for (const i of live) put(i, v => { const m = sprite(i); spin(v); g.drawImage(m.img, -m.w / 2, -m.w / 2); heads(i, v, drag?.i === i && !drag.dead); });
  // Dormeurs : le compte avant le réveil
  for (const i of live) if (asleep(S, i)) put(i, v => { g.fillStyle = '#3a0f2c'; g.beginPath(); g.arc(0, 0, .19 * s, 0, 7); g.fill(); g.fillStyle = '#fff3e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${.26 * s}px Bagel, sans-serif`; g.fillText(L.r[i].z - S.out, 0, .012 * s); });
  S.on.forEach((on, k) => { if (!on) return; const [x, y, a, o] = clipAt(k), b = Math.min(view[o].born, view[L.a[k][1]].born); if (b <= 0) return; let red = false, z = 1; const t = hot.get(k); if (t > 0) { hot.set(k, t - dt); busy = true; red = Math.sin(t * 22) > -.3; z = 1 + .12 * Math.abs(Math.sin(t * 11)); } else if (cutting) z = 1 + .07 * Math.sin(now / 130 + k); drawClip(g, s, x, y, a, red || cutting, spring(b) * z); });
  if (help) showHelp(now);
  if (kb && picked >= 0 && !S.gone[picked] && document.activeElement === cv) { g.strokeStyle = '#086168'; g.lineWidth = .035 * s; g.beginPath(); g.arc(...seats[picked], .5 * s, 0, 7); g.stroke(); }
  runaways = runaways.filter(e => {
    busy = true; e.t += dt; const t = Math.max(0, e.t); if (t > 0 && !e.sung) { e.sung = true; play('file', .9 + Math.random() * .25); }
    e.d = Math.min(e.far, 1.1 * t + 4.2 * t * t); if (e.d >= e.far) return false; const wig = calm ? 0 : .02 * Math.min(1, t * 3), at = u => { const q = along(e, u + e.d), w = wig * Math.sin((u + e.d) * 13); return [q[0] - Math.sin(q[2]) * w, q[1] + Math.cos(q[2]) * w, q[2]]; };
    if (t > 0) trace(e, e.d);
    g.save(); g.strokeStyle = '#5a1a2e55'; g.lineWidth = T * .9 * s; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let u = .1; u <= e.p.len + .1; u += .08) { const q = along(e, u + e.d); g.lineTo((q[0] + .035) * s, (q[1] + .075) * s); } g.stroke(); g.restore();
    body(g, e.p.k, s, e.p.len, at, e.p.eggs, .034); const [x, y, a] = at(e.p.len); g.save(); g.translate(x * s, y * s); g.rotate(a); g.scale(1.1, 1.1); tongue(g, s, .5 + .5 * Math.sin(now / 50)); head(g, e.p.k, s, false); g.restore(); return true;
  });
  bits = bits.filter(b => { b.t -= dt; if (b.t <= 0) return false; busy = true; if (b.fly) { const f = now / 260 + b.o; b.vx += Math.cos(f) * 5 * s * dt; b.vx *= 1 - dt; b.vy -= .5 * s * dt; b.a = Math.atan2(b.vy, b.vx); } else b.vy += (b.g ?? 15) * s * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; g.globalAlpha = Math.min(1, b.t * 4); if (b.fly) { g.save(); g.translate(b.x, b.y); g.rotate(b.a); butterfly(g, b.c, b.r, Math.sin(now / 55 + b.o)); g.restore(); } else if (b.petal) { g.fillStyle = b.c; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.beginPath(); g.ellipse(0, 0, b.r, b.r * .55, 0, 0, 7); g.fill(); g.restore(); } else if (b.clip) drawClip(g, s, b.x, b.y, b.a, false, 1 + b.t * .25); else { g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r * Math.min(1, b.t * 3), 0, 7); g.fill(); } g.globalAlpha = 1; return true; });
  if (busy || soon < .02) frame = requestAnimationFrame(tick); else { rest = now; clearTimeout(idle); if (!calm && soon < 9) idle = setTimeout(kick, soon * 1000); }
}
function pop(k) {
  const [x, y, a] = clipAt(k), up = Math.random() < .5 ? -1 : 1; bits.push({ clip: true, x, y, a, vx: up * (1 + Math.random() * 1.5) * s, vy: -4.2 * s, va: up * 9, t: .75 });
  for (let i = 0; i < (calm ? 3 : 14); i++) { const t = Math.random() * 7, v = (1 + Math.random() * 3.5) * s; bits.push({ x, y, a: 0, va: 0, vx: Math.cos(t) * v, vy: Math.sin(t) * v - 2 * s, r: (.012 + Math.random() * .024) * s, t: .3 + Math.random() * .35, c: ['#fff', '#ffe08a', '#c9d6e4', '#fbd3bb'][i % 4] }); }
}

/* ---------- tourner ---------- */
const at = e => [e.clientX * dpr, e.clientY * dpr];
function under(x, y) { let best = -1, d = .62 * s; seats.forEach(([a, b], i) => { const q = Math.hypot(a - x, b - y); if (!S.gone[i] && q < d) { d = q; best = i; } }); return best; }
const bearing = (i, x, y) => { const dx = x - seats[i][0], dy = y - seats[i][1]; return Math.hypot(dx, dy) < .13 * s ? null : Math.atan2(dy, dx) / RAD; };
cv.addEventListener('pointerdown', e => {
  wake(); kb = false; if (over || drag || e.button) return; const [x, y] = at(e);
  if (cutting) return snip(x, y);
  const i = under(x, y); if (i < 0) return; try { cv.setPointerCapture(e.pointerId); } catch { /* doigt déjà levé */ }
  drag = { pid: e.pointerId, i, last: bearing(i, x, y), rest: 0, m: train(S, i), dead: false, hit: 0, free: canTurn(S, i) }; view[i].blink = Math.max(view[i].blink, .6); kick();
});
addEventListener('pointermove', e => { if (!drag || drag.pid !== e.pointerId) return; const b = bearing(drag.i, ...at(e)); if (b != null && drag.last != null) drag.rest = clamp(drag.rest + norm(b - drag.last), -150, 150); drag.last = b; });
const drop = e => { if (!drag || (e && drag.pid !== e.pointerId)) return; follow(); if (!drag) return; const i = drag.i; if (!drag.free && !drag.dead) view[i].wob = clamp(drag.rest * .25, -4, 4); drag = null; if (!over) keep(); kick(); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); cv.addEventListener('lostpointercapture', drop);
function follow() {
  const d = drag, i = d.i; if (d.dead) return;
  if (!d.free) { view[i].wob = clamp(d.rest * .25, -4, 4); view[i].vw = 0; if (Math.abs(d.rest) > 12) { d.dead = true; refuse(i); } return; }
  while (Math.abs(d.rest) >= 1) { const w = Math.sign(d.rest); if (!push(w)) { d.rest = w * Math.min(6, Math.abs(d.rest)); break; } if (!drag) return; d.rest -= w; }
}
// Un degré. Renvoie faux si un œuf bute.
function push(w) {
  const d = drag, r = step(S, d.m, w);
  if (r.hit != null) { if (d.hit !== w) { d.hit = w; play('bute', .95 + Math.random() * .1); view[d.i].vw += w * 60; hot.set(r.hit, .35); navigator.vibrate?.(12); say('L’œuf ne passe pas dans l’attache.'); } return false; }
  d.hit = 0; if (++clicks % 12 === 0) play('cran', .9 + Math.random() * .2);
  if (r.open.length) opened(r.open); return true;
}
function opened(ks) {
  const naps = L.r.flatMap((_, i) => asleep(S, i) ? [i] : []); if (help && ks.includes(help.k)) help = null;
  const tune = [0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24]; for (const k of ks) { pop(k); play('ouvre', .95 + Math.random() * .1); play('note', 2 ** ((tune[Math.min(streak, 10)] - 7) / 12), .05); streak++; streakT = 8; } navigator.vibrate?.(16);
  const gone = leave(S); gone.forEach((i, n) => flee(i, .06 + n * .16)); if (help && S.gone[help.i]) help = null;
  const up = naps.filter(i => !S.gone[i] && !asleep(S, i)); if (up.length) { play('reveil', 1, .2); for (const i of up) { view[i].vw = 160; view[i].lick = .5; } }
  say(up.length ? 'Un dormeur se réveille.' : gone.length > 1 ? `${gone.length} anneaux d’un coup !` : '');
  if (drag) { if (S.gone[drag.i]) drag = null; else { drag.m = train(S, drag.i); drag.free = canTurn(S, drag.i); } }
  if (S.gone.every(Boolean)) win(); else keep(); status(); kick();
}
function refuse(i) {
  const b = stuck(S, i); play('siffle', .95 + Math.random() * .1); navigator.vibrate?.([20, 40, 20]); view[i].vw = 210; view[i].lick = .5; for (const k of b.clips) hot.set(k, 1.1); kick();
  const linked = b.clips.some(k => L.a[k][0] !== i) || b.sleepers.some(j => j !== i); if (hearts()) game.hearts--; status(hearts());
  if (hearts() && game.hearts < 1) return lose();
  say(b.sleepers.includes(i) ? 'Il dort encore.' : linked && !b.clips.some(k => L.a[k][0] === i) ? 'La roue voisine est bloquée, donc lui aussi.' : b.clips.length > 1 ? `${b.clips.length} attaches sont vissées ici. Ouvre-les d’abord.` : 'Une attache est vissée sur lui. Ouvre-la d’abord.'); keep();
}
function win() {
  over = true; drag = help = null; const was = save.level; save.level++; save.game = null; persist(); play('gagne', 1, .35); $('tools').hidden = true; $('end').hidden = false; $('more').hidden = true; $('next').textContent = 'Niveau suivant';
  say(was === LEVELS.length ? `Les ${LEVELS.length} nids sont vides. La suite les retourne.` : hearts() && game.hearts === HEARTS ? 'Le désert est en fleurs, sans une erreur !' : 'Le désert est en fleurs !'); if (!calm) { const now = serial; setTimeout(() => { if (over && serial === now) { party = performance.now(); butterflies(); kick(); } }, 1150); setTimeout(() => { if (over && serial === now) { parade(); kick(); } }, 1900); }
}
// Le jardin est complet : des papillons s'envolent des fleurs
function butterflies() { const C = DESERTS[land].f; garden.slice(0, 9).forEach((p, n) => { const [x, y] = seats[p.i]; bits.push({ fly: true, x, y, a: 0, va: 0, vx: (n % 2 ? 1 : -1) * s * .5, vy: -(.5 + Math.random() * .5) * s, o: n * 1.3, r: .095 * s, t: 3.2 + Math.random(), c: C[n % 3] }); }); }
// Trois serpents traversent l'écran pour saluer
function parade() { const W = cv.width / s, H = cv.height / s, D = .03; for (let n = 0; n < 3; n++) { const w = n % 2 ? -1 : 1, y0 = H * (.36 + n * .14), pts = []; for (let u = -2.4; u < W + 2.6; u += D) { const x = w > 0 ? u : W - u, k = 3.4; pts.push([x, y0 + .22 * Math.sin(u * k), w > 0 ? Math.atan(.22 * k * Math.cos(u * k)) : Math.PI - Math.atan(.22 * k * Math.cos(u * k))]); } const p = { k: (save.level + n * 4) % 10, len: 1.7, eggs: [] }; runaways.push({ p, pts, D, t: -n * .22, d: 0, far: (pts.length - 1) * D - p.len, mark: null, sung: n > 0, i: n }); } }
function lose() { over = true; help = null; cutting = false; drag = null; Object.assign(game, { turn: S.turn, on: S.on }); save.game = null; persist(); play('perdu', 1, .3); $('tools').hidden = true; $('end').hidden = false; $('more').hidden = !game.more; $('next').textContent = 'Recommencer'; say('Plus de cœur.'); }

/* ---------- aides ---------- */
function showHelp(now) {
  const { i, by, k } = help, [x, y] = seats[i], w = Math.sign(by), left = by - (S.turn[i] - help.from); if (left * w <= 0) { help = null; return; }
  const g0 = L.r[i].g.map(a => a + S.turn[i]).sort((a, b) => Math.abs(Math.abs(norm(a + left - S.at[k])) - 9) - Math.abs(Math.abs(norm(b + left - S.at[k])) - 9))[0], a0 = g0 * RAD, a1 = a0 + (left + w * 9) * RAD, r = .2 * s, t = .5 + .5 * Math.sin(now / 170);
  for (const [c, l] of [['#fff3e6', .085], ['#086168', .045]]) { g.strokeStyle = g.fillStyle = c; g.lineWidth = l * s; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(x, y, r, a0, a1, w < 0); g.stroke(); g.save(); g.translate(x + Math.cos(a1) * r, y + Math.sin(a1) * r); g.rotate(a1 + w * Math.PI / 2); g.beginPath(); g.moveTo(-.02 * s, -.06 * s); g.lineTo(.07 * s, 0); g.lineTo(-.02 * s, .06 * s); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  const [cx, cy] = clipAt(k); g.strokeStyle = '#086168'; g.lineWidth = .03 * s; g.beginPath(); g.arc(cx, cy, (.17 + .03 * t) * s, 0, 7); g.stroke();
}
$('hint').onclick = () => { wake(); if (over || drag || help || !game.hints) return; cutting = false; const m = moves(S)[0]; if (!m) return; game.hints--; help = { ...m, from: S.turn[m.i] }; say('Tourne ce serpent dans le sens de la flèche.'); status(); keep(); kick(); };
$('cut').onclick = () => { wake(); if (over || !game.cut) return; cutting = !cutting; help = null; say(cutting ? 'Touche l’attache à couper. C’est une par niveau.' : ''); status(); kick(); };
function snip(x, y) { let best = -1, d = .34 * s; S.on.forEach((on, k) => { if (!on) return; const [a, b, t] = clipAt(k), q = Math.hypot(a + Math.cos(t) * LINK / 2 * s - x, b + Math.sin(t) * LINK / 2 * s - y); if (q < d) { d = q; best = k; } }); if (best < 0) return; cutting = false; game.cut = 0; S.on[best] = false; play('coupe'); opened([best]); }
$('more').onclick = () => { wake(); game.more = 0; game.hearts = 1; over = false; $('tools').hidden = false; $('end').hidden = true; say(''); keep(); status(); kick(); };
$('next').onclick = () => { wake(); open(true); };

/* ---------- clavier ---------- */
cv.addEventListener('keydown', e => {
  if (over || drag) return; const ids = [...view.keys()].filter(i => !S.gone[i]), n = ids.indexOf(picked);
  if ((e.key === 'Tab' && !e.shiftKey && n < ids.length - 1) || e.key.toLowerCase() === 'n') { e.preventDefault(); kb = true; picked = ids[(n + 1) % ids.length]; return kick(); }
  const w = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!w || n < 0) return; e.preventDefault(); wake(); kb = true;
  if (!canTurn(S, picked)) { if (!e.repeat) refuse(picked); return; } drag = { i: picked, m: train(S, picked), rest: 0, hit: 0, free: true }; for (let k = 0; k < 6 && drag; k++) if (!push(w)) break; drag = null; if (!over) keep(); kick();
});
// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
cv.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) stop(e); }, hard);
document.addEventListener('contextmenu', stop);

/* ---------- réglages ---------- */
$('open-settings').onclick = () => { wake(); drop(); $('set-sound').checked = save.sound; $('set-hearts').checked = save.hearts; const w = $('wipe'); w.textContent = 'Effacer ma progression'; delete w.dataset.sure; $('restart').hidden = over; $('settings').showModal(); };
$('close').onclick = () => $('settings').close(); $('settings').onclick = e => { if (e.target === $('settings') && e.clientY < $('settings').getBoundingClientRect().top) $('settings').close(); };
$('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound); if (!save.sound) sleep(); persist(); wake(); };
$('set-hearts').onchange = e => { save.hearts = e.target.checked; persist(); status(); };
$('restart').onclick = () => { $('settings').close(); open(true); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); $('settings').close(); open(true); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { sleep(); drop(); } else { wake(); kick(); } });

enable(save.sound); open(); document.fonts?.ready.then(kick);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
