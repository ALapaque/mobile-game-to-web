// Progression et partie en cours, gardées dans le navigateur.
const KEY = 'bouillon-de-mots.v1', fresh = () => ({ level: 1, coins: 60, game: null, sound: true, music: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a, ints = (v, n) => Array.isArray(v) ? [...new Set(v.map(x => int(x, 0, n)))] : [];
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, g = d.game;
  save.level = int(d.level, 1, 99999); save.coins = d.coins == null ? 60 : int(d.coins, 0, 99999); save.sound = d.sound !== false; save.music = d.music !== false;
  if (g && g.level === save.level) save.game = { level: g.level, found: ints(g.found, 30), shown: ints(g.shown, 200), bonus: Array.isArray(g.bonus) ? g.bonus.filter(w => /^[a-z]{3,7}$/.test(w)) : [] };
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, music: save.music }); persist(); };
