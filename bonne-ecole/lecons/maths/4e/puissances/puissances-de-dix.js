import { tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Calculer avec les puissances, surtout celles de 10.',
  tuto: [
    { t: 'Écrire plus court', texte: '$2 \\times 2 \\times 2 \\times 2 \\times 2 = 2^5$\n\nOn lit « 2 **exposant** 5 » ou « 2 puissance 5 ». L’exposant compte les **facteurs**.\n\n$2^5 = 32$, et pas $2 \\times 5$ !',
      dit: 'Deux fois deux fois deux fois deux fois deux : c’est long à écrire. On note deux puissance cinq. Le petit nombre en haut compte les facteurs. Deux puissance cinq, c’est trente-deux. Ce n’est pas deux fois cinq !' },
    { t: 'Les puissances de 10', texte: 'L’exposant donne le nombre de **zéros**.\n\n$10^3 = 1\\,000$\n\n$10^6 = 1\\,000\\,000$\n\nEt $10^1 = 10$, $10^0 = 1$.',
      dit: 'Avec dix, c’est magique. Dix puissance trois, c’est un suivi de trois zéros : mille. Dix puissance six, un million. Et dix puissance zéro ? Aucun zéro : il reste un.' },
    { t: 'L’exposant négatif', texte: 'Un exposant négatif donne l’**inverse**.\n\n$10^{-3} = \\frac{1}{10^3} = 0,001$\n\nLe résultat est tout petit, mais **positif**. Le 1 est au 3e rang après la virgule.',
      dit: 'Et un exposant négatif ? C’est l’inverse. Dix puissance moins trois, c’est un divisé par mille : un millième. Attention, ce nombre n’est pas négatif. Il est juste minuscule !' },
    { t: 'Calculer avec elles', texte: '$10^3 \\times 10^2 = 10^5$ : on **ajoute** les exposants.\n\n$\\frac{10^7}{10^3} = 10^4$ : on les **soustrait**.\n\nCompte les zéros, tu verras que c’est logique.',
      dit: 'Mille fois cent : trois zéros et deux zéros, cela fait cinq zéros. Quand on multiplie des puissances de dix, on ajoute donc les exposants. Quand on divise, on les soustrait.' },
    { t: 'Les préfixes', texte: 'Tu les connais déjà : ton téléphone compte en gigaoctets.', schema: tableau([['Préfixe', 'Signe', 'Puissance'], ['giga', 'G', '$10^9$'], ['méga', 'M', '$10^6$'], ['kilo', 'k', '$10^3$'], ['milli', 'm', '$10^{-3}$'], ['micro', 'µ', '$10^{-6}$'], ['nano', 'n', '$10^{-9}$']]),
      dit: 'Les préfixes cachent des puissances de dix. Kilo, c’est mille. Méga, un million. Giga, un milliard. Et dans l’autre sens : milli, un millième, micro, un millionième, nano, un milliardième. À chaque étage, l’exposant change de trois.' },
  ],
  retenir: ['$10^n$ s’écrit 1 suivi de $n$ zéros, et $10^{-n} = \\frac{1}{10^n}$.', '$10^a \\times 10^b = 10^{a+b}$ et $\\frac{10^a}{10^b} = 10^{a-b}$.'],
  exos: [
    h => { const [a, b] = h.un([[2, 3], [2, 4], [2, 6], [3, 3], [3, 4], [5, 3], [4, 3]]); return { type: 'saisie', q: `Calcule $${a}^${b}$.`, bon: a ** b, aide: `C’est un produit de ${b} facteurs égaux à ${a}.`, explique: `$${Array(b).fill(a).join(' \\times ')} = ${a ** b}$.` }; },
    { type: 'paires', q: 'Relie les nombres égaux.', paires: [['$10^4$', '10 000'], ['$10^0$', '1'], ['$10^{-1}$', '0,1'], ['$10^{-2}$', '0,01'], ['$10^2$', '100']], aide: 'L’exposant compte les zéros.', explique: 'Un exposant négatif donne un nombre plus petit que 1, mais positif.' },
    h => { const a = h.entier(2, 9), b = h.entier(2, 9); return { type: 'saisie', q: `$10^{${a}} \\times 10^{${b}} = 10^?$ Quel est l’exposant ?`, bon: a + b, aide: 'Compte tous les zéros.', explique: `On ajoute : ${a} + ${b} = ${a + b}.` }; },
    h => { const e = h.entier(2, 6); return { type: 'saisie', q: `$${n(10 ** -e)} = 10^?$ Quel est l’exposant ?`, bon: -e, aide: 'À quel rang après la virgule se trouve le 1 ?', explique: `Le 1 est au rang ${e} après la virgule : $10^{-${e}}$.` }; },
    { type: 'choix', q: 'Une clé contient 64 Go. Combien d’octets ?', choix: ['$64 \\times 10^9$', '$64 \\times 10^6$', '$64 \\times 10^3$', '$64^9$'], bon: 0, aide: 'G, c’est giga.', explique: 'Giga veut dire un milliard : $10^9$.' },
    { type: 'choix', q: 'Le nombre $10^{-5}$ est…', choix: ['positif et plus petit que 1', 'négatif', 'égal à −50', 'plus grand que 1'], bon: 0, aide: 'C’est l’inverse de 100 000.', explique: '$10^{-5} = 0,00001$ : minuscule mais positif.' },
    h => { const a = h.entier(2, 6), b = h.entier(a + 1, a + 6); return { type: 'saisie', q: `$\\frac{10^{${a}}}{10^{${b}}} = 10^?$ Quel est l’exposant ?`, bon: a - b, aide: 'On soustrait, et cela peut devenir négatif.', explique: `${a} − ${b} = ${n(a - b)}.` }; },
    { type: 'choix', q: 'Un virus mesure 100 nanomètres. Cela fait combien de mètres ?', choix: ['$10^{-7}$ m', '$10^{-9}$ m', '$10^{-11}$ m', '$10^{7}$ m'], bon: 0, aide: '$100 = 10^2$ et nano, c’est $10^{-9}$.', explique: '$10^2 \\times 10^{-9} = 10^{-7}$ m.' },
    { type: 'saisie', q: 'Une rumeur : 1 personne la raconte à 3 autres, qui la racontent chacune à 3 nouvelles, et ainsi de suite. Combien de **nouvelles** personnes l’apprennent à la 5e étape ?', bon: 243, aide: 'À la 2e étape : $3 \\times 3$.', explique: '$3^5 = 3 \\times 3 \\times 3 \\times 3 \\times 3 = 243$.' },
  ],
};
