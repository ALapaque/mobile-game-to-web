// Les règles, sans rien de l'écran : combinaisons, cartes bonus, calcul d'un tir. Vérifié par tools/essai.mjs.
export const SUITS = ['coeur', 'carreau', 'trefle', 'pique'], SUIT_FR = { coeur: 'cœurs', carreau: 'carreaux', trefle: 'trèfles', pique: 'piques' };
export const rankName = r => ({ 11: 'V', 12: 'D', 13: 'R', 14: 'A' })[r] || String(r);
export const value = r => r === 14 ? 11 : Math.min(10, r);
export const figure = c => c.r >= 11 && c.r <= 13;

// De la plus faible à la plus forte : points et multi de départ, puis ce qu'une fusée ajoute
export const COMBOS = {
  haute: { name: 'Carte haute', p: 10, m: 1, up: [15, 1], ex: 'Une seule carte compte' },
  paire: { name: 'Paire', p: 15, m: 2, up: [15, 1], ex: 'Deux cartes de même rang' },
  double: { name: 'Double paire', p: 25, m: 2, up: [20, 1], ex: 'Deux paires' },
  brelan: { name: 'Brelan', p: 35, m: 3, up: [20, 2], ex: 'Trois cartes de même rang' },
  suite: { name: 'Suite', p: 40, m: 4, up: [30, 3], ex: 'Cinq rangs qui se suivent' },
  couleur: { name: 'Couleur', p: 45, m: 4, up: [20, 2], ex: 'Cinq cartes de la même famille' },
  full: { name: 'Full', p: 50, m: 5, up: [25, 2], ex: 'Un brelan et une paire' },
  carre: { name: 'Carré', p: 70, m: 7, up: [30, 3], ex: 'Quatre cartes de même rang' },
  quinte: { name: 'Quinte flush', p: 120, m: 9, up: [40, 4], ex: 'Une suite dans une seule famille' },
  cinq: { name: 'Cinq pareilles', p: 140, m: 12, up: [40, 4], ex: 'Cinq cartes de même rang, avec des copies' },
};
export const base = (k, level) => [COMBOS[k].p + COMBOS[k].up[0] * (level - 1), COMBOS[k].m + COMBOS[k].up[1] * (level - 1)];

/** Quelle combinaison forment ces cartes, et lesquelles comptent ? */
export function combo(cards, { four = false, gap = false, all = false } = {}) {
  const by = new Map(); cards.forEach((c, i) => by.set(c.r, [...(by.get(c.r) || []), i]));
  const groups = [...by.values()].sort((a, b) => b.length - a.length || cards[b[0]].r - cards[a[0]].r), need = four ? 4 : 5, every = cards.map((_, i) => i);
  const flush = SUITS.map(s => every.filter(i => cards[i].s === s)).find(l => l.length >= need);
  let run = null;
  for (const low of [false, true]) {
    const rs = [...by.keys()].map(r => low && r === 14 ? 1 : r).sort((a, b) => a - b); let cur = [];
    for (const r of rs) { cur = cur.length && r - cur.at(-1) <= (gap ? 2 : 1) ? [...cur, r] : [r]; if (cur.length >= need && cur.length > (run?.length || 0)) run = cur; }
  }
  const straight = run && every.filter(i => run.includes(cards[i].r) || run.includes(1) && cards[i].r === 14);
  const [a = [], b = []] = groups; let k, idx;
  if (a.length >= 5) [k, idx] = ['cinq', a];
  else if (straight && flush) [k, idx] = ['quinte', every.filter(i => straight.includes(i) || flush.includes(i))];
  else if (a.length === 4) [k, idx] = ['carre', a];
  else if (a.length === 3 && b.length >= 2) [k, idx] = ['full', [...a, ...b]];
  else if (flush) [k, idx] = ['couleur', flush];
  else if (straight) [k, idx] = ['suite', straight];
  else if (a.length === 3) [k, idx] = ['brelan', a];
  else if (a.length === 2 && b.length === 2) [k, idx] = ['double', [...a, ...b]];
  else if (a.length === 2) [k, idx] = ['paire', a];
  else [k, idx] = ['haute', a.length ? [a[0]] : []];
  return { k, idx: all ? every : [...idx].sort((x, y) => x - y), pair: a.length >= 2, three: a.length >= 3, straight: !!straight, flush: !!flush };
}

/* ---------- les cartes bonus ----------
   card : pour chaque carte qui compte. held : pour chaque carte restée en main. hand : une fois par tir, à la fin.
   Chacun rend { p: points, m: multi, x: multiplie le multi, t: tickets }. b.n garde ce que la carte a accumulé. */
const of = s => (b, c) => c.s === s ? { m: 3 } : null, only = (...l) => (b, x) => x.played.every(c => l.includes(c.s)) ? { x: 2 } : null;
export const BONUS = {
  petard: { name: 'Pétard', rare: 1, cost: 4, text: '+4 Multi à chaque tir.', hand: () => ({ m: 4 }) },
  coeur: { name: 'Pain d’épice', rare: 1, cost: 4, text: '+3 Multi pour chaque cœur qui compte.', card: of('coeur') },
  cerfvolant: { name: 'Cerf-volant', rare: 1, cost: 4, text: '+3 Multi pour chaque carreau qui compte.', card: of('carreau') },
  arrosoir: { name: 'Arrosoir', rare: 1, cost: 4, text: '+3 Multi pour chaque trèfle qui compte.', card: of('trefle') },
  herisson: { name: 'Hérisson', rare: 1, cost: 4, text: '+3 Multi pour chaque pique qui compte.', card: of('pique') },
  tambour: { name: 'Grosse caisse', rare: 1, cost: 4, text: '+25 Points pour chaque valet, dame ou roi qui compte.', card: (b, c) => figure(c) ? { p: 25 } : null },
  trompette: { name: 'Trompette', rare: 1, cost: 5, text: '+4 Multi pour chaque valet, dame ou roi qui compte.', card: (b, c) => figure(c) ? { m: 4 } : null },
  cerises: { name: 'Cerises', rare: 1, cost: 4, text: '+9 Multi si le tir contient une paire.', hand: (b, x) => x.combo.pair ? { m: 9 } : null },
  tricycle: { name: 'Tricycle', rare: 1, cost: 5, text: '+16 Multi si le tir contient un brelan.', hand: (b, x) => x.combo.three ? { m: 16 } : null },
  echelle: { name: 'Échelle', rare: 1, cost: 4, text: '+120 Points si le tir contient une suite.', hand: (b, x) => x.combo.straight ? { p: 120 } : null },
  bouquet: { name: 'Bouquet', rare: 1, cost: 4, text: '+100 Points si le tir contient une couleur.', hand: (b, x) => x.combo.flush ? { p: 100 } : null },
  chamboule: { name: 'Chamboule-tout', rare: 1, cost: 4, text: '+16 Points par carte jouée, même si elle ne compte pas.', hand: (b, x) => ({ p: 16 * x.played.length }) },
  ballon: { name: 'Ballon', rare: 1, cost: 4, text: '+30 Points par défausse qu’il te reste.', hand: (b, x) => x.jets ? { p: 30 * x.jets } : null },
  canard: { name: 'Canard', rare: 1, cost: 4, text: '+12 Multi pour chaque 2 qui compte.', card: (b, c) => c.r === 2 ? { m: 12 } : null },
  fer: { name: 'Fer à cheval', rare: 1, cost: 5, text: 'Chaque 7 qui compte donne +7 Multi et 1 ticket.', card: (b, c) => c.r === 7 ? { m: 7, t: 1 } : null },
  fourmi: { name: 'Fourmi', rare: 1, cost: 4, text: 'Chaque 2, 3, 4 ou 5 qui compte donne +8 Points et +2 Multi.', card: (b, c) => c.r <= 5 ? { p: 8, m: 2 } : null },
  neige: { name: 'Boule à neige', rare: 1, cost: 4, text: 'Gagne +6 Points à chaque tir, et les garde.', grow: b => { b.n += 6; }, hand: b => ({ p: b.n }), now: b => `+${b.n} Points` },
  tirelire: { name: 'Tirelire', rare: 1, cost: 5, text: '+4 tickets à la fin de chaque manche.', end: () => 4 },
  chiffonnier: { name: 'Hotte', rare: 1, cost: 4, text: '+2 tickets quand tu défausses 5 cartes d’un coup.', toss: n => n === 5 ? 2 : 0 },
  limonade: { name: 'Limonade', rare: 1, cost: 4, text: '1 défausse de plus par manche.' },
  parasol: { name: 'Parasol', rare: 2, cost: 6, text: '+5 Multi pour chaque valet, dame ou roi gardé en main.', held: (b, c) => figure(c) ? { m: 5 } : null },
  lampion: { name: 'Lampion', rare: 2, cost: 5, text: '+4 Multi par carte bonus que tu possèdes.', hand: (b, x) => ({ m: 4 * x.bonus.length }) },
  accordeon: { name: 'Accordéon', rare: 2, cost: 6, text: 'Gagne +4 Multi quand tu tires une suite ou une couleur, et les garde.', grow: (b, x) => { if (x.combo.straight || x.combo.flush) b.n += 4; }, hand: b => b.n ? { m: b.n } : null, now: b => `+${b.n} Multi` },
  yoyo: { name: 'Yoyo', rare: 2, cost: 6, text: 'Gagne +2 Multi quand tu tires une paire ou une double paire, et les garde.', grow: (b, x) => { if (x.combo.k === 'paire' || x.combo.k === 'double') b.n += 2; }, hand: b => b.n ? { m: b.n } : null, now: b => `+${b.n} Multi` },
  toupie: { name: 'Toupie', rare: 2, cost: 6, text: 'Multi ×2,5 si les cartes jouées ont les quatre familles.', hand: (b, x) => new Set(x.played.map(c => c.s)).size === 4 ? { x: 2.5 } : null },
  chouette: { name: 'Chouette', rare: 2, cost: 6, text: 'Multi ×2 si tu joues seulement des piques et des trèfles.', hand: only('pique', 'trefle') },
  coquelicot: { name: 'Coquelicot', rare: 2, cost: 6, text: 'Multi ×2 si tu joues seulement des cœurs et des carreaux.', hand: only('coeur', 'carreau') },
  allumettes: { name: 'Allumettes', rare: 2, cost: 6, text: 'Multi ×3 au dernier tir de la manche.', hand: (b, x) => x.tirs === 1 ? { x: 3 } : null },
  sifflet: { name: 'Sifflet', rare: 2, cost: 6, text: 'La première carte qui compte est comptée trois fois.', again: (c, i) => i === 0 ? 2 : 0 },
  cymbales: { name: 'Cymbales', rare: 2, cost: 6, text: 'Les valets, dames et rois qui comptent sont comptés deux fois.', again: c => figure(c) ? 1 : 0 },
  loupe: { name: 'Loupe', rare: 2, cost: 5, text: 'Toutes les cartes jouées comptent, même hors de la combinaison.' },
  grenouille: { name: 'Grenouille', rare: 2, cost: 6, text: 'Une suite peut sauter un rang entre deux cartes : 3, 5, 6, 8, 9.' },
  horloge: { name: 'Horloge', rare: 2, cost: 5, text: '+3 Multi par soir atteint.', hand: (b, x) => ({ m: 3 * x.soir }), now: (b, g) => `+${3 * g.soir} Multi` },
  coffre: { name: 'Coffre', rare: 2, cost: 6, text: '+1 Multi pour chaque ticket que tu gardes, jusqu’à 25.', hand: (b, x) => x.tickets ? { m: Math.min(25, x.tickets) } : null },
  roue: { name: 'Roue de loterie', rare: 2, cost: 5, text: 'Au hasard à chaque tir : +90 Points, +20 Multi, Multi ×2 ou 3 tickets.', hand: (b, x) => [{ p: 90 }, { m: 20 }, { x: 2 }, { t: 3 }][Math.floor(x.random() * 4)] },
  panier: { name: 'Pique-nique', rare: 2, cost: 6, text: '1 carte de plus en main.' },
  baguette: { name: 'Baguette', rare: 3, cost: 7, text: 'Quatre cartes suffisent pour une suite ou une couleur.' },
  etoile: { name: 'Étoile filante', rare: 3, cost: 8, text: 'Multi ×1,5 pour chaque as qui compte.', card: (b, c) => c.r === 14 ? { x: 1.5 } : null },
  fontaine: { name: 'Fontaine de feu', rare: 3, cost: 8, text: 'Multi ×1,5. Gagne ×0,5 à chaque grand soir réussi.', hand: b => ({ x: 1.5 + b.n / 2 }), boss: b => { b.n++; }, now: b => `×${String(1.5 + b.n / 2).replace('.', ',')}` },
  miroir: { name: 'Miroir', rare: 3, cost: 8, text: 'Fait la même chose que la carte bonus à sa droite.' },
};
/** L'effet réel de la carte bonus n° i : le miroir prend celui de sa voisine de droite. */
export function effect(bonus, i) { let j = i; while (bonus[j]?.k === 'miroir') j++; return bonus[j] ? { b: bonus[j], d: BONUS[bonus[j].k], copy: j !== i } : { b: bonus[i], d: {}, copy: true }; }
export const count = (bonus, k) => bonus.filter((_, i) => effect(bonus, i).b.k === k && (effect(bonus, i).d.name)).length;
export const options = bonus => ({ four: count(bonus, 'baguette') > 0, gap: count(bonus, 'grenouille') > 0, all: count(bonus, 'loupe') > 0 });

/* ---------- la météo des grands soirs ---------- */
export const METEO = {
  pluie: { name: 'Pluie', text: s => `Les ${SUIT_FR[s]} ne comptent pas.`, suit: true },
  vent: { name: 'Vent', text: () => 'Aucune défausse.' },
  brouillard: { name: 'Brouillard', text: () => 'Les valets, dames et rois arrivent face cachée.' },
  nuit: { name: 'Nuit courte', text: () => '3 tirs au lieu de 4.' },
  rosee: { name: 'Rosée', text: () => 'Les points et le multi de départ sont divisés par deux.' },
  orage: { name: 'Orage', text: () => 'Après chaque tir, 2 cartes de ta main s’envolent.' },
  gel: { name: 'Gel', text: () => 'Pas deux fois la même combinaison.' },
  canicule: { name: 'Canicule', text: () => 'Il faut jouer 5 cartes à chaque tir.' },
};
export const ENCHANT = { p: '+30 Points', m: '+5 Multi', x: 'Multi ×1,5', t: '1 ticket' };

/** Calcule un tir. Rend chaque étape, dans l'ordre, pour que l'écran la joue. */
export function fire(x) {
  const { played, held, bonus, levels, meteo, random = Math.random } = x, c = combo(played, options(bonus)), steps = [], eff = bonus.map((_, i) => effect(bonus, i));
  let [p, m] = base(c.k, levels[c.k] || 1), t = 0; if (meteo?.k === 'rosee') { p = Math.ceil(p / 2); m = Math.ceil(m / 2); }
  const start = [p, m], ctx = { ...x, random, combo: c };
  const add = (r, who) => { if (!r) return; if (r.p) p += r.p; if (r.m) m += r.m; if (r.x) m = Math.round(m * r.x * 100) / 100; if (r.t) t += r.t; steps.push({ ...who, ...r, P: p, M: m }); };
  bonus.forEach((b, i) => { if (b.k !== 'miroir') BONUS[b.k].grow?.(b, ctx); });
  let first = 0;
  for (const i of c.idx) {
    const k = played[i]; if (meteo?.k === 'pluie' && k.s === meteo.s) { steps.push({ card: i, wet: true, P: p, M: m }); continue; }
    const times = 1 + eff.reduce((s, e) => s + (e.d.again?.(k, first) || 0), 0); first++;
    for (let n = 0; n < times; n++) {
      add({ p: value(k.r) + (k.e === 'p' ? 30 : 0), ...(k.e === 'm' ? { m: 5 } : k.e === 'x' ? { x: 1.5 } : k.e === 't' ? { t: 1 } : {}) }, { card: i, again: n > 0 });
      eff.forEach((e, j) => add(e.d.card?.(e.b, k), { bonus: j, on: i }));
    }
  }
  eff.forEach((e, j) => held.forEach((k, i) => add(e.d.held?.(e.b, k), { bonus: j, hold: i })));
  eff.forEach((e, j) => add(e.d.hand?.(e.b, ctx), { bonus: j }));
  return { combo: c, start, steps, points: p, multi: m, tickets: t, total: Math.round(p * m) };
}
