import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Nommer les pièces et dire où sont les choses.',
  tuto: [
    { t: 'Les pièces', texte: 'Une maison : [[una casa]]. Un appartement : [[un piso]].',
      schema: tableau([['Espagnol', 'Français'], ['[[la cocina]]', 'la cuisine'], ['[[el salón]]', 'le salon'], ['[[el dormitorio]]', 'la chambre'], ['[[el cuarto de baño]]', 'la salle de bains']], 'es'),
      dit: 'Visite guidée ! [[La cocina]], la cuisine. [[El salón]], le salon. [[El dormitorio]], la chambre. [[El cuarto de baño]], la salle de bains. [[La terraza]], la terrasse.' },
    { t: 'Les meubles', texte: '[[la cama]] : le lit. [[la mesa]] : la table. [[la silla]] : la chaise. [[el armario]] : l’armoire. [[la ventana]] : la fenêtre.',
      schema: exemples(['[[En mi dormitorio hay una cama.]] Dans ma chambre, il y a un lit.'], 'es'),
      dit: 'Dans ma chambre : [[la cama]], le lit. [[El armario]], l’armoire. [[La mesa]], la table. [[La silla]], la chaise. Et [[la ventana]], la fenêtre.' },
    { t: 'Où est-ce ?', texte: '[[en]] : dans, sur. [[encima de]] : sur. [[debajo de]] : sous. [[delante de]] : devant. [[detrás de]] : derrière. [[al lado de]] : à côté de.',
      schema: tableau([['Espagnol', 'Contraire'], ['[[encima de]]', '[[debajo de]]'], ['[[delante de]]', '[[detrás de]]'], ['[[cerca de]]', '[[lejos de]]']], 'es'),
      dit: 'Où est le chat ? [[Encima de la mesa]], sur la table. [[Debajo de la cama]], sous le lit. [[Detrás de la puerta]], derrière la porte. [[Al lado de la ventana]], à côté de la fenêtre.' },
    { t: 'De + el = del', texte: 'Comme « de + le » devient « du », [[de]] + [[el]] devient [[del]].',
      schema: exemples(['[[al lado del armario]] à côté de l’armoire', '[[debajo de la silla]] sous la chaise'], 'es'),
      dit: 'Attention à une contraction, comme en français. De plus le donne du. En espagnol, [[de]] et [[el]] donnent [[del.]] [[Al lado del armario]], à côté de l’armoire.' },
  ],
  retenir: ['[[la cocina, el salón, el dormitorio, el cuarto de baño]]', '[[encima de]] et [[debajo de]], [[delante de]] et [[detrás de]].', '[[de]] + [[el]] = [[del]].'],
  exos: [
    { type: 'paires', q: 'Relie chaque action à sa pièce.', paires: [['cuisiner', '[[la cocina]]'], ['dormir', '[[el dormitorio]]'], ['se doucher', '[[el cuarto de baño]]'], ['regarder la télé', '[[el salón]]']], aide: 'dormitorio vient de dormir.', explique: '[[cocina]] cuisine, [[dormitorio]] chambre, [[cuarto de baño]] salle de bains, [[salón]] salon.' },
    { type: 'trous', q: 'Le chat est sous la table.', texte: '[[El gato está]] {debajo|encima} [[de la mesa.]]', aide: 'Sous, c’est en bas.', explique: '[[debajo de]] : sous. [[encima de]] : sur.' },
    { type: 'choix', q: 'Écoute. Où est le livre ?', choix: ['Sur la chaise', 'Sous la chaise', 'Derrière la chaise'], bon: 0, ecoute: 'El libro está encima de la silla.', aide: 'encima, c’est en haut.', explique: '[[encima de la silla]] : sur la chaise.' },
    { type: 'trous', q: 'La contraction.', texte: '[[al lado]] {del|de el} [[salón, detrás]] {de la|del} [[puerta]]', aide: 'salón est masculin, puerta féminin.', explique: '[[de]] + [[el]] devient [[del]]. [[de la]] ne change pas.' },
    { type: 'saisie', clavier: 'texte', q: 'Écris en espagnol : le lit.  [[la]] …', bon: 'cama', aide: 'On y dort. Quatre lettres.', explique: '[[la cama]] : le lit. [[el lecho]] existe aussi, mais on ne le dit presque jamais.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « La fenêtre est derrière l’armoire. »', bon: ['La ventana', 'está', 'detrás', 'del', 'armario.'], pieges: ['de'], aide: 'armario est masculin.', explique: '[[detrás del armario]] : [[de]] + [[el]] = [[del]].' },
    { type: 'choix', q: 'Quel est le contraire de [[delante de]] ?', choix: ['[[detrás de]]', '[[al lado de]]', '[[encima de]]'], bon: 0, aide: 'Devant et…', explique: '[[delante]] devant, [[detrás]] derrière.' },
    { type: 'choix', q: 'Lis : [[Vivo en un piso con tres dormitorios y una terraza.]] Où habite cette personne ?', choix: ['Dans un appartement', 'Dans une maison', 'Au troisième étage'], bon: 0, aide: 'piso a deux sens, mais ici on y vit avec trois chambres.', explique: '[[un piso]] : un appartement. [[tres dormitorios]] : trois chambres.' },
  ],
};
