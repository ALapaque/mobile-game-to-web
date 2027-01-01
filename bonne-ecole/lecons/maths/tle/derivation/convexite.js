import { repere, etude } from '../../_outils.js';
const f = x => x ** 3 / 3 - x * x + 1, R = (c, pts, alt, x = [-2, 4], y = [-3, 4]) => repere({ x, y, courbes: c, points: pts, h: 270 }, alt);
export default {
  but: 'Étudier la convexité et trouver un point d’inflexion.',
  tuto: [
    { t: 'Bol ou chapeau', texte: '**Convexe** : la courbe est **au-dessus de ses tangentes**, comme un bol.\n\n**Concave** : elle est **en dessous**, comme un chapeau.', schema: R([[x => .5 * x * x - 1, 'bleu'], [x => x - 1.5, 'rouge']], [[1, -.5]], 'Une courbe en forme de bol, au-dessus de sa tangente rouge'),
      dit: 'Une courbe peut se creuser de deux façons. Comme un bol, qui tiendrait de l’eau : convexe. Comme un chapeau : concave. Regarde la tangente : pour un bol, la courbe reste toujours au-dessus.' },
    { t: 'Les sécantes aussi', texte: 'Pour une fonction convexe, entre deux points, la courbe est **sous la corde**.\n\nExemples convexes sur $\\R$ : $x^2$, $e^x$.\n\n$\\sqrt{x}$ est concave. $x^3$ est concave puis convexe.',
      dit: 'Autre façon de voir : relie deux points de la courbe. Si elle est convexe, le segment passe au-dessus. Le carré et l’exponentielle sont convexes. La racine carrée est concave : elle monte en s’essoufflant.' },
    { t: 'Le rôle de f″', texte: 'Les trois phrases disent la même chose :\n\n- $f$ est **convexe** ;\n- $f\'$ est **croissante** ;\n- $f\'\'$ est **positive**.\n\nConcave : $f\'\'$ négative.',
      dit: 'La convexité se lit sur la dérivée seconde. Dans un bol, la pente augmente sans cesse : d’abord négative, puis nulle, puis positive. Donc f prime est croissante, donc f seconde est positive. Simple et puissant.' },
    { t: 'Le point d’inflexion', texte: 'C’est là où la courbe **change** de convexité, et **traverse** sa tangente.\n\n$f\'\'$ s’y annule **en changeant de signe**.\n\n$f(x) = \\frac{x^3}{3} - x^2 + 1$ : $f\'\'(x) = 2x - 2$, inflexion en 1.', schema: R([[f, 'bleu'], [x => f(1) - (x - 1), 'rouge']], [[1, f(1), 'I', 11, -8]], 'Une courbe qui traverse sa tangente au point d’inflexion I'),
      dit: 'À vélo dans un virage en S, il y a un instant où ton guidon est droit, entre le virage à gauche et le virage à droite. C’est le point d’inflexion. La courbe traverse sa tangente. Et f seconde change de signe.' },
    { t: 'Prouver une inégalité', texte: '$e^x$ est convexe, et sa tangente en 0 est $y = x + 1$. Donc, pour tout $x$ :\n\n$e^x \\geq x + 1$', schema: etude(['−∞', '1', '+∞'], [['f″(x)', ['-', '0', '+']], ['f est', ['concave', '', 'convexe']]], 'f″ est négative avant 1 : concave. Positive après 1 : convexe'),
      dit: 'La convexité donne des inégalités gratuites. L’exponentielle est au-dessus de sa tangente en zéro. Donc e puissance x est toujours plus grand que x plus un. Une ligne, sans aucun calcul.' },
  ],
  retenir: ['$f\'\' \\geq 0$ : **convexe**, au-dessus des tangentes.', '$f\'\' \\leq 0$ : **concave**, en dessous.', 'Inflexion : $f\'\'$ **change de signe**.'],
  exos: [
    { type: 'choix', q: 'Cette fonction est…', schema: R([[x => 3 - .5 * (x - 1) ** 2, 'bleu']], [], 'Une courbe en forme de chapeau'), choix: ['concave', 'convexe', 'ni l’un ni l’autre'], bon: 0, aide: 'Bol ou chapeau ?', explique: 'La courbe est sous ses tangentes.' },
    { type: 'paires', q: 'Relie les propriétés équivalentes.', paires: [['$f$ convexe', '$f\'\' \\geq 0$'], ['$f$ concave', '$f\'\' \\leq 0$'], ['$f$ croissante', '$f\' \\geq 0$'], ['$f$ décroissante', '$f\' \\leq 0$']], aide: 'Une prime pour les variations, deux pour la convexité.', explique: 'Ne confonds pas le sens de variation et la convexité.' },
    { type: 'saisie', q: '$f(x) = x^3 - 6x^2 + 5$. Quelle est l’**abscisse** du point d’inflexion ?', bon: 2, aide: '$f\'\'(x) = 6x - 12$', explique: '$f\'\'$ s’annule en 2 et change de signe.' },
    { type: 'choix', q: '$f(x) = x^4$ a pour dérivée seconde $12x^2$. 0 est-il un point d’inflexion ?', choix: ['Non, $f\'\'$ ne change pas de signe', 'Oui, $f\'\'(0) = 0$', 'Oui, $f\'(0) = 0$'], bon: 0, aide: 'Quel est le signe de $12x^2$ ?', explique: '$12x^2$ est toujours positif : $f$ est convexe partout.' },
    { type: 'choix', q: 'D’après ce tableau, sur quel intervalle $f$ est-elle **convexe** ?', schema: etude(['−∞', '3', '+∞'], [['f″(x)', ['+', '0', '-']]], 'f″ positive avant 3, négative après'), choix: ['avant 3', 'après 3', 'partout', 'nulle part'], bon: 0, aide: '$f\'\'$ positive.', explique: 'Et elle est concave après 3 : il y a une inflexion en 3.' },
    { type: 'choix', q: 'Une fonction convexe a pour tangente en 2 la droite $y = 3x - 1$. Que peut-on affirmer ?', choix: ['$f(x) \\geq 3x - 1$ pour tout $x$', '$f(x) \\leq 3x - 1$ pour tout $x$', '$f(x) = 3x - 1$'], bon: 0, aide: 'Au-dessus ou en dessous ?', explique: 'Une courbe convexe est au-dessus de toutes ses tangentes.' },
    { type: 'choix', q: 'Les ventes augmentent, mais **de moins en moins vite**. La fonction est…', choix: ['croissante et concave', 'croissante et convexe', 'décroissante et concave', 'décroissante et convexe'], bon: 0, aide: 'La pente diminue.', explique: '$f\'$ est positive, mais décroissante.' },
    { type: 'choix', q: '$f(x) = (x - 2)e^x$ a pour dérivée seconde $xe^x$. Alors $f$ est…', choix: ['concave avant 0, convexe après', 'convexe avant 0, concave après', 'convexe sur $\\R$', 'concave avant 2, convexe après'], bon: 0, aide: 'Le signe de $xe^x$ est celui de $x$.', explique: 'Une exponentielle est toujours positive.' },
  ],
};
