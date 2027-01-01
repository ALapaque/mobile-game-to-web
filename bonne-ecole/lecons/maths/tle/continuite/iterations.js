import { repere, L, py } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
const f = x => Math.sqrt(2 * x + 3);
const esc = (X, Y, u0, k, h) => { let x = u0, y = 0, s = ''; for (let i = 0; i < k; i++) { const z = h(x); s += L(X(x), Y(y), X(x), Y(z), 'jaune tirets') + L(X(x), Y(z), X(z), Y(z), 'jaune tirets'); x = y = z; } return s; };
export default {
  but: 'Étudier une suite définie par une fonction.',
  tuto: [
    { t: 'L’escalier', texte: '$u_{n+1} = f(u_n)$ se lit sur un dessin : on va à la **courbe**, puis à la droite $y = x$, et on recommence.\n\nIci $f(x) = \\sqrt{2x + 3}$ et $u_0 = 0$.', schema: repere({ x: [0, 5], y: [0, 5], courbes: [[f, 'bleu'], [x => x, 'rouge']], dedans: (X, Y) => esc(X, Y, 0, 5, f) }, 'Un escalier en pointillé entre la courbe bleue et la droite rouge, qui monte vers leur point commun'),
      dit: 'Pars de u zéro sur l’axe. Monte jusqu’à la courbe : c’est l’image, donc le terme suivant. Va jusqu’à la droite y égale x pour le reporter. Et recommence. L’escalier monte vers le point où la courbe croise la droite.' },
    { t: 'Le point fixe', texte: 'Si $u_n \\to L$ et si $f$ est **continue** en $L$, alors $f(u_n) \\to f(L)$.\n\nDonc $L = f(L)$ : $L$ est un **point fixe**.\n\n$L = \\sqrt{2L + 3}$ donne $L^2 - 2L - 3 = 0$, donc $L = 3$ ou $-1$. Ici, **3**.',
      dit: 'Une fonction continue laisse passer les limites. Si u n tend vers L, f de u n tend vers f de L. Or f de u n, c’est le terme suivant, qui tend aussi vers L. Les deux sont donc égaux. On résout, et on garde la solution possible.' },
    { t: 'La rédaction', texte: 'Montrons $0 \\leq u_n \\leq u_{n+1} \\leq 3$ par récurrence.\n\nSi c’est vrai au rang $k$, alors, $f$ étant **croissante** :\n\n$f(0) \\leq f(u_k) \\leq f(u_{k+1}) \\leq f(3)$\n\n$\\sqrt{3} \\leq u_{k+1} \\leq u_{k+2} \\leq 3$',
      dit: 'Belle économie : une seule récurrence prouve l’encadrement et le sens de variation. Comme f est croissante, j’applique f partout, et l’ordre est gardé. La suite est croissante et majorée : elle converge. Il ne reste que le point fixe.' },
    { t: 'La méthode de Newton', texte: 'Pour résoudre $f(x) = 0$ : on remplace la courbe par sa **tangente**.\n\n$x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}$\n\nPour $x^2 - 2 = 0$, $x_0 = 2$ : 2 ; 1,5 ; 1,4167 ; 1,41422…',
      dit: 'Newton a eu une idée géniale. Une courbe, c’est difficile. Une tangente, c’est une droite, facile. Je cherche où la tangente coupe l’axe, et je recommence de là. En trois étapes, racine de deux avec cinq chiffres exacts !' },
    { t: 'Trois méthodes', texte: 'Pour approcher une solution :', schema: tableau([['Méthode', 'Idée'], ['dichotomie', 'couper en deux : sûr, mais lent'], ['Newton', 'suivre la tangente : très rapide'], ['sécante', 'relier deux points : sans dérivée']]),
      dit: 'La dichotomie est lente, mais elle marche toujours. Newton est une fusée, mais il faut connaître la dérivée, et bien choisir le départ. La sécante est entre les deux : elle utilise une corde au lieu de la tangente.' },
  ],
  retenir: ['Si $u_n \\to L$ et $f$ continue : $f(u_n) \\to f(L)$.', 'Limite possible de $u_{n+1} = f(u_n)$ : un **point fixe**, $L = f(L)$.', 'Newton : $x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}$.'],
  exos: [
    h => { const a = h.un([2, 4, 5]), L0 = h.entier(1, 6), c = L0 * (a - 1); return { type: 'saisie', q: `Quel est le point fixe de $f(x) = \\frac{x + ${c}}{${a}}$ ?`, bon: L0, aide: 'Résous $f(x) = x$.', explique: `$x + ${c} = ${a}x$, donc $x = ${L0}$.` }; },
    { type: 'choix', q: 'D’après le dessin, avec $u_0 = 0$, la suite $u_{n+1} = f(u_n)$…', schema: repere({ x: [0, 5], y: [0, 5], courbes: [[x => .5 * x + 2, 'bleu'], [x => x, 'rouge']], dedans: (X, Y) => esc(X, Y, 0, 4, x => .5 * x + 2) }, 'Un escalier qui monte vers le point (4 ; 4)'), choix: ['croît vers 4', 'décroît vers 4', 'tend vers $+\\infty$', 'croît vers 2'], bon: 0, aide: 'Où la courbe coupe-t-elle la droite rouge ?', explique: '$0,5x + 2 = x$ donne $x = 4$.' },
    { type: 'choix', q: '$u_n$ tend vers 9. Vers quoi tend $\\sqrt{u_n}$ ?', choix: ['3', '9', '81', 'on ne peut pas savoir'], bon: 0, aide: 'La racine carrée est continue.', explique: '$f(u_n) \\to f(9) = 3$.' },
    { type: 'saisie', q: 'Newton pour $x^2 - 2 = 0$, avec $x_0 = 2$. Calcule $x_1$.', bon: 1.5, aide: '$2 - \\frac{f(2)}{f\'(2)}$, avec $f\'(x) = 2x$.', explique: '$2 - \\frac{2}{4} = 1,5$.' },
    { type: 'choix', q: 'La fonction $f$ est croissante sur [0 ; 5], $u_{n+1} = f(u_n)$ et $u_0 \\leq u_1$. Alors la suite est…', choix: ['croissante', 'décroissante', 'constante', 'on ne peut pas savoir'], bon: 0, aide: 'Récurrence : si $u_k \\leq u_{k+1}$, applique $f$.', explique: '$f(u_k) \\leq f(u_{k+1})$, c’est-à-dire $u_{k+1} \\leq u_{k+2}$ (les termes restant dans [0 ; 5]).' },
    { type: 'paires', q: 'Relie chaque méthode à son idée.', paires: [['dichotomie', 'couper l’intervalle en deux'], ['Newton', 'suivre la tangente'], ['sécante', 'relier deux points de la courbe']], aide: 'Une seule utilise la dérivée.', explique: 'Newton a besoin de $f\'$.' },
    { type: 'saisie', q: 'Une suite à termes **positifs** converge, et vérifie $u_{n+1} = \\sqrt{u_n + 12}$. Quelle est sa limite ?', bon: 4, aide: '$L^2 - L - 12 = 0$', explique: '$(L - 4)(L + 3) = 0$, et la limite est positive.' },
    { type: 'choix', q: 'Que calcule ce programme ?', schema: py('x = 3\nfor i in range(10):\n    x = x - (x*x - 7) / (2*x)\nprint(x)'), choix: ['une valeur approchée de $\\sqrt{7}$', 'une valeur approchée de $7^2$', 'la dérivée de $x^2 - 7$', 'le minimum de $x^2 - 7$'], bon: 0, aide: 'La fonction est $x^2 - 7$, sa dérivée $2x$.', explique: 'C’est la méthode de Newton pour $x^2 - 7 = 0$.' },
  ],
};
