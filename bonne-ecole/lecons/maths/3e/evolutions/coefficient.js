import { tableau } from '../../../../js/schemas.js';
import { n, arr, eur } from '../../_outils.js';
export default {
  but: 'Augmenter ou diminuer d’un pourcentage avec une seule multiplication.',
  tuto: [
    { t: 'Une seule opération', texte: 'Un vélo à 200 € **augmente** de 15 %.\n\nIl coûte alors 100 % + 15 % = **115 %** du prix de départ :\n\n$200 \\times 1,15 = 230$ €', schema: tableau([['Avant', 'Après'], ['100 %', '115 %'], ['200 €', '230 €']]),
      dit: 'Un prix augmente de quinze pour cent. On pourrait calculer quinze pour cent, puis ajouter. Plus rapide : le nouveau prix, c’est cent quinze pour cent de l’ancien. Donc je multiplie par un virgule quinze. Une seule opération !' },
    { t: 'Pour une baisse', texte: 'Un manteau à 80 € **baisse** de 30 %.\n\nIl reste 100 % − 30 % = **70 %** :\n\n$80 \\times 0,70 = 56$ €',
      dit: 'Et pendant les soldes ? Moins trente pour cent, il reste soixante-dix pour cent à payer. Je multiplie par zéro virgule sept. Cinquante-six euros. Pense à ce qui reste, pas à ce qui part.' },
    { t: 'Le coefficient multiplicateur', texte: 'Augmenter de $t$ % : multiplier par $1 + \\frac{t}{100}$.\n\nDiminuer de $t$ % : multiplier par $1 - \\frac{t}{100}$.', schema: tableau([['Évolution', 'Coefficient'], ['+ 20 %', '1,2'], ['+ 5 %', '1,05'], ['− 10 %', '0,9'], ['− 2 %', '0,98']]),
      dit: 'Ce nombre s’appelle le coefficient multiplicateur. Plus grand que un, ça augmente. Plus petit que un, ça diminue. Attention à plus cinq pour cent : c’est un virgule zéro cinq, et pas un virgule cinq !' },
    { t: 'Retrouver le prix de départ', texte: 'Après 20 % de baisse, un jeu coûte 36 €. Quel était son prix ?\n\n$? \\times 0,8 = 36$, donc $36 \\div 0,8 = 45$ €.\n\nOn **divise**. Surtout, on n’ajoute pas 20 % à 36 !',
      dit: 'Le piège : après vingt pour cent de baisse, le prix est trente-six euros. Pour remonter, n’ajoute pas vingt pour cent ! Divise par zéro virgule huit. Quarante-cinq euros. Vérifie : quarante-cinq fois zéro virgule huit, trente-six.' },
    { t: 'Deux évolutions de suite', texte: '+ 10 % puis − 10 % : on revient au départ ?\n\n$1,1 \\times 0,9 = 0,99$\n\nNon : on a **perdu 1 %**. Les coefficients se **multiplient**.',
      dit: 'Plus dix pour cent, puis moins dix pour cent. On revient au même prix ? Eh non ! Un virgule un, fois zéro virgule neuf, zéro virgule quatre-vingt-dix-neuf. On a perdu un pour cent, car la baisse porte sur un prix plus élevé.' },
  ],
  retenir: ['+ 15 % : $\\times 1,15$. − 15 % : $\\times 0,85$.', 'Pour retrouver la valeur de départ : on **divise**.', 'Évolutions successives : on **multiplie** les coefficients.'],
  exos: [
    { type: 'paires', q: 'Relie chaque évolution à son coefficient.', paires: [['+ 30 %', '1,3'], ['− 30 %', '0,7'], ['+ 3 %', '1,03'], ['− 3 %', '0,97'], ['+ 100 %', '2']], aide: 'Pars de 100 %.', explique: '100 + 3 = 103 %, soit 1,03.' },
    h => { const t = h.un([5, 10, 15, 20, 25, 40]), p = h.entier(15, 40) * 20; return { type: 'saisie', q: `Un loyer de ${p} € augmente de ${t} %. Quel est le nouveau loyer ?`, unite: '€', bon: arr(p * (1 + t / 100)), aide: `Multiplie par ${n(1 + t / 100)}.`, explique: `${p} × ${n(1 + t / 100)} = ${n(p * (1 + t / 100))} €.` }; },
    h => { const t = h.un([5, 10, 20, 25, 30, 40]), p = h.entier(2, 12) * 20; return { type: 'saisie', q: `Un article à ${p} € est soldé à − ${t} %. Combien paie-t-on ?`, unite: '€', bon: arr(p * (1 - t / 100)), aide: `Il reste ${100 - t} % à payer.`, explique: `${p} × ${n(1 - t / 100)} = ${n(p * (1 - t / 100))} €.` }; },
    { type: 'choix', q: 'On multiplie un prix par 1,08. Il a…', choix: ['augmenté de 8 %', 'augmenté de 80 %', 'augmenté de 108 %', 'baissé de 8 %'], bon: 0, aide: '1,08 = 108 %', explique: '108 % − 100 % = 8 %.' },
    { type: 'choix', q: 'Le coefficient est 0,65. Quelle est l’évolution ?', choix: ['une baisse de 35 %', 'une baisse de 65 %', 'une hausse de 65 %', 'une hausse de 35 %'], bon: 0, aide: 'Il reste 65 %.', explique: '100 − 65 = 35 % de baisse.' },
    h => { const t = h.un([10, 20, 25, 40, 50]), p = h.entier(2, 9) * 20, q = arr(p * (1 - t / 100)); return { type: 'saisie', q: `Après une baisse de ${t} %, un objet coûte ${eur(q)}. Quel était son prix **avant** ?`, unite: '€', bon: p, aide: `Divise par ${n(1 - t / 100)}.`, explique: `${n(q)} ÷ ${n(1 - t / 100)} = ${p} €.` }; },
    { type: 'choix', q: 'Un prix augmente de 50 %, puis baisse de 50 %. Au final, il a…', choix: ['baissé de 25 %', 'retrouvé sa valeur', 'augmenté de 25 %', 'baissé de 50 %'], bon: 0, aide: '$1,5 \\times 0,5$', explique: '$0,75$ : il reste 75 % du prix de départ.' },
    { type: 'saisie', q: 'Une population passe de 4 000 à 4 600 habitants. De quel **pourcentage** a-t-elle augmenté ?', unite: '%', bon: 15, aide: '4 600 ÷ 4 000 = ?', explique: 'Le coefficient est 1,15 : + 15 %.' },
    { type: 'saisie', q: 'Un prix de 100 € augmente de 20 % deux années de suite. Quel est le prix final ?', unite: '€', bon: 144, aide: '$1,2 \\times 1,2$', explique: '100 × 1,2 × 1,2 = 144 €, soit + 44 % et pas + 40 %.' },
  ],
};
