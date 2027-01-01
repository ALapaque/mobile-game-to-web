import { repere, L } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
const f = x => (2 * x - 1) / (x - 1), hyp = (alt, as = true) => repere({ x: [-4, 6], y: [-3, 7], courbes: [[f, 'bleu', -4, .99], [f, 'bleu', 1.01, 6], ...(as ? [[() => 2, 'rouge']] : [])], dedans: (X, Y) => as ? L(X(1), Y(-3), X(1), Y(7), 'rouge') : '' }, alt);
export default {
  but: 'Calculer une limite de fonction et trouver les asymptotes.',
  tuto: [
    { t: 'Au bout de l’axe', texte: '$\\lim_{x \\to +\\infty} f(x) = L$ : $f(x)$ se rapproche de $L$ autant qu’on veut quand $x$ devient grand.\n\nLa droite $y = L$ est une **asymptote horizontale**.', schema: hyp('Une hyperbole avec ses deux asymptotes rouges : x = 1 et y = 2'),
      dit: 'Que fait la courbe très loin à droite ? Ici, elle se colle à la droite horizontale de hauteur deux. Cette droite est une asymptote. La courbe s’en approche, encore et encore. Il y a aussi une droite verticale : nous y venons.' },
    { t: 'Près d’une valeur interdite', texte: 'Quand $x$ se rapproche de 1, $\\frac{2x - 1}{x - 1}$ devient immense.\n\nLimite **infinie** en $a$ : la droite $x = a$ est une **asymptote verticale**.\n\nOn distingue la **gauche** ($x < a$) et la **droite** ($x > a$).',
      dit: 'Près d’une valeur interdite, le dénominateur devient minuscule, et le quotient explose. La courbe file vers le haut d’un côté, vers le bas de l’autre. Il faut donc étudier séparément la gauche et la droite.' },
    { t: 'La règle du signe', texte: '$\\frac{\\text{nombre non nul}}{0}$ donne $\\pm\\infty$ : le **signe** décide.\n\nEn 1, le haut tend vers 1.\n\n- $x > 1$ : $x - 1$ positif, limite $+\\infty$.\n- $x < 1$ : $x - 1$ négatif, limite $-\\infty$.',
      dit: 'Un nombre divisé par quelque chose de minuscule, c’est énorme. Plus ou moins l’infini ? Regarde le signe du dénominateur. À droite de un, il est positif : plus l’infini. À gauche, négatif : moins l’infini.' },
    { t: 'Formes indéterminées', texte: 'Comme pour les suites, on **factorise** par le terme dominant.\n\n$\\frac{2x - 1}{x - 1} = \\frac{2 - \\frac{1}{x}}{1 - \\frac{1}{x}}$ : limite **2**.\n\nÀ l’infini, un polynôme se comporte comme son terme de plus haut degré.',
      dit: 'Infini sur infini ? On factorise par x en haut et en bas. Il reste deux sur un. Pour un polynôme, seul le terme de plus haut degré compte, quand x est très grand. Les autres sont des poussières.' },
    { t: 'Composer', texte: 'Pour $\\lim_{x \\to +\\infty} \\sqrt{4 + \\frac{1}{x}}$ :\n\nl’intérieur tend vers 4, et $\\sqrt{4} = 2$.\n\nOn va de l’**intérieur** vers l’**extérieur**.', schema: tableau([['Fonction', 'en $+\\infty$', 'en $-\\infty$'], ['$x^2$', '$+\\infty$', '$+\\infty$'], ['$x^3$', '$+\\infty$', '$-\\infty$'], ['$\\frac{1}{x}$', '0', '0'], ['$e^x$', '$+\\infty$', '0']]),
      dit: 'Pour une fonction composée, avance de l’intérieur vers l’extérieur, comme pour éplucher un oignon à l’envers. L’intérieur tend vers quatre, donc la racine tend vers deux. Et garde ce petit tableau en tête.' },
  ],
  retenir: ['Limite finie $L$ à l’infini : asymptote **horizontale** $y = L$.', 'Limite infinie en $a$ : asymptote **verticale** $x = a$.', 'Nombre sur zéro : c’est le **signe** du dénominateur qui décide.'],
  exos: [
    { type: 'paires', q: 'Relie chaque limite à l’asymptote.', paires: [['$\\lim_{x \\to +\\infty} f(x) = 3$', '$y = 3$'], ['$\\lim_{x \\to 3} f(x) = +\\infty$', '$x = 3$'], ['$\\lim_{x \\to +\\infty} f(x) = +\\infty$', 'pas d’asymptote horizontale']], aide: 'Horizontale : c’est $y$ qui est constant.', explique: 'Limite finie à l’infini : horizontale. Limite infinie en un nombre : verticale.' },
    { type: 'choix', q: 'Quelles sont les asymptotes de cette courbe ?', schema: hyp('Une hyperbole en deux morceaux', false), choix: ['$x = 1$ et $y = 2$', '$x = 2$ et $y = 1$', '$y = 0$ seulement', '$x = 0$ et $y = 0$'], bon: 0, aide: 'Où la courbe se casse-t-elle ? Vers quelle hauteur va-t-elle ?', explique: 'Elle se casse en 1, et se rapproche de la hauteur 2.' },
    h => { const a = h.entier(2, 6), q = h.entier(2, 5); return { type: 'saisie', q: `Calcule $\\lim_{x \\to +\\infty} \\frac{${a * q}x^2 + x}{${q}x^2 - 3}$.`, bon: a, aide: 'Garde les termes de plus haut degré.', explique: `$\\frac{${a * q}}{${q}} = ${a}$.` }; },
    { type: 'choix', q: 'Calcule $\\lim_{x \\to -\\infty} (x^3 + 100x^2)$.', choix: ['$-\\infty$', '$+\\infty$', '0', '100'], bon: 0, aide: 'Le terme de plus haut degré gagne.', explique: '$x^3$ tend vers $-\\infty$ en $-\\infty$.' },
    { type: 'choix', q: 'Que vaut la limite de $\\frac{5}{x - 2}$ en 2, à **gauche** ($x < 2$) ?', choix: ['$-\\infty$', '$+\\infty$', '0', '5'], bon: 0, aide: 'Signe de $x - 2$ quand $x$ vaut 1,99 ?', explique: '$x - 2$ est négatif et tout petit.' },
    { type: 'choix', q: 'Calcule $\\lim_{x \\to +\\infty} e^{-x + 3}$.', choix: ['0', '$+\\infty$', '$e^3$', '$-\\infty$'], bon: 0, aide: 'L’exposant tend vers…', explique: '$-x + 3$ tend vers $-\\infty$, et $e^X$ tend alors vers 0.' },
    { type: 'choix', q: 'Combien d’asymptotes **verticales** a la courbe de $\\frac{1}{x^2 - 9}$ ?', choix: ['2', '1', '0', '3'], bon: 0, aide: 'Cherche les valeurs interdites.', explique: '$x = -3$ et $x = 3$.' },
    { type: 'choix', q: '$f(x) = \\frac{x^2 - 1}{x - 1}$. Que vaut sa limite en 1 ?', choix: ['2', '$+\\infty$', '0', '1'], bon: 0, aide: 'Factorise le numérateur.', explique: '$\\frac{(x - 1)(x + 1)}{x - 1} = x + 1$ : pas d’asymptote, la limite est 2.' },
    { type: 'choix', q: 'Une courbe peut-elle **couper** son asymptote horizontale ?', choix: ['Oui', 'Non, jamais'], fixe: 1, bon: 0, aide: 'Pense à $\\frac{\\sin x}{x}$.', explique: '$\\frac{\\sin x}{x}$ tend vers 0 en coupant l’axe une infinité de fois.' },
  ],
};
