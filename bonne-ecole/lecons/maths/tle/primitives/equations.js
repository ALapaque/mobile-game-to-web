import { repere } from '../../_outils.js';
const E = Math.exp;
export default {
  but: 'Résoudre les équations différentielles y′ = ay + b.',
  tuto: [
    { t: 'L’inconnue est une fonction', texte: 'Une **équation différentielle** relie une fonction à sa dérivée.\n\n$y\' = 2y$ : « la vitesse de croissance est le **double** de la quantité ».\n\n$e^{2x}$ convient : sa dérivée est $2e^{2x}$.',
      dit: 'Jusqu’ici, tu cherchais un nombre. Maintenant, tu cherches une fonction. Exemple : des bactéries. Plus il y en a, plus leur nombre augmente vite. La dérivée est proportionnelle à la fonction. C’est une équation différentielle.' },
    { t: 'y′ = ay', texte: 'Les solutions sont les fonctions\n\n$y(x) = Ce^{ax}$, où $C$ est un réel.', schema: repere({ x: [-2, 3], y: [-3, 5], courbes: [[x => E(x * .7), 'bleu'], [x => 2 * E(.7 * x), 'bleu'], [x => -E(.7 * x) * .6, 'rouge'], [x => .4 * E(.7 * x), 'bleu']], h: 260 }, 'Plusieurs courbes exponentielles qui partent de points différents'),
      dit: 'La solution est toujours une exponentielle. C dépend du point de départ. La preuve : je prends une solution, je la multiplie par exponentielle moins a x, je dérive, je trouve zéro. Le produit est donc constant.' },
    { t: 'y′ = ay + b', texte: 'On cherche d’abord la solution **constante** : $0 = ay + b$, donc $y = -\\frac{b}{a}$.\n\nToutes les solutions (avec $a \\neq 0$) :\n\n$y(x) = Ce^{ax} - \\frac{b}{a}$',
      dit: 'Avec un b en plus, on ajoute simplement la solution constante. Une fonction constante a une dérivée nulle : il reste a y plus b égale zéro. C’est l’état d’équilibre. On y ajoute toutes les exponentielles.' },
    { t: 'Avec une condition', texte: '$y\' = -2y + 6$ et $y(0) = 5$.\n\nSolution constante : $y = 3$.\n\n$y(x) = Ce^{-2x} + 3$\n\n$y(0) = C + 3 = 5$, donc $C = 2$ :\n\n$y(x) = 2e^{-2x} + 3$',
      dit: 'Quatre étapes : la constante, la forme générale, la condition de départ, la valeur de C. Et remarque : quand x devient grand, l’exponentielle s’éteint, et la fonction se rapproche de trois. C’est bien l’équilibre.' },
    { t: 'Le café qui refroidit', texte: 'Un café à 80 °C, une pièce à 20 °C. Plus l’écart est grand, plus il refroidit vite :\n\n$T\' = -0,1(T - 20) = -0,1T + 2$\n\n$T(t) = 60e^{-0,1t} + 20$', schema: repere({ x: [0, 40], y: [0, 80], px: 10, py: 20, courbes: [[t => 60 * E(-.1 * t) + 20, 'bleu'], [() => 20, 'rouge']], nx: 't', ny: 'T', h: 250 }, 'La température descend de 80 et se rapproche de 20'),
      dit: 'Voilà l’utilité. Le café perd de la chaleur, vite au début, lentement ensuite. Il se rapproche de vingt degrés, la température de la pièce. La même équation décrit un médicament dans le sang, ou la charge d’une batterie.' },
  ],
  retenir: ['$y\' = ay$ : $y(x) = Ce^{ax}$.', '$y\' = ay + b$ : $y(x) = Ce^{ax} - \\frac{b}{a}$.', 'La condition de départ donne $C$.'],
  exos: [
    { type: 'paires', q: 'Relie chaque équation à ses solutions.', paires: [['$y\' = 3y$', '$Ce^{3x}$'], ['$y\' = -y$', '$Ce^{-x}$'], ['$y\' = 3$', '$3x + C$'], ['$y\' = y - 4$', '$Ce^x + 4$']], aide: 'Attention : l’une est un simple calcul de primitive.', explique: 'Pour $y\' = y - 4$, la solution constante est 4.' },
    h => { const a = h.un([2, 3, 4, 5]), c = h.entier(1, 6), s = h.signe(); return { type: 'saisie', q: `Quelle est la solution **constante** de $y' = ${s * a}y ${s < 0 ? '+' : '-'} ${a * c}$ ?`, bon: c, aide: 'La dérivée d’une constante est 0.', explique: `$0 = ${s * a}y ${s < 0 ? '+' : '-'} ${a * c}$, donc $y = ${c}$.` }; },
    { type: 'choix', q: 'La solution de $y\' = 2y$ telle que $y(0) = 7$ est…', choix: ['$7e^{2x}$', '$2e^{7x}$', '$e^{2x} + 7$', '$7e^x$'], bon: 0, aide: '$Ce^0 = C$', explique: '$C = 7$. Pour $e^{2x} + 7$, on aurait $y(0) = 8$.' },
    { type: 'choix', q: 'La fonction $e^{-3x}$ est solution de…', choix: ['$y\' = -3y$', '$y\' = 3y$', '$y\' = y - 3$', '$y\' = -3$'], bon: 0, aide: 'Dérive-la.', explique: 'Sa dérivée est $-3e^{-3x}$.' },
    { type: 'saisie', q: '$y\' = -y + 4$ et $y(0) = 10$. La solution est $y(x) = Ce^{-x} + 4$. Que vaut $C$ ?', bon: 6, aide: '$y(0) = C + 4$', explique: '$C + 4 = 10$.' },
    { type: 'saisie', q: '$T(t) = 65e^{-0,2t} + 18$ donne la température d’un thé, en °C. Vers quelle température se rapproche-t-elle ?', unite: '°C', bon: 18, aide: 'L’exponentielle tend vers…', explique: '$e^{-0,2t}$ tend vers 0.' },
    { type: 'ordre', q: 'Comment résoudre $y\' = ay + b$ avec une condition ?', bon: ['Chercher la solution constante', 'Écrire toutes les solutions, avec C', 'Utiliser la condition pour trouver C', 'Écrire la solution obtenue'], aide: 'L’équilibre d’abord.', explique: 'La condition ne sert qu’à la fin.' },
    { type: 'choix', q: 'Une population vérifie $P\' = 0,03P$ et $P(0) = 2000$. Alors $P(t) = $…', choix: ['$2000e^{0,03t}$', '$2000 + 0,03t$', '$0,03e^{2000t}$', '$2000e^{-0,03t}$'], bon: 0, aide: '$Ce^{at}$', explique: '$a = 0,03$ et $C = 2000$.' },
  ],
};
