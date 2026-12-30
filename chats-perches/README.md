# Chats Perchés

Puzzle de logique : un chat par couleur, par ligne et par colonne, et deux chats ne se touchent jamais, même en diagonale. Une touche ferme les volets, deux touches installent un chat, trois erreurs font perdre le niveau.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Règles, solveur et déductions expliquées par les indices |
| `js/niveaux.js` | Les 150 niveaux, écrits par `tools/niveaux.mjs` |
| `js/main.js` | Affichage, toucher, indices, réglages |
| `js/chat.js` | Dessins des chats |
| `js/toits.js` | Le décor des toits : un quartier tous les dix niveaux, neuf pièces chacun |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/niveaux.mjs` | Refait les niveaux (environ une minute) : solution unique, trouvable sans deviner |

Après le niveau 150, les façades des niveaux 56 à 150 reviennent retournées ou tournées.

Police : Grandstander (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
