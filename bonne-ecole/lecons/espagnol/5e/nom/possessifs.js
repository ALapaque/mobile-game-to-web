import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Dire à qui sont les choses.',
  tuto: [
    { t: 'Mon, ton, son', texte: '[[mi, tu, su]] devant un nom au singulier. Ils servent pour le masculin **et** le féminin.',
      schema: exemples(['[[mi padre, mi madre]] mon père, ma mère', '[[su casa]] sa maison'], 'es'),
      dit: 'Mon ou ma ? En espagnol, pas de question : c’est [[mi.]] [[Mi padre, mi madre.]] Ton, ta : [[tu.]] Son, sa : [[su.]]' },
    { t: 'Au pluriel', texte: 'On ajoute **-s** : [[mis, tus, sus]].',
      schema: tableau([['Une chose', 'Plusieurs'], ['[[mi libro]]', '[[mis libros]]'], ['[[tu amigo]]', '[[tus amigos]]'], ['[[su foto]]', '[[sus fotos]]']], 'es'),
      dit: 'Si je possède plusieurs choses, j’ajoute un s. [[Mis libros]], mes livres. [[Tus amigos]], tes amis. [[Sus zapatos]], ses chaussures.' },
    { t: 'Notre, votre', texte: '[[nuestro, nuestra, nuestros, nuestras]] : notre, nos.\n\n[[vuestro, vuestra, vuestros, vuestras]] : votre, vos.',
      schema: exemples(['[[nuestra casa]] notre maison', '[[vuestros libros]] vos livres'], 'es'),
      dit: 'Notre et votre s’accordent en tout. [[Nuestro perro]], notre chien. [[Nuestra casa]], notre maison. [[Nuestros amigos]], nos amis. Et pour votre : [[vuestro, vuestra.]]' },
    { t: 'Su a plusieurs sens', texte: '[[su]] peut vouloir dire **son, sa, leur**, et même **votre** quand on vouvoie.',
      schema: exemples(['[[Ana y su hermano]] Ana et son frère', '[[Mis tíos y su hija]] Mon oncle, ma tante et leur fille'], 'es'),
      dit: 'Attention à [[su]] ! [[Su coche]], c’est sa voiture, à lui ou à elle. Ou bien leur voiture, à eux. Ou encore votre voiture, si je vouvoie. C’est le reste de la phrase qui te le dit.' },
  ],
  retenir: ['[[mi, tu, su]], au pluriel [[mis, tus, sus]].', '[[nuestro, vuestro]] s’accordent en genre et en nombre.', '[[su]] : son, sa, leur, ou votre de politesse.'],
  exos: [
    { type: 'trous', q: 'Mes amis.', texte: '{mis|mi} [[amigos]]', aide: 'Il y en a plusieurs.', explique: 'Au pluriel : [[mis]].' },
    { type: 'paires', q: 'Relie chaque groupe à sa traduction.', paires: [['[[tu libro]]', 'ton livre'], ['[[sus libros]]', 'ses livres'], ['[[nuestro libro]]', 'notre livre'], ['[[mis libros]]', 'mes livres']], aide: 'nuestro ressemble à notre.', explique: '[[tu]] ton, [[sus]] ses, [[nuestro]] notre, [[mis]] mes.' },
    { type: 'choix', q: 'Écoute. De quelle maison parle-t-on ?', choix: ['Notre maison', 'Votre maison', 'Leur maison'], bon: 0, ecoute: 'Nuestra casa es azul.', aide: 'nuestra, nous.', explique: '[[nuestra casa]] : notre maison.' },
    { type: 'saisie', clavier: 'texte', q: 'Traduis « notre » : … [[profesora es simpática.]]', bon: 'nuestra', aide: 'profesora est féminin.', explique: '[[nuestra profesora]] : accord au féminin.' },
    { type: 'trous', q: 'Ana et sa famille.', texte: '[[Ana vive con]] {su|sus} [[madre y]] {sus|su} [[hermanos.]]', aide: 'Une mère, plusieurs frères.', explique: '[[su madre]] au singulier, [[sus hermanos]] au pluriel.' },
    { type: 'choix', q: '[[Mis primos y su perro]] : à qui est le chien ?', choix: ['À mes cousins', 'À moi', 'À toi'], bon: 0, aide: 'su renvoie ici à eux.', explique: '[[su]] veut dire « leur » ici : le chien de mes cousins.' },
    { type: 'saisie', clavier: 'texte', q: 'Traduis « vos » : … [[amigas son españolas.]]', bon: 'vuestras', aide: 'Féminin pluriel, en tutoyant plusieurs amis.', explique: '[[vuestras amigas]] : vos amies.' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Nos parents sont dans votre jardin. »', bon: ['Nuestros', 'padres', 'están', 'en vuestro', 'jardín.'], pieges: ['son'], aide: 'Un lieu : quel verbe être ?', explique: '[[Nuestros padres están en vuestro jardín.]] Un lieu demande [[estar]].' },
  ],
};
