// Une partie : 8 soirs de 3 manches, le stand entre deux manches. Sans rien de l'écran.
import { SUITS, SUIT_FR, COMBOS, BONUS, METEO, combo, options, fire, count, effect } from './regles.js';
export const SOIRS = 8, SLOTS = 5, MANCHES = ['Répétition', 'Bal', 'Grand soir'], PAY = [4, 5, 7];
const GOALS = [250, 700, 1700, 4000, 8000, 16000, 32000, 56000], STEP = [1, 1.5, 2];
const any = l => l[Math.floor(Math.random() * l.length)];
const shuffle = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const nice = n => { const k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / k) * k; };
/** Le score à atteindre. Après le soir 8, il grimpe de plus en plus vite. */
export const goal = g => nice((g.soir <= SOIRS ? GOALS[g.soir - 1] : GOALS[7] * 1.8 ** ((g.soir - 8) * (g.soir - 7) / 2)) * (g.soir === SOIRS && g.manche === 2 ? 2.4 : STEP[g.manche]));

/* Les retouches : elles changent des cartes du jeu pour toute la partie */
export const RETOUCHES = {
  paillettes: { name: 'Paillettes', n: 2, text: '2 cartes donnent +30 Points de plus quand elles comptent.', e: 'p' },
  poudre: { name: 'Poudre rouge', n: 2, text: '2 cartes donnent +5 Multi quand elles comptent.', e: 'm' },
  mercure: { name: 'Feu d’or', n: 1, text: '1 carte fait Multi ×1,5 quand elle compte.', e: 'x' },
  souche: { name: 'Carnet à souche', n: 2, text: '2 cartes donnent 1 ticket quand elles comptent.', e: 't' },
  ciseaux: { name: 'Ciseaux', n: 3, text: 'Retire jusqu’à 3 cartes de ton jeu.' },
  decalque: { name: 'Décalcomanie', n: 1, text: 'Ajoute une copie d’une carte à ton jeu.' },
  pinceau: { name: 'Pinceau', n: 3, text: s => `Jusqu’à 3 cartes deviennent des ${SUIT_FR[s]}.`, suit: true },
  marche: { name: 'Marchepied', n: 3, text: 'Jusqu’à 3 cartes montent d’un rang.' },
};
export const priceOf = o => o.type === 'bonus' ? BONUS[o.k].cost : 3;
export const resale = b => Math.max(2, Math.floor(BONUS[b.k].cost / 2));

export function start() {
  const deck = SUITS.flatMap(s => Array.from({ length: 13 }, (_, i) => ({ s, r: i + 2, e: '' }))).map((c, id) => ({ id, ...c }));
  const g = { soir: 1, manche: 0, deck, next: 52, tickets: 4, levels: {}, plays: {}, bonus: [], best: 0, bestCombo: '', won: false, sort: 'rang' }; weather(g); deal(g); return g;
}
/** Chaque soir a sa météo, différente de la veille. Elle ne gêne que le grand soir. */
function weather(g) { const k = any(Object.keys(METEO).filter(k => k !== g.meteo?.k && (g.soir > 1 || !['nuit', 'rosee', 'brouillard'].includes(k)))); g.meteo = { k, s: METEO[k].suit ? any(SUITS) : '' }; }
export const now = g => g.manche === 2 ? g.meteo : null;                 // la météo qui joue en ce moment
export const byId = (g, id) => g.deck.find(c => c.id === id);
export const handSize = g => 8 + count(g.bonus, 'panier');
export function deal(g) {
  const w = now(g)?.k; Object.assign(g, { phase: 'jeu', score: 0, tirs: w === 'nuit' ? 3 : 4, jets: w === 'vent' ? 0 : 3 + count(g.bonus, 'limonade'), pile: shuffle(g.deck.map(c => c.id)), hand: [], hidden: [], used: [], offers: null, gains: null }); draw(g);
}
/** Complète la main ; rend les cartes tirées. */
function draw(g) { const got = []; while (g.hand.length < handSize(g) && g.pile.length) { const id = g.pile.pop(); g.hand.push(id); got.push(id); if (now(g)?.k === 'brouillard') { const r = byId(g, id).r; if (r > 10 && r < 14) g.hidden.push(id); } } order(g); return got; }
export function order(g) { const f = g.hidden || [], s = c => SUITS.indexOf(c.s); g.hand.sort((a, b) => { const x = byId(g, a), y = byId(g, b), h = f.includes(a) - f.includes(b); return h || (g.sort === 'rang' ? y.r - x.r || s(x) - s(y) : s(x) - s(y) || y.r - x.r) || a - b; }); }

/** Pourquoi ce tir est-il impossible ? '' s'il est permis. */
export function refuse(g, ids) {
  if (!ids.length) return 'Choisis de 1 à 5 cartes.'; const w = now(g)?.k;
  if (w === 'canicule' && ids.length < 5 && g.hand.length >= 5) return 'Canicule : il faut jouer 5 cartes.';
  if (w === 'gel' && g.used.includes(combo(ids.map(i => byId(g, i)), options(g.bonus)).k) && !ids.some(i => g.hidden.includes(i)) && !stuck(g)) return 'Gel : cette combinaison a déjà servi.';
  return '';
}
/** Plus aucune combinaison neuve dans la main : le gel laisse passer. */
function stuck(g) { const h = g.hand.map(i => byId(g, i)), o = options(g.bonus); for (let m = 1; m < 1 << h.length; m++) { const p = h.filter((_, i) => m >> i & 1); if (p.length <= 5 && !g.used.includes(combo(p, o).k)) return false; } return true; }
const sorted = (g, ids) => g.hand.filter(i => ids.includes(i));
export function shoot(g, ids) {
  ids = sorted(g, ids); const played = ids.map(i => byId(g, i)), left = g.hand.filter(i => !ids.includes(i));
  const r = fire({ played, held: left.map(i => byId(g, i)), bonus: g.bonus, levels: g.levels, meteo: now(g), tirs: g.tirs, jets: g.jets, soir: g.soir, tickets: g.tickets });
  r.ids = ids; r.held = [...left]; r.blown = []; g.hand = left; g.tirs--; g.score += r.total; g.tickets += r.tickets; g.plays[r.combo.k] = (g.plays[r.combo.k] || 0) + 1; if (!g.used.includes(r.combo.k)) g.used.push(r.combo.k);
  r.record = r.total > g.best; if (r.record) { g.best = r.total; g.bestCombo = r.combo.k; }
  r.won = g.score >= goal(g); if (!r.won && g.tirs && now(g)?.k === 'orage') { r.blown = shuffle([...g.hand]).slice(0, 2); g.hand = g.hand.filter(i => !r.blown.includes(i)); }
  if (r.won) gains(g); else { if (g.tirs) draw(g); if (!g.tirs || !g.hand.length) g.phase = 'perdu'; } return r;
}
export function toss(g, ids) { if (!g.jets || !ids.length) return 0; g.jets--; g.hand = g.hand.filter(i => !ids.includes(i)); let t = 0; g.bonus.forEach((_, i) => { t += effect(g.bonus, i).d.toss?.(ids.length) || 0; }); g.tickets += t; draw(g); return t; }

function gains(g) {
  const l = [[MANCHES[g.manche] + ' réussi' + (g.manche ? '' : 'e'), PAY[g.manche]]]; if (g.tirs) l.push([`${g.tirs} tir${g.tirs > 1 ? 's' : ''} en réserve`, g.tirs]);
  const save = Math.min(5, Math.floor(g.tickets / 5)); if (save) l.push(['Économies : 1 pour 5 tickets', save]);
  g.bonus.forEach((_, i) => { const { d } = effect(g.bonus, i), n = d.end?.(); if (n) l.push([BONUS[g.bonus[i].k].name, n]); });
  if (g.manche === 2) g.bonus.forEach(b => BONUS[b.k].boss?.(b));
  g.gains = l; g.phase = 'gain'; if (g.soir === SOIRS && g.manche === 2) g.won = true;
}
/** Encaisse, passe à la manche suivante et ouvre le stand. */
export function collect(g) { g.tickets += g.gains.reduce((s, l) => s + l[1], 0); g.gains = null; if (++g.manche > 2) { g.manche = 0; g.soir++; weather(g); } g.phase = 'stand'; g.reroll = 3; stock(g); }

const LUCK = { 1: 10, 2: 6, 3: 2 };
export function stock(g, only) {
  const have = new Set(g.bonus.map(b => b.k)), offers = [];
  for (let i = 0; i < 3; i++) { const bag = Object.keys(BONUS).filter(k => !have.has(k)).flatMap(k => Array(LUCK[BONUS[k].rare]).fill(k)); if (!bag.length) break; const k = any(bag); have.add(k); offers.push({ type: 'bonus', k }); }
  if (only && g.offers) return void (g.offers = [...offers, ...g.offers.filter(o => o.type !== 'bonus')]);
  // Une fusée sur deux vise une combinaison déjà jouée
  const played = Object.keys(g.plays).filter(k => k !== 'haute'), all = Object.keys(COMBOS).filter(k => k !== 'cinq' || g.plays.cinq), r = any(Object.keys(RETOUCHES));
  g.offers = [...offers, { type: 'fusee', k: any(played.length && Math.random() < .6 ? played : all) }, { type: 'retouche', k: r, s: RETOUCHES[r].suit ? any(SUITS) : '' }];
}
export function buy(g, i) {
  const o = g.offers[i], c = priceOf(o); if (o.sold) return 'Déjà vendu.'; if (g.tickets < c) return 'Il te manque des tickets.'; if (o.type === 'bonus' && g.bonus.length >= SLOTS) return 'Tes 5 places sont prises : vends une carte bonus.';
  g.tickets -= c; o.sold = true;
  if (o.type === 'bonus') g.bonus.push({ k: o.k, n: 0 }); else if (o.type === 'fusee') g.levels[o.k] = (g.levels[o.k] || 1) + 1; else g.touch = { k: o.k, s: o.s, ids: shuffle(g.deck.map(c => c.id)).slice(0, 8) };
  return '';
}
export function reroll(g) { if (g.tickets < g.reroll) return false; g.tickets -= g.reroll++; stock(g, true); return true; }
export function sell(g, i) { const [b] = g.bonus.splice(i, 1); g.tickets += resale(b); return resale(b); }
export const move = (g, i, d) => { const j = i + d; if (j < 0 || j >= g.bonus.length) return i; [g.bonus[i], g.bonus[j]] = [g.bonus[j], g.bonus[i]]; return j; };
export function touch(g, ids) {
  const { k, s } = g.touch, t = RETOUCHES[k]; ids = ids.slice(0, t.n);
  for (const id of ids) { const c = byId(g, id); if (t.e) c.e = t.e; else if (k === 'ciseaux') { if (g.deck.length > 12) g.deck = g.deck.filter(q => q.id !== id); } else if (k === 'decalque') g.deck.push({ ...c, id: g.next++ }); else if (k === 'pinceau') c.s = s; else c.r = c.r === 14 ? 2 : c.r + 1; } g.touch = null;
}
/** Quelle carte bonus le miroir n° i imite-t-il ? */
export const BONUS_AT = (g, i) => { const e = effect(g.bonus, i); return e.d.name ? e.b.k : ''; };
