import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Conjuguer au présent les verbes à diphtongue.',
  tuto: [
    { t: 'Une voyelle qui s’ouvre', texte: 'Dans certains verbes, la voyelle se transforme quand on appuie dessus : **o** devient **ue**, **e** devient **ie**.',
      schema: exemples(['[[poder → puedo]] je peux', '[[querer → quiero]] je veux'], 'es'),
      dit: '[[Poder]], pouvoir. Mais je peux : [[puedo.]] [[Querer]], vouloir. Mais je veux : [[quiero.]] Quand l’accent tombe sur la voyelle, elle s’ouvre en deux. C’est la diphtongue.' },
    { t: 'La forme de botte', texte: 'La voyelle change pour **je, tu, il, ils**. Elle ne change **pas** pour **nous** et **vous**.',
      schema: tableau([['', 'poder', 'querer'], ['je', '[[puedo]]', '[[quiero]]'], ['tu', '[[puedes]]', '[[quieres]]'], ['il, elle', '[[puede]]', '[[quiere]]'], ['nous', '[[podemos]]', '[[queremos]]'], ['vous', '[[podéis]]', '[[queréis]]'], ['ils, elles', '[[pueden]]', '[[quieren]]']], 'es'),
      dit: 'Écoute bien. [[Puedo, puedes, puede.]] Puis : [[podemos, podéis.]] Ça ne change pas ! Et enfin : [[pueden.]] Nous et vous gardent toujours la voyelle de l’infinitif.' },
    { t: 'Jugar, un cas unique', texte: '[[jugar]] (jouer) change **u** en **ue** : [[juego, juegas, juega, jugamos, jugáis, juegan]].\n\nPour un sport, on dit [[jugar al fútbol]].',
      schema: exemples(['[[Juego al fútbol.]] Je joue au foot.', '[[Jugamos al tenis.]] Nous jouons au tennis.'], 'es'),
      dit: 'Jouer, c’est [[jugar.]] C’est le seul verbe où u devient u, e. [[Juego al fútbol.]] Je joue au foot. [[Jugamos al baloncesto.]] Nous jouons au basket.' },
    { t: 'D’autres verbes', texte: 'o → ue : [[dormir]] (dormir), [[volver]] (revenir), [[costar]] (coûter).\n\ne → ie : [[empezar]] (commencer), [[pensar]] (penser), [[preferir]] (préférer).',
      schema: exemples(['[[La clase empieza a las ocho.]] Le cours commence à 8 h.', '[[¿Cuánto cuesta?]] Combien ça coûte ?'], 'es'),
      dit: 'Ils sont nombreux. [[Dormir : duermo.]] [[Volver : vuelvo.]] [[¿Cuánto cuesta?]] Combien ça coûte ? Et avec e : [[empezar, la clase empieza.]] Le cours commence. [[Preferir : prefiero.]]' },
  ],
  retenir: ['**o** devient **ue**, **e** devient **ie**.', 'Jamais pour **nous** ni **vous** : [[podemos, queréis]].', '[[jugar]] : [[juego, juegas, juega, jugamos, jugáis, juegan]].'],
  exos: [
    { type: 'trous', q: 'Je veux jouer.', texte: '{Quiero|Quero} [[jugar.]]', aide: 'e s’ouvre en ie.', explique: '[[querer]] : [[quiero]].' },
    { type: 'paires', q: 'Relie chaque infinitif à sa forme « je ».', paires: [['[[poder]]', '[[puedo]]'], ['[[querer]]', '[[quiero]]'], ['[[dormir]]', '[[duermo]]'], ['[[jugar]]', '[[juego]]'], ['[[pensar]]', '[[pienso]]']], aide: 'o donne ue, e donne ie.', explique: 'Toutes ces formes ont une diphtongue.' },
    { type: 'trous', q: 'Nous pouvons.', texte: '{Podemos|Puedemos} [[ir al parque.]]', aide: 'Nous garde la voyelle de l’infinitif.', explique: 'Pas de diphtongue avec nous : [[podemos]].' },
    { type: 'choix', q: 'Écoute. À quelle heure commence le film ?', choix: ['À 9 heures', 'À 7 heures', 'À 10 heures'], bon: 0, ecoute: 'La película empieza a las nueve.', aide: 'empieza : commence.', explique: '[[a las nueve]] : à neuf heures.' },
    { type: 'saisie', clavier: 'texte', q: 'Conjugue [[jugar]] : [[Mi hermana]] … [[al tenis.]]', bon: 'juega', aide: 'Elle : u devient ue.', explique: '[[jugar]] : elle [[juega]].' },
    { type: 'saisie', clavier: 'texte', q: 'Conjugue [[volver]] : [[¿A qué hora]] … [[tú?]]', bon: 'vuelves', aide: 'Tu : o devient ue.', explique: '[[volver]] : tu [[vuelves]].' },
    { type: 'trous', q: 'Moi et nous.', texte: '[[Yo]] {duermo|dormo} [[ocho horas, pero nosotros]] {dormimos|duermimos} [[poco.]]', aide: 'Je change, nous ne change pas.', explique: '[[duermo]] avec diphtongue, [[dormimos]] sans.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Ils préfèrent jouer au basket. »', bon: ['Prefieren', 'jugar', 'al', 'baloncesto.'], pieges: ['juegan'], aide: 'Après préférer, un infinitif.', explique: '[[Prefieren jugar al baloncesto.]]' },
  ],
};
