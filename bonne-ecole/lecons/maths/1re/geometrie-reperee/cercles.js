import { repere, C, L, n } from '../../_outils.js';
const sq = (v, x) => v ? `(${x} ${v < 0 ? '+ ' + -v : '- ' + v})^2` : `${x}^2`;
const cer = (a, b, r, alt, o = {}) => repere({ x: [-2, 6], y: [-3, 5], points: [[a, b, o.nom === undefined ? 'Ω' : o.nom, -12, 14], ...(o.pts || [])], dedans: (X, Y) => [C(X(a), Y(b), X(a + r) - X(a), '', 'bleu'), o.d ? o.d(X, Y) : ''] }, alt);
export default {
  but: 'Écrire et reconnaître l’équation d’un cercle.',
  tuto: [
    { t: 'Une distance constante', texte: 'Le cercle de centre $\\Omega(a ; b)$ et de rayon $r$ a pour équation, en repère orthonormé :\n\n$(x - a)^2 + (y - b)^2 = r^2$\n\nCentre (2 ; 1), rayon 3 : $(x - 2)^2 + (y - 1)^2 = 9$.', schema: cer(2, 1, 3, 'Un cercle de centre 2, 1 et de rayon 3', { d: (X, Y) => L(X(2), Y(1), X(5), Y(1), 'rouge') }),
      dit: 'Un cercle, c’est l’ensemble des points à la même distance du centre. Écris cette distance avec Pythagore, élève au carré, et voilà l’équation. N’oublie pas : à droite, c’est le rayon au carré. Neuf, et pas trois.' },
    { t: 'Dedans, dehors, dessus', texte: 'On remplace $x$ et $y$ par les coordonnées du point, et on compare à $r^2$.\n\nA(4 ; 3) : $2^2 + 2^2 = 8 < 9$. A est **à l’intérieur**.',
      dit: 'Pour savoir où est un point, calcule sa distance au centre, au carré. Égale au rayon au carré : il est sur le cercle. Plus petite : à l’intérieur. Plus grande : à l’extérieur.' },
    { t: 'L’équation développée', texte: 'Souvent, le cercle est déguisé :\n\n$x^2 + y^2 - 4x + 6y - 3 = 0$\n\nOn regroupe, puis on **complète les carrés** :\n\n$x^2 - 4x = (x - 2)^2 - 4$\n\n$y^2 + 6y = (y + 3)^2 - 9$',
      dit: 'Parfois, l’équation est développée, et on ne reconnaît plus rien. Regroupe les x ensemble, les y ensemble. Puis fais apparaître des carrés, comme pour la forme canonique. X au carré moins quatre x, c’est x moins deux au carré, moins quatre.' },
    { t: 'On conclut', texte: '$(x - 2)^2 + (y + 3)^2 = 3 + 4 + 9 = 16$\n\nCentre **(2 ; −3)**, rayon **4**.\n\nSi le nombre de droite est **négatif**, aucun point ne convient : ce n’est pas un cercle.',
      dit: 'On passe les nombres à droite. Trois, plus quatre, plus neuf : seize. Le centre est deux, moins trois, et le rayon est la racine de seize : quatre. Mais si tu trouves un nombre négatif, il n’y a aucun point. Une somme de carrés n’est jamais négative.' },
    { t: 'Avec un diamètre', texte: 'M est sur le cercle de diamètre [AB] quand $\\vec{MA} \\cdot \\vec{MB} = 0$.\n\nSinon : le centre est le **milieu** de [AB], le rayon est la **moitié** de AB.',
      dit: 'Si on te donne un diamètre, deux choix. Le produit scalaire nul, qui donne l’équation directement. Ou bien le milieu pour le centre, et la moitié de la longueur pour le rayon. Prends celui que tu préfères.' },
  ],
  retenir: ['$(x - a)^2 + (y - b)^2 = r^2$', 'Équation développée : on **complète les carrés**.', 'À droite, c’est $r^2$, pas $r$.'],
  exos: [
    h => { const a = h.entier(-5, 5), b = h.entier(-5, 5), r = h.entier(2, 9); return { type: 'saisie', q: `Quel est le **rayon** du cercle $${sq(a, 'x')} + ${sq(b, 'y')} = ${r * r}$ ?`, bon: r, aide: 'À droite, c’est le rayon au carré.', explique: `$\\sqrt{${r * r}} = ${r}$.` }; },
    h => { const a = h.signe() * h.entier(1, 5), b = h.signe() * h.entier(6, 9); return { type: 'choix', q: `Quel est le **centre** du cercle $${sq(a, 'x')} + ${sq(b, 'y')} = 10$ ?`, choix: [`(${n(a)} ; ${n(b)})`, `(${n(-a)} ; ${n(-b)})`, `(${n(b)} ; ${n(a)})`, `(${n(a)} ; ${n(-b)})`], bon: 0, aide: '$(x - a)^2$ : attention aux signes.', explique: '$x + 3$ s’écrit $x - (-3)$ : le signe s’inverse à la lecture.' }; },
    { type: 'choix', q: 'Quelle est l’équation de ce cercle ?', schema: cer(1, 2, 2, 'Un cercle de centre 1, 2 et de rayon 2', { nom: '' }), choix: ['$(x - 1)^2 + (y - 2)^2 = 4$', '$(x + 1)^2 + (y + 2)^2 = 4$', '$(x - 1)^2 + (y - 2)^2 = 2$', '$(x - 2)^2 + (y - 1)^2 = 4$'], bon: 0, aide: 'Lis le centre, puis le rayon.', explique: 'Centre (1 ; 2), rayon 2, donc 4 à droite.' },
    { type: 'choix', q: 'Le point (3 ; 4) par rapport au cercle $x^2 + y^2 = 25$ est…', choix: ['sur le cercle', 'à l’intérieur', 'à l’extérieur'], bon: 0, aide: '9 + 16', explique: '25 = 25.' },
    { type: 'saisie', q: 'Complète : $x^2 - 10x = (x - 5)^2 - \\,?$', bon: 25, aide: 'Développe $(x - 5)^2$.', explique: '$(x - 5)^2 = x^2 - 10x + 25$.' },
    { type: 'choix', q: 'Centre et rayon de $x^2 + y^2 + 2x - 8y + 8 = 0$ ?', choix: ['(−1 ; 4), rayon 3', '(1 ; −4), rayon 3', '(−1 ; 4), rayon 9', '(2 ; −8), rayon 8'], bon: 0, aide: '$(x + 1)^2 - 1 + (y - 4)^2 - 16 + 8 = 0$', explique: '$(x + 1)^2 + (y - 4)^2 = 9$.' },
    { type: 'choix', q: 'Que représente $x^2 + y^2 - 2x + 5 = 0$ ?', choix: ['Aucun point', 'Un cercle de rayon 2', 'Un cercle de rayon 4', 'Un seul point'], bon: 0, aide: 'Complète le carré.', explique: '$(x - 1)^2 + y^2 = -4$ : impossible.' },
    { type: 'saisie', q: 'A(1 ; 2) et B(7 ; 10) sont les extrémités d’un diamètre. Quel est le **rayon** du cercle ?', bon: 5, aide: 'AB, puis la moitié.', explique: '$AB = \\sqrt{36 + 64} = 10$.' },
    { type: 'choix', q: 'Où le cercle $(x - 3)^2 + (y - 1)^2 = 10$ coupe-t-il l’axe des abscisses ?', choix: ['en 0 et 6', 'en 3', 'en −1 et 7', 'nulle part'], bon: 0, aide: 'Sur cet axe, $y = 0$.', explique: '$(x - 3)^2 = 9$ : $x - 3 = 3$ ou $x - 3 = -3$.' },
  ],
};
