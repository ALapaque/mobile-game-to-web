// Modèles, réglages et partie en cours, gardés dans le navigateur sous une seule clé.
import { MIN, MAX, LONGUEURS } from './regles.js';
import { THEMES } from './questions.js';
const KEY = 'portrait-crache.v1', PHASES = ['question', 'passe', 'crache', 'verdict', 'fin'];
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, txt = v => typeof v === 'string' && v.length < 200;
export const save = { joueurs: [0, 1, 2, 3].map(k => ({ nom: '', k })), themes: Object.keys(THEMES), nb: 8, vus: [], son: true, partie: null };
function valide(p, n) {
  if (!p || p.n !== n || !PHASES.includes(p.phase)) return false;
  const l = p.questions, voix = v => Array.isArray(v) && v.length === n && v.every(x => ent(x, 0, n - 1));
  if (!Array.isArray(l) || !l.length || l.length > 60 || !l.every(txt) || !ent(p.q, 0, l.length - 1) || !ent(p.i, 0, n)) return false;
  if (!Array.isArray(p.salles) || !p.salles.every(s => s && txt(s.q) && voix(s.votes) && Array.isArray(s.elus) && s.elus.every(x => ent(x, 0, n - 1)))) return false;
  if (!Array.isArray(p.votes) || !p.votes.every(x => x == null || ent(x, 0, n - 1))) return false;
  if (['question', 'passe'].includes(p.phase)) { if (p.i >= n) return false; for (let i = 0; i < p.i; i++) if (!ent(p.votes[(p.q + i) % n], 0, n - 1)) return false; }
  if (p.phase === 'crache' && !(voix(p.votes) && voix(p.tirs) && ent(p.fait, 0, n))) return false;
  return !['verdict', 'fin'].includes(p.phase) || p.salles.length > 0;
}
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    const js = Array.isArray(d.joueurs) ? d.joueurs.filter(j => j && typeof j.nom === 'string').slice(0, MAX) : [];
    // Un modèle différent pour chacun, même si la sauvegarde a été abîmée
    if (js.length >= MIN) { const pris = new Set(); save.joueurs = js.map(j => { let k = ent(j.k, 0, MAX - 1) ? j.k : 0; while (pris.has(k)) k = (k + 1) % MAX; pris.add(k); return { nom: j.nom.slice(0, 12), k }; }); }
    const th = Array.isArray(d.themes) ? Object.keys(THEMES).filter(k => d.themes.includes(k)) : []; if (th.length) save.themes = th;
    if (LONGUEURS.includes(d.nb)) save.nb = d.nb;
    save.vus = Array.isArray(d.vus) ? d.vus.filter(txt).slice(-400) : []; save.son = d.son !== false;
    if (valide(d.partie, save.joueurs.length)) save.partie = d.partie;
  }
} catch { /* stockage indisponible ou abîmé : nouvelle exposition */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
