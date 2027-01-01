import { tableau } from '../../../../js/schemas.js';
import { repere, L, n } from '../../_outils.js';
const pts = [[3, 2, 'A'], [-2, 3, 'B'], [-3, -2, 'C'], [2, -3, 'D']], R = (points, dedans) => repere({ x: [-4, 4], y: [-4, 4], points, dedans, l: 300 }, 'Un repère du plan avec des points');
export default {
  but: 'Lire et placer un point dans un repère avec ses deux coordonnées.',
  tuto: [
    { t: 'Deux nombres pour un point', texte: 'Sur une droite, un nombre suffit. Dans le plan, il en faut **deux** : un pour aller à gauche ou à droite, un pour monter ou descendre.\n\nOn les appelle les **coordonnées** du point.', schema: R([[3, 2, 'A']], (X, Y) => [L(X(0), Y(0), X(3), Y(0), 'rouge'), L(X(3), Y(0), X(3), Y(2), 'rouge')]),
      dit: 'Pour trouver un trésor sur une carte, un seul nombre ne suffit pas. Il en faut deux. Le premier te dit d’aller à gauche ou à droite. Le deuxième te dit de monter ou de descendre. Ce sont les coordonnées du point.' },
    { t: 'L’abscisse d’abord', texte: 'On écrit $A(3\\,;\\,2)$ :\n\n- 3 est l’**abscisse**, lue sur l’axe **horizontal** ;\n- 2 est l’**ordonnée**, lue sur l’axe **vertical**.\n\nOn marche, **puis** on prend l’échelle.',
      dit: 'L’ordre est très important. En premier, l’abscisse, sur l’axe horizontal. En deuxième, l’ordonnée, sur l’axe vertical. Pour t’en souvenir : on marche d’abord, puis on monte à l’échelle.' },
    { t: 'Avec des négatifs', texte: 'À gauche de 0, l’abscisse est négative. En dessous de 0, l’ordonnée est négative.\n\n$B(-2\\,;\\,3)$, $C(-3\\,;\\,-2)$, $D(2\\,;\\,-3)$', schema: R(pts),
      dit: 'Les deux axes se croisent à l’origine, au point zéro, zéro. À gauche, l’abscisse est négative. En bas, l’ordonnée est négative. Le point C est à gauche et en bas : ses deux coordonnées sont négatives.' },
    { t: 'Sur un axe', texte: 'Un point posé sur l’axe horizontal a une ordonnée égale à **0**. Sur l’axe vertical, c’est l’abscisse qui vaut **0**.', schema: tableau([['Point', 'Où ?'], ['$(4\\,;\\,0)$', 'sur l’axe des abscisses'], ['$(0\\,;\\,4)$', 'sur l’axe des ordonnées'], ['$(0\\,;\\,0)$', 'l’origine']]),
      dit: 'Un cas à surveiller : les points posés sur un axe. Si tu n’as pas bougé vers le haut ni vers le bas, l’ordonnée vaut zéro. Si tu n’as pas bougé vers la gauche ni vers la droite, c’est l’abscisse qui vaut zéro.' },
  ],
  retenir: ['$M(x\\,;\\,y)$ : d’abord l’**abscisse** (horizontale), puis l’**ordonnée** (verticale).', 'À gauche : abscisse négative. En bas : ordonnée négative.', 'L’origine a pour coordonnées $(0\\,;\\,0)$.'],
  exos: [
    h => { const x = h.entier(1, 4) * h.signe(), y = h.entier(1, 4) * h.signe(); return { type: 'saisie', q: 'Quelle est l’**abscisse** du point M ?', schema: R([[x, y, 'M', 12, -8]]), bon: x, aide: 'Lis sur l’axe horizontal.', explique: `M est en face de ${n(x)} sur l’axe horizontal : $M(${x}\\,;\\,${y})$.` }; },
    h => { const x = h.entier(1, 4) * h.signe(), y = h.entier(1, 4) * h.signe(); return { type: 'saisie', q: 'Quelle est l’**ordonnée** du point M ?', schema: R([[x, y, 'M', 12, -8]]), bon: y, aide: 'Lis sur l’axe vertical.', explique: `M est en face de ${n(y)} sur l’axe vertical : $M(${x}\\,;\\,${y})$.` }; },
    { type: 'choix', q: 'Quel point a pour coordonnées $(-2\\,;\\,3)$ ?', schema: R(pts), choix: ['B', 'A', 'C', 'D'], bon: 0, aide: 'Deux pas à gauche, puis trois vers le haut.', explique: 'B est à gauche de 0 et au-dessus.' },
    { type: 'trous', q: 'Complète.', texte: 'Le point (0 ; 5) est sur l’axe {vertical|horizontal}.\n\nLe point (−3 ; 0) est sur l’axe {horizontal|vertical}.', aide: 'Quelle coordonnée vaut 0 ?', explique: 'Abscisse 0 : on reste sur l’axe vertical. Ordonnée 0 : on reste sur l’axe horizontal.' },
    { type: 'paires', q: 'Relie chaque point à ses coordonnées.', schema: R(pts), paires: [['A', '(3 ; 2)'], ['B', '(−2 ; 3)'], ['C', '(−3 ; −2)'], ['D', '(2 ; −3)']], aide: 'L’abscisse d’abord.', explique: 'A en haut à droite, B en haut à gauche, C en bas à gauche, D en bas à droite.' },
    { type: 'choix', q: 'A(1 ; 1), B(4 ; 1) et C(4 ; 3) sont trois sommets d’un rectangle ABCD. Où est D ?', choix: ['(1 ; 3)', '(3 ; 1)', '(4 ; 4)', '(1 ; 4)'], bon: 0, aide: 'Fais un croquis : D est au-dessus de A, à la hauteur de C.', explique: 'D a l’abscisse de A, 1, et l’ordonnée de C, 3.' },
    { type: 'choix', q: 'On part de (−1 ; 2). On avance de 4 vers la droite, puis on descend de 5. Où arrive-t-on ?', choix: ['(3 ; −3)', '(−5 ; −3)', '(3 ; 7)', '(−3 ; 3)'], bon: 0, aide: 'À droite : l’abscisse augmente. En bas : l’ordonnée diminue.', explique: '−1 + 4 = 3 et 2 − 5 = −3.' },
    { type: 'saisie', q: 'Le symétrique de (4 ; −3) par rapport à l’axe **horizontal** a pour abscisse 4. Quelle est son ordonnée ?', bon: 3, aide: 'Il passe de l’autre côté, à la même distance de l’axe.', explique: 'L’abscisse ne change pas, l’ordonnée devient son opposé : (4 ; 3).' },
  ],
};
