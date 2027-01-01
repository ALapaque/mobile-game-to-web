import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Exprimer l’obligation avec « hay que », « tener que », « deber ».',
  tuto: [
    { t: 'Pour tout le monde', texte: 'Obligation générale : [[hay que]] + infinitif. C’est « il faut », et ça ne change jamais.',
      schema: exemples(['[[Hay que respetar las reglas.]] Il faut respecter les règles.'], 'es'),
      dit: 'Il faut respecter les règles. [[Hay que respetar las reglas.]] Cela vaut pour tout le monde. [[Hay que]] ne change jamais.' },
    { t: 'Pour quelqu’un', texte: 'Obligation personnelle : [[tener que]] + infinitif. [[tener]] se conjugue.',
      schema: tableau([['Personne', 'Obligation'], ['je', '[[tengo que ir]]'], ['tu', '[[tienes que ir]]'], ['il, elle', '[[tiene que ir]]'], ['nous', '[[tenemos que ir]]'], ['ils', '[[tienen que ir]]']], 'es'),
      dit: 'Mais si c’est moi qui dois le faire : [[tengo que estudiar.]] Je dois étudier. [[Tienes que dormir.]] Tu dois dormir. On conjugue [[tener]], et on garde [[que.]]' },
    { t: 'Deber', texte: '[[deber]] + infinitif : devoir. Plutôt un devoir moral ou un conseil fort. **Pas de** [[que]] !',
      schema: exemples(['[[Debes decir la verdad.]] Tu dois dire la vérité.'], 'es'),
      dit: 'Il y a aussi [[deber]] : [[Debes ayudar a tu hermano.]] Tu dois aider ton frère. Attention, avec [[deber]], pas de [[que]] !' },
    { t: 'Interdire', texte: '[[No hay que…]] : il ne faut pas.\n\n[[No se puede…]] : on ne peut pas. [[Está prohibido…]] : il est interdit de…',
      schema: exemples(['[[No se puede correr.]] On ne peut pas courir.', '[[Está prohibido fumar.]] Interdit de fumer.'], 'es'),
      dit: 'Et pour interdire ? [[No hay que correr.]] Il ne faut pas courir. [[No se puede comer en clase.]] On ne peut pas manger en classe. [[Está prohibido fumar.]] Il est interdit de fumer.' },
  ],
  retenir: ['[[hay que]] + infinitif : il faut, pour tout le monde.', '[[tener que]] + infinitif : je dois, tu dois…', '[[deber]] + infinitif, **sans** [[que]].'],
  exos: [
    { type: 'trous', q: 'Il faut écouter.', texte: '{Hay que|Tiene que} [[escuchar.]]', aide: 'C’est une règle générale.', explique: '[[hay que]] : il faut, pour tout le monde.' },
    { type: 'trous', q: 'Je dois partir.', texte: '{Tengo que|Hay que} [[salir.]]', aide: 'C’est moi.', explique: '[[tener que]] se conjugue : [[tengo que]].' },
    { type: 'paires', q: 'Relie chaque phrase à sa traduction.', paires: [['[[Hay que ir.]]', 'il faut y aller'], ['[[Tienes que ir.]]', 'tu dois y aller'], ['[[Tengo que ir.]]', 'je dois y aller'], ['[[No hay que ir.]]', 'il ne faut pas y aller']], aide: 'Regarde la forme de tener.', explique: '[[hay que]] est général. [[tengo, tienes]] disent qui doit.' },
    { type: 'choix', q: 'Écoute. Que dit le professeur ?', choix: ['Vous devez lire ce livre.', 'Vous pouvez lire ce livre.', 'Vous avez lu ce livre.'], bon: 0, ecoute: 'Tenéis que leer este libro.', aide: 'tenéis que.', explique: '[[Tenéis que leer]] : vous devez lire.' },
    { type: 'trous', q: 'Trois obligations.', texte: '[[Debes]] {ayudar|que ayudar}[[, tienes]] {que|a} [[estudiar y hay]] {que|de} [[dormir.]]', aide: 'Un seul des trois se passe de que.', explique: '[[deber]] va directement avec l’infinitif. Les deux autres demandent [[que]].' },
    { type: 'saisie', clavier: 'texte', q: 'Complète avec [[tener]] : [[Nosotros]] … [[que esperar.]]', bon: 'tenemos', aide: 'Nous : -emos.', explique: '[[tenemos que esperar]] : nous devons attendre.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « On ne peut pas manger ici. »', bon: ['No', 'se', 'puede', 'comer', 'aquí.'], pieges: ['hay'], aide: 'se puede : on peut.', explique: '[[No se puede comer aquí.]]' },
    { type: 'choix', q: 'Un panneau dit : [[Prohibido pisar el césped.]] Que signifie-t-il ?', choix: ['Interdit de marcher sur la pelouse', 'Interdit de fumer', 'Il faut couper l’herbe'], bon: 0, aide: 'pisar : mettre le pied.', explique: '[[pisar]] : marcher sur. [[el césped]] : la pelouse.' },
  ],
};
