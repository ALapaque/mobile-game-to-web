// Joueurs, réglages, partie en cours et derniers tableaux, gardés dans le navigateur.
import { MIN, MAX, TOURS, PTS, conseil } from './regles.js';
import { THEMES } from './mots.js';
const KEY = 'croute-que-croute.v1', PHASES = ['voir', 'dessin', 'debat', 'vote', 'presse', 'devine', 'fin'];
export const MURS = 12;
const fresh = () => ({ joueurs: [0, 1, 2, 3].map(k => ({ nom: '', k, pts: 0 })), auto: true, tours: conseil(4), themes: Object.keys(THEMES), vus: [], son: true, parties: 0, partie: null, galerie: [] });
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const ligne = d => Array.isArray(d) && d.length >= 2 && d.length % 2 === 0 && d.length <= 2 * PTS && d.every(Number.isFinite);
function valide(p, n) {
  if (!p || !PHASES.includes(p.phase) || !ent(p.i, 0, n) || !ent(p.faux, 0, n - 1) || !ent(p.tours, 1, 99) || typeof p.mot !== 'string' || !THEMES[p.theme]) return false;
  if (!Array.isArray(p.ordre) || p.ordre.length !== n || new Set(p.ordre).size !== n || !p.ordre.every(i => ent(i, 0, n - 1))) return false;
  if (!Array.isArray(p.traits) || p.traits.length > p.tours * n || !p.traits.every(t => t && ent(t.j, 0, n - 1) && ligne(t.d))) return false;
  if (['presse', 'devine'].includes(p.phase) && !ent(p.cible, 0, n - 1)) return false;
  return p.phase !== 'fin' || ['artistes', 'fuite', 'mot'].includes(p.gagne);
}
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    const js = Array.isArray(d.joueurs) ? d.joueurs.filter(j => j && typeof j.nom === 'string').slice(0, MAX) : [];
    if (js.length >= MIN) { const pris = new Set(); save.joueurs = js.map(j => { let k = ent(j.k, 0, MAX - 1) && !pris.has(j.k) ? j.k : 0; while (pris.has(k)) k++; pris.add(k); return { nom: j.nom.slice(0, 12), k, pts: ent(j.pts, 0, 1e6) ? j.pts : 0 }; }); }
    const n = save.joueurs.length; save.auto = d.auto !== false; save.tours = !save.auto && ent(d.tours, 1, TOURS) ? d.tours : conseil(n);
    const th = Array.isArray(d.themes) ? d.themes.filter(k => THEMES[k]) : []; if (th.length) save.themes = th;
    save.vus = Array.isArray(d.vus) ? d.vus.filter(v => typeof v === 'string').slice(-400) : [];
    save.galerie = Array.isArray(d.galerie) ? d.galerie.filter(g => g && typeof g.mot === 'string' && Array.isArray(g.traits) && g.traits.every(t => t && ent(t.k, 0, MAX - 1) && ligne(t.d))).slice(-MURS) : [];
    save.son = d.son !== false; save.parties = ent(d.parties, 0, 1e6) ? d.parties : 0;
    if (valide(d.partie, n)) save.partie = d.partie;
  }
} catch { /* stockage indisponible ou abîmé : nouvel atelier */ }
export const persist = () => {
  const ecrit = () => localStorage.setItem(KEY, JSON.stringify(save));
  // Stockage plein : les vieux tableaux laissent la place à la partie en cours
  try { ecrit(); } catch { try { save.galerie = save.galerie.slice(-2); ecrit(); } catch { /* navigation privée */ } }
};
