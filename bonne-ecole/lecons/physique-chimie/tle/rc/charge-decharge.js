import { circuit, graphe } from '../../_outils.js';
const ch = (E, tau, max, pas, alt, pts = []) => graphe({ x: [0, max, pas], y: [0, 10, 2], nx: 'temps (ms)', ny: 'tension (V)', courbes: [[t => E * (1 - Math.exp(-t / tau))]], points: pts, alt });
export default {
  but: 'Étudier la charge et la décharge d’un condensateur.',
  tuto: [
    { t: 'Le condensateur', texte: 'Deux **armatures** conductrices séparées par un **isolant**. Il stocke des charges opposées, $+q$ et $-q$ :\n\n$q = C \\times u_C$\n\n$C$ : **capacité** en **farads** (F). On rencontre des μF ou des nF.',
      dit: 'Un condensateur est formé de deux plaques métalliques séparées par un isolant. Il stocke des charges, plus d’un côté, moins de l’autre. La charge est proportionnelle à la tension. Le coefficient est la capacité, en farads. Un farad, c’est énorme : on utilise plutôt des microfarads.' },
    { t: 'Le courant', texte: '$i = \\frac{dq}{dt} = C \\times \\frac{du_C}{dt}$\n\nLe courant ne passe que si la tension **change**. Une fois chargé, $i = 0$.\n\nLa tension $u_C$ ne peut pas sauter : elle est **continue**.',
      dit: 'Le courant est la dérivée de la charge. Dans un condensateur, il y a donc du courant seulement si la tension change. Quand il est chargé, plus rien ne passe : il se comporte comme un interrupteur ouvert.' },
    { t: 'L’équation de la charge', texte: 'Loi des mailles : $E = R i + u_C$, avec $i = C \\frac{du_C}{dt}$ :\n\n$\\frac{du_C}{dt} + \\frac{1}{RC} u_C = \\frac{E}{RC}$\n\nSolution (condensateur vide au départ) : $u_C(t) = E \\times (1 - e^{-t/\\tau})$, avec $\\tau = R \\times C$.',
      schema: circuit([['S:E'], ['R:R', 'C:C']], 'Une source E, une résistance R et un condensateur C en série'),
      dit: 'On applique la loi des mailles, et on remplace i. On obtient une équation différentielle du premier ordre, comme en cinétique ou en radioactivité. La solution est une exponentielle, qui monte vers E. Et le temps caractéristique, tau, est tout simplement R fois C.' },
    { t: 'Le temps caractéristique', texte: 'À $t = \\tau$, le condensateur est chargé à **63 %**. Après $5\\tau$, il l’est à plus de 99 %.\n\nDécharge : $u_C(t) = E \\times e^{-t/\\tau}$. À $\\tau$, il reste **37 %**.\n\nIci $E = 10$ V : 6,3 V à $\\tau = 2 \\text{ ms}$.',
      schema: ch(10, 2, 12, 2, 'La tension monte vers 10 V et vaut 6,3 V à 2 ms', [[2, 6.32, '']]),
      dit: 'Le temps caractéristique se lit sur la courbe : c’est l’instant où la tension atteint soixante-trois pour cent de sa valeur finale. On peut aussi tracer la tangente à l’origine : elle coupe l’horizontale E exactement à tau. Au bout de cinq tau, on considère que c’est fini.' },
    { t: 'Un calcul et des usages', texte: '$R = 1,0 \\text{ kΩ}$, $C = 2,0 \\text{ μF}$ :\n\n$\\tau = 1000 \\times 2,0 \\times 10^{-6} = 2,0 \\times 10^{-3} \\text{ s}$\n\n**Capteurs capacitifs** : écran tactile, accéléromètre, niveau de liquide. Si $C$ change, $\\tau$ change.',
      dit: 'Mille ohms, fois deux microfarads : deux millisecondes. En changeant R ou C, on règle la durée : flash d’appareil photo, minuterie, défibrillateur. Et l’écran de ton téléphone est couvert de minuscules condensateurs : ton doigt modifie leur capacité, et le téléphone sait où tu touches. À toi !' },
  ],
  retenir: ['$q = C \\times u_C$ et $i = C \\times \\frac{du_C}{dt}$', '$\\tau = R \\times C$, en **secondes**.', 'Charge : $u_C = E(1 - e^{-t/\\tau})$, **63 %** à $\\tau$.', 'Décharge : $u_C = E e^{-t/\\tau}$, **37 %** à $\\tau$.'],
  exos: [
    h => { const R = h.un([1, 2, 10]), C = h.un([1, 5, 10]); return { type: 'saisie', q: `$R = ${R}$ kΩ et $C = ${C}$ μF. Calcule $\\tau$ en **ms**.`, unite: 'ms', bon: R * C, aide: 'kΩ × μF = ms.', explique: `$${R} \\times ${C} = ${R * C}$ ms.` }; },
    { type: 'saisie', q: 'La tension finale est de 10 V. Lis $\\tau$ sur la courbe.', schema: ch(10, 4, 20, 2, 'La tension atteint 6,3 V à 4 ms'), unite: 'ms', bon: 4, aide: 'Cherche 63 % de 10 V.', explique: '$u_C = 6,3$ V à $t = 4$ ms.' },
    { type: 'choix', q: 'Un condensateur chargé, relié à un générateur de tension continue, est traversé par un courant :', choix: ['nul', 'maximal', 'de plus en plus grand', 'égal à $\\frac{E}{R}$'], bon: 0, aide: 'Sa tension ne change plus.', explique: '$i = C \\times \\frac{du_C}{dt} = 0$.' },
    h => { const C = h.un([10, 47, 100]), U = h.un([5, 10, 12]); return { type: 'saisie', q: `Un condensateur de ${C} μF est chargé sous ${U} V. Quelle est sa charge, en **μC** ?`, unite: 'μC', bon: C * U, aide: '$q = C \\times u_C$, en gardant les micro.', explique: `$${C} \\times ${U} = ${C * U}$ μC.` }; },
    { type: 'choix', q: 'Lors de la décharge sous 12 V, la tension à $t = \\tau$ est environ :', choix: ['4,4 V', '7,6 V', '6,0 V', '0 V'], bon: 0, aide: 'Il reste 37 %.', explique: '$12 \\times 0,37 \\approx 4,4$ V.' },
    { type: 'choix', q: 'On double la résistance R. La charge est :', choix: ['deux fois plus lente', 'deux fois plus rapide', 'aussi rapide', 'quatre fois plus lente'], bon: 0, aide: '$\\tau = R \\times C$.', explique: 'τ double. La tension finale E, elle, ne change pas.' },
    { type: 'trous', q: 'Au début de la charge (condensateur vide).', texte: 'uC vaut {0|E} et l’intensité est {maximale|nulle}.', aide: '$E = R i + u_C$.', explique: '$u_C = 0$, donc $i = \\frac{E}{R}$, sa plus grande valeur.' },
    { type: 'choix', q: 'L’équation $\\frac{du_C}{dt} + \\frac{1}{\\tau} u_C = 0$ décrit :', choix: ['la décharge du condensateur', 'la charge du condensateur', 'un régime permanent à E', 'un court-circuit du générateur'], bon: 0, aide: 'Le second membre est nul : pas de générateur.', explique: 'Sa solution est $u_C = E \\times e^{-t/\\tau}$.' },
    { type: 'saisie', q: 'Un capteur de niveau a $R = 100$ kΩ. On mesure $\\tau = 20$ ms. Quelle est sa capacité, en **nF** ?', unite: 'nF', bon: 200, aide: '$C = \\frac{\\tau}{R}$, puis 1 nF = $10^{-9}$ F.', explique: '$\\frac{0,020}{100 000} = 2,0 \\times 10^{-7}$ F, soit 200 nF.' },
  ],
};
