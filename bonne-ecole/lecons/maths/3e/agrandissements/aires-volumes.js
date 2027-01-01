import { tableau } from '../../../../js/schemas.js';
import { cubes, fig, P, T, n, arr } from '../../_outils.js';
const carre = fig(310, 170, [P([[30, 90], [70, 90], [70, 130], [30, 130]], 'jaune'), T(50, 150, '1'), ...[0, 1, 2].flatMap(i => [0, 1, 2].map(j => P([[150 + i * 40, 10 + j * 40], [190 + i * 40, 10 + j * 40], [190 + i * 40, 50 + j * 40], [150 + i * 40, 50 + j * 40]], !i && j === 2 ? 'jaune' : 'teinte'))), T(210, 150, '3', 'bleu')], 'Un carré de côté 1, et un carré de côté 3 qui en contient 9');
export default {
  but: 'Savoir ce que devient une aire ou un volume agrandi.',
  tuto: [
    { t: 'Le piège de la pizza', texte: 'Une pizza de 20 cm de diamètre coûte 6 €. Une pizza de 40 cm coûte 15 €. Une bonne affaire ?\n\nOui ! Elle est **4 fois** plus grande, pas 2 fois.',
      dit: 'Une pizza deux fois plus large. Elle contient deux fois plus à manger ? Non, quatre fois plus ! Car elle grandit dans les deux directions à la fois. Voyons pourquoi.' },
    { t: 'Les aires', texte: 'On multiplie les longueurs par 3. Le carré en contient maintenant 9 comme le premier.\n\nLongueurs $\\times k$ : les **aires** sont multipliées par $k^2$.', schema: carre,
      dit: 'Prends un carré de côté un, et triple son côté. Dans le grand carré, on range neuf petits. Trois dans un sens, trois dans l’autre. L’aire est multipliée par k au carré. Et cela marche pour toutes les formes.' },
    { t: 'Les volumes', texte: 'On double les arêtes d’un cube : il en contient $2 \\times 2 \\times 2 = 8$.\n\nLongueurs $\\times k$ : les **volumes** sont multipliés par $k^3$.', schema: cubes([0, 1].flatMap(x => [0, 1].flatMap(y => [0, 1].map(z => [x, y, z]))), 'Un cube d’arête 2, fait de 8 petits cubes', 44),
      dit: 'Passe maintenant à trois dimensions. Double les arêtes d’un cube. Deux dans chaque direction : il contient huit petits cubes. Le volume est multiplié par k au cube. Une boîte deux fois plus grande pèse huit fois plus lourd !' },
    { t: 'Le tableau à savoir', texte: 'Le rapport est $k$. Si $k > 1$, c’est un agrandissement. Si $0 < k < 1$, une réduction.', schema: tableau([['', 'Effet', 'Si $k = 10$'], ['longueurs', '$\\times k$', '$\\times 10$'], ['aires', '$\\times k^2$', '$\\times 100$'], ['volumes', '$\\times k^3$', '$\\times 1\\,000$']]),
      dit: 'Retiens l’escalier : une dimension, k. Deux dimensions, k au carré. Trois dimensions, k au cube. L’unité t’aide : des centimètres carrés, k au carré. Des centimètres cubes, k au cube.' },
    { t: 'Revenir en arrière', texte: 'Un agrandissement multiplie une aire par 25. Quel est le rapport ?\n\n$k^2 = 25$, donc $k = 5$.\n\nLe volume, lui, est multiplié par $5^3 = 125$.',
      dit: 'On peut aussi remonter. Si l’aire est multipliée par vingt-cinq, alors k au carré vaut vingt-cinq, donc k vaut cinq. Et à partir de k, on trouve tout le reste.' },
  ],
  retenir: ['Longueurs $\\times k$, aires $\\times k^2$, volumes $\\times k^3$.', 'L’unité donne l’exposant : cm**²**, cm**³**.', '$0 < k < 1$ : réduction.'],
  exos: [
    h => { const k = h.entier(2, 5), a = h.entier(3, 12); return { type: 'saisie', q: `On agrandit une figure d’aire ${a} cm² avec un rapport ${k}. Quelle est la nouvelle **aire** ?`, unite: 'cm²', bon: a * k * k, aide: `On multiplie par $${k}^2$.`, explique: `${a} × ${k * k} = ${a * k * k} cm².` }; },
    h => { const k = h.entier(2, 4), v = h.entier(2, 10); return { type: 'saisie', q: `On agrandit un solide de volume ${v} cm³ avec un rapport ${k}. Quel est le nouveau **volume** ?`, unite: 'cm³', bon: v * k ** 3, aide: `On multiplie par $${k}^3$.`, explique: `${v} × ${k ** 3} = ${v * k ** 3} cm³.` }; },
    { type: 'paires', q: 'On triple toutes les longueurs d’un objet. Relie.', paires: [['ses longueurs', '× 3'], ['ses aires', '× 9'], ['ses volumes', '× 27'], ['ses angles', 'inchangés']], aide: '$3$, $3^2$, $3^3$…', explique: 'Une, deux ou trois dimensions.' },
    { type: 'choix', q: 'Une maquette est à l’échelle 1/10. Le vrai réservoir contient 2 000 litres. Que contient celui de la maquette ?', choix: ['2 L', '200 L', '20 L', '0,2 L'], bon: 0, aide: 'Le volume est divisé par $10^3$.', explique: '2 000 ÷ 1 000 = 2 litres.' },
    { type: 'saisie', q: 'L’aire d’une photo est multipliée par 16. Par combien sa **largeur** est-elle multipliée ?', bon: 4, aide: '$k^2 = 16$', explique: '$k = 4$.' },
    { type: 'saisie', q: 'Une pyramide de hauteur 9 cm et de volume 54 cm³ est coupée par un plan parallèle à la base, à 3 cm du sommet. Quel est le volume de la petite pyramide ?', unite: 'cm³', bon: 2, aide: 'Le rapport de réduction est $\\frac{3}{9}$.', explique: '$k = \\frac{1}{3}$ et $k^3 = \\frac{1}{27}$. Donc 54 ÷ 27 = 2 cm³.' },
    { type: 'choix', q: 'On réduit une affiche avec un rapport de 0,5. Quelle part de l’encre utilise-t-on, par rapport à l’original ?', choix: ['un quart', 'la moitié', 'un huitième', 'les trois quarts'], bon: 0, aide: 'L’encre couvre une aire.', explique: '$0,5^2 = 0,25$.' },
    { type: 'choix', q: 'Une petite glace a la même forme qu’une grande, mais est 2 fois moins haute. La grande coûte 4 €. Quel prix serait juste pour la petite, à la quantité ?', choix: ['0,50 €', '2 €', '1 €', '1,50 €'], bon: 0, aide: 'Compare les volumes.', explique: 'Elle contient 8 fois moins de glace : 4 ÷ 8 = 0,50 €.' },
  ],
};
