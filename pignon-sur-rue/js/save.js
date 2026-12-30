// Bourse et progression, gardées dans le navigateur. Les jetons sont fictifs : rien ne s'achète et rien ne se retire.
import { QUARTIERS } from './quartiers.js';
const KEY = 'pignon-sur-rue.v1', fresh = () => ({ bourse: 500, mise: 50, quartier: 0, ouverts: 1, record: 0, meilleur: 0, tour: null, sound: true, music: true });
const num = (v, a, b, d = a) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d, int = (v, a, b, d) => Math.floor(num(v, a, b, d));
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {};
  save.bourse = int(d.bourse, 0, 1e12, 500); save.mise = int(d.mise, 10, 50000, 50); save.ouverts = int(d.ouverts, 1, QUARTIERS.length); save.quartier = int(d.quartier, 0, save.ouverts - 1);
  save.record = int(d.record, 0, 9999); save.meilleur = num(d.meilleur, 0, 1e9); save.sound = d.sound !== false; save.music = d.music !== false;
  const t = d.tour; if (t && Array.isArray(t.xs) && t.xs.every(Number.isFinite) && Array.isArray(t.ks) && t.xs.length === t.n + 1 && t.ks.length === t.xs.length && t.n < 9999 && ['mise', 'n', 'plus', 'fois', 'serie', 'garde', 'depuis'].every(k => Number.isFinite(t[k]))) save.tour = t;
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, music: save.music }); persist(); };
