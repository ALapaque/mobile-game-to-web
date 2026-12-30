// Progression et partie en cours, gardées dans le navigateur.
const KEY = 'gelees-pressees.v1', fresh = () => ({ level: 1, game: null, seen: [], sound: true, clock: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, g = d.game;
  save.level = int(d.level, 1, 99999); save.sound = d.sound !== false; save.clock = d.clock !== false; if (Array.isArray(d.seen)) save.seen = d.seen.filter(s => typeof s === 'string');
  if (g && g.level === save.level && Array.isArray(g.at)) save.game = { level: g.level, at: g.at.filter(Array.isArray).map(a => a.map(v => int(v, -1, 99))), left: int(g.left, 0, 9999), out: int(g.out, 0, 99), hints: int(g.hints, 0, 3), spoon: int(g.spoon, 0, 1), more: int(g.more, 0, 1), ate: int(g.ate ?? -1, -1, 99) };
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, clock: save.clock }); persist(); };
