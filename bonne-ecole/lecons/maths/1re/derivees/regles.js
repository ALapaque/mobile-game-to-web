import { tableau } from '../../../../js/schemas.js';
import { n, poly } from '../../_outils.js';
export default {
  but: 'Dériver un polynôme, une racine, un inverse.',
  tuto: [
    { t: 'De f à f′', texte: 'À chaque $x$, on associe le nombre dérivé $f\'(x)$ : c’est une nouvelle fonction, la **dérivée**.\n\nPour $f(x) = x^2$ :\n\n$\\frac{(x + h)^2 - x^2}{h} = 2x + h$\n\nDonc $f\'(x) = 2x$.',
      dit: 'Plutôt que de recalculer une limite à chaque point, faisons-le une bonne fois pour toutes, avec x. Pour le carré, on trouve deux x. La pente de la parabole au point d’abscisse x, c’est deux x.' },
    { t: 'Le tableau à savoir', texte: 'Par cœur !', schema: tableau([['$f(x)$', '$f\'(x)$'], ['un nombre $k$', '$0$'], ['$x$', '$1$'], ['$x^2$', '$2x$'], ['$x^3$', '$3x^2$'], ['$x^n$', '$nx^{n-1}$'], ['$\\frac{1}{x}$', '$-\\frac{1}{x^2}$'], ['$\\sqrt{x}$', '$\\frac{1}{2\\sqrt{x}}$']]),
      dit: 'Ce tableau, apprends-le comme une poésie. Une constante ne bouge pas : dérivée nulle. Pour x puissance n, l’exposant descend devant, et on enlève un à l’exposant. L’inverse a une dérivée négative, car il est décroissant.' },
    { t: 'Sommes et multiples', texte: '$(u + v)\' = u\' + v\'$ et $(ku)\' = ku\'$\n\n$f(x) = 5x^3 - 4x^2 + 7x - 2$\n\n$f\'(x) = 15x^2 - 8x + 7$',
      dit: 'Pour un polynôme, c’est facile : on dérive chaque morceau. Cinq x cube donne quinze x au carré. Moins quatre x au carré donne moins huit x. Sept x donne sept. Et la constante disparaît.' },
    { t: 'Les puissances négatives', texte: 'La règle $nx^{n-1}$ marche encore :\n\n$\\frac{1}{x^2} = x^{-2}$\n\nDérivée : $-2x^{-3} = -\\frac{2}{x^3}$.',
      dit: 'Un sur x au carré, c’est x puissance moins deux. Applique la même règle : moins deux devant, et l’exposant devient moins trois. Attention, moins deux moins un, c’est moins trois, pas moins un !' },
    { t: 'Où est-ce valable ?', texte: 'Un polynôme est dérivable sur $\\R$.\n\n$\\frac{1}{x}$ : pour $x \\neq 0$.\n\n$\\sqrt{x}$ : sur $]0 ; +\\infty[$ seulement. Elle est **définie** en 0, mais **pas dérivable** en 0.',
      dit: 'Précise toujours où la fonction est dérivable. Les polynômes, partout. L’inverse, partout sauf en zéro. Et la racine carrée, seulement pour x strictement positif : en zéro, elle existe, mais sa tangente est verticale.' },
  ],
  retenir: ['$(x^n)\' = nx^{n-1}$', '$(\\frac{1}{x})\' = -\\frac{1}{x^2}$ et $(\\sqrt{x})\' = \\frac{1}{2\\sqrt{x}}$.', 'On dérive une somme **morceau par morceau**.'],
  exos: [
    { type: 'paires', q: 'Relie chaque fonction à sa dérivée.', paires: [['$x^3$', '$3x^2$'], ['$x^2$', '$2x$'], ['$\\frac{1}{x}$', '$-\\frac{1}{x^2}$'], ['$\\sqrt{x}$', '$\\frac{1}{2\\sqrt{x}}$'], ['$7$', '$0$'], ['$7x$', '$7$']], aide: 'C’est le tableau du cours.', explique: 'Une constante a une dérivée nulle.' },
    h => { const a = h.entier(2, 6), b = h.signe() * h.entier(2, 9), c = h.signe() * h.entier(1, 9); return { type: 'choix', q: `Dérive $f(x) = ${poly([a, b, c])}$.`, choix: [`$${poly([2 * a, b])}$`, `$${poly([2 * a, b + c || 1])}$`, `$${poly([a, b])}$`, `$${poly([2 * a, b, c])}$`], bon: 0, aide: 'Morceau par morceau. La constante disparaît.', explique: `$${a}x^2$ donne $${2 * a}x$, et $${poly([b, 0])}$ donne $${n(b)}$.` }; },
    h => { const a = h.entier(1, 4), b = h.entier(1, 6), x = h.entier(1, 3); return { type: 'saisie', q: `$f(x) = ${poly([a, -b, 0, 0])}$. Calcule $f'(${x})$.`, bon: 3 * a * x * x - 2 * b * x, aide: 'Dérive d’abord, remplace ensuite.', explique: `$f'(x) = ${poly([3 * a, -2 * b, 0])}$, donc $f'(${x}) = ${n(3 * a * x * x - 2 * b * x)}$.` }; },
    { type: 'choix', q: 'Dérive $f(x) = x^5$.', choix: ['$5x^4$', '$5x^5$', '$4x^5$', '$x^4$'], bon: 0, aide: 'L’exposant descend, puis diminue de 1.', explique: '$nx^{n-1}$ avec $n = 5$.' },
    { type: 'choix', q: 'Dérive $f(x) = \\frac{6}{x}$.', choix: ['$-\\frac{6}{x^2}$', '$\\frac{6}{x^2}$', '$-\\frac{1}{6x^2}$', '$\\frac{6}{1}$'], bon: 0, aide: '$6 \\times \\frac{1}{x}$', explique: '$6 \\times (-\\frac{1}{x^2})$.' },
    { type: 'saisie', q: '$f(x) = \\sqrt{x}$. Calcule $f\'(25)$.', bon: '1/10', aide: '$\\frac{1}{2\\sqrt{x}}$', explique: '$\\frac{1}{2 \\times 5} = \\frac{1}{10}$.' },
    { type: 'choix', q: 'Dérive $f(x) = x^{-3}$.', choix: ['$-3x^{-4}$', '$-3x^{-2}$', '$3x^{-4}$', '$-2x^{-3}$'], bon: 0, aide: '$-3 - 1$', explique: 'L’exposant −3 descend, et devient −4.' },
    { type: 'choix', q: 'En quel point la courbe de $f(x) = x^2 - 6x + 1$ a-t-elle une tangente **horizontale** ?', choix: ['abscisse 3', 'abscisse 6', 'abscisse 0', 'abscisse −3'], bon: 0, aide: '$f\'(x) = 0$', explique: '$2x - 6 = 0$ donne $x = 3$ : c’est le sommet de la parabole.' },
    { type: 'saisie', q: 'La position d’un objet est $d(t) = 5t^2$ mètres après $t$ secondes de chute. Quelle est sa **vitesse** après 3 secondes ?', unite: 'm/s', bon: 30, aide: 'La vitesse est la dérivée de la position.', explique: '$d\'(t) = 10t$, donc 30 m/s.' },
  ],
};
