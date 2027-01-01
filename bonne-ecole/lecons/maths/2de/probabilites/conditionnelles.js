import { tableau } from '../../../../js/schemas.js';
import { arbre, n, arr } from '../../_outils.js';
const A1 = arbre([['0,3', 'A', [['0,6', 'B'], ['0,4', '!B']]], ['0,7', '!A', [['0,2', 'B'], ['0,8', '!B']]]], 'Un arbre : A avec 0,3, puis B avec 0,6 ; contraire de A avec 0,7, puis B avec 0,2');
export default {
  but: 'Calculer une probabilité « sachant que », avec un arbre.',
  tuto: [
    { t: 'Sachant que…', texte: 'On lance un dé. Probabilité d’avoir un 6 : $\\frac{1}{6}$.\n\nOn te souffle : « il est **pair** ». Il reste 2, 4, 6 : la probabilité devient $\\frac{1}{3}$.\n\nOn note $P_A(B)$ : probabilité de B **sachant** A.',
      dit: 'Une information change tout. Un dé, caché sous un gobelet. Une chance sur six d’avoir un six. Mais si je te dis qu’il est pair, il ne reste que trois possibilités. La probabilité devient un tiers. C’est une probabilité conditionnelle.' },
    { t: 'La formule', texte: 'Pour $P(A) \\neq 0$ :\n\n$P_A(B) = \\frac{P(A \\cap B)}{P(A)}$\n\nDans un tableau croisé : la case divisée par le total du **groupe A**.', schema: tableau([['', 'B', 'pas B', 'Total'], ['A', '18', '12', '30'], ['pas A', '14', '56', '70'], ['Total', '32', '68', '100']]),
      dit: 'La formule : probabilité de A et B, divisée par probabilité de A. Dans le tableau, on entre dans la ligne A, trente personnes, et on compte celles qui ont B : dix-huit. Dix-huit sur trente, zéro virgule six.' },
    { t: 'L’arbre pondéré', texte: 'Premier étage : $P(A)$ et $P(\\overline{A})$.\n\nDeuxième étage : des probabilités **conditionnelles**, ici $P_A(B) = 0,6$.\n\nÀ chaque nœud, la somme fait **1**.', schema: A1,
      dit: 'Sur un arbre, les premières branches portent les probabilités simples. Les branches du deuxième étage portent des probabilités conditionnelles, car on sait déjà ce qui s’est passé avant. Et à chaque embranchement, le total fait un.' },
    { t: 'Le long d’un chemin', texte: 'On **multiplie** :\n\n$P(A \\cap B) = P(A) \\times P_A(B)$\n\n$= 0,3 \\times 0,6 = 0,18$',
      dit: 'Pour avoir A et B, suis le chemin : zéro virgule trois, puis zéro virgule six. Multiplie : zéro virgule dix-huit. C’est la formule de tout à l’heure, écrite autrement.' },
    { t: 'Ne pas inverser', texte: 'Un test détecte 99 % des malades. Positif, suis-je malade à 99 % ? **Non !**\n\nSur 10 000 personnes, 10 malades : environ 10 tests positifs. Mais 1 % des 9 990 autres, soit environ **100**, sont positifs à tort.\n\n$P_{\\text{positif}}(\\text{malade}) \\approx \\frac{10}{110}$',
      dit: 'Voici l’erreur la plus célèbre des probabilités. Si la maladie est rare, la plupart des tests positifs viennent de personnes en bonne santé. Ici, seulement dix malades sur cent dix positifs, environ neuf pour cent. Malade sachant positif n’est pas positif sachant malade !' },
  ],
  retenir: ['$P_A(B) = \\frac{P(A \\cap B)}{P(A)}$', 'Chemin : $P(A \\cap B) = P(A) \\times P_A(B)$.', '$P_A(B)$ et $P_B(A)$ sont **différents** en général.'],
  exos: [
    { type: 'saisie', q: 'Dans ce groupe de 100 personnes, calcule $P_B(A)$.', schema: tableau([['', 'B', 'pas B', 'Total'], ['A', '15', '25', '40'], ['pas A', '35', '25', '60'], ['Total', '50', '50', '100']]), bon: '3/10', aide: 'On sait que la personne a B : le groupe compte 50 personnes.', explique: '$\\frac{15}{50} = 0,3$.' },
    { type: 'saisie', q: 'Sur cet arbre, que vaut $P_A(\\overline{B})$ ?', schema: A1, bon: .4, aide: 'Deuxième étage, en partant de A.', explique: 'C’est la branche de A vers le contraire de B.' },
    { type: 'saisie', q: 'Calcule $P(\\overline{A} \\cap B)$.', schema: A1, bon: .14, aide: 'Multiplie le long du chemin.', explique: '$0,7 \\times 0,2 = 0,14$.' },
    { type: 'paires', q: 'On choisit quelqu’un au hasard. F : « c’est une fille », S : « cette personne fait du sport ». Relie.', paires: [['$P(F \\cap S)$', 'fille, et fait du sport'], ['$P_F(S)$', 'sport, sachant fille'], ['$P_S(F)$', 'fille, sachant sport'], ['$P(\\overline{F})$', 'pas une fille']], aide: 'L’événement connu est en petit, en bas.', explique: 'Ce qui est en indice est ce que l’on sait déjà.' },
    h => { const a = h.entier(2, 8) / 10, b = h.entier(1, 9) / 10; return { type: 'saisie', q: `$P(A) = ${n(a)}$ et $P_A(B) = ${n(b)}$. Calcule $P(A \\cap B)$.`, bon: arr(a * b), aide: 'On multiplie.', explique: `$${n(a)} \\times ${n(b)} = ${n(a * b)}$.` }; },
    h => { const b = h.entier(1, 9) / 10, a = h.un([.2, .4, .5, .8]); return { type: 'saisie', q: `$P(A) = ${n(a)}$ et $P(A \\cap B) = ${n(a * b)}$. Calcule $P_A(B)$.`, bon: b, aide: 'On divise par $P(A)$.', explique: `${n(a * b)} ÷ ${n(a)} = ${n(b)}.` }; },
    { type: 'saisie', q: 'Une urne contient 3 boules rouges et 2 noires. On en tire deux, **sans remise**. Probabilité d’avoir deux rouges ?', schema: arbre([['3/5', 'R', [['2/4', 'R'], ['2/4', 'N']]], ['2/5', 'N', [['3/4', 'R'], ['1/4', 'N']]]], 'Un arbre de tirage sans remise'), bon: '3/10', aide: 'Après une rouge, il en reste 2 sur 4.', explique: '$\\frac{3}{5} \\times \\frac{2}{4} = \\frac{6}{20} = \\frac{3}{10}$.' },
    { type: 'choix', q: 'Sur 1 000 personnes testées, 20 sont malades et toutes sont positives. 49 personnes saines sont aussi positives. Je suis positif. Ma probabilité d’être malade est…', choix: ['$\\frac{20}{69}$', '$\\frac{20}{20}$', '$\\frac{69}{1\\,000}$', '$\\frac{20}{1\\,000}$'], bon: 0, aide: 'Combien y a-t-il de positifs en tout ?', explique: '69 positifs, dont 20 malades : environ 29 %.' },
    { type: 'choix', q: 'Deux élèves disent : « 90 % des accidents graves ont lieu en voiture, donc la voiture est le moyen le plus risqué ». Qu’en penser ?', choix: ['Il manque le nombre de trajets en voiture', 'Le raisonnement est juste', '90 % est impossible'], bon: 0, aide: 'P(voiture sachant accident) ou P(accident sachant voiture) ?', explique: 'On a inversé les conditions. Il faut comparer les accidents **parmi** les trajets de chaque sorte.' },
  ],
};
