import { repere, py, etude } from '../../_outils.js';
const c = (l, alt, pts = [], o = {}) => repere({ x: [0, 8], y: [0, 10], py: 2, courbes: l, points: pts, h: 240, ...o }, alt);
export default {
  but: 'Modéliser une croissance ou une décroissance exponentielle.',
  tuto: [
    { t: 'Croître ou s’éteindre', texte: 'Pour $k > 0$ :\n\n- $e^{kt}$ **croît** de plus en plus vite ;\n- $e^{-kt}$ **décroît** vers 0.', schema: c([[t => Math.exp(.35 * t), 'bleu'], [t => 9 * Math.exp(-.5 * t), 'rouge']], 'Une courbe bleue qui monte de plus en plus vite, une courbe rouge qui descend vers 0', [], { nx: 't' }),
      dit: 'Deux courbes à reconnaître. Exposant positif : la croissance s’emballe, comme des bactéries. Exposant négatif : la quantité fond, vite au début, puis lentement. Un café qui refroidit, un médicament qui s’élimine.' },
    { t: 'Quand la vitesse est proportionnelle', texte: 'Si une quantité varie **proportionnellement à elle-même**, alors\n\n$f(t) = f(0)\\,e^{kt}$\n\nEn effet $f\'(t) = k f(t)$.',
      dit: 'Pourquoi trouve-t-on l’exponentielle partout ? Parce que souvent, plus il y en a, plus ça change. Deux fois plus de bactéries, deux fois plus de naissances. La dérivée est proportionnelle à la fonction, et la seule solution, c’est une exponentielle.' },
    { t: 'Le lien avec les suites', texte: '$u_n = e^{kn}$ est une suite **géométrique** de raison $e^k$.\n\nL’exponentielle relie les points de la suite : c’est la version **continue** d’une évolution à taux constant.', schema: c([[t => Math.exp(.3 * t), 'bleu', 0, 7.6]], 'La courbe relie les points d’une suite géométrique', [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i, Math.exp(.3 * i)])),
      dit: 'Si tu ne regardes l’exponentielle que pour les entiers, tu vois une suite géométrique. Chaque année, on multiplie par le même nombre. L’exponentielle remplit les trous : elle donne la valeur à chaque instant.' },
    { t: 'La radioactivité', texte: 'Le nombre de noyaux suit $N(t) = N_0 e^{-\\lambda t}$.\n\nLa **demi-vie** est le temps pour que la moitié disparaisse.\n\nCarbone 14 : environ 5 700 ans. Après deux demi-vies, il reste **un quart**.',
      dit: 'Un noyau radioactif peut se désintégrer à tout moment. Au bout d’une demi-vie, il en reste la moitié. Encore une demi-vie, et il reste la moitié de la moitié : un quart. Avec le carbone quatorze, on date ainsi des momies et des grottes.' },
    { t: 'La méthode d’Euler', texte: 'On construit la courbe par petits pas de longueur $h$ :\n\n$f(x + h) \\approx f(x) + h f(x)$', schema: py('def euler(h, n):\n    y = 1\n    for k in range(n):\n        y = y + h * y\n    return y\n\nprint(euler(0.001, 1000))\n# environ 2.7169'),
      dit: 'Comment calculer e sans touche spéciale ? Euler avance à petits pas, en suivant la tangente à chaque fois. Comme la pente est égale à la hauteur, on multiplie par un plus h. Avec mille pas, on est déjà très proche de e.' },
  ],
  retenir: ['$e^{kt}$ croît, $e^{-kt}$ décroît vers 0 (pour $k > 0$).', '$f\' = kf$ : $f(t) = f(0)e^{kt}$.', '$(e^{kn})$ est géométrique de raison $e^k$.'],
  exos: [
    { type: 'choix', q: 'Quelle fonction est représentée ?', schema: c([[t => 8 * Math.exp(-.4 * t), 'bleu']], 'Une courbe qui part de 8 et descend vers 0', [[0, 8]]), choix: ['$8e^{-0,4t}$', '$8e^{0,4t}$', '$e^{-8t}$', '$-8e^{0,4t}$'], bon: 0, aide: 'Valeur de départ, puis sens.', explique: 'Elle vaut 8 en 0, et décroît : l’exposant est négatif.' },
    { type: 'saisie', q: 'La population d’une ville est $P(t) = 50e^{0,02t}$, en milliers, $t$ années après 2020. Combien de **milliers** d’habitants en 2020 ?', bon: 50, aide: '2020 correspond à $t = 0$.', explique: '$e^0 = 1$, donc $P(0) = 50$.' },
    { type: 'saisie', q: 'Une substance a une demi-vie de 8 jours. On part de 80 mg. Combien reste-t-il après **24 jours** ?', unite: 'mg', bon: 10, aide: 'Combien de demi-vies ?', explique: 'Trois demi-vies : 80, 40, 20, 10.' },
    { type: 'choix', q: '$f(t) = 200e^{-0,1t}$. Que vaut $f\'(t)$ ?', choix: ['$-20e^{-0,1t}$', '$20e^{-0,1t}$', '$-0,1e^{-0,1t}$', '$200e^{-0,1t}$'], bon: 0, aide: 'Le coefficient descend.', explique: '$200 \\times (-0,1) = -20$. La dérivée est négative : la quantité diminue.' },
    { type: 'choix', q: 'La suite $u_n = e^{2n}$ est géométrique. Quelle est sa raison ?', choix: ['$e^2$', '$2$', '$e$', '$2e$'], bon: 0, aide: '$e^{2(n + 1)} = e^{2n} \\times ?$', explique: '$e^{2n + 2} = e^{2n} \\times e^2$.' },
    { type: 'saisie', q: 'Qu’affiche ce programme ?', schema: py('y = 1\nfor k in range(2):\n    y = y + 0.5 * y\nprint(y)'), bon: 2.25, aide: 'À chaque tour, on multiplie par 1,5.', explique: '1, puis 1,5, puis 2,25. C’est Euler avec un pas trop grand : $e \\approx 2,718$.' },
    { type: 'choix', q: 'Étudie $f(x) = xe^{-x}$ : sa dérivée est $(1 - x)e^{-x}$. Où est son maximum ?', schema: etude(['−∞', '1', '+∞'], [['1 − x', ['+', '0', '-']]], '1 − x est positif avant 1, négatif après'), choix: ['en 1', 'en 0', 'en −1', 'nulle part'], bon: 0, aide: '$e^{-x}$ est toujours positif.', explique: 'La fonction monte avant 1 et descend après. Le maximum vaut $\\frac{1}{e}$.' },
    { type: 'choix', q: 'Un café à 80 °C refroidit dans une pièce à 20 °C. Quel modèle convient ?', choix: ['$20 + 60e^{-0,1t}$', '$80e^{-0,1t}$', '$20 + 60e^{0,1t}$', '$80 - 60t$'], bon: 0, aide: 'Température au départ ? Après très longtemps ?', explique: 'En 0 : 20 + 60 = 80. Puis l’exponentielle s’éteint, et il reste 20.' },
  ],
};
