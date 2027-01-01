import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Accorder le nom, l’article et l’adjectif.',
  tuto: [
    { t: 'Les articles', texte: '[[el]] et [[la]], [[los]] et [[las]] pour « le, la, les ».\n\n[[un]] et [[una]], [[unos]] et [[unas]] pour « un, une, des ».',
      schema: tableau([['', 'Masculin', 'Féminin'], ['le, la', '[[el libro]]', '[[la casa]]'], ['les', '[[los libros]]', '[[las casas]]'], ['un, une', '[[un libro]]', '[[una casa]]']], 'es'),
      dit: 'Le, la, les. En espagnol : [[el, la, los, las.]] Et un, une, des : [[un, una, unos, unas.]]' },
    { t: 'Reconnaître le genre', texte: 'Souvent masculins : **-o**, **-or**, **-aje**.\n\nSouvent féminins : **-a**, **-ción**, **-dad**.\n\nPièges : [[el problema, el día, la mano, la foto]].',
      schema: exemples(['[[la canción]] la chanson', '[[la ciudad]] la ville', '[[el problema]] le problème'], 'es'),
      dit: 'Les fins de mots t’aident. En o, or, aje : masculin. [[El libro, el color, el viaje.]] En a, ción, dad : féminin. [[La casa, la canción, la ciudad.]] Et quatre pièges : [[el problema, el día, la mano, la foto.]]' },
    { t: 'Le pluriel', texte: 'Voyelle : **+ s**. Consonne : **+ es**. **-z** devient **-ces**.\n\n[[la canción]] perd son accent au pluriel : [[las canciones]].',
      schema: tableau([['Un', 'Plusieurs'], ['[[la casa]]', '[[las casas]]'], ['[[la ciudad]]', '[[las ciudades]]'], ['[[el pez]]', '[[los peces]]'], ['[[la canción]]', '[[las canciones]]']], 'es'),
      dit: 'Au pluriel, après une voyelle, j’ajoute s. Après une consonne, e, s. [[La ciudad, las ciudades.]] Le z devient c : [[el pez, los peces.]] Et [[canción]] perd son accent : [[canciones.]]' },
    { t: 'Tout s’accorde', texte: 'L’adjectif suit le nom en genre et en nombre : [[una falda roja]], [[unos zapatos negros]].',
      schema: exemples(['[[una falda roja]] une jupe rouge', '[[unos zapatos negros]] des chaussures noires'], 'es'),
      dit: 'L’adjectif copie le nom. [[Una falda roja.]] Une jupe rouge. [[Unos zapatos negros.]] Des chaussures noires. Attention, [[zapato]] est masculin en espagnol !' },
  ],
  retenir: ['[[el, la, los, las]] et [[un, una, unos, unas]]', '**-ción** et **-dad** sont féminins : [[la canción, la ciudad]].', 'Pluriel : **-s**, **-es**, et **-z** devient **-ces**.'],
  exos: [
    { type: 'trous', q: 'Le ou la ?', texte: '{la|el} [[ciudad,]] {el|la} [[viaje,]] {la|el} [[mano]]', aide: 'Une exception se cache à la fin.', explique: '-dad est féminin, -aje masculin, et [[la mano]] est une exception.' },
    { type: 'paires', q: 'Relie chaque mot à son pluriel.', paires: [['[[el pez]]', '[[los peces]]'], ['[[la flor]]', '[[las flores]]'], ['[[el gato]]', '[[los gatos]]'], ['[[la canción]]', '[[las canciones]]']], aide: 'Regarde la dernière lettre.', explique: 'Le z devient c, la consonne prend -es, la voyelle prend -s.' },
    { type: 'saisie', clavier: 'texte', q: 'Écris au pluriel : [[la ciudad, las]] …', bon: 'ciudades', aide: 'Le mot finit par d.', explique: 'Consonne : + es, [[ciudades]].' },
    { type: 'choix', q: 'Quel groupe est correct ?', choix: ['[[unos zapatos negros]]', '[[unas zapatos negras]]', '[[unos zapatos negro]]'], bon: 0, aide: 'zapato est masculin.', explique: 'Article, nom et adjectif s’accordent : [[unos zapatos negros]].' },
    { type: 'choix', q: 'Écoute. Qu’as-tu entendu ?', choix: ['[[las canciones nuevas]]', '[[la canción nueva]]', '[[las ciudades nuevas]]'], bon: 0, ecoute: 'las canciones nuevas', aide: 'Tout est au pluriel.', explique: '[[las canciones nuevas]] : les nouvelles chansons.' },
    { type: 'saisie', clavier: 'texte', q: 'Écris au pluriel : [[una vez, dos]] …', bon: 'veces', aide: 'z devient…', explique: '[[vez]] devient [[veces]] : deux fois.' },
    { type: 'trous', q: 'Un problème à accorder.', texte: '[[Tengo]] {un|una} [[problema]] {pequeño|pequeña} [[con]] {la|el} [[foto.]]', aide: 'Deux pièges dans la phrase.', explique: '[[el problema]] est masculin, [[la foto]] est féminin.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « J’ai une jupe blanche et des chaussures rouges. »', bon: ['Tengo', 'una falda', 'blanca', 'y', 'zapatos rojos.'], pieges: ['blanco'], aide: 'falda est féminin.', explique: '[[Tengo una falda blanca y zapatos rojos.]] La couleur suit le nom.' },
  ],
};
