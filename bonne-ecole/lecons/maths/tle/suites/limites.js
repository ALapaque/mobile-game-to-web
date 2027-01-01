import { tableau } from '../../../../js/schemas.js';
import { repere, L as Li, py } from '../../_outils.js';
export default {
  but: 'Calculer la limite d’une suite.',
  tuto: [
    { t: 'Ce que veut dire converger', texte: '$(u_n)$ **converge** vers $L$ si tout intervalle ouvert contenant $L$ contient **tous** les termes à partir d’un certain rang.\n\nSinon, elle **diverge** : vers $+\\infty$, vers $-\\infty$, ou sans limite.', schema: repere({ x: [0, 10], y: [0, 4], points: [...Array(11)].map((_, i) => [i, 2 + 1.8 * (-.65) ** i]), nx: 'n', ny: 'u', h: 230, dedans: (X, Y) => [Li(X(0), Y(2.4), X(10), Y(2.4), 'rouge tirets'), Li(X(0), Y(1.6), X(10), Y(1.6), 'rouge tirets')] }, 'Des points qui se rapprochent de 2, puis restent entre deux lignes rouges'),
      dit: 'Trace une bande autour de la limite, aussi fine que tu veux. Si la suite finit par y entrer, et n’en ressort jamais, elle converge. Regarde : au début les points sautent, puis ils restent entre les lignes rouges.' },
    { t: 'Les limites de base', texte: 'À connaître par cœur.', schema: tableau([['Suite', 'Limite'], ['$n$, $n^2$, $\\sqrt{n}$', '$+\\infty$'], ['$\\frac{1}{n}$, $\\frac{1}{n^2}$, $\\frac{1}{\\sqrt{n}}$', '0'], ['$q^n$ avec $q > 1$', '$+\\infty$'], ['$q^n$ avec $-1 < q < 1$', '0'], ['$q^n$ avec $q \\leq -1$', 'aucune']]),
      dit: 'Ce sont tes briques. N, n carré, racine de n vont à l’infini. Leurs inverses vont à zéro. Et pour q puissance n, tout dépend de q : plus grand que un, ça explose, entre moins un et un, ça s’éteint.' },
    { t: 'Les opérations', texte: 'On ajoute, on multiplie, on divise les limites. Sauf dans **quatre** cas, les **formes indéterminées** :\n\n$\\infty - \\infty$ ; $0 \\times \\infty$ ; $\\frac{\\infty}{\\infty}$ ; $\\frac{0}{0}$',
      dit: 'Le plus souvent, on calcule avec les limites comme avec des nombres. Mais dans quatre cas, on ne peut pas conclure directement : deux forces s’opposent, et il faut savoir laquelle gagne. Retiens ces quatre cas.' },
    { t: 'Lever l’indétermination', texte: 'On **factorise** par le terme dominant.\n\n$n^2 - 5n = n^2(1 - \\frac{5}{n})$ : limite $+\\infty$.\n\n$\\frac{3n + 1}{n - 2} = \\frac{3 + \\frac{1}{n}}{1 - \\frac{2}{n}}$ : limite **3**.',
      dit: 'La clé : mettre en facteur le terme le plus fort. N au carré gagne contre cinq n. Et pour un quotient, divise le haut et le bas par n. Tous les petits morceaux vont vers zéro, et il reste trois.' },
    { t: 'Comparer', texte: '- Si $u_n \\geq v_n$ et $v_n \\to +\\infty$, alors $u_n \\to +\\infty$.\n- **Gendarmes** : si $v_n \\leq u_n \\leq w_n$, et si $v_n$ et $w_n$ ont la même limite $L$, alors $u_n \\to L$.\n\n$\\frac{\\sin n}{n}$ est entre $-\\frac{1}{n}$ et $\\frac{1}{n}$ : limite **0**.',
      dit: 'Parfois, on ne sait pas calculer, mais on sait comparer. Si une suite est au-dessus d’une autre qui part à l’infini, elle y va aussi. Et si deux gendarmes t’encadrent et vont au même poste, tu y vas avec eux.' },
  ],
  retenir: ['$q^n$ tend vers 0 si $-1 < q < 1$, vers $+\\infty$ si $q > 1$.', 'Forme indéterminée : **factoriser** par le terme dominant.', 'Théorème des **gendarmes** pour encadrer.'],
  exos: [
    { type: 'paires', q: 'Relie chaque suite à sa limite.', paires: [['$0,9^n$', '$0$'], ['$1,1^n$', '$+\\infty$'], ['$5 + \\frac{2}{n}$', '$5$'], ['$-n^3$', '$-\\infty$'], ['$(-1)^n$', 'aucune']], aide: 'Regarde la base des puissances.', explique: '0,9 est entre −1 et 1 ; 1,1 dépasse 1.' },
    h => { const a = h.entier(2, 9), c = h.entier(1, 4), q = h.entier(2, 5); return { type: 'saisie', q: `Calcule la limite de $\\frac{${a * q}n + ${h.entier(1, 9)}}{${q}n - ${c}}$.`, bon: a, aide: 'Divise en haut et en bas par $n$.', explique: `$\\frac{${a * q}}{${q}} = ${a}$.` }; },
    { type: 'choix', q: 'Quelle est la limite de $n^2 - 100n$ ?', choix: ['$+\\infty$', '$-\\infty$', '$0$', '$-100$'], bon: 0, aide: '$n^2(1 - \\frac{100}{n})$', explique: '$n^2$ l’emporte toujours, même contre $100n$.' },
    { type: 'choix', q: 'Laquelle est une **forme indéterminée** ?', choix: ['$\\infty - \\infty$', '$\\infty + \\infty$', '$\\frac{1}{\\infty}$', '$\\infty \\times \\infty$'], bon: 0, aide: 'Deux forces opposées.', explique: 'Les autres donnent $+\\infty$, 0 et $+\\infty$.' },
    { type: 'choix', q: 'Quelle est la limite de $\\frac{(-1)^n}{n}$ ?', choix: ['0', 'aucune', '1', '$+\\infty$'], bon: 0, aide: 'Encadre par $-\\frac{1}{n}$ et $\\frac{1}{n}$.', explique: 'Théorème des gendarmes.' },
    { type: 'choix', q: 'Quelle est la limite de $\\frac{n + 3}{n^2 + 1}$ ?', choix: ['0', '1', '3', '$+\\infty$'], bon: 0, aide: 'Le dénominateur est beaucoup plus fort.', explique: 'On divise par $n^2$ : le haut tend vers 0, le bas vers 1.' },
    { type: 'choix', q: 'Quelle est la limite de $3^n - 2^n$ ?', choix: ['$+\\infty$', '0', '1', '$-\\infty$'], bon: 0, aide: '$3^n(1 - (\\frac{2}{3})^n)$', explique: '$(\\frac{2}{3})^n$ tend vers 0, et $3^n$ vers $+\\infty$.' },
    { type: 'choix', q: 'Pour tout $n$, $u_n \\leq 5 - n$. Que peut-on dire ?', choix: ['$u_n \\to -\\infty$', '$u_n \\to 5$', '$u_n \\to +\\infty$', 'rien'], bon: 0, aide: '$5 - n$ tend vers…', explique: 'Elle est en dessous d’une suite qui tend vers $-\\infty$.' },
    { type: 'saisie', q: 'Qu’affiche ce programme ?', schema: py('u = 1\nn = 0\nwhile u < 1000:\n    u = 3 * u\n    n = n + 1\nprint(n)'), bon: 7, aide: '1, 3, 9, 27, 81, 243, 729…', explique: '$3^6 = 729$ et $3^7 = 2187$ : le seuil est dépassé au rang 7.' },
  ],
};
