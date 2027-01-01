import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Parler de ses projets avec le futur proche.',
  tuto: [
    { t: 'Comme en français', texte: 'Je vais manger : [[Voy a comer.]] Il y a un petit mot en plus : [[a]].',
      schema: exemples(['[[Voy a comer.]] Je vais manger.', '[[Vamos a jugar.]] Nous allons jouer.'], 'es'),
      dit: 'Je vais manger : [[Voy a comer.]] C’est presque comme en français, mais l’espagnol ajoute [[a]] entre les deux verbes.' },
    { t: 'La recette', texte: '[[ir]] au présent + [[a]] + infinitif.',
      schema: tableau([['', 'ir', '+ a + infinitif'], ['je', '[[voy]]', '[[a salir]]'], ['tu', '[[vas]]', '[[a salir]]'], ['il, elle', '[[va]]', '[[a salir]]'], ['nous', '[[vamos]]', '[[a salir]]'], ['vous', '[[vais]]', '[[a salir]]'], ['ils, elles', '[[van]]', '[[a salir]]']], 'es'),
      dit: 'La recette : le verbe [[ir]] au présent, puis [[a]], puis l’infinitif. [[Voy a estudiar, vas a estudiar, va a estudiar, vamos a estudiar, vais a estudiar, van a estudiar.]]' },
    { t: 'Quand ?', texte: '[[mañana]] : demain. [[esta tarde]] : cet après-midi. [[el sábado]] : samedi. [[la semana que viene]] : la semaine prochaine.',
      schema: exemples(['[[Mañana voy a nadar.]] Demain, je vais nager.'], 'es'),
      dit: 'Ajoute un moment. [[Mañana voy a nadar.]] Demain, je vais nager. [[El sábado vamos a ver una película.]] Samedi, nous allons voir un film. [[La semana que viene]], la semaine prochaine.' },
    { t: 'Dire non, poser une question', texte: '[[no]] se met devant [[ir]] : [[No voy a salir.]]\n\n[[¿Qué vas a hacer?]] : que vas-tu faire ?',
      schema: exemples(['[[No voy a salir.]] Je ne vais pas sortir.', '[[¿Qué vas a hacer?]] Que vas-tu faire ?'], 'es'),
      dit: 'Pour dire non, mets [[no]] tout devant : [[No voy a salir.]] Et pour demander ses projets à un ami : [[¿Qué vas a hacer el domingo?]] Que vas-tu faire dimanche ?' },
  ],
  retenir: ['[[ir]] au présent + [[a]] + infinitif : [[Voy a comer.]]', 'N’oublie jamais le [[a]] !', '[[mañana, el sábado, la semana que viene]]'],
  exos: [
    { type: 'trous', q: 'Je vais étudier.', texte: '[[Voy]] {a|de} [[estudiar.]]', aide: 'Le petit mot à ne pas oublier.', explique: '[[ir]] + [[a]] + infinitif.' },
    { type: 'paires', q: 'Relie chaque moment à sa traduction.', paires: [['[[mañana]]', 'demain'], ['[[esta tarde]]', 'cet après-midi'], ['[[el sábado]]', 'samedi'], ['[[el año que viene]]', 'l’année prochaine']], aide: 'que viene : qui vient.', explique: '[[mañana]] demain, [[esta tarde]] cet après-midi, [[el sábado]] samedi, [[el año que viene]] l’année prochaine.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Nous allons acheter un gâteau. »', bon: ['Vamos', 'a', 'comprar', 'una tarta.'], pieges: ['compramos'], aide: 'Après a, il faut un infinitif.', explique: '[[Vamos a comprar una tarta.]] Après [[a]], l’infinitif.' },
    { type: 'choix', q: 'Écoute. Quand vont-ils voyager ?', choix: ['L’été prochain', 'Demain', 'Samedi'], bon: 0, ecoute: 'Van a viajar el verano que viene.', aide: 'verano : l’été.', explique: '[[el verano que viene]] : l’été prochain.' },
    { type: 'saisie', clavier: 'texte', q: 'Complète avec [[ir]] : [[¿Qué]] … [[a hacer tú mañana?]]', bon: 'vas', aide: 'Tu vas.', explique: '[[¿Qué vas a hacer tú mañana?]]' },
    { type: 'trous', q: 'Des projets.', texte: '[[Mis amigos]] {van|va} [[a]] {venir|vienen} [[el domingo.]]', aide: 'Ils vont… Puis un infinitif.', explique: '[[van a venir]] : ils vont venir.' },
    { type: 'choix', q: 'Quelle phrase parle d’un projet ?', choix: ['[[Voy a leer un libro.]]', '[[Leo un libro.]]', '[[Voy al instituto.]]'], bon: 0, aide: 'Cherche ir + a + infinitif.', explique: '[[Voy a leer]] : je vais lire. [[Voy al instituto]] dit seulement où je vais.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Je ne vais pas sortir ce soir. »', bon: ['No', 'voy', 'a', 'salir', 'esta noche.'], pieges: ['salgo'], aide: 'No vient en premier.', explique: '[[No voy a salir esta noche.]]' },
  ],
};
