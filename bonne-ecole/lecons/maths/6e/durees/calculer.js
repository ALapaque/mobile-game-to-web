import { tableau } from '../../../../js/schemas.js';
import { fig, L, T, V } from '../../_outils.js';
const H = m => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
// Une ligne de temps : des heures, et le saut de l'une à l'autre
const ligne = (l, s) => fig(340, 84, [L(10, 50, 330, 50), ...l.map((t, i) => { const x = 40 + i * 260 / (l.length - 1); return L(x, 44, x, 56) + T(x, 76, t) + (s[i] ? V(x + 6, 36, x + 260 / (l.length - 1) - 6, 36) + T(x + 130 / (l.length - 1), 26, s[i], 'rouge') : ''); })], 'Une ligne de temps : ' + l.join(', '));
export default {
  but: 'Convertir des durées et calculer avec des horaires.',
  tuto: [
    { t: 'Le temps va par 60', texte: 'Les longueurs vont de 10 en 10. Le temps, lui, va de **60 en 60** : une vieille habitude de Babylone !',
      schema: tableau([['Durée', 'Égale à'], ['1 h', '60 min'], ['1 min', '60 s'], ['1 h', '3 600 s'], ['1 jour', '24 h'], ['1 siècle', '100 ans']]),
      dit: 'Les longueurs vont de dix en dix. Le temps, lui, va de soixante en soixante. C’est une très vieille habitude, qui nous vient de Babylone. Une heure, soixante minutes. Une minute, soixante secondes. Donc une heure, c’est trois mille six cents secondes.' },
    { t: 'Le piège de la virgule', texte: '1,5 h, ce n’est **pas** 1 h 50 !\n\n0,5 h, c’est une **demi-heure** : 1,5 h = 1 h 30 min.\n\nPour convertir, on multiplie par 60 : $0,5 \\times 60 = 30$ min.',
      schema: tableau([['En heures', 'En minutes'], ['0,25 h', '15 min (un quart)'], ['0,5 h', '30 min (une demie)'], ['0,75 h', '45 min (trois quarts)'], ['0,1 h', '6 min']]),
      dit: 'Attention au grand piège ! Une heure virgule cinq, ce n’est pas une heure cinquante. Zéro virgule cinq heure, c’est une demi-heure, donc trente minutes. Pour passer des heures aux minutes, on multiplie par soixante.' },
    { t: 'Combien de temps ?', texte: 'Un film commence à 14 h 45 et finit à 16 h 20. On avance par **bonds** jusqu’à l’heure ronde.\n\n15 min, puis 1 h, puis 20 min : en tout, ==1 h 35 min==.', schema: ligne(['14 h 45', '15 h', '16 h', '16 h 20'], ['15 min', '1 h', '20 min']),
      dit: 'Un film commence à quatorze heures quarante-cinq, et finit à seize heures vingt. Combien de temps dure-t-il ? Avance par bonds. Quinze minutes pour arriver à quinze heures. Une heure pour arriver à seize heures. Puis vingt minutes. En tout : une heure trente-cinq.' },
    { t: 'Ajouter une durée', texte: 'Départ à 9 h 50, trajet de 1 h 25 min.\n\n$9 + 1 = 10$ h et $50 + 25 = 75$ min.\n\nMais 75 min, c’est **1 h 15 min** ! On arrive à ==11 h 15==.',
      dit: 'Je pars à neuf heures cinquante, et le trajet dure une heure vingt-cinq. J’ajoute les heures : dix. J’ajoute les minutes : soixante-quinze. Dix heures soixante-quinze, cela n’existe pas ! Soixante-quinze minutes, c’est une heure et quinze minutes. J’arrive donc à onze heures quinze.' },
    { t: 'Des minutes aux heures', texte: 'Combien d’heures dans 200 min ? On cherche combien de fois 60 :\n\n$200 = 3 \\times 60 + 20$, donc 200 min = ==3 h 20 min==.',
      dit: 'Et dans l’autre sens ? Deux cents minutes, cela fait combien ? On fait la division euclidienne par soixante. Trois fois soixante, cent quatre-vingts. Il reste vingt. Deux cents minutes, c’est donc trois heures et vingt minutes.' },
  ],
  retenir: ['1 h = 60 min = 3 600 s.', '**0,5 h = 30 min** : la partie après la virgule n’est pas un nombre de minutes, on la multiplie par 60.', 'Dès qu’on dépasse 60 min, on **échange** 60 min contre 1 h.'],
  exos: [
    h => { const a = h.entier(1, 4), b = h.entier(1, 11) * 5; return { type: 'saisie', q: `Convertis en minutes : ${a} h ${b} min`, unite: 'min', bon: a * 60 + b, aide: '1 h = 60 min.', explique: `${a} × 60 = ${a * 60}, puis ${a * 60} + ${b} = ${a * 60 + b} min.` }; },
    { type: 'paires', q: 'Relie les durées égales.', paires: [['un quart d’heure', '15 min'], ['une demi-heure', '30 min'], ['trois quarts d’heure', '45 min'], ['1,5 h', '90 min'], ['2 min', '120 s']], aide: 'Une heure, c’est 60 minutes.', explique: '60 ÷ 4 = 15, 60 ÷ 2 = 30, 15 × 3 = 45, et une heure et demie fait 90 min.' },
    h => { const d = h.entier(8, 18) * 60 + h.entier(1, 5) * 5, m = h.entier(13, 24) * 5; return { type: 'saisie', q: `Un cours commence à ${H(d)} et finit à ${H(d + m)}. Combien de **minutes** dure-t-il ?`, unite: 'min', bon: m, aide: 'Avance jusqu’à l’heure ronde, puis continue.', explique: `De ${H(d)} à ${H(Math.ceil(d / 60) * 60)}, il y a ${Math.ceil(d / 60) * 60 - d} min. Puis encore ${m - (Math.ceil(d / 60) * 60 - d)} min. En tout, ${m} min.` }; },
    { type: 'choix', q: 'Un train part à 17 h 40. Le voyage dure 2 h 35 min. À quelle heure arrive-t-il ?', choix: ['20 h 15', '19 h 75', '19 h 15', '20 h 05'], bon: 0, aide: '40 + 35 = 75 minutes. Et ensuite ?', explique: '17 + 2 = 19 h, et 75 min = 1 h 15 min. Donc 20 h 15.' },
    { type: 'choix', q: '2,25 h, c’est…', choix: ['2 h 15 min', '2 h 25 min', '225 min', '2 h 4 min'], bon: 0, aide: '0,25, c’est un quart.', explique: 'Un quart d’heure fait 15 minutes : 0,25 × 60 = 15.' },
    h => { const q = h.entier(2, 5), r = h.entier(1, 11) * 5; return { type: 'saisie', q: `${q * 60 + r} min, c’est ${q} h et combien de minutes ?`, unite: 'min', bon: r, aide: `Enlève ${q} fois 60.`, explique: `${q} × 60 = ${q * 60}, et ${q * 60 + r} − ${q * 60} = ${r}.` }; },
    { type: 'choix', q: 'Nour s’endort à 21 h 30 et se réveille à 6 h 45. Combien de temps a-t-elle dormi ?', choix: ['9 h 15 min', '15 h 15 min', '8 h 45 min', '9 h 45 min'], bon: 0, aide: 'Passe par minuit.', explique: 'De 21 h 30 à minuit : 2 h 30 min. De minuit à 6 h 45 : 6 h 45 min. En tout : 8 h 75 min, soit 9 h 15 min.' },
    { type: 'saisie', q: 'Une série compte 8 épisodes de 45 min. Combien d’**heures** faut-il pour tout voir ?', unite: 'h', bon: 6, aide: 'Calcule en minutes, puis divise par 60.', explique: '8 × 45 = 360 min, et 360 ÷ 60 = 6 h.' },
    { type: 'choix', q: 'L’école Jules-Ferry a été construite en 1887. En quel **siècle** ?', choix: ['XIXe siècle', 'XVIIIe siècle', 'XXe siècle', 'XVIIe siècle'], bon: 0, aide: 'L’an 50 est dans le premier siècle.', explique: 'Le XIXe siècle va de 1801 à 1900. On ajoute 1 au nombre de centaines : 18 + 1 = 19.' },
  ],
};
