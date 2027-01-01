import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Exprimer ses goûts et réagir à ceux des autres.',
  tuto: [
    { t: 'À l’envers du français', texte: '[[Me gusta el cine]] veut dire mot à mot « le cinéma me plaît ». C’est **le cinéma** qui commande le verbe.',
      schema: exemples(['[[Me gusta el cine.]] J’aime le cinéma.', '[[Me gustan las películas.]] J’aime les films.'], 'es'),
      dit: 'J’aime le cinéma : [[me gusta el cine.]] Mot à mot, le cinéma me plaît. Donc si plusieurs choses me plaisent, le verbe se met au pluriel : [[me gustan las películas.]]' },
    { t: 'À qui ?', texte: '[[me, te, le, nos, os, les]]\n\nPour préciser : [[A Lola le gusta…]], [[A mis padres les gusta…]]',
      schema: tableau([['À qui ?', 'Petit mot'], ['[[a mí]]', '[[me]]'], ['[[a ti]]', '[[te]]'], ['[[a él, a ella]]', '[[le]]'], ['[[a nosotros]]', '[[nos]]'], ['[[a vosotros]]', '[[os]]'], ['[[a ellos]]', '[[les]]']], 'es'),
      dit: 'Le petit mot dit à qui ça plaît. [[Me, te, le, nos, os, les.]] Si tu veux nommer la personne, ajoute [[a]] : [[A Lola le gusta bailar.]] Lola aime danser.' },
    { t: 'J’adore !', texte: '[[encantar]] se construit comme [[gustar]] : [[Me encanta bailar. Me encantan los gatos.]]\n\nOn ne dit pas [[mucho]] avec [[encantar]].',
      schema: exemples(['[[Me encanta la playa.]] J’adore la plage.', '[[Me encantan los gatos.]] J’adore les chats.'], 'es'),
      dit: 'Pour dire j’adore : [[me encanta.]] [[Me encanta la playa. Me encantan los gatos.]] Comme le mot est déjà très fort, on n’ajoute pas beaucoup.' },
    { t: 'Moi aussi, moi non plus', texte: 'D’accord avec une phrase positive : [[A mí también.]]\n\nD’accord avec une phrase négative : [[A mí tampoco.]]',
      schema: tableau([['Il dit', 'Tu réponds'], ['[[Me gusta.]]', '[[A mí también.]]'], ['[[No me gusta.]]', '[[A mí tampoco.]]']], 'es'),
      dit: 'Ton ami parle, et tu es d’accord. [[Me gusta el fútbol. ¡A mí también!]] Moi aussi ! [[No me gusta el frío. A mí tampoco.]] Moi non plus. Et si tu n’es pas d’accord : [[A mí no]], ou [[A mí sí.]]' },
  ],
  retenir: ['C’est la chose aimée qui commande : [[gusta]] ou [[gustan]].', '[[me, te, le, nos, os, les]]', '[[encantar]] : adorer, sans [[mucho]].', '[[A mí también]] : moi aussi. [[A mí tampoco]] : moi non plus.'],
  exos: [
    { type: 'trous', q: 'J’aime les films.', texte: '[[Me]] {gustan|gusta} [[las películas.]]', aide: 'Les films sont plusieurs.', explique: '[[las películas]] est au pluriel : [[gustan]].' },
    { type: 'paires', q: 'Relie chaque personne à son petit mot.', paires: [['[[a mí]]', '[[me]]'], ['[[a ti]]', '[[te]]'], ['[[a Lola]]', '[[le]]'], ['[[a nosotros]]', '[[nos]]']], aide: 'a Lola, c’est à elle.', explique: '[[me]], [[te]], [[le]], [[nos]].' },
    { type: 'trous', q: 'Mes parents adorent danser.', texte: '[[A mis padres]] {les|le} {encanta|encantan} [[bailar.]]', aide: 'À eux. Et bailar est un verbe.', explique: '[[les]] : à eux. Devant un infinitif, le verbe reste au singulier.' },
    { type: 'choix', q: 'Ton ami dit : [[No me gusta el calor.]] Toi non plus. Que réponds-tu ?', choix: ['[[A mí tampoco.]]', '[[A mí también.]]', '[[A mí sí.]]'], bon: 0, aide: 'Sa phrase est négative.', explique: 'Après une phrase négative, on dit [[tampoco]] : moi non plus.' },
    { type: 'choix', q: 'Écoute. Que dit-elle ?', choix: ['Elle adore les chiens.', 'Elle aime un peu les chiens.', 'Elle n’aime pas les chiens.'], bon: 0, ecoute: 'Me encantan los perros.', aide: 'encantan est plus fort que gustan.', explique: '[[Me encantan]] : j’adore.' },
    { type: 'saisie', clavier: 'texte', q: 'Complète : [[A Diego]] … [[gusta el ajedrez.]]', bon: 'le', aide: 'À lui.', explique: 'À lui : [[le]]. Le nom [[A Diego]] n’empêche pas ce petit mot.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Nous n’aimons pas les légumes. »', bon: ['No', 'nos', 'gustan', 'las verduras.'], pieges: ['gusta'], aide: 'La négation vient en premier.', explique: '[[No nos gustan las verduras.]] Les légumes sont au pluriel.' },
    { type: 'trous', q: 'Une conversation.', texte: '{¿Te|¿Me} [[gusta el rap? Sí, me]] {encanta|encanta mucho}[[. ¡A mí]] {también|tampoco}!', aide: 'Deux amis d’accord, et j’adore n’a pas besoin de beaucoup.', explique: '[[¿Te gusta?]] : tu aimes ? [[encanta]] se suffit. [[también]] : aussi.' },
  ],
};
