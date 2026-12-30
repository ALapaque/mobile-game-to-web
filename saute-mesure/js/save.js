// Progression, gardée dans le navigateur.
import { MORCEAUX } from './morceaux.js';
import { TENUES } from './dessins.js';
const KEY = 'saute-mesure.v1', int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
const fresh = () => ({ level: 1, last: 1, scores: Object.fromEntries(MORCEAUX.map(m => [m.id, { concert: 0, repet: 0, essais: 0, pile: 0, notes: [] }])), skin: 'tambour', vu: { saut: 0, cloche: 0, peau: 0, porte: 0, vol: 0 }, sound: true, music: true, decal: 0 });
function load() {
  const s = fresh(); try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {}; s.level = int(d.level, 1, MORCEAUX.length); s.last = int(d.last, 1, s.level);
    for (const id in s.scores) { const q = d.scores?.[id] || {}; s.scores[id] = { concert: int(q.concert, 0, 100), repet: int(q.repet, 0, 100), essais: int(q.essais, 0, 1e6), pile: int(q.pile, 0, 100), notes: Array.isArray(q.notes) ? [0, 1, 2].filter(i => q.notes.includes(i)) : [] }; }
    for (const k in s.vu) s.vu[k] = int(d.vu?.[k], 0, 99); for (const k of ['sound', 'music']) s[k] = d[k] !== false; s.decal = Number.isFinite(+d.decal) ? Math.max(-200, Math.min(400, Math.round(+d.decal))) : 0;
    const t = TENUES.find(t => t.id === d.skin); if (t && t.prix <= notes(s)) s.skin = t.id;
  } catch { /* stockage indisponible ou abîmé : nouvelle partie */ } return s;
}
export const notes = s => Object.values(s.scores).reduce((n, q) => n + q.notes.length, 0);
export const save = load();
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { const { sound, music, decal } = save; Object.assign(save, fresh(), { sound, music, decal }); persist(); };
