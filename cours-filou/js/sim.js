// Règles de la course, sans affichage. s : position sur la route (m), d : distance parcourue par Filou.
import { LANE, ROOF, RAMP, UNIT, SPEED, JUMP, ROLL, CHASE, GRACE, FLY, LIFE, POWERS, power } from './data.js';

export const laneX = l => (l - 1) * LANE;
const BOX = { bas: [0, .9], mi: [.72, 1.12], haut: [1.02, 3.4] };      // bas : sauter ; mi : sauter ou rouler ; haut : rouler
const rnd = G => (G.seed = G.seed * 48271 % 2147483647) / 2147483647, pick = (G, a) => a[Math.floor(rnd(G) * a.length)];

export function newRun(o = {}) {
  const G = {
    seed: (o.seed || Math.floor(Math.random() * 2e9)) % 2147483646 + 1, mult: o.mult || 1, up: o.up || {}, t: 0, d: 0, v: SPEED.start, score: 0, phase: 'run', endT: 0, by: '',
    lane: 1, from: 1, x: 0, y: 0, vy: 0, air: false, airT: 0, roll: 0, want: 0, dive: false, chase: 0, grace: 0, fly: 0, revives: 0, floor: 0,
    on: Object.fromEntries(POWERS.map(p => [p.id, 0])), stats: { pieces: 0, metres: 0, sauts: 0, roulades: 0, bonus: 0, toits: 0, points: 0 },
    obs: [], coins: [], items: [], fx: [], next: 46, item: 190, tip: 0, life: 0, level: 0, row: -1,
  };
  if (o.learn) {                                                        // première course : un geste à la fois
    G.obs.push(ob('char', 1, 42, UNIT)); for (const l of [0, 1, 2]) G.obs.push(ob('bas', l, 84, .7), ob('haut', l, 122, .5));
    for (const l of [0, 2]) coins(G, l, 38, 5, 0); arc(G, 1, 84); coins(G, 1, 116, 6, 0, .1); G.next = 156; G.learn = [[20, 'cote'], [66, 'haut'], [104, 'bas'], [130, '']];
  } else coins(G, 1, 16, 8, 0);
  fill(G); return G;
}
const ob = (k, l, s, len, o) => ({ k, l, s, len, w: 0, ...o });
function coins(G, l, s, n, y, lift = 0) { for (let i = 0; i < n; i++) G.coins.push({ x: laneX(l), y: y + .55 + lift, s: s + i * 1.7, got: 0 }); }
function arc(G, l, s, base = 0) { const w = G.v * .5; for (let i = 0; i < 6; i++) { const u = i / 5; G.coins.push({ x: laneX(l), y: base + .75 + 4 * 1.45 * u * (1 - u), s: s + .3 + (u - .5) * w, got: 0 }); } }
const speedAt = d => SPEED.max - (SPEED.max - SPEED.start) * Math.exp(-d / SPEED.ease);

/* ---------- la route se construit rangée par rangée, avec toujours un passage ---------- */
function fill(G) {
  while (G.next < G.d + 135) {
    const s = G.next, v = speedAt(s), D = 1 - Math.exp(-s / 2300), gap = v * (1.28 - .44 * D), r = rnd(G), order = [0, 1, 2].sort(() => rnd(G) - .5);
    let end = s;
    if (r < .46) {                                                       // petite rangée : caisses, cordes à linge, barrières
      const n = 1 + (rnd(G) < .35 + .5 * D ? 1 : 0) + (rnd(G) < .1 + .5 * D ? 1 : 0), one = n === 3 && rnd(G) < .5 ? pick(G, ['bas', 'haut', 'mi']) : null, k = order.map((l, i) => i < n ? one || pick(G, ['bas', 'bas', 'haut', 'mi']) : null);
      order.forEach((l, i) => { if (k[i]) G.obs.push(ob(k[i], l, s, k[i] === 'bas' ? .7 : .4, { w: Math.floor(rnd(G) * 4) })); });
      if (rnd(G) < .72) { const i = Math.floor(rnd(G) * 3), l = order[i]; if (!k[i]) coins(G, l, s - 5, 7, 0); else if (k[i] === 'haut') coins(G, l, s - 4, 6, 0, -.15); else arc(G, l, s); }
    } else if (r < .84 || D < .1) {                                      // véhicules garés, parfois avec une rampe
      const n = 1 + (rnd(G) < .3 + .5 * D ? 1 : 0), u = 1 + Math.floor(rnd(G) * (1.6 + 1.8 * D)), all = D > .3 && rnd(G) < .16, ramp = all || rnd(G) < .42;
      const L = order.slice(0, all ? 3 : n), len = u * UNIT; end = s + len;
      L.forEach((l, i) => { const m = !all && i && rnd(G) < .4 ? Math.max(1, u - 1) : u; G.obs.push(ob('char', l, s, m * UNIT, { ramp: ramp && !i, w: Math.floor(rnd(G) * 5) })); });
      if (ramp) { const l = L[0]; for (let i = 0; i < 3; i++) G.coins.push({ x: laneX(l), y: .7 + ROOF * (i + .5) / 3, s: s - RAMP + RAMP * (i + .5) / 3, got: 0 }); coins(G, l, s + 1, Math.floor(len / 1.7), ROOF); if (all && rnd(G) < .5) coins(G, L[1], s + len * .4, Math.floor(len * .5 / 1.7), ROOF); }
      for (const l of order.slice(L.length)) {                           // la voie libre n'est pas toujours vide
        const mid = s + len * .55; if (len >= UNIT * 2 && mid - s > v * .42 && rnd(G) < .3 + .45 * D) { const k = pick(G, ['bas', 'haut', 'mi']); G.obs.push(ob(k, l, mid, k === 'bas' ? .7 : .4, { w: Math.floor(rnd(G) * 4) })); if (k !== 'haut' && rnd(G) < .6) arc(G, l, mid); else if (rnd(G) < .6) coins(G, l, mid - 4, 6, 0, -.15); }
        else if (!ramp || rnd(G) < .3) coins(G, l, s, Math.floor(len / 1.7) + 2, 0);
      }
    } else {                                                             // triporteurs qui arrivent en face
      const drive = 70 * 7 / (v + 7), n = 1 + (rnd(G) < .55 * D ? 1 : 0); end = s + drive + 3;
      for (const l of order.slice(0, n)) G.obs.push(ob('tri', l, s + drive, 3, { go: 0, w: Math.floor(rnd(G) * 4) }));
      const l = order[2]; if (rnd(G) < .35 + .4 * D) { G.obs.push(ob('bas', l, s + 3, .7, { w: Math.floor(rnd(G) * 4) })); arc(G, l, s + 3); } else coins(G, l, s - 2, 9, 0);
    }
    G.next = end + gap;
    if (G.next > G.item) { G.items.push({ k: pick(G, POWERS).id, x: laneX(pick(G, [0, 1, 2])), y: 1, s: end + gap * .5 }); G.item = G.next + 230 + rnd(G) * 170; }
  }
}

/* ---------- gestes ---------- */
export function act(G, a) {
  if (G.phase !== 'run') return false;
  if (a === 'left' || a === 'right') {
    const l = G.lane + (a === 'left' ? -1 : 1); if (l < 0 || l > 2) { G.fx.push({ k: 'edge', side: a === 'left' ? -1 : 1 }); return false; }
    G.from = G.lane; G.lane = l; G.fx.push({ k: 'lane', side: a === 'left' ? -1 : 1 }); return true;
  }
  if (G.fly > 0) return false;
  if (a === 'up') { if (G.air && G.airT > .09) { G.want = .16; return false; } leap(G); return true; }
  if (a === 'down') { if (G.air) { G.vy = Math.min(G.vy, -24); G.dive = true; } else tuck(G); return true; }
}
const airTime = G => JUMP.slow + (JUMP.fast - JUMP.slow) * (G.v - SPEED.start) / (SPEED.max - SPEED.start);
function leap(G) { const T = airTime(G), spring = G.on.ressort > 0, g = 8 * JUMP.h / T / T; G.g = g; G.vy = Math.sqrt(2 * g * (spring ? JUMP.spring : JUMP.h)); G.air = true; G.airT = 9; G.roll = 0; G.want = 0; G.dive = false; G.stats.sauts++; G.fx.push({ k: 'jump', spring }); }
function tuck(G) { G.roll = ROLL; G.dive = false; G.stats.roulades++; G.fx.push({ k: 'roll' }); }

const tall = o => o.k === 'char' || o.k === 'tri';
// Hauteur du sol sous Filou, rampes et toits compris
function floorAt(G) {
  let f = 0; for (const o of G.obs) {
    if (!tall(o) || Math.abs(laneX(o.l) - G.x) > 1.12) continue;
    if (G.d > o.s - .35 && G.d < o.s + o.len + .25) f = Math.max(f, ROOF); else if (o.ramp && G.d > o.s - RAMP && G.d <= o.s) f = Math.max(f, ROOF * (G.d - o.s + RAMP) / RAMP);
  } return f;
}
// Chaque rangée passée, bonus ou série de pièces fait surgir un peu plus de décor.
function bloom(G, n) {
  G.life = Math.max(0, Math.min(LIFE.steps * LIFE.need, G.life + n)); const l = Math.floor(G.life / LIFE.need + 1e-6), up = l > G.level, had = G.level; G.level = l; if (n > 0) G.fx.push({ k: 'bravo', up, l }); else if (l < had) G.fx.push({ k: 'fane' });
}
function stumble(G, back) {
  if (back) { const l = G.from; G.from = G.lane; G.lane = l; }
  if (G.grace > 0) return; G.grace = .35;
  if (G.chase > 0) return die(G, 'oie'); G.chase = CHASE; G.fx.push({ k: 'bump' }); bloom(G, -LIFE.lose);
}
function die(G, by) { G.phase = 'over'; G.by = by; G.endT = 0; G.fx.push({ k: 'die', by }); }
function smash(G, o) { G.obs.splice(G.obs.indexOf(o), 1); G.fx.push({ k: 'smash', o }); }
function crash(G, o) {
  if (G.on.casserole > 0) { G.on.casserole = 0; G.grace = GRACE; G.fx.push({ k: 'saved' }); if (tall(o)) { G.y = ROOF + .1; G.air = true; G.airT = 9; G.g = 40; G.vy = 9; G.roll = 0; } else smash(G, o); return; }
  if (G.grace > .4) { if (tall(o)) { G.y = ROOF; G.vy = 0; } else smash(G, o); return; }
  die(G, 'choc');
}
function hits(G) {
  const away = o => { const dx = laneX(o.l) - G.x, vx = laneX(G.lane) - G.x; return dx * vx < 0; };
  for (const o of G.obs) {
    const dx = Math.abs(laneX(o.l) - G.x); if (dx > .98 || G.d < o.s - .4 || G.d > o.s + o.len + .2) continue;
    if (tall(o)) {
      if (G.y > ROOF - .55 || (o.ramp && G.d < o.s + .5 && G.y > ROOF - 1.1)) continue; if (dx > .5 && away(o)) continue;
      // de face : on vient d'arriver au niveau du véhicule ; sinon on l'a touché de côté
      const front = G.d - o.s < Math.max(.5, G.v * .035) + (o.k === 'tri' ? .4 : 0);
      if (front && dx < .62) return crash(G, o); if (o.l === G.lane) return stumble(G, true); continue;
    }
    if (dx > .8 || o.off) continue; const [a, b] = BOX[o.k], h = G.roll > 0 ? .78 : 1.5;
    if (G.y >= b - .2 || G.y + h <= a) continue;
    if (dx > .45) { if (!away(o)) { o.off = 1; return stumble(G, true); } continue; }
    return crash(G, o);
  }
}

export function step(G, dt) {
  G.t += dt; const S = G.stats;
  for (const o of G.obs) if (o.k === 'tri') { if (!o.go && o.s - G.d < 72 && G.phase === 'run') { o.go = 1; G.fx.push({ k: 'horn', l: o.l }); } if (o.go && !(G.phase === 'over' && o.s - G.d < 1.5)) o.s -= 7 * dt; }
  if (G.phase === 'over') { G.endT += dt; G.v = 0; if (G.y > 0) { G.vy -= 40 * dt; G.y = Math.max(floorAt(G), G.y + G.vy * dt); } return; }
  const goal = speedAt(G.d) * (G.chase > CHASE - .7 ? .8 : 1); G.v += (goal - G.v) * Math.min(1, dt * 5); const dd = G.v * dt; G.d += dd; S.metres = G.d;
  G.score += dd * G.mult * (G.on.double > 0 ? 2 : 1); S.points = G.score;
  const tx = laneX(G.lane), vx = LANE / (.17 - .05 * (G.v - SPEED.start) / 15.5); G.x += Math.max(-vx * dt, Math.min(vx * dt, tx - G.x));
  for (const k in G.on) if (G.on[k] > 0 && (G.on[k] -= dt) <= 0) { G.on[k] = 0; G.fx.push({ k: 'off', id: k }); }
  G.chase = Math.max(0, G.chase - dt); G.grace = Math.max(0, G.grace - dt); G.want = Math.max(0, G.want - dt);
  if (G.fly > 0) {                                                       // sous le cerf-volant
    G.fly -= dt; G.roll = 0; G.y += (FLY - G.y) * Math.min(1, dt * 4.5); G.grace = GRACE; G.air = true;
    if (G.fly <= 0) { G.vy = 0; G.g = 14; G.airT = 9; G.floor = 0; G.fx.push({ k: 'glide' }); }
  } else {
    const f = floorAt(G), climb = f > G.floor && f < ROOF - .01;
    if (!G.air) {
      if (f > G.y + .6) { /* mur : le choc est jugé plus bas */ } else if (f < G.y - .3) { G.air = true; G.airT = 0; G.vy = climb ? 0 : 0; G.g = G.g || 40; } else G.y = f;
      if (G.roll > 0) G.roll -= dt;
    } else {
      G.airT += dt; if (G.grace <= 0 || G.vy < -9) G.g = Math.max(G.g || 40, 26); G.vy -= G.g * dt; G.y += G.vy * dt;
      if (G.vy <= 0 && G.y <= f && G.y > f - Math.max(.75, -G.vy * dt * 2)) { G.y = f; G.vy = 0; G.air = false; G.g = 0; G.fx.push({ k: 'land', roof: f > 1 }); if (G.dive) tuck(G); else if (G.want > 0) leap(G); }
      else if (G.y < 0) { G.y = 0; G.vy = 0; G.air = false; }
    }
    G.floor = f; if (!G.air && f >= ROOF) S.toits += dd;
    hits(G); if (G.phase !== 'run') return;
  }
  const mag = G.on.aimant > 0, cy = G.y + (G.roll > 0 ? .4 : .8);
  for (const c of G.coins) {
    if (c.got || c.s > G.d + 14) continue; const ds = c.s - G.d;
    if (mag && ds < 11 && Math.abs(c.y - cy) < 5) { const k = Math.min(1, dt * (6 + (11 - ds) * 1.5)); c.x += (G.x - c.x) * k; c.y += (cy - c.y) * k; c.s += (G.d + .3 - c.s) * k * .5; }
    if (Math.abs(c.s - G.d) < .75 && Math.abs(c.x - G.x) < .95 && Math.abs(c.y - cy) < 1.05) { c.got = 1; S.pieces++; G.fx.push({ k: 'coin', x: c.x, y: c.y }); if (S.pieces % 10 === 0) bloom(G, 1); }
  }
  for (const i of G.items) if (!i.got && Math.abs(i.s - G.d) < .9 && Math.abs(i.x - G.x) < 1 && Math.abs(i.y - cy) < 1.5) { i.got = 1; take(G, i.k); }
  for (const o of G.obs) if (!o.past && o.s + o.len < G.d - .6) { o.past = 1; if (Math.abs(o.s - G.row) > 1.5) { G.row = o.s; bloom(G, 1); } }
  const old = o => o.s + (o.len || 0) < G.d - 9; if (G.obs.length && G.obs.some(old)) G.obs = G.obs.filter(o => !old(o));
  if (G.coins.length && (G.coins[0].got || old(G.coins[0]))) G.coins = G.coins.filter(c => !c.got && !old(c)); if (G.items.length && (G.items[0].got || old(G.items[0]))) G.items = G.items.filter(c => !c.got && !old(c));
  if (G.learn?.length && G.d > G.learn[0][0]) G.fx.push({ k: 'tip', id: G.learn.shift()[1] });
  fill(G);
}
function take(G, id) {
  const T = power(id).time(G.up[id] || 0); G.stats.bonus++; bloom(G, 2); G.fx.push({ k: 'power', id });
  if (id !== 'volant') { G.on[id] = T; return; }
  G.on.volant = G.fly = T; G.air = true; G.roll = 0; let l = G.lane; const n = Math.floor(G.v * T / 1.7);
  for (let i = 8, x = laneX(l); i < n; i++) { if (i % 11 === 0) l = l === 1 ? pick(G, [0, 2]) : 1; x += Math.max(-.8, Math.min(.8, laneX(l) - x)); G.coins.push({ x, y: FLY + .75, s: G.d + i * 1.7, got: 0 }); }
}
// Reprise après une chute : la route devant est dégagée
export function revive(G) {
  G.obs = G.obs.filter(o => o.s > G.d + 34); G.items = G.items.filter(o => o.s > G.d + 4); Object.assign(G, { phase: 'run', y: 0, vy: 0, air: false, roll: 0, chase: 0, grace: GRACE, v: speedAt(G.d) * .7, x: laneX(G.lane), floor: 0, revives: G.revives + 1 });
}
