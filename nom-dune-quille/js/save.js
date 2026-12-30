// Équipes, réglages et partie en cours, gardés dans le navigateur.
import { MIN, MAX, MANCHES, DUREES, JOKERS } from './regles.js';
import { THEMES } from './questions.js';
const KEY = 'nom-dune-quille.v1', PHASES = ['passe', 'question', 'scores', 'fin'];
export const save = { equipes: [0, 1].map(k => ({ nom: '', k })), manches: 3, duree: 60, themes: Object.keys(THEMES), vus: [], son: true, partie: null };
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, liste = (l, a, b) => Array.isArray(l) && l.every(v => ent(v, a, b));
export const trouver = (theme, q) => THEMES[theme]?.questions.find(x => x.q === q);
function valide(p, n) {
  if (!p || !PHASES.includes(p.phase) || p.n !== n || !ent(p.manches, 1, 20) || !liste(p.file, 0, n - 1) || !ent(p.i, 0, p.file.length)) return false;
  if (!liste(p.scores, 0, 1e6) || p.scores.length !== n || !Array.isArray(p.jokers) || p.jokers.length !== n || !p.jokers.every(j => Array.isArray(j) && j.every(x => JOKERS.includes(x)))) return false;
  if (p.choix && !(Array.isArray(p.choix) && p.choix.length && p.choix.every(k => THEMES[k]))) return false;
  if (p.phase !== 'fin' && p.i >= p.file.length) return false;
  const t = p.tour; return p.phase !== 'question' || !!(t && trouver(t.theme, t.q) && t.reste >= 0 && liste(t.tombees, 0, 8));
}
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    const e = Array.isArray(d.equipes) ? d.equipes.filter(x => x && typeof x.nom === 'string').slice(0, MAX) : [];
    if (e.length >= MIN) { const pris = new Set(); save.equipes = e.map(x => { let k = x.k; if (!ent(k, 0, MAX - 1) || pris.has(k)) k = [0, 1, 2, 3, 4, 5].find(y => !pris.has(y)); pris.add(k); return { nom: x.nom.slice(0, 14), k }; }); }
    if (MANCHES.includes(d.manches)) save.manches = d.manches;
    if (DUREES.includes(d.duree)) save.duree = d.duree;
    const th = Array.isArray(d.themes) ? d.themes.filter(k => THEMES[k]) : []; if (th.length) save.themes = th;
    save.vus = Array.isArray(d.vus) ? d.vus.filter(v => typeof v === 'string').slice(-400) : [];
    save.son = d.son !== false;
    if (valide(d.partie, save.equipes.length)) save.partie = d.partie;
  }
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
