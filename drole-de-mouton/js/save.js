// Troupeau, réglages et partie en cours, gardés dans le navigateur.
import { MIN, MAX, borne, conseil } from './regles.js';
import { THEMES } from './mots.js';
const KEY = 'drole-de-mouton.v1', PHASES = ['distribue', 'parole', 'vote', 'tonte', 'devine', 'fin'], ROLES = ['mouton', 'loup', 'renard'];
const fresh = () => ({ joueurs: [0, 1, 2, 3].map(k => ({ nom: '', k, pts: 0 })), ...conseil(4), auto: true, themes: Object.keys(THEMES), vus: [], son: true, parties: 0, partie: null });
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
function valide(p, n) {
  if (!p || !PHASES.includes(p.phase) || !Array.isArray(p.roles) || p.roles.length !== n || !p.roles.every(r => ROLES.includes(r))) return false;
  if (!Array.isArray(p.mots) || p.mots.length !== 2 || !p.mots.every(m => typeof m === 'string') || !Array.isArray(p.morts) || !p.morts.every(i => ent(i, 0, n - 1))) return false;
  if (!ent(p.i, 0, n) || !ent(p.tour, 1, 99) || !ent(p.debut, 0, n - 1) || (['tonte', 'devine'].includes(p.phase) && !ent(p.cible, 0, n - 1))) return false;
  return p.phase !== 'fin' || ['mouton', 'intrus', 'renard'].includes(p.gagne?.camp);
}
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    const js = Array.isArray(d.joueurs) ? d.joueurs.filter(j => j && typeof j.nom === 'string').slice(0, MAX) : [];
    if (js.length >= MIN) save.joueurs = js.map((j, i) => ({ nom: j.nom.slice(0, 12), k: ent(j.k, 0, MAX - 1) ? j.k : i, pts: ent(j.pts, 0, 1e6) ? j.pts : 0 }));
    save.auto = d.auto !== false; const n = save.joueurs.length;
    Object.assign(save, save.auto ? conseil(n) : borne(n, +d.loups || 0, +d.renards || 0));
    const th = Array.isArray(d.themes) ? d.themes.filter(k => THEMES[k]) : []; if (th.length) save.themes = th;
    save.vus = Array.isArray(d.vus) ? d.vus.filter(v => typeof v === 'string').slice(-400) : [];
    save.son = d.son !== false; save.parties = ent(d.parties, 0, 1e6) ? d.parties : 0;
    if (valide(d.partie, n)) save.partie = d.partie;
  }
} catch { /* stockage indisponible ou abîmé : nouveau troupeau */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
