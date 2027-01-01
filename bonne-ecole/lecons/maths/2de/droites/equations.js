import { repere, V, n, poly } from '../../_outils.js';
const r = (c, pts = [], d, alt = 'Une droite dans un repère') => repere({ x: [-3, 5], y: [-3, 5], courbes: c, points: pts, dedans: d }, alt);
export default {
  but: 'Trouver et lire l’équation d’une droite.',
  tuto: [
    { t: 'L’équation réduite', texte: 'Une droite **non verticale** a pour équation\n\n$y = mx + p$\n\n$m$ : la **pente**. $p$ : l’**ordonnée à l’origine**.\n\nIci $y = 2x - 1$.', schema: r([[x => 2 * x - 1, 'bleu']], [[0, -1], [2, 3]]),
      dit: 'Une droite, c’est l’ensemble des points qui vérifient une même relation entre x et y. Y égale m x plus p. M est la pente : de combien on monte quand on avance de un. P est la hauteur au départ.' },
    { t: 'Calculer la pente', texte: 'Pour deux points A et B d’abscisses différentes :\n\n$m = \\frac{y_B - y_A}{x_B - x_A}$\n\nA(1 ; 2), B(4 ; 11) : $m = \\frac{9}{3} = 3$.\n\nPuis $2 = 3 \\times 1 + p$, donc $p = -1$.',
      dit: 'Avec deux points, calcule la pente : la montée, divisée par l’avancée. Ici, neuf sur trois, trois. Ensuite, remplace x et y par les coordonnées d’un point pour trouver p. Et vérifie avec l’autre point.' },
    { t: 'Vecteur directeur', texte: 'Un **vecteur directeur** indique la direction de la droite.\n\nPour $y = mx + p$, le vecteur $(1 ; m)$ convient, ainsi que tous ses multiples.', schema: r([[x => .5 * x + 1, 'bleu']], [], (X, Y) => V(X(0), Y(1), X(2), Y(2)), 'Une droite et un de ses vecteurs directeurs, de coordonnées 2 et 1'),
      dit: 'Une droite a une direction, donc des vecteurs directeurs. Si la pente est m, j’avance de un, je monte de m. Ici, la pente est un demi, et le vecteur rouge, deux, un, convient aussi : il est colinéaire.' },
    { t: 'L’équation cartésienne', texte: 'Toutes les droites, même verticales, ont une équation de la forme\n\n$ax + by + c = 0$\n\nUn vecteur directeur est $\\vec{u}(-b ; a)$.\n\n$2x - 3y + 6 = 0$ : $\\vec{u}(3 ; 2)$.',
      dit: 'La forme cartésienne marche pour toutes les droites. A x plus b y plus c égale zéro. Son vecteur directeur se lit tout de suite : moins b, a. Le signe moins sur b, c’est le détail que tout le monde oublie.' },
    { t: 'D’où vient-elle ?', texte: 'M($x$ ; $y$) est sur la droite passant par A(1 ; 2), dirigée par $\\vec{u}(3 ; 4)$, quand $\\vec{AM}$ et $\\vec{u}$ sont colinéaires :\n\n$(x - 1) \\times 4 - (y - 2) \\times 3 = 0$\n\n$4x - 3y + 2 = 0$',
      dit: 'D’où sort cette équation ? Du déterminant ! Un point M est sur la droite quand le vecteur A M est colinéaire au vecteur directeur. J’écris que le déterminant est nul, je développe, et l’équation apparaît.' },
  ],
  retenir: ['$m = \\frac{y_B - y_A}{x_B - x_A}$', '$y = mx + p$ : vecteur directeur $(1 ; m)$.', '$ax + by + c = 0$ : vecteur directeur $(-b ; a)$.', 'Droite verticale : $x = k$.'],
  exos: [
    h => { const m = h.signe() * h.entier(1, 5), p = h.signe() * h.entier(1, 8); return { type: 'saisie', q: `Quelle est la pente de la droite $y = ${poly([m, p])}$ ?`, bon: m, aide: 'Le nombre devant $x$.', explique: `$m = ${n(m)}$, et l’ordonnée à l’origine est ${n(p)}.` }; },
    h => { const m = h.signe() * h.entier(1, 5), x = h.entier(-3, 2), y = h.entier(-4, 5), k = h.entier(1, 4); return { type: 'saisie', q: `Une droite passe par A(${n(x)} ; ${n(y)}) et B(${n(x + k)} ; ${n(y + k * m)}). Quelle est sa **pente** ?`, bon: m, aide: 'Montée divisée par avancée.', explique: `On avance de ${k}, on monte de ${n(k * m)} : ${n(k * m)} ÷ ${k} = ${n(m)}.` }; },
    { type: 'choix', q: 'Quelle est l’équation de cette droite ?', schema: r([[x => -x + 3, 'bleu']], [[0, 3], [3, 0]]), choix: ['$y = -x + 3$', '$y = x + 3$', '$y = 3x$', '$y = -3x + 1$'], bon: 0, aide: 'Hauteur en 0, puis pente.', explique: 'Elle part de 3 et descend de 1 à chaque pas.' },
    { type: 'paires', q: 'Relie chaque droite à un vecteur directeur.', paires: [['$y = 2x + 5$', '$(1 ; 2)$'], ['$y = 3$', '$(1 ; 0)$'], ['$x = 4$', '$(0 ; 1)$'], ['$y = -x$', '$(1 ; -1)$']], aide: '$(1 ; m)$, sauf pour la droite verticale.', explique: '$x = 4$ est verticale : on ne fait que monter.' },
    { type: 'choix', q: 'Donne un vecteur directeur de $5x + 2y - 3 = 0$.', choix: ['$(-2 ; 5)$', '$(5 ; 2)$', '$(2 ; 5)$', '$(5 ; -3)$'], bon: 0, aide: '$(-b ; a)$', explique: '$a = 5$ et $b = 2$.' },
    { type: 'choix', q: 'Le point (2 ; 1) est-il sur la droite $3x - 4y - 2 = 0$ ?', choix: ['Oui', 'Non'], fixe: 1, bon: 0, aide: 'Remplace $x$ et $y$.', explique: '$6 - 4 - 2 = 0$.' },
    { type: 'choix', q: 'Quelle est l’équation réduite de $4x - 2y + 6 = 0$ ?', choix: ['$y = 2x + 3$', '$y = -2x - 3$', '$y = 4x + 6$', '$y = 2x - 3$'], bon: 0, aide: 'Isole $y$.', explique: '$2y = 4x + 6$, donc $y = 2x + 3$.' },
    h => { const m = h.entier(2, 5), x = h.entier(1, 4), p = h.signe() * h.entier(1, 6); return { type: 'saisie', q: `Une droite a pour pente ${m} et passe par A(${x} ; ${n(m * x + p)}). Quelle est son **ordonnée à l’origine** ?`, bon: p, aide: `$${n(m * x + p)} = ${m} \\times ${x} + p$`, explique: `$p = ${n(m * x + p)} - ${m * x} = ${n(p)}$.` }; },
    { type: 'choix', q: 'Équation de la droite passant par A(0 ; 1), de vecteur directeur $(2 ; 3)$ ?', choix: ['$3x - 2y + 2 = 0$', '$2x + 3y - 3 = 0$', '$3x + 2y - 2 = 0$', '$2x - 3y + 3 = 0$'], bon: 0, aide: 'La pente est $\\frac{3}{2}$ : $y = \\frac{3}{2}x + 1$.', explique: 'On multiplie par 2 : $2y = 3x + 2$.' },
  ],
};
