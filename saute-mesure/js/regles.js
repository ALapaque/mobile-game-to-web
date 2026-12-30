// Règles de la course, sans affichage. Le temps se compte en temps de musique, et x avec lui : 1 temps = S cases, quel que soit le tempo.
// Les hauteurs sont en cases, comptées depuis le sol du côté où l'on court (en bas, ou au plafond après une porte).
export const S = 3, SAUT = 2.15, AIR = .92, G = 8 * SAUT / AIR ** 2, V0 = 4 * SAUT / AIR, PLAFOND = 6, VOUTE = 9, FENTE = 1.95;
const PETIT = 1.42, GRAND = 1.9, BORD = .4 / S, CORPS = .3 / S, PIQUE = .12 / S, HAUT = .55, TAMPON = .22;

/** Lit une partition (voir js/morceaux.js) et rend le parcours. */
export function build(m) {
  const n = m.mesure * 2, line = m.piste.join(''), w = { beats: line.length / 2, segs: [], tri: [], bells: [], pads: [], doors: [], stars: [], cols: [], cues: [], roofs: [], flies: [] };
  let H = 0, from = -9, side = 0, fly = null;
  const seg = (x, h) => { if (x > from) w.segs.push({ x0: from, x1: x, h: H, side }); from = x; H = h; };
  const tri = (x, h = H) => w.tri.push({ x, h, side }), row = (a, b) => { const k = Math.max(1, Math.round((b - a) * S / .8)); for (let i = 0; i <= k; i++) tri(a + (b - a) * i / k); };
  const gap = (a, b) => { const h = H; seg(a, null); seg(b, h); }, cue = (t, k) => w.cues.push({ t, k });
  for (let i = 0; i < line.length; i++) {
    const c = line[i], t = i / 2;
    if (fly && c !== 'v') { const h = c === '*' ? fly.last : +c || fly.last; if (c === '*') w.stars.push({ x: t, y: h, side: 0 }); fly.last = h; w.cols.push({ x0: t, x1: t + .5, h }); continue; }
    if (c === '^') { cue(t, 'saut'); tri(t + .46); }
    else if (c === 'W') { cue(t, 'saut'); tri(t + .46 - .4 / S); tri(t + .46 + .4 / S); }
    else if (c === '_') { cue(t, 'saut'); gap(t + .2, t + .73); }
    else if (c === 'U') { cue(t, 'saut'); gap(t + .13, t + .8); }
    else if (c === 'b') { cue(t, 'saut'); seg(t + .5, H + 1); }
    else if (c === 'd') seg(t - BORD, 0);
    else if (c === 'O') { cue(t, 'saut'); cue(t + .5, 'cloche'); w.bells.push({ x: t + .5, y: H + 2.65, side }); row(t + .35, t + 1.22); }
    else if (c === 'Q') { cue(t, 'saut'); cue(t + .5, 'cloche'); cue(t + 1, 'cloche'); w.bells.push({ x: t + .5, y: H + 2.65, side }, { x: t + 1, y: H + 4.78, side }); row(t + .35, t + 1.85); }
    else if (c === 't') { cue(t, 'peau'); w.pads.push({ x: t, h: H, side, v: G * PETIT / 2 }); row(t + .35, t + 1.05); }
    else if (c === 'T') { cue(t, 'peau'); w.pads.push({ x: t, h: H, side, v: G * GRAND / 2 }); seg(t + .95, H + 3); }
    else if (c === 'F') { cue(t, 'porte'); seg(t, 0); side = 1 - side; w.doors.push({ x: t, side }); if (side) w.roofs.push([t, 1e9]); else w.roofs.at(-1)[1] = t; }
    else if (c === 'V') { cue(t, 'vol'); if (H) seg(t + .3, 0); fly = { x0: t, last: 3 }; w.flies.push(fly); }
    else if (c === 'v') { fly.x1 = t; fly = null; cue(t, 'sol'); }
    else if (c === '*') w.stars.push({ x: t + .46, y: H + 2.65, side });
    else if (c !== '.') throw new Error(`« ${c} » inconnu, mesure ${1 + Math.floor(i / n)}`);
  }
  seg(1e9, H); w.presses = w.cues.filter(c => c.k === 'saut' || c.k === 'cloche'); w.clears = w.cues.filter(c => c.k !== 'porte' && c.k !== 'sol').map(c => c.t); return w;
}

export const start = () => ({ t: 0, y: 0, vy: 0, side: 0, ground: true, fly: false, hold: false, press: -9, dead: '', done: false, rang: 0, door: 0, pad: 0, star: [], lock: false });
export const copy = s => ({ ...s, star: [...s.star] });
/** Hauteur réelle du bas du tambour, vue depuis le sol du bas. */
export const real = (s, y = s.y) => s.side ? PLAFOND - 1 - y : y;
export const press = (s, t = s.t) => { s.hold = true; s.press = t; };
export const release = s => { s.hold = false; };

function floor(w, s, x) { let h = null; for (const g of w.segs) { if (g.x0 > x + BORD) break; if (g.side === s.side && g.x1 >= x - BORD && g.h != null && (h == null || g.h > h)) h = g.h; } return h; }
/** Avance de dt temps (petit). `ev` reçoit ce qui se passe : saut, cloche, peau, porte, vol, sol, note, mort. */
export function step(w, s, dt, ev = () => { }) {
  if (s.dead || s.done) return; const x = s.t += dt, die = k => { s.dead = k; ev('mort', k); };
  if (x >= w.beats) { s.done = true; return ev('fin'); }
  const f = w.flies.find(f => x >= f.x0 && x < f.x1);
  if (!!f !== s.fly) { s.fly = !!f; s.ground = false; ev(f ? 'vol' : 'sol'); if (!f) { s.hold = false; s.press = -9; } }
  if (f) {
    s.vy += (s.hold ? 1 : -1) * 24 * dt; s.vy = Math.max(-5.2, Math.min(5.2, s.vy)); s.y += s.vy * dt;
    if (s.y < 0) { s.y = 0; s.vy = Math.max(0, s.vy); } if (s.y > VOUTE - 1) { s.y = VOUTE - 1; s.vy = Math.min(0, s.vy); }
    for (const c of w.cols) if (c.x0 < x + CORPS && c.x1 > x - CORPS && (s.y + .22 < c.h + .5 - FENTE || s.y + .78 > c.h + .5 + FENTE)) return die('tuyau');
  } else {
    const d = w.doors[s.door]; if (d && x >= d.x) { s.door++; s.side = d.side; s.y = PLAFOND - 1 - s.y; s.vy = -s.vy; s.ground = false; ev('porte'); }
    const b = w.bells[s.rang];
    if (b && x > b.x + 1.1 / S) s.rang++;
    else if (b && b.side === s.side && x > b.x - 1.05 / S && Math.abs(s.y + .5 - b.y) < 1.35 && !s.ground && x - s.press < TAMPON) { s.vy = V0; s.press = -9; s.lock = true; s.rang++; ev('cloche', b); }
    const p = w.pads[s.pad];
    if (p && x >= p.x) { s.pad++; if (p.side === s.side && s.y - p.h < .6) { s.vy = p.v; s.ground = false; s.y = Math.max(s.y, p.h); ev('peau', p); } }
    if (!s.hold) s.lock = false;
    if (s.ground && ((s.hold && !s.lock) || x - s.press < TAMPON)) { s.vy = V0; s.ground = false; s.press = -9; ev('saut'); }
    const h = floor(w, s, x);
    if (s.ground && (h == null || h < s.y - .01)) { s.ground = false; s.vy = 0; }
    if (!s.ground) { s.vy -= G * dt; s.y += s.vy * dt; }
    if (h != null && s.y < h) { if (s.y < h - .42) return die('mur'); if (s.vy <= 0) { s.y = h; s.vy = 0; if (!s.ground) { s.ground = true; ev('pose', h); } } }
    if (s.y < -1.3) return die('trou');
    for (const q of w.tri) if (q.side === s.side && Math.abs(q.x - x) < CORPS + PIQUE && s.y < q.h + HAUT && s.y > q.h - 1) return die('triangle');
  }
  w.stars.forEach((q, i) => { if (!s.star.includes(i) && Math.abs(q.x - x) < .8 / S && (s.fly || q.side === s.side) && Math.abs(q.y - (s.fly ? 0 : .5) - s.y) < 1.1) { s.star.push(i); ev('note', q); } });
}

/** Joueur parfait : `off(i)` décale son i-ème appui, `stars` lui fait prendre les notes d'or. */
export function robot(w, { off = () => 0, stars = false, until = 1e9, from, snaps } = {}) {
  const s = from ? copy(from) : start(), path = [], list = [...w.presses.map((c, i) => ({ t: c.t + off(i) })), ...(stars ? w.stars.filter(q => !w.cols.some(c => c.x0 <= q.x && c.x1 > q.x)).map(q => ({ t: q.x - .46 })) : [])].filter(q => q.t >= s.t - .02).sort((a, b) => a.t - b.t); let k = 0, up = 0;
  while (!s.dead && !s.done && s.t < until) {
    if (snaps && s.t >= snaps.length) snaps.push(copy(s));
    auto(w, s, list, m => { if (m) { k++; up = s.t + .1; } }, k, up); step(w, s, 1 / 96); path.push([s.t, real(s), s.side, s.fly]);
  }
  return { s, path };
}
export function auto(w, s, list, hit, k, up) {
  if (s.fly) { const c = w.cols.find(c => c.x1 > s.t + .22) || { h: 2 }; s.hold = s.y + s.vy * .13 < c.h; return; }
  if (list[k] && s.t >= list[k].t) { press(s); hit(true); } else if (s.t > up) s.hold = false;
}
