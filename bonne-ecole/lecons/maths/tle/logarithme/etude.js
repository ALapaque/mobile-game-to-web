import { repere, etude } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Dériver et étudier une fonction avec un logarithme.',
  tuto: [
    { t: 'La dérivée', texte: '$(\\ln x)\' = \\frac{1}{x}$ sur $]0 ; +\\infty[$.\n\n**Preuve** : on dérive $e^{\\ln x} = x$.\n\n$(\\ln x)\' \\times e^{\\ln x} = 1$, donc $(\\ln x)\' \\times x = 1$.',
      dit: 'La dérivée du logarithme est un sur x. La preuve tient en deux lignes : exponentielle de logarithme x égale x, et je dérive les deux côtés. À gauche, une composée. J’isole, et c’est fini.' },
    { t: 'Composée', texte: 'Si $u > 0$ : $(\\ln u)\' = \\frac{u\'}{u}$\n\n$f(x) = \\ln(x^2 + 1)$ :\n\n$f\'(x) = \\frac{2x}{x^2 + 1}$',
      dit: 'Pour une composée, u prime sur u. Exemple : logarithme de x au carré plus un. La dérivée de l’intérieur en haut, l’intérieur en bas. Et pas de logarithme dans la réponse : il a disparu.' },
    { t: 'Les limites', texte: '$\\ln$ est croissante, mais **très lente**.', schema: tableau([['Limite', 'Valeur'], ['$\\ln x$ en $+\\infty$', '$+\\infty$'], ['$\\ln x$ en 0', '$-\\infty$'], ['$\\frac{\\ln x}{x}$ en $+\\infty$', '0'], ['$x\\ln x$ en 0', '0']]),
      dit: 'Le logarithme part à l’infini, mais à une lenteur incroyable : pour un million, il ne vaut même pas quatorze. Donc toute puissance de x gagne contre lui. Logarithme de x sur x tend vers zéro. Et x logarithme de x, en zéro, aussi.' },
    { t: 'Une preuve à connaître', texte: '$\\lim_{x \\to 0} x\\ln x = 0$ : on pose $X = \\ln x$, donc $x = e^X$.\n\nQuand $x \\to 0$, $X \\to -\\infty$, et\n\n$x\\ln x = Xe^X$ tend vers **0**, par croissance comparée.',
      dit: 'Comment prouver cette limite ? On change de costume. Je pose grand X égale logarithme de x. Quand x tend vers zéro, grand X tend vers moins l’infini. Et le produit devient X fois exponentielle X, que l’on connaît déjà.' },
    { t: 'Une étude complète', texte: '$f(x) = x - \\ln x$ sur $]0 ; +\\infty[$.\n\n$f\'(x) = 1 - \\frac{1}{x} = \\frac{x - 1}{x}$, du signe de $x - 1$.\n\nMinimum : $f(1) = 1$. Donc $\\ln x < x$ partout !', schema: etude(['0', '1', '+∞'], [['f′(x)', ['-', '0', '+']], { nom: 'f(x)', v: ['+∞', '1', '+∞'], s: ['-', '+'] }], 'f descend de +∞ à 1, puis monte vers +∞'),
      dit: 'On dérive, on met au même dénominateur, on étudie le signe. Comme x est positif, seul le numérateur compte. Le minimum vaut un, donc x moins logarithme de x est toujours positif. Une étude de fonction prouve une inégalité.' },
  ],
  retenir: ['$(\\ln x)\' = \\frac{1}{x}$ et $(\\ln u)\' = \\frac{u\'}{u}$', '$\\lim_{x \\to +\\infty} \\frac{\\ln x}{x} = 0$', '$\\lim_{x \\to 0} x\\ln x = 0$'],
  exos: [
    { type: 'paires', q: 'Relie chaque fonction à sa dérivée.', paires: [['$\\ln x$', '$\\frac{1}{x}$'], ['$\\ln(x^2 + 3)$', '$\\frac{2x}{x^2 + 3}$'], ['$x\\ln x$', '$\\ln x + 1$'], ['$5\\ln x$', '$\\frac{5}{x}$']], aide: '$\\frac{u\'}{u}$, et la règle du produit.', explique: '$(x\\ln x)\' = \\ln x + x \\times \\frac{1}{x}$.' },
    { type: 'choix', q: 'Dérive $\\ln(3x + 1)$.', choix: ['$\\frac{3}{3x + 1}$', '$\\frac{1}{3x + 1}$', '$\\frac{1}{3x}$', '$3\\ln(3x + 1)$'], bon: 0, aide: '$\\frac{u\'}{u}$', explique: '$u = 3x + 1$ et $u\' = 3$.' },
    { type: 'choix', q: 'Calcule $\\lim_{x \\to +\\infty} \\frac{\\ln x}{x^2}$.', choix: ['0', '$+\\infty$', '1', '$-\\infty$'], bon: 0, aide: 'Qui gagne ?', explique: 'Toute puissance de $x$ l’emporte sur le logarithme.' },
    { type: 'choix', q: 'Quelle courbe est celle de $\\ln$ ?', schema: repere({ x: [-2, 5], y: [-3, 3], courbes: [[Math.log, 'bleu', .05, 5], [x => x * x / 4 - 1, 'rouge']] }, 'Une courbe bleue qui part d’en bas près de 0 et passe par (1 ; 0), et une parabole rouge'), choix: ['la bleue', 'la rouge', 'aucune'], fixe: 1, bon: 0, aide: '$\\ln 1 = 0$, et pas de courbe pour $x \\leq 0$.', explique: 'Elle plonge vers $-\\infty$ près de 0.' },
    { type: 'saisie', q: 'Pour quelle valeur de $x$ la fonction $f(x) = 2x - 6\\ln x$ atteint-elle son minimum ?', bon: 3, aide: '$f\'(x) = 2 - \\frac{6}{x}$', explique: '$f\'(x) = \\frac{2x - 6}{x}$ : négative avant 3, positive après.' },
    { type: 'choix', q: 'Calcule $\\lim_{x \\to +\\infty} (x - \\ln x)$.', choix: ['$+\\infty$', '0', '1', '$-\\infty$'], bon: 0, aide: 'Factorise par $x$.', explique: '$x(1 - \\frac{\\ln x}{x})$ : la parenthèse tend vers 1.' },
    { type: 'choix', q: 'La fonction $\\ln$ est…', choix: ['croissante et concave', 'croissante et convexe', 'décroissante et convexe', 'décroissante et concave'], bon: 0, aide: 'Sa dérivée seconde est $-\\frac{1}{x^2}$.', explique: '$-\\frac{1}{x^2} < 0$ : concave. Elle est sous ses tangentes, donc $\\ln x \\leq x - 1$.' },
    { type: 'choix', q: 'Quelle est l’équation de la tangente à la courbe de $\\ln$ au point d’abscisse 1 ?', choix: ['$y = x - 1$', '$y = x$', '$y = x + 1$', '$y = -x + 1$'], bon: 0, aide: '$f(1) = 0$ et $f\'(1) = 1$', explique: '$y = 1(x - 1) + 0$.' },
  ],
};
