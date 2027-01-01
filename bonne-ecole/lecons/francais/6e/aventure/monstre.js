import { tableau, exemples } from '../../../../js/schemas.js';
export default {
  but: 'Comprendre ce que les monstres racontent de nous.',
  tuto: [
    { t: 'Qu’est-ce qu’un monstre ?', texte: 'Le mot vient d’un verbe latin qui veut dire **avertir** et d’un autre qui veut dire **montrer** : le monstre est un être qu’on montre du doigt, et qui nous prévient d’un danger.\n\nIl est souvent **hors norme** : trop grand, trop fort, ou fait de morceaux mélangés.',
      dit: 'Que voit-on dans un monstre ? Le mot est parent de deux verbes latins : avertir, et montrer. Le monstre, c’est celui qu’on montre du doigt, et qui annonce un danger. Il est hors norme : trop grand, trop fort, ou fabriqué avec des morceaux de plusieurs êtres.' },
    { t: 'Des êtres mélangés', texte: 'Un être fait de plusieurs espèces est un être **hybride**.',
      schema: tableau([['Monstre', 'Mélange'], ['Minotaure', 'corps d’homme, tête de taureau'], ['Sirènes grecques', 'femmes et oiseaux'], ['Centaure', 'buste d’homme, corps de cheval'], ['Sphinx grec', 'femme, lion, ailes']]),
      dit: 'Beaucoup de monstres sont hybrides : ils mélangent plusieurs espèces. Le Minotaure a un corps d’homme et une tête de taureau. Le centaure est moitié homme, moitié cheval. Et surprise : chez les Grecs, les sirènes n’ont pas de queue de poisson. Ce sont des femmes oiseaux !' },
    { t: 'L’épreuve du héros', texte: 'Affronter le monstre révèle le héros : son **courage**, sa **ruse**, son **endurance**.\n\nThésée tue le Minotaure, puis ressort du Labyrinthe grâce au **fil d’Ariane**.',
      dit: 'Le monstre est une épreuve. En l’affrontant, le héros montre qui il est : courageux, rusé, endurant. Thésée entre dans le Labyrinthe, tue le Minotaure, et retrouve la sortie grâce au fil que lui a donné Ariane. Sans monstre, pas de héros !' },
    { t: 'Le monstre est-il le méchant ?', texte: 'Parfois, c’est le **regard des autres** qui crée le monstre.\n\nDans *La Belle et la Bête*, la Bête est laide, mais elle a bon cœur. L’**apparence** trompe.',
      dit: 'Mais attention aux apparences. Dans La Belle et la Bête, la Bête fait peur, et pourtant elle a bon cœur. Parfois, le vrai monstre, ce n’est pas celui qu’on croit. Ces histoires nous apprennent à regarder l’autre autrement.' },
    { t: 'Décrire un monstre', texte: 'Un bon portrait avance **dans un ordre** (de la tête aux pieds), choisit des **adjectifs** précis et des **comparaisons**.',
      schema: exemples(['Sa gueule ==béante== soufflait ==comme== une forge.', 'Ses griffes ==crochues== rayaient la pierre.']),
      dit: 'Pour décrire un monstre, suis un ordre : de la tête aux pieds, par exemple. Choisis des adjectifs précis : béante, crochues. Et ajoute des comparaisons : sa gueule soufflait comme une forge. Tu le vois, maintenant ? À toi !' },
  ],
  retenir: ['Un être **hybride** mélange plusieurs espèces.', 'Le monstre met le héros à l’**épreuve** et révèle ses qualités.', 'L’apparence peut tromper : le monstre n’est pas toujours le méchant.'],
  exos: [
    { type: 'paires', q: 'Relie chaque monstre à sa description.', paires: [['Minotaure', 'tête de taureau'], ['centaure', 'corps de cheval'], ['cyclope', 'un seul œil']], aide: 'Dans « Minotaure », on entend « taureau ».', explique: 'Ces trois créatures viennent de la mythologie grecque.' },
    { type: 'choix', q: 'Que signifie « hybride » ?', choix: ['Fait de plusieurs espèces', 'Très méchant', 'Invisible', 'Qui vit sous l’eau'], bon: 0, aide: 'Une voiture hybride a deux moteurs différents.', explique: 'Un être hybride mélange plusieurs natures, comme le Sphinx.' },
    { type: 'trous', q: 'Complète l’histoire.', texte: 'Thésée tue le {Minotaure|cyclope} et retrouve la sortie grâce au fil {d’Ariane|d’Ulysse}.', aide: 'Le cyclope, c’est l’aventure d’Ulysse.', explique: 'Ariane donne à Thésée une pelote de fil à dérouler dans le Labyrinthe.' },
    { type: 'choix', q: 'Pourquoi les auteurs placent-ils un monstre sur la route du héros ?', choix: ['Pour révéler ses qualités', 'Pour raccourcir l’histoire', 'Pour présenter le décor', 'Pour faire des rimes'], bon: 0, aide: 'Comment sait-on que quelqu’un est courageux ?', explique: 'C’est dans l’épreuve que l’on découvre le courage ou la ruse du héros.' },
    { type: 'choix', q: 'Vrai ou faux : Dans la mythologie grecque, les sirènes ont une queue de poisson.', choix: ['Vrai', 'Faux'], fixe: 1, bon: 1, aide: 'Elles chantent… comme des oiseaux.', explique: 'Les sirènes que rencontre Ulysse sont des femmes oiseaux. La queue de poisson vient de récits plus tardifs.' },
    { type: 'choix', q: 'Quelle phrase décrit le mieux un monstre ?', choix: ['Ses écailles luisaient comme des lames mouillées.', 'Il était vraiment très moche.', 'C’était un monstre.', 'Il faisait peur, beaucoup peur.'], bon: 0, aide: 'Laquelle fait apparaître une image dans ta tête ?', explique: 'Un détail précis et une comparaison valent mieux que « très moche ».' },
    { type: 'choix', q: '« Les villageois lui jetaient des pierres. Lui, chaque nuit, réparait leur pont en silence. » Que fait comprendre ce passage ?', choix: ['Le monstre est meilleur que ceux qui le rejettent', 'Le monstre veut se venger', 'Les villageois sont prudents', 'Le pont est magique'], bon: 0, aide: 'Compare les actions des uns et de l’autre.', explique: 'Les villageois sont violents, lui les aide en secret. L’apparence trompait.' },
    { type: 'saisie', clavier: 'texte', q: 'Trouve l’adjectif : ce qui n’est pas réel, qui fait penser à des êtres surnaturels, est f… (11 lettres)', bon: 'fantastique', aide: 'Il rime avec « élastique ».', explique: 'Un bestiaire **fantastique** réunit des créatures imaginaires.' },
  ],
};
