// Progression, gardée dans le navigateur sous une seule clé.
import { RES, SITES, OISEAUX, ETAPES } from './data.js';
const KEY = 'froid-de-canard.v1', int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a, obj = v => v && typeof v === 'object' ? v : {};
const fresh = () => ({ level: 1, partie: null, vu: 0, sound: true, music: true, vibe: true, light: false, ratio: 0 });
const lit = b => Object.fromEntries(RES.map(r => [r, int(obj(b)[r], 0, 1e6)]));
function partie(p) {
  if (!p || typeof p !== 'object') return null; const S = {}; for (const k in SITES) { const s = obj(obj(p.sites)[k]); S[k] = { n: int(s.n, 0, SITES[k].cout.length), paye: Object.fromEntries(Object.entries(lit(s.paye)).filter(([, n]) => n)) }; }
  const liste = (l, ok) => Array.isArray(l) ? l.filter(k => typeof k === 'string' && ok(k)) : [];
  return { stock: lit(p.stock), sites: S, casse: liste(p.casse, k => ['village', 'lac', 'mine', 'fort'].includes(k)), oiseaux: liste(p.oiseaux, k => k in OISEAUX), etape: int(p.etape, 0, ETAPES.length - 1), exped: int(p.exped, 0, 9999), general: !!p.general, parti: !!p.parti, feu: int(p.feu, 0, 999), temps: int(p.temps, 0, 1e8), stats: { casse: int(obj(p.stats).casse, 0, 1e9), betes: int(obj(p.stats).betes, 0, 1e9) } };
}
function load() { const s = fresh(); try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; s.partie = partie(d.partie); s.level = s.partie ? s.partie.etape + 1 : 1; s.vu = int(d.vu, 0, 1e14); for (const k of ['sound', 'music', 'vibe']) s[k] = d[k] !== false; s.light = !!d.light; s.ratio = +d.ratio || 0; } catch { /* stockage indisponible ou abîmé : nouvelle partie */ } return s; }
export const save = load();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } }
export function wipe() { save.partie = null; save.level = 1; save.vu = 0; persist(); }
