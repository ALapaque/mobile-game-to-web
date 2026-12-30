// Règles, sans affichage : tours, points, jokers, tirage des questions.
export const MIN = 2, MAX = 6, QUILLES = 9, BONUS = 3, PIEGE = -3, RAB = 20;
export const MANCHES = [3, 5, 7], DUREES = [45, 60, 90];
export const JOKERS = ['or', 'autre', 'rab'];
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Deux thèmes au choix pour l'équipe, parmi ceux qui sont cochés. */
export const deuxThemes = choisis => melange(choisis).slice(0, 2);
/** Une question pas encore vue. Quand le thème est épuisé, on repart des plus anciennes. */
export function tirer(questions, vus, sauf) {
  const l = questions.map(q => q.q), neuves = l.filter(q => !vus.includes(q) && q !== sauf);
  if (neuves.length) return neuves[Math.floor(Math.random() * neuves.length)];
  return l.filter(q => q !== sauf).sort((a, b) => vus.lastIndexOf(a) - vus.lastIndexOf(b))[0];
}
/** Une partie : l'ordre des tours est une file d'équipes, prolongée par la belle en cas d'égalité. */
export const creer = (n, manches) => ({ phase: 'passe', n, manches, file: Array.from({ length: n * manches }, (_, i) => i % n), i: 0, scores: Array(n).fill(0), jokers: Array.from({ length: n }, () => [...JOKERS]), choix: null, tour: null });
export const equipe = p => p.file[p.i];
export const lecteurs = p => { const e = equipe(p), belle = p.i >= p.n * p.manches; return belle ? p.file.slice(p.n * p.manches).find(x => x !== e) ?? (e + 1) % p.n : (e + 1) % p.n; };
export const nouveauTour = (q, theme, duree, or) => ({ q, theme, reste: duree * 1000, or, lance: false, fini: false, tombees: [], chien: false });
export const points = t => { const n = t.tombees.length, s = Math.max(0, n + (n === QUILLES ? BONUS : 0) + (t.chien ? PIEGE : 0)); return t.or ? s * 2 : s; };
/** Touche une quille : elle tombe, ou se relève si c'était une erreur. */
export const touche = (t, k) => { const i = t.tombees.indexOf(k); if (i < 0) t.tombees.push(k); else t.tombees.splice(i, 1); return i < 0; };
/** Compte les points et passe au tour suivant. */
export function valider(p) { p.scores[equipe(p)] += points(p.tour); p.i++; p.tour = null; p.choix = null; p.phase = p.i >= p.file.length ? 'fin' : 'scores'; }
export const premiers = p => { const m = Math.max(...p.scores); return p.scores.flatMap((s, i) => s === m ? [i] : []); };
/** La belle : une question de plus pour chaque équipe à égalité. */
export function belle(p) { p.file.push(...premiers(p)); p.phase = 'passe'; }
export const manche = p => p.i >= p.n * p.manches ? 0 : Math.floor(p.i / p.n) + 1;
