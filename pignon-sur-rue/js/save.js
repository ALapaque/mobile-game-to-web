// Bourse et progression, gardées dans le navigateur. Les jetons sont fictifs : rien ne s'achète et rien ne se retire.
import { QUARTIERS } from './quartiers.js';
const KEY = 'pignon-sur-rue.v1', fresh = () => ({ bourse: 500, mise: 50, quartier: 0, ouverts: 1, record: 0, meilleur: 0, tour: null, passe: [], sound: true, music: true });
const num = (v, a, b, d = a) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d, int = (v, a, b, d) => Math.floor(num(v, a, b, d));
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {};
  save.bourse = int(d.bourse, 0, 1e12, 500); save.mise = int(d.mise, 10, 1e6, 50); save.ouverts = int(d.ouverts, 1, QUARTIERS.length); save.quartier = int(d.quartier, 0, save.ouverts - 1);
  save.record = int(d.record, 0, 9999); save.meilleur = num(d.meilleur, 0, 1e9); save.sound = d.sound !== false; save.music = d.music !== false;
  if (Array.isArray(d.passe)) save.passe = d.passe.filter(v => Number.isFinite(v) && v >= 0).slice(0, 12);
  const t = d.tour, ok = l => Array.isArray(l) && l.length === t.n + 1;
  if (t && ok(t.xs) && ok(t.ks) && t.xs.every(Number.isFinite) && t.n < 9999) {
    if (ok(t.cs) && t.cs.every(Number.isFinite) && ['mise', 'n', 'coef', 'garde'].every(k => Number.isFinite(t[k]))) save.tour = t;
    // Tour commencée avec les règles de la version 1 : elle est encaissée à son coefficient d'alors
    else if (Number.isFinite(t.mise * t.plus * t.fois)) save.bourse += Math.floor(t.mise * (1 + .14 * t.n + .014 * t.n * t.n + t.plus) * t.fois);
  }
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, music: save.music }); persist(); };
