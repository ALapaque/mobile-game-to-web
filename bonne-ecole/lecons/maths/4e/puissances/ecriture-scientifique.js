import { tableau } from '../../../../js/schemas.js';
import { n, arr } from '../../_outils.js';
export default {
  but: 'Écrire les très grands et les très petits nombres.',
  tuto: [
    { t: 'Trop de zéros', texte: 'De la Terre au Soleil : 150 000 000 km.\n\nUn globule rouge : 0,000007 m.\n\nTous ces zéros, c’est pénible à lire. Les scientifiques ont une écriture plus courte.',
      dit: 'La Terre est à cent cinquante millions de kilomètres du Soleil. Et un globule rouge mesure sept millionièmes de mètre. Avec tous ces zéros, on se trompe vite. Il existe une écriture bien plus pratique.' },
    { t: 'La forme à connaître', texte: 'L’**écriture scientifique** : $a \\times 10^n$\n\navec $a$ entre 1 et 10 (10 exclu), donc **un seul chiffre non nul** avant la virgule.\n\n$150\\,000\\,000 = 1,5 \\times 10^8$',
      dit: 'On écrit un nombre entre un et dix, fois une puissance de dix. Avant la virgule, il y a un seul chiffre, et ce n’est pas zéro. Cent cinquante millions, c’est un virgule cinq fois dix puissance huit.' },
    { t: 'Trouver l’exposant', texte: 'On place la virgule après le premier chiffre non nul, et on compte les rangs.\n\n$4\\,200 = 4,2 \\times 10^3$ : grand nombre, exposant **positif**.\n\n$0,0007 = 7 \\times 10^{-4}$ : petit nombre, exposant **négatif**.',
      dit: 'Place la virgule juste après le premier chiffre qui n’est pas zéro. Puis compte de combien de rangs elle s’est déplacée. Si le nombre de départ est grand, l’exposant est positif. S’il est plus petit que un, l’exposant est négatif.' },
    { t: 'Comparer', texte: 'On regarde d’abord l’**exposant**. Puis, s’il est le même, le nombre devant.', schema: tableau([['Planète', 'Distance au Soleil'], ['Vénus', '$1,08 \\times 10^8$ km'], ['Mars', '$2,28 \\times 10^8$ km'], ['Jupiter', '$7,8 \\times 10^8$ km'], ['Saturne', '$1,4 \\times 10^9$ km']]),
      dit: 'Pour comparer, regarde d’abord l’exposant. Saturne a un exposant neuf : elle est la plus loin, même si un virgule quatre a l’air petit. Quand les exposants sont égaux, compare les nombres devant.' },
    { t: 'Multiplier', texte: 'On regroupe : les nombres ensemble, les puissances de 10 ensemble.\n\n$(3 \\times 10^4) \\times (2 \\times 10^5) = 6 \\times 10^9$',
      dit: 'Pour multiplier, fais deux paquets. Les nombres : trois fois deux, six. Les puissances de dix : quatre plus cinq, neuf. Résultat : six fois dix puissance neuf. Six milliards, calculés de tête !' },
  ],
  retenir: ['Écriture scientifique : $a \\times 10^n$, avec **un seul chiffre non nul** avant la virgule.', 'Exposant **positif** pour un grand nombre, **négatif** pour un nombre plus petit que 1.'],
  exos: [
    { type: 'choix', q: 'Laquelle est une écriture **scientifique** ?', choix: ['$3,7 \\times 10^5$', '$37 \\times 10^4$', '$0,37 \\times 10^6$', '$370\\,000$'], bon: 0, aide: 'Un seul chiffre non nul avant la virgule.', explique: 'Ces quatre nombres sont égaux, mais seul 3,7 est entre 1 et 10.' },
    h => { const a = h.entier(11, 99) / 10, e = h.entier(3, 7); return { type: 'saisie', q: `$${n(arr(a * 10 ** e))} = ${n(a)} \\times 10^?$ Quel est l’exposant ?`, bon: e, aide: 'De combien de rangs la virgule se déplace-t-elle ?', explique: `La virgule avance de ${e} rangs.` }; },
    h => { const a = h.entier(2, 9), e = h.entier(2, 6); return { type: 'saisie', q: `$${n(arr(a * 10 ** -e))} = ${a} \\times 10^?$ Quel est l’exposant ?`, bon: -e, aide: 'Le nombre est plus petit que 1.', explique: `Le ${a} est au rang ${e} après la virgule : exposant −${e}.` }; },
    { type: 'ordre', q: 'Range du plus petit au plus grand.', bon: ['$5 \\times 10^{-3}$', '$8 \\times 10^{-2}$', '$1,2 \\times 10^4$', '$9 \\times 10^4$', '$1,1 \\times 10^5$'], aide: 'L’exposant d’abord.', explique: 'On compare les exposants, puis les nombres devant.' },
    h => { const a = h.entier(11, 99) / 10, e = h.entier(2, 5); return { type: 'saisie', q: `Écris $${n(a)} \\times 10^${e}$ sans puissance.`, bon: arr(a * 10 ** e), aide: `La virgule avance de ${e} rangs vers la droite.`, explique: `C’est ${n(arr(a * 10 ** e))}.` }; },
    { type: 'choix', q: 'Écris $52 \\times 10^6$ en écriture scientifique.', choix: ['$5,2 \\times 10^7$', '$5,2 \\times 10^5$', '$5,2 \\times 10^6$', '$0,52 \\times 10^8$'], bon: 0, aide: '$52 = 5,2 \\times 10$', explique: '$5,2 \\times 10 \\times 10^6 = 5,2 \\times 10^7$.' },
    { type: 'choix', q: 'Calcule $(4 \\times 10^5) \\times (5 \\times 10^{-2})$.', choix: ['$2 \\times 10^4$', '$20 \\times 10^{-10}$', '$9 \\times 10^3$', '$2 \\times 10^3$'], bon: 0, aide: '$4 \\times 5$ d’un côté, les puissances de l’autre.', explique: '$20 \\times 10^3 = 2 \\times 10^4$.' },
    { type: 'saisie', q: 'La lumière parcourt environ $3 \\times 10^8$ mètres par seconde. En 500 secondes, elle arrive du Soleil. À quelle distance est-il, en **milliards de mètres** ?', bon: 150, unite: 'milliards', aide: '$500 \\times 3 \\times 10^8$, et un milliard vaut $10^9$.', explique: '$1\\,500 \\times 10^8 = 150 \\times 10^9$ mètres, soit 150 millions de kilomètres.' },
  ],
};
