import { tableau, exemples } from '../../../../js/schemas.js';
export default {
  but: 'Distinguer le fantastique du merveilleux et repérer l’hésitation.',
  tuto: [
    { t: 'Une fissure dans le réel', texte: 'Le récit commence dans un monde **normal**. Puis un événement **inexplicable** survient.\n\nEst-ce surnaturel ? Une illusion ? La folie ? Le lecteur **hésite** : voilà le **fantastique**.',
      dit: 'Tout est normal. Une maison, une soirée, un homme ordinaire. Et soudain, un objet bouge. Est-ce un fantôme ? Un courant d’air ? Devient-il fou ? Le lecteur ne sait pas. Cette hésitation, c’est le cœur du fantastique.' },
    { t: 'Trois genres voisins', texte: 'Comment réagit-on face à l’étrange ?',
      schema: tableau([['Genre', 'Le surnaturel…'], ['merveilleux', 'est normal, personne ne s’étonne'], ['fantastique', 'fait peur et fait douter'], ['science-fiction', 's’explique par la science']]),
      dit: 'Ne confonds pas trois voisins. Dans le merveilleux, une fée apparaît, et personne ne s’étonne. Dans la science-fiction, une machine ou une découverte explique tout. Dans le fantastique, on ne sait pas, et on a peur.' },
    { t: 'Les mots du doute', texte: 'Ils tiennent le lecteur entre deux explications.\n**Modalisateurs** : *sembler, croire, peut-être, sans doute, comme si*.',
      schema: exemples(['Il me ==sembla== que la statue souriait.', '==On eût dit== un regard.', '==Peut-être== avais-je rêvé…']),
      dit: 'Le doute s’écrit avec des mots. Il me sembla. Peut-être. On eût dit. Comme si. On appelle ces mots des modalisateurs : ils montrent que celui qui parle n’est pas sûr. Retire-les, et le fantastique s’effondre.' },
    { t: 'Un narrateur fragile', texte: 'Souvent, le récit est à la **première personne**. Le narrateur est seul, fiévreux, fatigué, il fait nuit.\n\nPeut-on lui faire **confiance** ? Dans *Le Horla* de **Maupassant**, un homme se croit hanté par un être invisible : son **journal** nous enferme avec lui.',
      dit: 'Qui raconte ? Le plus souvent, je. Un homme seul, la nuit, fatigué ou malade. Peut-on le croire ? Dans Le Horla, de Maupassant, un homme écrit dans son journal qu’un être invisible boit son eau et vole sa volonté. Est-il hanté, ou fou ? Le texte ne tranche pas.' },
    { t: 'La fin ouverte', texte: 'Il reste souvent un **indice matériel** : une trace, un objet.\n\nDans *La Vénus d’Ille* de **Mérimée**, une statue de bronze semble avoir tué un jeune marié. Mais rien n’est prouvé.',
      dit: 'Et à la fin ? Rien n’est tout à fait réglé. Il reste une trace, un objet qui ne devrait pas être là. Dans La Vénus d’Ille, de Mérimée, un jeune marié est retrouvé mort, comme serré par des bras de métal. La statue ? Un rival ? À toi de décider.' },
  ],
  retenir: ['**Fantastique** : hésitation entre explication rationnelle et surnaturelle.', '**Merveilleux** : le surnaturel est accepté. **Science-fiction** : la science explique.', 'Les **modalisateurs** disent le doute : *sembler, peut-être, comme si*.'],
  exos: [
    { type: 'choix', q: 'Qu’est-ce qui définit le fantastique ?', choix: ['L’hésitation devant un fait inexplicable', 'La présence d’une fée', 'Un voyage dans l’espace', 'Une fin heureuse'], bon: 0, aide: 'Le lecteur ne sait pas…', explique: 'Entre la raison et le surnaturel, le récit ne tranche pas.' },
    { type: 'paires', q: 'Relie chaque situation à son genre.', paires: [['Un tapis vole, c’est normal.', 'merveilleux'], ['Ce portrait a-t-il cligné ?', 'fantastique'], ['Une machine remonte le temps.', 'science-fiction']], aide: 'Normal, douteux ou scientifique ?', explique: 'C’est la réaction au phénomène qui fait le genre.' },
    { type: 'trous', q: 'Installe le doute.', texte: 'Il me {sembla|prouva} que le rideau respirait. C’était {peut-être|évidemment} le vent.', aide: 'Choisis les modalisateurs.', explique: '*sembla* et *peut-être* maintiennent l’incertitude.' },
    { type: 'choix', q: 'Quelle phrase contient un modalisateur ?', choix: ['On aurait dit un murmure.', 'Le vent soufflait.', 'La porte est en bois.', 'Il prit la lampe.'], bon: 0, aide: 'Cherche celle qui n’affirme pas.', explique: '« On aurait dit » compare sans affirmer : le doute est là.' },
    { type: 'choix', q: 'Pourquoi le « je » est-il fréquent dans le fantastique ?', choix: ['On ne peut pas vérifier ce qu’il raconte', 'C’est plus facile à écrire', 'Il sait tout', 'Il est toujours menteur'], bon: 0, aide: 'Peut-on lui faire confiance ?', explique: 'Nous n’avons que sa parole : impossible de savoir s’il délire.' },
    { type: 'ordre', q: 'Remets dans l’ordre la construction d’un récit fantastique.', bon: ['Un cadre quotidien et calme', 'Un premier détail étrange', 'La peur et le doute grandissent', 'Une fin sans explication certaine'], aide: 'Le réel d’abord.', explique: 'Plus le cadre est ordinaire, plus la fissure inquiète.' },
    { type: 'choix', q: 'Dans quel texte le narrateur tient-il le journal de sa propre peur ?', choix: ['*Le Horla*', '*La Parure*', '*Germinal*', '*Le Cid*'], bon: 0, aide: 'Un être invisible de Maupassant.', explique: 'La forme du journal nous fait vivre son angoisse jour après jour.' },
    { type: 'choix', q: 'Vrai ou faux : Dans un récit fantastique, la dernière page donne toujours l’explication rationnelle.', choix: ['Vrai', 'Faux'], fixe: 1, bon: 1, aide: 'Et l’indice matériel ?', explique: 'Une explication certaine détruirait le doute, donc le fantastique.' },
  ],
};
