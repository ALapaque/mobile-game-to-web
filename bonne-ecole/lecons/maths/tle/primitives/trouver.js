import { repere, n, poly } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Remonter d’une dérivée à la fonction.',
  tuto: [
    { t: 'Dériver à l’envers', texte: '$F$ est une **primitive** de $f$ si $F\' = f$.\n\n$x^2$ est une primitive de $2x$, car $(x^2)\' = 2x$.\n\nPour vérifier une primitive : on la **dérive**.',
      dit: 'Tu connais la vitesse, et tu veux la position. Il faut faire le chemin inverse de la dérivation. C’est ça, chercher une primitive. La bonne nouvelle : on peut toujours vérifier, il suffit de dériver.' },
    { t: 'Il y en a une infinité', texte: '$x^2$, $x^2 + 5$, $x^2 - 3$ ont la même dérivée.\n\nSur un intervalle, deux primitives d’une même fonction diffèrent d’une **constante** :\n\n$G(x) = F(x) + C$', schema: repere({ x: [-3, 3], y: [-3, 5], courbes: [[x => x * x, 'bleu'], [x => x * x - 2, 'rouge'], [x => x * x + 2, 'bleu']], h: 260 }, 'Trois paraboles identiques, décalées vers le haut ou le bas'),
      dit: 'Une constante disparaît quand on dérive. Donc on peut en ajouter n’importe laquelle. Toutes les primitives sont la même courbe, montée ou descendue. La preuve : si F prime égale G prime, la différence a une dérivée nulle, donc elle est constante.' },
    { t: 'Les références', texte: 'On lit le tableau des dérivées à l’envers.', schema: tableau([['Fonction', 'Une primitive'], ['$x^n$ ($n \\neq -1$)', '$\\frac{x^{n+1}}{n + 1}$'], ['$\\frac{1}{x}$ ($x > 0$)', '$\\ln x$'], ['$e^x$', '$e^x$'], ['$\\cos x$', '$\\sin x$'], ['$\\sin x$', '$-\\cos x$'], ['$\\frac{1}{\\sqrt{x}}$', '$2\\sqrt{x}$']]),
      dit: 'Pour une puissance : l’exposant augmente de un, et on divise par le nouvel exposant. Un sur x donne le logarithme. Et le sinus donne moins cosinus, avec ce signe à ne pas oublier.' },
    { t: 'Les formes composées', texte: '- $u\'e^u$ a pour primitive $e^u$.\n- $\\frac{u\'}{u}$ (avec $u > 0$) : $\\ln u$.\n- $u\'u^n$ : $\\frac{u^{n+1}}{n + 1}$.\n\n$xe^{x^2}$ : il manque un 2, donc $\\frac{1}{2}e^{x^2}$.',
      dit: 'L’œil doit s’entraîner à repérer u prime. Dans x exponentielle x au carré, l’intérieur est x au carré, sa dérivée deux x. J’ai seulement x : je compense en multipliant par un demi. Puis je vérifie en dérivant.' },
    { t: 'Celle qui vaut…', texte: 'Primitive $F$ de $f(x) = 3x^2 + 2$ telle que $F(1) = 5$ ?\n\n$F(x) = x^3 + 2x + C$\n\n$F(1) = 3 + C = 5$, donc $C = 2$.',
      dit: 'Si on te donne une condition, une seule primitive convient. Écris la forme générale avec la constante, remplace, et trouve C. En physique, c’est la position de départ : sans elle, on ne sait pas où est le mobile.' },
  ],
  retenir: ['$F$ primitive de $f$ : $F\' = f$.', 'Deux primitives diffèrent d’une **constante**.', '$x^n$ : $\\frac{x^{n+1}}{n + 1}$ ; $\\frac{1}{x}$ : $\\ln x$ ; $u\'e^u$ : $e^u$.'],
  exos: [
    { type: 'paires', q: 'Relie chaque fonction à une primitive.', paires: [['$2x$', '$x^2$'], ['$x^2$', '$\\frac{x^3}{3}$'], ['$\\cos x$', '$\\sin x$'], ['$\\frac{1}{x}$', '$\\ln x$'], ['$\\sin x$', '$-\\cos x$']], aide: 'Dérive la colonne de droite.', explique: '$(-\\cos x)\' = \\sin x$.' },
    { type: 'choix', q: 'Donne une primitive de $x^4$.', choix: ['$\\frac{x^5}{5}$', '$4x^3$', '$x^5$', '$5x^5$'], bon: 0, aide: 'L’exposant augmente de 1.', explique: '$(\\frac{x^5}{5})\' = x^4$.' },
    h => { const a = h.entier(1, 3), b = h.entier(1, 5), x = h.entier(1, 3), c = h.entier(1, 9); return { type: 'saisie', q: `$F$ est la primitive de $f(x) = ${poly([2 * a, b])}$ telle que $F(0) = ${c}$. Calcule $F(${x})$.`, bon: a * x * x + b * x + c, aide: `$F(x) = ${poly([a, b, 0])} + C$`, explique: `$C = ${c}$, et $F(${x}) = ${n(a * x * x + b * x + c)}$.` }; },
    { type: 'choix', q: 'Donne une primitive de $e^{3x}$.', choix: ['$\\frac{1}{3}e^{3x}$', '$3e^{3x}$', '$e^{3x}$', '$\\frac{e^{3x + 1}}{3x + 1}$'], bon: 0, aide: 'Dérive ta réponse.', explique: '$\\frac{1}{3} \\times 3e^{3x} = e^{3x}$.' },
    { type: 'choix', q: 'Donne une primitive de $\\frac{2x}{x^2 + 1}$.', choix: ['$\\ln(x^2 + 1)$', '$\\frac{x^2}{x^2 + 1}$', '$2\\ln(x^2 + 1)$', '$\\frac{1}{x^2 + 1}$'], bon: 0, aide: 'La forme $\\frac{u\'}{u}$.', explique: '$u = x^2 + 1$ et $u\' = 2x$.' },
    { type: 'choix', q: 'F et G sont deux primitives de $f$ sur $\\R$. On sait que $F(0) = 2$ et $G(0) = 5$. Que vaut $G(7) - F(7)$ ?', choix: ['3', '7', '10', 'on ne peut pas savoir'], bon: 0, aide: 'La différence est constante.', explique: '$G - F = 3$ partout.' },
    { type: 'choix', q: 'Donne une primitive de $x(x^2 + 1)^3$.', choix: ['$\\frac{(x^2 + 1)^4}{8}$', '$\\frac{(x^2 + 1)^4}{4}$', '$\\frac{x^2(x^2 + 1)^4}{8}$', '$3x^2(x^2 + 1)^2$'], bon: 0, aide: '$u\'u^3$ avec $u\' = 2x$ : il faut compenser.', explique: 'Sa dérivée : $\\frac{4 \\times 2x(x^2 + 1)^3}{8} = x(x^2 + 1)^3$.' },
    { type: 'saisie', q: 'Une bille part avec la vitesse $v(t) = 6t$ (en m/s). Quelle distance a-t-elle parcourue entre $t = 0$ et $t = 4$ s ?', unite: 'm', bon: 48, aide: 'Une primitive de $6t$.', explique: '$3t^2$, et $3 \\times 16 = 48$.' },
  ],
};
