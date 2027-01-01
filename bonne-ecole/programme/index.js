import maths, { LECONS as m } from './maths.js';
import geometrie, { LECONS as g } from './geometrie.js';
import francais, { LECONS as f } from './francais.js';
import anglais, { LECONS as a } from './anglais.js';
import espagnol, { LECONS as e } from './espagnol.js';
import histoireGeo, { LECONS as h } from './histoire-geo.js';
import physiqueChimie, { LECONS as p } from './physique-chimie.js';
export { CLASSES, NOM_CLASSE } from './format.js';
/** Les sept cahiers. langue : celle que l'on apprend, pour lire les mots étrangers avec la bonne voix. plus : un cahier en plus, que le jeu ne propose pas de lui-même. */
export const MATIERES = [
  { id: 'maths', nom: 'Maths', plan: maths, lecons: m },
  { id: 'geometrie', nom: 'Géométrie', plan: geometrie, lecons: g, plus: 1 },
  { id: 'francais', nom: 'Français', plan: francais, lecons: f },
  { id: 'anglais', nom: 'Anglais', plan: anglais, lecons: a, langue: 'en' },
  { id: 'espagnol', nom: 'Espagnol', plan: espagnol, lecons: e, langue: 'es' },
  { id: 'histoire-geo', nom: 'Histoire-géo', plan: histoireGeo, lecons: h },
  { id: 'physique-chimie', nom: 'Physique-chimie', plan: physiqueChimie, lecons: p },
];
export const matiere = id => MATIERES.find(x => x.id === id);
/** Toutes les leçons écrites d'une matière pour une classe, dans l'ordre du plan : { id, titre, min, chapitre }. Une leçon citée (« maths/6e/angles/mesurer ») reste rangée dans son cahier : la faire ici ou là-bas, c'est pareil. */
export const lecons = (M, c) => M.plan[c].parties.flatMap(q => q.chapitres).flatMap(ch => (M.lecons[`${c}/${ch.id}`] || []).map(x => typeof x === 'string' ? { ...lecon(x), id: x, chapitre: ch, citee: 1 } : { id: `${M.id}/${c}/${ch.id}/${x[0]}`, titre: x[1], min: x[2], chapitre: ch }));
/** Retrouve une leçon par son id complet, ou rien si elle n'existe plus. */
export function lecon(id) { const [m, c] = String(id).split('/'), M = matiere(m); return M?.plan[c] ? lecons(M, c).find(l => l.id === id) : undefined; }
