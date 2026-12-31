// Progression, gardée dans le navigateur sous une seule clé.
import { HEROS, BATIMENTS, DEPART, CAMP_MAX, ETOILES, maxFor, cap, rate, HEURES } from './data.js';
const KEY = 'nain-porte-quoi.v1', int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
const fresh = () => ({ level: 1, pieces: 0, grillades: 0, cartes: 1, rate: 0, heroes: Object.fromEntries(DEPART.map(id => [id, { lv: 1, stars: 0, cards: 0 }])), team: ['bernadette', null, 'raymond', 'colette', null], camp: { accueil: 1, atelier: 1, buvette: 1, infirmerie: 0, brocante: 0, cabine: 1 }, since: { buvette: Date.now(), brocante: Date.now() }, seen: {}, auto: false, sound: true, music: true, vibe: true, light: false, ratio: 0 });
function load() {
  const s = fresh(); try {
    const d = JSON.parse(localStorage.getItem(KEY)); if (!d || typeof d !== 'object') return s; s.level = int(d.level, 1, 9999); for (const k of ['pieces', 'grillades']) s[k] = int(d[k], 0, 1e15); s.cartes = int(d.cartes, 0, 9999); s.rate = int(d.rate, 0, 9);
    s.camp.accueil = int(d.camp?.accueil, 1, CAMP_MAX); for (const b of BATIMENTS) if (b.id !== 'accueil' && b.id !== 'cabine') s.camp[b.id] = int(d.camp?.[b.id], s.camp[b.id], maxFor(b.id, s.camp.accueil));
    for (const h of HEROS) { const q = d.heroes?.[h.id]; if (q) s.heroes[h.id] = { lv: int(q.lv, 1, cap(CAMP_MAX)), stars: int(q.stars, 0, ETOILES.length), cards: int(q.cards, 0, 999) }; }
    if (Array.isArray(d.team)) { const t = [0, 1, 2, 3, 4].map(i => s.heroes[d.team[i]] ? d.team[i] : null).map((id, i, a) => a.indexOf(id) === i ? id : null); if (t.some(Boolean)) s.team = t; }
    for (const k in s.since) s.since[k] = Math.min(Date.now(), int(d.since?.[k], 0, 1e14) || Date.now()); if (d.seen && typeof d.seen === 'object') for (const k in d.seen) s.seen[k] = !!d.seen[k]; for (const k of ['sound', 'music', 'vibe']) s[k] = d[k] !== false; s.auto = !!d.auto; s.light = !!d.light; s.ratio = +d.ratio || 0;
  } catch { /* stockage indisponible ou abîmé : nouvelle partie */ } return s;
}
export const save = load();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } }
export function wipe() { const { sound, music, vibe, light } = save; Object.assign(save, fresh(), { sound, music, vibe, light }); persist(); }
/** Ce qu'un bâtiment a produit depuis la dernière visite, huit heures au plus. */
export const stock = id => Math.floor(rate(id, save.camp[id]) * Math.min(HEURES, Math.max(0, Date.now() - save.since[id]) / 36e5));
