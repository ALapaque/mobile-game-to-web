import { tableau } from '../../../../js/schemas.js';
import { enBarre, n } from '../../_outils.js';
export default {
  but: 'Appliquer et calculer un pourcentage, une échelle ou un ratio.',
  tuto: [
    { t: 'Appliquer un pourcentage', texte: 'Un pull coûte 40 €, soldé à −30 %.\n\nLa **réduction** : $\\frac{30}{100} \\times 40 = 12$ €.\n\nLe **nouveau prix** : $40 - 12 = 28$ €.\n\nPlus vite : il reste 70 %, et $0,70 \\times 40 = 28$ €.', schema: enBarre([['', [[70, '70 % : 28 €'], [30, '12 €', 'rose']]]], 'Une barre : 70 % à payer, 30 % de réduction'),
      dit: 'Un pull à quarante euros est soldé à moins trente pour cent. La réduction, c’est trente pour cent de quarante : douze euros. Attention, ce n’est pas le prix ! Le prix, c’est ce qui reste : vingt-huit euros. Encore plus rapide : il reste soixante-dix pour cent à payer.' },
    { t: 'Calculer un pourcentage', texte: 'Dans un yaourt de 125 g, il y a 15 g de sucre. Quel pourcentage ?\n\n$\\frac{15}{125} = 0,12 = \\frac{12}{100}$, soit ==12 %==.', schema: tableau([['Sucre (g)', '15', '?'], ['Yaourt (g)', '125', '100']]),
      dit: 'Dans l’autre sens : quinze grammes de sucre pour cent vingt-cinq grammes de yaourt, cela fait quel pourcentage ? On divise la partie par le tout. Zéro virgule douze, c’est douze centièmes, donc douze pour cent.' },
    { t: 'L’échelle', texte: '$\\text{échelle} = \\frac{\\text{longueur sur le plan}}{\\text{longueur réelle}}$, dans la **même unité**.\n\nUn terrain de 50 m est dessiné avec 10 cm : $\\frac{10}{5000} = \\frac{1}{500}$.',
      dit: 'Une échelle, c’est aussi un coefficient de proportionnalité. On divise la longueur du plan par la longueur réelle, dans la même unité. Un terrain de cinquante mètres, c’est cinq mille centimètres. S’il mesure dix centimètres sur le plan, l’échelle est d’un cinq centième.' },
    { t: 'Le ratio', texte: 'Pour une vinaigrette, on mélange huile et vinaigre dans le **ratio 3 : 1**. Pour 3 cuillères d’huile, 1 de vinaigre : il y a **4 parts** en tout.\n\nPour 200 mL : une part fait $200 \\div 4 = 50$ mL. Donc 150 mL d’huile et 50 mL de vinaigre.', schema: enBarre([['', [[1, 'huile'], [1, 'huile'], [1, 'huile'], [1, 'vin.', 'jaune']]]], 'Trois parts d’huile et une part de vinaigre'),
      dit: 'Un mot nouveau : le ratio. Dans une vinaigrette, trois pour un, cela veut dire trois parts d’huile pour une part de vinaigre. Combien de parts en tout ? Quatre ! Deux cents millilitres, divisés par quatre, cinquante millilitres par part. Donc cent cinquante d’huile, et cinquante de vinaigre.' },
  ],
  retenir: ['Prendre $p\\,\\%$ de $N$ : $\\frac{p}{100} \\times N$.', 'Trouver un pourcentage : $\\frac{\\text{partie}}{\\text{tout}}$, écrit sur 100.', 'Ratio $a : b$ : il y a **$a + b$ parts** en tout.'],
  exos: [
    h => { const p = h.un([10, 20, 25, 40, 50]), a = h.entier(2, 12) * 20, r = a * p / 100; return { type: 'saisie', q: `Un blouson coûte ${a} €. On le solde à −${p} %. Quel est son **nouveau prix** ?`, unite: '€', bon: a - r, aide: 'Calcule la réduction, puis enlève-la.', explique: `Réduction : ${r} €. Nouveau prix : ${a} − ${r} = ${a - r} €.` }; },
    h => { const t = h.un([20, 40, 50, 80, 200]), p = h.un([5, 10, 15, 30, 35, 45]), e = t * p / 100; return { type: 'saisie', q: `${n(e)} kg sur ${t} kg, cela représente quel **pourcentage** ?`, unite: '%', bon: p, aide: 'La partie divisée par le tout.', explique: `${n(e)} ÷ ${t} = ${n(p / 100)}, soit ${p} %.` }; },
    { type: 'choix', q: 'On partage 60 € entre Ali et Bea dans le ratio 2 : 3. Combien reçoit Ali ?', choix: ['24 €', '20 €', '36 €', '30 €'], bon: 0, aide: 'Combien de parts en tout ?', explique: '5 parts de 12 €. Ali en a 2 : 24 €. Bea en a 3 : 36 €.' },
    { type: 'paires', q: 'Payer après une réduction, c’est multiplier par… Relie.', paires: [['−10 %', '0,9'], ['−25 %', '0,75'], ['−50 %', '0,5'], ['−80 %', '0,2']], aide: 'Que reste-t-il à payer ?', explique: 'Il reste 90 %, 75 %, 50 % et 20 %.' },
    h => { const k = h.entier(2, 9); return { type: 'saisie', q: `Du béton se fait avec ciment, sable et gravier dans le ratio 1 : 2 : 3. Pour ${6 * k} seaux en tout, combien faut-il de seaux de **gravier** ?`, unite: 'seaux', bon: 3 * k, aide: 'Il y a 1 + 2 + 3 parts.', explique: `6 parts pour ${6 * k} seaux : une part vaut ${k}. Le gravier : 3 × ${k} = ${3 * k}.` }; },
    { type: 'choix', q: 'Une voiture de 4 m mesure 10 cm en miniature. Quelle est l’échelle ?', choix: ['1/40', '1/4', '1/400', '10/4'], bon: 0, aide: 'Mets tout en centimètres.', explique: '4 m = 400 cm, et $\\frac{10}{400} = \\frac{1}{40}$.' },
    { type: 'choix', q: 'Un prix augmente de 10 %, puis baisse de 10 %. À la fin, il est…', choix: ['un peu plus bas qu’au départ', 'le même qu’au départ', 'un peu plus haut qu’au départ'], bon: 0, aide: 'Essaie avec 100 €.', explique: '100 € devient 110 €. Puis on enlève 10 % de 110, soit 11 € : il reste 99 €.' },
    { type: 'saisie', q: 'Après une réduction de 20 %, un jeu coûte 32 €. Quel était son prix **avant** ?', unite: '€', bon: 40, aide: '32 €, c’est 80 % du prix de départ.', explique: '32 ÷ 0,8 = 40 €. Vérifions : 20 % de 40 font 8, et 40 − 8 = 32.' },
  ],
};
