import { n } from '../../_outils.js';
const pa = (x, a) => `${x ? n(x).replace('−', '-') : ''}${x ? (a < 0 ? ' - ' : ' + ') : a < 0 ? '-' : ''}${Math.abs(a) === 1 ? '' : Math.abs(a)}t`;
export default {
  but: 'Décrire une droite de l’espace avec un paramètre.',
  tuto: [
    { t: 'Un mobile sur une droite', texte: 'La droite passe par A, avec le vecteur directeur $\\vec{u}$. Un point M y est quand\n\n$\\vec{AM} = t\\,\\vec{u}$\n\n$t$ est un réel quelconque : le **paramètre**.',
      dit: 'Imagine une fourmi sur un fil. À l’instant zéro, elle est en A. Chaque seconde, elle avance du vecteur u. À l’instant t, elle a avancé de t fois u. En donnant à t toutes les valeurs, même négatives, elle parcourt toute la droite.' },
    { t: 'L’écriture', texte: 'A(1 ; −2 ; 3) et $\\vec{u}(2 ; 5 ; -1)$ :\n\n$x = 1 + 2t$\n\n$y = -2 + 5t$\n\n$z = 3 - t$, avec $t \\in \\R$.\n\nLe point est **seul**, le vecteur est **devant** $t$.',
      dit: 'Trois lignes, une par coordonnée. Les nombres seuls donnent le point de départ. Les nombres devant t donnent le vecteur directeur. Sache lire dans les deux sens : c’est une question presque certaine au bac.' },
    { t: 'Un point est-il dessus ?', texte: 'On cherche **un même** $t$ pour les trois lignes.\n\nB(5 ; 8 ; 1) : $1 + 2t = 5$ donne $t = 2$.\n\n$-2 + 5 \\times 2 = 8$ : oui. $3 - 2 = 1$ : oui.\n\nB est sur la droite.',
      dit: 'Pour savoir si un point est sur la droite, trouve t avec la première ligne. Puis vérifie ce même t dans les deux autres. Si une seule ligne échoue, le point n’est pas sur la droite.' },
    { t: 'Plusieurs écritures', texte: 'Une droite a une **infinité** de représentations : on peut changer de point, ou prendre un vecteur colinéaire.\n\nDeux droites sont **parallèles** si leurs vecteurs directeurs sont colinéaires.',
      dit: 'Deux représentations très différentes peuvent désigner la même droite. Un autre point de départ, une fourmi plus rapide, et les nombres changent. Compare d’abord les vecteurs directeurs, puis teste un point.' },
    { t: 'Deux droites se coupent-elles ?', texte: 'On prend **deux lettres** différentes, $t$ et $s$, et on égale les coordonnées.\n\nTrois équations, deux inconnues : on résout les deux premières, puis on **vérifie** la troisième.\n\nSi elle échoue et si les droites ne sont pas parallèles : non coplanaires.',
      dit: 'Attention, deux fourmis peuvent passer au même endroit à des instants différents. Il faut donc deux paramètres. Trois équations pour deux inconnues : résous-en deux, et contrôle avec la dernière. Si ça ne marche pas, elles ne se croisent pas.' },
  ],
  retenir: ['$x = x_A + at$, $y = y_A + bt$, $z = z_A + ct$', 'Nombres **seuls** : un point. Devant $t$ : le **vecteur directeur**.', 'Intersection : deux paramètres **différents**.'],
  exos: [
    { type: 'choix', q: '$x = 4 - 3t$, $y = 2t$, $z = -1 + 5t$. Donne un vecteur directeur.', choix: ['(−3 ; 2 ; 5)', '(4 ; 0 ; −1)', '(4 ; 2 ; 5)', '(3 ; 2 ; 5)'], bon: 0, aide: 'Les nombres devant $t$.', explique: '(4 ; 0 ; −1) est un point de la droite.' },
    { type: 'choix', q: '$x = 4 - 3t$, $y = 2t$, $z = -1 + 5t$. Donne un point de la droite.', choix: ['(4 ; 0 ; −1)', '(−3 ; 2 ; 5)', '(4 ; 2 ; −1)', '(0 ; 0 ; 0)'], bon: 0, aide: 'Prends $t = 0$.', explique: '$y = 2t$ vaut 0 quand $t = 0$.' },
    h => { const A = [0, 1, 2].map(() => h.entier(-4, 5)), u = [h.entier(1, 3), h.signe() * h.entier(1, 4), h.entier(1, 4)], t = h.signe() * h.entier(1, 4); return { type: 'saisie', q: `$x = ${pa(A[0], u[0])}$, $y = ${pa(A[1], u[1])}$, $z = ${pa(A[2], u[2])}$. Le point de la droite d’abscisse $x = ${A[0] + u[0] * t}$ correspond à $t = ?$`, bon: t, aide: 'Une seule ligne suffit.', explique: `$${pa(A[0], u[0])} = ${A[0] + u[0] * t}$ donne $t = ${t}$.` }; },
    { type: 'choix', q: 'La droite passe par A(0 ; 1 ; 2) et B(3 ; 1 ; 0). Quelle représentation convient ?', choix: ['$x = 3t$, $y = 1$, $z = 2 - 2t$', '$x = 3t$, $y = t$, $z = 2t$', '$x = 3 + t$, $y = 1$, $z = 2t$', '$x = 3t$, $y = 1 + t$, $z = 2 - 2t$'], bon: 0, aide: '$\\vec{AB}(3 ; 0 ; -2)$', explique: 'L’ordonnée ne change pas : $y = 1$ tout le temps.' },
    { type: 'choix', q: '$x = 1 + t$, $y = 2 - t$, $z = 3t$. Le point (3 ; 0 ; 5) est-il sur la droite ?', choix: ['Non', 'Oui'], fixe: 1, bon: 0, aide: '$t = 2$ d’après la première ligne.', explique: '$y = 0$ convient, mais $z = 6$, et pas 5.' },
    { type: 'choix', q: 'Deux droites ont pour vecteurs directeurs (1 ; −2 ; 3) et (−2 ; 4 ; −6). Elles sont…', choix: ['parallèles (peut-être confondues)', 'sécantes', 'non coplanaires'], bon: 0, aide: 'Vecteurs colinéaires ?', explique: 'On multiplie par −2. Pour savoir si elles sont confondues, il faudrait tester un point.' },
    { type: 'saisie', q: '$(d)$ : $x = 1 + t$, $y = t$, $z = 2$. $(d\')$ : $x = 3$, $y = 1 + s$, $z = 1 + s$. Elles se coupent. Que vaut l’**ordonnée** du point commun ?', bon: 2, aide: '$1 + t = 3$ donne $t$.', explique: '$t = 2$, donc $y = 2$. Et $s = 1$ donne bien $z = 2$.' },
    { type: 'ordre', q: 'Comment étudier la position de deux droites données par leurs représentations ?', bon: ['Lire les deux vecteurs directeurs', 'Voir s’ils sont colinéaires', 'Sinon, égaler les coordonnées avec t et s', 'Résoudre deux équations', 'Vérifier avec la troisième'], aide: 'D’abord le parallélisme.', explique: 'La troisième équation décide : sécantes ou non coplanaires.' },
  ],
};
