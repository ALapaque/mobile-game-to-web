// Règles, sans affichage : sert aussi à tools/verifier.mjs.
import { THEMES, TORDUS, GAGES } from './themes.js';
export const MIN = 2, MAX = 12, FINS = [2, 3, 5];
// Durée d'une mèche en secondes. Elle est tirée au hasard à chaque manche et n'est jamais affichée.
export const MECHES = { courte: { nom: 'Courte', s: [10, 32] }, normale: { nom: 'Normale', s: [20, 65] }, longue: { nom: 'Longue', s: [35, 100] } };
const de = (n, hasard) => Math.floor(hasard() * n), entre = (a, b, hasard) => a + (b - a) * hasard();
export const cle = t => Array.isArray(t) ? t.join(' ') : t;

// La mèche : la patate chauffe par paliers dont la durée ne dit rien de la fin. Parfois elle explose avant d'être rouge, parfois le tic-tac s'arrête pour rien.
export function meche(longueur, hasard = Math.random) {
  const total = entre(...(MECHES[longueur] || MECHES.normale).s, hasard), a = total * entre(.15, .45, hasard), b = a + (total - a) * entre(.2, .8, hasard), paliers = [a, b];
  if (hasard() < .7) paliers.push(b + (total - b) * entre(.15, .85, hasard));
  let silence = null; if (hasard() < .35) { const d = entre(1.3, 2.6, hasard), t = entre(a, Math.max(a, total - d - .6), hasard); if (t + d < total) silence = [t, t + d]; }
  return { total, paliers, silence };
}
export const chaleur = (m, t) => m.paliers.filter(p => t >= p).length;
export const muet = (m, t) => !!m.silence && t >= m.silence[0] && t < m.silence[1];
export const RYTHME = [.88, .6, .38, .22];   // secondes entre deux battements, selon la chaleur

// Tire dans une liste ce qui n'a pas encore été vu ; quand tout est vu, on oublie les deux tiers les plus anciens.
function neuf(liste, vus, hasard) {
  let reste = liste.filter(x => !vus.includes(cle(x)));
  if (!reste.length) { const recents = liste.map(cle).sort((a, b) => vus.lastIndexOf(b) - vus.lastIndexOf(a)).slice(0, Math.floor(liste.length / 3)); reste = liste.filter(x => !recents.includes(cle(x))); }
  return reste[de(reste.length, hasard)];
}
// D'abord la catégorie, puis le thème : une longue liste ne prend pas toute la place.
export function tirer(cats, vus, hasard = Math.random) {
  const c = cats.filter(k => THEMES[k]), libres = c.filter(k => THEMES[k].liste.some(t => !vus.includes(cle(t)))), pool = libres.length ? libres : c.length ? c : Object.keys(THEMES);
  return neuf(THEMES[pool[de(pool.length, hasard)]].liste, vus, hasard);
}
export const tordu = (manche, avant, hasard = Math.random) => manche < 3 || hasard() > .36 ? null : neuf(TORDUS, avant ? [avant] : [], hasard);
export const gage = (avant, hasard = Math.random) => neuf(GAGES, avant ? [avant] : [], hasard);
export const creer = (n, fin, hasard = Math.random) => ({ phase: 'theme', manche: 1, tour: de(n, hasard), fin, purees: Array(n).fill(0), theme: null, tordu: null, dernierTordu: null, touche: null, gage: null });
// Le joueur i avait la patate en main. Il commence la manche suivante, sauf s'il a perdu.
export function eclabousse(p, i) { p.purees[i]++; p.touche = i; p.tour = i; p.phase = p.purees[i] >= p.fin ? 'fin' : 'bilan'; }
export const suivante = p => { p.manche++; p.theme = null; p.touche = null; p.phase = 'theme'; };
export const meilleurs = p => { const m = Math.min(...p.purees); return p.purees.map((_, i) => i).filter(i => p.purees[i] === m && i !== p.touche); };
