// Les règles, sans rien d'affiché. Une partie est un objet simple, gardé tel quel dans la sauvegarde.
import { CONFIDENCES, EPREUVES, MANIERES, ORDRES } from './textes.js';
export const MIN = 2, MAX = 8;
/** Les douze pièces du manoir, trois par étage, du grenier à la cave. */
export const PIECES = [['Le grenier', 'au grenier'], ['La volière', 'à la volière'], ['La chambre', 'à la chambre'], ['La salle de bains', 'à la salle de bains'], ['Le salon de musique', 'au salon de musique'], ['La bibliothèque', 'à la bibliothèque'],
  ['La cuisine', 'à la cuisine'], ['La salle à manger', 'à la salle à manger'], ['La serre', 'à la serre'], ['La cave à vin', 'à la cave à vin'], ['L’entrée', 'à l’entrée'], ['La lingerie', 'à la lingerie']];
export const TABLE = 7, ENTREE = 10;
export const PASSAGES = [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [9, 10], [10, 11]], ECHELLES = [[0, 3], [2, 5], [3, 6], [4, 7], [5, 8], [6, 9], [7, 10], [8, 11]];
const VOISINS = PIECES.map((_, i) => [...PASSAGES, ...ECHELLES].filter(l => l.includes(i)).map(l => l[0] === i ? l[1] : l[0]));
/** Les affaires confisquées. Moins on est, plus on joue souvent, donc plus il y en a à retrouver. Réglé avec tools/simuler.mjs. */
export const AFFAIRES = ['chapeau', 'manteau', 'parapluie', 'valise', 'chaussures', 'gants'];
export const combien = (n, minutes) => minutes > 15 ? n < 4 ? 6 : n < 6 ? 5 : 4 : n < 3 ? 5 : n < 4 ? 4 : 3;
/** Le dé : un nombre de pas, ou la cloche (0), qui fait venir Monsieur Malemort. */
export const DE = [1, 2, 2, 3, 3, 0];
export const DUREES = [15, 25];

export const pris = l => l[Math.floor(Math.random() * l.length)];
export const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const caches = [...PIECES.keys()].filter(i => i !== TABLE && i !== ENTREE);

export function creer(n, minutes) {
  const k = combien(n, minutes), objets = []; let lieux = [];
  // On remplit toutes les pièces avant d'en mettre deux quelque part
  for (let q = 0; q < n; q++) for (let a = 0; a < k; a++) { if (!lieux.length) lieux = melange(caches); objets.push({ q, a, p: lieux.pop() }); }
  return { phase: 'jeu', n, minutes, reste: minutes * 60, tour: Math.floor(Math.random() * n), sens: 1, pions: Array(n).fill(TABLE), coin: Array(n).fill(false), coup: Array(n).fill(true), objets, barnabe: 9, ferme: null, noir: 0,
    faits: Object.fromEntries(Object.entries(CONFIDENCES).map(([c, v]) => [c, Math.floor(Math.random() * v.r.length)])), dits: [], manieres: [], vus: [], fermeture: 0, prochain: 50, tours: 0, gagnant: null, jalons: [] };
}
export const siens = (p, i) => p.objets.filter(o => o.q === i), sur = (p, i) => siens(p, i).filter(o => o.p === -1), manque = (p, i) => siens(p, i).filter(o => o.p !== -1), dans = (p, r) => p.objets.filter(o => o.p === r), pret = (p, i) => !manque(p, i).length;
/** Où l'on peut aller avec tant de pas : { pièce: chemin }. Une pièce fermée ne se traverse pas. */
export function portee(p, i, pas) {
  const vu = { [p.pions[i]]: [] }; let front = [p.pions[i]];
  for (let k = 0; k < pas; k++) { const suite = []; for (const r of front) for (const v of VOISINS[r]) if (!vu[v] && v !== p.ferme) { vu[v] = [...vu[r], v]; suite.push(v); } front = suite; }
  delete vu[p.pions[i]]; return vu;
}
/** Le joueur arrive dans une pièce et la fouille : rend ce qu'il a repris et ce qui traîne encore. */
export function fouille(p, i, r) { p.pions[i] = r; const tout = dans(p, r), pris = tout.filter(o => o.q === i); pris.forEach(o => { o.p = -1; }); return { pris, reste: tout.filter(o => o.q !== i) }; }
/** Le coup bas, une fois par partie : ce qui traîne ici part ailleurs, sans que personne sache où. */
export function coupBas(p, i, r) { p.coup[i] = false; dans(p, r).forEach(o => { cache(p, o, r); }); }
function cache(p, o, sauf) { const l = caches.filter(c => c !== sauf && c !== p.ferme), min = Math.min(...l.map(c => dans(p, c).length)); o.p = pris(l.filter(c => dans(p, c).length <= min + 1)); }
/** Au joueur suivant. Rend ceux qui étaient au coin, et qui en sortent en passant leur tour. */
export function suivant(p) {
  const passes = []; p.tours++;
  for (let k = 0; k < p.n * 2; k++) { p.tour = (p.tour + p.sens + p.n) % p.n; const c = p.coin[p.tour]; p.coin[p.tour] = false; if (!c || c === 'bref') break; passes.push(p.tour); }
  return passes;
}
export const auCoin = (p, i) => { p.coin[i] = true; };

/* ---------- la Rampante (« barnabe » dans la sauvegarde) ---------- */
/** Elle rampe d'une pièce ou deux vers celui qui a le plus d'affaires, et en reprend une si elle l'attrape. */
export function roule(p, pas = 1 + Math.floor(Math.random() * 2)) {
  const riches = [...p.pions.keys()].filter(i => sur(p, i).length).sort((a, b) => sur(p, b).length - sur(p, a).length), but = riches.length ? p.pions[riches[0]] : pris(caches), chemin = [];
  for (let k = 0; k < pas && p.barnabe !== but; k++) { const l = VOISINS[p.barnabe].filter(v => v !== p.ferme && v !== ENTREE); if (!l.length) break; const d = Math.min(...l.map(v => loin(v, but))); p.barnabe = pris(l.filter(v => loin(v, but) === d)); chemin.push(p.barnabe); }
  return { chemin, vol: chemin.length ? mord(p) : null };
}
function loin(a, b) { const vu = new Set([a]); let f = [a], d = 0; while (!f.includes(b)) { f = f.flatMap(r => VOISINS[r]).filter(v => !vu.has(v)); f.forEach(v => vu.add(v)); if (!f.length) return 99; d++; } return d; }
/** S'il y a quelqu'un d'équipé dans sa pièce, elle lui reprend une affaire. */
export function mord(p, i = pris([...p.pions.keys()].filter(j => p.pions[j] === p.barnabe && sur(p, j).length)) ?? null) { if (i == null || !sur(p, i).length) return null; const o = pris(sur(p, i)); cache(p, o, p.pions[i]); return { i, a: o.a }; }

/* ---------- ses interventions ---------- */
// Chaque sorte a un poids, et ne revient pas avant d'autres. quand() dit si elle a un sens maintenant.
const premier = p => { const m = Math.max(...[...p.pions.keys()].map(i => sur(p, i).length)); return pris([...p.pions.keys()].filter(i => sur(p, i).length === m)); };
const debout = p => [...p.pions.keys()].filter(i => !p.coin[i]), part = p => 1 - p.reste / (p.minutes * 60);
const SORTES = {
  confidence: { poids: 9, quand: p => p.dits.length < 4, fait: p => { const c = pris(Object.keys(CONFIDENCES).filter(k => !p.dits.includes(k))); p.dits.push(c); return { cle: `c.${c}.${p.faits[c]}` }; } },
  maniere: { poids: 6, quand: p => p.manieres.length < 3 && part(p) < .75, fait: p => { const m = pris(Object.keys(MANIERES).filter(k => !p.manieres.includes(k))); p.manieres.push(m); return { cle: 'm.' + m }; } },
  epreuve: { poids: 12, quand: p => debout(p).length, fait: p => { const e = neuf(p, Object.keys(EPREUVES), 'e.'); return { cle: 'e.' + e, qui: [pris(debout(p))] }; } },
  ordre: { poids: 11, quand: p => p.n > 2, fait: p => ({ cle: 'o.' + neuf(p, Object.keys(ORDRES).filter(k => k !== 'vite'), 'o.') }) },
  vite: { poids: 5, quand: () => true, fait: () => ({ cle: 'o.vite' }) },
  trop: { poids: 5, quand: p => sur(p, premier(p)).length > 0 && part(p) > .25, fait: p => { const i = premier(p); return { cle: 'trop', qui: [i], vol: mord(p, i) }; } },
  delation: { poids: 5, quand: p => p.n > 2, fait: p => ({ cle: 'delation', qui: [pris([...p.pions.keys()])] }) },
  echange: { poids: 5, quand: p => new Set(p.pions).size > 1, fait: p => { const a = pris([...p.pions.keys()]), b = pris([...p.pions.keys()].filter(i => p.pions[i] !== p.pions[a])); [p.pions[a], p.pions[b]] = [p.pions[b], p.pions[a]]; return { cle: 'echange', qui: [a, b] }; } },
  cadeau: { poids: 5, quand: p => dernier(p) != null, fait: p => { const i = dernier(p); return { cle: 'cadeau', qui: [i], montre: pris(manque(p, i)).p }; } },
  noir: { poids: 5, quand: p => !(p.noir > 0), fait: p => { p.noir = 60; return { cle: 'noir' }; } },
  menage: { poids: 4, quand: p => part(p) > .3 && part(p) < .7 && !p.vus.includes('menage'), fait: p => { p.objets.forEach(o => { if (o.p !== -1) cache(p, o, o.p); }); return { cle: 'menage' }; } },
  porte: { poids: 5, quand: p => p.ferme == null && libres(p).length, fait: p => { p.ferme = pris(libres(p)); p.fermeture = 75; return { cle: 'porte' }; } },
  table: { poids: 3, quand: p => part(p) > .2 && !p.vus.includes('table'), fait: p => { p.pions.fill(TABLE); return { cle: 'table' }; } },
  sens: { poids: 2, quand: p => p.n > 2, fait: p => { p.sens *= -1; return { cle: 'sens' }; } },
  chien: { poids: 7, quand: () => true, fait: p => ({ cle: 'chien', ...roule(p, 2) }) },
  rien: { poids: 4, quand: () => true, fait: () => ({ cle: 'rien' }) },
};
const libres = p => caches.filter(r => !p.pions.includes(r) && p.barnabe !== r && !dans(p, r).length);   // jamais une pièce où il reste des affaires
const dernier = p => { const l = [...p.pions.keys()].filter(i => manque(p, i).length); if (!l.length) return null; const m = Math.min(...l.map(i => sur(p, i).length)); return pris(l.filter(i => sur(p, i).length === m)); };
function neuf(p, l, pre) { const n = l.filter(k => !p.vus.includes(pre + k)), k = pris(n.length ? n : l); p.vus.push(pre + k); return k; }
/** Tire une intervention, l'applique au plateau, et rend ce qu'il faut montrer : { sorte, cle, qui, vol, montre, chemin }. */
export function intervient(p, force) {
  const recents = p.vus.filter(v => SORTES[v]).slice(-4), l = Object.keys(SORTES).filter(k => force ? k === force : !recents.includes(k) && SORTES[k].quand(p)); let t = Math.random() * l.reduce((a, k) => a + SORTES[k].poids, 0);
  const sorte = l.find(k => (t -= SORTES[k].poids) < 0) || 'rien', r = SORTES[sorte].fait(p); p.vus.push(sorte); return { sorte, ...r };
}
export const sortes = Object.keys(SORTES), possible = (p, k) => !!SORTES[k].quand(p);
/** Secondes de jeu avant sa prochaine visite : de plus en plus souvent. */
export const delai = p => (58 - 26 * part(p)) * (.7 + Math.random() * .6);

/* ---------- la porte ---------- */
/** La question posée à la porte : une confidence déjà entendue, avec les réponses dans le désordre. */
export function question(p) { const c = pris(p.dits); return { c, juste: p.faits[c], choix: melange([...CONFIDENCES[c].r.keys()]) }; }
export function entree(p, i, r) { const ok = r === true; if (ok) { p.phase = 'fin'; p.gagnant = i; } else auCoin(p, i); return ok; }
