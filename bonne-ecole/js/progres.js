// La progression. Une leçon tient en trois étapes courtes ; un chapitre fini rapporte des coquillages en plus (son « coffre », dans la sauvegarde). Rien n'est fermé : on commence par le chapitre que l'on veut.
import { MATIERES, matiere, lecons, lecon } from '../programme/index.js';
import { TENUES } from './pince.js';
import { jour, garde, de, note } from './save.js';
export const ETAPES = [{ id: 'cours', nom: 'Découvrir', quoi: 'Le cours, lu et raconté' }, { id: 'entrainement', nom: 'S’entraîner', quoi: 'Les premiers exercices' }, { id: 'defi', nom: 'Le défi', quoi: 'Les exercices plus corsés' }];
export const JOURNEE = 3;
/** Les exercices d'une leçon se partagent entre l'entraînement et le défi. */
export const part = (exos, k) => { const m = Math.ceil(exos.length / 2); return k === 1 ? exos.slice(0, m) : exos.slice(m); };
export const faite = (f, k) => !!f && (k === 0 ? !!f.lu : k === 1 ? f.a >= 0 : f.b >= 0);
export const nbFaites = f => [0, 1, 2].filter(k => faite(f, k)).length;
export const avance = (e, M, c) => { const l = lecons(M, c); return { sur: l.length * 3, n: l.reduce((s, x) => s + nbFaites(e.faits[x.id]), 0) }; };
/** Les leçons du chapitre où se trouve cette leçon, dans ce cahier. */
const escale = (M, c, id) => { const l = lecons(M, c), x = l.find(x => x.id === id); return x ? l.filter(y => y.chapitre === x.chapitre) : []; };
/** Le nom du coffre d'un chapitre. Un chapitre fait seulement de leçons citées n'en a pas : leur coffre est dans leur cahier. */
export const coffre = (M, c, l) => l.some(x => !x.citee) ? `${M.id}/${c}/${l[0].chapitre.id}` : null;
export const escaleFinie = (e, l) => l.length > 0 && l.every(x => nbFaites(e.faits[x.id]) === 3);
/** La leçon travaillée en dernier dans une matière, ou rien. */
export const derniere = (e, M, c) => lecons(M, c).filter(x => nbFaites(e.faits[x.id])).sort((a, b) => e.faits[b.id].le - e.faits[a.id].le)[0];
/** La prochaine étape d'une matière : là où l'enfant en est en classe. La leçon travaillée en dernier, puis le reste de son chapitre, puis les chapitres suivants ; ceux qu'il a passés viennent à la fin. */
export function suivante(e, M, c) {
  const l = lecons(M, c), d = derniere(e, M, c), i = d ? l.findIndex(x => x.id === d.id) : 0, reste = x => nbFaites(e.faits[x.id]) < 3, tour = [...l.slice(i), ...l.slice(0, i)];
  const x = (d && reste(d) && d) || (d && l.find(y => y.chapitre === d.chapitre && reste(y))) || tour.find(reste); return x ? { l: x, M, k: [0, 1, 2].find(k => !faite(e.faits[x.id], k)) } : null;
}
/** Les jours où l'enfant a travaillé, d'affilée. Deux jours de repos ne cassent pas la série : c'est l'école, pas une corvée. */
export function serie(e) { const a = Object.keys(e.etapes).filter(j => e.etapes[j] > 0).sort().reverse(); let n = 0, avant = Date.parse(jour()); for (const j of a) { const t = Date.parse(j); if (avant - t > 3 * 864e5 + 36e5) break; n++; avant = t; } return n; }
export const aujourdhui = e => e.etapes[jour()] || 0;
export const prochaineTenue = e => TENUES.find(t => t.prix > e.coq);
/** Une étape vient de finir : range le résultat et rend ce qu'elle a fait gagner. */
export function finit(e, id, k, bons = 0, total = 0, rate = [], cahier = id.split('/')[0]) {
  const f = de(e, id), neuve = !faite(f, k), p = total ? Math.round(bons / total * 100) : 100, c = id.split('/')[1], l = escale(matiere(cahier), c, id), avant = e.coq;
  if (k === 0) f.lu = 1; else { f[k === 1 ? 'a' : 'b'] = Math.max(f[k === 1 ? 'a' : 'b'], p); f.essais++; f.mieux = f.b < 0 ? f.a : f.a < 0 ? f.b : Math.round((f.a + f.b) / 2); f.rate = [...rate, ...(neuve ? f.rate : [])].slice(0, 3); } f.le = Date.now();
  note(e, { l: id, q: k ? 'exos' : 'cours', bon: bons, sur: total });
  const gain = { etape: k === 0 ? 10 : k === 1 ? 10 + 2 * bons : 20 + 3 * bons, jour: 0, coffre: 0, neuve }; if (!neuve) gain.etape = Math.max(5, Math.round(gain.etape / 2));
  const j = jour(); e.etapes[j] = (e.etapes[j] || 0) + 1; if (e.etapes[j] === JOURNEE) gain.jour = 15;
  // Une leçon citée par un autre cahier fait aussi avancer l'escale de là-bas
  for (const M of MATIERES) { const q = escale(M, c, id), cle = coffre(M, c, q); if (cle && !e.coffres[cle] && escaleFinie(e, q)) { e.coffres[cle] = 1; gain.coffre += 50; } }
  gain.total = gain.etape + gain.jour + gain.coffre; e.coq += gain.total; gain.tenue = TENUES.filter(t => t.prix > avant && t.prix <= e.coq).pop(); gain.escale = l[0]?.chapitre.titre || lecon(id)?.titre;
  gain.sur = l.length * 3; gain.n = l.reduce((s, x) => s + nbFaites(e.faits[x.id]), 0); garde(); return gain;
}
