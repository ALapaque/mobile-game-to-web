// Ce que le jeu garde dans le navigateur : l'ambiance, la scène, les secrets trouvés et les morceaux enregistrés.
import { lireEtat, VIDE } from './moteur.js';
const KEY = 'bric-a-broc.v1', PAS_MAX = 6000, EV_MAX = 300;
export const save = { amb: 0, etat: VIDE, secrets: [], morceaux: [], vu: false };
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
/** Un morceau : { n: nom, a: ambiance, l: longueur en pas, e: [[pas, état]…] } */
export function propre(m) {
  if (!m || !Array.isArray(m.e) || !m.e.length || m.e.length > EV_MAX) return null; let last = -1; const e = [];
  for (const x of m.e) { if (!Array.isArray(x) || !Number.isInteger(x[0]) || x[0] < last || x[0] > PAS_MAX || typeof x[1] !== 'string' || !lireEtat(x[1])) return null; last = x[0]; e.push([x[0], x[1]]); }
  return { n: String(m.n || 'Morceau').slice(0, 30), a: int(m.a, 0, 2), l: Math.max(last + 1, int(m.l, 1, PAS_MAX)), e };
}
/** Un lien court : les pas en base 36 et les états, séparés par des traits. « fin » évite qu'une messagerie coupe la ponctuation finale. */
export const coder = m => [m.a, m.l.toString(36), encodeURIComponent(m.n), ...m.e.map(([p, s]) => p.toString(36) + '.' + s), 'fin'].join('~');
export function decoder(t) { try { const [a, l, n, ...e] = t.replace(/~fin$/, '').split('~'); return propre({ a, l: parseInt(l, 36), n: decodeURIComponent(n), e: e.map(x => { const i = x.indexOf('.'); return [parseInt(x.slice(0, i), 36), x.slice(i + 1)]; }) }); } catch { return null; } }
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {};
  save.amb = int(d.amb, 0, 2); if (typeof d.etat === 'string' && lireEtat(d.etat)) save.etat = d.etat; save.vu = !!d.vu;
  if (Array.isArray(d.secrets)) save.secrets = [...new Set(d.secrets.filter(x => Number.isInteger(x) && x >= 0 && x < 9))];
  if (Array.isArray(d.morceaux)) save.morceaux = d.morceaux.map(propre).filter(Boolean).slice(0, 20);
} catch { /* stockage indisponible ou abîmé : on repart de zéro */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
