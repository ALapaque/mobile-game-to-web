import { tableau } from '../../../../js/schemas.js';
import { molecule } from '../../_outils.js';
const eau = molecule([['O', 150, 60, [-130, -50]], ['H', 100, 100], ['H', 200, 100]], [[0, 1], [0, 2]], 'Eau : un oxygène avec deux doublets non liants, lié à deux hydrogènes');
const co2 = molecule([['O', 80, 70, [-130, 130]], ['C', 150, 70], ['O', 220, 70, [-50, 50]]], [[0, 1, 2], [1, 2, 2]], 'Dioxyde de carbone : un carbone doublement lié à deux oxygènes');
export default {
  but: 'Comprendre et exploiter le schéma de Lewis d’une molécule.',
  tuto: [
    { t: 'Partager pour être stable', texte: 'Un atome peut atteindre la stabilité d’un gaz noble en **partageant** des électrons.\n\nUne **liaison covalente** est un **doublet** d’électrons mis en commun par deux atomes. On la dessine par un **trait**.',
      dit: 'Pour ressembler à un gaz noble, un atome peut aussi partager ses électrons avec un voisin. Deux électrons mis en commun forment une liaison covalente. On la dessine par un trait entre les deux atomes.' },
    { t: 'Doublets liants et non liants', texte: 'Les électrons de valence qui ne servent pas aux liaisons restent sur l’atome : ce sont les doublets **non liants**, un trait ==posé sur l’atome==.',
      schema: eau,
      dit: 'Voici l’eau. Deux traits entre l’oxygène et les hydrogènes : deux doublets liants. Et deux petits traits posés sur l’oxygène : deux doublets non liants. Ils appartiennent à l’oxygène seul.' },
    { t: 'Combien de liaisons ?', texte: 'Chaque atome forme assez de liaisons pour s’entourer de **4 doublets**, soit 8 électrons. L’hydrogène se contente de **1 doublet**, soit 2 électrons.',
      schema: tableau([['Atome', 'Valence', 'Liaisons', 'Non liants'], ['H', '1', '1', '0'], ['C', '4', '4', '0'], ['N', '5', '3', '1'], ['O', '6', '2', '2'], ['Cl', '7', '1', '3']]),
      dit: 'Combien de liaisons fait chaque atome ? Juste ce qu’il lui faut pour être entouré de huit électrons, c’est-à-dire quatre doublets. Le carbone : quatre liaisons. L’azote : trois. L’oxygène : deux. Le chlore : une. Et l’hydrogène, qui imite l’hélium : une seule.' },
    { t: 'Des liaisons doubles ou triples', texte: 'Deux atomes peuvent partager **2** ou **3** doublets : liaison **double** ou **triple**.\n\nDans $\\ch{CO2}$, le carbone a bien 4 liaisons : deux doubles.',
      schema: co2,
      dit: 'Parfois, deux atomes partagent deux doublets : c’est une liaison double. Ou trois : une liaison triple, comme dans le diazote. Dans le dioxyde de carbone, comptons autour du carbone : deux liaisons doubles, donc quatre traits. C’est juste !' },
    { t: 'Vérifier un schéma', texte: 'Pour chaque atome, compte les traits autour de lui (liants et non liants) :\n\n**4 doublets** pour C, N, O, Cl ; **1 doublet** pour H.\n\n**Énergie de liaison** : l’énergie qu’il faut fournir pour la rompre. Plus elle est grande, plus la liaison est solide.',
      dit: 'Pour vérifier un schéma de Lewis, regarde chaque atome, et compte les traits qui l’entourent. Il en faut quatre, sauf pour l’hydrogène : un seul. Enfin, rompre une liaison demande de l’énergie. C’est l’énergie de liaison. Plus elle est grande, plus la liaison est solide. À toi !' },
  ],
  retenir: ['**Liaison covalente** : un doublet d’électrons partagé.', 'Liaisons : **H 1, O 2, N 3, C 4**.', 'Chaque atome s’entoure de **4 doublets** (8 électrons), sauf H : **1 doublet**.', 'Un **doublet non liant** reste sur un seul atome.'],
  exos: [
    { type: 'paires', q: 'Combien de liaisons forme chaque atome ?', paires: [['hydrogène', '1'], ['oxygène', '2'], ['azote', '3'], ['carbone', '4']], aide: 'Pense aux mots HONC : 1, 2, 3, 4.', explique: 'H, O, N, C : 1, 2, 3, 4 liaisons.' },
    { type: 'saisie', q: 'Combien de doublets non liants porte l’azote dans l’ammoniac ?', schema: molecule([['N', 150, 60, [-90]], ['H', 95, 75], ['H', 205, 75], ['H', 150, 115]], [[0, 1], [0, 2], [0, 3]], 'Ammoniac : un azote lié à trois hydrogènes, avec un doublet posé au-dessus'), bon: 1, aide: 'Cherche le trait posé sur N.', explique: 'Trois doublets liants et un doublet non liant : quatre en tout.' },
    { type: 'choix', q: 'Un doublet liant contient :', choix: ['2 électrons', '1 électron', '4 électrons', '8 électrons'], bon: 0, aide: 'Un doublet, comme « double ».', explique: 'Un doublet est toujours formé de deux électrons.' },
    { type: 'choix', q: 'Quel schéma de Lewis du dihydrogène est correct ?', choix: ['Un trait entre les deux H', 'Deux traits entre les deux H', 'Un trait entre les H et un doublet sur chacun', 'Aucun trait'], bon: 0, aide: 'H a un seul électron de valence.', explique: 'Chaque H partage son unique électron : un seul doublet liant.' },
    { type: 'choix', q: 'Dans ce schéma du méthanal, quelle erreur vois-tu ?', schema: molecule([['C', 150, 75], ['O', 150, 25, [180, 0]], ['H', 100, 115], ['H', 200, 115]], [[0, 1, 1], [0, 2], [0, 3]], 'Un carbone lié par une liaison simple à un oxygène et à deux hydrogènes'), choix: ['Il manque une liaison entre C et O', 'Il manque un H', 'L’oxygène a trop de doublets', 'Il n’y a pas d’erreur'], bon: 0, aide: 'Compte les doublets autour de C.', explique: 'Le carbone n’a que 3 liaisons. Il faut une liaison **double** entre C et O.' },
    { type: 'saisie', q: 'Le diazote $\\ch{N2}$ : chaque azote forme 3 liaisons. Combien de doublets sont partagés entre les deux atomes ?', bon: 3, aide: 'Il n’y a qu’un seul voisin.', explique: 'Une liaison triple, et un doublet non liant sur chaque azote.' },
    { type: 'choix', q: 'Combien d’électrons de valence au total dans une molécule d’eau ?', choix: ['8', '10', '6', '4'], bon: 0, aide: 'O en apporte 6, chaque H en apporte 1.', explique: '$6 + 1 + 1 = 8$ électrons, soit 4 doublets : 2 liants et 2 non liants.' },
    { type: 'choix', q: 'Énergies de liaison : H-H 436, O=O 498, N≡N 945 (en kJ/mol). La plus difficile à rompre est :', choix: ['N≡N', 'H-H', 'O=O', 'Elles se valent'], bon: 0, aide: 'Plus l’énergie est grande...', explique: 'Il faut 945 kJ/mol pour rompre la triple liaison du diazote : il réagit très peu.' },
    { type: 'choix', q: 'L’éthène a pour formule $\\ch{C2H4}$. Entre les deux carbones, la liaison est :', choix: ['double', 'simple', 'triple', 'absente'], bon: 0, aide: 'Chaque C est lié à 2 H. Combien de liaisons lui reste-t-il ?', explique: '$4 - 2 = 2$ : chaque carbone forme deux liaisons avec l’autre.' },
  ],
};
