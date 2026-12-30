// Équipes, stades, boutique et matchs : tout l'équilibrage. Un match = 5 actions, il faut en réussir 3.
export const SHOTS = 5, WIN = 3;
export const TEAMS = [
  { id: 'mouton', name: 'Les Moutons Frisés', c: 0x7a4cc2, d: 0x4d2c86, reac: .06, v: .85, r: 1.1 },
  { id: 'cochon', name: 'Les Cochons Tirelires', c: 0x2470c9, d: 0x143f7d, reac: .03, v: .9, r: 1.15 },
  { id: 'lapin', name: 'Les Lapins Pressés', c: 0xf28a1c, d: 0xa84e08, reac: -.06, v: 1.05, r: .85, jump: 1.25 },
  { id: 'vache', name: 'Les Vaches à Pois', c: 0xd62f45, d: 0x861728, reac: .05, v: .85, r: 1.25 },
  { id: 'grenouille', name: 'Les Grenouilles du Lavoir', c: 0xf2c51f, d: 0x9d7705, reac: 0, v: 1.1, r: .9, jump: 1.2 },
  { id: 'chat', name: 'Les Chats de Gouttière', c: 0x138a7c, d: 0x0a5048, reac: -.05, v: 1.15, r: .9 },
  { id: 'ours', name: 'Les Ours Mal Léchés', c: 0xeef1f4, d: 0x8d9aa8, reac: .04, v: .95, r: 1.25 },
  { id: 'renard', name: 'Les Renards Rusés', c: 0x20254a, d: 0x0e1128, reac: -.04, v: 1.15, r: 1 },
];
export const PLACES = ['village', 'plage', 'montagne', 'nuit'];
export const CUPS = ['Coupe des Basses-Cours', 'Coupe du Canton', 'Coupe des Régions', 'Coupe de l’Œuf d’Or'];
export const JERSEYS = [
  { id: 'classique', name: 'Classique', a: '#1d1b22', b: '#fffaf0', s: 0xd92b2b, cost: 0 }, { id: 'tomate', name: 'Tomate', a: '#c9211e', b: '#fff1df', s: 0x1d1b22, cost: 80 },
  { id: 'menthe', name: 'Menthe', a: '#0b7a63', b: '#dff8e8', s: 0xffffff, cost: 120 }, { id: 'marine', name: 'Marine', a: '#1a3a86', b: '#f3f6ff', s: 0xe03a3a, cost: 160 },
  { id: 'mais', name: 'Maïs', a: '#8a4b00', b: '#ffcf2e', s: 0x2b7a3a, cost: 220 }, { id: 'fraise', name: 'Fraise', a: '#c01a6b', b: '#ffd9e8', s: 0xffffff, cost: 300 },
  { id: 'nuit', name: 'Minuit', a: '#6a5cff', b: '#141232', s: 0xffd23f, cost: 400 }, { id: 'or', name: 'Œuf d’or', a: '#a86a00', b: '#ffe27a', s: 0xffffff, cost: 600 },
];
export const BALLS = [
  { id: 'cuir', name: 'Cuir', cost: 0 }, { id: 'oeuf', name: 'Œuf au plat', cost: 100 }, { id: 'pasteque', name: 'Pastèque', cost: 180 },
  { id: 'plage', name: 'Ballon de plage', cost: 260 }, { id: 'fromage', name: 'Fromage', cost: 350 }, { id: 'disco', name: 'Boule à facettes', cost: 500 },
];
export const PAY = { but: 8, top: 7, grain: 5, win: 15 };
export const teamOf = n => TEAMS[(n - 1) % 8], placeOf = n => Math.floor((n - 1) / 2) % 4, cupOf = n => Math.floor((n - 1) / 8), cupName = n => { const c = cupOf(n), k = Math.floor(c / 4); return CUPS[c % 4] + (k ? ` ${k + 1}` : ''); };

const rng = s => { s = (s * 2654435761 >>> 0) || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const INTRO = [['vide', 'gardien', 'gardien', 'mur', 'gardien'], ['gardien', 'mur', 'gardien', 'mur', 'mur'], ['mur', 'passe', 'gardien', 'passe', 'mur'], ['mur', 'bache', 'passe', 'bache', 'mur']];
const lerp = (a, b, k) => a + (b - a) * k;
function kinds(n, r) { if (INTRO[n - 1]) return INTRO[n - 1]; const bag = ['mur', 'mur', 'passe', 'passe', 'bache', 'gardien', 'mur', 'passe']; for (let i = bag.length - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } return bag.slice(0, SHOTS); }
/** L'action i (à partir de 0) du match n. free : numéro de tir de la séance sans fin. */
export function action(n, i, free) {
  const m = free != null ? 3 + free * .8 : n, r = rng((free != null ? 50000 + n * 977 + free * 13 : n * 101) + i * 7 + 5), R = (a, b) => a + r() * (b - a), kind = free != null ? (free < 1 ? 'gardien' : ['mur', 'passe', 'bache', 'mur', 'gardien', 'passe'][Math.floor(r() * 6)]) : kinds(n, rng(n * 31 + 7))[i];
  const d = Math.min(1, (m - 1) / 26), team = free != null ? TEAMS[(Math.floor(free / 4) + n) % 8] : teamOf(n), side = r() < .5 ? -1 : 1, a = { kind, foes: [], d };
  a.keeper = kind === 'vide' || kind === 'bache' ? null : { reac: Math.max(.1, lerp(.42, .24, d) + team.reac), v: lerp(2.1, 4.1, d) * team.v, r: lerp(.36, .45, d) * team.r, reach: lerp(.95, 1.2, d), amp: m > 6 && r() < .5 ? R(.5, 1.1) : 0, w: R(1.1, 1.9) };
  const beast = (x, z, o = {}) => a.foes.push({ k: 'bete', x, z, h: 1.55, ...o });
  if (kind === 'mur') { a.keeper.v *= .84; a.keeper.r *= .93; a.keeper.reac += .04; }      // le mur gêne déjà assez
  if (kind === 'passe') {
    a.ball = { x: side * R(1.2, 3.4), z: R(15.5, 18) }; a.mate = { x: -side * R(2.1, 3.7), z: R(8, 10.5) };
    // un rideau devant le but, qui rend la frappe directe difficile
    const c = a.ball.x * .3; for (const o of m > 7 ? [-1.5, -.5, .5, 1.5] : [-1, 0, 1]) beast(c + o * .95, 5.2);
    const k = .5, mx = lerp(a.ball.x, a.mate.x, k), mz = lerp(a.ball.z, a.mate.z, k); if (m > 3) beast(mx + side * R(.2, .8), mz, m > 6 ? { amp: R(.5, 1), w: R(1.2, 2) } : {});
    if (m > 9) a.foes.push({ k: 'botte', x: a.mate.x * .5, z: a.mate.z * .55, h: 1.05 });
    a.grain = { x: mx - side * .9, y: .7, z: mz };
  } else if (kind === 'mur') {
    a.ball = { x: side * R(.4, 4.6), z: R(13, 17.5) }; const wz = a.ball.z - 7, near = R(-.9, .9), wx = lerp(a.ball.x, near, 7 / a.ball.z), c = m < 4 ? 2 : m < 9 || Math.abs(a.ball.x) > 3 || r() < .5 ? 3 : 4, up = m > 5 && r() < .55 ? .55 * (team.jump || 1) : 0, slide = m > 4 && !up && r() < .45;
    const ph = R(0, 6), w = R(1.1, 1.9), amp = R(.5, 1); for (let k = 0; k < c; k++) beast(wx + (k - (c - 1) / 2) * .92, wz, { jump: up, ...(slide ? { amp, w, ph } : {}) });
    const s = r() < .5 ? -1 : 1; if (m > 7 && c < 4 && r() < .5) a.foes.push({ k: 'botte', x: lerp(a.ball.x, 0, .8) - s * 2.7, z: wz - 2.6, h: 1.05 });
    a.grain = { x: wx + s * (c * .46 + .75), y: R(.8, 1.5), z: wz };
  } else {
    a.ball = { x: side * R(0, kind === 'vide' ? 1 : 3.6), z: R(11.5, 14.5) };
    if (kind === 'bache') {
      const q = m < 5 ? .82 : lerp(.8, .6, d), spots = [[-2.2, 1.7], [2.2, 1.7], [0, 1.1], [-2.1, .95], [2.1, .95]].sort(() => r() - .5).slice(0, m < 6 ? 2 : 1 + (r() < .5)); if (spots.length > 1 && spots[0][0] === -spots[1][0] === false && Math.abs(spots[0][0] - spots[1][0]) < 1.9) spots.pop();
      a.holes = spots.map(([x, y]) => ({ x, y: Math.max(q + .1, Math.min(2.5 - q, y)), r: q })); if (m > 8 && a.holes.length === 1 && r() < .7) Object.assign(a.holes[0], { x: 0, amp: 1.8, w: R(.9, 1.4) });
      if (m > 5) { const f = m > 7 ? { amp: R(.6, 1.3), w: R(1.3, 2.1) } : {}, t = a.holes[0].x, z = a.ball.z * .5; beast(lerp(t, a.ball.x, .5), z, f); }
      a.grain = { x: lerp(a.ball.x, a.holes[0].amp ? 0 : a.holes[0].x, .5) + side * .5, y: 1.35, z: a.ball.z * .5 };
    } else { if (m > 6) beast(lerp(a.ball.x, 0, .5), a.ball.z * .5, { amp: R(.8, 1.6), w: R(1.4, 2.2) }); a.grain = kind === 'vide' ? null : { x: lerp(a.ball.x, side * 2.2, .55) + side * .7, y: 1.1, z: a.ball.z * .45 }; }
  }
  for (const f of a.foes) if (f.amp && f.ph == null) f.ph = R(0, 6); return a;
}
