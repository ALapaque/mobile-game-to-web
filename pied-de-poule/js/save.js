// Progression, gardée dans le navigateur.
import { JERSEYS, BALLS } from './matchs.js';
const KEY = 'pied-de-poule.v1', int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
const fresh = () => ({ level: 1, coins: 0, best: 0, jerseys: ['classique'], jersey: 'classique', balls: ['cuir'], ball: 'cuir', seen: {}, sound: true, music: true, vibe: true, light: false });
function load() {
  const s = fresh(); try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {}; s.level = int(d.level, 1, 1e6); s.coins = int(d.coins, 0, 1e12); s.best = int(d.best, 0, 1e6);
    for (const [k, one, L] of [['jerseys', 'jersey', JERSEYS], ['balls', 'ball', BALLS]]) { s[k] = L.filter(j => !j.cost || d[k]?.includes?.(j.id)).map(j => j.id); if (s[k].includes(d[one])) s[one] = d[one]; }
    if (d.seen && typeof d.seen === 'object') for (const k of ['gardien', 'mur', 'passe', 'bache', 'tir2']) s.seen[k] = !!d.seen[k]; for (const k of ['sound', 'music', 'vibe']) s[k] = d[k] !== false; s.light = !!d.light;
  } catch { /* stockage indisponible ou abîmé : nouvelle partie */ } return s;
}
export const save = load();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } }
export function wipe() { const { sound, music, vibe, light } = save; Object.assign(save, fresh(), { sound, music, vibe, light }); persist(); }
