// Les thèmes. Règle d'écriture : au moins une vingtaine de réponses faciles, et la phrase doit pouvoir se lire à voix haute d'un coup.
// Après un ajout : node patate-chaude/tools/verifier.mjs
export const THEMES = {
  maison: { nom: 'Maison', liste: [
    'Un objet de la cuisine', 'Un objet de la salle de bain', 'Un objet qu’on trouve dans un garage', 'Un meuble', 'Un outil', 'Un vêtement', 'Un accessoire qu’on porte sur soi',
    'Une chose qu’on trouve dans un sac à main', 'Une chose qu’on range dans un tiroir', 'Une chose qui se branche', 'Une chose qui fonctionne avec une pile', 'Une chose qui a des boutons',
    'Une chose qui se plie', 'Une chose qui se casse facilement', 'Une chose qui roule', 'Une chose qui coupe', 'Une chose qui colle ou qui attache', 'Une chose qui s’ouvre et qui se ferme',
    'Une chose en bois', 'Une chose en verre', 'Une chose en métal', 'Une chose en papier ou en carton', 'Une chose ronde', 'Une chose plate', 'Une chose très lourde', 'Une chose qui tient dans la main',
    'Une chose qu’on perd tout le temps', 'Une chose qu’on trouve dans une école', 'Une chose qu’on trouve dans un bureau', 'Une chose qu’on trouve dans une voiture', 'Une chose qu’on trouve à l’hôpital',
    'Une chose qu’on achète au supermarché, mais qui ne se mange pas', 'Une chose qu’on emporte en vacances', 'Une chose qu’on emporte au camping', 'Une chose qu’on met dans une valise pour la neige',
    'Un produit pour se laver ou se faire beau', 'Une tâche ménagère', 'Une pièce ou un endroit de la maison', 'Un cadeau de naissance', 'Une chose qu’on trouve sur un chantier',
  ] },
  miam: { nom: 'Miam', liste: [
    'Un fruit', 'Un légume', 'Un fromage', 'Un gâteau ou un dessert', 'Une garniture de pizza', 'Un parfum de glace', 'Une boisson sans alcool', 'Une boisson chaude ou un cocktail', 'Une chose qu’on tartine', 'Une épice ou une herbe',
    'Un plat à base de pommes de terre', 'Un plat à base d’œufs', 'Un plat à base de fromage', 'Un plat italien', 'Un plat qu’on mange avec les doigts', 'Une chose qu’on mange au petit déjeuner', 'Une chose qu’on trouve à la boulangerie',
    'Une chose qu’on trouve chez le boucher', 'Un poisson ou un fruit de mer', 'Un bonbon ou une friandise', 'Une sauce', 'Un aliment vert', 'Un aliment rouge', 'Un aliment jaune', 'Un aliment qui croque', 'Un aliment qui sent fort',
    'Un aliment que les enfants détestent', 'Un ingrédient de salade', 'Une chose qu’on met dans un sandwich', 'Une chose qu’on fait griller au barbecue', 'Une chose qu’on mange au cinéma ou à la fête foraine',
    'Une chose qu’on garde au réfrigérateur', 'Une chose qu’on trouve à l’apéro', 'Une façon de cuire ou de préparer un aliment', 'Un aliment qui se mange cru', 'Un plat de fête', 'Une spécialité d’une région ou d’un pays',
    'Une chose qu’on peut mettre dans une crêpe', 'Une chose qu’on ne mettrait jamais dans une soupe',
  ] },
  nature: { nom: 'Nature', liste: [
    'Un animal de la ferme', 'Un animal de la savane', 'Un animal de la forêt', 'Un animal marin', 'Un animal qui vole', 'Un animal à plumes', 'Un animal à poils', 'Un animal à cornes, à bois ou à défenses', 'Un animal rayé ou tacheté',
    'Un animal plus petit qu’une main', 'Un animal plus grand qu’un humain', 'Un animal qui fait peur', 'Un animal rapide', 'Un animal qui pond des œufs', 'Un animal avec un cri bien à lui', 'Un animal qu’on peut avoir chez soi',
    'Un insecte ou une petite bête', 'Un oiseau', 'Un reptile ou un amphibien', 'Un petit d’animal', 'Une femelle d’animal', 'Une race de chien', 'Un animal qu’on trouve dans les contes', 'Un animal dont le nom contient un A',
    'Une fleur', 'Un arbre', 'Une chose qui pousse dans un jardin', 'Une chose qu’on trouve dans la forêt', 'Une chose qu’on trouve à la plage', 'Une chose qu’on trouve à la montagne', 'Une chose qu’on trouve au fond de la mer', 'Une chose qu’on voit dans le ciel',
    'Un mot de la météo', 'Une chose froide', 'Une chose chaude', 'Une chose qui sent bon', 'Une chose qui pue', 'Une chose qui pique', 'Une chose qui brille', 'Une chose qui fait penser à l’automne', 'Une chose qui fait penser à l’été', 'Une chose qui fait penser à l’hiver',
  ] },
  monde: { nom: 'Monde', liste: [
    'Un pays d’Europe', 'Un pays d’Afrique', 'Un pays d’Asie', 'Un pays d’Amérique', 'Un pays où il fait chaud', 'Un pays dont le nom finit par un E', 'Un pays qui a la mer', 'Une capitale', 'Une ville de Belgique', 'Une ville de France', 'Une ville d’Italie ou d’Espagne',
    'Une grande ville hors d’Europe', 'Une langue', 'Une île ou un archipel', 'Un fleuve ou une rivière', 'Une mer, un océan ou un lac', 'Une montagne ou un massif', 'Un monument célèbre', 'Un moyen de transport',
    'Un métier', 'Un métier en uniforme ou en tenue', 'Un métier où on travaille dehors', 'Un métier où on se lève tôt', 'Un métier qui n’existait pas il y a cent ans', 'Un métier d’autrefois', 'Un magasin ou un commerce', 'Un lieu où il faut parler doucement', 'Un lieu où on fait la queue',
    'Une chose qu’on trouve dans une gare ou un aéroport', 'Une chose qu’on voit dans la rue', 'Une chose qu’on voit dans une grande ville', 'Une marque de voiture', 'Une marque de vêtements ou de chaussures', 'Une marque qu’on trouve dans la cuisine', 'Une monnaie ou un mot qui veut dire argent',
    'Un sport', 'Un sport avec un ballon ou une balle', 'Un sport qui se pratique seul', 'Un sport d’hiver', 'Un sport d’eau', 'Un sport de combat ou un geste de combat',
  ] },
  culture: { nom: 'Culture', liste: [
    'Un instrument de musique', 'Un chanteur ou une chanteuse', 'Un groupe de musique', 'Un style de musique', 'Une chanson pour enfants', 'Une chanson avec un prénom dedans', 'Une danse', 'Un film', 'Un film d’animation', 'Un film qui fait peur ou qui fait pleurer',
    'Une série', 'Un acteur ou une actrice', 'Un super-héros ou une super-héroïne', 'Un méchant ou une méchante d’histoire', 'Un personnage de dessin animé', 'Un personnage de conte', 'Une princesse, un prince ou un roi', 'Une créature imaginaire', 'Un personnage de bande dessinée',
    'Un personnage historique', 'Un écrivain ou une écrivaine', 'Un peintre ou un artiste', 'Un inventeur, une inventrice ou un savant', 'Un sportif ou une sportive célèbre', 'Un jeu de société', 'Un jeu vidéo', 'Un jeu de cour de récré', 'Un jouet', 'Une émission de télé',
    'Une matière qu’on apprend à l’école', 'Un mot de l’informatique', 'Une application du téléphone', 'Un mot qu’on connaît en anglais', 'Un mot qu’on connaît en espagnol ou en italien', 'Un signe du zodiaque ou une planète',
    'Un prénom de fille', 'Un prénom de garçon', 'Un prénom démodé', 'Un prénom qui commence par M', 'Une expression avec un animal', 'Une fête ou une occasion de faire la fête',
  ] },
  rigolo: { nom: 'Rigolo', liste: [
    'Une insulte gentille, façon capitaine de bateau', 'Un surnom d’amoureux', 'Un nom idiot pour un chat', 'Un nom idiot pour un groupe de rock', 'Un nom de super-héros raté', 'Une excuse pour arriver en retard', 'Une excuse pour ne pas faire la vaisselle', 'Une excuse pour quitter une fête',
    'Une chose à ne pas dire à un mariage', 'Une chose à ne pas dire à un premier rendez-vous', 'Une chose à ne pas dire à son patron', 'Une chose à ne pas faire dans un ascenseur', 'Une chose à ne pas faire au musée', 'Une chose à ne pas offrir à sa belle-mère', 'Une chose à ne pas emporter sur une île déserte',
    'Une chose qu’on fait en cachette', 'Une chose qu’on fait quand personne ne regarde', 'Une chose qu’on fait aux toilettes', 'Une chose qu’on dit à son chien', 'Une phrase de grand-mère', 'Une phrase de prof', 'Une phrase de parent énervé', 'Une phrase qu’on dit en voiture',
    'Un bruit, à imiter', 'Un cri d’animal, à imiter', 'Un bruit de machine, à imiter', 'Une grimace, à faire en vrai', 'Un pas de danse, à faire en vrai', 'Un geste de sport, à mimer', 'Une onomatopée de bande dessinée',
    'Une partie du corps', 'Une partie du corps qu’on a en double', 'Une petite maladie ou un bobo', 'Un gros mot inventé', 'Une chose qui énerve tout le monde', 'Une chose qui fait rire les bébés', 'Une chose qu’on ferait avec un million', 'Un superpouvoir inutile', 'Une émotion', 'Une qualité', 'Un défaut',
    'Un compliment pour ton voisin de gauche', 'Une raison de se lever la nuit', 'Une chose qu’on a tous déjà cassée', 'Une chose qu’un fantôme pourrait faire',
  ] },
  lettres: { nom: 'Lettres', liste: [
    ...'CHA TRA COU PAR BOU MAR PLA GRA FRI POU COR SAL BAL PRO GOU TAR MAN BRI CAP PAN MOU FOR BAR CAN FLA CLA'.split(' ').map(s => ['Un mot qui commence par', s]),
    ...'ETTE AGE EUR IN OIR ILLE ELLE INE ARD ULE ADE IQUE URE ESSE OTTE AILLE ET AL IER'.split(' ').map(s => ['Un mot qui finit par', s]),
    ...'TRA OUR CHE PLI GN PH BOU TION MOU LOU RAN OI VI ESS IMA CRO TOU ILL BLE TRU UI'.split(' ').map(s => ['Un mot qui contient', s]),
  ] },
};
// Une manche sur trois environ, à partir de la troisième. Tout doit se faire assis, sans risque pour le téléphone.
export const TORDUS = [
  'On tourne dans l’autre sens', 'On répond en chuchotant', 'On répond en chantant', 'On répond avec une voix de robot', 'On répond avec une voix de bébé', 'On répond avec la voix d’un vieux pirate', 'On répond en se pinçant le nez',
  'On répond en montrant ses dents', 'On répond sans montrer ses dents', 'On répond avec un accent, au choix', 'On répond comme un présentateur du journal', 'On répond comme si c’était un grand secret', 'On répond comme si on était très triste', 'On répond comme si on était très fâché',
  'On répète le mot d’avant, puis on dit le sien', 'On dit son mot deux fois', 'On ajoute « de l’espace » après son mot', 'On ajoute « Votre Majesté » après son mot', 'On se tapote la tête avant de répondre', 'On applaudit une fois avant de répondre', 'On regarde le plafond pour répondre', 'On passe la patate de la main gauche', 'Interdit de dire « euh »', 'Interdit de sourire',
];
// Pour le perdant : drôle, sans danger, sans rien d'humiliant, faisable dans un salon.
export const GAGES = [
  'Parle à la troisième personne jusqu’à la prochaine partie.', 'Termine toutes tes phrases par « patate » pendant cinq minutes.', 'Fais un compliment à chaque joueur, avec le plus grand sérieux.', 'Raconte ta journée avec la voix d’un commentateur sportif.',
  'Imite un des joueurs. Les autres doivent trouver qui.', 'Danse vingt secondes sans musique.', 'Chante le refrain de ton choix comme à l’opéra.', 'Va chercher à boire pour quelqu’un, en majordome.', 'Fais la statue pendant que les autres comptent jusqu’à trente.', 'Récite l’alphabet à l’envers, aussi loin que tu peux.',
  'Invente une publicité pour l’objet le plus proche.', 'Fais une déclaration d’amour à une pomme de terre.', 'Raconte une blague. Si personne ne rit, raconte-en une autre.', 'Imite trois animaux. Les autres choisissent lesquels.', 'Garde une main sur la tête jusqu’à la prochaine explosion.', 'Dis « les chaussettes de l’archiduchesse sont-elles sèches » trois fois, très vite.',
  'Invente un surnom gentil pour chaque joueur.', 'Présente la météo de la pièce où vous êtes.', 'Joue la scène : tu viens de gagner au loto, mais tu dois chuchoter.', 'Raconte le Petit Chaperon rouge en vingt secondes.', 'Marche comme un mannequin jusqu’à la porte et reviens.', 'Fais applaudir tout le monde, par n’importe quel moyen.',
  'Parle avec l’accent de ton choix jusqu’à la prochaine partie.', 'Tiens en équilibre sur un pied en citant dix légumes.', 'Explique les règles du jeu comme un bandit de film.', 'Fais deviner un film uniquement avec des grimaces.', 'Dessine un joueur les yeux fermés, puis offre-lui son portrait.', 'Écris « patate » dans l’air avec ton nez.', 'Fais le plus beau bruit de moteur possible. Le jury note sur dix.', 'Prononce un discours de remerciement pour ta défaite.',
];
