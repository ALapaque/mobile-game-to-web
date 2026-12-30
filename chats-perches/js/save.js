// Progression et partie en cours, gardées dans le navigateur.
const KEY = 'chats-perches.v1', fresh = () => ({ level: 1, game: null, sound: true, auto: true });
const list = v => Array.isArray(v) ? v.filter(Number.isInteger) : [], int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, g = d.game;
  save.level = int(d.level, 1, 99999); save.sound = d.sound !== false; save.auto = d.auto !== false;
  if (g && g.level === save.level) save.game = { level: g.level, cats: list(g.cats), shut: list(g.shut), bad: list(g.bad), hearts: int(g.hearts, 0, 3), hints: int(g.hints, 0, 3) };
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, auto: save.auto }); persist(); };
