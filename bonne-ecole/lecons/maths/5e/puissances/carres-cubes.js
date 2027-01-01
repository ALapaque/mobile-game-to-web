import { tableau } from '../../../../js/schemas.js';
import { grille, P, cubes } from '../../_outils.js';
export default {
  but: 'Lire, calculer et utiliser le carré et le cube d’un nombre.',
  tuto: [
    { t: 'Le carré', texte: 'L’aire d’un carré de côté 4, c’est $4 \\times 4 = 16$. On écrit plus court : $4^2$, et on lit « 4 **au carré** ».\n\nLe petit 2 s’appelle l’**exposant** : il dit combien de fois on écrit le nombre dans le produit.', schema: grille(8, 4, p => P([p(2, 0), p(6, 0), p(6, 4), p(2, 4)]), 'Un carré de 4 carreaux de côté, 16 carreaux en tout'),
      dit: 'L’aire d’un carré de côté quatre, c’est quatre fois quatre. Comme les mathématiciens aiment écrire court, ils écrivent un petit deux en haut à droite. On lit : quatre au carré. Ce petit nombre s’appelle l’exposant.' },
    { t: 'Le cube', texte: 'Le volume d’un cube d’arête 3, c’est $3 \\times 3 \\times 3 = 27$. On écrit $3^3$, et on lit « 3 **au cube** ».', schema: cubes([0, 1, 2].flatMap(x => [0, 1, 2].flatMap(y => [0, 1, 2].map(z => [x, y, z]))), 'Un cube de 3 cubes d’arête'),
      dit: 'Et le volume d’un cube d’arête trois ? Trois fois trois, fois trois : vingt-sept. On écrit trois, avec un petit trois en haut. On lit : trois au cube.' },
    { t: 'L’erreur à éviter', texte: '$5^2$ ne veut **pas** dire $5 \\times 2$ !\n\n$5^2 = 5 \\times 5 = 25$, alors que $5 \\times 2 = 10$.\n\nEt $2^3 = 2 \\times 2 \\times 2 = 8$, pas 6.',
      dit: 'Attention à l’erreur la plus fréquente ! Cinq au carré, ce n’est pas cinq fois deux. C’est cinq fois cinq, vingt-cinq. Et deux au cube, c’est deux fois deux fois deux : huit, et pas six.' },
    { t: 'À connaître par cœur', texte: 'Les **carrés parfaits** reviennent tout le temps.', schema: tableau([['Nombre', 'Carré', 'Nombre', 'Carré'], ['1', '1', '7', '49'], ['2', '4', '8', '64'], ['3', '9', '9', '81'], ['4', '16', '10', '100'], ['5', '25', '11', '121'], ['6', '36', '12', '144']]),
      dit: 'Voici les douze premiers carrés. Apprends-les par cœur, tu les retrouveras jusqu’au bac ! Sept fois sept, quarante-neuf. Huit fois huit, soixante-quatre. Onze fois onze, cent vingt et un. Douze fois douze, cent quarante-quatre.' },
    { t: 'Dans un calcul', texte: 'Le carré et le cube passent **avant** les multiplications.\n\n$3 \\times 2^2 = 3 \\times 4 = 12$\n\n$(3 \\times 2)^2 = 6^2 = 36$',
      dit: 'Dans un calcul, les puissances sont prioritaires. Trois fois deux au carré : je calcule d’abord le carré, quatre, puis trois fois quatre, douze. Si je veux mettre tout le produit au carré, il faut des parenthèses, et là, je trouve trente-six.' },
  ],
  retenir: ['$a^2 = a \\times a$ et $a^3 = a \\times a \\times a$.', '$5^2 = 25$, et **pas** $5 \\times 2$.', 'Les puissances passent **avant** les multiplications et les additions.'],
  exos: [
    h => { const a = h.entier(4, 12); return { type: 'saisie', q: `$${a}^2 =$`, bon: a * a, aide: `C’est ${a} × ${a}.`, explique: `${a} × ${a} = ${a * a}.` }; },
    { type: 'paires', q: 'Relie.', paires: [['$2^3$', '8'], ['$3^2$', '9'], ['$10^3$', '1 000'], ['$4^3$', '64']], aide: 'L’exposant dit combien de fois on écrit le nombre.', explique: '2 × 2 × 2 ; 3 × 3 ; 10 × 10 × 10 ; 4 × 4 × 4.' },
    { type: 'choix', q: 'Comment écrire $7 \\times 7 \\times 7$ ?', choix: ['$7^3$', '$3^7$', '$7 \\times 3$', '$21^3$'], bon: 0, aide: 'Combien de fois voit-on 7 ?', explique: 'On voit 7 trois fois : $7^3 = 343$.' },
    h => { const a = h.entier(3, 12); return { type: 'saisie', q: `Quel nombre positif a pour carré ${a * a} ?`, bon: a, aide: 'Cherche dans les carrés parfaits.', explique: `${a} × ${a} = ${a * a}.` }; },
    h => { const a = h.entier(2, 9), b = h.entier(2, 6), c = h.entier(2, 5); return { type: 'saisie', q: `$${a} + ${b} \\times ${c}^2 =$`, bon: a + b * c * c, aide: 'D’abord la puissance, puis la multiplication.', explique: `${c * c}, puis ${b} × ${c * c} = ${b * c * c}, puis ${a} + ${b * c * c} = ${a + b * c * c}.` }; },
    { type: 'choix', q: '$(2 + 3)^2$ est égal à…', choix: ['25', '13', '10', '7'], bon: 0, aide: 'Les parenthèses d’abord.', explique: '$5^2 = 25$. Attention, $2^2 + 3^2 = 13$ : ce n’est pas la même chose !' },
    { type: 'choix', q: 'Le carré d’un nombre est-il toujours plus grand que ce nombre ?', choix: ['Non : $0,5^2 = 0,25$', 'Oui, toujours', 'Oui, sauf pour 2'], bon: 0, aide: 'Essaie avec un nombre plus petit que 1.', explique: '0,5 × 0,5 = 0,25, plus petit que 0,5. Et $1^2 = 1$.' },
    { type: 'saisie', q: 'On carrelle une pièce carrée de 9 carreaux de côté, sauf un carré de 4 carreaux de côté pour le tapis. Combien de carreaux faut-il ?', unite: 'carreaux', bon: 65, aide: '$9^2 - 4^2$', explique: '81 − 16 = 65 carreaux.' },
    { type: 'saisie', q: 'Un message est envoyé à 5 amis. Chacun l’envoie à 5 amis, qui l’envoient chacun à 5 amis. Combien de personnes le reçoivent **à cette dernière étape** ?', unite: 'personnes', bon: 125, aide: '5, puis 5 fois plus, puis encore 5 fois plus.', explique: '$5^3 = 5 \\times 5 \\times 5 = 125$.' },
  ],
};
