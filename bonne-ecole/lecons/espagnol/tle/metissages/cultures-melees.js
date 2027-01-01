import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Parler du mélange des peuples, des langues et des arts.',
  tuto: [
    { t: 'Un mot à manier avec soin', texte: '[[el mestizaje]] : le métissage. [[mestizo, mestiza]] : métis, métisse. [[mezclar]] : mélanger. [[las raíces]] : les racines.\n\nIl est né aussi de la **violence** de la conquête.',
      dit: '[[El mestizaje]] est une richesse, mais il ne faut pas oublier comment il a commencé : une conquête, des femmes souvent forcées, l’esclavage. On peut célébrer le résultat sans embellir l’origine.' },
    { t: 'L’Inca Garcilaso', texte: 'Né à **Cuzco** en **1539**, fils d’un conquistador et d’une **princesse inca**. Il écrit en espagnol l’histoire de son peuple maternel.',
      schema: exemples(['[[Me lo llamo yo a boca llena.]] Ce nom, je me le donne haut et fort.'], 'es'),
      dit: 'Garcilaso de la Vega, dit l’Inca, est l’un des premiers grands écrivains métis. Il entend les récits de sa famille inca, puis part vivre en Espagne. Il signe fièrement : Inca. Le mot [[mestizo]] était une insulte ? [[Me lo llamo yo a boca llena]], écrit-il : ce nom, je me le donne haut et fort.' },
    { t: 'La musique', texte: '**Cuba** : rythmes africains et guitare espagnole. Le [[son]] donnera la **salsa**.\n\nLe **cajón** péruvien, créé par les esclaves, entre dans le **flamenco** avec **Paco de Lucía**.',
      schema: tableau([['Élément', 'Origine'], ['les tambours', 'Afrique'], ['la guitare', 'Espagne'], ['les maracas', 'peuples d’Amérique']], 'es'),
      dit: 'Écoute un morceau de salsa : tambours d’Afrique, guitare d’Espagne, cuivres de New York. Et le cajón ? Une simple caisse en bois. Au Pérou, des esclaves privés de tambours l’ont inventée. Dans les années mille neuf cent soixante-dix, Paco de Lucía l’emporte en Espagne, et le flamenco l’adopte.' },
    { t: 'Les langues se mêlent', texte: 'Le **spanglish** : [[Te llamo para atrás]] (*I’ll call you back*).\n\nDes mots voyagent : [[chocolate]], [[canoa]], [[huracán]], [[barbacoa]].',
      dit: 'Aux États-Unis, des millions de jeunes passent d’une langue à l’autre dans la même phrase. C’est le spanglish. Faute, ou création ? Et sans les langues d’Amérique, pas de chocolat, de canoë, d’ouragan ni de barbecue. Nos mots aussi sont métis.' },
    { t: 'Croyances et tables', texte: 'La **Vierge de Guadalupe**, brune de peau, unit foi catholique et monde indigène.\n\nAu Pérou, la cuisine **nikkei** marie poisson cru, citron vert et Japon.',
      dit: 'Au Mexique, la Vierge de Guadalupe a la peau brune et parle nahuatl dans la légende. Au Pérou, des immigrés japonais ont transformé le poisson cru en cuisine nikkei. Le métissage ne s’arrête jamais. Dans ta propre vie, que dois-tu aux autres cultures ?' },
  ],
  retenir: ['[[el mestizaje, mezclar, las raíces]]', '**Inca Garcilaso** : un écrivain métis et fier de l’être.', 'Musique : Afrique, Espagne, Amérique. Langue : le spanglish.', 'Célébrer le résultat sans oublier la violence de l’origine.'],
  exos: [
    { type: 'paires', q: 'Relie chaque élément à son origine.', paires: [['les tambours', 'Afrique'], ['la guitare', 'Espagne'], ['le cajón', 'Pérou'], ['la cuisine nikkei', 'Japon et Pérou']], aide: 'Le cajón est une caisse de bois.', explique: 'Chaque culture a apporté un morceau.' },
    { type: 'choix', q: 'Qui étaient les parents de l’Inca Garcilaso ?', choix: ['Un conquistador et une princesse inca', 'Deux Espagnols', 'Un roi et une reine incas'], bon: 0, aide: 'Il se dit métis.', explique: 'Un père espagnol et une mère de la famille royale inca.' },
    { type: 'trous', q: 'Mélanger.', texte: '[[La salsa]] {mezcla|mezclan} [[ritmos africanos]] {con|a} [[melodías españolas.]]', aide: 'Un sujet singulier. Mélanger… avec.', explique: '[[mezclar algo con algo]].' },
    { type: 'choix', q: 'Écoute. Que dit cette jeune femme de ses langues ?', choix: ['Elle les mélange sans s’en rendre compte.', 'Elle n’en parle qu’une.', 'Elle refuse de les mélanger.'], bon: 0, ecoute: 'Mezclo los dos idiomas sin darme cuenta.', aide: 'sin darme cuenta.', explique: '[[sin darme cuenta]] : sans m’en rendre compte.' },
    { type: 'choix', q: 'Lequel de ces mots vient d’une langue d’Amérique ?', choix: ['[[huracán]]', '[[ventana]]', '[[aceite]]'], bon: 0, aide: 'Il souffle dans les Caraïbes.', explique: '[[huracán]] vient des Caraïbes. [[ventana]] vient du latin, [[aceite]] de l’arabe.' },
    { type: 'trous', q: 'Nuancer.', texte: '[[El mestizaje es una riqueza,]] {aunque|porque} {nació|nazca} [[también de la violencia.]]', aide: 'Une concession, sur un fait historique.', explique: 'Fait réel : [[aunque]] + indicatif.' },
    { type: 'saisie', clavier: 'texte', q: 'Traduis « les racines » : [[las]] …', bon: 'raíces', aide: 'Attention à l’accent sur le i.', explique: '[[la raíz, las raíces]] : z devient c au pluriel.' },
    { type: 'choix', q: 'Lis : [[Mi bisabuelo vino de Japón, mi abuela hablaba quechua y yo bailo salsa. Cuando me piden que elija, me río.]] Pourquoi rit-elle ?', choix: ['Parce qu’on ne peut pas choisir une seule origine', 'Parce que la salsa est drôle', 'Parce qu’elle ne comprend pas la question'], bon: 0, aide: 'elegir : choisir.', explique: 'Elle est tout cela à la fois : choisir n’a pas de sens.' },
  ],
};
