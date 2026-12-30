// Progression et partie en cours, gardées dans le navigateur.
const KEY = 'reunion-de-famille.v1', fresh = () => ({ level: 1, game: null, sound: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {};
  save.level = int(d.level, 1, 99999); save.sound = d.sound !== false;
  // main.js vérifie la partie avant de la reprendre
  if (d.game && d.game.level === save.level && d.game.s) save.game = d.game;
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound }); persist(); };
