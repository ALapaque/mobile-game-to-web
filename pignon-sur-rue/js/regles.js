// Les règles, sans aucun dessin. Une unité = la largeur d'un étage.
// Rien n'est tiré au sort dans la chute : la tour ne tombe que si l'étage est mal posé ou si l'ensemble penche trop.
export const H = .62, SOCLE = .84, PILE = .07, CHUTE = .33;   // hauteur d'un étage, du rez-de-chaussée, tolérance d'un étage pile, durée de la chute
export const MISES = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
export const SECOURS = 200;   // la mairie complète la bourse quand elle passe sous la plus petite mise
const LOTS = [[1.2, 40], [1.5, 34], [2, 20], [3, 6]];

export const nouvelle = mise => ({ mise, xs: [0], ks: [''], n: 0, plus: 0, fois: 1, serie: 0, garde: 0, depuis: 0 });
export const coef = t => Math.round((1 + .14 * t.n + .014 * t.n * t.n + t.plus) * t.fois * 100) / 100;
export const gain = (t, c = coef(t)) => Math.floor(t.mise * c + 1e-6);

/** Le point le plus fragile : pour chaque étage, où tombe le poids de tout ce qu'il porte. 1 = la tour bascule. */
export function equilibre(xs) {
  let r = 0, at = 0, side = 1, s = 0;
  for (let j = xs.length - 2; j >= 0; j--) { s += xs[j + 1]; const d = s / (xs.length - 1 - j) - xs[j], q = Math.abs(d) / (j ? .5 : .62); if (q > r) { r = q; at = j; side = Math.sign(d); } }
  return { r, at, side };
}
/** Vitesse du balancement (radians par seconde) et amplitude de la grue. */
export const allure = n => 2 + Math.min(5, .3 * n);
export const AMPLE = .92;
/** Balancement de la tour elle-même, en haut. */
export const roulis = (n, r) => Math.min(.17, .006 * Math.max(0, n - 3) + .05 * r * Math.min(1, n / 5));

/** Pose un étage à dx du précédent. */
export function poser(t, dx, k = '', aide = false) {
  const pile = !aide && Math.abs(dx) <= PILE; if (pile) dx = 0;
  t.xs.push(t.xs.at(-1) + dx); t.ks.push(k);
  if (pile || aide) { do t.xs = t.xs.map(x => x * .9); while (equilibre(t.xs).r > .94); }   // un étage pile, ou posé par les compagnons, redresse un peu la tour et ne la fait donc jamais tomber
  if (!aide) t.serie = pile ? t.serie + 1 : 0;
  const e = equilibre(t.xs); if (e.r >= 1) return { pile, chute: e };
  t.n++; t.depuis++; if (pile) t.plus += .05 * Math.min(4, t.serie);
  if (k === 'ancre') t.garde = coef(t);
  return { pile, chute: null, e };
}
/** Genre du prochain étage que la grue apporte. */
export function tirage(t, rnd = Math.random) {
  if (t.n < 2 || t.depuis < 3 || rnd() > .3) return '';
  t.depuis = 0; const q = rnd(); return q < .36 ? 'ancre' : q < .7 ? 'carillon' : 'compagnons';
}
export function sonner(rnd = Math.random) { let q = rnd() * 100; for (const [f, p] of LOTS) if ((q -= p) < 0) return f; return LOTS[0][0]; }
/** Où les compagnons posent leur étage : le plus droit possible, sans jamais faire basculer la tour. */
export const aplomb = t => { const m = t.xs.reduce((a, x) => a + x, 0) / t.xs.length; return Math.max(-.12, Math.min(.12, m - t.xs.at(-1))); };
