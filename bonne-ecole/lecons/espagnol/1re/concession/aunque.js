import { exemples, tableau } from '../../../../js/schemas.js';
export default {
  but: 'Exprimer une opposition en choisissant le bon mode.',
  tuto: [
    { t: 'Un mot, deux sens', texte: '[[aunque]] + **indicatif** : **bien que**. Le fait est **réel**.\n\n[[aunque]] + **subjonctif** : **même si**. C’est une **hypothèse**.',
      schema: exemples(['[[Aunque llueve, salgo.]] Bien qu’il pleuve, je sors.', '[[Aunque llueva, saldré.]] Même s’il pleut, je sortirai.'], 'es'),
      dit: '[[Aunque]] a deux vies. Avec l’indicatif, le fait est vrai : [[Aunque llueve, salgo.]] Bien qu’il pleuve, je sors : il pleut vraiment. Avec le subjonctif, on imagine : [[Aunque llueva, saldré.]] Même s’il pleut, je sortirai.' },
    { t: 'Le miroir du français', texte: 'Le français fait l’**inverse** : bien que + subjonctif, même si + indicatif.',
      schema: tableau([['Français', 'Espagnol'], ['bien que + subjonctif', 'aunque + indicatif'], ['même si + indicatif', 'aunque + subjonctif']], 'es'),
      dit: 'Regarde, c’est un miroir. Le français dit bien qu’il pleuve, avec le subjonctif, et même s’il pleut, avec l’indicatif. L’espagnol fait exactement le contraire. Retiens l’inverse !' },
    { t: 'Au passé et dans l’irréel', texte: '[[Aunque fuera rico, no compraría ese coche.]] Même si j’étais riche, je n’achèterais pas cette voiture.',
      schema: exemples(['[[Aunque fuera rico, no lo compraría.]]'], 'es'),
      dit: 'Et pour le rêve : subjonctif imparfait. [[Aunque fuera rico, no compraría ese coche.]] Même si j’étais riche. Après, le conditionnel, comme avec [[si.]]' },
    { t: 'D’autres façons de concéder', texte: '[[a pesar de]] + nom ou infinitif : malgré. [[sin embargo, no obstante]] : cependant. [[por mucho que]] + subjonctif : avoir beau.',
      schema: tableau([['Espagnol', 'Français'], ['[[a pesar de]]', 'malgré'], ['[[no obstante]]', 'cependant'], ['[[por mucho que]]', 'avoir beau']], 'es'),
      dit: 'Pour varier : [[a pesar del frío]], malgré le froid. [[Sin embargo]], cependant. Et une belle tournure : [[Por mucho que insistas, no iré.]] Tu auras beau insister, je n’irai pas.' },
  ],
  retenir: ['[[aunque]] + indicatif : bien que (fait réel).', '[[aunque]] + subjonctif : même si (hypothèse).', '[[a pesar de, sin embargo, por mucho que]]'],
  exos: [
    { type: 'trous', q: 'Il pleut vraiment.', texte: '[[Aunque]] {llueve|llueva} [[ahora mismo, vamos a salir.]]', aide: 'Le fait est réel, là, maintenant.', explique: 'Fait constaté : indicatif.' },
    { type: 'trous', q: 'Je ne sais pas s’il pleuvra.', texte: '[[Aunque]] {llueva|llueve} [[mañana, saldremos.]]', aide: 'On imagine demain.', explique: 'Hypothèse : subjonctif.' },
    { type: 'paires', q: 'Relie chaque phrase à sa traduction.', paires: [['[[Aunque es caro…]]', 'bien que ce soit cher'], ['[[Aunque sea caro…]]', 'même si c’est cher'], ['[[A pesar del precio…]]', 'malgré le prix']], aide: 'es : réel. sea : hypothèse.', explique: 'Indicatif : bien que. Subjonctif : même si.' },
    { type: 'choix', q: 'Écoute. Cette personne est-elle fatiguée ?', choix: ['Oui, et elle continue.', 'Non, pas du tout.', 'On ne sait pas.'], bon: 0, ecoute: 'Aunque estoy cansada, voy a terminar el trabajo.', aide: 'aunque estoy : indicatif.', explique: '[[aunque estoy cansada]] : bien que je sois fatiguée. C’est un fait.' },
    { type: 'saisie', clavier: 'texte', q: 'Complète avec [[tener]], pour un fait réel : [[Aunque Leo]] … [[fiebre, ha ido a clase.]]', bon: 'tiene', aide: 'Il a vraiment de la fièvre.', explique: 'Fait réel : indicatif, [[tiene]].' },
    { type: 'saisie', clavier: 'texte', q: 'Complète avec [[ser]], pour l’irréel : [[Aunque]] … [[rico, seguiría viviendo aquí.]] (même si j’étais)', bon: ['fuera', 'fuese'], aide: 'Conditionnel dans l’autre partie.', explique: 'Irréel : subjonctif imparfait, [[fuera]].' },
    { type: 'trous', q: 'Malgré et avoir beau.', texte: '{A pesar de|Aunque} [[su edad, corre mucho. Por mucho que]] {corras|corres}[[, no lo alcanzarás.]]', aide: 'Devant un nom. Puis une tournure au subjonctif.', explique: '[[a pesar de]] + nom. [[por mucho que]] + subjonctif.' },
    { type: 'choix', q: 'Comment traduire « Bien que ce soit vrai, personne ne le croit » ?', choix: ['[[Aunque es verdad, nadie lo cree.]]', '[[Aunque sea verdad, nadie lo creerá.]]', '[[Si es verdad, nadie lo cree.]]'], bon: 0, aide: 'C’est vrai : le fait est réel.', explique: '« Bien que » + fait réel : [[aunque]] + indicatif.' },
  ],
};
