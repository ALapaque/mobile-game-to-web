// Progression et partie en cours, gardées dans le navigateur.
const KEY = 'anneaux-siffleurs.v1', fresh = () => ({ level: 1, game: null, seen: [], sound: true, hearts: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, g = d.game;
  save.level = int(d.level, 1, 99999); save.sound = d.sound !== false; save.hearts = d.hearts !== false; if (Array.isArray(d.seen)) save.seen = d.seen.filter(s => typeof s === 'string');
  if (g && g.level === save.level && Array.isArray(g.turn) && Array.isArray(g.on)) save.game = { level: g.level, turn: g.turn.map(v => int(v, -99999, 99999)), on: g.on.map(Boolean), hearts: int(g.hearts, 1, 3), hints: int(g.hints, 0, 3), cut: int(g.cut, 0, 1), more: int(g.more, 0, 1) };
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, hearts: save.hearts }); persist(); };
