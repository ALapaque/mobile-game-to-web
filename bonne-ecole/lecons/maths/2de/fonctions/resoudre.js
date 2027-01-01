import { repere, n, etude } from '../../_outils.js';
const f = x => x * x - 2 * x - 1, r = (c, pts = [], alt = 'Une courbe dans un repère', d) => repere({ x: [-3, 5], y: [-3, 5], courbes: c, points: pts, dedans: d, nx: 'x', ny: 'y' }, alt), C = [f, 'bleu'];
export default {
  but: 'Résoudre f(x) = k, f(x) < k et étudier un signe.',
  tuto: [
    { t: 'L’ensemble de définition', texte: 'C’est l’ensemble des $x$ pour lesquels $f(x)$ **existe**.\n\n- $\\frac{1}{x - 2}$ : tous les réels **sauf 2**.\n- $\\sqrt{x - 1}$ : il faut $x - 1 \\geq 0$, donc $[1 ; +\\infty[$.\n- Une aire, une durée : souvent $x \\geq 0$.',
      dit: 'Avant d’étudier une fonction, demande-toi : pour quels x a-t-elle un sens ? On ne divise pas par zéro, on ne prend pas la racine d’un nombre négatif. Et si x est une longueur, il est positif. C’est l’ensemble de définition.' },
    { t: 'La courbe, c’est y = f(x)', texte: 'Un point M($x$ ; $y$) est sur la courbe quand $y = f(x)$.\n\nAvec $f(x) = x^2 - 2x - 1$ : $f(3) = 2$, donc (3 ; 2) est **sur** la courbe. Et (1 ; 0) n’y est pas, car $f(1) = -2$.', schema: r([C], [[3, 2, '(3 ; 2)', 32, 6]]),
      dit: 'Pour savoir si un point est sur la courbe, remplace x par son abscisse. Si tu retrouves son ordonnée, il y est. Sinon, il n’y est pas. Le dessin peut tromper, le calcul jamais.' },
    { t: 'Résoudre f(x) = k', texte: 'On trace l’horizontale $y = k$, et on lit les **abscisses** des points communs.\n\n$f(x) = 2$ : deux solutions, −1 et 3.', schema: r([C, [() => 2, 'rouge']], [[-1, 2], [3, 2]], 'La courbe et l’horizontale de hauteur 2 se coupent en moins 1 et 3'),
      dit: 'Résoudre f de x égale deux, c’est chercher les antécédents de deux. Je trace la droite horizontale à la hauteur deux. Elle coupe la courbe en deux points. Je lis leurs abscisses : moins un et trois.' },
    { t: 'Résoudre f(x) < k', texte: 'On cherche où la courbe est **en dessous** de l’horizontale.\n\n$f(x) < 2$ : entre −1 et 3, bornes exclues.\n\n$S = ]{-1} ; 3[$\n\nAvec $\\leq$, on inclurait les bornes.',
      dit: 'Pour f de x plus petit que deux, regarde la partie de la courbe sous la ligne rouge. Puis lis les x correspondants, sur l’axe horizontal. Entre moins un et trois. La réponse est un ensemble de x, pas de y !' },
    { t: 'Comparer deux courbes', texte: '$f(x) = g(x)$ : **abscisses** des points d’intersection.\n\n$f(x) < g(x)$ : là où la courbe de $f$ est **sous** celle de $g$.\n\nEt $f(x) > 0$ : là où la courbe est au-dessus de l’axe des abscisses.', schema: r([C, [x => x - 1, 'rouge']], [[0, -1], [3, 2]], 'Une parabole bleue et une droite rouge qui se coupent en 0 et 3'),
      dit: 'Avec deux courbes, même idée. Elles se coupent en zéro et en trois : ce sont les solutions de l’égalité. Entre les deux, la bleue passe sous la rouge. Le signe d’une fonction, c’est simplement la comparaison avec l’axe horizontal.' },
  ],
  retenir: ['$f(x) = k$ : abscisses des points de la courbe à la **hauteur** $k$.', '$f(x) < k$ : on lit les $x$ où la courbe est **en dessous**.', 'Point sur la courbe : vérifier $y = f(x)$ par le **calcul**.'],
  exos: [
    { type: 'choix', q: 'Quel est l’ensemble de définition de $f(x) = \\frac{3}{x + 4}$ ?', choix: ['Tous les réels sauf −4', 'Tous les réels sauf 4', 'Tous les réels', 'Les réels positifs'], bon: 0, aide: 'Quand le dénominateur est-il nul ?', explique: '$x + 4 = 0$ pour $x = -4$.' },
    { type: 'choix', q: 'Quelles sont les solutions de $f(x) = -1$ ?', schema: r([C]), choix: ['0 et 2', '−1 et 3', '1', '−2'], bon: 0, aide: 'Trace l’horizontale à la hauteur −1.', explique: 'La courbe passe par (0 ; −1) et (2 ; −1).' },
    { type: 'saisie', q: 'Combien l’équation $f(x) = -3$ a-t-elle de solutions ?', schema: r([C]), bon: 0, aide: 'Où est le point le plus bas ?', explique: 'Le minimum est −2 : la courbe ne descend jamais à −3.' },
    h => { const a = h.entier(1, 4), b = h.entier(-4, 4), x = h.entier(-3, 3); return { type: 'saisie', q: `$f(x) = ${a === 1 ? '' : a}x^2 ${b < 0 ? '- ' + -b : '+ ' + b}$. Le point d’abscisse ${n(x)} de la courbe a pour **ordonnée**…`, bon: a * x * x + b, aide: `Calcule $f(${x})$.`, explique: `$${a} \\times ${x * x} ${b < 0 ? '- ' + -b : '+ ' + b} = ${n(a * x * x + b)}$.` }; },
    { type: 'choix', q: 'Résous graphiquement $f(x) \\leq 2$.', schema: r([C, [() => 2, 'rouge']]), choix: ['$[-1 ; 3]$', '$]{-1} ; 3[$', '$]{-\\infty} ; -1] \\cup [3 ; +\\infty[$', '$[-2 ; 2]$'], bon: 0, aide: 'La courbe est sous la droite, ou dessus exactement.', explique: 'Les bornes sont comprises, car $f(-1) = f(3) = 2$.' },
    { type: 'choix', q: 'Pour quelles valeurs la courbe bleue est-elle **au-dessus** de la rouge ?', schema: r([C, [x => x - 1, 'rouge']]), choix: ['$x < 0$ ou $x > 3$', '$0 < x < 3$', '$x > 0$', '$x < 3$'], bon: 0, aide: 'Elles se coupent en 0 et en 3.', explique: 'Entre 0 et 3, la bleue est en dessous. Ailleurs, elle est au-dessus.' },
    { type: 'choix', q: 'Quel est le signe de $f$ d’après ce tableau, pour $x = 0$ ?', schema: etude(['−∞', '−2', '5', '+∞'], [['f(x)', ['-', '0', '+', '0', '-']]], 'Négatif, nul en moins 2, positif, nul en 5, négatif'), choix: ['positif', 'négatif', 'nul', 'on ne sait pas'], bon: 0, aide: 'Entre quelles bornes se trouve 0 ?', explique: '0 est entre −2 et 5 : signe +.' },
    { type: 'choix', q: 'Le point (−2 ; 6) est-il sur la courbe d’équation $y = x^2 - x$ ?', choix: ['Oui', 'Non'], fixe: 1, bon: 0, aide: '$(-2)^2 - (-2)$', explique: '$4 + 2 = 6$.' },
  ],
};
