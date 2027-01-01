import { repere, P, poly, py } from '../../_outils.js';
const aire = (f, a, b) => (X, Y) => P([[X(a), Y(0)], ...[...Array(41)].map((_, i) => { const x = a + (b - a) * i / 40; return [X(x), Y(f(x))]; }), [X(b), Y(0)]], 'teinte');
const rect = (f, a, b, k) => (X, Y) => [...Array(k)].map((_, i) => { const d = (b - a) / k, x = a + i * d; return P([[X(x), Y(0)], [X(x), Y(f(x))], [X(x + d), Y(f(x))], [X(x + d), Y(0)]], 'teinte'); }).join('');
const q = x => x * x / 4 + 1;
export default {
  but: 'Calculer une aire avec une intégrale.',
  tuto: [
    { t: 'L’aire sous la courbe', texte: 'Pour $f$ continue et **positive** sur $[a ; b]$ :\n\n$\\int_a^b f(x)\\,dx$\n\nest l’**aire** entre la courbe, l’axe et les droites $x = a$ et $x = b$.\n\nElle se compte en **unités d’aire**.', schema: repere({ x: [0, 5], y: [0, 6], courbes: [[q, 'bleu']], dedans: aire(q, 1, 4), h: 260 }, 'L’aire sous une courbe entre 1 et 4, coloriée'),
      dit: 'Ce long S est un symbole d’addition. On additionne des rectangles très fins, de hauteur f de x et de largeur d x. Au total : l’aire sous la courbe, entre a et b. Lis : intégrale de a à b de f de x, d x.' },
    { t: 'Le théorème fondamental', texte: 'Si $F$ est une primitive de $f$ :\n\n$\\int_a^b f(x)\\,dx = F(b) - F(a)$\n\n$\\int_1^3 x^2\\,dx = \\frac{27}{3} - \\frac{1}{3} = \\frac{26}{3}$',
      dit: 'Miracle : l’aire se calcule avec une primitive ! Deux problèmes qui n’ont rien à voir, les tangentes et les aires, sont l’envers l’un de l’autre. On prend la primitive en b, moins la primitive en a. La constante s’annule toute seule.' },
    { t: 'Les propriétés', texte: '- **Linéarité** : $\\int (f + g) = \\int f + \\int g$, et un nombre sort de l’intégrale.\n- **Chasles** : $\\int_a^b + \\int_b^c = \\int_a^c$.\n- **Ordre** : si $f \\leq g$ et $a \\leq b$, alors $\\int_a^b f \\leq \\int_a^b g$.',
      dit: 'Trois règles naturelles. On peut couper une somme. On peut recoller deux morceaux, comme pour les vecteurs. Et si une courbe est au-dessus d’une autre, son aire est plus grande. Parfait pour encadrer une intégrale que l’on ne sait pas calculer.' },
    { t: 'Une fonction négative', texte: 'Sous l’axe, l’intégrale est **négative** : c’est l’**opposé** de l’aire.\n\nAire **entre deux courbes**, si $f \\geq g$ :\n\n$\\int_a^b (f(x) - g(x))\\,dx$',
      dit: 'Attention : l’intégrale compte en positif au-dessus de l’axe, et en négatif en dessous. Elle peut donc être nulle sans que l’aire le soit. Pour l’aire entre deux courbes, fais toujours la courbe du dessus moins celle du dessous.' },
    { t: 'Approcher', texte: 'Sans primitive, on additionne des **rectangles** (ou des trapèzes, plus précis).', schema: repere({ x: [0, 5], y: [0, 6], courbes: [[q, 'bleu']], dedans: rect(q, 1, 4, 6), h: 240 }, 'Six rectangles sous la courbe'),
      dit: 'Certaines fonctions n’ont pas de primitive calculable. Alors l’ordinateur additionne des rectangles. Plus ils sont fins, plus le résultat est précis. On peut aussi tirer des points au hasard, et compter ceux qui tombent sous la courbe : c’est la méthode de Monte-Carlo.' },
  ],
  retenir: ['$\\int_a^b f(x)\\,dx = F(b) - F(a)$', 'Fonction négative : l’intégrale est l’**opposé** de l’aire.', 'Chasles : $\\int_a^b + \\int_b^c = \\int_a^c$.'],
  exos: [
    { type: 'saisie', q: 'Lis l’aire coloriée : combien vaut $\\int_0^4 f(x)\\,dx$ ?', schema: repere({ x: [0, 5], y: [0, 5], courbes: [[x => x, 'bleu']], dedans: aire(x => x, 0, 4) }, 'Un triangle colorié sous la droite y = x, entre 0 et 4'), bon: 8, aide: 'L’aire d’un triangle.', explique: '$\\frac{4 \\times 4}{2} = 8$.' },
    h => { const a = h.entier(1, 2), b = a + h.entier(1, 3), k = h.entier(1, 3), m = h.entier(0, 4); return { type: 'saisie', q: `Calcule $\\int_{${a}}^{${b}} ${m ? `(${poly([2 * k, m])})` : `${2 * k}x`}\\,dx$.`, bon: k * (b * b - a * a) + m * (b - a), aide: `Une primitive : $${poly([k, m, 0])}$.`, explique: `$${k * b * b + m * b} - ${k * a * a + m * a} = ${k * (b * b - a * a) + m * (b - a)}$.` }; },
    { type: 'saisie', q: 'Calcule $\\int_0^3 x^2\\,dx$.', bon: 9, aide: '$F(x) = \\frac{x^3}{3}$', explique: '$\\frac{27}{3} - 0 = 9$.' },
    { type: 'choix', q: 'Calcule $\\int_1^e \\frac{1}{x}\\,dx$.', choix: ['1', 'e', '0', '$e - 1$'], bon: 0, aide: 'Une primitive : $\\ln x$.', explique: '$\\ln e - \\ln 1 = 1 - 0$.' },
    { type: 'saisie', q: '$\\int_0^2 f(x)\\,dx = 5$ et $\\int_2^6 f(x)\\,dx = -3$. Calcule $\\int_0^6 f(x)\\,dx$.', bon: 2, aide: 'Relation de Chasles.', explique: '5 + (−3) = 2.' },
    { type: 'choix', q: 'Calcule $\\int_0^{\\pi} \\sin x\\,dx$.', choix: ['2', '0', '1', '−2'], bon: 0, aide: 'Une primitive : $-\\cos x$.', explique: '$-\\cos\\pi + \\cos 0 = 1 + 1$.' },
    { type: 'choix', q: 'L’aire entre $y = x$ et $y = x^2$, pour $x$ entre 0 et 1, vaut…', schema: repere({ x: [0, 2], y: [0, 2], courbes: [[x => x, 'bleu'], [x => x * x, 'rouge']], dedans: (X, Y) => P([...[...Array(21)].map((_, i) => [X(i / 20), Y(i / 20)]), ...[...Array(21)].map((_, i) => [X(1 - i / 20), Y((1 - i / 20) ** 2)])], 'teinte') }, 'La zone entre la droite bleue et la parabole rouge, de 0 à 1'), choix: ['$\\frac{1}{6}$', '$\\frac{1}{2}$', '$\\frac{1}{3}$', '$\\frac{5}{6}$'], bon: 0, aide: '$\\int_0^1 (x - x^2)\\,dx$', explique: '$\\frac{1}{2} - \\frac{1}{3} = \\frac{1}{6}$.' },
    { type: 'choix', q: '$\\int_{-2}^{2} x^3\\,dx = 0$. Pourquoi ?', choix: ['Les deux aires se compensent', 'L’aire sous la courbe est nulle', '$x^3$ n’a pas de primitive', 'C’est une erreur de calcul'], bon: 0, aide: '$x^3$ est impaire.', explique: 'Négative avant 0, positive après, avec des aires égales.' },
    { type: 'choix', q: 'Que calcule ce programme ?', schema: py('s = 0\nfor i in range(100):\n    x = i / 100\n    s = s + x**2 * 0.01\nprint(s)'), choix: ['environ $\\int_0^1 x^2\\,dx$', 'environ $\\int_0^{100} x^2\\,dx$', 'la dérivée de $x^2$', 'exactement $\\frac{1}{3}$'], bon: 0, aide: '100 rectangles de largeur 0,01.', explique: 'On obtient 0,328, proche de $\\frac{1}{3}$.' },
  ],
};
