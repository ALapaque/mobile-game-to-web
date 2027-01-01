import { droite, tableau } from '../../../../js/schemas.js';
import { bande, axe } from '../../_outils.js';
export default {
  but: 'Comprendre qu’une fraction est un nombre : le résultat d’une division.',
  tuto: [
    { t: 'Des parts égales', texte: 'On coupe une tablette en **4 parts égales** et on en prend **3** : on a pris $\\frac{3}{4}$ de la tablette.\n\nEn bas, le **dénominateur** dit en combien on coupe. En haut, le **numérateur** dit combien on prend.',
      schema: bande(3, 4),
      dit: 'Tu connais déjà les fractions. On coupe une tablette en quatre parts égales, on en prend trois : on a pris trois quarts. En bas, c’est le dénominateur : il dit en combien on coupe. En haut, c’est le numérateur : il dit combien on en prend.' },
    { t: 'Partager 3 tablettes en 4', texte: 'Quatre amis se partagent **3 tablettes**. Chacun prend un quart de chaque tablette : il a donc trois quarts.\n\n$3 \\div 4 = \\frac{3}{4}$\n\nUne fraction est donc le **résultat d’une division**.',
      schema: bande(3, 4),
      dit: 'Voici l’idée nouvelle de la sixième. Quatre amis se partagent trois tablettes. Chacun prend un quart de chaque tablette. Il a donc trois quarts de tablette. Trois divisé par quatre, c’est trois quarts. Une fraction, c’est le résultat d’une division !' },
    { t: 'Le nombre qui manque', texte: '$\\frac{3}{4}$ est le nombre qui, multiplié par 4, donne 3.\n\n$4 \\times \\frac{3}{4} = 3$\n\nDe même, $7 \\times \\frac{5}{7} = 5$. Ce nombre existe toujours, même quand la division ne tombe pas juste.',
      dit: 'Autre façon de le dire : trois quarts, c’est le nombre qui, multiplié par quatre, donne trois. De même, sept fois cinq septièmes, égale cinq. C’est pratique, car ce nombre existe toujours, même quand la division ne s’arrête pas.' },
    { t: 'Fraction ou décimal ?', texte: 'Pour écrire une fraction avec une virgule, on fait la division. Parfois elle s’arrête, parfois non.',
      schema: tableau([['Fraction', 'Division', 'Résultat'], ['$\\frac{1}{2}$', '1 ÷ 2', '0,5'], ['$\\frac{3}{4}$', '3 ÷ 4', '0,75'], ['$\\frac{12}{4}$', '12 ÷ 4', '3'], ['$\\frac{1}{3}$', '1 ÷ 3', '0,333… sans fin']]),
      dit: 'Pour écrire une fraction avec une virgule, on fait la division. Un demi, zéro virgule cinq. Trois quarts, zéro virgule soixante-quinze. Douze quarts, c’est tout simplement trois. Mais un tiers, la division ne finit jamais. La fraction est alors la seule écriture exacte.' },
    { t: 'Plus grand que 1', texte: 'On partage chaque unité en 4 et on avance de 7 pas : on arrive à $\\frac{7}{4}$.\n\nOn a fait une unité entière, puis 3 quarts : $\\frac{7}{4} = 1 + \\frac{3}{4}$.',
      schema: axe(2, 4, [[1.75, '7/4']]),
      dit: 'Une fraction peut dépasser un. Pour placer sept quarts, on partage chaque unité en quatre, et on avance de sept pas. On a fait une unité entière, puis encore trois quarts. Sept quarts, c’est donc un plus trois quarts. Si le numérateur est plus grand que le dénominateur, la fraction est plus grande que un.' },
  ],
  retenir: ['$\\frac{a}{b}$ est le **quotient** de $a$ par $b$ : $\\frac{a}{b} = a \\div b$, et $b \\times \\frac{a}{b} = a$.', 'Si le numérateur est plus petit que le dénominateur, la fraction est **plus petite que 1**. S’il est plus grand, elle dépasse 1.', 'À connaître : $\\frac{1}{2} = 0,5$   $\\frac{1}{4} = 0,25$   $\\frac{3}{4} = 0,75$'],
  exos: [
    h => { const b = h.entier(3, 8), a = h.entier(1, b - 1); return { type: 'saisie', q: 'Quelle fraction de la bande est coloriée ?', schema: bande(a, b, 'Une bande partagée en parts égales, certaines coloriées'), bon: `${a}/${b}`, aide: 'Compte d’abord toutes les parts : c’est le dénominateur. La touche / sert à écrire la fraction.', explique: `La bande a ${b} parts égales, ${a} ${a > 1 ? 'sont coloriées' : 'est coloriée'} : $\\frac{${a}}{${b}}$.` }; },
    { type: 'choix', q: 'Cinq enfants se partagent 2 pizzas. Quelle part de pizza a chacun ?', choix: ['$\\frac{2}{5}$', '$\\frac{5}{2}$', '$\\frac{1}{2}$', '$\\frac{1}{5}$'], bon: 0, aide: 'On partage 2 en 5 : c’est une division.', explique: '$2 \\div 5 = \\frac{2}{5}$. Cinq demis, ce serait plus de deux pizzas chacun !' },
    { type: 'paires', q: 'Relie chaque fraction au nombre égal.', paires: [['$\\frac{1}{4}$', '0,25'], ['$\\frac{3}{2}$', '1,5'], ['$\\frac{1}{10}$', '0,1'], ['$\\frac{20}{4}$', '5']], aide: 'Fais la division : le haut divisé par le bas.', explique: '1 ÷ 4 = 0,25 ; 3 ÷ 2 = 1,5 ; 1 ÷ 10 = 0,1 ; 20 ÷ 4 = 5.' },
    h => { const b = h.entier(3, 9), a = h.entier(11, 29); return { type: 'saisie', q: `$${b} \\times \\frac{${a}}{${b}} =$`, bon: a, aide: `$\\frac{${a}}{${b}}$ est le nombre qui, multiplié par ${b}, donne…`, explique: `C’est la définition : $${b} \\times \\frac{${a}}{${b}} = ${a}$.` }; },
    h => { const k = h.entier(6, 11); return { type: 'saisie', q: 'Quelle fraction est repérée par le point ? Donne-la en **quarts**.', schema: axe(3, 4, [[k / 4, '?']]), bon: `${k}/4`, aide: 'Compte les petits pas depuis 0. Chaque unité en contient 4.', explique: `On avance de ${k} quarts : $\\frac{${k}}{4}$.` }; },
    { type: 'choix', q: 'Quelle fraction est plus grande que 1 ?', choix: ['$\\frac{9}{7}$', '$\\frac{7}{9}$', '$\\frac{99}{100}$', '$\\frac{8}{8}$'], bon: 0, aide: 'Compare le numérateur et le dénominateur.', explique: '9 dépasse 7, donc $\\frac{9}{7} > 1$. Et $\\frac{8}{8}$ vaut exactement 1.' },
    { type: 'choix', q: 'Entre quels entiers se trouve $\\frac{17}{5}$ ?', choix: ['3 et 4', '2 et 3', '5 et 17', '1 et 2'], bon: 0, aide: 'Combien de fois 5 dans 17 ?', explique: '$\\frac{15}{5} = 3$ et $\\frac{20}{5} = 4$. Donc $\\frac{17}{5} = 3 + \\frac{2}{5}$.' },
    h => { const e = h.entier(2, 5), b = h.entier(3, 6), r = h.entier(1, b - 1); return { type: 'saisie', q: `Écris $${e} + \\frac{${r}}{${b}}$ avec une seule fraction.`, bon: `${e * b + r}/${b}`, aide: `Dans 1 unité, il y a $\\frac{${b}}{${b}}$.`, explique: `${e} unités font ${e * b} parts de $\\frac{1}{${b}}$. Avec ${r} de plus : $\\frac{${e * b + r}}{${b}}$.` }; },
    { type: 'choix', q: 'Quel nombre est **exactement** égal à 2 ÷ 3 ?', choix: ['$\\frac{2}{3}$', '0,66', '0,67', '0,7'], bon: 0, aide: 'La division de 2 par 3 ne finit jamais.', explique: '0,66 et 0,67 sont des valeurs approchées. Seule la fraction est exacte.' },
  ],
};
