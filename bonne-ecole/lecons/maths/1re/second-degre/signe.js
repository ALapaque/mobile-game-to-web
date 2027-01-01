import { tableau } from '../../../../js/schemas.js';
import { repere, n, etude, poly } from '../../_outils.js';
const par2 = (c, alt, pts = []) => repere({ x: [-3, 5], y: [-5, 5], courbes: c, points: pts, h: 290 }, alt);
export default {
  but: 'Tracer une parabole, trouver son sommet, étudier un signe.',
  tuto: [
    { t: 'Sourire ou grimace', texte: 'La courbe est une **parabole**.\n\n$a > 0$ : tournée vers le **haut**. $a < 0$ : vers le **bas**.', schema: par2([[x => .6 * (x - 1) ** 2 - 3, 'bleu'], [x => -.6 * (x - 1) ** 2 + 4, 'rouge']], 'Une parabole bleue tournée vers le haut, une rouge tournée vers le bas'),
      dit: 'Un seul coup d’œil sur a suffit. S’il est positif, la parabole sourit. S’il est négatif, elle fait la grimace. Le reste, ce sont des détails : où est le sommet, et coupe-t-elle l’axe.' },
    { t: 'Le sommet', texte: 'Il a pour abscisse $\\alpha = -\\frac{b}{2a}$.\n\nForme canonique : $a(x - \\alpha)^2 + \\beta$, avec $\\beta = f(\\alpha)$.\n\n$x^2 - 6x + 5$ : $\\alpha = 3$, $\\beta = -4$.\n\nMinimum **−4**, atteint en **3**.',
      dit: 'Le sommet est à l’abscisse moins b sur deux a. Calcule ensuite son image. Ici, trois, et moins quatre. Si la parabole sourit, c’est un minimum. Si elle fait la grimace, un maximum. C’est l’outil numéro un pour optimiser.' },
    { t: 'Le signe', texte: '$f(x)$ est du **signe de** $a$, **sauf entre les racines**.\n\nPour $x^2 - 4x + 3$, racines 1 et 3 :', schema: etude(['−∞', '1', '3', '+∞'], [['f(x)', ['+', '0', '-', '0', '+']]], 'Positif, nul en 1, négatif, nul en 3, positif'),
      dit: 'Une phrase à retenir pour la vie : du signe de a, sauf entre les racines. Et s’il n’y a pas de racine ? Alors le signe ne change jamais : c’est toujours celui de a.' },
    { t: 'Résoudre une inéquation', texte: '$x^2 - 4x + 3 \\leq 0$\n\n1. Racines : 1 et 3.\n2. $a = 1$ est positif : négatif **entre** les racines.\n3. $S = [1 ; 3]$', schema: par2([[x => x * x - 4 * x + 3, 'bleu']], 'Une parabole qui passe sous l’axe entre 1 et 3', [[1, 0], [3, 0]]),
      dit: 'Une inéquation du second degré se résout en trois temps. Les racines, le signe, la conclusion. Et fais toujours un petit dessin de la parabole dans la marge : il évite presque toutes les erreurs.' },
    { t: 'Choisir la forme', texte: 'Le bon costume au bon moment.', schema: tableau([['Je cherche', 'Forme utile'], ['les racines, le signe', 'factorisée'], ['un maximum, les variations', 'canonique'], ['$f(0)$', 'développée']]),
      dit: 'Selon la question, choisis la forme. Les racines ou le signe : factorisée. Un maximum ou un minimum : canonique. L’image de zéro : développée, c’est simplement c. Un bon choix, et la moitié du travail est faite.' },
  ],
  retenir: ['Sommet : $\\alpha = -\\frac{b}{2a}$.', '**Du signe de $a$, sauf entre les racines.**', '$a > 0$ : minimum. $a < 0$ : maximum.'],
  exos: [
    { type: 'choix', q: 'Quelle parabole est tournée vers le **bas** ?', choix: ['$5 + 2x - x^2$', '$x^2 - 5x$', '$-5 + x^2$', '$3x^2 - 2x - 7$'], bon: 0, aide: 'Le coefficient de $x^2$.', explique: 'Dans $5 + 2x - x^2$, $a = -1$.' },
    h => { const a = h.entier(1, 3), s = h.signe() * h.entier(1, 5), b = -2 * a * s; return { type: 'saisie', q: `Quelle est l’**abscisse** du sommet de $f(x) = ${poly([a, b, h.entier(1, 6)])}$ ?`, bon: s, aide: '$-\\frac{b}{2a}$', explique: `$-\\frac{${b}}{${2 * a}} = ${n(s)}$.` }; },
    { type: 'choix', q: 'Le sommet de $f(x) = -2(x + 3)^2 + 7$ est…', choix: ['(−3 ; 7), un maximum', '(3 ; 7), un maximum', '(−3 ; 7), un minimum', '(−2 ; 3), un maximum'], bon: 0, aide: '$x + 3 = x - (-3)$', explique: '$\\alpha = -3$, $\\beta = 7$, et $a = -2$ est négatif.' },
    { type: 'choix', q: 'Résous $(x - 2)(x + 5) > 0$.', choix: ['$x < -5$ ou $x > 2$', '$-5 < x < 2$', '$x > 2$', '$x < -2$ ou $x > 5$'], bon: 0, aide: 'Du signe de $a$, sauf entre les racines.', explique: '$a = 1$ : positif à l’extérieur des racines −5 et 2.' },
    { type: 'choix', q: 'Quel est le signe de $x^2 + x + 1$ ?', choix: ['toujours positif', 'toujours négatif', 'négatif entre −1 et 1', 'positif si $x > 0$ seulement'], bon: 0, aide: '$\\Delta = 1 - 4$', explique: '$\\Delta = -3$ : aucune racine, donc toujours du signe de $a = 1$.' },
    { type: 'saisie', q: 'Un ballon a pour hauteur, en mètres, $h(t) = -5t^2 + 20t + 1$. Quelle est sa hauteur **maximale** ?', unite: 'm', bon: 21, aide: 'Le sommet est en $t = 2$.', explique: '$h(2) = -20 + 40 + 1 = 21$.' },
    { type: 'choix', q: 'Quelle fonction a cette courbe ?', schema: par2([[x => -(x + 1) * (x - 3), 'bleu']], 'Une parabole vers le bas qui coupe l’axe en moins 1 et 3', [[-1, 0], [3, 0]]), choix: ['$-(x + 1)(x - 3)$', '$(x + 1)(x - 3)$', '$-(x - 1)(x + 3)$', '$-(x + 1)(x + 3)$'], bon: 0, aide: 'Lis les racines, puis le sens.', explique: 'Racines −1 et 3, tournée vers le bas. Et $f(0) = 3$.' },
    { type: 'trous', q: 'Résous −x² + 6x − 8 ≥ 0.', texte: 'Δ = 36 − 32 = {4|68|−4}. Les racines sont {2 et 4|−2 et −4|1 et 8}. Comme a est {négatif|positif}, l’expression est positive {entre les racines|à l’extérieur}.', aide: 'Attention au signe de $a$.', explique: 'Solution : $[2 ; 4]$.' },
    { type: 'saisie', q: 'Le bénéfice d’un atelier est $B(x) = -x^2 + 50x - 400$ pour $x$ objets fabriqués. Combien d’objets donnent le bénéfice **maximal** ?', unite: 'objets', bon: 25, aide: '$-\\frac{b}{2a}$', explique: '$-\\frac{50}{-2} = 25$, et $B(25) = 225$.' },
  ],
};
