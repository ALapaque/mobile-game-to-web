import { n, circuit, graphe } from '../../_outils.js';
const U = (R, pts = []) => graphe({ x: [0, 50, 10], y: [0, 10, 2], nx: 'I (mA)', ny: 'U (V)', courbes: [[[[0, 0], [Math.min(50, 10 / R * 1000), Math.min(10, R * .05)]]]], points: pts, alt: `Une droite qui passe par l’origine : U proportionnelle à I, résistance ${R} ohms` });
export default {
  but: 'Utiliser U = R × I et reconnaître une résistance sur un graphique.',
  tuto: [
    { t: 'Freiner le courant', texte: 'Une **résistance** est un dipôle qui **freine** le courant. Plus elle est grande, plus l’intensité est faible.\n\nElle se mesure en **ohms** ($\\Omega$) avec un **ohmmètre**, hors du circuit.',
      schema: circuit([['G'], ['R:R', 'L']], 'Une pile, une résistance R et une lampe en série'),
      dit: 'Une résistance est un petit composant qui freine le courant. Plus elle est grande, moins le courant passe. On s’en sert pour protéger une lampe ou une DEL. Elle se mesure en ohms, avec un ohmmètre, après l’avoir sortie du circuit.' },
    { t: 'La relation', texte: '$U = R \\times I$\n\n$U$ : tension aux bornes, en **volts**. $R$ : résistance, en **ohms**. $I$ : intensité, en ==ampères==.',
      dit: 'La loi d’Ohm s’écrit : U égale R fois I. La tension, en volts, est égale à la résistance, en ohms, multipliée par l’intensité, en ampères. Attention, l’intensité est souvent donnée en milliampères. Il faut la convertir !' },
    { t: 'Un exemple', texte: 'Une résistance de 220 Ω est traversée par 50 mA.\n\n50 mA = 0,05 A\n\n$U = R \\times I = 220 \\times 0,05 = 11 \\text{ V}$',
      dit: 'Un exemple. Une résistance de deux cent vingt ohms est traversée par cinquante milliampères. Je convertis : zéro virgule zéro cinq ampère. Puis je multiplie : deux cent vingt fois zéro virgule zéro cinq, égale onze volts.' },
    { t: 'Dans les autres sens', texte: 'On cherche $I$ : $I = \\frac{U}{R}$\n\nOn cherche $R$ : $R = \\frac{U}{I}$\n\nExemple : 6 V et 0,02 A donnent $R = \\frac{6}{0,02} = 300 \\text{ Ω}$.',
      dit: 'On peut retourner la relation. L’intensité, c’est la tension divisée par la résistance. Et la résistance, c’est la tension divisée par l’intensité. Six volts, divisés par zéro virgule zéro deux ampère : trois cents ohms.' },
    { t: 'La droite', texte: 'Si on trace $U$ en fonction de $I$ pour une résistance, on obtient une **droite qui passe par l’origine** : U et I sont **proportionnelles**.\n\nIci, à 40 mA on lit 8 V : $R = \\frac{8}{0,04} = 200 \\text{ Ω}$.',
      schema: U(200, [[40, 8, '']]),
      dit: 'Mesurons la tension pour plusieurs intensités, et traçons le graphique. On obtient une droite qui passe par l’origine. La tension et l’intensité sont proportionnelles, et la résistance est le coefficient. Pour une lampe, ce n’est pas une droite : elle ne suit pas la loi d’Ohm. À toi !' },
  ],
  retenir: ['$U = R \\times I$ : volts, ohms, **ampères**.', '$I = \\frac{U}{R}$ et $R = \\frac{U}{I}$', 'Le graphique de U en fonction de I est une **droite passant par l’origine**.'],
  exos: [
    { type: 'paires', q: 'Relie chaque grandeur à son unité.', paires: [['tension U', 'volt'], ['résistance R', 'ohm'], ['intensité I', 'ampère']], aide: 'Voltmètre, ohmmètre, ampèremètre.', explique: 'U en volts (V), R en ohms (Ω), I en ampères (A).' },
    h => { const R = h.un([10, 50, 100, 220, 470]), I = h.un([0.02, 0.1, 0.05]); return { type: 'saisie', q: `Une résistance de ${R} Ω est traversée par ${n(I)} A. Calcule la tension à ses bornes.`, unite: 'V', bon: n(R * I), aide: '$U = R \\times I$.', explique: `$U = ${R} \\times ${n(I)} = ${n(R * I)}$ V.` }; },
    h => { const R = h.un([100, 200, 300, 1000]), i = h.un([10, 20, 40]); return { type: 'saisie', q: `Une résistance de ${n(R)} Ω est traversée par ${i} **mA**. Calcule la tension à ses bornes.`, unite: 'V', bon: n(R * i / 1000), aide: `Convertis : ${i} mA = ${n(i / 1000)} A.`, explique: `$U = ${n(R)} \\times ${n(i / 1000)} = ${n(R * i / 1000)}$ V.` }; },
    { type: 'choix', q: 'On remplace une résistance par une plus grande, avec la même pile. L’intensité :', choix: ['diminue', 'augmente', 'ne change pas', 'devient nulle'], bon: 0, aide: '$I = \\frac{U}{R}$.', explique: 'R est au dénominateur : si R augmente, I diminue.' },
    h => { const R = h.un([50, 100, 200, 400]), I = h.un([0.02, 0.05, 0.1]); return { type: 'saisie', q: `On mesure ${n(R * I)} V aux bornes d’une résistance traversée par ${n(I)} A. Calcule R.`, unite: 'Ω', bon: R, aide: '$R = \\frac{U}{I}$.', explique: `$R = \\frac{${n(R * I)}}{${n(I)}} = ${R}$ Ω.` }; },
    h => { const R = h.un([100, 200]), I = h.un([20, 30, 40].filter(i => R * i / 1000 <= 10)); return { type: 'saisie', q: `Lis le graphique et calcule la résistance.`, schema: U(R, [[I, R * I / 1000, '']]), unite: 'Ω', bon: R, aide: `Au point marqué : ${I} mA = ${n(I / 1000)} A.`, explique: `À ${I} mA, on lit ${n(R * I / 1000)} V. $R = \\frac{${n(R * I / 1000)}}{${n(I / 1000)}} = ${R}$ Ω.` }; },
    { type: 'choix', q: 'Quel graphique de U en fonction de I correspond à une résistance ?', choix: ['Une droite qui passe par l’origine', 'Une droite horizontale', 'Une courbe', 'Une droite qui ne passe pas par l’origine'], bon: 0, aide: 'U et I sont proportionnelles.', explique: 'La proportionnalité se reconnaît à une droite passant par l’origine.' },
    { type: 'choix', q: 'Jade calcule : U = 100 × 30 = 3 000 V, pour 100 Ω et 30 mA. Quelle est son erreur ?', choix: ['Elle n’a pas converti les mA en A', 'Elle devait diviser', 'Elle a mal multiplié', 'Il n’y a pas d’erreur'], bon: 0, aide: 'La résistance aurait-elle résisté à 3 000 V ?', explique: '30 mA = 0,03 A, donc $U = 100 \\times 0,03 = 3$ V.' },
    h => { const u = h.un([2, 1.5, 3]), g = h.un([6, 9, 12]); return { type: 'saisie', q: `Une DEL a besoin de ${n(u)} V et de 0,02 A. On la branche sur ${g} V avec une résistance en série. Quelle valeur de R choisir ?`, unite: 'Ω', bon: Math.round((g - u) / .02), aide: 'Quelle tension la résistance doit-elle prendre ? (loi des mailles)', explique: `Tension de la résistance : $${g} - ${n(u)} = ${n(g - u)}$ V. $R = \\frac{${n(g - u)}}{0,02} = ${Math.round((g - u) / .02)}$ Ω.` }; },
  ],
};
