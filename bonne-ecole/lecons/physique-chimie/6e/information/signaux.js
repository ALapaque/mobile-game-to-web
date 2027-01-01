import { dessin, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Reconnaître un signal, son information, et coder un message simple.',
  tuto: [
    { t: 'Un signal, une information', texte: 'Le feu passe au rouge : tu t’arrêtes. La cloche sonne : c’est la fin du cours.\n\nUn **signal** transporte une **information**. Ici, le signal est une lumière ou un son.',
      dit: 'Le feu passe au rouge : tu t’arrêtes. La cloche sonne : le cours est fini. Dans les deux cas, tu as reçu un signal. Un signal transporte une information, d’un émetteur jusqu’à un récepteur.' },
    { t: 'Trois sortes de signaux', texte: 'Selon les cas, le signal est **sonore**, **lumineux** ou **électrique**. Le téléphone et le Wi-Fi utilisent des **ondes radio**, invisibles.',
      schema: tableau([['Signal', 'Exemple'], ['sonore', 'une sirène'], ['lumineux', 'un phare, la fibre optique'], ['électrique', 'un câble de casque'], ['radio', 'le Wi-Fi, la 4G']]),
      dit: 'Il existe plusieurs sortes de signaux. Une sirène envoie un signal sonore. Un phare, un signal lumineux, comme la fibre optique qui apporte internet. Dans le câble d’un casque passe un signal électrique. Et le wifi utilise des ondes radio, que l’on ne voit pas.' },
    { t: 'De l’émetteur au récepteur', texte: 'Il y a toujours un **émetteur** qui envoie, et un **récepteur** qui reçoit. Il faut aussi un **code** connu des deux : rouge veut dire stop.',
      schema: dessin('0 0 320 110', '<rect class="trait" x="8" y="35" width="96" height="44" rx="10"/><text x="56" y="62">émetteur</text><rect class="trait" x="216" y="35" width="96" height="44" rx="10"/><text x="264" y="62">récepteur</text><g class="saut"><path pathLength="1" d="M110 57H208"/><path class="tete" d="M197 49l11 8-11 8"/><text x="159" y="44">signal</text></g>', 'Un émetteur envoie un signal à un récepteur'),
      dit: 'Pour communiquer, il faut un émetteur, qui envoie le signal, et un récepteur, qui le reçoit. Et il faut un code connu des deux. Si tu ne sais pas que le rouge veut dire stop, le feu ne te sert à rien !' },
    { t: 'Tout en 0 et en 1', texte: 'Une lampe éteinte ou allumée : deux états. On les note **0** et **1**. Les ordinateurs codent tout ainsi : textes, photos, musique.\n\nAvec 2 lampes, on a **4** messages possibles : 00, 01, 10, 11.',
      schema: tableau([['Lampes', 'Messages possibles'], ['1', '2'], ['2', '4'], ['3', '8'], ['4', '16']]),
      dit: 'Une lampe est éteinte, ou allumée. On note zéro, ou un. Les ordinateurs codent tout de cette façon : tes photos, ta musique, tes messages. Avec une lampe, deux messages possibles. Avec deux lampes, quatre. Chaque lampe ajoutée double le nombre de messages. À toi !' },
  ],
  retenir: ['Un **signal** (sonore, lumineux, électrique, radio) transporte une **information**.', 'Il va d’un **émetteur** à un **récepteur**, qui partagent le même code.', 'Un signal à deux états se note **0** ou **1**.'],
  exos: [
    { type: 'paires', q: 'Quelle sorte de signal ?', paires: [['un feu tricolore', 'lumineux'], ['une sonnette', 'sonore'], ['un câble de casque', 'électrique'], ['le Wi-Fi', 'radio']], aide: 'Comment le reçois-tu ?', explique: 'Le feu se voit, la sonnette s’entend, le câble conduit un courant, le Wi-Fi utilise des ondes invisibles.' },
    { type: 'choix', q: 'Une sirène de pompiers retentit. Quelle information donne-t-elle ?', choix: ['Un véhicule en urgence arrive', 'Il est midi', 'Le feu est rouge', 'Il va pleuvoir'], bon: 0, aide: 'Le signal est le son, l’information est ce qu’il veut dire.', explique: 'Le signal sonore demande aux autres de laisser passer les pompiers.' },
    { type: 'trous', q: 'Tu parles à un ami.', texte: 'Ta bouche est {l’émetteur|le récepteur}. Son oreille est {le récepteur|l’émetteur}. Le signal est {sonore|lumineux}.', aide: 'Qui envoie ? Qui reçoit ?', explique: 'La bouche envoie le son, l’oreille le reçoit.' },
    { type: 'choix', q: 'Un bateau allume son phare trois fois, mais personne à terre ne connaît ce code. Alors :', choix: ['le signal arrive, mais pas l’information', 'l’information arrive sans signal', 'le signal n’arrive pas', 'tout fonctionne'], bon: 0, aide: 'Voit-on la lumière ? La comprend-on ?', explique: 'On voit le signal, mais sans code commun, on ne le comprend pas.' },
    { type: 'choix', q: 'Avec 2 lampes, chacune allumée ou éteinte, combien de messages différents ?', choix: ['4', '2', '3', '8'], bon: 0, aide: 'Écris-les : 00, 01...', explique: '00, 01, 10 et 11 : quatre messages.' },
    { type: 'ordre', q: 'Remets dans l’ordre le trajet de ta voix au téléphone.', bon: ['voix', 'micro', 'ondes radio', 'haut-parleur', 'oreille'], aide: 'Le micro est du côté de celui qui parle.', explique: 'Le micro change le son en signal électrique, les ondes radio le transportent, le haut-parleur refait du son.' },
    h => { const k = h.un([3, 4, 5]); return { type: 'saisie', q: `Avec ${k} lampes, allumées ou éteintes, combien de messages différents peut-on envoyer ?`, bon: 2 ** k, aide: 'Chaque lampe ajoutée double le nombre de messages.', explique: `$${Array(k).fill(2).join(' \\times ')} = ${2 ** k}$ messages.` }; },
    { type: 'choix', q: 'Code : 0 = lampe éteinte, 1 = lampe allumée. Quel message est « éteinte, allumée, allumée » ?', choix: ['011', '100', '110', '001'], bon: 0, aide: 'Traduis chaque lampe, dans l’ordre.', explique: 'Éteinte : 0. Allumée : 1. Allumée : 1. Le message est 011.' },
  ],
};
