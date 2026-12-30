// Règles du jeu, sans aucun affichage : ce fichier tourne aussi dans Node (voir tools/balance.mjs).
import { ROAD, MAX_SHOWN, MAX_SQUAD, SPEED, WEAPONS, ZOMBIES, bossFor, isBig, zombieHp, bossHp, levelReward } from './data.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SPAWN = -62;

export const slot = i => {                       // place du soldat i autour du centre
  const r = .37 * Math.sqrt(i + .3), a = i * 2.39996;
  return [Math.cos(a) * r * .85, Math.sin(a) * r * 1.1];
};
const SLOTS = Array.from({ length: MAX_SHOWN }, (_, i) => slot(i));
export const SX = Float32Array.from(SLOTS, s => s[0]), SZ = Float32Array.from(SLOTS, s => s[1]);
// Mémoire réutilisée d'une image à l'autre : le navigateur n'a pas à faire le ménage en pleine partie.
const spare = [], grid = Array.from({ length: 40 }, () => []), NONE = [];
const compact = (a, bin) => { let w = 0; for (let i = 0; i < a.length; i++) { const o = a[i]; if (!o.dead) a[w++] = o; else if (bin && bin.length < 900) bin.push(o); } a.length = w; };

export function newRun(level, up) {
  const G = {
    level, up, t: 0, dist: 0, phase: 'run', x: 0, tx: 0,
    n: 3 + up.squad, best: 0, weapon: up.weapon, dmgMul: 1 + up.damage * .12, rateMul: 1,
    armor: up.armor * .05, loot: 1 + up.loot * .1, strikes: 1 + up.strike, strikeCd: 0,
    rage: 0, shield: 0, coins: 0, kills: 0, cd: 0,
    zombies: [], bullets: [], gates: [], crates: [], barrels: [], items: [], hazards: [], boss: null, fx: [],
    script: [], next: 0, endT: 0, reward: 0,
  };
  G.best = G.n; G.base = { dmg: G.dmgMul, rate: G.rateMul };
  buildScript(G);
  return G;
}

function buildScript(G) {
  const L = G.level, S = G.script, parts = 6 + Math.min(5, Math.floor(L / 2));
  let d = 4;
  const at = (k, o = {}) => S.push({ d, k, ...o });
  at('gates', { first: true });
  d += 13;
  for (let i = 0; i < parts; i++) {
    const p = i / parts, size = Math.round((13 + Math.min(L, 40) * 1.7) * (.6 + p * 1.1));
    const mode = i === 0 ? 'wave' : i === 2 ? 'crate' : pick(['wave', 'wave', 'crate', 'rush', 'barrel']);
    const side = pick([-1, 1]);
    if (mode === 'wave') at('horde', { n: size, side: 0, brutes: L > 2 && Math.random() < .5 ? 1 + Math.floor(L / 8) : 0 });
    if (mode === 'rush') at('horde', { n: Math.round(size * .8), side, run: true });
    if (mode === 'crate') { at('crate', { side }); at('horde', { n: Math.round(size * .7), side: -side }); }
    if (mode === 'barrel') { at('barrel', { side }); at('horde', { n: Math.round(size * 1.25), side: 0 }); }
    d += 11;
    if (Math.random() < .5) at('item', { side: pick([-1, 1]) });
    d += 7;
    at('gates');
    d += 13;
  }
  G.length = d + 34;                              // le boss arrive ici
}

export const stats = G => {
  const w = WEAPONS[G.weapon];
  return { w, dmg: w.dmg * G.dmgMul, rate: w.rate * G.rateMul * (G.rage > 0 ? 2 : 1) };
};
export const power = n => n ** .8;            // rendement décroissant : ×2 soldats = ×1,74 dégâts
export const radius = G => .37 * Math.sqrt(Math.min(G.n, MAX_SHOWN)) + .25;
export const dps = G => { const s = stats(G); return s.dmg * s.rate * s.w.n * power(G.n); };

/* ---------- apparition des éléments ---------- */
function gate(G, side, kind, v) { return { side, x: side * ROAD / 2, z: SPAWN, kind, v, charge: 0, step: Math.max(1, Math.round(Math.abs(v || 0) / 9)), hot: 0 }; }

function spawnGates(G, first) {
  const L = G.level, base = 2 + Math.min(L, 30) * .22 + G.n * .07;
  const add = () => ['add', Math.max(2, Math.round(base * rnd(.8, 1.5)))];
  const sub = () => ['add', -Math.max(2, Math.round(base * rnd(.7, 1.3)))];
  const mul = () => ['mul', G.n < 8 && Math.random() < .3 ? 3 : 2];
  const gun = () => G.weapon < WEAPONS.length - 1 ? ['gun', G.weapon + 1] : ['dmg', 25];
  const buff = () => pick([['dmg', 20], ['rate', 20]]);
  let a, b;
  if (first) [a, b] = [add(), add()];
  else {
    const r = Math.random();
    if (r < .24) [a, b] = [add(), sub()];
    else if (r < .32) [a, b] = [mul(), add()];
    else if (r < .46) [a, b] = [gun(), add()];
    else if (r < .66) [a, b] = [buff(), add()];
    else if (r < .80) [a, b] = [sub(), ['div', 2]];
    else if (r < .94) [a, b] = [buff(), sub()];
    else [a, b] = [mul(), sub()];
  }
  if (Math.random() < .5) [a, b] = [b, a];
  const A = gate(G, -1, ...a), B = gate(G, 1, ...b);
  A.pair = B; B.pair = A;
  G.gates.push(A, B);
}

// Les hordes durcissent au fil du niveau, comme l'escouade grandit.
const hpNow = G => zombieHp(G.level) * (1 + 5.5 * Math.min(1, G.dist / G.length));

function zombie(G, type, x, z) {
  const T = ZOMBIES[type], hp = hpNow(G) * T.hp;
  G.zombies.push({ type, x: clamp(x, -ROAD + .4, ROAD - .4), z, off: rnd(-1.6, 1.6), hp, max: hp, v: T.v * rnd(.85, 1.2), r: T.r, flash: 0, ph: rnd(0, 6.28) });
}

function spawnHorde(G, e) {
  const n = Math.min(e.n, 90);
  for (let i = 0; i < n; i++) {
    const x = e.side ? e.side * rnd(.4, ROAD - .4) : rnd(-ROAD + .4, ROAD - .4);
    const run = e.run || (G.level > 3 && Math.random() < .12);
    zombie(G, run ? 'runner' : 'walker', x, SPAWN - rnd(0, 3 + n * (e.side ? .16 : .09)) - (e.run ? 10 : 0));
  }
  for (let i = 0; i < (e.brutes || 0); i++) zombie(G, 'brute', rnd(-3, 3), SPAWN - rnd(2, 6));
}

function spawn(G, e) {
  if (e.k === 'gates') spawnGates(G, e.first);
  if (e.k === 'horde') spawnHorde(G, e);
  if (e.k === 'crate') {
    // PV proportionnels à la puissance actuelle : la caisse cède si on lui consacre 2 à 3 s de tir
    const hp = Math.max(8, Math.round(dps(G) * rnd(1.5, 2.3)));
    const gun = G.weapon < WEAPONS.length - 1 && Math.random() < .8;
    G.crates.push({ side: e.side, x: e.side * ROAD / 2, z: SPAWN, hp, max: hp, flash: 0, gun: gun ? Math.min(WEAPONS.length - 1, G.weapon + 1) : -1, n: Math.round(5 + G.level * .3 + G.n * .15) });
  }
  if (e.k === 'barrel') for (let i = 0; i < 2; i++) G.barrels.push({ x: (i ? -1 : 1) * e.side * rnd(1, 3.4), z: SPAWN - 2 - i * 4, hp: hpNow(G) * 3, flash: 0 });
  if (e.k === 'item') G.items.push({ x: e.side * ROAD / 2, z: SPAWN, kind: pick(['rage', 'rage', 'shield', 'shield', 'strike', 'cash']) });
}

/* ---------- dégâts ---------- */
function killZombie(G, z, how) {
  if (z.dead) return;
  z.dead = true; G.kills++;
  G.coins += ZOMBIES[z.type].coin * G.loot * (1 + G.level * .06);
  G.fx.push({ k: 'zdie', x: z.x, z: z.z, type: z.type, ph: z.ph, big: z.type === 'brute', how });
}
function hurt(G, o, d) { o.hp -= d; o.flash = 1; }

export function lose(G, k, x, z) {
  if (G.shield > 0) { G.fx.push({ k: 'block', x, z }); return; }
  let lost = 0;
  for (let i = 0; i < k; i++) if (Math.random() >= G.armor) lost++;
  lost = Math.min(lost, G.n);
  if (!lost) { G.fx.push({ k: 'block', x, z }); return; }
  G.n -= lost;
  G.fx.push({ k: 'sdie', x, z, n: lost });
  if (G.n <= 0) { G.n = 0; G.phase = 'lost'; G.endT = 0; G.fx.push({ k: 'lost' }); }
}

function boom(G, x, z, r, d) {
  G.fx.push({ k: 'boom', x, z, r });
  for (const o of G.zombies) if (!o.dead && (o.x - x) ** 2 + (o.z - z) ** 2 < (r + o.r) ** 2) { hurt(G, o, d); if (o.hp <= 0) killZombie(G, o, 'boom'); }
  if (G.boss && (G.boss.x - x) ** 2 + (G.boss.z - z) ** 2 < (r + G.boss.r) ** 2) hurt(G, G.boss, d);
}
function explodeBarrel(G, b) {
  if (b.dead) return;
  b.dead = true; boom(G, b.x, b.z, 3.6, hpNow(G) * 7);
}

export function strike(G) {
  if (G.strikes <= 0 || G.strikeCd > 0 || (G.phase !== 'run' && G.phase !== 'boss')) return false;
  G.strikes--; G.strikeCd = 1.6;
  for (let i = 0; i < 7; i++) G.hazards.push({ k: 'bomb', x: (i % 2 ? 1 : -1) * rnd(.6, 3.4), z: -6 - i * 3.6, t: .35 + i * .13, r: 3.2 });
  G.fx.push({ k: 'strike' });
  return true;
}

function setCount(G, n) {
  const old = G.n; G.n = clamp(Math.round(n), 0, MAX_SQUAD); G.best = Math.max(G.best, G.n);
  if (G.n <= 0) { G.phase = 'lost'; G.endT = 0; G.fx.push({ k: 'lost' }); }
  return G.n - old;
}
export const gateGood = g => g.kind === 'add' ? g.v >= 0 : g.kind !== 'div';
export const gateText = g => ({
  add: [(g.v >= 0 ? '+' : '−') + Math.abs(g.v), 'soldats'], mul: ['×' + g.v, 'soldats'], div: ['÷' + g.v, 'soldats'],
  dmg: ['+' + g.v + '%', 'dégâts'], rate: ['+' + g.v + '%', 'cadence'], gun: ['', WEAPONS[g.v]?.name],
}[g.kind]);

function takeGate(G, g) {
  let d = 0;
  if (g.kind === 'add') d = setCount(G, G.n + g.v);
  if (g.kind === 'mul') d = setCount(G, G.n * g.v);
  if (g.kind === 'div') d = setCount(G, Math.ceil(G.n / g.v));
  if (g.kind === 'gun') G.weapon = Math.max(G.weapon, g.v);
  if (g.kind === 'dmg') G.dmgMul *= 1 + g.v / 100;
  if (g.kind === 'rate') G.rateMul *= 1 + g.v / 100;
  G.fx.push({ k: 'gate', good: gateGood(g), text: gateText(g).join(' ').trim(), gun: g.kind === 'gun', d, kind: g.kind, v: g.v, x: g.x });
}

/* ---------- boss ---------- */
function spawnBoss(G) {
  const B = bossFor(G.level), hp = bossHp(G.level);
  G.phase = 'boss';
  G.boss = { ...B, big: isBig(G.level), x: 0, z: -40, home: -15, hp, max: hp, r: isBig(G.level) ? 2.1 : 1.7, t: 0, cd: 2.4, flash: 0, act: null, swing: 0 };
  G.fx.push({ k: 'boss' });
}
function stepBoss(G, dt) {
  const b = G.boss; b.t += dt; b.flash = Math.max(0, b.flash - dt * 8); b.swing = Math.max(0, b.swing - dt * 2);
  const mad = b.t > 38, laneOf = x => x < 0 ? -1 : 1;
  if (b.act) {                                    // charge du Boucher
    const a = b.act; a.t += dt;
    if (a.t < a.wait) b.x += (a.x - b.x) * Math.min(1, dt * 5);
    else if (!a.back) {
      b.z += 24 * dt;
      if (!a.hit && b.z > -1.5 && Math.abs(G.x - b.x) < 2.1) { a.hit = true; lose(G, 2 + Math.ceil(G.n * .28), G.x, 0); G.fx.push({ k: 'slam', x: b.x, z: 0 }); }
      if (b.z > 5) a.back = true;
    } else { b.z -= 13 * dt; if (b.z <= b.home) { b.z = b.home; b.act = null; } }
    return;
  }
  const home = mad ? Math.min(-4, b.home + (b.t - 38) * .8) : b.home;
  if (b.z < home) { b.z = Math.min(home, b.z + (b.z < -20 ? 9 : 3) * dt); if (b.z < b.home) return; }
  b.x += (Math.sin(b.t * .7) * 2 - b.x) * dt * 1.5;
  b.cd -= dt;
  if (b.cd > 0) return;
  const quick = mad ? .55 : 1; b.cd = (b.big ? 2.7 : 3.2) * quick; b.swing = 1;
  const slam = side => G.hazards.push({ k: 'lane', side, t: 1.15 });
  if (b.id === 'colosse') { slam(laneOf(G.x)); if (Math.random() < .4) for (let i = 0; i < 4 + G.level / 3; i++) zombie(G, 'walker', rnd(-4, 4), b.z - rnd(0, 3)); }
  if (b.id === 'cracheuse') for (let i = 0; i < (b.big ? 5 : 3); i++) G.hazards.push({ k: 'acid', x: clamp(G.x + (i ? rnd(-3.2, 3.2) : 0), -3.6, 3.6), z: rnd(-1, 1), t: 1.05 + i * .28, t0: 1.05 + i * .28, r: 1.5, from: [b.x, b.z] });
  if (b.id === 'boucher') { b.act = { x: laneOf(G.x) * ROAD / 2, wait: 1.1, t: 0 }; G.hazards.push({ k: 'lane', side: laneOf(G.x), t: 1.1, soft: true }); b.cd = 1.8 * quick; }
  if (b.id === 'reine') {
    for (let i = 0; i < 5 + G.level * .5; i++) zombie(G, Math.random() < .35 ? 'runner' : 'walker', rnd(-4, 4), b.z - rnd(0, 4));
    if (Math.random() < .5) slam(laneOf(G.x));
  }
}

function stepHazards(G, dt) {
  for (const h of G.hazards) {
    h.t -= dt; if (h.t > 0) continue;
    h.dead = true;
    if (h.k === 'bomb') { boom(G, h.x, h.z, h.r, dps(G) * .5 + hpNow(G) * 4); for (const b of G.barrels) if (Math.hypot(b.x - h.x, b.z - h.z) < h.r) explodeBarrel(G, b); }
    if (h.soft) continue;
    if (h.k === 'lane') { G.fx.push({ k: 'slam', x: h.side * ROAD / 2, z: -1 }); if (G.x * h.side >= 0) lose(G, 2 + Math.ceil(G.n * .24), G.x, 0); }
    if (h.k === 'acid') { G.fx.push({ k: 'splat', x: h.x, z: h.z }); if (Math.hypot(h.x - G.x, h.z) < h.r + radius(G) * .4) lose(G, 1 + Math.ceil(G.n * .13), h.x, h.z); }
  }
}

/* ---------- tir ---------- */
function shoot(G, dt) {
  G.cd -= dt;
  if (G.cd > 0) return;
  const { w, dmg, rate } = stats(G), shown = Math.min(G.n, MAX_SHOWN), guns = Math.min(shown, 26);
  // Les soldats tirent en deux groupes alternés ; au-delà de 26 tireurs, chaque balle porte plus de dégâts.
  G.cd += 1 / rate / 2; if (G.cd < 0) G.cd = 0;
  G.half = !G.half;
  const mult = power(G.n) / guns;
  for (let i = G.half && guns > 1 ? 1 : 0; i < guns; i += guns > 1 ? 2 : 1) {
    if (guns === 1 && G.half) break;
    const at = Math.floor(i * shown / guns), sx = SX[at], sz = SZ[at];
    for (let j = 0; j < w.n; j++) {
      const a = rnd(-w.spread, w.spread) + (w.n > 1 ? (j - (w.n - 1) / 2) * .055 : 0);
      const b = spare.pop() || { x: 0, z: 0, vx: 0, vz: 0, dmg: 0, left: 0, pierce: 0, splash: 0, last: null, dead: false };
      b.x = clamp(G.x + sx, -ROAD + .2, ROAD - .2); b.z = sz - .7; b.vx = Math.sin(a) * w.speed; b.vz = -Math.cos(a) * w.speed; b.dmg = dmg * mult; b.left = w.range; b.pierce = w.pierce || 0; b.splash = w.splash || 0; b.last = null; b.dead = false; G.bullets.push(b);
    }
  }
  G.fx.push({ k: 'shot', w: G.weapon });
}

function stepBullets(G, dt) {
  for (let i = 0; i < 40; i++) grid[i].length = 0;
  for (const z of G.zombies) { const k = Math.floor(z.z) + 36; if (k >= 0 && k < 40) grid[k].push(z); }
  const full = Math.max(1, dps(G));
  for (const b of G.bullets) {
    const pz = b.z;
    b.x += b.vx * dt; b.z += b.vz * dt; b.left -= Math.abs(b.vz) * dt;
    if (b.left <= 0 || Math.abs(b.x) > ROAD + .6) { b.dead = true; continue; }
    for (const g of G.gates) if (g.kind === 'add' && !g.dead && b.z <= g.z && pz > g.z - SPEED * dt && b.x * g.side > .15) {
      g.charge += b.dmg / full; g.hot = 1;
      while (g.charge > .3) { g.charge -= .3; if (g.up === undefined) g.up = 0; if (g.up < 9) { g.up++; g.v += g.step; if (!g.v) g.v = g.step; g.dirty = true; } }
    }
    let hit = null;
    for (const c of G.crates) if (!c.dead && Math.abs(b.x - c.x) < 1.5 && Math.abs(b.z - c.z) < .9) { hit = c; break; }
    if (!hit) for (const c of G.barrels) if (!c.dead && Math.abs(b.x - c.x) < .6 && Math.abs(b.z - c.z) < .7) { hit = c; break; }
    if (!hit && G.boss && Math.abs(b.x - G.boss.x) < G.boss.r && Math.abs(b.z - G.boss.z) < G.boss.r * .7) hit = G.boss;
    if (hit) {
      b.dead = true; hurt(G, hit, b.dmg);
      if (b.splash) boom(G, b.x, b.z, b.splash, b.dmg * .5); else G.fx.push({ k: 'hit', x: b.x, z: b.z });
      continue;
    }
    const k = Math.floor(b.z);
    scan: for (let q = k - 1; q <= k + 1; q++) for (const z of grid[q + 36] || NONE) {
      if (z.dead || z === b.last || Math.abs(z.x - b.x) > z.r || Math.abs(z.z - b.z) > z.r + .3) continue;
      if (b.splash) { b.dead = true; boom(G, b.x, b.z, b.splash, b.dmg); }
      else { hurt(G, z, b.dmg); if (z.hp <= 0) killZombie(G, z); if (b.pierce-- > 0) b.last = z; else b.dead = true; }
      break scan;
    }
  }
}

/* ---------- un pas de simulation ---------- */
export function step(G, dt) {
  G.t += dt;
  if (G.phase === 'won' || G.phase === 'lost') {
    G.endT += dt;
    for (const z of G.zombies) z.z += z.v * dt * .5;
    stepHazards(G, 0); return;
  }
  const lim = ROAD - Math.min(radius(G) * .85, 2.2);
  G.x += clamp(clamp(G.tx, -lim, lim) - G.x, -17 * dt, 17 * dt);
  G.rage = Math.max(0, G.rage - dt); G.shield = Math.max(0, G.shield - dt); G.strikeCd = Math.max(0, G.strikeCd - dt);
  const v = G.phase === 'run' ? SPEED : 0;
  G.dist += v * dt;
  while (G.next < G.script.length && G.script[G.next].d <= G.dist) spawn(G, G.script[G.next++]);
  if (G.phase === 'run' && G.dist >= G.length && !G.gates.length) spawnBoss(G);

  shoot(G, dt); stepBullets(G, dt);

  const R = radius(G), rx = R * .85 + .3, rz = R * 1.1 + .3;
  for (const z of G.zombies) {
    if (z.dead) continue;
    z.flash = Math.max(0, z.flash - dt * 8);
    z.z += (v + z.v + (G.phase === 'boss' ? 2.2 : 0)) * dt;
    if (z.z > -20 && z.z < 1) z.x += clamp(G.x + z.off * Math.min(1, -z.z / 8 + .2) - z.x, -1, 1) * dt * (z.type === 'runner' ? 2.4 : 1.7);
    if (z.z > -rz - 1 && ((z.x - G.x) / (rx + z.r * .4)) ** 2 + (z.z / (rz + z.r * .4)) ** 2 < 1) { killZombie(G, z, 'melee'); lose(G, ZOMBIES[z.type].hit, z.x, z.z); if (G.phase === 'lost') return; }
    else if (z.z > 9) z.dead = true;
  }
  for (const g of G.gates) {
    g.z += v * dt; g.hot = Math.max(0, g.hot - dt * 6);
    if (!g.used && g.z >= 0) { g.used = g.pair.used = true; takeGate(G, (G.x < 0) === (g.side < 0) ? g : g.pair); (G.x < 0) === (g.side < 0) ? g.taken = true : g.pair.taken = true; if (G.phase === 'lost') return; }
    if (g.z > 9) g.dead = true;
  }
  for (const c of G.crates) {
    c.z += v * dt; c.flash = Math.max(0, c.flash - dt * 8);
    if (c.hp <= 0 && !c.dead) {
      c.dead = true;
      if (c.gun >= 0) { const up = c.gun > G.weapon; G.weapon = Math.max(G.weapon, c.gun); if (!up) G.dmgMul *= 1.15; G.fx.push({ k: 'loot', x: c.x, z: c.z, gun: up, w: G.weapon, text: up ? WEAPONS[c.gun].name : '+15% dégâts' }); }
      else { setCount(G, G.n + c.n); G.fx.push({ k: 'loot', x: c.x, z: c.z, n: c.n, text: `+${c.n} soldats` }); }
    } else if (!c.dead && c.z > -R - .8 && c.z < 1) {
      if (Math.abs(G.x - c.x) < 1.5 + rx * .6) { c.dead = true; G.fx.push({ k: 'crash', x: c.x, z: c.z }); lose(G, 2 + Math.ceil(G.n * .2), c.x, c.z); if (G.phase === 'lost') return; }
    } else if (c.z > 9) c.dead = true;
  }
  for (const b of G.barrels) { b.z += v * dt; b.flash = Math.max(0, b.flash - dt * 8); if (b.hp <= 0) explodeBarrel(G, b); if (b.z > 9) b.dead = true; }
  for (const i of G.items) {
    i.z += v * dt;
    if (Math.abs(i.x - G.x) < rx + .8 && Math.abs(i.z) < rz + .3) {
      i.dead = true; let text;
      if (i.kind === 'rage') { G.rage = 7; text = 'Rage : cadence ×2'; }
      if (i.kind === 'shield') { G.shield = 6; text = 'Bouclier'; }
      if (i.kind === 'strike') { G.strikes++; text = '+1 frappe'; }
      if (i.kind === 'cash') { const c = 25 + 8 * G.level; G.coins += c * G.loot; text = 'Magot'; }
      G.fx.push({ k: 'item', kind: i.kind, text, x: i.x });
    } else if (i.z > 9) i.dead = true;
  }
  if (G.boss) {
    if (G.boss.hp > 0) stepBoss(G, dt);
    if (G.phase === 'lost') return;
    if (G.boss.hp <= 0) {
      G.phase = 'won'; G.endT = 0; G.fx.push({ k: 'bossdie', id: G.boss.id, big: G.boss.big, x: G.boss.x, z: G.boss.z });
      for (const z of G.zombies) killZombie(G, z, 'boom');
      G.boss = null; G.hazards = []; G.reward = Math.round(levelReward(G.level) * G.loot);
    }
  }
  stepHazards(G, dt);
  compact(G.zombies); compact(G.bullets, spare); compact(G.gates); compact(G.crates); compact(G.barrels); compact(G.items); compact(G.hazards);
}
