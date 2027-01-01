import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Comprendre ce que dit le renversement des rôles.',
  tuto: [
    { t: 'Qui commande vraiment ?', texte: 'Dans la comédie, le maître a l’**argent** et le **pouvoir**. Le valet a les **idées**.\n\nQuand l’inférieur domine le supérieur, on parle de **renversement** : la société est sens dessus dessous.',
      dit: 'Sur le papier, le maître commande et le valet obéit. Sur scène, c’est souvent l’inverse ! Le maître a l’argent, mais le valet a les idées. C’est lui qui mène la danse. On dit que la société est sens dessus dessous.' },
    { t: 'Une vieille tradition', texte: 'Dans la Rome antique, aux **Saturnales**, les esclaves étaient servis par leurs maîtres. Au Moyen Âge, le **carnaval** permettait de se moquer des puissants.\n\nPour quelques jours seulement : ensuite, l’ordre revenait.',
      dit: 'Cette idée est très ancienne. À Rome, pendant la fête des Saturnales, les maîtres servaient leurs esclaves. Au Moyen Âge, pendant le carnaval, on se déguisait et l’on se moquait des puissants. Mais seulement quelques jours : ensuite, chacun reprenait sa place.' },
    { t: 'Valets célèbres', texte: 'Plus malins que leurs maîtres, et souvent plus francs.',
      schema: tableau([['Personnage', 'Pièce'], ['Scapin', '*Les Fourberies de Scapin*, Molière'], ['Toinette', '*Le Malade imaginaire*, Molière'], ['Arlequin', '*L’Île des esclaves*, Marivaux'], ['Figaro', '*Le Barbier de Séville*, Beaumarchais']]),
      dit: 'Voici quelques stars. Scapin et Toinette, chez Molière. Toinette se déguise même en médecin pour ouvrir les yeux de son maître ! Arlequin, chez Marivaux. Et Figaro, chez Beaumarchais, au dix-huitième siècle, quelques années avant la Révolution.' },
    { t: 'L’Île des esclaves', texte: 'En 1725, **Marivaux** imagine une île où maîtres et esclaves **échangent** leurs habits, leurs noms et leurs rôles. Les maîtres découvrent ce que c’est que d’être commandé.\n\nÀ la fin, chacun reprend sa place, mais **le regard a changé**.',
      dit: 'Marivaux invente une île étrange. Des naufragés y débarquent, et la loi du lieu les oblige à échanger leurs rôles. Le maître devient esclave, l’esclave devient maître. À la fin, chacun reprend sa place. Mais les maîtres ont compris ce que l’autre endure.' },
    { t: 'Rire, mais réfléchir', texte: 'Le renversement fait **rire**, et il pose une question sérieuse : la naissance suffit-elle à rendre supérieur ?\n\nSous la farce, il y a souvent une **critique** de la société.',
      dit: 'On rit de voir un valet donner des ordres. Et en riant, on réfléchit : pourquoi l’un commande-t-il, et pas l’autre ? Est-ce une question de mérite, ou de naissance ? Voilà pourquoi la comédie est parfois plus sérieuse qu’elle n’en a l’air. À toi !' },
  ],
  retenir: ['**Renversement** : l’inférieur prend le dessus sur le supérieur.', 'Cette tradition vient des **Saturnales** et du **carnaval**.', 'Derrière le rire, une **critique** : la naissance ne fait pas le mérite.'],
  exos: [
    { type: 'choix', q: 'Qu’apporte souvent le valet dans une comédie ?', choix: ['Les idées et les ruses', 'L’argent', 'Les titres de noblesse', 'Le décor'], bon: 0, aide: 'Pense à Scapin.', explique: 'Le maître a le pouvoir, mais il a besoin de l’intelligence du valet.' },
    { type: 'paires', q: 'Relie chaque personnage à son auteur.', paires: [['Scapin', 'Molière'], ['Figaro', 'Beaumarchais'], ['Iphicrate, dans *L’Île des esclaves*', 'Marivaux']], aide: 'L’auteur du *Barbier de Séville* est du XVIIIe siècle.', explique: 'Trois auteurs, trois façons de faire rire des maîtres.' },
    { type: 'choix', q: 'Que se passait-il pendant les Saturnales ?', choix: ['Les maîtres servaient leurs esclaves', 'On élisait un nouvel empereur', 'On jouait des tragédies', 'Les esclaves quittaient Rome'], bon: 0, aide: 'Le monde à l’envers.', explique: 'Le temps d’une fête, les rôles étaient échangés.' },
    { type: 'choix', q: 'Vrai ou faux : À la fin du carnaval, les puissants perdaient leur pouvoir pour toujours.', choix: ['Vrai', 'Faux'], fixe: 1, bon: 1, aide: 'Combien de temps durait la fête ?', explique: 'Le renversement était provisoire : l’ordre revenait ensuite.' },
    { type: 'ordre', q: 'Remets *L’Île des esclaves* dans l’ordre.', bon: ['Des naufragés arrivent sur l’île', 'Maîtres et esclaves échangent leurs rôles', 'Les maîtres découvrent l’humiliation', 'Chacun reprend sa place, mais autrement'], aide: 'L’échange donne la leçon.', explique: 'L’expérience du rôle de l’autre change le regard.' },
    { type: 'choix', q: '« LE VALET. Monsieur, asseyez-vous. LE MAÎTRE, *s’asseyant aussitôt*. Bien, bien. » Qu’est-ce qui fait rire ?', choix: ['Le maître obéit au valet', 'Le valet est poli', 'La chaise est petite', 'Le maître est triste'], bon: 0, aide: 'Qui donne l’ordre ?', explique: 'La politesse de la phrase cache un ordre, et le maître obéit : renversement.' },
    { type: 'trous', q: 'Complète la réflexion.', texte: 'L’auteur nous fait {rire|dormir} pour mieux {critiquer|oublier} les injustices de la société.', aide: 'La comédie a deux buts.', explique: 'Divertir et faire réfléchir : c’est l’ambition de la grande comédie.' },
    { type: 'choix', q: 'Quelle question *L’Île des esclaves* pose-t-elle au spectateur ?', choix: ['La naissance rend-elle supérieur ?', 'Comment construire un bateau ?', 'Où passer ses vacances ?', 'Qui a volé la cassette ?'], bon: 0, aide: 'Pourquoi échanger les rôles ?', explique: 'Si un simple habit suffit à changer de rôle, c’est que la supériorité n’est pas naturelle.' },
  ],
};
