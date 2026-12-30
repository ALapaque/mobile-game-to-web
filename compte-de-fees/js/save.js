// Progression et partie en cours, gardées dans le navigateur.
const KEY = 'compte-de-fees.v1', fresh = () => ({ level: 1, game: null, sound: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, g = d.game;
  save.level = int(d.level, 1, 99999); save.sound = d.sound !== false;
  // src : la grille commencée. Si elle change dans une nouvelle version, la partie repart de zéro.
  if (g && g.level === save.level && typeof g.src === 'string' && Array.isArray(g.at) && Array.isArray(g.keys)) save.game = { level: g.level, src: g.src, at: g.at.map(v => int(v, -1, 99)), keys: g.keys.map(v => int(v, 0, 99)), hints: int(g.hints, 0, 3) };
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound }); persist(); };
