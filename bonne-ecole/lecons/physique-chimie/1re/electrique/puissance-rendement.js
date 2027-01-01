import { n } from '../../_outils.js';
export default {
  but: 'Calculer une puissance, une énergie et un rendement.',
  tuto: [
    { t: 'Puissance et énergie', texte: '$P = U \\times I$ et $E = P \\times \\Delta t$\n\nP en **watts**, E en **joules** si $\\Delta t$ est en **secondes**.\n\n1 kWh = $3,6 \\times 10^{6}$ J.',
      dit: 'Deux formules que tu connais déjà. La puissance : tension fois intensité. L’énergie : puissance fois durée. Avec des secondes, on obtient des joules. Avec des kilowatts et des heures, des kilowattheures.' },
    { t: 'L’effet Joule', texte: 'Une résistance traversée par un courant **chauffe** : c’est l’**effet Joule**.\n\nComme $U = R \\times I$ :\n\n$P = R \\times I^2$\n\n==Intensité doublée, puissance multipliée par 4.==',
      dit: 'Une résistance parcourue par un courant chauffe. C’est utile dans un grille-pain, gênant dans un ordinateur. La puissance perdue est R fois I au carré. Attention au carré : si tu doubles l’intensité, la chaleur est multipliée par quatre ! C’est pour cela qu’on transporte l’électricité à haute tension : à puissance égale, le courant est plus faible, et les pertes aussi.' },
    { t: 'Le rendement', texte: '$η = \\frac{P_{utile}}{P_{reçue}}$, toujours **inférieur à 1**.\n\nUn convertisseur n’est jamais parfait : le reste est souvent dissipé par **effet Joule**.\n\nOn peut aussi le calculer avec les **énergies**.',
      dit: 'Un moteur, un chargeur, une lampe convertissent l’énergie, mais pas parfaitement. Le rendement est ce qui est utile, divisé par ce qui est reçu. C’est un nombre entre zéro et un, souvent donné en pour cent.' },
    { t: 'Un exemple', texte: 'Un moteur reçoit 12 V et 2,0 A. Il fournit 18 W de puissance mécanique.\n\n$P_{reçue} = 12 \\times 2,0 = 24 \\text{ W}$\n\n$η = \\frac{18}{24} = 0,75$, soit **75 %**.\n\nPertes : $24 - 18 = 6 \\text{ W}$.',
      dit: 'Un petit moteur. Il reçoit douze volts et deux ampères : vingt-quatre watts. Il en restitue dix-huit sous forme de mouvement. Dix-huit sur vingt-quatre : zéro virgule soixante-quinze. Son rendement est de soixante-quinze pour cent. Les six watts manquants le font chauffer. À toi !' },
  ],
  retenir: ['$P = U \\times I$ et $E = P \\times \\Delta t$', '**Effet Joule** : $P = R \\times I^2$', 'Rendement : $η = \\frac{P_{utile}}{P_{reçue}}$, moins de **100 %**.'],
  exos: [
    { type: 'paires', q: 'Effet Joule utile ou gênant ?', paires: [['grille-pain', 'utile'], ['processeur', 'gênant'], ['radiateur électrique', 'utile'], ['ligne électrique', 'gênant']], aide: 'Veut-on de la chaleur ?', explique: 'La chaleur est le but d’un grille-pain ou d’un radiateur, une perte ailleurs.' },
    h => { const R = h.un([10, 20, 50]), I = h.un([2, 3, 0.5]); return { type: 'saisie', q: `Quelle puissance dissipe une résistance de ${R} Ω traversée par ${n(I)} A ?`, unite: 'W', bon: n(R * I * I), aide: '$P = R \\times I^2$.', explique: `$${R} \\times ${n(I)}^2 = ${n(R * I * I)}$ W.` }; },
    { type: 'choix', q: 'L’intensité dans un fil est multipliée par 3. La puissance perdue par effet Joule est multipliée par :', choix: ['9', '3', '6', '27'], bon: 0, aide: 'I est au carré.', explique: '$3^2 = 9$.' },
    h => { const P = h.un([50, 200, 400]), r = h.un([0.8, 0.9, 0.25]); return { type: 'saisie', q: `Un appareil reçoit ${P} W et fournit ${n(P * r)} W utiles. Calcule son rendement en %.`, unite: '%', bon: r * 100, aide: 'Utile sur reçue.', explique: `$\\frac{${n(P * r)}}{${P}} = ${n(r)}$, soit ${n(r * 100)} %.` }; },
    h => { const U = h.un([5, 12, 20]), I = h.un([2, 3]), t = h.un([60, 100, 600]); return { type: 'saisie', q: `Un chargeur fournit ${U} V et ${I} A pendant ${t} s. Quelle énergie, en joules ?`, unite: 'J', bon: U * I * t, aide: 'Puissance, puis énergie.', explique: `$${U} \\times ${I} = ${U * I}$ W, puis $${U * I} \\times ${t} = ${n(U * I * t)}$ J.` }; },
    { type: 'choix', q: 'Pourquoi transporte-t-on l’électricité à 400 000 V ?', choix: ['Pour réduire l’intensité, donc les pertes par effet Joule', 'Pour aller plus vite', 'Pour augmenter l’intensité', 'Pour chauffer les câbles et éviter le gel'], bon: 0, aide: '$P = U \\times I$ : si U augmente, I...', explique: 'À puissance égale, tension 100 fois plus grande, intensité 100 fois plus petite, pertes 10 000 fois plus petites.' },
    { type: 'saisie', q: 'Une bouilloire de 2 000 W chauffe de l’eau pendant 200 s. L’eau reçoit 360 000 J. Calcule le rendement en %.', unite: '%', bon: 90, aide: 'Calcule l’énergie électrique reçue.', explique: '$2000 \\times 200 = 400 000$ J, puis $\\frac{360 000}{400 000} = 0,90$, soit 90 %.' },
    { type: 'choix', q: 'Un moteur de rendement 80 % entraîne une pompe de rendement 50 %. Rendement global :', choix: ['40 %', '130 %', '65 %', '30 %'], bon: 0, aide: 'La pompe ne reçoit que 80 % de l’énergie.', explique: '$0,80 \\times 0,50 = 0,40$ : on multiplie les rendements.' },
  ],
};
