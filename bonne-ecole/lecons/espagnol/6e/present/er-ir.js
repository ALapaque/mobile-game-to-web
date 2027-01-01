import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Conjuguer au présent les verbes en -er et en -ir.',
  tuto: [
    { t: 'Deux familles presque jumelles', texte: 'Les verbes en **-er** et en **-ir** se ressemblent : quatre formes sur six ont les mêmes terminaisons.',
      schema: exemples(['[[Como fruta.]] Je mange des fruits.', '[[Vivo en París.]] J’habite à Paris.'], 'es'),
      dit: 'Bonne nouvelle : les deux autres familles sont presque jumelles. Prenons [[comer]], manger, et [[vivir]], vivre.' },
    { t: 'Les terminaisons', texte: 'Seules les formes de **nous** et **vous** sont différentes.',
      schema: tableau([['', 'comer', 'vivir'], ['je', '[[como]]', '[[vivo]]'], ['tu', '[[comes]]', '[[vives]]'], ['il, elle', '[[come]]', '[[vive]]'], ['nous', '[[comemos]]', '[[vivimos]]'], ['vous', '[[coméis]]', '[[vivís]]'], ['ils, elles', '[[comen]]', '[[viven]]']], 'es'),
      dit: 'Écoute. [[Como, comes, come, comemos, coméis, comen.]] Et maintenant : [[Vivo, vives, vive, vivimos, vivís, viven.]] Seuls nous et vous changent.' },
    { t: 'Des verbes utiles', texte: '[[leer]] : lire. [[beber]] : boire. [[aprender]] : apprendre. [[escribir]] : écrire. [[abrir]] : ouvrir.',
      schema: exemples(['[[Leo un libro.]] Je lis un livre.', '[[Escribes muy bien.]] Tu écris très bien.'], 'es'),
      dit: 'Voici des verbes pour la classe et la maison. [[Leer]], lire. [[Beber]], boire. [[Aprender]], apprendre. [[Escribir]], écrire. [[Abrir]], ouvrir.' },
    { t: 'Comparer avec -ar', texte: 'Pour « tu » : -ar donne **-as**, les deux autres donnent **-es**.\n\nPour « je », c’est toujours **-o**.',
      dit: 'Compare avec la première famille. [[Hablas, comes, vives.]] A, s, puis e, s, puis e, s. Et pour je, c’est toujours o : [[hablo, como, vivo.]]' },
  ],
  retenir: ['-er : **-o, -es, -e, -emos, -éis, -en**.', '-ir : **-o, -es, -e, -imos, -ís, -en**.', 'Pour « je », c’est -o dans les trois familles.'],
  exos: [
    { type: 'trous', q: 'Je mange et tu bois.', texte: '{Como|Comes} [[y tú]] {bebes|bebas}.', aide: 'beber est en -er.', explique: '[[como]] : je mange. [[beber]] est en -er, donc [[bebes]].' },
    { type: 'paires', q: 'Relie chaque verbe à sa traduction.', paires: [['[[leer]]', 'lire'], ['[[escribir]]', 'écrire'], ['[[beber]]', 'boire'], ['[[abrir]]', 'ouvrir'], ['[[aprender]]', 'apprendre']], aide: 'escribir ressemble à écrire.', explique: '[[leer]] lire, [[escribir]] écrire, [[beber]] boire, [[abrir]] ouvrir, [[aprender]] apprendre.' },
    { type: 'saisie', clavier: 'texte', q: 'Conjugue [[vivir]] : [[Yo]] … [[en Lyon.]]', bon: 'vivo', aide: 'Je : toujours la même lettre.', explique: 'Pour « je », -o : [[vivo]].' },
    { type: 'choix', q: 'Écoute. Que font-ils ?', choix: ['Ils lisent un livre.', 'Ils écrivent un livre.', 'Il lit un livre.'], bon: 0, ecoute: 'Leen un libro.', aide: 'Le verbe finit par -en.', explique: '[[leen]] : ils lisent. Pour un seul, on dirait [[lee]].' },
    { type: 'trous', q: 'Nous, avec -er et -ir.', texte: '[[En clase]] {aprendemos|aprendimos} [[y]] {escribimos|escribemos}.', aide: 'aprender est en -er, escribir en -ir. On est au présent.', explique: '-er donne -emos, -ir donne -imos.' },
    { type: 'saisie', clavier: 'texte', q: 'Conjugue [[comer]] : [[¿Tú]] … [[carne?]]', bon: 'comes', aide: 'Tu, famille en -er.', explique: '[[com-]] + -es : [[comes]].' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Mes cousins habitent au Chili. »', bon: ['Mis', 'primos', 'viven', 'en Chile.'], pieges: ['vive'], aide: 'Ils sont plusieurs.', explique: '[[mis primos]], c’est « ils » : [[viven]].' },
    { type: 'trous', q: 'Les trois familles ensemble.', texte: '[[Marta]] {estudia|estudie}, {lee|lea} [[y]] {escribe|escriba}.', aide: 'Elle : -a pour la famille -ar, -e pour les deux autres.', explique: '[[estudiar]] donne [[estudia]] ; [[leer]] et [[escribir]] donnent [[lee]] et [[escribe]].' },
  ],
};
