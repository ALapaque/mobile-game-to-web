import { tableau } from '../../../../js/schemas.js';
import { n, circuit, graphe } from '../../_outils.js';
const ctn = graphe({ x: [0, 60, 10], y: [0, 30, 5], nx: 'température (°C)', ny: 'R (kΩ)', courbes: [[t => 28 * Math.exp(-t / 25)]], alt: 'La résistance diminue quand la température augmente' });
export default {
  but: 'Comprendre et étalonner un capteur électrique.',
  tuto: [
    { t: 'Traduire en électricité', texte: 'Un **capteur** transforme une grandeur physique (température, lumière, pression) en une **grandeur électrique** (tension, résistance).\n\nUn téléphone en contient plus de dix !',
      dit: 'Ton téléphone sait dans quel sens tu le tiens, s’il fait sombre, et combien de pas tu as faits. Grâce à des capteurs ! Un capteur transforme une grandeur physique, comme la température ou la lumière, en une grandeur électrique que l’on sait mesurer.' },
    { t: 'Capteurs résistifs', texte: 'La **résistance** de certains dipôles varie.',
      schema: tableau([['Capteur', 'Sensible à'], ['thermistance', 'la température'], ['photorésistance', 'la lumière'], ['jauge de contrainte', 'la déformation'], ['capteur à effet Hall', 'le champ magnétique']]),
      dit: 'Certains capteurs sont des résistances qui varient. La thermistance est sensible à la température. La photorésistance, à la lumière : c’est elle qui allume les lampadaires le soir. La jauge de contrainte se déforme : on la trouve dans les balances.' },
    { t: 'Étalonner', texte: 'Pour s’en servir, il faut une **courbe d’étalonnage** : on mesure R pour des températures **connues**.\n\nEnsuite, on lit la température à partir de R.',
      schema: ctn,
      dit: 'Mais comment passer de la résistance à la température ? On étalonne le capteur. On le plonge dans de l’eau à des températures connues, et on note la résistance. On trace la courbe. Ensuite, pour une résistance mesurée, on lit la température. Celle-ci diminue quand il fait chaud.' },
    { t: 'Dans un circuit', texte: 'On place le capteur en **série** avec une résistance fixe, sur une tension constante. Quand sa résistance change, l’intensité change, et donc la **tension** à ses bornes.\n\nUn **microcontrôleur** (Arduino, micro:bit) lit cette tension et agit.',
      schema: circuit([['G:5 V'], ['R:fixe', 'R:capteur']], 'Un générateur de 5 V, une résistance fixe et un capteur en série'),
      dit: 'Dans un montage, on place le capteur en série avec une résistance fixe. Quand la résistance du capteur change, les tensions se partagent autrement. Un microcontrôleur, comme une carte Arduino, lit cette tension, la convertit en température, et décide par exemple d’allumer un ventilateur. À toi !' },
  ],
  retenir: ['Un **capteur** convertit une grandeur physique en grandeur **électrique**.', 'On l’utilise grâce à une **courbe d’étalonnage**.', 'Un **microcontrôleur** lit la tension et commande un appareil.'],
  exos: [
    { type: 'paires', q: 'À quoi chaque capteur est-il sensible ?', paires: [['thermistance', 'température'], ['photorésistance', 'lumière'], ['microphone', 'son'], ['jauge de contrainte', 'déformation']], aide: 'Photo : lumière. Thermo : chaleur.', explique: 'Chaque capteur répond à une grandeur physique.' },
    { type: 'choix', q: 'Quand la température monte, la résistance de ce capteur :', schema: ctn, choix: ['diminue', 'augmente', 'ne change pas'], bon: 0, aide: 'Suis la courbe de gauche à droite.', explique: 'La courbe descend : c’est une thermistance de type CTN (coefficient de température négatif).' },
    { type: 'ordre', q: 'Range les étapes de l’étalonnage puis de la mesure.', bon: ['températures connues', 'mesure de R', 'tracé de la courbe', 'lecture d’une température inconnue'], aide: 'Il faut la courbe avant de lire.', explique: 'On construit la courbe avec des valeurs connues, puis on l’utilise.' },
    { type: 'choix', q: 'Un capteur de pression donne $U = 0,5 \\times p$, avec U en volts et p en bars. On mesure 1,5 V. La pression est :', choix: ['3 bar', '0,75 bar', '1,5 bar', '2 bar'], bon: 0, aide: '$p = \\frac{U}{0,5}$.', explique: '$p = \\frac{1,5}{0,5} = 3$ bar.' },
    h => { const R = h.un([1000, 4000, 9000]), I = 5 / (R + 1000), U = R * I; return { type: 'saisie', q: `Un capteur de résistance ${n(R)} Ω est en série avec 1 000 Ω, sous 5 V. L’intensité vaut ${n(I * 1000)} mA. Calcule la tension aux bornes du capteur.`, unite: 'V', bon: n(U), aide: 'Loi d’Ohm avec des ampères.', explique: `$U = ${n(R)} \\times ${n(I, 6)} = ${n(U)}$ V.` }; },
    { type: 'choix', q: 'Un lampadaire doit s’allumer quand il fait sombre. Quel capteur ?', choix: ['Une photorésistance', 'Une thermistance', 'Un microphone', 'Une jauge de contrainte'], bon: 0, aide: 'Quelle grandeur change le soir ?', explique: 'La résistance d’une photorésistance augmente dans l’obscurité : le circuit de commande réagit.' },
    { type: 'choix', q: 'La courbe d’étalonnage va de 0 à 60 °C. Peut-on l’utiliser pour lire 150 °C ?', choix: ['Non, c’est en dehors du domaine étudié', 'Oui, en prolongeant la courbe', 'Oui, sans problème', 'Seulement la nuit'], bon: 0, aide: 'Que sait-on du capteur au-delà de 60 °C ?', explique: 'Rien ne garantit le comportement du capteur hors du domaine d’étalonnage.' },
    { type: 'saisie', q: 'Un capteur de distance renvoie un écho après 0,002 s (son : 340 m/s). Quelle est la distance, en **cm** ?', unite: 'cm', bon: 34, aide: 'Aller et retour, puis convertis.', explique: '$d = \\frac{340 \\times 0,002}{2} = 0,34$ m, soit 34 cm.' },
  ],
};
