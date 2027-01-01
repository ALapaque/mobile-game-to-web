import { tableau } from '../../../../js/schemas.js';
import { grille, P, n, arr, eur } from '../../_outils.js';
const cent = k => grille(10, 10, p => [...Array(k)].map((_, i) => { const x = i % 10, y = Math.floor(i / 10); return P([p(x, y), p(x + 1, y), p(x + 1, y + 1), p(x, y + 1)], 'teinte'); }), 'Un carré de 100 cases, certaines coloriées', 20);
export default {
  but: 'Comprendre ce que veut dire 25 %, et calculer un pourcentage d’une quantité.',
  tuto: [
    { t: 'Sur cent', texte: '« Pour cent » veut dire **sur cent**. Ici, 30 cases sur 100 sont coloriées : c’est **30 %**.\n\n$30\\,\\% = \\frac{30}{100} = 0,30$', schema: cent(30),
      dit: 'Pour cent, cela veut dire : sur cent. Ce grand carré a cent cases. Trente sont coloriées, donc trente pour cent du carré est colorié. Un pourcentage, c’est une fraction dont le dénominateur est cent.' },
    { t: 'Les pourcentages à connaître', texte: 'Certains se calculent de tête.',
      schema: tableau([['Pourcentage', 'C’est…', 'On divise par'], ['50 %', 'la moitié', '2'], ['25 %', 'le quart', '4'], ['10 %', 'le dixième', '10'], ['1 %', 'le centième', '100'], ['100 %', 'le tout', '1']]),
      dit: 'Certains pourcentages se calculent de tête. Cinquante pour cent, c’est la moitié. Vingt-cinq pour cent, c’est le quart. Dix pour cent, c’est le dixième. Et cent pour cent, c’est le tout !' },
    { t: 'Construire avec 10 %', texte: 'Pour prendre 30 % de 60 :\n\n- 10 % de 60, c’est 6 ;\n- 30 %, c’est trois fois plus : ==18==.\n\nEt 5 %, c’est la moitié de 10 %.',
      dit: 'Voici ma technique préférée : partir de dix pour cent. Trente pour cent de soixante ? Dix pour cent de soixante, c’est six. Trente pour cent, c’est trois fois plus : dix-huit. Et cinq pour cent, c’est la moitié de dix pour cent.' },
    { t: 'La méthode qui marche toujours', texte: 'Un pourcentage est une fraction. Prendre 12 % **de** 250, c’est donc multiplier :\n\n$\\frac{12}{100} \\times 250 = 30$',
      dit: 'Et la méthode qui marche toujours ? Un pourcentage, c’est une fraction. Alors prendre douze pour cent de deux cent cinquante, c’est multiplier douze centièmes par deux cent cinquante. On trouve trente.' },
    { t: 'Trouver le pourcentage', texte: 'Dans une classe de 25 élèves, 14 viennent à pied. On cherche combien cela ferait **sur 100**.\n\n$\\frac{14}{25} = \\frac{14 \\times 4}{25 \\times 4} = \\frac{56}{100}$, donc ==56 %==.',
      dit: 'Dernière question : comment trouver un pourcentage ? Dans une classe de vingt-cinq élèves, quatorze viennent à pied. Sur cent élèves, combien cela ferait-il ? Cent, c’est quatre fois vingt-cinq. Donc quatre fois quatorze : cinquante-six. Cinquante-six pour cent des élèves viennent à pied.' },
  ],
  retenir: ['$p\\,\\%$ veut dire $\\frac{p}{100}$.', '50 % : la moitié. 25 % : le quart. 10 % : on divise par 10.', 'Prendre $p\\,\\%$ **d’un** nombre, c’est le multiplier par $\\frac{p}{100}$.'],
  exos: [
    h => { const k = h.entier(12, 95); return { type: 'saisie', q: 'Quel pourcentage du carré est colorié ?', schema: cent(k), unite: '%', bon: k, aide: 'Une ligne pleine contient 10 cases.', explique: `${k} cases sur 100 sont coloriées : ${k} %.` }; },
    { type: 'paires', q: 'Relie ce qui est égal.', paires: [['50 %', '$\\frac{1}{2}$'], ['25 %', '$\\frac{1}{4}$'], ['75 %', '$\\frac{3}{4}$'], ['10 %', '$\\frac{1}{10}$']], aide: 'Écris chaque pourcentage sur 100, puis simplifie.', explique: '$\\frac{50}{100}$, $\\frac{25}{100}$, $\\frac{75}{100}$ et $\\frac{10}{100}$, simplifiés.' },
    h => { const a = h.entier(3, 30) * 10; return { type: 'saisie', q: `Calcule 10 % de ${a}.`, bon: a / 10, aide: '10 %, c’est le dixième.', explique: `${a} ÷ 10 = ${a / 10}.` }; },
    h => { const a = h.entier(3, 20) * 4; return { type: 'saisie', q: `Calcule 25 % de ${a}.`, bon: a / 4, aide: '25 %, c’est le quart.', explique: `${a} ÷ 4 = ${a / 4}.` }; },
    h => { const p = h.un([20, 30, 40, 60, 70]), a = h.entier(3, 12) * 10; return { type: 'saisie', q: `Calcule ${p} % de ${a}.`, bon: p * a / 100, aide: `Commence par 10 % de ${a}.`, explique: `10 % de ${a}, c’est ${a / 10}. ${p} %, c’est ${p / 10} fois plus : ${p * a / 100}.` }; },
    h => { const a = h.entier(2, 9) * 20, p = h.un([5, 15, 35]), r = arr(a * p / 100); return { type: 'saisie', q: `Un jeu coûte ${a} €. On le solde à −${p} %. De combien d’euros le prix **baisse**-t-il ?`, unite: '€', bon: r, aide: `5 %, c’est la moitié de 10 %.`, explique: `$\\frac{${p}}{100} \\times ${a} = ${n(r)}$. La baisse est de ${eur(r)}.` }; },
    { type: 'saisie', q: 'Sur 50 élèves, 18 font du sport au club. Quel pourcentage cela fait-il ?', unite: '%', bon: 36, aide: 'Combien cela ferait-il sur 100 élèves ?', explique: '100, c’est deux fois 50 : 18 × 2 = 36. Donc 36 %.' },
    { type: 'choix', q: 'Au collège A, 40 % des 200 élèves sont demi-pensionnaires. Au collège B, 30 % des 400 élèves. Où sont-ils le plus nombreux ?', choix: ['Au collège B', 'Au collège A', 'Autant dans les deux'], bon: 0, aide: 'Calcule les deux nombres d’élèves.', explique: '40 % de 200 = 80 élèves, et 30 % de 400 = 120 élèves. Un pourcentage dépend toujours du tout.' },
    { type: 'choix', q: 'Dans un paquet de 80 bonbons, 20 % sont au citron et 50 % à la fraise. Combien n’ont **aucun** de ces deux goûts ?', choix: ['24', '56', '30', '40'], bon: 0, aide: 'Quel pourcentage reste-t-il ?', explique: 'Il reste 100 − 20 − 50 = 30 %. Et 30 % de 80 font 3 × 8 = 24 bonbons.' },
  ],
};
