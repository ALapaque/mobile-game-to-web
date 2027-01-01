import { tableau } from '../../../../js/schemas.js';
import { n, par, py } from '../../_outils.js';
export default {
  but: 'Tester la colinéarité avec le déterminant.',
  tuto: [
    { t: 'Un tableau de proportionnalité', texte: '$\\vec{u}(2 ; 3)$ et $\\vec{v}(6 ; 9)$ : on passe de l’un à l’autre en multipliant par 3.\n\nColinéaires veut dire : coordonnées **proportionnelles**.', schema: tableau([['$\\vec{u}$', '2', '3'], ['$\\vec{v}$', '6', '9']]),
      dit: 'Deux vecteurs sont colinéaires quand l’un est un multiple de l’autre. Donc leurs coordonnées forment un tableau de proportionnalité. Et comment tester la proportionnalité ? Avec les produits en croix !' },
    { t: 'Le déterminant', texte: 'Pour $\\vec{u}(x ; y)$ et $\\vec{v}(x\' ; y\')$ :\n\n$\\text{dét}(\\vec{u} ; \\vec{v}) = xy\' - yx\'$\n\nC’est la différence des **produits en croix**.',
      dit: 'Le déterminant, c’est simplement la différence des deux produits en croix. X fois y prime, moins y fois x prime. Première diagonale, moins deuxième diagonale.' },
    { t: 'Le critère', texte: '$\\vec{u}$ et $\\vec{v}$ sont colinéaires si, et seulement si, leur déterminant est **nul**.\n\n$\\vec{u}(4 ; -6)$ et $\\vec{v}(-2 ; 3)$ :\n\n$4 \\times 3 - (-6) \\times (-2) = 12 - 12 = 0$\n\nColinéaires !',
      dit: 'Le test est imparable. Déterminant nul : colinéaires. Déterminant différent de zéro : pas colinéaires. Fais attention aux signes, et mets des parenthèses autour des nombres négatifs.' },
    { t: 'Des points alignés ?', texte: 'A(1 ; 2), B(3 ; 5), C(7 ; 11).\n\n$\\vec{AB}(2 ; 3)$ et $\\vec{AC}(6 ; 9)$.\n\n$2 \\times 9 - 3 \\times 6 = 0$ : A, B et C sont **alignés**.',
      dit: 'Pour savoir si trois points sont alignés, calcule deux vecteurs qui partent du même point. Puis leur déterminant. Zéro ? Ils sont alignés. C’est une preuve, bien plus sûre que la règle sur un dessin.' },
    { t: 'En Python', texte: 'Trois points donnés par leurs coordonnées : la fonction répond vrai ou faux.', schema: py('def alignes(xa,ya,xb,yb,xc,yc):\n    u = (xb-xa)*(yc-ya)\n    v = (yb-ya)*(xc-xa)\n    return u - v == 0'),
      dit: 'Comme c’est toujours le même calcul, on peut le confier à l’ordinateur. La fonction calcule les deux produits en croix, et répond vrai si leur différence est nulle.' },
  ],
  retenir: ['$\\text{dét}(\\vec{u} ; \\vec{v}) = xy\' - yx\'$', 'Déterminant **nul** : vecteurs **colinéaires**.', 'Alignement : $\\vec{AB}$ et $\\vec{AC}$. Parallélisme : $\\vec{AB}$ et $\\vec{CD}$.'],
  exos: [
    h => { const [a, b, c, d] = [h.entier(1, 6), h.entier(-5, 6), h.entier(1, 6), h.entier(-5, 6)]; return { type: 'saisie', q: `Calcule le déterminant de $\\vec{u}(${a} ; ${b})$ et $\\vec{v}(${c} ; ${d})$.`, bon: a * d - b * c, aide: '$xy\' - yx\'$', explique: `$${a} \\times ${par(d).replace('−', '-')} - ${par(b).replace('−', '-')} \\times ${c} = ${n(a * d - b * c)}$.` }; },
    { type: 'choix', q: 'Lequel est colinéaire à $\\vec{u}(3 ; -2)$ ?', choix: ['$(-9 ; 6)$', '$(9 ; 6)$', '$(2 ; -3)$', '$(4 ; -1)$'], bon: 0, aide: 'Par combien multiplie-t-on ?', explique: '$-3\\vec{u} = (-9 ; 6)$.' },
    h => { const a = h.entier(1, 5), b = h.signe() * h.entier(1, 5), k = h.signe() * h.entier(2, 5); return { type: 'saisie', q: `$\\vec{u}(${a} ; ${b})$ et $\\vec{v}(${a * k} ; m)$ sont colinéaires. Que vaut $m$ ?`, bon: b * k, aide: 'Coordonnées proportionnelles.', explique: `On multiplie par ${n(k)} : $m = ${n(b * k)}$.` }; },
    { type: 'choix', q: 'A(0 ; 1), B(2 ; 4), C(4 ; 8). Les points sont-ils alignés ?', choix: ['Non', 'Oui'], fixe: 1, bon: 0, aide: '$\\vec{AB}(2 ; 3)$ et $\\vec{AC}(4 ; 7)$', explique: '$2 \\times 7 - 3 \\times 4 = 2$, différent de 0.' },
    { type: 'ordre', q: 'Comment prouver que (AB) et (CD) sont parallèles ?', bon: ['Calculer $\\vec{AB}$ et $\\vec{CD}$', 'Calculer leur déterminant', 'Constater qu’il est nul', 'Les vecteurs sont colinéaires', 'Les droites sont parallèles'], aide: 'On passe par les vecteurs.', explique: 'Calcul, test, conclusion sur les vecteurs, puis sur les droites.' },
    { type: 'saisie', q: 'A(1 ; 1), B(3 ; 2) et C(9 ; $m$) sont alignés. Que vaut $m$ ?', bon: 5, aide: '$\\vec{AB}(2 ; 1)$ et $\\vec{AC}(8 ; m - 1)$', explique: '$2(m - 1) - 8 = 0$, donc $m = 5$.' },
    { type: 'choix', q: '$\\text{dét}(\\vec{u} ; \\vec{v}) = 5$. Que vaut $\\text{dét}(\\vec{v} ; \\vec{u})$ ?', choix: ['−5', '5', '0', '25'], bon: 0, aide: 'Échange les deux produits en croix.', explique: 'On calcule la différence dans l’autre sens.' },
    { type: 'choix', q: 'A(0 ; 0), B(6 ; 2), C(7 ; 5), D(1 ; 3). Quelle est la nature de ABCD ?', choix: ['Un parallélogramme', 'Un trapèze seulement', 'Un triangle', 'On ne peut rien dire'], bon: 0, aide: 'Compare $\\vec{AB}$ et $\\vec{DC}$.', explique: '$\\vec{AB}(6 ; 2)$ et $\\vec{DC}(6 ; 2)$ sont égaux.' },
  ],
};
