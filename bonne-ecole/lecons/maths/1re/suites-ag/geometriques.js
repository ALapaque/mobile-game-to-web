import { repere, n, py } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Reconnaître une suite géométrique et calculer une somme.',
  tuto: [
    { t: 'Toujours multiplier', texte: '$(u_n)$ est **géométrique** si on multiplie toujours par le même nombre $q$, la **raison** :\n\n$u_{n+1} = q \\times u_n$\n\n3 ; 6 ; 12 ; 24… a pour raison 2.',
      dit: 'Cette fois, on n’ajoute pas, on multiplie, toujours par le même nombre. Trois, six, douze, vingt-quatre : on double à chaque étape. La raison est deux.' },
    { t: 'Le terme général', texte: '$u_n = u_0 \\times q^n$\n\nou $u_n = u_1 \\times q^{n-1}$\n\n$u_0 = 5$ et $q = 3$ : $u_4 = 5 \\times 3^4 = 405$.', schema: repere({ x: [0, 7], y: [0, 20], py: 5, points: [0, 1, 2, 3, 4, 5, 6].map(i => [i, 1.6 ** i]), nx: 'n', ny: 'u', h: 220 }, 'Des points qui montent de plus en plus vite'),
      dit: 'Au rang n, on a multiplié n fois par q. C’est donc q puissance n. Le graphique monte de plus en plus vite : c’est une croissance exponentielle. Attention aux priorités : d’abord la puissance, ensuite le produit.' },
    { t: 'Évolution à taux constant', texte: 'Un taux constant donne une suite géométrique, de raison le **coefficient multiplicateur**.\n\n+ 3 % par an : $q = 1,03$.\n\n− 12 % par an : $q = 0,88$.',
      dit: 'Les suites géométriques sont partout. Un capital placé à trois pour cent, une population qui baisse, une voiture qui perd sa valeur. Un pourcentage constant, c’est une multiplication constante.' },
    { t: 'Variations et limite', texte: 'Avec un premier terme **positif** :', schema: tableau([['Raison', 'Sens', 'Limite'], ['$q > 1$', 'croissante', '$+\\infty$'], ['$q = 1$', 'constante', '$u_0$'], ['$0 < q < 1$', 'décroissante', '0']]),
      dit: 'Si la raison dépasse un, ça explose. Si elle est entre zéro et un, ça s’éteint doucement vers zéro, sans jamais l’atteindre. Et si la raison est négative, les signes alternent.' },
    { t: 'La somme', texte: 'Pour $q \\neq 1$ :\n\n$1 + q + q^2 + \\ldots + q^n = \\frac{1 - q^{n+1}}{1 - q}$\n\n**Preuve** : si $S$ est la somme, $S - qS$ ne garde que $1 - q^{n+1}$.',
      dit: 'Pour la somme, une belle astuce. Multiplie S par q : tous les termes se décalent d’un cran. Soustrais : tout disparaît, sauf le premier et le dernier. C’est ce que l’on appelle un télescopage.' },
  ],
  retenir: ['$u_{n+1} = q u_n$ et $u_n = u_0 \\times q^n$.', 'Évolution de $t$ % : $q = 1 + \\frac{t}{100}$.', '$1 + q + \\ldots + q^n = \\frac{1 - q^{n+1}}{1 - q}$'],
  exos: [
    h => { const u = h.entier(2, 7), q = h.entier(2, 3), k = h.entier(3, 5); return { type: 'saisie', q: `$(u_n)$ est géométrique, $u_0 = ${u}$, raison ${q}. Calcule $u_{${k}}$.`, bon: u * q ** k, aide: '$u_n = u_0 \\times q^n$', explique: `$${u} \\times ${q}^{${k}} = ${u} \\times ${q ** k} = ${u * q ** k}$.` }; },
    { type: 'paires', q: 'Relie chaque évolution à la raison de la suite.', paires: [['+ 5 % par an', '1,05'], ['− 5 % par an', '0,95'], ['doubler', '2'], ['perdre la moitié', '0,5'], ['+ 50 % par an', '1,5']], aide: 'Coefficient multiplicateur.', explique: 'On multiplie chaque année par le même nombre.' },
    { type: 'choix', q: 'Quelle est la nature de la suite 2 ; 6 ; 18 ; 54… ?', choix: ['géométrique de raison 3', 'arithmétique de raison 4', 'géométrique de raison 4', 'ni l’une ni l’autre'], bon: 0, aide: 'Divise chaque terme par le précédent.', explique: '6 ÷ 2 = 3, 18 ÷ 6 = 3, 54 ÷ 18 = 3.' },
    { type: 'choix', q: '$u_0 = 80$ et $q = 0,5$. Que fait la suite quand $n$ grandit ?', choix: ['Elle se rapproche de 0', 'Elle devient négative', 'Elle tend vers $+\\infty$', 'Elle se rapproche de 0,5'], bon: 0, aide: '80, 40, 20, 10…', explique: 'On divise par 2 à chaque fois : on s’approche de 0, sans l’atteindre.' },
    h => { const k = h.entier(4, 9); return { type: 'saisie', q: `Calcule $1 + 2 + 2^2 + \\ldots + 2^{${k}}$.`, bon: 2 ** (k + 1) - 1, aide: 'La raison est 2. Utilise la formule.', explique: `$\\frac{1 - 2^{${k + 1}}}{1 - 2} = 2^{${k + 1}} - 1 = ${n(2 ** (k + 1) - 1)}$.` }; },
    { type: 'saisie', q: 'On place 1 000 € à 10 % par an. Combien a-t-on après **3 ans** ?', unite: '€', bon: 1331, aide: '$1000 \\times 1,1^3$', explique: '1 100, puis 1 210, puis 1 331.' },
    { type: 'saisie', q: 'Une suite géométrique de termes positifs vérifie $u_1 = 6$ et $u_3 = 54$. Quelle est sa raison ?', bon: 3, aide: '$u_3 = u_1 \\times q^2$', explique: '$q^2 = 9$, et $q$ est positif : $q = 3$.' },
    { type: 'choix', q: 'Comment prouver que $u_n = 5 \\times 2^n$ est géométrique ?', choix: ['On montre que $u_{n+1} = 2u_n$', 'On montre que $u_{n+1} - u_n$ est constant', 'On calcule $u_0$, $u_1$ et $u_2$'], bon: 0, aide: 'La définition.', explique: '$5 \\times 2^{n+1} = 2 \\times 5 \\times 2^n$.' },
    { type: 'saisie', q: 'Qu’affiche ce programme ?', schema: py('u = 100\nn = 0\nwhile u > 20:\n    u = u * 0.5\n    n = n + 1\nprint(n)'), bon: 3, aide: '100, 50, 25…', explique: '100, 50, 25, 12,5 : on passe sous 20 au rang 3.' },
  ],
};
