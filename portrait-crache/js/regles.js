// Règles, sans affichage : tirage des questions, votes, ordre des crachats, points.
import { THEMES } from './questions.js';
export const MIN = 3, MAX = 12, LONGUEURS = [5, 8, 12];
export const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

/** nb questions des thèmes choisis : d'abord les jamais vues, puis les plus anciennes, sans deux fois le même thème de suite si possible. */
export function tirer(themes, vus, nb, sauf = []) {
  const age = new Map(vus.map((q, i) => [q, i + 1])), pioche = {};
  for (const k of themes) pioche[k] = melange(THEMES[k].q.filter(q => !sauf.includes(q))).sort((a, b) => (age.get(a) || 0) - (age.get(b) || 0));
  const out = []; let tour = [];
  while (out.length < nb) {
    if (!tour.length) { tour = melange(themes.filter(k => pioche[k].length)); if (!tour.length) break; }
    // Un thème épuisé de nouveautés laisse la place à ceux qui en ont encore
    const neuf = k => pioche[k].length && !age.has(pioche[k][0]), k = tour.splice(Math.max(0, tour.findIndex(neuf)), 1)[0];
    if (!pioche[k].length || (!neuf(k) && themes.some(neuf))) continue;
    out.push(pioche[k].shift());
  }
  return out;
}
export const creer = (n, questions) => ({ n, questions, q: 0, i: 0, votes: [], phase: 'question', tirs: null, fait: 0, salles: [] });
/** Celui qui vote en i-ème à la question q : le lecteur d'abord, puis le téléphone fait le tour. */
export const votant = (p, i = p.i) => (p.q + i) % p.n;
export function compte(votes, n) { const c = Array(n).fill(0); for (const v of votes) c[v]++; return c; }
/** Les élus : ceux qui ont le plus de voix, à condition d'en avoir au moins deux. */
export function elus(votes, n) { const c = compte(votes, n), top = Math.max(...c); return top < 2 ? [] : c.flatMap((x, i) => x === top ? [i] : []); }
export function voter(p, cible) { p.votes[votant(p)] = cible; p.i++; if (p.i >= p.n) { p.tirs = ordre(p.votes, p.n); p.fait = 0; p.phase = 'crache'; } else p.phase = 'passe'; }
/** L'ordre des crachats est mélangé, donc il ne dit pas qui a voté quoi. Le dernier tombe toujours sur un élu, pour garder le suspense. */
export function ordre(votes, n) {
  const l = melange(votes), e = elus(votes, n); if (!e.length) return l;
  const i = l.lastIndexOf(e[Math.floor(Math.random() * e.length)]); l.push(l.splice(i, 1)[0]); return l;
}
export function clore(p) { p.salles.push({ q: p.questions[p.q], votes: [...p.votes], elus: elus(p.votes, p.n) }); p.phase = 'verdict'; }
export function suivante(p) { if (p.q + 1 >= p.questions.length) { p.phase = 'fin'; return; } p.q++; p.i = 0; p.votes = []; p.tirs = null; p.fait = 0; p.phase = 'question'; }
/** 1 point par vote d'accord avec la majorité, 2 si l'on s'est reconnu soi-même. Montrés seulement à la fin, pour que personne ne devine les votes. */
export function points(p) { const s = Array(p.n).fill(0); for (const { votes, elus: e } of p.salles) votes.forEach((v, j) => { if (e.includes(v)) s[j] += v === j ? 2 : 1; }); return s; }
export const tableaux = (p, i) => p.salles.filter(s => s.elus.includes(i));
