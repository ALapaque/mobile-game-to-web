// Progression, gardée dans le navigateur.
import { BALLS } from './ballons.js';
const KEY = 'panier-perce.v1', fresh = () => ({ level: 1, best: 0, plumes: 0, owned: ['orange'], ball: 'orange', sound: true, last: 'level' });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, ids = BALLS.map(b => b.id);
  save.level = int(d.level, 1, 99999); save.best = int(d.best, 0, 1e9); save.plumes = int(d.plumes, 0, 1e9); save.sound = d.sound !== false;
  if (Array.isArray(d.owned)) save.owned = [...new Set(['orange', ...d.owned.filter(k => ids.includes(k))])];
  if (save.owned.includes(d.ball)) save.ball = d.ball;
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound }); persist(); };
