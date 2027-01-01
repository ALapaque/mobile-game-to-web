import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Choisir entre « hay » et « estar » pour situer.',
  tuto: [
    { t: 'Hay : il y a', texte: '[[hay]] annonce l’**existence** de quelque chose. Il ne change jamais, même au pluriel.',
      schema: exemples(['[[Hay un parque.]] Il y a un parc.', '[[Hay dos parques.]] Il y a deux parcs.'], 'es'),
      dit: '[[Hay]] veut dire il y a. Il ne change jamais. [[Hay un parque.]] Il y a un parc. [[Hay dos parques.]] Il y a deux parcs.' },
    { t: 'Está, están : il est, ils sont', texte: '[[estar]] dit **où** se trouve une chose que l’on connaît déjà.',
      schema: exemples(['[[El parque está cerca.]] Le parc est tout près.', '[[Madrid está en España.]] Madrid est en Espagne.'], 'es'),
      dit: 'Si je sais déjà de quoi on parle, je dis où c’est, avec [[estar.]] [[El parque está cerca.]] Le parc est près. [[Los parques están lejos.]] Les parcs sont loin.' },
    { t: 'L’indice : le petit mot', texte: 'Après [[hay]] : [[un, una, dos, muchos]], ou rien.\n\nAvec [[estar]] : [[el, la, los, mi, tu]], ou un nom propre.',
      schema: tableau([['hay', 'estar'], ['[[Hay un banco.]]', '[[El banco está aquí.]]'], ['[[Hay muchos niños.]]', '[[Los niños están aquí.]]']], 'es'),
      dit: 'Voici l’astuce. Regarde le petit mot devant le nom. Un, une, deux, beaucoup : c’est [[hay.]] Le, la, les, mon, ton, ou un prénom : c’est [[está.]]' },
    { t: 'Demander son chemin', texte: '[[¿Hay un banco por aquí?]] : y a-t-il une banque par ici ?\n\n[[¿Dónde está el banco?]] : où est la banque ?',
      schema: exemples(['[[¿Dónde está la estación?]] Où est la gare ?'], 'es'),
      dit: 'En ville, tu en as besoin tout le temps. [[¿Hay un supermercado por aquí?]] Y a-t-il un supermarché par ici ? [[¿Dónde está la estación?]] Où est la gare ? À toi !' },
  ],
  retenir: ['[[hay]] : il y a. Il ne change jamais.', '[[hay]] + [[un, dos, muchos]]. [[estar]] + [[el, la, mi]], nom propre.', '[[¿Hay…?]] demande si ça existe, [[¿Dónde está…?]] demande où c’est.'],
  exos: [
    { type: 'trous', q: 'Il y a un cinéma.', texte: '{Hay|Está} [[un cine en mi barrio.]]', aide: 'Regarde le petit mot : un.', explique: 'Devant [[un]] : [[hay]].' },
    { type: 'trous', q: 'Le cinéma est ici.', texte: '[[El cine]] {está|hay} [[aquí.]]', aide: 'Regarde le petit mot : el.', explique: 'Avec [[el]], on situe : [[está]].' },
    { type: 'choix', q: 'Écoute. Que demande cette personne ?', choix: ['Où est la gare.', 'S’il y a une gare.', 'Quand part le train.'], bon: 0, ecoute: '¿Dónde está la estación?', aide: 'dónde : où.', explique: '[[¿Dónde está la estación?]] : où est la gare ?' },
    { type: 'choix', q: 'Quelle phrase est juste ?', choix: ['[[Hay tres farmacias.]]', '[[Han tres farmacias.]]', '[[Están tres farmacias.]]'], bon: 0, aide: 'hay ne change jamais.', explique: '[[hay]] reste pareil au pluriel.' },
    { type: 'trous', q: 'Dans le quartier.', texte: '{Hay|Están} [[muchas tiendas, pero mi tienda favorita]] {está|hay} [[lejos.]]', aide: 'muchas, puis mi.', explique: '[[hay]] avec [[muchas]], [[está]] avec [[mi]].' },
    { type: 'saisie', clavier: 'texte', q: 'Complète avec [[estar]] : [[Las llaves]] … [[en la mesa.]]', bon: 'están', aide: 'Elles sont plusieurs. Pense à l’accent.', explique: '[[las llaves]] au pluriel : [[están]].' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Y a-t-il un parc près d’ici ? »', bon: ['¿Hay', 'un', 'parque', 'cerca', 'de aquí?'], pieges: ['está'], aide: 'On demande si cela existe.', explique: '[[¿Hay un parque cerca de aquí?]]' },
    { type: 'trous', q: 'Une visite.', texte: '[[En Granada]] {hay|está} [[un palacio.]] {Está|Hay} [[en una colina y se llama la Alhambra.]]', aide: 'On l’annonce, puis on le situe.', explique: 'D’abord l’existence : [[hay un palacio]]. Puis le lieu : [[está en una colina]].' },
  ],
};
