import { repere, n } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
const r = (c, pts = [], alt, x = [-4, 4], y = [-4, 5]) => repere({ x, y, courbes: c, points: pts }, alt);
const inv = [[x => 1 / x, 'bleu', -4, -.01], [x => 1 / x, 'bleu', .01, 4]];
export default {
  but: 'Connaître les fonctions carré et inverse.',
  tuto: [
    { t: 'La fonction carré', texte: '$f(x) = x^2$, définie sur $\\R$. Sa courbe est une **parabole**.\n\nElle est **décroissante** avant 0, **croissante** après. Son minimum est 0.', schema: r([[x => x * x, 'bleu']], [[0, 0], [2, 4], [-2, 4]], 'La parabole : sommet à l’origine', [-3, 3], [-1, 5]),
      dit: 'La fonction carré. Sa courbe s’appelle une parabole, comme les antennes qui captent les satellites. Elle descend jusqu’à zéro, puis remonte. Un carré n’est jamais négatif, donc elle ne passe jamais sous l’axe.' },
    { t: 'Une symétrie', texte: '$(-x)^2 = x^2$ : deux nombres **opposés** ont le même carré.\n\nLa courbe est symétrique par rapport à l’axe des ordonnées. On dit que la fonction est **paire**.',
      dit: 'Moins trois et trois ont le même carré. La courbe est donc la même à gauche et à droite : plie la feuille le long de l’axe vertical, les deux moitiés se superposent. On dit que la fonction est paire.' },
    { t: 'La fonction inverse', texte: '$f(x) = \\frac{1}{x}$, définie pour $x \\neq 0$. Sa courbe est une **hyperbole**, en deux morceaux.\n\nElle est **décroissante** sur $]{-\\infty} ; 0[$ et sur $]0 ; +\\infty[$.', schema: r(inv, [[1, 1], [-1, -1]], 'L’hyperbole, en deux morceaux'),
      dit: 'La fonction inverse. Zéro est interdit, donc la courbe se casse en deux morceaux. C’est une hyperbole. Elle est décroissante sur chaque morceau. Et elle se rapproche des axes sans jamais les toucher.' },
    { t: 'Comparer sans calculer', texte: 'Sur les **positifs**, le carré **garde** l’ordre : $2 < 3$ donc $2^2 < 3^2$.\n\nSur les **négatifs**, il l’**inverse** : $-3 < -2$, mais $9 > 4$.\n\nL’inverse, lui, retourne l’ordre des nombres de **même signe** : $2 < 3$ donc $\\frac{1}{2} > \\frac{1}{3}$.',
      dit: 'Les variations servent à comparer. Fonction croissante : elle garde l’ordre. Décroissante : elle le renverse. Voilà pourquoi un demi est plus grand qu’un tiers, alors que deux est plus petit que trois.' },
    { t: 'Équations et inéquations', texte: 'On s’aide de la courbe.', schema: tableau([['À résoudre', 'Solutions'], ['$x^2 = 4$', '−2 et 2'], ['$x^2 < 4$', '$]{-2} ; 2[$'], ['$x^2 \\geq 4$', '$x \\leq -2$ ou $x \\geq 2$'], ['$\\frac{1}{x} = 4$', '$\\frac{1}{4}$']]),
      dit: 'Pour x au carré plus petit que quatre, attention : la réponse n’est pas x plus petit que deux. Moins cinq est plus petit que deux, mais son carré vaut vingt-cinq ! Regarde la courbe : il faut être entre moins deux et deux.' },
  ],
  retenir: ['Carré : parabole, décroissante puis croissante, minimum **0** en 0.', 'Inverse : hyperbole, **décroissante** sur chaque morceau, 0 interdit.', '$x^2 < a$ (avec $a > 0$) : $-\\sqrt{a} < x < \\sqrt{a}$.'],
  exos: [
    { type: 'paires', q: 'Relie chaque fonction à sa courbe.', paires: [['$x^2$', 'parabole'], ['$\\frac{1}{x}$', 'hyperbole'], ['$3x - 1$', 'droite'], ['$3x$', 'droite par l’origine']], aide: 'Seule l’une est en deux morceaux.', explique: 'L’inverse n’existe pas en 0, sa courbe a deux branches.' },
    { type: 'choix', q: 'Sans calculer, compare $(-5,1)^2$ et $(-4,9)^2$.', choix: ['$(-5,1)^2$ est plus grand', '$(-4,9)^2$ est plus grand', 'Ils sont égaux'], bon: 0, aide: 'Sur les négatifs, la fonction carré est décroissante.', explique: '$-5,1 < -4,9$, et l’ordre s’inverse.' },
    { type: 'choix', q: 'Résous $x^2 < 9$.', choix: ['$]{-3} ; 3[$', '$]{-\\infty} ; 3[$', '$[0 ; 3[$', '$]{-9} ; 9[$'], bon: 0, aide: 'Regarde la parabole sous la hauteur 9.', explique: 'Il faut être entre −3 et 3.' },
    h => { const a = h.entier(2, 9), b = h.entier(a + 1, 15), s = h.signe(); return { type: 'choix', q: `Compare $\\frac{1}{${s * a}}$ et $\\frac{1}{${s * b}}$.`, choix: [`$\\frac{1}{${s * a}} ${s > 0 ? '>' : '<'} \\frac{1}{${s * b}}$`, `$\\frac{1}{${s * a}} ${s > 0 ? '<' : '>'} \\frac{1}{${s * b}}$`], bon: 0, aide: 'La fonction inverse renverse l’ordre, pour deux nombres de même signe.', explique: `${n(s * a)} est ${s > 0 ? 'plus petit' : 'plus grand'} que ${n(s * b)}, et l’ordre est renversé.` }; },
    { type: 'choix', q: 'Combien l’équation $x^2 = -5$ a-t-elle de solutions ?', choix: ['0', '1', '2'], fixe: 1, bon: 0, aide: 'La parabole passe-t-elle sous l’axe ?', explique: 'Un carré n’est jamais négatif.' },
    { type: 'choix', q: 'Si $-3 \\leq x \\leq 2$, alors $x^2$ est dans…', choix: ['$[0 ; 9]$', '$[4 ; 9]$', '$[-9 ; 4]$', '$[0 ; 4]$'], bon: 0, aide: 'La parabole passe par son minimum.', explique: 'En passant par 0, le carré descend jusqu’à 0, puis remonte. Le maximum est $(-3)^2 = 9$.' },
    { type: 'choix', q: 'Pour $0 < x < 1$, lequel est le plus grand ?', choix: ['$x$', '$x^2$', 'Ils sont égaux'], bon: 0, aide: 'Essaie avec 0,5.', explique: '$0,5^2 = 0,25$. Entre 0 et 1, la parabole passe **sous** la droite $y = x$.' },
    { type: 'choix', q: 'Résous $\\frac{1}{x} < 1$ pour $x > 0$.', choix: ['$x > 1$', '$0 < x < 1$', '$x < 1$', '$x > 0$'], bon: 0, aide: 'Regarde quand l’hyperbole passe sous la hauteur 1.', explique: 'Elle est décroissante et vaut 1 en 1 : en dessous après 1.' },
    { type: 'choix', q: 'La phrase « la fonction inverse est décroissante sur tout son ensemble de définition » est…', choix: ['fausse', 'vraie'], bon: 0, aide: 'Compare les images de −1 et de 1.', explique: '$-1 < 1$, mais $f(-1) = -1$ est plus petit que $f(1) = 1$. Elle est décroissante sur chaque intervalle, séparément.' },
  ],
};
