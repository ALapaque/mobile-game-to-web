// Invités, réglages et partie en cours, gardés dans le navigateur.
import { AFFAIRES, DUREES, ENTREE, MAX, MIN, PIECES, combien } from './regles.js';
import { CONFIDENCES, MANIERES } from './textes.js';
const KEY = 'mauvais-quart-dheure.v1';
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, nb = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
export const save = { joueurs: Array.from({ length: 4 }, (_, k) => ({ nom: '', k, v: 0 })), minutes: 15, son: true, sursauts: true, elle: 0, partie: null };
function valide(p, n) {
  if (!p || p.phase !== 'jeu' && p.phase !== 'fin' || p.n !== n || !DUREES.includes(p.minutes) || !nb(p.reste, -60, p.minutes * 60) || !ent(p.tour, 0, n - 1) || ![1, -1].includes(p.sens)) return false;
  if (![p.pions, p.coin, p.coup, p.objets, p.dits, p.manieres, p.vus, p.jalons].every(Array.isArray) || p.pions.length !== n || !p.pions.every(r => ent(r, 0, 11)) || p.coin.length !== n || p.coup.length !== n) return false;
  if (p.objets.length !== n * combien(n, p.minutes) || !p.objets.every(o => o && ent(o.q, 0, n - 1) && ent(o.a, 0, AFFAIRES.length - 1) && ent(o.p, -1, PIECES.length - 1) && o.p !== ENTREE)) return false;
  if (!ent(p.barnabe, 0, 11) || !(p.ferme === null || ent(p.ferme, 0, 11)) || !nb(p.noir, -1e4, 100) || !nb(p.fermeture, -1e4, 100) || !nb(p.prochain, -1e4, 200) || !ent(p.pas ?? 0, 0, 3) || !ent(p.tours, 0, 1e6)) return false;
  if (!p.faits || !Object.entries(CONFIDENCES).every(([c, v]) => ent(p.faits[c], 0, v.r.length - 1)) || !p.dits.every(c => CONFIDENCES[c]) || !p.manieres.every(m => MANIERES[m]) || !p.vus.every(v => typeof v === 'string')) return false;
  return p.gagnant === null || ent(p.gagnant, 0, n - 1);
}
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    const js = Array.isArray(d.joueurs) ? d.joueurs.filter(j => j && typeof j.nom === 'string').slice(0, MAX) : [], pris = new Set();
    if (js.length >= MIN) save.joueurs = js.map(j => { let k = ent(j.k, 0, MAX - 1) && !pris.has(j.k) ? j.k : 0; while (pris.has(k)) k++; pris.add(k); return { nom: j.nom.slice(0, 12), k, v: ent(j.v, 0, 1e6) ? j.v : 0 }; });
    save.minutes = DUREES.includes(d.minutes) ? d.minutes : 15; save.son = d.son !== false; save.sursauts = d.sursauts !== false; save.elle = ent(d.elle, 0, 1e6) ? d.elle : 0;
    if (valide(d.partie, save.joueurs.length)) save.partie = d.partie;
  }
} catch { /* stockage indisponible ou abîmé : nouvelle table */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
