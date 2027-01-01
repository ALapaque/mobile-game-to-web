import { frise, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Comprendre *Mes forêts* et son parcours, « La poésie, la nature, l’intime ».',
  tuto: [
    { t: 'Une voix d’aujourd’hui', texte: '**Hélène Dorion**, poète **québécoise** née en 1958, publie *Mes forêts* en **2021**.\n\nLe titre dit tout : **forêts**, au pluriel, et **mes**, l’intime.',
      dit: 'Hélène Dorion est une poète québécoise, notre contemporaine. Son livre paraît en deux mille vingt et un. Lis bien le titre. Forêts, c’est la nature, au pluriel. Mes, c’est l’intime. Le paysage du dehors et le paysage du dedans ne font qu’un.' },
    { t: 'Un chemin en quatre parties', texte: 'Entre elles revient un poème qui commence par « Mes forêts ».',
      schema: frise([['1', 'L’**écorce** incertaine'], ['2', 'Une chute de **galets**'], ['3', 'L’onde du **chaos**'], ['4', 'Le bruissement du **temps**', 1]]),
      dit: 'Le recueil se traverse comme une forêt. D’abord l’écorce, les arbres, les éléments. Puis les fragilités. Puis le chaos du monde, les écrans, les catastrophes. Enfin le temps long, celui des origines. Un poème revient plusieurs fois et sert de balise : il commence par les mots mes forêts.' },
    { t: 'Une forme qui respire', texte: 'Le blanc de la page est une **clairière**.',
      schema: tableau([['Choix', 'Effet'], ['**vers libres**', 'un souffle naturel'], ['presque **pas de ponctuation**', 'le sens reste ouvert'], ['des **blancs**', 'le silence, l’air']]),
      dit: 'Pas de rimes obligées, presque pas de ponctuation, et beaucoup de blanc. Le lecteur avance sans barrière, et choisit parfois où s’arrêter. Les blancs sont des silences, des clairières. Lis-le à voix haute : tu entendras le souffle.' },
    { t: 'Nature et intime', texte: 'La forêt est une **métaphore** de soi : **racines** (l’origine), **branches** (le désir), **ombre** (la peur).\n\nOn ne décrit pas un décor : on se **découvre**.',
      dit: 'Que fait la forêt dans ces poèmes ? Ce n’est pas un décor de carte postale. Les racines parlent des origines. Les branches, de l’élan. L’ombre, de la peur. En marchant parmi les arbres, la poète descend en elle-même. Le lecteur aussi.' },
    { t: 'Un monde blessé', texte: 'Le recueil fait entrer les **crises** : violence, écrans, climat, solitude.\n\nLa poésie n’apporte pas de solution : elle apprend à **ralentir**, à **écouter**, à habiter autrement.',
      dit: 'Mais la forêt n’est pas un refuge fermé. Le chaos du monde y pénètre : la violence, les machines, la planète qui souffre. La poésie ne répare pas tout cela. Elle invite à ralentir, à écouter, à retrouver un lien. C’est déjà beaucoup. À toi !' },
  ],
  retenir: ['**2021**, Québec, poésie en **vers libres**.', 'Titre : **nature** (forêts) + **intime** (mes).', '**Blancs** et absence de ponctuation : un souffle.', 'La forêt : métaphore de **soi** et image d’un monde fragile.'],
  exos: [
    { type: 'choix', q: 'Que signale le mot « mes » dans le titre ?', choix: ['L’intime', 'La propriété d’un terrain', 'Le nombre d’arbres', 'L’histoire du Québec'], bon: 0, aide: '« La poésie, la nature, l’… ».', explique: 'Ces forêts sont aussi **intérieures**.' },
    { type: 'trous', q: 'Complète.', texte: 'Le recueil est écrit en vers {libres|réguliers}. Il y a très {peu|trop} de ponctuation.', aide: 'Y a-t-il des rimes obligées ?', explique: 'La forme **respire** comme une marche.' },
    { type: 'paires', q: 'Relie chaque image à son sens possible.', paires: [['racines', 'l’origine'], ['branches', 'l’élan, le désir'], ['ombre', 'la peur'], ['clairière', 'une pause, une lumière']], aide: 'Pense à la forme de chaque chose.', explique: 'L’interprétation doit toujours s’appuyer sur le **texte**.' },
    { type: 'choix', q: 'Quel est l’effet d’un poème qui revient plusieurs fois ?', choix: ['Il guide le lecteur comme une balise', 'Il montre un oubli', 'Il termine le livre', 'Il contredit les autres'], bon: 0, aide: 'Comment se repère-t-on en forêt ?', explique: 'La reprise crée un **rythme** d’ensemble.' },
    { type: 'choix', q: 'À quoi sert le blanc autour des vers ?', choix: ['À faire entendre le silence', 'À économiser l’encre', 'À dessiner une carte', 'À remplacer les rimes'], bon: 0, aide: 'Que fait-on quand on s’arrête de lire ?', explique: 'Le blanc fait **partie** du poème.' },
    { type: 'choix', q: 'Quelle différence avec un poète romantique face à la nature ?', choix: ['La nature est aussi menacée, pas seulement consolante', 'Il n’y a aucun « je »', 'La nature est absente', 'Le poème rime davantage'], bon: 0, aide: 'Dans quelle époque écrit-elle ?', explique: 'L’écho **écologique** est propre à notre temps.' },
    { type: 'choix', q: 'Quelle phrase est une vraie interprétation ?', choix: ['L’absence de ponctuation laisse le lecteur tracer son chemin', 'Il n’y a pas de ponctuation', 'La forêt a des arbres', 'Le recueil date de 2021'], bon: 0, aide: 'Procédé, puis effet.', explique: 'La forme **imite** la marche en forêt.' },
    { type: 'choix', q: 'Vrai ou faux : Dans *Mes forêts*, la nature n’est qu’un décor.', choix: ['Vrai', 'Faux'], fixe: 1, bon: 1, aide: 'Que découvre-t-on en y entrant ?', explique: 'Elle est un **chemin vers soi** et un monde à protéger.' },
  ],
};
