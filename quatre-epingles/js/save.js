// Progression et partie en cours, gardées dans le navigateur.
const KEY = 'quatre-epingles.v1', fresh = () => ({ level: 1, game: null, clean: [], sound: true, chalk: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, g = d.game;
  save.level = int(d.level, 1, 99999); save.sound = d.sound !== false; save.chalk = d.chalk !== false; if (Array.isArray(d.clean)) save.clean = d.clean.filter(Number.isInteger).slice(-400);
  if (g && g.level === save.level && Array.isArray(g.out)) save.game = { level: g.level, part: int(g.part, 0, 9), n: int(g.n, 0, 999), out: g.out.filter(Number.isInteger), spare: int(g.spare, 1, 4), flaw: g.flaw === true, hints: int(g.hints, 0, 3) };
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, chalk: save.chalk }); persist(); };
