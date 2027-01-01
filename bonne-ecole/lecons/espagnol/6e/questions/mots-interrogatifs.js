import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Poser des questions simples et y répondre.',
  tuto: [
    { t: 'Le ton suffit', texte: 'Pour une question à laquelle on répond oui ou non, l’ordre des mots ne change pas forcément. On monte la voix et on met **¿ … ?**',
      schema: exemples(['[[¿Hablas español?]] Est-ce que tu parles espagnol ?', '[[Sí, un poco.]] Oui, un peu.'], 'es'),
      dit: 'Poser une question, c’est facile : il suffit de monter la voix. [[Hablas español.]] Tu parles espagnol. [[¿Hablas español?]] Tu parles espagnol ? L’espagnol n’a rien pour traduire est-ce que.' },
    { t: 'Les mots pour demander', texte: 'Ils portent tous un **accent écrit**.',
      schema: tableau([['Espagnol', 'Français'], ['[[¿Qué?]]', 'que, quoi'], ['[[¿Quién?]]', 'qui'], ['[[¿Dónde?]]', 'où'], ['[[¿Cuándo?]]', 'quand'], ['[[¿Cómo?]]', 'comment']], 'es'),
      dit: 'Voici les mots qui ouvrent une question. [[¿Qué?]] quoi. [[¿Quién?]] qui. [[¿Dónde?]] où. [[¿Cuándo?]] quand. [[¿Cómo?]] comment. Ils portent tous un accent.' },
    { t: 'Combien ? Pourquoi ?', texte: '[[¿Cuántos?]] avec un nom masculin, [[¿Cuántas?]] avec un nom féminin.\n\n[[¿Por qué?]] : pourquoi. On répond [[porque]], en un mot.',
      schema: exemples(['[[¿Cuántos hermanos tienes?]] Combien de frères as-tu ?', '[[¿Por qué? Porque sí.]] Pourquoi ? Parce que !'], 'es'),
      dit: 'Combien s’accorde : [[¿Cuántos libros? ¿Cuántas mesas?]] Et pour pourquoi, on dit [[¿por qué?]] en deux mots. On répond [[porque]], parce que, en un seul mot.' },
    { t: 'Le verbe juste après', texte: 'Après le mot interrogatif vient **le verbe**, puis le sujet.',
      schema: exemples(['[[¿Dónde vive Ana?]] Où habite Ana ?', '[[¿Qué come el gato?]] Que mange le chat ?'], 'es'),
      dit: 'Après le mot interrogatif, on met le verbe tout de suite. [[¿Dónde vive Ana?]] Où habite Ana ? [[¿Qué come el gato?]] Que mange le chat ? Maintenant, interroge tes amis !' },
  ],
  retenir: ['[[¿qué? ¿quién? ¿dónde? ¿cuándo? ¿cómo?]] : toujours un accent.', '[[¿cuántos?]] ou [[¿cuántas?]] selon le nom.', '[[¿por qué?]] pour demander, [[porque]] pour répondre.'],
  exos: [
    { type: 'paires', q: 'Relie chaque mot à sa traduction.', paires: [['[[¿Dónde?]]', 'où'], ['[[¿Quién?]]', 'qui'], ['[[¿Cuándo?]]', 'quand'], ['[[¿Cómo?]]', 'comment'], ['[[¿Qué?]]', 'quoi']], aide: 'cuándo ressemble à quand.', explique: '[[dónde]] où, [[quién]] qui, [[cuándo]] quand, [[cómo]] comment, [[qué]] quoi.' },
    { type: 'trous', q: 'Où habites-tu ?', texte: '{¿Dónde|¿Cuándo} [[vives?]]', aide: 'On demande un lieu.', explique: '[[dónde]] demande un lieu, [[cuándo]] un moment.' },
    { type: 'choix', q: 'Écoute la question. Quelle réponse convient ?', choix: ['[[Es mi hermana.]]', '[[Es un libro.]]', '[[En Madrid.]]'], bon: 0, ecoute: '¿Quién es?', aide: 'On demande qui.', explique: '[[¿Quién es?]] demande une personne : [[Es mi hermana.]]' },
    { type: 'choix', q: '[[¿Cuántos años tienes?]] Quelle réponse convient ?', choix: ['[[Tengo once.]]', '[[Soy Ana.]]', '[[En casa.]]'], bon: 0, aide: 'On demande un nombre.', explique: '[[¿Cuántos años tienes?]] demande l’âge.' },
    { type: 'saisie', clavier: 'texte', q: 'Complète : [[¿]] … [[te llamas?]] (comment)', bon: 'cómo', aide: 'N’oublie pas l’accent.', explique: '[[¿Cómo te llamas?]] Le mot interrogatif porte un accent.' },
    { type: 'trous', q: 'Combien ?', texte: '{¿Cuántas|¿Cuántos} [[sillas hay?]]', aide: 'Silla est féminin.', explique: '[[silla]] est féminin : [[cuántas]].' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Où habite ton cousin ? »', bon: ['¿Dónde', 'vive', 'tu', 'primo?'], pieges: ['vives'], aide: 'Le mot interrogatif, puis le verbe.', explique: '[[¿Dónde vive tu primo?]] [[tu primo]], c’est « il » : [[vive]].' },
    { type: 'trous', q: 'Une petite conversation.', texte: '{¿Por qué|¿Porque} [[estudias español?]] {Porque|Por qué} [[me gusta.]]', aide: 'La question en deux mots, la réponse en un.', explique: '[[¿por qué?]] demande, [[porque]] répond.' },
  ],
};
