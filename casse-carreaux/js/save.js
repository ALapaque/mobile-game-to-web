// Progression et parties en cours, gardées dans le navigateur.
import { SHAPES } from './regles.js';
const KEY = 'casse-carreaux.v1', fresh = () => ({ level: 1, best: 0, sound: true, free: null, site: null, seen: false, last: 'free' });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
const game = g => {
  if (!g || !Array.isArray(g.board) || g.board.length !== 64 || !Array.isArray(g.tray) || g.tray.length !== 3) return null;
  const tray = g.tray.map(p => p && SHAPES[p.s] ? { s: p.s, c: int(p.c, 1, 7), g: int(p.g, -1, SHAPES[p.s].cells.length - 1) } : null); if (!tray.some(Boolean)) return null;
  return { board: g.board.map(v => int(v, 0, 8)), tray, score: int(g.score, 0, 1e9), streak: int(g.streak, 0, 999), miss: int(g.miss, 0, 3), goal: int(g.goal, 0, 99), level: int(g.level, 0, 99999), start: int(g.start, 0, 1e9), pop: int(g.pop, 0, 1e9), rec: int(g.rec, 0, 1e9) };
};
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {};
  save.level = int(d.level, 1, 99999); save.best = int(d.best, 0, 1e9); save.sound = d.sound !== false; save.seen = !!d.seen; save.last = d.last === 'site' ? 'site' : 'free'; save.free = game(d.free); save.site = game(d.site);
  if (save.site && save.site.level !== save.level) save.site = null;
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound }); persist(); };
