import { tableau, exemples } from '../../../../js/schemas.js';
export default {
  but: 'Vérifier une information avant de la partager.',
  tuto: [
    { t: 'Erreur, rumeur, mensonge', texte: 'Toutes les fausses informations n’ont pas la même origine.\nOn dit aussi **infox**.',
      schema: tableau([['Mot', 'Sens'], ['erreur', 'on se trompe sans le vouloir'], ['rumeur', 'on répète sans vérifier'], ['désinformation', 'on trompe **exprès**']]),
      dit: 'Une information peut être fausse pour plusieurs raisons. L’erreur : on se trompe de bonne foi. La rumeur : tout le monde répète, personne ne vérifie. La désinformation : quelqu’un trompe volontairement, pour de l’argent, pour le pouvoir, ou pour nuire.' },
    { t: 'Pourquoi y croit-on ?', texte: 'Elle joue sur nos **émotions** : peur, colère, rire. Et elle confirme ce qu’on **pense déjà** : c’est le **biais de confirmation**.\n\nPlus on est ému, plus on partage vite.',
      dit: 'Pourquoi se fait-on avoir ? Parce qu’une fausse information est faite pour nous toucher. Elle met en colère, elle fait peur, elle fait rire. Et nous croyons plus facilement ce qui confirme nos idées. C’est humain, et cela arrive à tout le monde. Alors, quand une nouvelle t’énerve, ralentis.' },
    { t: 'Quatre réflexes', texte: 'Avant de croire ou de partager :\n\n- **Qui** parle ? Un média, un expert, un inconnu ?\n- **Quand** ? Une vieille nouvelle peut ressortir.\n- **Ailleurs** ? D’autres sources le disent-elles ?\n- **Pourquoi** ? Informer, vendre, faire peur ?',
      dit: 'Quatre réflexes. Qui parle ? Quand cela a-t-il été écrit ? D’autres sources sérieuses le disent-elles aussi ? Et pourquoi publie-t-on cela : pour informer, pour vendre, pour faire peur ? Une minute suffit, et elle évite bien des bêtises.' },
    { t: 'Les images mentent aussi', texte: 'Une image peut être :\n\n- **sortie de son contexte** : vraie, mais d’un autre lieu ou d’une autre date ;\n- **recadrée** ou **truquée** ;\n- **fabriquée** par une intelligence artificielle.\n\nLa **légende** change tout ce qu’on croit voir.',
      dit: 'Je l’ai vu en photo, donc c’est vrai ? Non. Une image peut être vraie, mais prise ailleurs, ou il y a dix ans. Elle peut être recadrée, truquée, ou fabriquée par une intelligence artificielle. Et la légende, le petit texte dessous, peut nous faire voir ce qui n’y est pas. Une recherche d’image inversée aide à retrouver l’original.' },
    { t: 'Le langage qui trahit', texte: 'Majuscules, urgence, accusations vagues, absence de source : méfiance.',
      schema: exemples(['==INCROYABLE !!!== Ce qu’on vous ==cache== !', '==Tout le monde== le sait.', '==Partagez== avant suppression !']),
      dit: 'Enfin, écoute le ton. Incroyable, ce qu’on vous cache ! Partagez avant suppression ! Qui est ce on ? Quelle preuve ? Les majuscules, l’urgence, les accusations sans nom et l’absence de source doivent t’alerter. Et si tu n’es pas sûr, ne partage pas. À toi de mener l’enquête !' },
  ],
  retenir: ['**Désinformation** : tromper volontairement.', 'Quatre réflexes : **qui, quand, ailleurs, pourquoi**.', 'Une image peut être vraie et sa **légende** fausse.', 'Dans le doute, **ne partage pas**.'],
  exos: [
    { type: 'paires', q: 'Relie chaque mot à sa définition.', paires: [['erreur', 'se tromper sans le vouloir'], ['rumeur', 'répéter sans vérifier'], ['désinformation', 'tromper exprès']], aide: 'L’intention fait la différence.', explique: 'Le résultat peut être le même, mais pas la responsabilité.' },
    { type: 'choix', q: 'Qu’est-ce que le biais de confirmation ?', choix: ['Croire plus vite ce qui va dans notre sens', 'Vérifier deux fois', 'Dire toujours oui', 'Confirmer un rendez-vous'], bon: 0, aide: 'Que préfère entendre notre cerveau ?', explique: 'Nous sommes moins exigeants quand une information nous donne raison.' },
    { type: 'choix', q: 'Une photo d’inondation circule avec la légende « Ce matin à Nice ». Elle date de 2010 et vient d’un autre pays. De quoi s’agit-il ?', choix: ['Une image vraie hors de son contexte', 'Un dessin', 'Une image générée', 'Une opinion'], bon: 0, aide: 'La photo est-elle fausse, ou la légende ?', explique: 'L’image est réelle, mais la légende trompe sur le lieu et la date.' },
    { type: 'choix', q: 'Quel message doit le plus t’alerter ?', choix: ['« URGENT ! Partagez avant que ce soit supprimé ! »', '« Selon Météo-France, il pleuvra demain. »', '« Le conseil municipal se réunit mardi. »', '« Notre enquête, trois témoins, deux documents. »'], bon: 0, aide: 'Cherche l’urgence, et l’absence de source.', explique: 'L’urgence empêche de réfléchir, et aucune source n’est citée.' },
    { type: 'ordre', q: 'Range ces gestes dans le bon ordre face à une nouvelle étonnante.', bon: ['Ne pas partager tout de suite', 'Chercher qui la publie', 'Comparer avec d’autres sources', 'Décider si elle est fiable'], aide: 'On freine d’abord.', explique: 'Attendre quelques minutes suffit souvent à éviter le piège.' },
    { type: 'trous', q: 'Repère ce qui inspire confiance.', texte: 'Un article {signé et daté|anonyme} qui {cite|cache} ses sources.', aide: 'Qui, quand, d’où ?', explique: 'Auteur, date, sources : trois éléments que l’on peut vérifier.' },
    { type: 'choix', q: 'Vrai ou faux : Si dix mille personnes ont partagé une information, elle est vraie.', choix: ['Vrai', 'Faux'], fixe: 1, bon: 1, aide: 'Que fait une rumeur ?', explique: 'Le nombre de partages mesure l’émotion, pas la vérité.' },
    { type: 'choix', q: 'Dix sites donnent la même information et citent tous le même message anonyme. Combien de sources as-tu vraiment ?', choix: ['Une seule', 'Dix', 'Onze', 'Cinq'], bon: 0, aide: 'D’où vient l’information, au départ ?', explique: 'Croiser les sources, c’est trouver des origines **indépendantes**.' },
  ],
};
