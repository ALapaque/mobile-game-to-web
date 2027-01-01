import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Utiliser les verbes irréguliers les plus fréquents au passé simple.',
  tuto: [
    { t: 'Ser et ir, les jumeaux', texte: '[[ser]] et [[ir]] ont **exactement** les mêmes formes : [[fui, fuiste, fue, fuimos, fuisteis, fueron]].',
      schema: exemples(['[[Fui a Madrid.]] Je suis allé à Madrid.', '[[Fue genial.]] C’était génial.'], 'es'),
      dit: 'Surprise : au passé simple, être et aller sont identiques ! [[Fui, fuiste, fue, fuimos, fuisteis, fueron.]] [[Fui a Madrid]] : je suis allé à Madrid. [[Fue un día genial]] : ce fut un jour génial. La phrase te dit lequel c’est.' },
    { t: 'Un radical neuf', texte: 'D’autres verbes changent de radical.',
      schema: tableau([['Infinitif', 'Je', 'Il, elle'], ['[[tener]]', '[[tuve]]', '[[tuvo]]'], ['[[estar]]', '[[estuve]]', '[[estuvo]]'], ['[[hacer]]', '[[hice]]', '[[hizo]]'], ['[[poder]]', '[[pude]]', '[[pudo]]'], ['[[venir]]', '[[vine]]', '[[vino]]']], 'es'),
      dit: 'D’autres verbes changent complètement de tête. [[Tener]] devient [[tuve.]] [[Estar]], [[estuve.]] [[Hacer]], [[hice.]] [[Poder]], [[pude.]] [[Venir]], [[vine.]] [[Querer]], [[quise.]]' },
    { t: 'Mêmes terminaisons, sans accent', texte: '**-e, -iste, -o, -imos, -isteis, -ieron**\n\nPas d’accent écrit ! Et [[hacer]] : [[hizo]] avec un z.',
      schema: tableau([['', 'tener'], ['je', '[[tuve]]'], ['tu', '[[tuviste]]'], ['il, elle', '[[tuvo]]'], ['nous', '[[tuvimos]]'], ['ils, elles', '[[tuvieron]]']], 'es'),
      dit: 'Ils ont tous les mêmes terminaisons, et aucun accent. [[Tuve, tuviste, tuvo, tuvimos, tuvisteis, tuvieron.]] Un seul détail : pour [[hacer]], il a fait s’écrit [[hizo]], avec un z.' },
    { t: 'Decir, dar, ver', texte: '[[decir]] : [[dije, dijiste, dijo, dijimos, dijisteis, dijeron]].\n\n[[dar]] : [[di, diste, dio]]. [[ver]] : [[vi, viste, vio]].',
      schema: exemples(['[[Me dijo la verdad.]] Il m’a dit la vérité.', '[[Vi a tu hermana.]] J’ai vu ta sœur.'], 'es'),
      dit: 'Trois derniers. Dire : [[dije, dijiste, dijo]], et ils ont dit, [[dijeron.]] Donner : [[di, diste, dio.]] Voir : [[vi, viste, vio.]] Ces petits mots n’ont pas d’accent.' },
  ],
  retenir: ['[[ser]] et [[ir]] : [[fui, fuiste, fue, fuimos, fuisteis, fueron]]', '[[tuve, estuve, hice, pude, vine, quise, dije]]', 'Terminaisons sans accent : **-e, -iste, -o, -imos, -isteis, -ieron**'],
  exos: [
    { type: 'paires', q: 'Relie chaque infinitif à sa forme « je ».', paires: [['[[tener]]', '[[tuve]]'], ['[[hacer]]', '[[hice]]'], ['[[ir]]', '[[fui]]'], ['[[decir]]', '[[dije]]'], ['[[poder]]', '[[pude]]']], aide: 'hice commence comme hacer.', explique: '[[tuve, hice, fui, dije, pude]].' },
    { type: 'trous', q: 'Je suis allé au cinéma.', texte: '[[Ayer]] {fui|fue} [[al cine.]]', aide: 'C’est moi.', explique: '[[fui]] : je. [[fue]] : il ou elle.' },
    { type: 'choix', q: '[[Fue un partido increíble.]] De quel verbe vient [[fue]] ici ?', choix: ['[[ser]]', '[[ir]]', '[[hacer]]'], bon: 0, aide: 'Peut-on dire « est allé un match » ?', explique: '« Ce fut un match incroyable » : c’est [[ser]].' },
    { type: 'choix', q: 'Écoute. Que s’est-il passé ?', choix: ['Elle a eu un problème.', 'Elle a un problème.', 'Elle aura un problème.'], bon: 0, ecoute: 'Ana tuvo un problema.', aide: 'tuvo vient de tener.', explique: '[[tuvo]] : elle a eu.' },
    { type: 'saisie', clavier: 'texte', q: 'Mets au passé simple : [[Mi madre]] … ([[hacer]]) [[un pastel.]]', bon: 'hizo', aide: 'Elle : attention à la lettre avant le o.', explique: '[[hizo]] avec un z, pour garder le même son devant o.' },
    { type: 'trous', q: 'Une journée à la mer.', texte: '[[Ayer]] {estuvimos|estamos} [[en la playa y mis primos]] {vinieron|vienen} [[también.]] {¡Fue|¡Es} [[genial!]]', aide: 'Ayer : tout est au passé.', explique: '[[estuvimos]], [[vinieron]], [[fue]] : trois passés simples irréguliers.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Hier, je n’ai pas pu dormir. »', bon: ['Ayer', 'no', 'pude', 'dormir.'], pieges: ['puedo'], aide: 'Ayer demande le passé.', explique: '[[Ayer no pude dormir.]]' },
    { type: 'saisie', clavier: 'texte', q: 'Mets au passé simple : [[Ellos me]] … ([[decir]]) [[la verdad.]]', bon: 'dijeron', aide: 'Il n’y a pas de i après le j.', explique: '[[dijeron]], sans i : on ne dit pas « dijieron ».' },
  ],
};
