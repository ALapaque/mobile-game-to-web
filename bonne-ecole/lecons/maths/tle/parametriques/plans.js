import { n } from '../../_outils.js';
const sg = (v, l, d) => v === 0 ? '' : `${d ? (v < 0 ? '-' : '') : v < 0 ? ' - ' : ' + '}${Math.abs(v) === 1 && l ? '' : Math.abs(v)}${l}`;
export default {
  but: 'Écrire l’équation d’un plan et calculer une distance.',
  tuto: [
    { t: 'L’équation d’un plan', texte: 'En repère orthonormé, un plan a une équation de la forme\n\n$ax + by + cz + d = 0$\n\net $\\vec{n}(a ; b ; c)$ est un vecteur **normal**.',
      dit: 'Dans le plan, a x plus b y plus c, c’était une droite. Dans l’espace, avec un z en plus, c’est un plan. Et les coefficients a, b, c donnent directement un vecteur normal. Exactement la même idée, un étage plus haut.' },
    { t: 'La trouver', texte: 'Plan passant par A(1 ; 2 ; −1), de normal $\\vec{n}(3 ; -1 ; 2)$ :\n\n$3x - y + 2z + d = 0$\n\n$3 - 2 - 2 + d = 0$, donc $d = 1$.\n\n$3x - y + 2z + 1 = 0$',
      dit: 'J’écris l’équation avec les coordonnées du vecteur normal. Il manque d. Le point A est dans le plan, donc ses coordonnées vérifient l’équation. Je remplace, et je trouve d. C’est la démonstration du programme : M est dans le plan quand A M scalaire n est nul.' },
    { t: 'Droite et plan', texte: 'On remplace $x$, $y$, $z$ par la représentation paramétrique.\n\nPlan $x + y + z - 6 = 0$, droite $x = t$, $y = 1 + t$, $z = 2 + t$ :\n\n$3t + 3 - 6 = 0$ donne $t = 1$.\n\nPoint commun : **(1 ; 2 ; 3)**.',
      dit: 'Pour trouver où une droite perce un plan, mets les trois lignes de la droite dans l’équation du plan. Il reste une équation en t. Une solution : un point. Aucune : la droite est parallèle au plan. Toujours vrai : elle est dedans.' },
    { t: 'Le projeté orthogonal', texte: 'Pour projeter M sur un plan P :\n\n1. écrire la droite passant par M, dirigée par $\\vec{n}$ ;\n2. la couper avec P : c’est **H**.\n\nH est le point de P **le plus proche** de M.',
      dit: 'Le projeté orthogonal, c’est l’ombre de M à midi. On descend le long du vecteur normal, jusqu’au plan. Et c’est le chemin le plus court. La preuve tient dans Pythagore : tout autre point du plan est au bout d’une hypoténuse.' },
    { t: 'La distance', texte: 'La distance de M au plan est $MH$.\n\nM(4 ; 3 ; 5), P : $x + 2y + 2z - 2 = 0$.\n\n$(4 + t) + 2(3 + 2t) + 2(5 + 2t) - 2 = 0$\n\n$9t + 18 = 0$, donc $t = -2$.\n\n$MH = 2 \\times ‖\\vec{n}‖ = 2 \\times 3 = 6$',
      dit: 'Suis le calcul. La droite qui part de M, dirigée par le vecteur normal un, deux, deux. Je remplace dans l’équation du plan. Je trouve t égale moins deux. J’ai donc avancé de deux fois la longueur du vecteur normal, qui vaut trois. Distance : six.' },
  ],
  retenir: ['$ax + by + cz + d = 0$ : vecteur normal $(a ; b ; c)$.', 'Droite et plan : on **remplace**, et on trouve $t$.', 'H, projeté de M : point du plan **le plus proche** de M.'],
  exos: [
    { type: 'choix', q: 'Donne un vecteur normal au plan $2x - z + 5 = 0$.', choix: ['(2 ; 0 ; −1)', '(2 ; −1 ; 5)', '(2 ; −1 ; 0)', '(0 ; 2 ; −1)'], bon: 0, aide: 'Et le coefficient de $y$ ?', explique: 'Il n’y a pas de $y$ : son coefficient est 0.' },
    h => { const v = [h.entier(1, 4), h.signe() * h.entier(1, 4), h.signe() * h.entier(1, 4)], A = [0, 1, 2].map(() => h.entier(-3, 4)), d = -v.reduce((s, x, i) => s + x * A[i], 0); return { type: 'saisie', q: `Le plan $${sg(v[0], 'x', 1)}${sg(v[1], 'y')}${sg(v[2], 'z')} + d = 0$ passe par A(${A.map(n).join(' ; ')}). Que vaut $d$ ?`, bon: d, aide: 'Remplace $x$, $y$ et $z$.', explique: `$${n(-d)} + d = 0$, donc $d = ${n(d)}$.` }; },
    { type: 'choix', q: 'Le point (1 ; 1 ; 1) est-il dans le plan $3x - 2y + z - 2 = 0$ ?', choix: ['Oui', 'Non'], fixe: 1, bon: 0, aide: 'Remplace.', explique: '$3 - 2 + 1 - 2 = 0$.' },
    { type: 'choix', q: 'Les plans $x - 2y + z = 0$ et $3x + y - z + 4 = 0$ sont…', choix: ['perpendiculaires', 'parallèles', 'sécants, sans être perpendiculaires'], bon: 0, aide: 'Produit scalaire des vecteurs normaux.', explique: '3 − 2 − 1 = 0.' },
    { type: 'saisie', q: 'La droite $x = 1 + t$, $y = 2t$, $z = 3 - t$ coupe le plan $x + y + z - 10 = 0$. Pour quelle valeur de $t$ ?', bon: 3, aide: '$1 + t + 2t + 3 - t = 10$', explique: '$4 + 2t = 10$, donc $t = 3$.' },
    { type: 'choix', q: 'La droite de vecteur directeur (1 ; 1 ; −2) et le plan $x + y + z = 3$ sont…', choix: ['parallèles', 'sécants', 'perpendiculaires'], bon: 0, aide: '$\\vec{u} \\cdot \\vec{n}$', explique: '1 + 1 − 2 = 0 : $\\vec{u}$ est orthogonal à $\\vec{n}$, donc la droite est parallèle au plan (ou contenue dedans).' },
    { type: 'ordre', q: 'Comment calculer la distance d’un point M à un plan P ?', bon: ['Lire un vecteur normal de P', 'Écrire la droite passant par M, dirigée par ce vecteur', 'Chercher son intersection H avec P', 'Calculer la longueur MH'], aide: 'On passe par le projeté orthogonal.', explique: 'MH est la plus courte distance.' },
    { type: 'saisie', q: 'Quelle est la distance du point M(2 ; 5 ; 7) au plan $z = 3$ ?', bon: 4, aide: 'Le plan est horizontal.', explique: 'H(2 ; 5 ; 3), et 7 − 3 = 4.' },
    { type: 'saisie', q: 'Le projeté de M(3 ; 3 ; 3) sur $x + y + z - 3 = 0$ a trois coordonnées égales. Combien valent-elles ?', bon: 1, aide: 'La droite : $x = y = z = 3 + t$.', explique: '$9 + 3t - 3 = 0$ donne $t = -2$, donc H(1 ; 1 ; 1).' },
  ],
};
