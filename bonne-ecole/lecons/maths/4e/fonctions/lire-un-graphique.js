import { tableau } from '../../../../js/schemas.js';
import { repere } from '../../_outils.js';
const seg = (...p) => x => { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, b] = p[i - 1], [c, d] = p[i]; return b + (d - b) * (x - a) / (c - a); } return NaN; };
const temp = seg([0, 4], [4, 2], [8, 6], [12, 12], [15, 15], [18, 11], [24, 5]);
const meteo = repere({ x: [0, 24], y: [0, 16], px: 2, py: 2, courbes: [[temp, 'bleu']], nx: 'heure', ny: '°C', h: 270 }, 'La température d’une journée : 2 degrés à 4 h, 12 degrés à 12 h, 15 degrés à 15 h, 5 degrés à 24 h');
const vol = repere({ x: [0, 5], y: [0, 6], courbes: [[x => 1 + 4 * x - x * x, 'bleu', 0, 4.236]], nx: 's', ny: 'm', h: 260 }, 'La hauteur d’un ballon : 1 m au départ, 5 m à 2 secondes, puis il redescend');
export default {
  but: 'Lire un graphique et écrire une formule.',
  tuto: [
    { t: 'Une grandeur en suit une autre', texte: 'La température dépend de l’heure. Pour **chaque** heure, il y a **une seule** température.\n\nOn dit : la température **en fonction de** l’heure.', schema: meteo,
      dit: 'À chaque heure de la journée correspond une température, et une seule. On dit que la température varie en fonction de l’heure. Ce graphique raconte toute une journée en un coup d’œil.' },
    { t: 'Lire dans un sens', texte: 'À midi, quelle température ?\n\nOn part de 12 sur l’axe **horizontal**, on monte jusqu’à la courbe, on lit à gauche : **12 °C**.', schema: repere({ x: [0, 24], y: [0, 16], px: 2, py: 2, courbes: [[temp, 'bleu']], points: [[12, 12]], nx: 'heure', ny: '°C', h: 270, dedans: (X, Y) => `<path class="trait" style="stroke:var(--rouge);stroke-dasharray:5 5" d="M${X(12)} ${Y(0)}V${Y(12)}H${X(0)}"/>` }, 'On monte de 12 heures jusqu’à la courbe, puis on va vers la gauche, à 12 degrés'),
      dit: 'Pour lire la température à midi, pars de douze sur l’axe horizontal. Monte tout droit jusqu’à la courbe. Puis va vers la gauche : douze degrés. Toujours ce trajet en forme d’équerre.' },
    { t: 'Lire dans l’autre sens', texte: 'À quelle heure fait-il 11 °C ?\n\nOn part de l’axe **vertical**. On peut trouver **plusieurs** réponses : ici une le matin, une le soir.',
      dit: 'Et à l’envers : quand fait-il onze degrés ? Cette fois, pars de l’axe vertical, et suis l’horizontale. Tu croises la courbe deux fois : une fois le matin, une fois le soir. Plusieurs réponses, c’est normal !' },
    { t: 'De la formule au tableau', texte: 'Un abonnement : 10 € puis 2 € par film. Pour $x$ films, le prix est $P = 10 + 2x$.', schema: tableau([['Films $x$', '0', '3', '5'], ['Prix $P$', '10', '16', '20']]),
      dit: 'Une fonction peut aussi être une formule. Dix euros, plus deux euros par film. Pour trois films : dix plus six, seize euros. La formule permet de remplir un tableau, et le tableau permet de placer les points du graphique.' },
    { t: 'Proportionnel, ou pas ?', texte: 'Le graphique est une **droite qui passe par l’origine** : proportionnel.\n\nIci, la droite part de 10 : ce n’est **pas** proportionnel. Le double de films ne coûte pas le double.', schema: repere({ x: [0, 6], y: [0, 24], py: 4, courbes: [[x => 10 + 2 * x, 'bleu'], [x => 4 * x, 'rouge']], nx: 'films', ny: '€', h: 250 }, 'Deux droites : l’une part de 10, l’autre part de l’origine'),
      dit: 'La droite rouge part de zéro : quatre euros par film, c’est proportionnel. La droite bleue part de dix : ce n’est pas proportionnel. Et là où elles se croisent, à cinq films, les deux formules coûtent pareil.' },
  ],
  retenir: ['On lit d’abord les **axes** : quoi, et dans quelle unité.', 'De l’horizontal vers le vertical : **une seule** réponse. Dans l’autre sens : parfois **plusieurs**.', 'Proportionnel : une droite qui passe par l’**origine**.'],
  exos: [
    { type: 'saisie', q: 'Quelle température fait-il à **4 h** ?', schema: meteo, unite: '°C', bon: 2, aide: 'Pars de 4 sur l’axe horizontal.', explique: 'La courbe passe par le point (4 ; 2).' },
    { type: 'saisie', q: 'Quelle est la température la **plus haute** de la journée ?', schema: meteo, unite: '°C', bon: 15, aide: 'Cherche le sommet de la courbe. Il est entre 14 et 16.', explique: 'Le sommet est à 15 °C, atteint à 15 h.' },
    { type: 'choix', q: 'Pendant quelles heures la température **monte**-t-elle ?', schema: meteo, choix: ['De 4 h à 15 h', 'De 0 h à 4 h', 'De 15 h à 24 h', 'Toute la journée'], bon: 0, aide: 'Suis la courbe de gauche à droite.', explique: 'Elle descend jusqu’à 4 h, monte jusqu’à 15 h, puis redescend.' },
    h => { const a = h.entier(5, 20), b = h.entier(2, 6), x = h.entier(3, 12); return { type: 'saisie', q: `Le prix de $x$ tours de manège est $P = ${a} + ${b}x$. Combien coûtent ${x} tours ?`, unite: '€', bon: a + b * x, aide: `Remplace $x$ par ${x}.`, explique: `$${a} + ${b} \\times ${x} = ${a + b * x}$.` }; },
    { type: 'saisie', q: 'Ce graphique donne la hauteur d’un ballon. À quelle hauteur est-il **au départ** ?', schema: vol, unite: 'm', bon: 1, aide: 'Le départ, c’est au temps 0.', explique: 'La courbe commence à 1 m : on lance le ballon à cette hauteur.' },
    { type: 'choix', q: 'À quels moments le ballon est-il à **4 m** de haut ?', schema: vol, choix: ['À 1 s et à 3 s', 'À 2 s', 'À 1 s seulement', 'À 4 s'], bon: 0, aide: 'Une fois en montant, une fois en descendant.', explique: 'L’horizontale à 4 m croise la courbe deux fois.' },
    { type: 'choix', q: 'Un aquarium contient 20 L. On ajoute 3 L par minute. Quelle formule donne le volume après $t$ minutes ?', choix: ['$20 + 3t$', '$20t + 3$', '$23t$', '$3(20 + t)$'], bon: 0, aide: 'Combien y a-t-il au départ ?', explique: '20 L au départ, puis $3 \\times t$ litres ajoutés.' },
    { type: 'choix', q: 'Un graphique est une droite qui passe par (0 ; 5) et (2 ; 9). Est-ce proportionnel ?', choix: ['Non', 'Oui', 'On ne peut pas savoir'], bon: 0, aide: 'La droite passe-t-elle par l’origine ?', explique: 'En 0, on lit 5 et pas 0.' },
    { type: 'saisie', q: 'Une bougie de 18 cm fond de 1,5 cm par heure. Au bout de combien d’heures sera-t-elle entièrement fondue ?', unite: 'h', bon: 12, aide: 'La hauteur est $18 - 1,5t$.', explique: '$18 \\div 1,5 = 12$ heures.' },
  ],
};
