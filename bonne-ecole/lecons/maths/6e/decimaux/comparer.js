import { droite, tableau } from '../../../../js/schemas.js';
import { n, arr } from '../../_outils.js';
export default {
  but: 'Comparer, ranger, encadrer et arrondir des nombres décimaux.',
  tuto: [
    { t: 'Le piège de la longueur', texte: 'Qui est le plus grand : 2,7 ou 2,15 ?\n\nBeaucoup répondent 2,15, parce que 15 est plus grand que 7. C’est **faux** ! Un nombre plus long n’est pas forcément plus grand.',
      schema: droite({ de: 2, a: 3, pas: .1, points: [[2.15, '2,15'], [2.7, '2,7']], alt: 'Sur la droite de 2 à 3, 2,15 est à gauche de 2,7' }),
      dit: 'Voici un piège célèbre. Qui est le plus grand : deux virgule sept, ou deux virgule quinze ? Beaucoup répondent deux virgule quinze, parce que quinze est plus grand que sept. C’est faux ! Regarde la droite. Un nombre plus long n’est pas forcément plus grand.' },
    { t: 'La méthode', texte: 'On compare **place par place**, de gauche à droite.\n\nLes unités d’abord : 2 et 2, égalité. Puis les dixièmes : 7 est plus grand que 1. C’est fini !\n\n$2,7 > 2,15$',
      schema: tableau([['', 'Unités', '10ᵉ', '100ᵉ'], ['2,7', '2', '==7==', '0'], ['2,15', '2', '==1==', '5']]),
      dit: 'La bonne méthode, c’est de comparer place par place, en partant de la gauche. Les unités d’abord : deux et deux, égalité. Ensuite les dixièmes : sept contre un. Sept gagne, c’est fini. Pas besoin de regarder plus loin.' },
    { t: 'Ajouter des zéros', texte: 'Une astuce : on peut écrire des zéros **à la fin**, après la virgule, sans changer le nombre.\n\n$2,7 = 2,70$\n\nOn compare alors 70 centièmes et 15 centièmes.\n\nAttention, $2,7$ et $2,07$ sont différents : là, le 0 a poussé le 7.',
      dit: 'Il existe une astuce. À la fin d’un nombre à virgule, on peut ajouter des zéros sans rien changer. Deux virgule sept, c’est deux virgule soixante-dix. On compare alors soixante-dix centièmes et quinze centièmes. Mais attention : le zéro doit être à la fin. Si tu le mets juste après la virgule, le nombre change.' },
    { t: 'Encadrer, intercaler', texte: 'Entre deux décimaux, il y a **toujours** de la place.\n\nEntre 3,4 et 3,5, on trouve 3,41 ou 3,45, et même 3,402.',
      schema: droite({ de: 3.4, a: 3.5, pas: .02, points: [[3.45, '3,45']], alt: 'La droite entre 3,4 et 3,5, graduée de deux en deux centièmes' }),
      dit: 'Entre deux nombres décimaux, il y a toujours de la place. Entre trois virgule quatre et trois virgule cinq, on croit qu’il n’y a rien. Mais zoome : on trouve trois virgule quarante et un, trois virgule quarante-cinq, et une infinité d’autres.' },
    { t: 'Arrondir', texte: 'Arrondir, c’est choisir le voisin **le plus proche**. On regarde le chiffre juste après :\n\n- de 0 à 4, on garde ;\n- de 5 à 9, on ajoute 1.\n\nÀ l’unité, 6,38 s’arrondit à 6. Au dixième, 6,38 s’arrondit à 6,4.',
      schema: droite({ de: 6, a: 7, pas: .1, points: [[6.38, '6,38']], alt: '6,38 est plus près de 6 que de 7, et plus près de 6,4 que de 6,3' }),
      dit: 'Arrondir, c’est choisir le voisin le plus proche. Regarde le chiffre juste après celui que tu gardes. De zéro à quatre, tu ne changes rien. De cinq à neuf, tu ajoutes un. Six virgule trente-huit, arrondi à l’unité, donne six. Arrondi au dixième, il donne six virgule quatre.' },
  ],
  retenir: ['On compare **place par place**, de gauche à droite : unités, dixièmes, centièmes…', 'Des zéros à la fin ne changent rien : $4,5 = 4,50$.', 'Pour arrondir, on regarde le chiffre suivant : 0 à 4 on garde, 5 à 9 on ajoute 1.'],
  exos: [
    h => { const a = h.entier(1, 9), d = h.entier(3, 9), c = h.entier(1, d - 1), e = h.entier(1, 9); return { type: 'choix', q: 'Quel est le plus grand nombre ?', choix: [`${a},${d}`, `${a},${c}${e}`, `${a},0${d}`], bon: 0, aide: 'Compare d’abord les dixièmes.', explique: `Les unités sont égales. Aux dixièmes, ${d} est plus grand que ${c} et que 0 : c’est ${a},${d}.` }; },
    { type: 'trous', q: 'Choisis le bon signe.', texte: '5,3 {>|<|=} 5,28\n\n0,9 {<|>|=} 1,1\n\n7,40 {=|<|>} 7,4', aide: 'Écris chaque nombre avec deux chiffres après la virgule.', explique: '5,30 dépasse 5,28. 0,9 n’atteint pas 1. Et le zéro final de 7,40 ne change rien.' },
    { type: 'ordre', q: 'Range du plus petit au plus grand.', bon: ['3,05', '3,4', '3,45', '3,5'], aide: 'Écris-les tous avec deux chiffres après la virgule.', explique: '3,05 puis 3,40 puis 3,45 puis 3,50.' },
    h => { const a = h.entier(2, 30), d = h.entier(1, 9); return { type: 'saisie', q: `Arrondis ${a},${d} à l’unité.`, bon: d >= 5 ? a + 1 : a, aide: 'Regarde le chiffre des dixièmes : 5 ou plus, on ajoute 1.', explique: `Le chiffre des dixièmes est ${d} : ${d >= 5 ? 'on ajoute 1' : 'on garde le chiffre des unités'}. On obtient ${d >= 5 ? a + 1 : a}.` }; },
    h => { const a = h.entier(1, 20), d = h.entier(1, 8), c = h.un([1, 2, 3, 4, 6, 7, 8, 9]), b = arr(a + (d + (c >= 5 ? 1 : 0)) / 10); return { type: 'saisie', q: `Arrondis ${a},${d}${c} au dixième.`, bon: b, aide: 'Garde un seul chiffre après la virgule, mais regarde le suivant avant.', explique: `Le chiffre des centièmes est ${c} : ${c >= 5 ? 'on ajoute 1 aux dixièmes' : 'les dixièmes ne changent pas'}. On obtient ${n(b)}.` }; },
    { type: 'choix', q: 'Quel nombre se trouve entre 4,6 et 4,7 ?', choix: ['4,63', '4,8', '4,06', 'Aucun'], bon: 0, aide: 'Écris 4,60 et 4,70.', explique: 'Entre 60 et 70 centièmes, il y a 63 centièmes : $4,60 < 4,63 < 4,70$.' },
    { type: 'ordre', q: 'Au saut en longueur, range ces résultats du **meilleur** au moins bon.', bon: ['3,9 m', '3,82 m', '3,8 m', '3,09 m'], aide: 'Le meilleur saut est le plus long. 3,9 m, c’est 3,90 m.', explique: '3,90 puis 3,82 puis 3,80 puis 3,09.' },
    { type: 'choix', q: 'Lina dit : « 8,12 est plus grand que 8,9 car 12 est plus grand que 9. » Que lui réponds-tu ?', choix: ['Non : 8,9 c’est 8,90, et 90 centièmes dépassent 12 centièmes', 'Oui, 12 est bien plus grand que 9', 'Non, ils sont égaux'], bon: 0, aide: 'Compare les dixièmes.', explique: 'Aux dixièmes, 9 est plus grand que 1. Donc $8,9 > 8,12$.' },
    { type: 'choix', q: 'Un nombre arrondi à l’unité donne 15. Lequel est-ce ?', choix: ['14,6', '15,7', '14,4', '15,5'], bon: 0, aide: 'Cherche le nombre dont 15 est l’entier le plus proche.', explique: '14,6 est plus près de 15 que de 14. 15,7 et 15,5 donnent 16, et 14,4 donne 14.' },
  ],
};
