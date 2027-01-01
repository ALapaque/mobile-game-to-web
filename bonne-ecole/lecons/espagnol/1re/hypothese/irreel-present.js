import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Faire des hypothèses avec « si ».',
  tuto: [
    { t: 'Deux sortes de « si »', texte: '**Possible** : [[Si tengo tiempo, iré.]]\n\n**Irréel** ou peu probable : [[Si tuviera tiempo, iría.]]',
      schema: exemples(['[[Si tengo tiempo, iré.]] Si j’ai le temps, j’irai.', '[[Si tuviera tiempo, iría.]] Si j’avais le temps, j’irais.'], 'es'),
      dit: 'Il y a deux si. Le si du possible : [[Si tengo tiempo, iré.]] Si j’ai le temps, j’irai. Et le si du rêve : [[Si tuviera tiempo, iría.]] Si j’avais le temps, j’irais. Mais je ne l’ai pas.' },
    { t: 'La structure', texte: '[[Si]] + **subjonctif imparfait**, + **conditionnel**.\n\nEn français : si + imparfait de l’**indicatif**. C’est **la** différence.',
      schema: tableau([['Après si', 'Conséquence'], ['[[Si fuera rico,]]', '[[viajaría.]]'], ['[[Si pudiera,]]', '[[lo haría.]]'], ['[[Si vivieras aquí,]]', '[[nos veríamos.]]']], 'es'),
      dit: 'Le français dit : si j’étais, avec l’imparfait de l’indicatif. L’espagnol met le subjonctif imparfait. [[Si fuera rico, viajaría.]] Jamais [[si era.]] Voilà l’erreur à ne plus faire.' },
    { t: 'L’inverse marche aussi', texte: 'On peut commencer par la conséquence : [[Viajaría si fuera rico.]]\n\nJamais de conditionnel juste après [[si]].',
      dit: 'Tu peux retourner la phrase. [[Viajaría si fuera rico.]] Mais retiens cette règle d’or : juste après [[si]], jamais de conditionnel, comme en français.' },
    { t: 'Deux cousins', texte: '[[Ojalá]] + subjonctif imparfait : un rêve. [[¡Ojalá fuera verano!]] Si seulement c’était l’été !\n\n[[como si]] + subjonctif imparfait : comme si.',
      schema: exemples(['[[¡Ojalá fuera verano!]] Si seulement c’était l’été !', '[[Habla como si lo supiera todo.]] Il parle comme s’il savait tout.'], 'es'),
      dit: 'Même temps avec [[ojalá]], pour un rêve : [[¡Ojalá fuera verano!]] Et après [[como si]], comme si : [[Habla como si lo supiera todo.]] Il parle comme s’il savait tout.' },
  ],
  retenir: ['Possible : [[si]] + présent, futur.', 'Irréel : [[si]] + subjonctif imparfait, conditionnel. [[Si fuera rico, viajaría.]]', '[[como si]] + subjonctif imparfait'],
  exos: [
    { type: 'trous', q: 'Si j’étais riche.', texte: '[[Si]] {fuera|era} [[rico,]] {viajaría|viajara}.', aide: 'L’irréel demande le subjonctif.', explique: '[[si]] + subjonctif imparfait, puis conditionnel.' },
    { type: 'paires', q: 'Relie chaque début à sa suite.', paires: [['[[Si llueve,]]', '[[me quedaré en casa.]]'], ['[[Si lloviera,]]', '[[me quedaría en casa.]]'], ['[[Habla como si]]', '[[fuera el jefe.]]']], aide: 'Présent et futur, subjonctif et conditionnel.', explique: 'Possible : présent, futur. Irréel : subjonctif imparfait, conditionnel.' },
    { type: 'saisie', clavier: 'texte', q: 'Complète avec [[tener]] : [[Si yo]] … [[dinero, compraría una moto.]]', bon: ['tuviera', 'tuviese'], aide: 'tuvieron, sans ron.', explique: '[[Si tuviera dinero…]]' },
    { type: 'choix', q: 'Écoute. Cette personne habite-t-elle en Espagne ?', choix: ['Non, elle l’imagine.', 'Oui, depuis longtemps.', 'Oui, mais elle va partir.'], bon: 0, ecoute: 'Si viviera en España, iría a la playa todos los días.', aide: 'Si viviera… : irréel.', explique: '[[Si viviera en España]] : si j’habitais en Espagne. Ce n’est donc pas le cas.' },
    { type: 'saisie', clavier: 'texte', q: 'Complète avec [[poder]], au conditionnel : [[Si supieras cocinar,]] … [[ayudarme.]]', bon: 'podrías', aide: 'Tu pourrais.', explique: 'La conséquence se met au conditionnel : [[podrías]].' },
    { type: 'choix', q: 'Quelle phrase est correcte ?', choix: ['[[Si pudiera, lo haría.]]', '[[Si podría, lo haría.]]', '[[Si podía, lo hiciera.]]'], bon: 0, aide: 'Pas de conditionnel après si.', explique: '[[si]] + subjonctif imparfait, conditionnel.' },
    { type: 'trous', q: 'Possible ou irréel ?', texte: '[[Si]] {vienes|vinieras} [[mañana, te lo daré. Si]] {fueras|eres} [[mi hermano, te lo daría gratis.]]', aide: 'Regarde l’autre verbe : daré, puis daría.', explique: 'Futur : [[si]] + présent. Conditionnel : [[si]] + subjonctif imparfait.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Que ferais-tu si tu étais président ? »', bon: ['¿Qué', 'harías', 'si', 'fueras', 'presidente?'], pieges: ['serías'], aide: 'Juste après si, pas de conditionnel.', explique: '[[¿Qué harías si fueras presidente?]]' },
  ],
};
