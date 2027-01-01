import { droite, tableau } from '../../../../js/schemas.js';
import { n, arr } from '../../_outils.js';
export default {
  but: 'Lire et écrire un grand nombre ou un nombre décimal, et savoir ce que vaut chaque chiffre.',
  tuto: [
    { t: 'Un chiffre, une place', texte: 'Dans un nombre, un chiffre ne vaut pas toujours la même chose : tout dépend de sa **place**.\n\nDans 4 404, le premier 4 vaut 4 000, le deuxième 400 et le dernier seulement 4. Le 0 ne vaut rien, mais il **garde la place** des dizaines.',
      schema: tableau([['Milliers', 'Cent.', 'Diz.', 'Unités'], ['4', '4', '0', '4'], ['4 000', '400', '0', '4']]),
      dit: 'Dans un nombre, un chiffre ne vaut pas toujours la même chose. Tout dépend de sa place. Regarde quatre mille quatre cent quatre. Le premier quatre vaut quatre mille. Le deuxième vaut quatre cents. Le dernier vaut seulement quatre. Et le zéro ? Il ne vaut rien, mais il garde la place des dizaines.' },
    { t: 'Les grands nombres', texte: 'On découpe un grand nombre en **paquets de trois chiffres**, en partant de la droite : les unités, les mille, les millions, les milliards.\n\n3 052 700 se lit : trois **millions** cinquante-deux **mille** sept cents.',
      schema: tableau([['Millions', 'Mille', 'Unités'], ['3', '052', '700']]),
      dit: 'Pour lire un grand nombre, on le découpe en paquets de trois chiffres, en partant de la droite. Il y a le paquet des unités, celui des mille, celui des millions, puis celui des milliards. Ici, on lit : trois millions, cinquante-deux mille, sept cents.' },
    { t: 'Après la virgule', texte: 'On partage une unité en 10 : ce sont des **dixièmes**. On repartage chaque dixième en 10 : ce sont des **centièmes**. Puis viennent les **millièmes**.\n\n$2,35 = 2 + \\frac{3}{10} + \\frac{5}{100}$',
      schema: tableau([['Unités', 'Dixièmes', 'Centièmes'], ['2', '3', '5']]),
      dit: 'Et après la virgule ? On partage l’unité en dix parts égales. Chaque part est un dixième. On repartage un dixième en dix, et on obtient des centièmes. Puis viennent les millièmes. Deux virgule trente-cinq, c’est deux unités, trois dixièmes et cinq centièmes.' },
    { t: 'Un nombre, plusieurs écritures', texte: '3 dixièmes et 5 centièmes, cela fait aussi **35 centièmes**. Alors :\n\n$2,35 = \\frac{235}{100}$\n\nLe nombre de zéros en bas est le nombre de chiffres après la virgule.',
      schema: tableau([['Décimal', 'Fraction', 'En mots'], ['0,7', '$\\frac{7}{10}$', 'sept dixièmes'], ['0,07', '$\\frac{7}{100}$', 'sept centièmes'], ['1,204', '$\\frac{1204}{1000}$', '1 204 millièmes']]),
      dit: 'Un même nombre a plusieurs écritures. Trois dixièmes et cinq centièmes, cela fait trente-cinq centièmes. Donc deux virgule trente-cinq, c’est aussi deux cent trente-cinq centièmes. Une astuce : compte les zéros en bas de la fraction. C’est le nombre de chiffres après la virgule.' },
    { t: 'Sur une droite graduée', texte: 'Entre 1 et 2, on fait 10 petits pas : chaque pas vaut **0,1**.\n\nLe point est 4 pas après 1 : c’est ==1,4==.',
      schema: droite({ de: 1, a: 2, pas: .1, points: [[1.4, 'ici']], alt: 'Droite graduée de 1 à 2 par dixièmes, un point sur 1,4' }),
      dit: 'Les décimaux se rangent sur une droite. Entre un et deux, on fait dix petits pas. Chaque pas vaut un dixième. Notre point est quatre pas après le un. C’est donc un virgule quatre. À toi de jouer !' },
  ],
  retenir: ['La valeur d’un chiffre dépend de sa **place** : dans 5,38, le 3 vaut 3 dixièmes et le 8 vaut 8 centièmes.', 'On lit un grand nombre par **paquets de trois chiffres** : unités, mille, millions, milliards.', '$\\frac{7}{10} = 0,7$   $\\frac{7}{100} = 0,07$   $\\frac{7}{1000} = 0,007$'],
  exos: [
    { type: 'choix', q: 'Dans 7 384, que vaut le chiffre 3 ?', choix: ['300', '3', '30', '3 000'], bon: 0, aide: 'Compte les places à partir de la droite : unités, dizaines, centaines.', explique: 'Le 3 est à la place des centaines : il vaut 3 × 100 = 300.' },
    h => { const a = h.entier(2, 9), b = h.entier(11, 99); return { type: 'saisie', q: `Écris en chiffres : **${a} millions ${b} mille**.`, bon: a * 1e6 + b * 1000, aide: 'Il faut trois chiffres dans le paquet des mille, et trois dans celui des unités.', explique: `Le paquet des mille s’écrit 0${b}, celui des unités 000. On obtient ${n(a * 1e6 + b * 1000)}.` }; },
    { type: 'paires', q: 'Relie chaque fraction à son écriture décimale.', paires: [['$\\frac{6}{10}$', '0,6'], ['$\\frac{6}{100}$', '0,06'], ['$\\frac{66}{100}$', '0,66'], ['$\\frac{66}{10}$', '6,6']], aide: 'Le nombre de zéros en bas donne le nombre de chiffres après la virgule.', explique: 'Un zéro en bas : un chiffre après la virgule. Deux zéros : deux chiffres.' },
    h => { const k = h.entier(2, 9); return { type: 'place', q: `Touche le nombre ${n(3 + k / 10)}.`, droite: { de: 3, a: 4, pas: .1 }, bon: arr(3 + k / 10), aide: 'Chaque petit pas vaut un dixième.', explique: `On part de 3 et on avance de ${k} dixièmes.` }; },
    h => { const a = h.entier(1, 9), b = h.entier(1, 9), c = h.entier(1, 9); return { type: 'saisie', q: `Écris avec une virgule : $${a} + \\frac{${b}}{10} + \\frac{${c}}{100}$`, bon: arr(a + b / 10 + c / 100), aide: 'Place d’abord les unités, puis les dixièmes, puis les centièmes.', explique: `${a} unités, ${b} dixièmes, ${c} centièmes : ${a},${b}${c}.` }; },
    h => { const a = h.entier(2, 9), c = h.entier(1, 9); return { type: 'saisie', q: `Écris avec une virgule : **${a} unités et ${c} centièmes**.`, bon: arr(a + c / 100), aide: 'Il n’y a aucun dixième : sa place doit quand même être gardée.', explique: `Il n’y a pas de dixième, on écrit donc un 0 à sa place : ${a},0${c}.` }; },
    { type: 'choix', q: 'Combien y a-t-il de **dixièmes en tout** dans 4,7 ?', choix: ['47', '7', '4', '470'], bon: 0, aide: 'Dans une unité, il y a déjà 10 dixièmes.', explique: '4 unités font 40 dixièmes. Avec les 7 autres, cela fait 47 dixièmes : $4,7 = \\frac{47}{10}$.' },
    { type: 'choix', q: 'En 2024, une ville compte 1 030 506 habitants. Comment le lit-on ?', choix: ['un million trente mille cinq cent six', 'un million trois cent mille cinq cent six', 'un million trente mille cinquante-six', 'cent trois mille cinq cent six'], bon: 0, aide: 'Découpe : 1, puis 030, puis 506.', explique: '1 million, 030 mille donc trente mille, et 506.' },
    h => { const v = h.entier(1012, 9876); return { type: 'saisie', q: `Écris avec une virgule : $\\frac{${v}}{1000}$`, bon: v / 1000, aide: 'Trois zéros en bas : trois chiffres après la virgule.', explique: `${n(v)} millièmes : il faut trois chiffres après la virgule, donc ${n(v / 1000)}.` }; },
  ],
};
