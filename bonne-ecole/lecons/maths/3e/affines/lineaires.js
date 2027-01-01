import { tableau } from '../../../../js/schemas.js';
import { repere, n } from '../../_outils.js';
const d = (l, pts = [], alt = 'Une droite qui passe par l’origine') => repere({ x: [-3, 4], y: [-4, 5], courbes: l, points: pts, nx: 'x', ny: 'y', h: 300 }, alt);
export default {
  but: 'Reconnaître une fonction linéaire et trouver son coefficient.',
  tuto: [
    { t: 'La proportionnalité en fonction', texte: 'Des pommes à 3 € le kilo. Pour $x$ kilos, on paie $3x$ euros.\n\n$f(x) = 3x$ est une fonction **linéaire** de coefficient 3.\n\nForme générale : $f(x) = ax$.', schema: tableau([['Masse $x$', '1', '2', '5'], ['Prix $f(x)$', '3', '6', '15']]),
      dit: 'Trois euros le kilo. Pour x kilos, trois x euros. Voilà une fonction linéaire : on multiplie toujours par le même nombre, le coefficient. Fonction linéaire et proportionnalité, c’est la même idée.' },
    { t: 'Sa droite', texte: 'La courbe d’une fonction linéaire est une **droite qui passe par l’origine**.\n\nPour la tracer, un seul point suffit, en plus de l’origine. Ici $f(x) = 2x$ : $f(1) = 2$.', schema: d([[x => 2 * x, 'bleu']], [[1, 2, '(1 ; 2)', 32, 6]]),
      dit: 'Son graphique est une droite qui passe par l’origine, puisque f de zéro égale zéro. Pour la tracer, calcule un seul autre point, et prends ta règle. Choisis-le assez loin, tu seras plus précis.' },
    { t: 'Lire le coefficient', texte: 'Quand on avance de **1** vers la droite, la droite monte de $a$.\n\n$a > 0$ : elle monte. $a < 0$ : elle descend.', schema: d([[x => 1.5 * x, 'bleu'], [x => -x, 'rouge']], [], 'Deux droites par l’origine : la bleue monte, la rouge descend'),
      dit: 'Le coefficient, c’est la pente. J’avance d’un carreau, je monte de a. Si a est négatif, je descends. Plus a est grand, plus la droite est raide. Comme une route de montagne.' },
    { t: 'Calculer le coefficient', texte: 'On sait que $f(4) = 10$.\n\n$a \\times 4 = 10$, donc $a = \\frac{10}{4} = 2,5$.\n\n$f(x) = 2,5x$', schema: d([[x => 2.5 * x, 'bleu']], [], 'Une droite raide par l’origine'),
      dit: 'Une seule information suffit. Si l’image de quatre est dix, alors a fois quatre égale dix. Donc a vaut deux virgule cinq. On divise l’image par l’antécédent.' },
  ],
  retenir: ['Linéaire : $f(x) = ax$. C’est une situation de **proportionnalité**.', 'Sa courbe : une droite qui passe par l’**origine**.', '$a = \\frac{f(x)}{x}$ : ce dont on monte quand on avance de 1.'],
  exos: [
    { type: 'choix', q: 'Laquelle de ces fonctions est **linéaire** ?', choix: ['$f(x) = -4x$', '$f(x) = 4x + 1$', '$f(x) = x^2$', '$f(x) = 4$'], bon: 0, aide: 'De la forme $ax$, rien d’autre.', explique: 'Le coefficient est −4.' },
    h => { const a = h.entier(2, 9), x = h.signe() * h.entier(2, 9); return { type: 'saisie', q: `$f(x) = ${a}x$. Calcule $f(${n(x)})$.`, bon: a * x, aide: `Multiplie par ${a}.`, explique: `C’est ${n(a * x)}.` }; },
    h => { const a = h.un([-3, -2, 2, 3, 4, .5, 1.5]), x = h.un([2, 4, 6]); return { type: 'saisie', q: `$f$ est linéaire et $f(${x}) = ${n(a * x)}$. Quel est son coefficient ?`, bon: a, aide: 'Image divisée par antécédent.', explique: `${n(a * x)} ÷ ${x} = ${n(a)}.` }; },
    { type: 'saisie', q: 'Quel est le coefficient de cette fonction linéaire ?', schema: d([[x => 2 * x, 'bleu']], [[2, 4]]), bon: 2, aide: 'Avance de 1. De combien montes-tu ?', explique: 'La droite passe par (2 ; 4) : 4 ÷ 2 = 2.' },
    { type: 'saisie', q: 'Cette droite représente une fonction linéaire. Quel est son coefficient ?', schema: d([[x => -1.5 * x, 'bleu']], [[2, -3]]), bon: -1.5, aide: 'Elle passe par (2 ; −3).', explique: '−3 ÷ 2 = −1,5. Elle descend : le coefficient est négatif.' },
    { type: 'choix', q: 'Le périmètre d’un carré en fonction de son côté $x$ est…', choix: ['linéaire, de coefficient 4', 'linéaire, de coefficient 2', 'non linéaire'], bon: 0, aide: 'Écris la formule.', explique: '$4x$. L’aire, $x^2$, n’est pas linéaire.' },
    { type: 'choix', q: 'Une droite passe par l’origine et par le point (3 ; 2). Quelle est la fonction ?', choix: ['$f(x) = \\frac{2}{3}x$', '$f(x) = \\frac{3}{2}x$', '$f(x) = 2x$', '$f(x) = 3x + 2$'], bon: 0, aide: '$f(3) = 2$', explique: '$a = \\frac{2}{3}$.' },
    { type: 'saisie', q: 'Une imprimante sort 45 pages en 3 minutes. Combien de pages en 8 minutes, au même rythme ?', unite: 'pages', bon: 120, aide: 'Trouve le nombre de pages par minute.', explique: '$f(x) = 15x$, donc $f(8) = 120$.' },
  ],
};
