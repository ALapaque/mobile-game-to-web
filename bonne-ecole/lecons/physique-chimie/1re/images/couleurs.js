import { dessin } from '../../../../js/schemas.js';
const disques = (c, t, alt, fond) => dessin('0 0 300 200', `<rect x="40" y="5" width="220" height="190" rx="12" style="fill:${fond}"/><g style="mix-blend-mode:normal"><defs><clipPath id="k${t}1"><circle cx="125" cy="75" r="52"/></clipPath><clipPath id="k${t}2"><circle cx="175" cy="75" r="52"/></clipPath></defs><circle cx="125" cy="75" r="52" style="fill:${c[0]}"/><circle cx="175" cy="75" r="52" style="fill:${c[1]}"/><circle cx="150" cy="120" r="52" style="fill:${c[2]}"/><circle clip-path="url(#k${t}1)" cx="175" cy="75" r="52" style="fill:${c[3]}"/><circle clip-path="url(#k${t}1)" cx="150" cy="120" r="52" style="fill:${c[4]}"/><circle clip-path="url(#k${t}2)" cx="150" cy="120" r="52" style="fill:${c[5]}"/><g clip-path="url(#k${t}1)"><circle clip-path="url(#k${t}2)" cx="150" cy="120" r="52" style="fill:${c[6]}"/></g></g>`, alt);
const add = disques(['#f22', '#2c2', '#24f', '#fe2', '#f3e', '#2ee', '#fff'], 'a', 'Rouge, vert et bleu superposés : jaune, magenta, cyan, et blanc au centre', '#111');
const sous = disques(['#2cf', '#f3c', '#fe2', '#33d', '#2b3', '#e22', '#111'], 's', 'Cyan, magenta et jaune superposés : bleu, vert, rouge, et noir au centre', '#fff');
export default {
  but: 'Prévoir une couleur par synthèse additive ou soustractive.',
  tuto: [
    { t: 'Trois cônes dans l’œil', texte: 'La rétine a trois sortes de **cônes**, sensibles au **rouge**, au **vert** et au **bleu**.\n\nÀ partir de ces trois **couleurs primaires** de lumière, le cerveau reconstitue toutes les autres.',
      dit: 'Ton œil ne possède que trois sortes de capteurs de couleur, les cônes : un pour le rouge, un pour le vert, un pour le bleu. Le cerveau compare leurs signaux, et reconstitue des millions de nuances. Chez une personne daltonienne, une de ces familles fonctionne mal.' },
    { t: 'Synthèse additive', texte: 'On **ajoute des lumières** : écrans, projecteurs.\n\nrouge + vert = **jaune** ; rouge + bleu = **magenta** ; vert + bleu = **cyan** ; les trois = **blanc**.',
      schema: add,
      dit: 'Quand on ajoute des lumières colorées, c’est la synthèse additive. Regarde un écran à la loupe : il n’y a que du rouge, du vert et du bleu. Rouge plus vert : jaune. Rouge plus bleu : magenta. Vert plus bleu : cyan. Et les trois ensemble font du blanc.' },
    { t: 'Synthèse soustractive', texte: 'On **retire** des couleurs à la lumière blanche : filtres, peintures, imprimantes.\n\nChaque primaire (**cyan**, **magenta**, **jaune**) absorbe sa **complémentaire**.\n\ncyan + jaune = **vert** ; les trois = **noir**.',
      schema: sous,
      dit: 'Avec des encres ou des filtres, c’est l’inverse : chacun enlève une couleur à la lumière blanche. Le cyan enlève le rouge, le magenta enlève le vert, le jaune enlève le bleu. Cyan et jaune ensemble : plus de rouge ni de bleu. Il reste du vert. Les trois : il ne reste rien, du noir.' },
    { t: 'La couleur d’un objet', texte: 'Un objet **diffuse** certaines couleurs et **absorbe** les autres. Sa couleur dépend aussi de la **lumière** reçue.\n\nUne tomate éclairée en **vert** paraît **noire** : elle absorbe le vert et n’a pas de rouge à renvoyer.',
      dit: 'Une tomate est rouge parce qu’elle renvoie le rouge, et absorbe le vert et le bleu. Éclaire-la avec une lumière verte : elle absorbe tout, et paraît noire. La couleur n’est donc pas vraiment dans l’objet : elle dépend aussi de la lumière, et de l’œil qui regarde. À toi !' },
  ],
  retenir: ['**Additive** (lumières) : R + V = jaune, R + B = magenta, V + B = cyan, les trois = **blanc**.', '**Soustractive** (encres, filtres) : C, M, J ; les trois = **noir**.', 'Complémentaires : cyan et rouge, magenta et vert, jaune et bleu.', 'La couleur d’un objet dépend de la **lumière** qui l’éclaire.'],
  exos: [
    { type: 'paires', q: 'Additionne ces lumières.', paires: [['rouge + vert', 'jaune'], ['rouge + bleu', 'magenta'], ['vert + bleu', 'cyan'], ['les trois', 'blanc']], aide: 'Synthèse additive.', explique: 'C’est ainsi que fonctionne un écran.' },
    { type: 'paires', q: 'Relie chaque couleur à sa complémentaire.', paires: [['cyan', 'rouge'], ['magenta', 'vert'], ['jaune', 'bleu']], aide: 'Ensemble, elles donnent du blanc.', explique: 'Le cyan contient vert + bleu : il lui manque le rouge.' },
    { type: 'choix', q: 'Quelle synthèse utilise une imprimante ?', choix: ['Soustractive', 'Additive', 'Aucune', 'Les deux à la fois'], bon: 0, aide: 'Les encres absorbent.', explique: 'Encres cyan, magenta et jaune (et noir) : chacune retire une couleur.' },
    { type: 'choix', q: 'Un filtre jaune suivi d’un filtre cyan, en lumière blanche. Il sort de la lumière :', choix: ['verte', 'rouge', 'bleue', 'blanche'], bon: 0, aide: 'Le jaune arrête le bleu, le cyan arrête le rouge.', explique: 'Il ne reste que le vert.' },
    { type: 'choix', q: 'Un citron (jaune) est éclairé en lumière rouge. Il paraît :', choix: ['rouge', 'jaune', 'noir', 'vert'], bon: 0, aide: 'Le jaune renvoie le rouge et le vert.', explique: 'Il ne reçoit que du rouge, qu’il sait renvoyer : il paraît rouge.' },
    { type: 'choix', q: 'Un pull bleu éclairé par une lumière rouge paraît :', choix: ['noir', 'bleu', 'magenta', 'rouge'], bon: 0, aide: 'Que renvoie-t-il ?', explique: 'Il absorbe le rouge et ne reçoit pas de bleu : rien n’est renvoyé.' },
    { type: 'trous', q: 'Un pixel d’écran.', texte: 'Rouge et vert à fond, bleu éteint : on voit du {jaune|cyan}. Tout éteint : du {noir|blanc}.', aide: 'Un écran additionne des lumières.', explique: 'R + V = jaune. Sans lumière : noir.' },
    { type: 'choix', q: 'Un objet magenta éclairé en lumière cyan paraît :', choix: ['bleu', 'rouge', 'vert', 'noir'], bon: 0, aide: 'Magenta renvoie R et B. Cyan apporte V et B.', explique: 'La seule couleur à la fois reçue et renvoyée est le bleu.' },
  ],
};
