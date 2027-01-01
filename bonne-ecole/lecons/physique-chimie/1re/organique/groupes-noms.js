import { tableau } from '../../../../js/schemas.js';
import { molecule } from '../../_outils.js';
export default {
  but: 'Nommer une molécule simple et reconnaître sa famille.',
  tuto: [
    { t: 'Le squelette', texte: 'Une molécule **organique** est bâtie sur un **squelette carboné**. Le nom commence par le nombre de carbones de la chaîne la plus longue.',
      schema: tableau([['Carbones', 'Racine', 'Alcane'], ['1', 'méth', 'méthane'], ['2', 'éth', 'éthane'], ['3', 'prop', 'propane'], ['4', 'but', 'butane'], ['5', 'pent', 'pentane'], ['6', 'hex', 'hexane']]),
      dit: 'Les molécules organiques sont bâties sur une chaîne de carbones. Pour les nommer, on compte les carbones de la plus longue chaîne. Un : méth. Deux : éth. Trois : prop. Quatre : but. Ensuite, c’est comme en géométrie : pent, hex. Et si la molécule n’a que des liaisons simples, des C et des H, elle finit en ane.' },
    { t: 'Les groupes caractéristiques', texte: 'Un **groupe caractéristique** donne ses propriétés à la molécule : c’est sa **famille**.',
      schema: tableau([['Famille', 'Groupe', 'Fin du nom'], ['alcool', '‑OH', '-ol'], ['aldéhyde', '‑CHO', '-al'], ['cétone', 'C‑CO‑C', '-one'], ['acide carboxylique', '‑COOH', 'acide ...-oïque']]),
      dit: 'Certains groupes d’atomes donnent son caractère à la molécule. Le groupe O H : c’est un alcool, le nom finit en ol. Un C double liaison O au bout de la chaîne, avec un H : un aldéhyde, en al. Le même au milieu de la chaîne : une cétone, en one. Et C O O H : un acide carboxylique, en oïque.' },
    { t: 'Numéroter', texte: 'On numérote la chaîne pour que le groupe ait le **plus petit** numéro.\n\n$\\ch{CH3-CH(OH)-CH2-CH3}$ : 4 carbones, OH sur le 2 : **butan-2-ol**.',
      dit: 'Pour dire où se trouve le groupe, on numérote les carbones, en partant du bout le plus proche du groupe. Ici, quatre carbones, et le groupe O H sur le deuxième : c’est le butane deux ol. Si on partait de l’autre bout, on trouverait trois : on garde le plus petit.' },
    { t: 'Les ramifications', texte: 'Un petit groupe carboné accroché à la chaîne : **méthyl** ($\\ch{-CH3}$), **éthyl** ($\\ch{-C2H5}$).\n\n$\\ch{CH3-CH(CH3)-CH2-CH3}$ : **2-méthylbutane**.',
      dit: 'Si un petit morceau dépasse de la chaîne principale, on le nomme devant, avec son numéro. Un C H trois qui dépasse sur le carbone deux, sur une chaîne de quatre : deux méthylbutane. Pense toujours à chercher la chaîne la plus longue, même si elle fait un virage.' },
    { t: 'La formule topologique', texte: 'On ne dessine que les liaisons entre carbones, en **zigzag**. Chaque **sommet** et chaque **bout** est un carbone. Les H portés par C ne sont pas écrits.',
      schema: molecule([['', 50, 90], ['', 95, 60], ['', 140, 90], ['', 185, 60], ['OH', 95, 18]], [[0, 1], [1, 2], [2, 3], [1, 4]], 'Formule topologique du butan-2-ol : un zigzag de quatre carbones avec OH sur le deuxième', '0 0 240 120'),
      dit: 'Les chimistes sont paresseux : ils dessinent juste un zigzag. Chaque coin et chaque extrémité est un carbone, et on ne montre pas les hydrogènes qu’il porte. Compte ici : quatre carbones, et un groupe O H sur le deuxième. C’est encore notre butane deux ol. À toi !' },
  ],
  retenir: ['méth 1, éth 2, prop 3, but 4, pent 5, hex 6.', 'Alcool **-ol**, aldéhyde **-al**, cétone **-one**, acide carboxylique **acide ...-oïque**.', 'On numérote pour que le groupe ait le **plus petit** numéro.', 'Formule topologique : un **sommet** ou un **bout** = un carbone.'],
  exos: [
    { type: 'paires', q: 'Relie chaque nom à sa famille.', paires: [['propan-1-ol', 'alcool'], ['éthanal', 'aldéhyde'], ['propanone', 'cétone'], ['acide éthanoïque', 'acide carboxylique']], aide: 'Regarde la fin du nom.', explique: '-ol, -al, -one, -oïque.' },
    h => { const [r, k] = h.un([['propane', 3], ['butan-1-ol', 4], ['éthanal', 2], ['pentan-2-one', 5], ['acide hexanoïque', 6]]); return { type: 'saisie', q: `Combien de carbones dans la molécule « ${r} » ?`, bon: k, aide: 'méth, éth, prop, but, pent, hex.', explique: `La racine indique ${k} carbones.` }; },
    { type: 'choix', q: 'Nomme $\\ch{CH3-CH2-CH2-OH}$.', choix: ['propan-1-ol', 'propan-3-ol', 'propanal', 'éthanol'], bon: 0, aide: 'Commence par le bout le plus proche de OH.', explique: '3 carbones, OH sur le premier : propan-1-ol.' },
    { type: 'choix', q: 'Nomme cette molécule.', schema: molecule([['', 40, 85], ['', 85, 55], ['', 130, 85], ['', 175, 55], ['', 220, 85], ['O', 85, 12]], [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5, 2]], 'Un zigzag de cinq carbones avec un O doublement lié au deuxième', '0 0 260 110'), choix: ['pentan-2-one', 'pentanal', 'butan-2-one', 'pentan-2-ol'], bon: 0, aide: 'Compte les sommets et les bouts.', explique: '5 carbones, C=O sur le deuxième, entre deux carbones : une cétone.' },
    { type: 'choix', q: '$\\ch{CH3-COOH}$, l’acide du vinaigre, s’appelle :', choix: ['acide éthanoïque', 'acide méthanoïque', 'éthanal', 'éthanol'], bon: 0, aide: 'Le carbone du groupe compte aussi.', explique: 'Deux carbones en tout : acide éthanoïque, ou acide acétique.' },
    { type: 'choix', q: 'Quelle différence entre un aldéhyde et une cétone ?', choix: ['La place du groupe C=O : au bout ou au milieu de la chaîne', 'Le nombre d’oxygènes', 'La cétone contient de l’azote', 'L’aldéhyde n’a pas de double liaison'], bon: 0, aide: '-CHO ou C‑CO‑C.', explique: 'Au bout : aldéhyde. Entre deux carbones : cétone.' },
    { type: 'choix', q: 'Chaîne de 5 carbones, avec un groupe $\\ch{CH3}$ sur l’avant-dernier. Nomme cette molécule.', choix: ['2-méthylpentane', '4-méthylpentane', 'hexane', '2-méthylbutane'], bon: 0, aide: 'Chaîne de 5, puis le plus petit numéro.', explique: 'Chaîne la plus longue : 5 carbones. Le méthyl est en 2 en partant du bout le plus proche.' },
    { type: 'saisie', q: 'Combien d’atomes d’hydrogène dans cette molécule ?', schema: molecule([['', 60, 85], ['', 105, 55], ['', 150, 85], ['', 195, 55]], [[0, 1], [1, 2], [2, 3]], 'Un zigzag de quatre carbones, sans groupe', '0 0 260 110'), bon: 10, aide: 'Chaque C forme 4 liaisons.', explique: 'C’est le butane : $3 + 2 + 2 + 3 = 10$ hydrogènes.' },
    { type: 'choix', q: 'Combien de carbones a l’acide 2-méthylpropanoïque ?', choix: ['4', '3', '2', '5'], bon: 0, aide: 'Chaîne principale + méthyl.', explique: '$3 + 1 = 4$ carbones.' },
  ],
};
