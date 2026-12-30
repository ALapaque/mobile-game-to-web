// La partie en cours, les records et les cartes découvertes, gardés dans le navigateur.
import { BONUS, COMBOS } from './regles.js';
import { goal } from './partie.js';
const KEY = 'bouquet-final.v1', fresh = () => ({ g: null, seen: [], soir: 0, best: 0, bestCombo: '', wins: 0, sound: true });
const int = v => Number.isFinite(+v) ? Math.max(0, Math.floor(+v)) : 0;
export const save = fresh();
/** Une partie abîmée ou d'une version inconnue est abandonnée plutôt que de bloquer le jeu. */
function sane(g) {
  if (!g || !Array.isArray(g.deck) || g.deck.length < 5 || !['jeu', 'gain', 'stand', 'perdu'].includes(g.phase) || !(goal(g) > 0) || !Number.isFinite(g.tickets) || !Number.isFinite(g.score)) return null;
  const ids = new Set(g.deck.map(c => c.id)); if (!Array.isArray(g.bonus) || g.bonus.some(b => !BONUS[b.k]) || !Array.isArray(g.hand) || g.phase === 'jeu' && [...g.hand, ...g.pile].some(i => !ids.has(i))) return null;
  if (g.phase === 'gain' && !Array.isArray(g.gains) || g.phase === 'stand' && (!Array.isArray(g.offers) || g.offers.some(o => o.type === 'bonus' && !BONUS[o.k]))) return null; return g;
}
try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; Object.assign(save, { seen: (Array.isArray(d.seen) ? d.seen : []).filter(k => BONUS[k]), soir: int(d.soir), best: int(d.best), bestCombo: COMBOS[d.bestCombo] ? d.bestCombo : '', wins: int(d.wins), sound: d.sound !== false }); save.g = sane(d.g); } catch { /* stockage indisponible ou abîmé */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound }); persist(); };
