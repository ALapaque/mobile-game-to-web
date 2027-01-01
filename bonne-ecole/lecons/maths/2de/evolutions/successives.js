import { tableau } from '../../../../js/schemas.js';
import { n, arr } from '../../_outils.js';
export default {
  but: 'Enchaîner des évolutions et revenir en arrière.',
  tuto: [
    { t: 'Proportion de proportion', texte: '60 % des élèves font du sport, et 25 % **d’entre eux** font de la natation.\n\n$0,60 \\times 0,25 = 0,15$ : **15 %** des élèves font de la natation.\n\nOn **multiplie**.',
      dit: 'Soixante pour cent font du sport. Parmi eux, vingt-cinq pour cent nagent. Un pourcentage de pourcentage, cela se multiplie. Zéro virgule six, fois zéro virgule vingt-cinq : quinze pour cent du total.' },
    { t: 'Le taux d’évolution', texte: 'De $V_1$ à $V_2$ :\n\n$t = \\frac{V_2 - V_1}{V_1}$\n\nDe 80 à 92 : $\\frac{92 - 80}{80} = 0,15$, soit **+ 15 %**.\n\nOn divise par la valeur de **départ**.',
      dit: 'Pour mesurer une évolution, prends la différence, et divise par la valeur de départ. Toujours le départ ! De quatre-vingts à quatre-vingt-douze : douze sur quatre-vingts, quinze pour cent de hausse.' },
    { t: 'Le coefficient multiplicateur', texte: '$CM = \\frac{V_2}{V_1} = 1 + t$\n\nDonc $t = CM - 1$.', schema: tableau([['Taux', 'CM'], ['+ 15 %', '1,15'], ['− 15 %', '0,85'], ['+ 150 %', '2,5'], ['− 0,8 %', '0,992']]),
      dit: 'Le coefficient multiplicateur, c’est un plus le taux. Plus quinze pour cent, un virgule quinze. Plus cent cinquante pour cent, deux virgule cinq ! Et pour retrouver le taux, enlève un.' },
    { t: 'Évolutions successives', texte: '+ 20 %, puis − 10 % :\n\n$1,2 \\times 0,9 = 1,08$\n\nÉvolution globale : **+ 8 %**, et pas + 10 %.\n\nLes coefficients se multiplient, les taux ne s’ajoutent **pas**.',
      dit: 'Plus vingt, puis moins dix. Dix de plus ? Non ! Multiplie les coefficients : un virgule deux, fois zéro virgule neuf, un virgule zéro huit. Huit pour cent de hausse. N’ajoute jamais des pourcentages qui se suivent.' },
    { t: 'Évolution réciproque', texte: 'Un prix a augmenté de 25 %. Quelle baisse le ramène au départ ?\n\n$\\frac{1}{1,25} = 0,8$ : une baisse de **20 %**.\n\nOn prend l’**inverse** du coefficient.',
      dit: 'Plus vingt-cinq pour cent. Pour revenir au point de départ, faut-il baisser de vingt-cinq ? Non. Prends l’inverse du coefficient : un divisé par un virgule vingt-cinq, zéro virgule huit. Une baisse de vingt pour cent suffit.' },
  ],
  retenir: ['$t = \\frac{V_2 - V_1}{V_1}$ et $CM = 1 + t$.', 'Successives : on **multiplie** les CM.', 'Réciproque : on prend l’**inverse** du CM.'],
  exos: [
    h => { const a = h.un([20, 40, 60, 80]), b = h.un([10, 25, 30, 50]); return { type: 'saisie', q: `${a} % des habitants ont un vélo. Parmi eux, ${b} % l’utilisent chaque jour. Quel pourcentage des habitants est-ce ?`, unite: '%', bon: arr(a * b / 100), aide: 'Un pourcentage de pourcentage.', explique: `${n(a / 100)} × ${n(b / 100)} = ${n(a * b / 10000)}.` }; },
    h => { const v = h.un([40, 50, 80, 200, 250]), t = h.signe() * h.un([10, 20, 30, 40]); return { type: 'saisie', q: `Une valeur passe de ${v} à ${n(v * (1 + t / 100))}. Quel est le taux d’évolution ?`, unite: '%', bon: t, aide: 'Différence divisée par la valeur de départ.', explique: `${n(v * t / 100)} ÷ ${v} = ${n(t / 100)}, soit ${t > 0 ? '+ ' : '− '}${Math.abs(t)} %.` }; },
    { type: 'paires', q: 'Relie chaque taux à son coefficient.', paires: [['+ 7 %', '1,07'], ['− 7 %', '0,93'], ['+ 70 %', '1,7'], ['− 70 %', '0,3'], ['+ 200 %', '3']], aide: '$1 + t$', explique: '+ 200 % : on ajoute deux fois la valeur, donc on triple.' },
    { type: 'saisie', q: 'Un prix augmente de 10 %, puis encore de 10 %. Quel est le taux **global** ?', unite: '%', bon: 21, aide: '$1,1 \\times 1,1$', explique: '$1,1^2 = 1,21$ : + 21 %.' },
    h => { const [a, b] = h.un([[20, -20], [50, -40], [30, -10], [-20, 10], [-50, 60], [40, -25]]), c = arr((1 + a / 100) * (1 + b / 100)), s = x => (x > 0 ? '+ ' : '− ') + Math.abs(x); return { type: 'saisie', q: `Un cours évolue de ${s(a)} %, puis de ${s(b)} %. Quel est le taux global ?`, unite: '%', bon: arr((c - 1) * 100), aide: 'Multiplie les coefficients, puis enlève 1.', explique: `${n(1 + a / 100)} × ${n(1 + b / 100)} = ${n(c)}, donc ${s(arr((c - 1) * 100))} %.` }; },
    { type: 'saisie', q: 'Une population a **doublé**. De quel pourcentage doit-elle baisser pour revenir au départ ?', unite: '%', bon: 50, aide: 'L’inverse de 2.', explique: '$\\frac{1}{2} = 0,5$ : une baisse de 50 %.' },
    { type: 'choix', q: 'Un prix a baissé de 20 %. Quelle hausse le ramène à sa valeur de départ ?', choix: ['+ 25 %', '+ 20 %', '+ 80 %', '+ 120 %'], bon: 0, aide: '$\\frac{1}{0,8}$', explique: '$1,25$ : + 25 %.' },
    { type: 'choix', q: '« Le taux est passé de 4 % à 6 %. » Quelle phrase est juste ?', choix: ['Il a gagné 2 points, soit + 50 %', 'Il a augmenté de 2 %', 'Il a augmenté de 6 %'], bon: 0, aide: 'Calcule le taux d’évolution de 4 à 6.', explique: '$\\frac{6 - 4}{4} = 0,5$. On parle de « points » pour l’écart entre deux pourcentages.' },
  ],
};
