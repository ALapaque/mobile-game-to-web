import { tableau } from '../../../../js/schemas.js';
const TB = [['', 'Interne', 'Externe', 'Total'], ['Filles', '30', '90', '120'], ['Garçons', '50', '30', '80'], ['Total', '80', '120', '200']];
export default {
  but: 'Lire un tableau croisé et calculer des fréquences.',
  tuto: [
    { t: 'Croiser deux questions', texte: '200 élèves, deux questions : fille ou garçon ? interne ou externe ?\n\nChaque élève est compté dans **une seule** case.', schema: tableau(TB),
      dit: 'Deux cents élèves répondent à deux questions. Le tableau croise les réponses. Trente filles internes, quatre-vingt-dix filles externes. Les totaux sont au bord. Vérifie toujours : cent vingt et quatre-vingts font bien deux cents.' },
    { t: 'Fréquence marginale', texte: 'Elle se calcule avec un total **au bord** (dans la marge), sur l’effectif total.\n\nPart des filles : $\\frac{120}{200} = 0,6$, soit 60 %.\n\nPart des internes : $\\frac{80}{200} = 0,4$, soit 40 %.',
      dit: 'Les fréquences marginales ne regardent qu’une seule question. On prend un total dans la marge, et on divise par le grand total. Soixante pour cent de filles. Quarante pour cent d’internes.' },
    { t: 'Fréquence conditionnelle', texte: 'On se limite à **un groupe**. Parmi les **filles**, part des internes :\n\n$\\frac{30}{120} = 0,25$, soit 25 %.\n\nLe total est celui du groupe, **pas** 200.',
      dit: 'Maintenant, on entre dans un groupe. Parmi les filles, combien sont internes ? Trente, sur cent vingt. Un quart. Le mot parmi est le signal : il donne le dénominateur. On oublie le reste du tableau.' },
    { t: 'L’ordre compte', texte: 'Parmi les filles, part des internes : $\\frac{30}{120} = 0,25$.\n\nParmi les **internes**, part des filles : $\\frac{30}{80} = 0,375$.\n\nMême case, mais groupes différents.',
      dit: 'Attention au piège. Parmi les filles, la part des internes : vingt-cinq pour cent. Parmi les internes, la part des filles : trente sur quatre-vingts, trente-sept virgule cinq. Le numérateur est le même. Le groupe a changé.' },
    { t: 'Comparer', texte: 'Internes parmi les filles : 25 %.\n\nInternes parmi les garçons : $\\frac{50}{80} = 0,625$, soit 62,5 %.\n\nDans ce lycée, les garçons sont bien plus souvent internes.',
      dit: 'C’est en comparant des fréquences conditionnelles que l’on apprend quelque chose. Vingt-cinq pour cent des filles, soixante-deux pour cent des garçons. Comparer seulement trente et cinquante ne suffirait pas, car les groupes n’ont pas la même taille.' },
  ],
  retenir: ['**Marginale** : total de la marge ÷ total général.', '**Conditionnelle** : case ÷ total du **groupe**.', '« Parmi… » indique le **dénominateur**.'],
  exos: [
    { type: 'saisie', q: 'Parmi les **garçons**, quelle est la part des externes ?', schema: tableau(TB), bon: '30/80', aide: 'Le groupe compte 80 garçons.', explique: '$\\frac{30}{80} = 0,375$.' },
    { type: 'paires', q: 'Relie chaque question à son dénominateur.', schema: tableau(TB), paires: [['Part des externes dans le lycée', '200'], ['Part des externes parmi les filles', '120'], ['Part des garçons parmi les internes', '80']], aide: 'Dans quel groupe se place-t-on ?', explique: 'Sans « parmi », le groupe est tout le lycée.' },
    h => { const a = h.entier(2, 6) * 5, b = h.entier(2, 6) * 5, c = h.entier(2, 6) * 5, t = a + b + c + h.entier(2, 6) * 5; return { type: 'saisie', q: 'Quel nombre manque dans ce tableau ?', schema: tableau([['', 'Oui', 'Non', 'Total'], ['A', String(a), String(b), String(a + b)], ['B', String(c), '?', String(t - a - b)], ['Total', String(a + c), String(t - a - c), String(t)]]), bon: t - a - b - c, aide: 'Utilise le total de la ligne B.', explique: `${t - a - b} − ${c} = ${t - a - b - c}.` }; },
    { type: 'choix', q: '« 30 % des musiciens du lycée jouent du piano. » Quel est le groupe de référence ?', choix: ['les musiciens', 'les pianistes', 'tous les élèves'], bon: 0, aide: '30 % **de** quoi ?', explique: 'C’est une fréquence parmi les musiciens.' },
    { type: 'trous', q: 'Un club a 50 membres, dont 20 adultes. 15 adultes et 10 jeunes font de la compétition.', texte: 'Il y a {30|20|40} jeunes. En tout, {25|15|10} membres font de la compétition. Parmi les jeunes, la part est 10/{30|50|25}. Parmi les adultes, elle est 15/20 = {75 %|15 %|30 %}.', aide: 'Fais le tableau sur une feuille.', explique: '50 − 20 = 30 jeunes, et 15 + 10 = 25 personnes en compétition.' },
    { type: 'saisie', q: 'Dans une entreprise, 40 % des salariés sont des femmes, et 20 % **des femmes** sont cadres. Quel pourcentage des salariés sont des femmes cadres ?', unite: '%', bon: 8, aide: 'Une proportion de proportion.', explique: '0,4 × 0,2 = 0,08.' },
    { type: 'choix', q: 'Hôpital A : 90 guérisons sur 100. Hôpital B : 160 sur 200. Lequel a le meilleur taux ?', choix: ['A, avec 90 %', 'B, avec 160 guérisons', 'Ils sont égaux'], bon: 0, aide: 'Compare les fréquences, pas les effectifs.', explique: 'A : 90 %. B : 80 %.' },
    { type: 'saisie', q: '80 personnes portent des lunettes sur 200. Parmi elles, 30 % sont des enfants. Combien d’**enfants à lunettes** ?', bon: 24, aide: '30 % de 80.', explique: '0,3 × 80 = 24.' },
  ],
};
