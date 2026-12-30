// Progression et partie en cours, gardées dans le navigateur.
import { kinds } from './jardin.js';
const KEY = 'carpe-duo.v1', fresh = () => ({ level: 1, game: null, sound: true, music: true, dim: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}, g = d.game;
  save.level = int(d.level, 1, 99999); for (const k of ['sound', 'music', 'dim']) save[k] = d[k] !== false;
  const n = g?.pos?.length, bits = a => Array.isArray(a) && a.length === n;
  if (n && g.level === save.level && bits(g.kind) && bits(g.on) && bits(g.back) && g.pos.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isInteger)) && g.kind.every(k => Number.isInteger(k) && k >= 0 && k < 36))
    save.game = { level: g.level, pos: g.pos, kind: g.kind, on: g.on.map(Boolean), back: g.back.map(Boolean), decor: Array.isArray(g.decor) ? g.decor.filter(d => Array.isArray(d) && kinds(d[0]) && d[1] >= 0 && d[1] <= 1 && d[2] >= 0 && d[2] <= 1) : [], hints: int(g.hints, 0, 3), mixes: int(g.mixes, 0, 3) };
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, music: save.music, dim: save.dim }); persist(); };
