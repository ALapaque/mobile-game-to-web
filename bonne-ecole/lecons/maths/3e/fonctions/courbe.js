import { repere } from '../../_outils.js';
const f = x => .5 * (x + 2) * (x - 1) * (x - 4) / 2, c = (pts = [], plus) => repere({ x: [-3, 5], y: [-4, 5], courbes: [[f, 'bleu']], points: pts, dedans: plus, nx: 'x', ny: 'y' }, 'Une courbe qui monte jusque vers 3, redescend sous zéro entre 1 et 4, puis remonte');
const g = x => -x * x / 2 + 2 * x + 2, cg = (pts = []) => repere({ x: [-2, 6], y: [-4, 5], courbes: [[g, 'bleu']], points: pts, nx: 'x', ny: 'y' }, 'Une courbe en cloche dont le sommet est au point de coordonnées 2 et 4');
const tir = (X, Y, x, y, d) => `<path class="trait" style="stroke:var(--rouge);stroke-dasharray:5 5" d="M${X(d ? 0 : x)} ${Y(d ? y : 0)}L${X(x)} ${Y(y)}L${X(d ? x : 0)} ${Y(d ? 0 : y)}"/>`;
export default {
  but: 'Lire images et antécédents sur une courbe.',
  tuto: [
    { t: 'Des points, une courbe', texte: 'La **courbe** de $f$ est formée de tous les points de coordonnées $(x ; f(x))$.\n\nDire que $f(2) = 4$, c’est dire que la courbe passe par le point **(2 ; 4)**.', schema: cg([[2, 4, '(2 ; 4)', 0, -11]]),
      dit: 'Pour dessiner une fonction, on place des points. En abscisse, le nombre qui entre. En ordonnée, celui qui sort. Si f de deux égale quatre, le point de coordonnées deux, quatre, est sur la courbe. Tout est là.' },
    { t: 'Lire une image', texte: 'Image de 4 : on part de 4 sur l’axe **horizontal**, on va jusqu’à la courbe, on lit l’**ordonnée** : 2.\n\n$f(4) = 2$', schema: repere({ x: [-2, 6], y: [-4, 5], courbes: [[g, 'bleu']], points: [[4, 2]], dedans: (X, Y) => tir(X, Y, 4, 2, 0), nx: 'x', ny: 'y' }, 'On monte de 4 jusqu’à la courbe, puis on va à gauche jusqu’à 2'),
      dit: 'Pour l’image de quatre : je pars de quatre sur l’axe horizontal. Je rejoins la courbe, verticalement. Puis je lis sur l’axe vertical : deux. Donc f de quatre égale deux.' },
    { t: 'Lire des antécédents', texte: 'Antécédents de 2 : on trace l’**horizontale** à la hauteur 2. Elle croise la courbe en 0 et en 4.\n\n2 a **deux** antécédents : 0 et 4.', schema: repere({ x: [-2, 6], y: [-4, 5], courbes: [[g, 'bleu'], [() => 2, 'rouge']], points: [[0, 2], [4, 2]], nx: 'x', ny: 'y' }, 'L’horizontale de hauteur 2 coupe la courbe aux abscisses 0 et 4'),
      dit: 'Pour les antécédents de deux, je pars de l’axe vertical. Je trace une ligne horizontale à la hauteur deux. Partout où elle croise la courbe, je descends lire l’abscisse. Zéro et quatre : deux antécédents.' },
    { t: 'Courbe ou pas ?', texte: 'Un nombre n’a qu’**une** image. Une ligne verticale coupe donc la courbe **au plus une fois**.\n\nUn cercle n’est pas la courbe d’une fonction !',
      dit: 'Toutes les lignes ne sont pas des courbes de fonctions. Si une verticale coupe la ligne deux fois, un même nombre aurait deux images. Impossible ! C’est pour cela qu’un cercle n’est pas la courbe d’une fonction.' },
    { t: 'Lire, c’est approcher', texte: 'Sur un graphique, on lit des valeurs **approchées**. Pour une valeur exacte, il faut la **formule** et un calcul.',
      dit: 'Dernier conseil. Un dessin n’est jamais parfaitement précis. Écris : je lis environ. Pour prouver, utilise la formule. Le graphique donne l’idée, le calcul donne la preuve.' },
  ],
  retenir: ['$f(a) = b$ : la courbe passe par $(a ; b)$.', 'Image : de l’axe **horizontal** vers la courbe. Antécédents : de l’axe **vertical**.', 'Une verticale coupe la courbe **au plus une fois**.'],
  exos: [
    { type: 'saisie', q: 'Lis $f(0)$ sur cette courbe.', schema: cg(), bon: 2, aide: 'Où la courbe coupe-t-elle l’axe vertical ?', explique: 'Elle passe par (0 ; 2).' },
    { type: 'saisie', q: 'Quelle est l’image de **2** ?', schema: cg(), bon: 4, aide: 'Pars de 2 sur l’axe horizontal.', explique: 'La courbe passe par (2 ; 4) : c’est son sommet.' },
    { type: 'choix', q: 'Quels sont les antécédents de **0** ?', schema: c([[-2, 0], [1, 0], [4, 0]]), choix: ['−2, 1 et 4', '0', '2', '1 et 4'], bon: 0, aide: 'Où la courbe coupe-t-elle l’axe horizontal ?', explique: 'Elle le coupe trois fois.' },
    { type: 'choix', q: '$f(-1) = 6$. Quel point est sur la courbe ?', choix: ['(−1 ; 6)', '(6 ; −1)', '(−1 ; −6)', '(1 ; 6)'], bon: 0, aide: 'L’abscisse est ce qui entre.', explique: 'On écrit d’abord $x$, puis $f(x)$.' },
    { type: 'choix', q: 'Combien d’antécédents le nombre **5** a-t-il, d’après cette courbe ?', schema: cg(), choix: ['0', '1', '2'], fixe: 1, bon: 0, aide: 'Trace l’horizontale à la hauteur 5.', explique: 'Le sommet est à 4 : l’horizontale de hauteur 5 ne touche jamais la courbe.' },
    { type: 'saisie', q: 'La courbe de $f$, où $f(x) = 2x^2 - 3$, passe par un point d’abscisse 3. Quelle est son **ordonnée** ?', bon: 15, aide: 'Calcule $f(3)$.', explique: '$2 \\times 9 - 3 = 15$.' },
    { type: 'choix', q: 'Le point (2 ; 7) est-il sur la courbe de la fonction $f(x) = 5x - 2$ ?', choix: ['Non', 'Oui'], fixe: 1, bon: 0, aide: 'Calcule $f(2)$ et compare à 7.', explique: '$f(2) = 8$, et pas 7.' },
    { type: 'choix', q: 'Laquelle de ces lignes ne peut **pas** être la courbe d’une fonction ?', choix: ['Un cercle', 'Une droite penchée', 'Une ligne horizontale', 'Une cloche'], bon: 0, aide: 'Une verticale la coupe-t-elle deux fois ?', explique: 'Sur un cercle, un même $x$ aurait deux images.' },
  ],
};
