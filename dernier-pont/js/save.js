// Progression du joueur, gardée dans le navigateur.
import { UPGRADES } from './data.js';
const KEY = 'dernier-pont.v1';
const fresh = () => ({ level: 1, coins: 0, up: Object.fromEntries(UPGRADES.map(u => [u.id, 0])), sound: true, music: true, vibe: true, light: false, seen: false, step: 0 });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;

function load() {
  const s = fresh();
  try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {};
    s.level = int(d.level, 1, 9999); s.coins = int(d.coins, 0, 1e12);
    for (const u of UPGRADES) s.up[u.id] = int(d.up?.[u.id], 0, u.max);
    s.sound = d.sound !== false; s.music = d.music !== false; s.vibe = d.vibe !== false; s.light = !!d.light; s.ratio = +d.ratio || 0; s.seen = !!d.seen; s.step = int(d.step, 0, 99);
  } catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
  return s;
}
export const save = load();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } }
export function wipe() { const { sound, music, vibe, light } = save; Object.assign(save, fresh(), { sound, music, vibe, light }); persist(); }
