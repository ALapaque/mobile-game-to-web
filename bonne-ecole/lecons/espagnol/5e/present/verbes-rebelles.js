import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Utiliser les verbes irréguliers les plus fréquents au présent.',
  tuto: [
    { t: 'Ir : aller', texte: 'Tout change ! À apprendre par cœur : [[voy, vas, va, vamos, vais, van]].\n\nOn va **à** : [[ir a]]. Et [[a]] + [[el]] devient [[al]].',
      schema: exemples(['[[Voy a la playa.]] Je vais à la plage.', '[[Voy al cine.]] Je vais au cinéma.'], 'es'),
      dit: 'Le verbe aller se dit [[ir.]] Il est très irrégulier. [[Voy, vas, va, vamos, vais, van.]] Et on ajoute [[a]] : [[Voy a la playa.]] Avec [[el]], ça donne [[al]] : [[Voy al cine.]]' },
    { t: 'Les verbes en -go', texte: 'Seul « je » est irrégulier. Il finit par **-go**.',
      schema: tableau([['', 'hacer', 'salir', 'poner'], ['je', '[[hago]]', '[[salgo]]', '[[pongo]]'], ['tu', '[[haces]]', '[[sales]]', '[[pones]]'], ['il, elle', '[[hace]]', '[[sale]]', '[[pone]]']], 'es'),
      dit: 'Certains verbes ne sont bizarres qu’à la première personne. [[Hacer]], faire : [[hago.]] [[Salir]], sortir : [[salgo.]] [[Poner]], mettre : [[pongo.]] Après, tout redevient normal : [[haces, hace.]]' },
    { t: 'Saber et ver', texte: '[[saber]] (savoir) : [[sé, sabes, sabe]].\n\n[[ver]] (voir) : [[veo, ves, ve]].',
      schema: exemples(['[[No lo sé.]] Je ne sais pas.', '[[Veo una película.]] Je regarde un film.'], 'es'),
      dit: 'Encore deux. Savoir : [[sé, sabes, sabe.]] [[No lo sé]], je ne sais pas. Et voir : [[veo, ves, ve.]] [[Veo la tele.]] Je regarde la télé.' },
    { t: 'Conocer', texte: 'Les verbes en **-cer** comme [[conocer]] (connaître) ajoutent un z à « je » : [[conozco, conoces, conoce]].',
      schema: exemples(['[[Conozco Madrid.]] Je connais Madrid.'], 'es'),
      dit: 'Dernier rebelle : [[conocer]], connaître. Je connais : [[conozco.]] Tu connais : [[conoces.]] [[Conozco a tu hermano.]] Je connais ton frère.' },
  ],
  retenir: ['[[ir]] : [[voy, vas, va, vamos, vais, van]]', '« je » en -go : [[hago, salgo, pongo, tengo]]', '[[sé]] je sais, [[veo]] je vois, [[conozco]] je connais', '[[a]] + [[el]] = [[al]]'],
  exos: [
    { type: 'trous', q: 'Je vais au cinéma.', texte: '{Voy|Va} {al|a la} [[cine.]]', aide: 'cine est masculin.', explique: '[[voy]] : je vais. [[a]] + [[el cine]] = [[al cine]].' },
    { type: 'paires', q: 'Relie chaque infinitif à sa forme « je ».', paires: [['[[hacer]]', '[[hago]]'], ['[[salir]]', '[[salgo]]'], ['[[saber]]', '[[sé]]'], ['[[ver]]', '[[veo]]'], ['[[ir]]', '[[voy]]']], aide: 'Le verbe ir ne se ressemble pas du tout.', explique: '[[hago, salgo, sé, veo, voy]].' },
    { type: 'saisie', clavier: 'texte', q: 'Conjugue [[poner]] : [[Yo]] … [[la mesa.]]', bon: 'pongo', aide: 'Un verbe en -go.', explique: '[[pongo la mesa]] : je mets la table.' },
    { type: 'choix', q: 'Écoute. Où vont-ils ?', choix: ['À la montagne', 'À la plage', 'Au marché'], bon: 0, ecoute: 'Mañana van a la montaña.', aide: 'Le mot a un ñ.', explique: '[[van a la montaña]] : ils vont à la montagne.' },
    { type: 'trous', q: 'Attention aux personnes.', texte: '[[Yo]] {salgo|sale} [[a las ocho y mi hermano]] {sale|salgo} [[a las nueve.]]', aide: 'Seul « je » est irrégulier.', explique: '[[salgo]] pour je, [[sale]] pour lui.' },
    { type: 'saisie', clavier: 'texte', q: 'Traduis « je connais » : … [[esta canción.]]', bon: 'conozco', aide: 'Un z et un c.', explique: '[[conocer]] donne [[conozco]].' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Nous allons à l’école à pied. »', bon: ['Vamos', 'a la escuela', 'a pie.'], pieges: ['Van', 'Voy'], aide: 'Nous : -mos.', explique: '[[vamos]] : nous allons.' },
    { type: 'trous', q: 'Le samedi de Tomás.', texte: '[[Tomás]] {hace|hago} [[deporte y]] {ve|veo} [[la tele. Yo no]] {sé|sabe} [[qué hace por la tarde.]]', aide: 'Il, il, puis je.', explique: '[[hace]] et [[ve]] pour lui, [[sé]] pour moi.' },
  ],
};
