// Progression et pièce en cours, gardées dans le navigateur.
const KEY = 'sacre-bazar.v1', fresh = () => ({ level: 1, game: null, sound: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a, ints = a => Array.isArray(a) ? a.map(v => int(v, 0, 99)) : [];
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, g = d.game;
  save.level = int(d.level, 1, 99999); save.sound = d.sound !== false;
  // sig : les objets de la pièce commencée. S'ils changent dans une nouvelle version, elle repart de zéro.
  if (g && g.level === save.level && typeof g.sig === 'string' && Array.isArray(g.at)) save.game = { level: g.level, sig: g.sig, at: g.at.map(ints), keys: ints(g.keys), ouverts: ints(g.ouverts), hints: int(g.hints, 0, 3) };
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound }); persist(); };
