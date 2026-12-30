// Progression et partie en cours, gardées dans le navigateur.
const KEY = 'bar-a-sirops.v1', fresh = () => ({ level: 1, game: null, sound: true, signs: false });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, g = d.game;
  save.level = int(d.level, 1, 99999); save.sound = d.sound !== false; save.signs = d.signs === true;
  if (g && g.level === save.level && Array.isArray(g.v) && g.v.every(v => /^[a-l]{0,4}$/.test(v)) && Array.isArray(g.hid)) save.game = { level: g.level, v: g.v, hid: g.v.map((_, i) => int(g.hid[i], 0, 3)), extra: g.extra === true, hints: int(g.hints, 0, 3) };
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, signs: save.signs }); persist(); };
