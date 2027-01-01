import { tableau, exemples } from '../../../../js/schemas.js';
export default {
  but: 'Distinguer utopie et dystopie et voir ce qu’elles disent de nous.',
  tuto: [
    { t: 'Et si… ?', texte: 'La **science-fiction** imagine les conséquences d’une **découverte** ou d’un **avenir possible**. Elle part d’une question : *et si ?*\n\n**Jules Verne** rêve de sous-marins et de voyages vers la Lune.',
      dit: 'Et si l’on pouvait fabriquer la vie ? Et si les machines pensaient ? La science-fiction part d’une question, et va jusqu’au bout. Jules Verne imaginait déjà des sous-marins et un voyage vers la Lune, un siècle avant que cela n’arrive.' },
    { t: 'Frankenstein, l’avertissement', texte: 'En **1818**, **Mary Shelley** raconte un savant qui crée un être vivant, puis l’**abandonne**, horrifié. La créature, rejetée, devient meurtrière.\n\nQui est le monstre ? Frankenstein est le nom du **savant**, pas de la créature.',
      dit: 'En mille huit cent dix-huit, Mary Shelley, qui a vingt ans, publie Frankenstein. Un savant fabrique un être vivant, puis l’abandonne, pris d’horreur. Seule et rejetée, la créature se venge. Alors, qui est le monstre ? Retiens bien : Frankenstein, c’est le nom du savant.' },
    { t: 'Utopie et dystopie', texte: '*Utopie* vient du grec : un lieu (*topos*) qui **n’existe pas**.',
      schema: tableau([['Utopie', 'Dystopie'], ['société **idéale**', 'société **cauchemar**'], ['bonheur, égalité', 'surveillance, peur'], ['*Utopia*, Thomas More, 1516', '*1984*, George Orwell, 1949']]),
      dit: 'L’utopie imagine une société parfaite. Le mot, inventé par Thomas More, signifie en grec : lieu qui n’existe pas. La dystopie, c’est l’inverse : une société qui a mal tourné. Dans le roman d’Orwell, Big Brother surveille chacun, jusque dans ses pensées. Et souvent, la dystopie commence par une promesse de bonheur.' },
    { t: 'Parler de demain pour dire aujourd’hui', texte: 'Ces récits **critiquent leur époque**.\nQuel danger **actuel** est grossi ici ?',
      schema: exemples(['Chacun porte une puce « pour sa sécurité ». Les portes s’ouvrent seules. Sauf pour ceux qui posent des questions.']),
      dit: 'L’avenir est un prétexte. En imaginant un monde où chacun porte une puce pour sa sécurité, l’auteur nous parle de notre monde, de nos téléphones, de nos libertés. Quand tu lis une dystopie, demande-toi toujours : quel danger d’aujourd’hui grossit-elle ?' },
    { t: 'Repérer un récit d’anticipation', texte: '- un **futur** ou un ailleurs daté ;\n- des **néologismes** : *androïde, téléporteur* ;\n- une technique décrite comme **banale** ;\n- un héros qui **doute** du système.',
      dit: 'Comment le reconnaître ? Un futur, parfois daté. Des mots inventés, qui semblent ordinaires aux personnages. Des machines dont personne ne s’étonne. Et souvent, un héros ou une héroïne qui commence à douter, et qui désobéit. À toi d’imaginer !' },
  ],
  retenir: ['**Science-fiction** : imaginer les conséquences d’une science ou d’un avenir.', '**Utopie** : société idéale. **Dystopie** : société cauchemardesque.', 'Ces récits parlent surtout de **notre présent**.'],
  exos: [
    { type: 'choix', q: 'Que signifie « utopie » à l’origine ?', choix: ['Un lieu qui n’existe pas', 'Une machine', 'Une ville sous l’eau', 'Un long voyage'], bon: 0, aide: '*topos* veut dire « lieu ».', explique: 'Thomas More forge ce mot en 1516 pour son île imaginaire.' },
    { type: 'paires', q: 'Relie chaque œuvre à son auteur.', paires: [['*Frankenstein*', 'Mary Shelley'], ['*1984*', 'George Orwell'], ['*Utopia*', 'Thomas More'], ['*De la Terre à la Lune*', 'Jules Verne']], aide: 'Le savant fou est né sous la plume d’une jeune femme.', explique: 'Du XVIe au XXe siècle, chaque époque a rêvé ou craint son avenir.' },
    { type: 'choix', q: 'Dans le roman, qui s’appelle Frankenstein ?', choix: ['Le savant', 'La créature', 'Le village', 'Le château'], bon: 0, aide: 'L’erreur est très répandue.', explique: 'La créature n’a pas de nom : c’est déjà une forme de rejet.' },
    { type: 'trous', q: 'Utopie ou dystopie ?', texte: 'Une ville où tout est partagé et paisible : {utopie|dystopie}. Une ville où penser est interdit : {dystopie|utopie}.', aide: 'Rêve, ou cauchemar ?', explique: '*dys-* marque un mauvais fonctionnement.' },
    { type: 'choix', q: 'Un récit décrit une société où des robots choisissent les métiers des enfants. Quelle question pose-t-il ?', choix: ['Que devient notre liberté de choix ?', 'Comment réparer un robot ?', 'Quel âge ont les enfants ?', 'Où se passe l’histoire ?'], bon: 0, aide: 'Qui décide, dans ce monde ?', explique: 'La fiction grossit une inquiétude réelle : laisser les machines décider pour nous.' },
    { type: 'choix', q: 'Quel indice signale un récit d’anticipation ?', choix: ['« Il attrapa l’aérotram de huit heures. »', '« Il attrapa son manteau. »', '« Il attrapa un rhume. »', '« Il attrapa la balle. »'], bon: 0, aide: 'Cherche le mot inventé.', explique: 'Le néologisme, employé comme un mot banal, nous installe dans un autre monde.' },
    { type: 'ordre', q: 'Range les étapes fréquentes d’une dystopie.', bon: ['Une société semble parfaite', 'Le héros remarque une anomalie', 'Il découvre la vérité cachée', 'Il se révolte'], aide: 'L’apparence d’abord.', explique: 'Le doute ouvre les yeux du héros, et ceux du lecteur.' },
    { type: 'choix', q: 'Vrai ou faux : Une dystopie cherche à prédire exactement l’avenir.', choix: ['Vrai', 'Faux'], fixe: 1, bon: 1, aide: 'De quelle époque parle-t-elle surtout ?', explique: 'Elle avertit : elle grossit des dangers du présent pour nous faire réagir.' },
  ],
};
