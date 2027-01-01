import { repere, V, n, plus } from '../../_outils.js';
export default {
  but: 'Utiliser un vecteur normal, trouver un projeté orthogonal.',
  tuto: [
    { t: 'Perpendiculaire à la droite', texte: 'Un vecteur **normal** à une droite est un vecteur non nul **orthogonal** à sa direction.\n\nLa droite $ax + by + c = 0$ a pour vecteur normal $\\vec{n}(a ; b)$.\n\nIci $x + 2y - 4 = 0$ et $\\vec{n}(1 ; 2)$.', schema: repere({ x: [-2, 6], y: [-1, 5], courbes: [[x => (4 - x) / 2, 'bleu']], dedans: (X, Y) => V(X(2), Y(1), X(3), Y(3)) }, 'Une droite et un vecteur rouge qui lui est perpendiculaire'),
      dit: 'Un vecteur directeur suit la droite. Un vecteur normal, lui, lui est perpendiculaire, comme un drapeau planté sur une route. Et il se lit directement dans l’équation : a et b. Rien à calculer, rien à changer de signe.' },
    { t: 'Normal ou directeur', texte: 'Pour $3x - 5y + 1 = 0$ :\n\n- normal : $(3 ; -5)$ ;\n- directeur : $(5 ; 3)$.\n\nLeur produit scalaire : $15 - 15 = 0$.',
      dit: 'Ne mélange pas les deux. Le normal, c’est a, b. Le directeur, c’est moins b, a. Pour vérifier, calcule leur produit scalaire : il doit être nul.' },
    { t: 'Trouver l’équation', texte: 'Droite passant par A(2 ; 3), de normal $\\vec{n}(4 ; -1)$ :\n\n$4x - y + c = 0$\n\nA est dessus : $8 - 3 + c = 0$, donc $c = -5$.\n\n$4x - y - 5 = 0$',
      dit: 'On me donne un point et un vecteur normal. J’écris a x plus b y plus c, avec les coordonnées du normal. Il reste c à trouver : je remplace x et y par les coordonnées du point. Deux lignes, et c’est terminé.' },
    { t: 'Le projeté orthogonal', texte: 'Projeter M(5 ; 4) sur $(d)$ : $x + 2y - 3 = 0$.\n\n1. La perpendiculaire passe par M, avec la direction (1 ; 2) : $2x - y - 6 = 0$.\n2. On résout le système : $x = 3$ et $y = 0$.\n\nH(3 ; 0)', schema: repere({ x: [-1, 7], y: [-2, 5], courbes: [[x => (3 - x) / 2, 'bleu'], [x => 2 * x - 6, 'rouge']], points: [[5, 4, 'M', -13, 3], [3, 0, 'H', 15, -6]] }, 'La droite d en bleu, sa perpendiculaire passant par M en rouge, et leur intersection H'),
      dit: 'Pour trouver le point de la droite le plus proche de M, je trace la perpendiculaire qui passe par M. Sa direction, c’est le vecteur normal de d. Puis je cherche l’intersection des deux droites. C’est H, le projeté orthogonal.' },
    { t: 'Perpendiculaires ?', texte: 'Deux droites sont **perpendiculaires** si leurs vecteurs normaux (ou directeurs) sont orthogonaux.\n\nAvec des équations réduites : $m \\times m\' = -1$.',
      dit: 'Pour savoir si deux droites sont perpendiculaires, calcule le produit scalaire de leurs vecteurs normaux. Zéro : oui. Avec les équations réduites, multiplie les pentes : si tu trouves moins un, c’est gagné.' },
  ],
  retenir: ['$ax + by + c = 0$ : vecteur **normal** $(a ; b)$.', 'Vecteur **directeur** : $(-b ; a)$.', 'Projeté : intersection avec la **perpendiculaire**.'],
  exos: [
    { type: 'choix', q: 'Donne un vecteur normal à $7x - 2y + 3 = 0$.', choix: ['$(7 ; -2)$', '$(2 ; 7)$', '$(-2 ; 3)$', '$(7 ; 2)$'], bon: 0, aide: '$(a ; b)$', explique: '$(2 ; 7)$ est un vecteur directeur.' },
    { type: 'paires', q: 'Relie chaque droite à un vecteur normal.', paires: [['$x + y = 0$', '$(1 ; 1)$'], ['$x - y = 2$', '$(1 ; -1)$'], ['$x = 5$', '$(1 ; 0)$'], ['$y = 2x + 1$', '$(2 ; -1)$']], aide: 'Mets tout du même côté.', explique: '$y = 2x + 1$ s’écrit $2x - y + 1 = 0$.' },
    h => { const a = h.entier(1, 5), b = h.entier(1, 5), x = h.entier(-3, 4), y = h.entier(-3, 4), c = -a * x - b * y; return { type: 'saisie', q: `La droite passe par A(${n(x)} ; ${n(y)}), avec le vecteur normal $(${a} ; ${b})$. Son équation est $${a === 1 ? '' : a}x + ${b === 1 ? '' : b}y + c = 0$. Que vaut $c$ ?`, bon: c, aide: 'Remplace $x$ et $y$ par les coordonnées de A.', explique: `$${a * x} ${plus(b * y)} + c = 0$, donc $c = ${n(c)}$.` }; },
    { type: 'choix', q: 'Les droites $2x + 3y - 1 = 0$ et $3x - 2y + 4 = 0$ sont…', choix: ['perpendiculaires', 'parallèles', 'ni l’un ni l’autre'], bon: 0, aide: 'Produit scalaire des vecteurs normaux.', explique: '$2 \\times 3 + 3 \\times (-2) = 0$.' },
    { type: 'saisie', q: 'Une droite a pour pente 4. Quelle est la pente d’une droite **perpendiculaire** ?', bon: '-1/4', aide: '$m \\times m\' = -1$', explique: '$4 \\times (-\\frac{1}{4}) = -1$.' },
    { type: 'ordre', q: 'Comment trouver le projeté orthogonal H de M sur une droite (d) ?', bon: ['Lire un vecteur normal de (d)', 'Écrire la perpendiculaire passant par M', 'Résoudre le système des deux équations', 'Obtenir les coordonnées de H'], aide: 'H est à l’intersection de deux droites.', explique: 'Le normal de (d) dirige la perpendiculaire.' },
    { type: 'saisie', q: 'H(3 ; 0) est le projeté orthogonal de M(6 ; 4) sur une droite. Quelle est la **distance** de M à cette droite ?', bon: 5, aide: 'C’est la longueur MH.', explique: '$\\sqrt{3^2 + 4^2} = 5$.' },
    { type: 'saisie', q: 'Projette M(4 ; 1) sur la droite $y = x - 1$. Quelle est l’**abscisse** du projeté ?', bon: 3, aide: 'La perpendiculaire a pour pente −1 et passe par M : $y = -x + 5$.', explique: '$x - 1 = -x + 5$ donne $x = 3$, et $y = 2$.' },
    { type: 'choix', q: 'Dans un triangle ABC, A(0 ; 5), B(−1 ; 0) et C(3 ; 2). Quel vecteur est **normal** à la hauteur issue de A ?', choix: ['$\\vec{BC}(4 ; 2)$', '$\\vec{AB}(-1 ; -5)$', '$\\vec{AC}(3 ; -3)$'], bon: 0, aide: 'La hauteur issue de A est perpendiculaire à…', explique: 'Elle est perpendiculaire à (BC), donc $\\vec{BC}$ lui est normal.' },
  ],
};
