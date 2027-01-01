import { figure, homo } from '../../../../js/geo.js';
// Le terrain : rectangle de 40 m sur 30 m, à l'échelle 1 cm pour 5 m
const P = { A: [1.2, 1], B: [9.2, 1], C: [9.2, 7], D: [1.2, 7] }, E = homo(P.B, P.A, .6), F = homo(P.C, P.A, .6), H = 7.8;
const plan = (traits, pts = { E, F }, alt = 'Le plan du terrain de Lina') => figure({ H, points: { ...P, ...pts }, traits }, alt), T4 = ['[AB]', '[BC]', '[CD]', '[DA]'];
export default {
  but: 'Résoudre un problème complet, comme au brevet.',
  tuto: [
    { t: 'Le terrain de Lina', texte: 'Lina a un terrain **rectangulaire** ABCD de 40 m sur 30 m.\n\nUn chemin va de **A à C**. Une clôture [EF], parallèle à (BC), part d’un point E de [AB] tel que **AE = 24 m**.', schema: plan([...T4, 'bleu:[AC]', 'rouge:[EF]', 'cote(AE,24 m)', 'cote(BC,30)']),
      dit: 'Voici un problème comme au brevet. Lina a un grand terrain rectangulaire, traversé par un chemin en diagonale. Elle veut poser une clôture, parallèle au petit côté. Respire : un long énoncé, c’est une suite de petites questions que tu sais toutes faire.' },
    { t: 'Étape 1 : coder la figure', texte: 'Reporte **toutes** les données sur le dessin : longueurs, angles droits, parallèles.\n\nPuis cherche les **sous-figures** : ici, le triangle **ABC**, rectangle en B.', schema: plan([...T4, 'poly(A,B,C,teinte)', 'bleu:[AC]', 'rouge:[EF]', 'droit(A,B,C)', 'droit(B,E,F)']),
      dit: 'Première étape : mets toutes les informations sur la figure. Un énoncé codé est à moitié résolu. Ensuite, isole les morceaux que tu connais. Ici, un grand triangle rectangle saute aux yeux.' },
    { t: 'Étape 2 : le chemin', texte: 'Triangle ABC rectangle en B : **Pythagore**.\n\n$AC^2 = 40^2 + 30^2$\n\n$AC^2 = 1600 + 900 = 2500$\n\nDonc **AC = 50 m**.',
      dit: 'Combien mesure le chemin ? Un angle droit, deux longueurs connues : c’est Pythagore. Mille six cents plus neuf cents, deux mille cinq cents. Le chemin mesure cinquante mètres.' },
    { t: 'Étape 3 : la clôture', texte: '(EF) et (BC) sont parallèles : **Thalès**.\n\n$\\frac{AE}{AB} = \\frac{EF}{BC}$, soit $\\frac{24}{40} = \\frac{EF}{30}$.\n\nDonc $EF = 30 \\times 0,6$, soit **18 m**.', schema: plan([...T4, 'poly(A,B,C,teinte)', 'poly(A,E,F,jaune)']),
      dit: 'Et la clôture ? Elle est parallèle au côté du terrain : deux triangles emboîtés, c’est Thalès. Le rapport vaut vingt-quatre sur quarante, donc zéro virgule six. La clôture mesure dix-huit mètres.' },
    { t: 'Étape 4 : vérifier', texte: 'Trois réflexes avant de rendre ta copie :\n\n- l’**unité** est-elle écrite ?\n- le résultat est-il **possible** ? (18 m < 30 m, oui)\n- ai-je **cité** le théorème et ses conditions ?',
      dit: 'Avant de passer à la suite, relis-toi. As-tu écrit l’unité ? Le résultat est-il raisonnable ? As-tu cité le théorème, et dit pourquoi tu as le droit de l’utiliser ? Ces trois réflexes rapportent des points faciles.' },
  ],
  retenir: ['**Coder** la figure, puis chercher les sous-figures connues.', 'Chaque réponse : **le théorème, le calcul, l’unité**.', 'Une question bloquée ? On **admet** son résultat et on continue.'],
  exos: [
    { type: 'saisie', q: 'Terrain rectangulaire ABCD : AB = 40 m, BC = 30 m. Quelle longueur de grillage faut-il pour en faire le **tour** ?', unite: 'm', bon: 140, aide: '2 × (longueur + largeur)', explique: '2 × (40 + 30) = 140 m.' },
    { type: 'saisie', q: 'AEF est rectangle en E, AE = 24 m et EF = 18 m. Combien mesure la partie **[AF]** du chemin ?', schema: plan([...T4, 'poly(A,E,F,jaune)', '[AC]', 'droit(A,E,F)', 'cote(AE,24)', 'cote(EF,18)']), unite: 'm', bon: 30, aide: 'Pythagore, encore.', explique: '24² + 18² = 576 + 324 = 900 = 30².' },
    { type: 'construire', q: 'Le plan de Lina est à l’échelle. Trace le chemin **[AC]**, puis la clôture : elle part de **E**, **parallèlement à (BC)**, jusqu’au chemin. Place **F**.', H, points: { ...P, E }, donne: T4, cache: { F }, etapes: ['[AC]', 'para(BC,E)', '.F'], but: ['[AC]', '.F'], aide: 'La diagonale d’abord, puis la parallèle.', explique: 'F est au croisement du chemin et de la parallèle à (BC) passant par E.' },
    { type: 'choix', q: 'Pour calculer l’angle $\\widehat{CAB}$ avec AB = 40 m et BC = 30 m, le plus direct est…', schema: plan([...T4, '[AC]', 'bleu:arc(B,A,C,?,34)'], {}), choix: ['la tangente', 'le cosinus', 'Thalès', 'Pythagore seul'], bon: 0, aide: 'Côté opposé et côté adjacent sont connus.', explique: 'tan = 30 / 40 = 0,75, donc l’angle mesure environ 37°.' },
    { type: 'saisie', q: 'Lina sème du gazon dans le triangle **AEF**, rectangle en E, avec AE = 24 m et EF = 18 m. Quelle est son **aire** ?', unite: 'm²', bon: 216, aide: 'base × hauteur ÷ 2', explique: '24 × 18 ÷ 2 = 216 m².' },
    { type: 'saisie', q: 'Le triangle ABC a une aire de 600 m². Le triangle AEF, emboîté dedans, a une aire de 216 m². Quelle est l’aire du **trapèze** EBCF ?', schema: plan([...T4, 'poly(E,B,C,F,jaune)', '[AC]']), unite: 'm²', bon: 384, aide: 'Le grand moins le petit.', explique: '600 − 216 = 384 m².' },
    { type: 'saisie', q: 'Un arroseur tourne sur lui-même et atteint 5 m. Quelle aire arrose-t-il ? Arrondis au m² près.', unite: 'm²', bon: 79, aide: '$\\pi \\times r^2$', explique: '$\\pi \\times 25 \\approx 78,5$, soit environ 79 m².' },
    { type: 'saisie', q: 'Le gazon demande 35 g de graines par m². Lina a 216 m² à semer, et les sacs pèsent 2 kg. Combien de **sacs** doit-elle acheter ?', bon: 4, aide: 'Calcule la masse en kg, puis arrondis au sac supérieur.', explique: '216 × 35 = 7560 g = 7,56 kg. 7,56 ÷ 2 = 3,78 : il faut 4 sacs.' },
    { type: 'saisie', q: 'Lina installe une citerne **cylindrique** de 1 m de rayon et 1,5 m de hauteur. Combien de **litres** contient-elle ? Arrondis à la centaine de litres.', unite: 'L', bon: 4700, aide: 'Volume en m³ : $\\pi \\times r^2 \\times h$. Puis 1 m³ = 1000 L.', explique: '$\\pi \\times 1 \\times 1,5 \\approx 4,712$ m³, soit 4712 L, environ 4700 L.' },
  ],
};
