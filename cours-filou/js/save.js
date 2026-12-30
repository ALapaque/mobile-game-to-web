// Progression, gardée dans le navigateur.
import { POWERS, SKINS, COSTS, missions } from './data.js';
const KEY = 'cours-filou.v1', int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
const fresh = () => ({ best: 0, far: 0, coins: 0, up: Object.fromEntries(POWERS.map(p => [p.id, 0])), skins: ['filou'], skin: 'filou', set: 0, prog: [0, 0, 0], seen: false, sound: true, music: true, vibe: true, light: false, ratio: 0 });
function load() {
  const s = fresh(); try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {}; s.best = int(d.best, 0, 1e12); s.far = int(d.far, 0, 1e9); s.coins = int(d.coins, 0, 1e12); s.set = int(d.set, 0, 9999);
    for (const p of POWERS) s.up[p.id] = int(d.up?.[p.id], 0, COSTS.length); s.skins = SKINS.filter(k => !k.cost || d.skins?.includes?.(k.id)).map(k => k.id); if (s.skins.includes(d.skin)) s.skin = d.skin;
    s.prog = missions(s.set).map((m, i) => int(d.prog?.[i], 0, m.n)); s.seen = !!d.seen; for (const k of ['sound', 'music', 'vibe']) s[k] = d[k] !== false; s.light = !!d.light; s.ratio = +d.ratio || 0;
  } catch { /* stockage indisponible ou abîmé : nouvelle partie */ } return s;
}
export const save = load();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } }
export function wipe() { const { sound, music, vibe, light } = save; Object.assign(save, fresh(), { sound, music, vibe, light }); persist(); }
