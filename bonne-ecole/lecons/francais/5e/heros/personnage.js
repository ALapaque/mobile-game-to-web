import { tableau, exemples } from '../../../../js/schemas.js';
export default {
  but: 'Étudier un personnage par ce qu’il fait, dit et pense.',
  tuto: [
    { t: 'Un personnage n’existe pas !', texte: 'Il est fait de **mots**. L’auteur nous le fait connaître de deux façons :\nLe portrait indirect **montre** : au lecteur de conclure.',
      schema: tableau([['Portrait', 'Exemple'], ['direct', 'Elle était têtue.'], ['indirect', 'Dix fois elle tomba, dix fois elle remonta.']]),
      dit: 'Un personnage de roman n’existe pas, il est fait de mots. L’auteur peut nous dire : elle était têtue. C’est un portrait direct. Ou bien il montre : dix fois elle tomba, dix fois elle remonta. C’est indirect, et c’est à toi de comprendre qu’elle est têtue.' },
    { t: 'Mener l’enquête', texte: 'Pose quatre questions au texte :\n\n- Que **fait**-il ?\n- Que **dit**-il, et comment ?\n- Que **pense**-t-il ?\n- Que **disent les autres** de lui ?',
      dit: 'Pour connaître un personnage, mène l’enquête. Que fait-il ? Que dit-il, et sur quel ton ? Que pense-t-il ? Et que disent les autres de lui ? Attention, un témoin peut se tromper, ou mentir. Croise les indices, comme un détective.' },
    { t: 'Qui raconte ?', texte: 'Le **narrateur** raconte l’histoire. Ne le confonds pas avec l’**auteur**, la personne réelle qui écrit.',
      schema: exemples(['==Je== courus vers la grille. → narrateur **personnage**', '==Elle== courut vers la grille. → narrateur **extérieur**']),
      dit: 'Qui raconte ? Si c’est je, le narrateur est un personnage de l’histoire : on vit tout avec lui. Si c’est elle ou il, le narrateur est à l’extérieur. Mais attention : le narrateur n’est pas l’auteur. L’auteur est une vraie personne, le narrateur est une voix dans le livre.' },
    { t: 'Attention aux stéréotypes', texte: 'Un **stéréotype** est une image toute faite : la princesse à sauver, le méchant balafré, le savant distrait.\n\nBeaucoup d’auteurs s’amusent à les **renverser** : la princesse combat, le dragon a peur du noir.',
      dit: 'La princesse qui attend dans sa tour, le méchant avec une cicatrice. Tu connais ces images toutes faites : ce sont des stéréotypes. Beaucoup d’auteurs aiment les renverser. La princesse prend l’épée, le dragon a peur du noir. Et le lecteur se réveille !' },
    { t: 'Un héros change', texte: 'Compare le personnage au **début** et à la **fin** : qu’a-t-il appris ? perdu ? gagné ?\n\nCette transformation est souvent le vrai sujet du roman.',
      dit: 'Dernière clé. Compare ton héros à la première page et à la dernière. Il était peureux, il est devenu courageux. Elle était seule, elle a des amis. Cette transformation, c’est souvent le vrai sujet du roman. À toi d’enquêter !' },
  ],
  retenir: ['Portrait **direct** (on dit) ou **indirect** (on montre).', 'Le **narrateur** n’est pas l’**auteur**.', 'Un **stéréotype** est une image toute faite, qu’on peut renverser.'],
  exos: [
    { type: 'choix', q: '« Il partagea son dernier morceau de pain avec le chien. » Que nous apprend ce portrait indirect ?', choix: ['Il est généreux', 'Il est riche', 'Il a peur des chiens', 'Il est gourmand'], bon: 0, aide: 'Que fait-il de ce qui lui reste ?', explique: 'L’action montre la qualité sans la nommer.' },
    { type: 'choix', q: 'Quelle phrase est un portrait direct ?', choix: ['Malik était un garçon courageux.', 'Malik entra seul dans la grotte.', 'Malik serra les dents.', 'Malik ne recula pas.'], bon: 0, aide: 'Laquelle donne la qualité avec un adjectif ?', explique: '« courageux » est dit clairement. Les autres phrases le laissent deviner.' },
    { type: 'trous', q: 'Complète.', texte: 'La personne réelle qui écrit le livre est {l’auteur|le narrateur}. La voix qui raconte est {le narrateur|l’auteur}.', aide: 'Lequel peut signer des livres ?', explique: 'Un auteur peut faire raconter l’histoire par un enfant, un roi ou un chat : c’est alors lui le narrateur.' },
    { type: 'choix', q: '« Je n’avais jamais vu la mer. » Qui raconte ?', choix: ['Un narrateur personnage', 'Un narrateur extérieur', 'Un comédien', 'Personne'], bon: 0, aide: 'Regarde le pronom.', explique: '« Je » participe à l’histoire.' },
    { type: 'paires', q: 'Relie chaque personnage à ce qui renverse son stéréotype.', paires: [['une princesse', 'qui sauve le chevalier'], ['un ogre', 'végétarien'], ['un pirate', 'qui a le mal de mer']], aide: 'Qu’attend-on d’habitude ?', explique: 'On attend le contraire : c’est ce décalage qui surprend ou fait rire.' },
    { type: 'choix', q: 'Dans un roman, un voisin dit d’Anna : « C’est une menteuse. » Que dois-tu faire ?', choix: ['Vérifier avec les actions d’Anna', 'Le croire tout de suite', 'Fermer le livre', 'Décider qu’Anna est l’auteur'], bon: 0, aide: 'Un témoin peut se tromper.', explique: 'On croise les indices : les autres personnages n’ont pas toujours raison.' },
    { type: 'saisie', clavier: 'texte', q: 'Comment appelle-t-on une image toute faite, comme « le savant distrait » ?', bon: ['un stéréotype', 'stéréotype', 'cliché', 'un cliché'], aide: 'Le mot commence par « stéréo ».', explique: 'On dit un **stéréotype**, ou un cliché.' },
    { type: 'ordre', q: 'Range ces phrases pour montrer la transformation du héros.', bon: ['Au village, Ilan n’osait parler à personne.', 'Un jour, il dut porter un message au château.', 'En chemin, il apprit à demander son aide.', 'Devant le roi, sa voix ne trembla pas.'], aide: 'De la timidité à l’assurance.', explique: 'L’épreuve transforme le personnage : timide au début, sûr de lui à la fin.' },
  ],
};
