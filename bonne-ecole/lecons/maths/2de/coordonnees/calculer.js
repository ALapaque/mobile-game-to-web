import { repere, V, n, par } from '../../_outils.js';
const r = (v, pts, alt) => repere({ x: [-3, 6], y: [-2, 5], points: pts, dedans: (X, Y) => v.map(([a, b, c, d, k = 'rouge']) => V(X(a), Y(b), X(c), Y(d), k)) }, alt);
const PT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]];
export default {
  but: 'Calculer avec les coordonnées : vecteurs, milieu, distance.',
  tuto: [
    { t: 'Deux nombres pour un vecteur', texte: 'Dans un repère, un vecteur se note avec deux nombres : le déplacement **horizontal**, puis **vertical**.\n\nIci $\\vec{u}(4 ; 3)$ : 4 vers la droite, 3 vers le haut.', schema: r([[-1, 0, 3, 3], [-1, 0, 3, 0, 'bleu'], [3, 0, 3, 3, 'bleu']], [], 'Un vecteur : 4 à droite, 3 vers le haut'),
      dit: 'Dans un repère, un vecteur devient deux nombres. De combien j’avance, de combien je monte. Quatre, trois. Peu importe d’où je pars : ce sont les coordonnées du déplacement, pas d’un point.' },
    { t: 'De A vers B', texte: '$\\vec{AB}$ a pour coordonnées\n\n$(x_B - x_A ; y_B - y_A)$\n\nA(1 ; 5) et B(4 ; 3) : $\\vec{AB}(3 ; -2)$.\n\nToujours **arrivée moins départ**.',
      dit: 'Pour trouver les coordonnées du vecteur A B : arrivée moins départ. Quatre moins un, trois. Trois moins cinq, moins deux. J’avance de trois, je descends de deux. L’ordre est essentiel !' },
    { t: 'Additionner, multiplier', texte: 'On calcule **coordonnée par coordonnée**.\n\n$\\vec{u}(2 ; -1)$ et $\\vec{v}(3 ; 5)$ :\n\n$\\vec{u} + \\vec{v}$ : $(5 ; 4)$\n\n$3\\vec{u}$ : $(6 ; -3)$',
      dit: 'Le grand avantage des coordonnées : plus besoin de dessiner. Pour ajouter, j’ajoute les abscisses entre elles, les ordonnées entre elles. Pour multiplier par trois, je multiplie les deux.' },
    { t: 'Le milieu', texte: 'Le milieu de [AB] a pour coordonnées les **moyennes** :\n\n$(\\frac{x_A + x_B}{2} ; \\frac{y_A + y_B}{2})$\n\nA(−2 ; 1), B(4 ; 5) : milieu (1 ; 3).', schema: r([], [[-2, 1, 'A', -12, 4], [4, 5, 'B', 12, 6], [1, 3, 'I', 0, -11]], 'A, B et leur milieu I'),
      dit: 'Le milieu, c’est la moyenne. Moyenne des abscisses, moyenne des ordonnées. Attention : ici on ajoute, alors que pour un vecteur on soustrait. Ne mélange pas les deux formules.' },
    { t: 'La distance', texte: 'Dans un repère **orthonormé**, c’est Pythagore :\n\n$AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$\n\n$\\vec{AB}(4 ; 3)$ : $AB = \\sqrt{16 + 9} = 5$.\n\nC’est aussi la **norme** du vecteur.',
      dit: 'Pour une distance, regarde le premier dessin : il y a un triangle rectangle ! Pythagore donne donc la longueur. Quatre au carré, plus trois au carré, vingt-cinq, racine : cinq. Il faut que le repère soit orthonormé.' },
  ],
  retenir: ['$\\vec{AB}$ : **arrivée moins départ**.', 'Milieu : **moyenne** des coordonnées.', '$AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$ en repère orthonormé.'],
  exos: [
    h => { const [a, b, c, d] = [h.entier(-4, 4), h.entier(-4, 4), h.entier(-4, 6), h.entier(-4, 6)]; return { type: 'saisie', q: `A(${n(a)} ; ${n(b)}) et B(${n(c)} ; ${n(d)}). Quelle est l’**abscisse** de $\\vec{AB}$ ?`, bon: c - a, aide: 'Arrivée moins départ.', explique: `${n(c)} − ${par(a)} = ${n(c - a)}.` }; },
    h => { const [a, b] = [h.entier(-5, 5), h.entier(-5, 5)], i = h.entier(-4, 4), j = h.entier(-4, 4); return { type: 'saisie', q: `A(${n(i - a)} ; ${n(j - b)}) et B(${n(i + a)} ; ${n(j + b)}). Quelle est l’**ordonnée** du milieu de [AB] ?`, bon: j, aide: 'La moyenne des ordonnées.', explique: `(${n(j - b)} + ${par(j + b)}) ÷ 2 = ${n(j)}.` }; },
    { type: 'paires', q: '$\\vec{u}(2 ; -3)$ et $\\vec{v}(-1 ; 4)$. Relie.', paires: [['$\\vec{u} + \\vec{v}$', '$(1 ; 1)$'], ['$2\\vec{u}$', '$(4 ; -6)$'], ['$\\vec{u} - \\vec{v}$', '$(3 ; -7)$'], ['$-\\vec{v}$', '$(1 ; -4)$']], aide: 'Coordonnée par coordonnée.', explique: '$2 - (-1) = 3$ et $-3 - 4 = -7$.' },
    h => { const [a, b, c] = h.un(PT), x = h.entier(-3, 3), y = h.entier(-3, 3); return { type: 'saisie', q: `En repère orthonormé, A(${n(x)} ; ${n(y)}) et B(${n(x + a)} ; ${n(y - b)}). Calcule la distance AB.`, bon: c, aide: 'Calcule d’abord les coordonnées du vecteur.', explique: `$\\sqrt{${a}^2 + ${b}^2} = \\sqrt{${c * c}} = ${c}$.` }; },
    { type: 'choix', q: 'A(1 ; 2), B(5 ; 3), C(6 ; 7). Quelles coordonnées pour D, si **ABCD** est un parallélogramme ?', choix: ['(2 ; 6)', '(10 ; 8)', '(0 ; −2)', '(2 ; 4)'], bon: 0, aide: '$\\vec{AB} = \\vec{DC}$', explique: '$\\vec{AB}(4 ; 1)$, donc D = (6 − 4 ; 7 − 1).' },
    { type: 'choix', q: 'Quelle est la norme de $\\vec{u}(2 ; -2)$ en repère orthonormé ?', choix: ['$2\\sqrt{2}$', '$0$', '$4$', '$8$'], bon: 0, aide: '$\\sqrt{2^2 + (-2)^2}$', explique: '$\\sqrt{8} = 2\\sqrt{2}$.' },
    { type: 'saisie', q: 'I(3 ; 1) est le milieu de [AB] et A(1 ; 4). Quelle est l’**abscisse** de B ?', bon: 5, aide: '$\\frac{1 + x}{2} = 3$', explique: '$1 + x = 6$, donc $x = 5$.' },
    { type: 'choix', q: 'A(0 ; 0), B(4 ; 2), C(3 ; 4). $AB^2 = 20$, $BC^2 = 5$ et $AC^2 = 25$. Le triangle ABC est…', choix: ['rectangle en B', 'rectangle en A', 'isocèle', 'quelconque'], bon: 0, aide: '20 + 5 = ?', explique: '$AB^2 + BC^2 = AC^2$ : réciproque de Pythagore, angle droit en B.' },
  ],
};
