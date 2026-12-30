// Les bots. Au poker ils estiment leurs chances en tirant la fin du coup au hasard ; au blackjack ils suivent la stratégie de base.
import { force, total, valeur } from './regles.js';
export const BETES = {
  chouette: { nom: 'Minuit', agr: .5, large: -.02, bluff: .05 }, herisson: { nom: 'Piquette', agr: .75, large: .02, bluff: .1 },
  crapaud: { nom: 'Baveux', agr: .3, large: .07, bluff: .03 }, blaireau: { nom: 'Barbichet', agr: .55, large: 0, bluff: .06 },
  cigogne: { nom: 'Gisèle', agr: .4, large: -.04, bluff: .04 }, taupe: { nom: 'Lorgnon', agr: .45, large: .09, bluff: .08 },
  lievre: { nom: 'Fanfan', agr: .9, large: .04, bluff: .14 }, tortue: { nom: 'Turbo', agr: .25, large: -.05, bluff: .02 },
};
const avant = (a, b) => { const x = Math.max(a >> 2, b >> 2), y = Math.min(a >> 2, b >> 2); return x === y ? 20 + x * 2 : x + y * .55 + ((a & 3) === (b & 3) ? 2 : 0) + (x - y === 1 ? 1.5 : x - y === 2 ? .7 : 0); };
/** Part du pot espérée contre n adversaires. serre : ils ont relancé, donc leurs mains sont meilleures que la moyenne. */
export function chances(moi, board, n, serre = 0, tours = 220) {
  const vus = new Set([...moi, ...board]), reste = []; for (let c = 0; c < 52; c++) if (!vus.has(c)) reste.push(c); let s = 0;
  for (let t = 0; t < tours; t++) {
    let k = 0; const pioche = () => { const j = k + Math.floor(Math.random() * (reste.length - k)), c = reste[j]; reste[j] = reste[k]; reste[k++] = c; return c; };
    const b = board.slice(), adv = []; for (let i = 0; i < n; i++) { let h = [pioche(), pioche()]; for (let q = 0; q < serre && k < 36; q++) { const o = [pioche(), pioche()]; if (avant(...o) > avant(...h)) h = o; } adv.push(h); }
    while (b.length < 5) b.push(pioche());
    const f = force([...moi, ...b]); let ex = 1, perdu = false; for (const h of adv) { const g = force([...h, ...b]); if (g > f) { perdu = true; break; } if (g === f) ex++; } if (!perdu) s += 1 / ex;
  }
  return s / tours;
}
/** Rend { a: 'passe' | 'suit' | 'relance', x }. */
export function poker(S, i) {
  const p = S.p[i], ca = BETES[p.av] || BETES.blaireau, max = Math.max(...S.p.map(q => q?.mise || 0)), du = Math.min(p.stack, max - p.mise), pot = S.p.reduce((s, q) => s + (q?.total || 0), 0), adv = S.p.filter((q, k) => q && k !== i && q.cartes?.length && !q.couche).length;
  const eq = chances(p.cartes, S.board, adv, Math.min(3, S.relances)), juste = 1 / (adv + 1), al = Math.random(), relance = part => ({ a: 'relance', x: Math.round((max + Math.max(S.bb, (pot + du) * part)) / 10) * 10 });
  const taille = .4 + Math.random() * .45;
  if (!du) { if (eq > juste + .16 && al < .45 + ca.agr * .5 || eq > juste - .1 && al < ca.bluff * (adv < 3 ? 1.6 : .6)) return relance(S.rue ? taille : .75); return { a: 'suit' }; }
  const cote = du / (pot + du), gros = du / (du + p.stack), garde = .02 + gros * .12 - ca.large;
  if (eq > Math.min(.86, juste + .2 + S.relances * .09) && al < .35 + ca.agr * .55) return eq > .8 && S.relances > 1 ? { a: 'relance', x: p.mise + p.stack } : relance(S.rue ? taille : .8);
  if (eq > cote + garde) return { a: 'suit' };
  if (S.relances < 2 && gros < .2 && al < ca.bluff * .5) return relance(taille);
  return { a: 'passe' };
}
/** Rend 'carte' | 'reste' | 'double' | 'separe'. */
export function blackjack(m, banque, peut) {
  const d = valeur(banque), { t, souple } = total(m.c);
  if (peut.separe) { const v = valeur(m.c[0]); if (v === 11 || v === 8 || v === 9 && d !== 7 && d < 10 || (v === 7 || v === 3 || v === 2) && d < 8 || v === 6 && d < 7) return 'separe'; }
  if (peut.double) { if (!souple && (t === 11 || t === 10 && d < 10 || t === 9 && d > 2 && d < 7) || souple && t < 19 && t > 12 && d > 3 && d < 7) return 'double'; }
  if (souple) return t < 18 || t === 18 && d > 8 ? 'carte' : 'reste';
  return t < 12 || t === 12 && (d < 4 || d > 6) || t < 17 && d > 6 ? 'carte' : 'reste';
}
export const miser = p => { const n = [10, 20, 20, 50, 50, 100][Math.floor(Math.random() * 6)] * (BETES[p.av]?.agr > .7 && Math.random() < .3 ? 2 : 1); return Math.min(p.stack, n); };
