// Les règles, sans affichage. s : mètres le long de la route, x : côté. L'équipe avance seule, le joueur la déplace.
import * as D from './data.js';
const { ROAD, SLOTS, NAINS, ARMES } = D, R = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v, pick = a => a[Math.floor(R() * a.length)], rnd = (a, b) => a + R() * (b - a);
export const LIFE = 6;                                                 // paliers du décor qui se lève

/** Santé et dégâts d'un campeur, hors de la route. */
export function stats(id, { lv = 1, stars = 0 } = {}, camp = {}) {
  const h = D.hero(id), r = D.ROLES[h.role], m = D.LV ** (lv - 1) * D.starMul(stars);
  return { hp: r.hp * m * (1 + .04 * Math.max(0, (camp.infirmerie || 1) - 1)), atk: r.atk * m * (1 + .04 * Math.max(0, (camp.atelier || 1) - 1)) };
}
export const familles = team => { const c = {}; for (const id of team) if (id) c[D.hero(id).fam] = (c[D.hero(id).fam] || 0) + 1; return D.bonusFamille(Math.max(0, ...Object.values(c))); };
/** Force affichée d'une équipe ; fam : famille des nains de l'étape. */
export function power(team, heroes, camp, fam) {
  const b = 1 + familles(team); let p = 0;
  for (const id of team) { if (!id) continue; const h = D.hero(id), r = D.ROLES[h.role], s = stats(id, heroes[id], camp), k = D.FAMILLES[h.fam].bat === fam ? 1.2 : 1; p += (s.atk * r.rate * r.n * (r.pierce ? 1.3 : 1) * 2.4 + s.hp * .28) * b * k; }
  return Math.round(p);
}
export const advised = L => Math.round((L < 3 ? 250 + 70 * (L - 1) : 430) * 1.07 ** (L - 1) * (1 + .7 * Math.min(1, Math.max(0, L - 6) / 36)));

/* ---------- la route ---------- */
const num = (stat, L, p) => { const base = { dmg: [6, 34], rate: [4, 24], hp: [10, 48] }[stat], neg = R() < .28 && p > .15; return { k: 'n', stat, v: neg ? -Math.round(rnd(4, 14)) : base[0], max: base[1] }; };
function supply(L, p, not) {
  const list = [() => num('dmg', L, p), () => num('dmg', L, p), () => num('rate', L, p), () => num('hp', L, p), () => ({ k: 'shot' }), () => ({ k: 'pierce' }), () => ({ k: 'shield' }), () => ({ k: 'ult' })]; let g; do g = pick(list)(); while (not && g.k === not.k && g.stat === not.stat); return g;
}
export function build(L) {
  const len = D.length(L), E = [], hard = Math.min(1, L / 40), wave = (s, n, mix = {}) => E.push({ k: 'wave', s, n: Math.round(n), ...mix }), P = s => s / len;
  const gates = (s, risk) => { let a = supply(L, P(s)), b = supply(L, P(s), a); if (risk === 'pari') b = { k: 'horde', n: Math.round(22 + 22 * hard + 14 * P(s)) }; if (risk === 'mystere') b = { k: 'mystere', horde: R() < .4, n: Math.round(18 + 20 * hard) }; if (R() < .5) [a, b] = [b, a]; E.push({ k: 'gate', s, a, b }); };
  const barrels = (s, first) => { const u = D.unit(L, P(s)), n = first ? 2 : R() < .5 ? 3 : 2, xs = n === 2 ? [-2.4, 2.4] : [-3.2, 0, 3.2], items = ['arme', ...[pick(['pieces', 'soin']), pick(['pieces', 'soin', 'pieces', 'ticket'])]].slice(0, n).sort(() => R() - .5); xs.forEach((x, i) => { const it = items[i], hp = u * (it === 'arme' ? first ? 60 : 210 : it === 'ticket' ? 260 : 75); E.push({ k: 'barrel', s: s + rnd(-1, 1), x, item: it, hp, max: hp }); }); };
  const barrier = s => { const u = D.unit(L, P(s)), hp = [110, 190, 290].sort(() => R() - .5); E.push({ k: 'barrier', s, parts: hp.map(h => ({ hp: h * u, max: h * u })) }); wave(s + 12, 14 + 14 * hard); wave(s + 26, 10 + 12 * hard, { fast: .4 }); };
  let s = 30; wave(s, 7 + 6 * hard); s += 24; gates(s); s += 22; barrels(s, true); s += 24;
  const bag = ['wave', 'barrels', 'gates', 'barrier', 'elite', 'wave', 'gates', 'barrels']; if (D.has(L, 'pari')) bag.splice(2, 0, 'pari'); if (D.has(L, 'fleche')) bag.splice(4, 0, 'fleche'); if (D.has(L, 'mystere')) bag.splice(7, 0, 'mystere');
  const cut = Math.floor(R() * 3); bag.push(...bag.splice(0, cut)); let i = 0;
  while (s < len - 58) {
    const k = bag[i++ % bag.length], p = P(s);
    if (k === 'wave') { wave(s, 16 + 24 * p + 26 * hard, { fast: D.has(L, 'patin') ? .25 : 0, boom: D.has(L, 'bombe') ? .12 : 0 }); if (D.has(L, 'lanceur')) E.push({ k: 'wave', s: s + 6, n: 1 + Math.round(hard), type: 'lanceur' }); s += 25; }
    if (k === 'elite') { E.push({ k: 'wave', s: s + 4, n: 1 + Math.floor(L / 25 + p), type: 'gros' }); wave(s, 8 + 14 * hard); s += 28; }
    if (k === 'gates') { wave(s - 9, 5 + 8 * hard); gates(s); s += 20; }
    if (k === 'pari' || k === 'mystere') { gates(s, k); s += k === 'pari' ? 40 : 36; }
    if (k === 'barrels') { barrels(s); wave(s + 9, 7 + 9 * hard); s += 27; }
    if (k === 'barrier') { barrier(s); s += 40; }
    if (k === 'fleche') { const x = pick([-2.6, 2.6]); E.push({ k: 'arrow', s, x }); const w = rnd(0, 6); for (let j = 0; j < 16; j++) E.push({ k: 'coin', s: s + 6 + j * 2.4, x: Math.sin(j * .42 + w) * 3 }); wave(s + 14, 12 + 12 * hard, { deep: 26 }); s += 48; }
  }
  E.push({ k: 'gate', s: len - 32, a: { k: 'n', stat: 'hp', v: 22, max: 55 }, b: R() < .5 ? num('dmg', L, 0) : { k: 'shot' } });
  if (R() < .5) { const g = E.at(-1); [g.a, g.b] = [g.b, g.a]; }
  return E.sort((a, b) => a.s - b.s);
}

export function newRun({ L = 1, team, heroes, camp = {} }) {
  const fam = D.familleFor(L), bonus = 1 + familles(team);
  const H = team.map((id, i) => { if (!id) return null; const h = D.hero(id), r = D.ROLES[h.role], s = stats(id, heroes[id], camp), adv = D.FAMILLES[h.fam].bat === fam, hp = s.hp * bonus; return { id, slot: i, role: h.role, r, u: h.ult, hp, max: hp, atk: s.atk * bonus * (adv ? 1.2 : 1), ward: adv ? .8 : 1, cool: R() * .4, ult: .35, need: h.role === 'soutien' ? 19 : 16, rafale: 0, dx: SLOTS[i][0], dz: SLOTS[i][1], aim: 0, kick: 0, hurt: 0, down: false, did: 0 }; }).filter(Boolean);
  return { L, fam, len: D.length(L), d: 0, x: 0, y: 0, v: D.SPEED, tx: 0, ty: 0, t: 0, phase: 'run', endT: 0, H, road: build(L), at: 0, nains: [], shots: [], gates: [], barrels: [], barriers: [], arrows: [], coins: [], zones: [], rollers: [], boss: null,
    arme: Math.min(2, Math.floor((camp.atelier || 1) / 18)), dmg: 1, rate: 1, shot: 0, pierce: 0, shield: 0, fanfare: 0, frost: 0, rush: 0, blocked: false, level: 0, streak: 0, kills: 0, pieces: 0, tickets: 0, lost: 0, horde: null, auto: false, fx: [], uid: 1 };
}
const say = (G, k, o) => G.fx.push({ k, ...o });
const cheer = G => { if (G.level < LIFE) { G.level++; say(G, 'cheer', { up: true, l: G.level }); } else say(G, 'cheer', { l: G.level }); };
const unit = G => D.unit(G.L, Math.min(1, G.d / G.len));

function spawn(G, type, x, s) { if (G.nains.length > 190) return; const T = NAINS[type], u = unit(G); G.nains.push({ id: G.uid++, k: type, x: clamp(x, -ROAD + .3, ROAD - .3), s, hp: T.hp * u, max: T.hp * u, r: T.r, ph: R() * 6, w: R(), stun: 0, hit: 0, bite: 0, cool: 1 + R() * 2, t: 0 }); }
function troop(G, e, s = e.s, tag) { const n = e.n, cols = Math.min(9, 4 + Math.ceil(n / 9)), deep = e.deep || 0, from = G.nains.length; for (let i = 0; i < n; i++) { const type = e.type || (R() < (e.fast || 0) ? 'patin' : R() < (e.boom || 0) ? 'bombe' : 'nain'), row = Math.floor(i / cols), c = i % cols; spawn(G, type, e.type ? (n === 1 ? rnd(-2, 2) : -2.6 + 5.2 * i / (n - 1)) : (c - (cols - 1) / 2) * (8 / cols) + rnd(-.35, .35), s + (deep ? R() * deep : row * 1.15) + rnd(-.3, .3)); } if (tag) for (let i = from; i < G.nains.length; i++) G.nains[i].horde = tag; }

function kill(G, n, i) {
  const T = NAINS[n.k]; n.dead = true; G.kills++; G.pieces += T.coin * D.coinValue(G.L); say(G, 'break', { x: n.x, s: n.s, n }); for (const h of G.H) if (!h.down) h.ult = Math.min(1, h.ult + (n.k === 'gros' ? .05 : .005));
  if (T.boom) { say(G, 'boom', { x: n.x, s: n.s, r: T.boom }); splash(G, n.x, n.s, T.boom, 60 * unit(G)); }
}
function wound(G, n, dmg, by) { if (n.dead) return; n.hp -= dmg; n.hit = 1; if (by) by.did += dmg; if (n.hp <= 0) kill(G, n); }
function splash(G, x, s, r, dmg, by) {
  for (const n of G.nains) if (!n.dead && (n.x - x) ** 2 + (n.s - s) ** 2 < (r + n.r) ** 2) wound(G, n, dmg, by);
  for (const b of G.barrels) if (!b.done && (b.x - x) ** 2 + (b.s - s) ** 2 < (r + .8) ** 2) crack(G, b, dmg * .6);
  const B = G.boss; if (B && !B.dead && (B.x - x) ** 2 + (B.s - s) ** 2 < (r + B.r) ** 2) sting(G, dmg, by);
}
function sting(G, dmg, by) { const B = G.boss; if (!B || B.dead || B.intro > 0) return; B.hp -= dmg; B.hit = 1; if (by) by.did += dmg; if (B.hp <= 0) { B.dead = true; B.hp = 0; G.phase = 'won'; G.endT = 0; G.zones.length = 0; for (const n of G.nains) if (!n.dead) { n.dead = true; say(G, 'break', { x: n.x, s: n.s, n }); } G.level = LIFE; say(G, 'cheer', { up: true, l: LIFE }); say(G, 'bossdown', { x: B.x, s: B.s }); } }
function crack(G, b, dmg) { if (b.done) return; b.hp -= dmg; b.hit = 1; if (b.hp <= 0) { b.done = true; loot(G, b); } }
function loot(G, b) {
  say(G, 'open', { x: b.x, s: b.s, item: b.item }); cheer(G);
  if (b.item === 'arme') { if (G.arme < ARMES.length - 1) { G.arme++; say(G, 'arme', { a: G.arme }); } else { G.dmg += .25; say(G, 'gain', { text: 'Dégâts +25 %' }); } }
  if (b.item === 'pieces') { const n = Math.round(14 * D.GROW ** (G.L - 1)); G.pieces += n; say(G, 'gain', { text: `+${n.toLocaleString('fr-FR')} pièces`, coin: true }); } if (b.item === 'soin') heal(G, .22);
  if (b.item === 'ticket') { G.tickets++; say(G, 'gain', { text: 'Carte de téléphone' }); }
}
function heal(G, k) { for (const h of G.H) if (!h.down) h.hp = Math.min(h.max, h.hp + h.max * k); say(G, 'heal', {}); }
function harm(G, h, dmg) {
  if (h.down || G.phase !== 'run' && G.phase !== 'boss') return; if (G.shield > 0 || G.rush > 0) { say(G, 'parry', { h }); return; } dmg *= h.ward; h.hp -= dmg; h.hurt = 1; G.streak = 0; say(G, 'hurt', { h, dmg });
  if (h.hp <= 0) { h.hp = 0; h.down = true; h.rafale = 0; say(G, 'down', { h }); if (G.level > 0) { G.level--; say(G, 'fold', { l: G.level }); } if (G.H.every(q => q.down)) { G.phase = 'lost'; G.endT = 0; say(G, 'lost', {}); } }
}
const place = (G, h) => [G.x + h.dx, G.d + G.y + h.dz];

/* ---------- portails ---------- */
export const label = g => g.k === 'n' ? { t: `${g.v > 0 ? '+' : g.v < 0 ? '−' : ''}${Math.abs(Math.floor(g.v))} %`, u: { dmg: 'dégâts', rate: 'cadence', hp: 'santé' }[g.stat], good: g.v >= 0 } : { shot: { t: '+1', u: 'tir', good: true }, pierce: { t: 'Perce', u: '+1 nain', good: true }, shield: { t: 'Bouée', u: '6 secondes', good: true }, ult: { t: 'Spécial', u: 'rechargé', good: true }, horde: { t: `×${g.n}`, u: 'nuée', good: false, bet: true }, mystere: { t: '?', u: 'surprise', bet: true } }[g.k];
function pass(G, g) {
  const c = G.x < 0 ? g.a : g.b; let good = true; const gain = t => say(G, 'gain', { text: t });
  if (c.k === 'n') { const v = Math.floor(c.v); good = v >= 0; const t = `${v >= 0 ? '+' : '−'}${Math.abs(v)} %`; if (c.stat === 'dmg') G.dmg = Math.max(.4, G.dmg + v / 100), gain('Dégâts ' + t); if (c.stat === 'rate') G.rate = Math.max(.5, G.rate + v / 100), gain('Cadence ' + t); if (c.stat === 'hp') { if (v >= 0) heal(G, v / 100); else for (const h of G.H) if (!h.down) h.hp = Math.max(1, h.hp * (1 + v / 100)); gain('Santé ' + t); } }
  if (c.k === 'shot') G.shot++, gain('Un tir de plus'); if (c.k === 'pierce') G.pierce++, gain('Les tirs percent'); if (c.k === 'shield') G.shield = 6, gain('Bouée de protection'); if (c.k === 'ult') { for (const h of G.H) if (!h.down) h.ult = 1; gain('Coups spéciaux prêts'); }
  if (c.k === 'horde' || (c.k === 'mystere' && c.horde)) { good = false; const tag = G.uid++; troop(G, { n: c.n, fast: D.has(G.L, 'patin') ? .2 : 0, boom: .08 }, G.d + 27, tag); G.horde = { tag, n: c.n }; say(G, 'horde', { n: c.n }); }
  else if (c.k === 'mystere') { G.dmg += .3; G.shot++; gain('Jackpot : dégâts +30 %, un tir de plus'); }
  g.done = c === g.a ? 'a' : 'b'; say(G, 'gate', { good, x: G.x, s: g.s }); if (good) cheer(G);
}

/* ---------- coups spéciaux ---------- */
const foes = G => G.nains.filter(n => !n.dead && n.s > G.d - 2 && n.s < G.d + 32).sort((a, b) => a.s - b.s);
const lob = (G, h, x, s, r, dmg, wait, look) => G.zones.push({ k: 'bomb', x, s, r, t: 0, warn: wait, dmg, by: h, look });
export function ult(G, i) {
  const h = G.H[i]; if (!h || h.down || h.ult < 1 || !['run', 'boss'].includes(G.phase)) return false; h.ult = 0; const { k, p, n, r } = h.u, a = h.atk * G.dmg * ARMES[G.arme].dmg, F = foes(G), B = G.boss && !G.boss.dead && G.boss.intro <= 0 ? G.boss : null; say(G, 'ult', { h, u: k });
  if (k === 'soin') { const ko = G.H.find(q => q.down); if (ko) { ko.down = false; ko.hp = ko.max * .3; say(G, 'up', { h: ko }); } heal(G, p); }
  if (k === 'bouclier') G.shield = Math.max(G.shield, p); if (k === 'fanfare') G.fanfare = p; if (k === 'rafale') h.rafale = p;
  if (k === 'gel') { G.frost = p; for (const q of F) q.stun = Math.max(q.stun, p); if (B) B.stun = p * .55; }
  if (k === 'souffle') { for (const q of F) if (q.s < G.d + 20) { q.stun = Math.max(q.stun, 1.3); q.push = 13; wound(G, q, a * p, h); } if (B) { sting(G, a * p * 2, h); B.stun = Math.max(B.stun, .8); } }
  if (k === 'rouleau') G.rollers.push({ x: G.x, s: G.d + 2, v: 17, w: 3, dmg: a * p, by: h, t: 0, look: h.id, hit: new Set() });
  if (k === 'salve') for (let j = 0; j < n; j++) { const q = F.length ? F[j % F.length] : B, [x, s] = place(G, h); G.shots.push({ x, s: s + .5, vx: rnd(-7, 7), vs: 14 + R() * 8, dmg: a * p, by: h, pierce: 0, splash: 0, life: 1.8, home: q || null, look: h.id, big: true }); }
  if (k === 'bombe') { const T = [...F].sort((q, w) => w.hp - q.hp); for (let j = 0; j < n; j++) { const q = B && (n === 1 || j % 2 || !T.length) ? B : T.length ? T[n === 1 ? 0 : Math.floor(j * T.length / n)] : null; lob(G, h, q ? q.x : G.x + rnd(-2, 2), q ? q.s - (q === B || G.phase === 'boss' ? 0 : G.v * .3) : G.d + 12, r, a * p, .45 + j * .13, h.id); } }
  return true;
}

/* ---------- attaques des chefs : le sol rougit, puis le coup tombe ---------- */
const zone = (G, o) => G.zones.push({ t: 0, warn: 1.15, dmg: 90, ...o, boss: true });
const MOVES = {
  pilon(G, B) { const q = B.rage ? 3 : 2; for (let i = 0; i < q; i++) zone(G, { k: 'circle', x: G.x, s: G.d + G.y, r: 2.7, warn: 1.1 + i * .75, wait: i * .75, follow: true, dmg: 92 }); B.act = 'pilon'; return 2 + q * .6; },
  charge(G, B) { zone(G, { k: 'rect', x: G.x, s: G.d + 2, w: 1.75, l: 11, warn: 1.25, dmg: 125 }); B.act = 'charge'; B.goX = G.x; return 2.8; },
  rangs(G, B) { const gap = Math.floor(R() * 4), W = 11.6 / 4; for (let i = 0; i < 4; i++) if (i !== gap) zone(G, { k: 'rect', x: -5.8 + W * (i + .5), s: G.d + 2, w: W / 2 - .05, l: 11, warn: 1.45, dmg: 92 }); B.act = 'pilon'; return 2.5; },
  flaques(G, B) { for (let i = 0; i < 3 + (B.rage ? 1 : 0); i++) zone(G, { k: 'circle', x: i ? rnd(-4.4, 4.4) : G.x, s: i ? G.d + rnd(-3, 5) : G.d + G.y, r: 1.9, warn: 1.2, linger: 5.5, dmg: 55 }); B.act = 'lance'; return 2.4; },
  pluie(G, B) { for (let i = 0; i < (B.rage ? 10 : 7); i++) zone(G, { k: 'circle', x: i % 3 ? rnd(-5, 5) : clamp(G.x + rnd(-1.5, 1.5), -5, 5), s: i % 3 ? G.d + rnd(-4, 6) : G.d + G.y + rnd(-1, 1), r: 1.6, warn: 1.1 + i * .19, wait: i * .19, dmg: 75 }); B.act = 'lance'; return 3; },
  anneau(G, B) { const near = R() < .5; zone(G, near ? { k: 'ring', x: B.x, s: B.s, r: 9.2, r0: 0, warn: 1.5, dmg: 92 } : { k: 'ring', x: B.x, s: B.s, r: 24, r0: 9.4, warn: 1.5, dmg: 92 }); B.act = 'saut'; return 2.7; },
  souffle(G, B) { zone(G, { k: 'cone', x: B.x, s: B.s, a: Math.atan2(G.x - B.x, B.s - G.d - G.y), w: .3, r: 24, warn: 1.25, dmg: 90 }); if (B.rage) for (const e of [-1, 1]) zone(G, { k: 'cone', x: B.x, s: B.s, a: Math.atan2(G.x - B.x, B.s - G.d - G.y) + e * .75, w: .2, r: 24, warn: 1.25, dmg: 90 }); B.act = 'souffle'; return 2.4; },
  ailes(G, B) { zone(G, { k: 'cross', x: 0, s: G.d + .5, w: .85, r: 9, a: R() * 1.5, spin: (R() < .5 ? -1 : 1) * (B.rage ? .85 : .65), warn: 1.4, linger: 4.2, dmg: 55 }); B.act = 'souffle'; return 5.8; },
  appel(G, B) { troop(G, { n: Math.round(9 + 9 * Math.min(1, G.L / 40)), fast: D.has(G.L, 'patin') ? .25 : 0, boom: D.has(G.L, 'bombe') ? .15 : 0 }, B.s + 2); B.act = 'appel'; return 3.2; },
};
export function inside(z, x, s) {
  const dx = x - z.x, ds = s - z.s, r2 = dx * dx + ds * ds;
  if (z.k === 'circle' || z.k === 'bomb') return r2 < z.r * z.r; if (z.k === 'rect') return Math.abs(dx) < z.w && Math.abs(ds) < z.l; if (z.k === 'ring') return r2 < z.r * z.r && r2 > z.r0 * z.r0;
  if (z.k === 'cone') { const a = Math.atan2(dx, -ds) - z.a; return r2 < z.r * z.r && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < z.w; }
  if (z.k === 'cross') { const c = Math.cos(z.a), q = Math.sin(z.a), u = dx * c + ds * q, v = -dx * q + ds * c; return r2 < z.r * z.r && (Math.abs(u) < z.w || Math.abs(v) < z.w); } return false;
}
function boss(G, dt) {
  const B = G.boss; if (B.dead) return; B.t += dt; B.hit = Math.max(0, B.hit - dt * 6); if (B.intro > 0) { B.intro -= dt; if (B.intro <= 0) { say(G, 'go', {}); B.wait = .7; } return; }
  if (B.stun > 0) { B.stun -= dt; return; } if (!B.rage && B.hp < B.max * .4) { B.rage = true; say(G, 'rage', {}); }
  if (B.act === 'charge') { B.actT += dt; const u = B.actT, home = G.len + 12.5; B.s = u < 1.25 ? home + Math.sin(u * 30) * .06 : u < 1.7 ? home + (G.d - 5 - home) * ((u - 1.25) / .45) : u < 1.8 ? G.d - 5 : Math.min(home, home + (G.d - 5 - home) * (1 - (u - 1.8) / .8)); B.x += (B.goX - B.x) * Math.min(1, dt * 6); } else B.x += (Math.sin(B.t * .5) * 2.2 - B.x) * Math.min(1, dt * 1.2);
  if (B.act) { B.actT += B.act === 'charge' ? 0 : dt; if (B.actT > 2.7) { B.act = ''; B.s = G.len + 12.5; } }
  if ((B.wait -= dt) <= 0) { const m = B.moves[B.i++ % B.moves.length]; B.actT = 0; B.wait = MOVES[m](G, B) * (B.rage ? .8 : 1) * Math.max(.72, 1.12 - G.L * .008); say(G, 'move', { m }); }
}

/* ---------- un pas de temps ---------- */
export function step(G, dt) {
  G.t += dt; if (G.phase === 'won' || G.phase === 'lost') { G.endT += dt; bullets(G, dt); return; }
  const inBoss = G.phase === 'boss', lim = inBoss ? 5.2 : ROAD - 1.35, k = 1 - Math.exp(-dt * 20); G.tx = clamp(G.tx, -lim, lim); G.ty = inBoss ? clamp(G.ty, -4, 5) : 0; G.x += clamp((G.tx - G.x) * k, -15 * dt, 15 * dt); G.y += clamp((G.ty - G.y) * k, -15 * dt, 15 * dt);
  for (const q of ['shield', 'fanfare', 'frost', 'rush']) if (G[q] > 0) G[q] = Math.max(0, G[q] - dt);

  /* avancer, ou buter sur un barrage */
  G.blocked = false; if (!inBoss) {
    for (const b of G.barriers) { const p = b.parts[clamp(Math.floor((G.x + ROAD) / (2 * ROAD / 3)), 0, 2)]; if (!b.through && G.d + 1.9 > b.s && G.d < b.s) { if (p.hp > 0 && G.rush > 0) breakPart(G, b, p); if (p.hp > 0) G.blocked = true; else b.through = true; } }
    G.v += ((G.blocked ? 0 : G.rush > 0 ? D.RUSH : D.SPEED) - G.v) * Math.min(1, dt * (G.blocked ? 14 : 5)); G.d += G.v * dt;
    while (G.at < G.road.length && G.road[G.at].s < G.d + 62) { const e = G.road[G.at++]; if (e.k === 'wave') troop(G, e); if (e.k === 'gate') G.gates.push(e); if (e.k === 'barrel') G.barrels.push({ ...e, r: .8, hit: 0 }); if (e.k === 'barrier') G.barriers.push(e); if (e.k === 'arrow') G.arrows.push(e); if (e.k === 'coin') G.coins.push(e); }
    if (G.d >= G.len) { G.d = G.len; G.phase = 'boss'; G.v = 0; G.ty = 0; G.rush = 0; const b = D.bossFor(G.L), hp = D.bossHp(G.L), big = D.isBig(G.L); G.boss = { id: b.id, moves: b.moves, x: 0, s: G.len + 12.5, hp, max: hp, r: big ? 2.2 : 1.8, big, t: 0, i: 0, wait: 1, act: '', actT: 0, intro: 2.4, hit: 0, stun: 0 }; for (const n of G.nains) if (!n.dead && n.s < G.d + 9) wound(G, n, 1e12); say(G, 'boss', {}); }
  } else boss(G, dt);
  const front = G.d + G.y;
  for (const g of G.gates) if (!g.done && front + .9 >= g.s) pass(G, g);
  for (const a of G.arrows) if (!a.done && Math.abs(G.x - a.x) < 1.9 && G.d > a.s) { a.done = true; G.rush = 2.7; say(G, 'rush', {}); }
  for (const c of G.coins) if (!c.got && Math.abs(c.s - front) < 1.3 && Math.abs(c.x - G.x) < 2) { c.got = true; G.pieces += 1.4 * D.coinValue(G.L); say(G, 'coin', { x: c.x, s: c.s }); }
  for (const b of G.barrels) { b.hit = Math.max(0, b.hit - dt * 8); if (!b.done && b.s < front + 1.3 && Math.abs(b.x - G.x) < 1.95) { b.done = true; if (G.rush > 0) loot(G, b); else { say(G, 'bump', { x: b.x, s: b.s }); const h = nearest(G, b.x, b.s); if (h) harm(G, h, 30 * D.hurt(G.L)); } } }

  /* campeurs : tirer */
  const W = ARMES[G.arme]; for (const h of G.H) {
    h.kick = Math.max(0, h.kick - dt * 9); h.hurt = Math.max(0, h.hurt - dt * 4); if (h.down) continue; h.ult = Math.min(1, h.ult + dt / h.need); if (h.rafale > 0) h.rafale -= dt; if (h.role === 'soutien') for (const q of G.H) if (!q.down) q.hp = Math.min(q.max, q.hp + q.max * .004 * dt);
    if (G.auto && h.ult >= 1 && wise(G, h)) ult(G, G.H.indexOf(h));
    const [hx, hs] = place(G, h), t = target(G, h, hx, hs), want = t ? clamp(Math.atan2(t.x - hx, t.s - hs), inBoss ? -1.5 : -.3, inBoss ? 1.5 : .3) : 0; h.aim += (want - h.aim) * Math.min(1, dt * 14); if ((h.cool -= dt) > 0) continue; if (!t && !busy(G)) { h.cool = .05; continue; }
    h.cool += 1 / (h.r.rate * W.rate * G.rate * (h.rafale > 0 ? 3 : 1)); if (h.cool < 0) h.cool = 0; h.kick = 1; const n = h.r.n + G.shot, dmg = h.atk * W.dmg * G.dmg * (G.fanfare > 0 ? 1.6 : 1) * (n > h.r.n ? (h.r.n + .62 * G.shot) / n : 1);
    for (let i = 0; i < n; i++) { const a = h.aim + (i - (n - 1) / 2) * (h.role === 'costaud' ? .13 : .075) + rnd(-1, 1) * h.r.spread; G.shots.push({ x: hx + Math.sin(a) * .5, s: hs + .5, vx: Math.sin(a) * W.speed, vs: Math.cos(a) * W.speed, dmg, by: h, pierce: h.r.pierce + (W.pierce || 0) + G.pierce, splash: W.splash || 0, life: h.r.range / W.speed, look: W.id }); } say(G, 'shot', { h });
  }
  bullets(G, dt); mob(G, dt); zones(G, dt);
  for (const r of G.rollers) { r.t += dt; r.s += r.v * dt; for (const n of G.nains) if (!n.dead && !r.hit.has(n) && Math.abs(n.s - r.s) < 1.2 && Math.abs(n.x - r.x) < r.w + n.r) { r.hit.add(n); wound(G, n, r.dmg, r.by); n.push = 6; } for (const b of G.barrels) if (!b.done && !r.hit.has(b) && Math.abs(b.s - r.s) < 1.2 && Math.abs(b.x - r.x) < r.w) { r.hit.add(b); crack(G, b, r.dmg); } for (const b of G.barriers) if (!r.hit.has(b) && r.s > b.s) { r.hit.add(b); for (const p of b.parts) { p.hp -= r.dmg * 2; if (p.hp <= 0) breakPart(G, b, p); } } const B = G.boss; if (B && !B.dead && !r.hit.has(B) && r.s > B.s - B.r) { r.hit.add(B); sting(G, r.dmg * 2, r.by); } }
  if (G.horde && !G.nains.some(n => !n.dead && n.horde === G.horde.tag)) { const n = Math.round(30 * D.GROW ** (G.L - 1)); G.horde = null; G.dmg += .3; G.pieces += n; say(G, 'jackpot', { n }); cheer(G); if (G.arme < ARMES.length - 1) { G.arme++; say(G, 'arme', { a: G.arme }); } }
  sweep(G);
}
const nearest = (G, x, s) => { let b = null, m = 1e9; for (const h of G.H) { if (h.down) continue; const [a, c] = place(G, h), q = (a - x) ** 2 + (c - s) ** 2; if (q < m) { m = q; b = h; } } return b; };
const busy = G => G.barrels.some(b => !b.done && b.s > G.d && b.s < G.d + 24) || G.gates.some(g => !g.done && g.s < G.d + 26) || G.barriers.some(b => !b.through && b.s < G.d + 24);
function wise(G, h) { const k = h.u.k, n = foes(G).length, B = G.boss && G.boss.intro <= 0; if (k === 'soin') return G.H.some(q => q.down || q.hp < q.max * .5); if (k === 'bouclier') return G.H.some(q => q.hp < q.max * .7) && (n > 5 || B); return n > 9 || B; }
function target(G, h, x, s) {
  let best = null, m = 1e9; const all = G.phase === 'boss', reach = h.r.range; for (const n of G.nains) { if (n.dead) continue; const ds = n.s - s; if (ds < .2 || ds > reach) continue; const dx = Math.abs(n.x - x); if (!all && dx > .7 + ds * .3) continue; const c = ds + dx * 1.5; if (c < m) { m = c; best = n; } }
  if (all && G.boss && !G.boss.dead && (!best || m > 6)) return G.boss; return best;
}
function breakPart(G, b, p) { if (p.gone) return; p.hp = 0; p.gone = true; say(G, 'plank', { x: (b.parts.indexOf(p) - 1) * 2 * ROAD / 3, s: b.s }); }
function bullets(G, dt) {
  const S = G.shots; for (let i = S.length - 1; i >= 0; i--) {
    const b = S[i]; b.life -= dt; if (b.home) { if (b.home.dead) b.home = null; else { const dx = b.home.x - b.x, ds = b.home.s - b.s, l = Math.hypot(dx, ds) || 1, q = Math.min(1, dt * 9); b.vx += (dx / l * 24 - b.vx) * q; b.vs += (ds / l * 24 - b.vs) * q; } }
    const from = b.s; b.x += b.vx * dt; b.s += b.vs * dt; let gone = b.life <= 0 || Math.abs(b.x) > 9;
    if (!gone) {
      const hitAt = (x, s) => { if (b.splash) { splash(G, x, s, b.splash, b.dmg * .8, b.by); say(G, 'burst', { x, s, look: b.look }); } };
      for (const g of G.gates) if (!g.done && from < g.s && b.s >= g.s) { const c = b.x < 0 ? g.a : g.b; if (c.k === 'n' && c.v < c.max && Math.abs(b.x) < ROAD) { c.v = Math.min(c.max, c.v + (c.v < 0 ? .75 : .42)); c.hit = 1; say(G, 'tap', { x: b.x, s: g.s }); } gone = b.pierce <= 0; if (!gone) b.pierce--; }
      for (const w of G.barriers) if (from < w.s && b.s >= w.s) { const j = clamp(Math.floor((b.x + ROAD) / (2 * ROAD / 3)), 0, 2), p = w.parts[j]; if (p.hp > 0) { p.hp -= b.dmg; p.hit = 1; if (p.hp <= 0) breakPart(G, w, p); hitAt(b.x, w.s); gone = true; } }
      if (!gone) for (const q of G.barrels) if (!q.done && Math.abs(q.x - b.x) < .85 && Math.abs(q.s - b.s) < .8) { crack(G, q, b.dmg); say(G, 'tap', { x: b.x, s: b.s }); hitAt(b.x, b.s); gone = true; break; }
      if (!gone) for (const n of G.nains) { if (n.dead || n === b.last) continue; const dx = n.x - b.x, ds = n.s - b.s, r = n.r + .16; if (dx * dx + ds * ds < r * r) { say(G, 'tap', { x: b.x, s: b.s }); if (b.splash) { hitAt(b.x, b.s); gone = true; } else { wound(G, n, b.dmg, b.by); if (n.k !== 'gros') n.push = Math.max(n.push || 0, 1.2); b.last = n; gone = b.pierce-- <= 0; } break; } }
      const B = G.boss; if (!gone && B && !B.dead && (B.x - b.x) ** 2 + (B.s - b.s) ** 2 < B.r * B.r) { sting(G, b.dmg * (1 + .3 * b.pierce), b.by); say(G, 'tap', { x: b.x, s: b.s, big: true }); hitAt(b.x, b.s); gone = true; }
    }
    if (gone) { S[i] = S[S.length - 1]; S.pop(); }
  }
}
function mob(G, dt) {
  const f = G.d + G.y; for (const n of G.nains) {
    if (n.dead) continue; const T = NAINS[n.k]; n.t += dt; n.hit = Math.max(0, n.hit - dt * 7); n.bite -= dt; if (n.push > 0) { n.s += n.push * dt; n.push -= dt * 24; } if (n.stun > 0) { n.stun -= dt; if (!(n.s < f + 2)) continue; }
    const gap = n.s - f; if (gap > 46) continue; if (n.k === 'lanceur') { if (gap < 15 && n.t < 12) n.s += Math.max(0, G.v) * dt; if (gap < 22 && gap > 5 && (n.cool -= dt) < 0) { n.cool = 2.7; n.throw = 1; G.zones.push({ k: 'circle', x: G.x, s: f + G.v * 1.15, r: 1.5, t: 0, warn: 1.15, dmg: T.hit, apple: n, ax: n.x, as: n.s }); } n.throw = Math.max(0, (n.throw || 0) - dt * 2); }
    else if (n.stun <= 0) { const v = T.v * (gap < 26 ? 1 : .35); n.s -= v * dt; if (gap < 18) n.x += clamp(G.x + (n.w - .5) * 2.6 - n.x, -1.7 * dt, 1.7 * dt); }
    if (gap < 2.2 && gap > -2.4) for (const h of G.H) { if (h.down) continue; const [x, s] = place(G, h), r = n.r + .48; if ((n.x - x) ** 2 + (n.s - s) ** 2 > r * r) continue; if (G.rush > 0) { wound(G, n, n.k === 'gros' ? n.max * .4 : 1e12); n.push = 9; break; } if (n.bite > 0) break; harm(G, h, T.hit * D.hurt(G.L)); if (n.k === 'gros') { n.bite = 1; n.push = 7; } else { n.dead = true; if (T.boom) say(G, 'boom', { x: n.x, s: n.s, r: 1.5 }); say(G, 'break', { x: n.x, s: n.s, n }); } break; }
  }
  // les nains ne se marchent pas dessus
  const N = G.nains; for (let i = 0; i < N.length; i++) { const a = N[(i * 7 + (G.sep = ((G.sep || 0) + 1) % 997)) % N.length], b = N[i]; if (a === b || a.dead || b.dead) continue; const dx = b.x - a.x, ds = b.s - a.s, r = a.r + b.r, q = dx * dx + ds * ds; if (q < r * r && q > 1e-4) { const l = Math.sqrt(q), p = (r - l) / l * .5; b.x += dx * p; b.s += ds * p; a.x -= dx * p; a.s -= ds * p; } }
}
function zones(G, dt) {
  for (const z of G.zones) {
    z.t += dt; if (z.follow && z.t < z.warn - .8) { z.x = G.x; z.s = G.d + G.y; } if (z.spin) z.a += z.spin * dt * (z.t < z.warn ? .25 : 1);
    if (z.t >= z.warn && !z.done) { z.done = true; if (z.k === 'bomb') { splash(G, z.x, z.s, z.r, z.dmg, z.by); say(G, 'boom', { x: z.x, s: z.s, r: z.r, look: z.look }); z.dead = true; continue; } say(G, 'strike', { z }); if (!z.linger) { for (const h of G.H) { const [x, s] = place(G, h); if (inside(z, x, s)) harm(G, h, z.dmg * D.hurt(G.L)); } } }
    if (z.linger && z.done) { if ((z.tick = (z.tick || 0) - dt) <= 0) { let any = false; for (const h of G.H) { const [x, s] = place(G, h); if (!h.down && inside(z, x, s)) { harm(G, h, z.dmg * D.hurt(G.L)); any = true; } } z.tick = any ? .6 : 0; } if (z.t > z.warn + z.linger) z.dead = true; } else if (z.done && z.t > z.warn + .3) z.dead = true;
  }
}
function sweep(G) {
  const keep = (a, f) => { let j = 0; for (let i = 0; i < a.length; i++) if (f(a[i])) a[j++] = a[i]; a.length = j; }, b = G.d - 9;
  keep(G.nains, n => !n.dead && n.s > G.d + G.y - 5); keep(G.gates, g => g.s > b); keep(G.barrels, q => !q.done && q.s > b); keep(G.barriers, q => q.s > b); keep(G.arrows, q => q.s > b - 6); keep(G.coins, c => !c.got && c.s > b); keep(G.zones, z => !z.dead); keep(G.rollers, r => r.t < 2.2);
}
