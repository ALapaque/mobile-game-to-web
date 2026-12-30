// Les règles, sans la page : la table, les fusions, les réserves et les commandes.
// Une case : '' vide, 'v3' objet, 'G0' réserve, 'cv3' carton fermé (contenu après le c), 'dv3' objet poussiéreux.
export const COLS = 7, ROWS = 8, N = COLS * ROWS, TOP = 7, PER = 8, SLOTS = 3;
export const CHAINS = {
  v: { nom: 'La vaisselle', arts: ['cuillere', 'coquetier', 'tasse', 'sucrier', 'theiere', 'soupiere', 'service'], noms: ['Petite cuillère', 'Coquetier', 'Tasse à fleur', 'Sucrier', 'Théière', 'Soupière', 'Service à thé'] },
  l: { nom: 'Les lumières', arts: ['bougie', 'bougeoir', 'lanterne', 'petrole', 'chevet', 'vitrail', 'lustre'], noms: ['Bougie', 'Bougeoir', 'Lanterne', 'Lampe à pétrole', 'Lampe de chevet', 'Lampe en vitrail', 'Lustre à pampilles'] },
  h: { nom: 'L’horlogerie', arts: ['rouage', 'sablier', 'montre', 'reveil', 'pendule', 'coucou', 'comtoise'], noms: ['Rouages', 'Sablier', 'Montre à gousset', 'Réveil', 'Pendule sous globe', 'Coucou', 'Horloge comtoise'] },
  m: { nom: 'La musique', arts: ['grelot', 'harmonica', 'tambour', 'trompette', 'accordeon', 'gramophone', 'jukebox'], noms: ['Grelot', 'Harmonica', 'Tambour', 'Trompette', 'Accordéon', 'Gramophone', 'Juke-box'] },
  j: { nom: 'Les jouets', arts: ['bille', 'toupie', 'canard', 'ourson', 'train', 'robot', 'cheval'], noms: ['Bille', 'Toupie', 'Canard à roulettes', 'Ourson', 'Petit train', 'Robot en fer-blanc', 'Cheval à bascule'] },
  f: { nom: 'Le jardin', arts: ['graines', 'pousse', 'tulipe', 'arrosoir', 'nain', 'brouette', 'fontaine'], noms: ['Graines', 'Jeune pousse', 'Tulipe', 'Arrosoir fleuri', 'Nain de jardin', 'Brouette fleurie', 'Fontaine aux oiseaux'] },
};
// at : niveau où chaque famille arrive
export const RESERVES = [
  { nom: 'La malle', art: 'malle', at: 1, chains: [['v', 1], ['l', 1]] },
  { nom: 'La commode', art: 'commode', at: 2, chains: [['h', 2], ['m', 3]] },
  { nom: 'La cabane', art: 'cabane', at: 4, chains: [['j', 4], ['f', 5]] },
];
export const PRIX = [40, 110, 260, 500], BALAI = 35, COLLE = 60;
const TIRAGE = [[0, 0], [.2, 0], [.4, 0], [.5, .1], [.45, .3]];   // chances de sortir un objet de niveau 2, puis 3
const since = {}; RESERVES.forEach(r => r.chains.forEach(([c, n]) => { since[c] = n; }));
export const open = l => Object.keys(CHAINS).filter(c => since[c] <= l);

export const isItem = c => /^[a-z]\d$/.test(c) && c[0] in CHAINS, isRes = c => c[0] === 'G', isBox = c => c[0] === 'c', isDust = c => c[0] === 'd', movable = c => isItem(c) || isRes(c);
export const lvl = c => +c.at(-1);
export const near = i => { const x = i % COLS, o = []; if (x) o.push(i - 1); if (x < COLS - 1) o.push(i + 1); if (i >= COLS) o.push(i - COLS); if (i < N - COLS) o.push(i + COLS); return o; };
/** a glissé sur b donne-t-il un objet meilleur ? */
export const merges = (a, b) => isItem(a) && lvl(a) < TOP && (a === b || b === 'd' + a);
export const value = c => [0, 0, 1, 2, 4, 9, 20, 45][lvl(c)];

export function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// La table de départ : c carton, d objet poussiéreux à portée, . libre, G la malle
const PLAN = ['ccccccc', 'ccccccc', 'cc.d.cc', 'c.....c', 'c..G..c', 'c.....c', 'cc.d.cc', 'ccccccc'];
export function table() {
  const r = rng(77), out = []; PLAN.join('').split('').forEach((p, i) => {
    const far = Math.max(Math.abs(i % COLS - 3), Math.abs(Math.floor(i / COLS) - 4)), pick = s => s[Math.floor(r() * s.length)];
    if (p === '.') out.push(''); else if (p === 'G') out.push('G0'); else if (p === 'd') out.push('d' + (i < 28 ? 'v2' : 'l2'));
    else { const q = r(), it = far <= 2 ? pick('vl') + (1 + Math.floor(r() * 3)) : pick('vlhmjf') + (2 + Math.floor(r() * 3)); out.push('c' + (q < .5 ? 'd' + it : q < .7 ? it : '')); }
  }); return out;
}
/** Les huit commandes d'un niveau : chacune est une liste d'un ou deux objets. Toujours les mêmes pour un niveau donné. */
export function orders(level) {
  const r = rng(level * 7919 + 13), av = open(level), lo = [2, 4, 6, 8, 10, 12][Math.min(5, level - 1)], hi = level > 6 ? Math.min(90, 64 + (level - 6) * 3) : [9, 16, 24, 34, 48, 60][level - 1], out = [];
  const cap = c => Math.min(TOP, 4 + level - since[c]), fresh = av.filter(c => since[c] === level); let last = '';
  for (let k = 0; k < PER; k++) {
    const pts = lo * (hi / lo) ** (k / (PER - 1)) * (.85 + r() * .3), it = [];
    const two = k > 1 && r() < .55, recent = out.slice(-2).flat().map(c => c[0]);
    for (let q = 0; q < (two ? 2 : 1); q++) {
      let list = av.filter(c => !it.some(v => v[0] === c)); const other = list.filter(c => !recent.includes(c)); if (other.length) list = other; if (fresh.length && level > 1 && r() < .35) { const f = fresh.filter(c => list.includes(c)); if (f.length) list = f; }
      const c = list[Math.floor(r() * list.length)], part = two ? pts * (q ? .35 : .65) : pts; const L = Math.max(2, Math.min(cap(c), 1 + Math.round(Math.log2(Math.max(1, part))))); it.push(c + L);
    }
    if (it.join() === last && lvl(it[0]) < cap(it[0][0])) it[0] = it[0][0] + (lvl(it[0]) + 1); last = it.join(); out.push(it);
  } return out;
}
export const points = o => o.reduce((s, c) => s + 2 ** (lvl(c) - 1), 0);
export const pay = o => 4 + Math.round(points(o) * 1.2);
export const bonus = level => 15 + 10 * Math.min(level, 12);

/** Ce qui sort d'une réserve : plutôt les familles demandées par les clients. */
export function draw(res, up, level, wanted, rand = Math.random) {
  const can = RESERVES[res].chains.filter(c => c[1] <= level).map(c => c[0]), asked = can.filter(c => wanted.includes(c)), from = asked.length && rand() < .75 ? asked : can, c = from[Math.floor(rand() * from.length)], q = rand(), [p2, p3] = TIRAGE[up];
  return c + (q < p3 ? 3 : q < p3 + p2 ? 2 : 1);
}
/** La case vide la plus proche, ou -1. */
export function free(cells, from) { let best = -1, far = 99; cells.forEach((c, i) => { if (c) return; const d = Math.hypot(i % COLS - from % COLS, Math.floor(i / COLS) - Math.floor(from / COLS)); if (d < far - .01) { far = d; best = i; } }); return best; }
/** Pose l'objet de a sur b. Rend ce qui s'est passé, et change la table. */
export function drop(cells, a, b) {
  const p = cells[a], q = cells[b]; if (a === b || !movable(p)) return null;
  if (!q) { cells[b] = p; cells[a] = ''; return { t: 'move' }; }
  if (merges(p, q)) { cells[a] = ''; cells[b] = p[0] + (lvl(p) + 1); const opened = near(b).filter(i => isBox(cells[i])); opened.forEach(i => { cells[i] = cells[i].slice(1); }); return { t: 'merge', opened }; }
  if (movable(q)) { cells[a] = q; cells[b] = p; return { t: 'swap' }; }
  return null;
}
/** Deux objets à fusionner, s'il y en a. */
export function pair(cells) { for (let a = 0; a < N; a++) if (isItem(cells[a])) for (let b = 0; b < N; b++) if (a !== b && merges(cells[a], cells[b])) return [a, b]; return null; }
/** Pour chaque objet encore attendu d'une commande, la case qui le contient, ou -1. */
export const found = (cells, o) => { const used = []; return o.it.map((c, k) => { if (o.ok[k]) return -2; const i = cells.findIndex((v, i) => v === c && !used.includes(i)); if (i >= 0) used.push(i); return i; }); };
