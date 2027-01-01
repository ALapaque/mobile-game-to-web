import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Comprendre *La Rage de l’expression* et son parcours, « Dans l’atelier du poète ».',
  tuto: [
    { t: 'Montrer le chantier', texte: '**Francis Ponge** publie *La Rage de l’expression* en **1952**. Il y donne ses **brouillons** : notes datées, reprises, définitions, ratures.\n\nL’œuvre, ce n’est plus le résultat : c’est la **recherche**.',
      dit: 'D’habitude, un poète cache ses brouillons. Francis Ponge fait l’inverse. Il publie ses notes, ses essais, ses échecs. Le lecteur entre dans l’atelier. On ne visite pas une statue finie, on regarde le sculpteur taper sur la pierre.' },
    { t: 'Les choses d’abord', texte: 'Une guêpe, un œillet, un mimosa, un oiseau, un bois de pins, un ciel de Provence.\n\nPonge veut dire **l’objet** tel qu’il est, sans pleurer dessus. Il se méfie du **lyrisme**.',
      dit: 'De quoi parle-t-il ? D’une guêpe. D’un œillet. D’un bois de pins. Pas de grandes passions. Ponge se méfie des poètes qui parlent d’eux à travers les fleurs. Il veut donner la parole aux choses, et trouver les mots qui leur vont.' },
    { t: 'Une règle stricte', texte: 'Le premier texte, *Berges de la Loire*, fixe la loi : quand le joli mot **trahit** la chose, on **jette le mot**.\n\nL’objet a toujours **raison**.',
      dit: 'Le livre s’ouvre sur une promesse. Si une belle formule ne correspond pas exactement à l’objet, tant pis pour la formule. On recommence. C’est une morale autant qu’une méthode : ne pas mentir, même joliment.' },
    { t: 'Pourquoi « la rage » ?', texte: 'Ses outils : le **dictionnaire**, l’étymologie, les sons, la **variation**.',
      schema: tableau([['Sens', 'Dans le livre'], ['la **colère**', 'les mots résistent'], ['la **passion**', 'il recommence, encore'], ['l’**énergie**', 'rien n’est jamais fini']]),
      dit: 'La rage, c’est la colère, parce que les mots résistent. C’est aussi la passion, parce qu’il recommence sans fin. Il ouvre le dictionnaire, il fouille l’origine des mots, il essaie dix versions de la même phrase. Comme un musicien qui fait ses gammes.' },
    { t: 'Est-ce encore de la poésie ?', texte: 'Prose, listes, journal, strophes : Ponge **mélange** tout.\n\n*Poésie* vient du grec *poiein*, **fabriquer**. Montrer la fabrique, c’est revenir à la **source** du mot.',
      dit: 'Alors, est-ce de la poésie ? Il y a de la prose, des listes, des dates. Mais le mot poésie vient d’un verbe grec qui veut dire fabriquer. En montrant comment on fabrique, Ponge est peut-être le plus poète de tous. À toi !' },
  ],
  retenir: ['**1952** : des brouillons publiés comme une œuvre.', 'Parler des **choses**, se méfier du lyrisme.', 'Si le mot **trahit** l’objet, on jette le mot.', '*Poiein* : **fabriquer**.'],
  exos: [
    { type: 'choix', q: 'Que publie Ponge dans ce livre ?', choix: ['Le travail même de l’écriture', 'Un roman', 'Ses lettres d’amour', 'Un dictionnaire'], bon: 0, aide: '« Dans l’atelier du poète ».', explique: 'Notes et reprises deviennent l’**œuvre**.' },
    { type: 'choix', q: 'Lequel est un sujet typique de Ponge ?', choix: ['Un œillet', 'Une bataille', 'Un roi', 'Une passion impossible'], bon: 0, aide: 'Cherche la chose la plus simple.', explique: 'Il choisit l’**ordinaire**, et le regarde longtemps.' },
    { type: 'trous', q: 'Complète.', texte: 'Quand le mot et la chose ne s’accordent pas, Ponge garde {la chose|le mot} et change {le mot|la chose}.', aide: 'Qui a toujours raison ?', explique: 'L’objet est le **juge** du poème.' },
    { type: 'paires', q: 'Relie chaque outil à son usage.', paires: [['étymologie', 'l’origine des mots'], ['variation', 'redire autrement'], ['définition', 'cerner l’objet']], aide: '*Étymo*… le vrai sens.', explique: 'Le poète travaille comme un **artisan**.' },
    { type: 'saisie', clavier: 'texte', q: '« Poésie » vient d’un verbe grec qui signifie… (un verbe)', bon: ['fabriquer', 'faire | créer | fabriquer ou faire'], aide: 'Ce que fait un artisan.', explique: '*Poiein* : **faire, fabriquer**, créer.' },
    { type: 'choix', q: 'Pourquoi se méfie-t-il du lyrisme ?', choix: ['Le poète y parle de lui au lieu de la chose', 'Il est trop court', 'Il rime trop peu', 'Il est interdit'], bon: 0, aide: 'Que devient la fleur, chez un poète triste ?', explique: 'Il veut éviter que la chose serve de **miroir**.' },
    { type: 'choix', q: 'Un élève dit : « Ce n’est pas fini, donc ce n’est pas une œuvre. » Que répondre ?', choix: ['Ici, la recherche est l’œuvre', 'Il a raison', 'Il manque des pages', 'Ponge a oublié la fin'], bon: 0, aide: 'Que veut montrer l’auteur ?', explique: 'L’inachèvement est un **choix**, pas un accident.' },
    { type: 'choix', q: 'Quel autre créateur illustrerait le parcours ?', choix: ['Un peintre qui expose ses esquisses', 'Un libraire', 'Un lecteur pressé', 'Un imprimeur'], bon: 0, aide: 'Cherche quelqu’un qui montre son travail.', explique: 'L’**esquisse** aussi peut devenir œuvre.' },
  ],
};
