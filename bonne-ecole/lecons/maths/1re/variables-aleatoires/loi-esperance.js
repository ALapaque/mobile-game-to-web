import { tableau } from '../../../../js/schemas.js';
import { n, arr } from '../../_outils.js';
const loi = (v, p, x = 'X') => tableau([[`$${x}$`, ...v.map(n)], ['Probabilité', ...p]]);
export default {
  but: 'Déterminer une loi et calculer une espérance.',
  tuto: [
    { t: 'Un nombre tiré au hasard', texte: 'Une **variable aléatoire** $X$ associe un **nombre** à chaque issue.\n\nOn lance un dé. On gagne 10 € avec un 6, 2 € avec un 5, et on perd 3 € sinon.\n\n$X$ est le gain : 10, 2 ou −3.',
      dit: 'Une variable aléatoire, c’est une machine qui transforme le hasard en nombre. Tu lances un dé, et la règle du jeu te donne un gain. Ce gain est une variable aléatoire. On la note avec une grande lettre, X.' },
    { t: 'Sa loi', texte: 'La **loi** de $X$ donne chaque valeur possible, avec sa probabilité. Le total fait **1**.\n\n$P(X = 10) = \\frac{1}{6}$', schema: loi([10, 2, -3], ['$\\frac{1}{6}$', '$\\frac{1}{6}$', '$\\frac{4}{6}$']),
      dit: 'La loi, c’est la carte d’identité de la variable. En haut, les valeurs possibles. En bas, leurs probabilités. Vérifie toujours que la somme fait un. Si ce n’est pas le cas, tu as oublié une valeur.' },
    { t: 'L’espérance', texte: 'C’est la **moyenne pondérée** par les probabilités :\n\n$E(X) = x_1 p_1 + x_2 p_2 + \\ldots$\n\n$10 \\times \\frac{1}{6} + 2 \\times \\frac{1}{6} - 3 \\times \\frac{4}{6} = 0$',
      dit: 'L’espérance, c’est le gain moyen si tu jouais un très grand nombre de fois. Multiplie chaque valeur par sa probabilité, et ajoute. Ici, dix, plus deux, moins douze, le tout sur six : zéro. Ni gagnant, ni perdant.' },
    { t: 'L’interpréter', texte: '- $E(X) = 0$ : jeu **équitable**.\n- $E(X) > 0$ : favorable au joueur.\n- $E(X) < 0$ : défavorable, comme au casino et au loto.',
      dit: 'Espérance nulle : le jeu est équitable. Négative : à long terme, tu perds. Tous les jeux de casino ont une espérance négative pour le joueur. Ce n’est pas une opinion, c’est un calcul.' },
    { t: 'Linéarité', texte: '$E(aX + b) = aE(X) + b$\n\nSi on **double** tous les gains, l’espérance double. Si la partie coûte 1 € de plus, l’espérance baisse de 1.\n\nEt $E(X + Y) = E(X) + E(Y)$.',
      dit: 'Si les gains doublent, la moyenne double. Si tout le monde paie un euro de plus, la moyenne baisse d’un euro. C’est du bon sens, et cela évite de tout recalculer. L’espérance d’une somme est la somme des espérances, toujours.' },
  ],
  retenir: ['La loi donne les valeurs et leurs probabilités, de somme **1**.', '$E(X) = x_1 p_1 + x_2 p_2 + \\ldots + x_n p_n$', '$E(aX + b) = aE(X) + b$'],
  exos: [
    h => { const a = h.entier(1, 5), b = h.entier(1, 4); return { type: 'saisie', q: 'Quelle probabilité manque dans cette loi ?', schema: loi([-1, 0, 5], [n(a / 10), '?', n(b / 10)]), bon: arr(1 - a / 10 - b / 10), aide: 'La somme vaut 1.', explique: `1 − ${n(a / 10)} − ${n(b / 10)} = ${n(1 - a / 10 - b / 10)}.` }; },
    h => { const p = h.un([[2, 3, 5], [1, 4, 5], [5, 3, 2], [4, 4, 2], [1, 2, 7]]), v = [h.entier(-4, -1), h.entier(0, 2), h.entier(3, 8)], e = arr(v.reduce((s, x, i) => s + x * p[i], 0) / 10); return { type: 'saisie', q: 'Calcule l’**espérance** de $X$.', schema: loi(v, p.map(x => n(x / 10))), bon: e, aide: 'Valeur × probabilité, puis on ajoute.', explique: `${v.map((x, i) => `${x < 0 ? `(${n(x)})` : x} × ${n(p[i] / 10)}`).join(' + ')} = ${n(e)}.` }; },
    { type: 'choix', q: '$E(X) = -0,40$ €, où $X$ est le gain d’un joueur. Cela veut dire que…', choix: ['il perd en moyenne 40 centimes par partie', 'il perd 40 centimes à chaque partie', 'il a 40 % de chances de perdre'], bon: 0, aide: 'C’est une moyenne sur beaucoup de parties.', explique: 'Sur une seule partie, il peut gagner beaucoup, ou perdre sa mise.' },
    { type: 'saisie', q: 'Calcule $P(X \\leq 2)$.', schema: loi([0, 1, 2, 3], ['0,1', '0,3', '0,4', '0,2']), bon: .8, aide: '0, 1 ou 2.', explique: '0,1 + 0,3 + 0,4 = 0,8. Ou encore 1 − 0,2.' },
    { type: 'saisie', q: '$E(X) = 5$. Calcule $E(3X - 4)$.', bon: 11, aide: '$aE(X) + b$', explique: '$3 \\times 5 - 4 = 11$.' },
    { type: 'trous', q: 'On lance deux pièces équilibrées. X est le nombre de piles.', texte: 'X peut valoir {0, 1 ou 2|1 ou 2|0 ou 1}. P(X = 0) = {1/4|1/3|1/2}, P(X = 1) = {1/2|1/3|1/4}. L’espérance vaut {1|1/2|2}.', aide: 'PP, PF, FP, FF.', explique: '0 × 1/4 + 1 × 1/2 + 2 × 1/4 = 1.' },
    { type: 'saisie', q: 'Une tombola vend 100 billets à 2 €. Un billet gagne 50 €, cinq billets gagnent 10 €. Quelle est l’espérance du **gain** d’un billet, prix du billet enlevé ?', unite: '€', bon: -1, aide: 'Total des lots : 50 + 5 × 10.', explique: 'En moyenne, 100 € de lots pour 100 billets, soit 1 €, moins 2 € : −1 €.' },
    { type: 'saisie', q: 'Un jeu coûte $m$ euros. On gagne 12 € avec la probabilité $\\frac{1}{4}$, rien sinon. Pour quel prix $m$ est-il **équitable** ?', unite: '€', bon: 3, aide: 'Le gain moyen doit égaler le prix.', explique: '$12 \\times \\frac{1}{4} = 3$.' },
  ],
};
