import { repere } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Comparer exponentielle et puissances, utiliser les gendarmes.',
  tuto: [
    { t: 'La course', texte: 'En $+\\infty$, $e^x$ et $x^n$ tendent tous deux vers $+\\infty$. Qui gagne ?\n\n**L’exponentielle**, toujours :\n\n$\\lim_{x \\to +\\infty} \\frac{e^x}{x^n} = +\\infty$', schema: repere({ x: [0, 6], y: [0, 60], py: 10, courbes: [[x => x * x, 'rouge'], [Math.exp, 'bleu']], nx: 'x', h: 260 }, 'La courbe bleue de l’exponentielle dépasse la parabole rouge'),
      dit: 'Une course entre deux géants. L’exponentielle contre x au carré, ou x puissance cent. Au début, la puissance peut être devant. Mais à la fin, l’exponentielle gagne toujours, et de très loin. On parle de croissances comparées.' },
    { t: 'La conséquence', texte: 'En renversant : $\\lim_{x \\to +\\infty} x^n e^{-x} = 0$.\n\nEt en $-\\infty$ :\n\n$\\lim_{x \\to -\\infty} x^n e^x = 0$\n\nL’exponentielle impose sa loi.',
      dit: 'Zéro fois l’infini, c’est indéterminé. Mais si c’est une exponentielle qui tend vers zéro, elle écrase tout, même x puissance n. Le produit tend vers zéro. Retiens : l’exponentielle l’emporte sur la puissance.' },
    { t: 'Pourquoi ?', texte: 'On sait que $e^x \\geq x$ pour tout $x$. Donc $e^{\\frac{x}{2}} \\geq \\frac{x}{2}$.\n\nAu carré (pour $x > 0$) : $e^x \\geq \\frac{x^2}{4}$\n\nDonc $\\frac{e^x}{x} \\geq \\frac{x}{4}$, qui tend vers $+\\infty$.',
      dit: 'La preuve est astucieuse. L’exponentielle est toujours plus grande que x. J’applique cela à x sur deux, puis j’élève au carré. J’obtiens e puissance x, plus grand que x au carré sur quatre. Je divise par x, et je compare. La même idée marche pour toutes les puissances.' },
    { t: 'Les gendarmes, pour une fonction', texte: 'Si $g(x) \\leq f(x) \\leq h(x)$, et si $g$ et $h$ ont la même limite $L$, alors $f$ aussi.\n\n$-\\frac{1}{x} \\leq \\frac{\\cos x}{x} \\leq \\frac{1}{x}$ pour $x > 0$ : limite **0**.',
      dit: 'Le théorème des gendarmes marche aussi pour les fonctions. Dès que tu vois un cosinus ou un sinus à l’infini, encadre-le entre moins un et un. C’est presque toujours la bonne idée, car ils n’ont pas de limite eux-mêmes.' },
    { t: 'Quelle stratégie ?', texte: 'Face à une forme indéterminée :', schema: tableau([['Je vois', 'Je fais'], ['un quotient de polynômes', 'factoriser'], ['une exponentielle', 'croissances comparées'], ['cos ou sin', 'encadrer'], ['une racine', 'factoriser']]),
      dit: 'Un petit guide. Des polynômes ? Factorise. Une exponentielle ? Fais apparaître une croissance comparée. Un cosinus, un sinus ? Encadre. Et si rien ne marche, réécris l’expression autrement : la solution est souvent cachée.' },
  ],
  retenir: ['$\\lim_{x \\to +\\infty} \\frac{e^x}{x^n} = +\\infty$', '$\\lim_{x \\to -\\infty} x^n e^x = 0$', 'Cosinus, sinus : on **encadre** entre −1 et 1.'],
  exos: [
    { type: 'choix', q: 'Calcule $\\lim_{x \\to +\\infty} \\frac{e^x}{x^{100}}$.', choix: ['$+\\infty$', '0', '1', 'on ne peut pas savoir'], bon: 0, aide: 'Qui gagne la course ?', explique: 'L’exponentielle l’emporte sur toutes les puissances.' },
    { type: 'paires', q: 'Relie chaque fonction à sa limite en $+\\infty$.', paires: [['$xe^{-x}$', '0'], ['$\\frac{e^x}{x}$', '$+\\infty$'], ['$x - e^x$', '$-\\infty$'], ['$2 + e^{-x}$', '2']], aide: 'L’exponentielle impose sa loi.', explique: '$x - e^x = e^x(xe^{-x} - 1)$ : la parenthèse tend vers −1.' },
    { type: 'choix', q: 'Calcule $\\lim_{x \\to -\\infty} xe^x$.', choix: ['0', '$-\\infty$', '$+\\infty$', '−1'], bon: 0, aide: 'Croissance comparée en $-\\infty$.', explique: '$e^x$ tend vers 0 plus vite que $x$ ne grandit.' },
    { type: 'choix', q: 'Calcule $\\lim_{x \\to +\\infty} \\frac{\\sin x}{x^2}$.', choix: ['0', '1', 'aucune limite', '$+\\infty$'], bon: 0, aide: 'Encadre.', explique: 'Entre $-\\frac{1}{x^2}$ et $\\frac{1}{x^2}$.' },
    { type: 'choix', q: 'Calcule $\\lim_{x \\to +\\infty} (x + \\cos x)$.', choix: ['$+\\infty$', 'aucune limite', '0', '1'], bon: 0, aide: '$x + \\cos x \\geq x - 1$', explique: 'Théorème de comparaison : $x - 1$ tend vers $+\\infty$.' },
    { type: 'choix', q: 'Calcule $\\lim_{x \\to +\\infty} \\frac{e^x + 1}{e^x - 1}$.', choix: ['1', '−1', '$+\\infty$', '0'], bon: 0, aide: 'Divise en haut et en bas par $e^x$.', explique: '$\\frac{1 + e^{-x}}{1 - e^{-x}}$ tend vers $\\frac{1}{1}$.' },
    { type: 'choix', q: 'Calcule $\\lim_{x \\to +\\infty} (e^x - x^2)$.', choix: ['$+\\infty$', '$-\\infty$', '0', '1'], bon: 0, aide: 'Factorise par $e^x$.', explique: '$e^x(1 - \\frac{x^2}{e^x})$ : la parenthèse tend vers 1.' },
    { type: 'choix', q: 'La courbe de $f(x) = 3 + x^2e^{-x}$ admet en $+\\infty$ l’asymptote…', choix: ['$y = 3$', '$y = 0$', '$x = 3$', 'aucune'], bon: 0, aide: '$x^2e^{-x}$ tend vers…', explique: 'Croissance comparée : il reste 3.' },
  ],
};
