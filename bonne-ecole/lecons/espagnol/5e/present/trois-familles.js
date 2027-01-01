import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Conjuguer les verbes réguliers en -ar, -er, -ir.',
  tuto: [
    { t: 'L’infinitif en -r', texte: 'Tous les infinitifs finissent par **-ar**, **-er** ou **-ir**.',
      schema: exemples(['[[hablar]] parler', '[[comer]] manger', '[[vivir]] vivre'], 'es'),
      dit: 'En espagnol, un verbe à l’infinitif finit toujours par r. A, r, comme [[hablar.]] E, r, comme [[comer.]] I, r, comme [[vivir.]] Cette fin te dit comment le conjuguer.' },
    { t: 'Le tableau à connaître', texte: 'On enlève la fin de l’infinitif et on ajoute la terminaison.\n\n[[vivir]] se conjugue comme [[comer]], sauf [[vivimos]] et [[vivís]].',
      schema: tableau([['', 'hablar', 'comer'], ['je', '[[hablo]]', '[[como]]'], ['tu', '[[hablas]]', '[[comes]]'], ['il, elle', '[[habla]]', '[[come]]'], ['nous', '[[hablamos]]', '[[comemos]]'], ['vous', '[[habláis]]', '[[coméis]]'], ['ils, elles', '[[hablan]]', '[[comen]]']], 'es'),
      dit: 'Répète à voix haute. [[Hablo, hablas, habla, hablamos, habláis, hablan.]] [[Como, comes, come, comemos, coméis, comen.]] [[Vivo, vives, vive, vivimos, vivís, viven.]]' },
    { t: 'Des repères', texte: '« je » finit par **-o**. « tu » finit par **-s**. « nous » finit par **-mos**. « ils » finit par **-n**.',
      schema: tableau([['Personne', 'Repère'], ['tu', '**-s**'], ['nous', '**-mos**'], ['vous', '**-is**'], ['ils, elles', '**-n**']], 'es'),
      dit: 'Pas besoin de tout apprendre d’un coup. Retiens les repères. Je finit par o. Tu finit par s. Nous finit par mos. Et ils finit par n. Ça marche avec presque tous les verbes !' },
    { t: 'Qui parle ?', texte: 'On ne met le pronom que pour insister ou comparer.\n\n[[yo, tú, él, ella, nosotros, vosotros, ellos, ellas]]',
      schema: exemples(['[[Yo leo y tú escribes.]] Moi je lis et toi, tu écris.'], 'es'),
      dit: 'On dit [[hablo español]], sans je. Mais si je compare, j’ajoute le pronom : [[Yo hablo francés y tú hablas inglés.]] Moi je parle français, et toi, anglais.' },
  ],
  retenir: ['-ar : **-o, -as, -a, -amos, -áis, -an**', '-er : **-o, -es, -e, -emos, -éis, -en**', '-ir : **-o, -es, -e, -imos, -ís, -en**'],
  exos: [
    { type: 'paires', q: 'Relie chaque forme à la personne.', paires: [['[[hablo]]', 'je'], ['[[comes]]', 'tu'], ['[[vivimos]]', 'nous'], ['[[leen]]', 'ils']], aide: 'Repères : -o, -s, -mos, -n.', explique: '-o je, -s tu, -mos nous, -n ils.' },
    { type: 'trous', q: 'Nous parlons espagnol.', texte: '{Hablamos|Habláis} [[español.]]', aide: 'Nous : -mos.', explique: '-mos est le repère de nous.' },
    { type: 'saisie', clavier: 'texte', q: 'Conjugue [[beber]] : [[Ella]] … [[agua.]]', bon: 'bebe', aide: 'Elle, famille en -er.', explique: '[[beb-]] + -e : [[bebe]].' },
    { type: 'choix', q: 'Écoute. Qui habite à Valence ?', choix: ['Nous', 'Vous', 'Ils'], bon: 0, ecoute: 'Vivimos en Valencia.', aide: 'La fin est -imos.', explique: '[[vivimos]] : nous habitons.' },
    { type: 'saisie', clavier: 'texte', q: 'Conjugue [[escribir]] : [[Nosotros]] … [[un cuento.]]', bon: 'escribimos', aide: 'Famille en -ir, et le repère -mos.', explique: '-ir donne -imos : [[escribimos]].' },
    { type: 'trous', q: 'Trois verbes, trois familles.', texte: '[[Mis padres]] {trabajan|trabajen}, {comen|coman} [[y]] {leen|lean} [[juntos.]]', aide: 'Ils : -an pour -ar, -en pour -er.', explique: '[[trabajar]] donne [[trabajan]]. [[comer]] et [[leer]] donnent [[comen]] et [[leen]].' },
    { type: 'ordre', q: 'Remets dans l’ordre : « Moi j’étudie et toi tu danses. »', bon: ['Yo', 'estudio', 'y', 'tú', 'bailas.'], pieges: ['baila'], aide: 'Deux personnes que l’on compare.', explique: '[[Yo estudio y tú bailas.]] Ici, les pronoms servent à comparer.' },
    { type: 'saisie', clavier: 'texte', q: 'Conjugue [[abrir]] : [[Vosotros]] … [[la puerta.]]', bon: 'abrís', aide: 'Famille en -ir, et un accent.', explique: '[[vosotros]] : -ís, avec un accent, donc [[abrís]].' },
  ],
};
