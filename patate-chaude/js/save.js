// Joueurs, réglages et partie en cours, gardés dans le navigateur. La clé ne doit jamais changer.
import { MIN, MAX, FINS, MECHES } from './regles.js';
import { THEMES } from './themes.js';
const KEY = 'patate-chaude.v1', PHASES = ['theme', 'qui', 'bilan', 'fin'];
export const save = { joueurs: [0, 1, 2, 3].map(k => ({ nom: '', k })), themes: Object.keys(THEMES), fin: 3, meche: 'normale', tordus: true, vus: [], son: true, parties: 0, partie: null };
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, texte = v => typeof v === 'string' && v.length < 200, rien = v => v === null;
const carte = t => texte(t) || (Array.isArray(t) && t.length === 2 && t.every(texte));
function valide(p, n) {
  if (!p || !PHASES.includes(p.phase) || !ent(p.manche, 1, 9999) || !ent(p.tour, 0, n - 1) || !FINS.includes(p.fin)) return false;
  if (!Array.isArray(p.purees) || p.purees.length !== n || !p.purees.every(x => ent(x, 0, p.fin))) return false;
  if (!(rien(p.theme) || carte(p.theme)) || ![p.tordu, p.dernierTordu, p.gage].every(x => rien(x) || texte(x))) return false;
  return ['bilan', 'fin'].includes(p.phase) ? ent(p.touche, 0, n - 1) : true;
}
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    const js = Array.isArray(d.joueurs) ? d.joueurs.filter(j => j && typeof j.nom === 'string').slice(0, MAX) : [];
    if (js.length >= MIN) save.joueurs = js.map((j, i) => ({ nom: j.nom.slice(0, 12), k: ent(j.k, 0, MAX - 1) ? j.k : i }));
    const th = Array.isArray(d.themes) ? d.themes.filter(k => Object.hasOwn(THEMES, k)) : []; if (th.length) save.themes = th;
    if (FINS.includes(d.fin)) save.fin = d.fin;
    if (Object.hasOwn(MECHES, d.meche)) save.meche = d.meche;
    save.tordus = d.tordus !== false; save.son = d.son !== false; save.parties = ent(d.parties, 0, 1e6) ? d.parties : 0;
    save.vus = Array.isArray(d.vus) ? d.vus.filter(texte).slice(-400) : [];
    if (valide(d.partie, save.joueurs.length)) save.partie = d.partie;
  }
} catch { /* stockage indisponible ou abîmé : on repart de zéro */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
