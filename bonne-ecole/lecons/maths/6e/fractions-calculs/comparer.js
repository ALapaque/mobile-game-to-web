import { tableau } from '../../../../js/schemas.js';
import { bande, F } from '../../_outils.js';
export default {
  but: 'Trouver des fractions égales et dire laquelle de deux fractions est la plus grande.',
  tuto: [
    { t: 'Deux noms pour un nombre', texte: 'La moitié, c’est $\\frac{1}{2}$. C’est aussi $\\frac{2}{4}$ ou $\\frac{3}{6}$ : on a coupé plus fin, mais on a colorié **la même longueur**.',
      schema: bande(1, 2) + bande(3, 6),
      dit: 'Regarde ces deux bandes. En haut, une part sur deux est coloriée. En bas, trois parts sur six. On a coupé plus fin, mais la longueur coloriée est la même ! Un demi et trois sixièmes, c’est le même nombre, écrit de deux façons.' },
    { t: 'La règle', texte: 'On ne change pas une fraction si on multiplie, ou si on divise, le haut **et** le bas par le **même** nombre.\n\n$\\frac{2}{3} = \\frac{2 \\times 4}{3 \\times 4} = \\frac{8}{12}$\n\n$\\frac{15}{20} = \\frac{15 \\div 5}{20 \\div 5} = \\frac{3}{4}$',
      dit: 'Voici la règle. Tu peux multiplier le haut et le bas d’une fraction par le même nombre : elle ne change pas de valeur. Tu peux aussi les diviser par le même nombre. Quinze vingtièmes, je divise tout par cinq, et j’obtiens trois quarts. C’est plus simple à lire !' },
    { t: 'Même dénominateur', texte: 'Si les parts ont la **même taille**, celui qui en a le plus gagne.\n\n$\\frac{5}{8} > \\frac{3}{8}$',
      schema: bande(5, 8) + bande(3, 8),
      dit: 'Pour comparer deux fractions, c’est facile quand elles ont le même dénominateur. Les parts ont la même taille. Alors, celui qui a le plus de parts gagne. Cinq huitièmes, c’est plus que trois huitièmes.' },
    { t: 'Même numérateur', texte: 'Si on a **le même nombre** de parts, il faut regarder leur taille. Plus on coupe, plus les parts sont **petites** !\n\n$\\frac{2}{3} > \\frac{2}{5}$',
      schema: bande(2, 3) + bande(2, 5),
      dit: 'Maintenant, le même numérateur : deux tiers et deux cinquièmes. On a deux parts à chaque fois. Mais plus on coupe, plus les parts sont petites ! Un cinquième est plus petit qu’un tiers. Donc deux tiers est plus grand que deux cinquièmes.' },
    { t: 'Le cas général', texte: 'Pour comparer $\\frac{3}{4}$ et $\\frac{5}{8}$, on leur donne **le même dénominateur** :\n\n$\\frac{3}{4} = \\frac{6}{8}$, et $\\frac{6}{8} > \\frac{5}{8}$.\n\nAutre astuce : comparer à **1**, ou à **une demie**.',
      schema: tableau([['On compare', 'On dit'], ['$\\frac{7}{5}$ et $\\frac{8}{9}$', 'la première dépasse 1, pas la deuxième'], ['$\\frac{4}{9}$ et $\\frac{5}{8}$', 'la première est sous une demie, pas la deuxième']]),
      dit: 'Et si tout est différent ? On donne le même dénominateur aux deux. Trois quarts, c’est six huitièmes. C’est donc plus grand que cinq huitièmes. Il y a aussi des astuces : compare chaque fraction à un, ou à une demie. Souvent, cela suffit.' },
  ],
  retenir: ['Multiplier ou diviser le haut **et** le bas par le même nombre ne change pas la fraction.', 'Même dénominateur : la plus grande a le **plus grand numérateur**.', 'Même numérateur : la plus grande a le **plus petit dénominateur**.'],
  exos: [
    h => { const a = h.entier(1, 4), b = a + h.entier(1, 4), k = h.entier(2, 5); return { type: 'saisie', q: `Quel nombre remplace le point d’interrogation ?\n\n$${F(a, b)} = \\frac{?}{${b * k}}$`, bon: a * k, aide: `Par combien a-t-on multiplié ${b} pour obtenir ${b * k} ?`, explique: `${b} × ${k} = ${b * k}, donc on fait pareil en haut : ${a} × ${k} = ${a * k}.` }; },
    { type: 'trous', q: 'Choisis le bon signe.', texte: '5/9 {<|>|=} 7/9\n\n3/4 {>|<|=} 3/8\n\n2/2 {=|<|>} 7/7', aide: 'Même dénominateur ? Même numérateur ? Sinon, calcule la division.', explique: '7 neuvièmes dépassent 5 neuvièmes. Les quarts sont plus gros que les huitièmes. Et les deux dernières valent 1.' },
    { type: 'paires', q: 'Relie les fractions égales.', paires: [['$\\frac{1}{3}$', '$\\frac{4}{12}$'], ['$\\frac{1}{4}$', '$\\frac{3}{12}$'], ['$\\frac{2}{3}$', '$\\frac{8}{12}$'], ['$\\frac{5}{6}$', '$\\frac{10}{12}$']], aide: 'Transforme chaque fraction de gauche en douzièmes.', explique: 'Il suffit de multiplier le haut et le bas par 4, 3, 4 et 2.' },
    { type: 'choix', q: 'Quelle fraction est égale à $\\frac{12}{18}$ ?', choix: ['$\\frac{2}{3}$', '$\\frac{3}{2}$', '$\\frac{1}{3}$', '$\\frac{6}{12}$'], bon: 0, aide: 'Divise le haut et le bas par 6.', explique: '$\\frac{12 \\div 6}{18 \\div 6} = \\frac{2}{3}$.' },
    { type: 'ordre', q: 'Range de la plus petite à la plus grande.', bon: ['$\\frac{1}{8}$', '$\\frac{1}{4}$', '$\\frac{5}{8}$', '$\\frac{3}{4}$'], aide: 'Écris-les toutes en huitièmes.', explique: 'En huitièmes : 1, 2, 5 et 6.' },
    h => { const b = h.entier(3, 6), k = h.entier(2, 3), a = h.entier(1, b - 1), c = a * k + h.un([-1, 1]); const g = c < a * k; return { type: 'choix', q: 'Quelle est la plus grande ?', choix: [`$${F(a, b)}$`, `$${F(c, b * k)}$`, 'Elles sont égales'], bon: g ? 0 : 1, fixe: 1, aide: `Écris $${F(a, b)}$ avec le dénominateur ${b * k}.`, explique: `$${F(a, b)} = ${F(a * k, b * k)}$, à comparer avec $${F(c, b * k)}$ : ${a * k} et ${c}.` }; },
    { type: 'choix', q: 'Zoé dit : « $\\frac{1}{6}$ est plus grand que $\\frac{1}{5}$, car 6 est plus grand que 5. » Que répondre ?', choix: ['Non : plus on coupe, plus les parts sont petites', 'Oui', 'On ne peut pas les comparer'], bon: 0, aide: 'Imagine un gâteau pour 5, puis pour 6.', explique: 'La part d’un gâteau coupé en 6 est plus petite que celle d’un gâteau coupé en 5.' },
    { type: 'choix', q: 'Sans calculer : quelle fraction est plus grande que **une demie** ?', choix: ['$\\frac{7}{12}$', '$\\frac{4}{9}$', '$\\frac{5}{11}$', '$\\frac{10}{20}$'], bon: 0, aide: 'Le numérateur doit dépasser la moitié du dénominateur.', explique: 'La moitié de 12 est 6, et 7 dépasse 6. $\\frac{10}{20}$ vaut exactement une demie.' },
    { type: 'choix', q: 'Au basket, Inès réussit 7 tirs sur 10 et Malo 13 tirs sur 20. Qui a la meilleure réussite ?', choix: ['Inès', 'Malo', 'Pareil pour les deux'], bon: 0, aide: 'Et si Inès avait tiré 20 fois, au même rythme ?', explique: '$\\frac{7}{10} = \\frac{14}{20}$, et 14 dépasse 13. Inès fait mieux, de peu.' },
  ],
};
