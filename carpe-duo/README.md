# Carpe Duo

Mahjong en paires : on retire deux tuiles identiques, à condition que rien ne soit posé dessus et que leur côté gauche ou droit soit dégagé. Les tuiles flottent sur un étang, et de nouvelles carpes koï s'y installent au fil des niveaux.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Tuiles libres, donne toujours gagnable, mélange sans impasse, choix de la figure |
| `js/figures.js` | Les 20 figures, étage par étage |
| `js/dessins.js` | Les 36 dessins des tuiles, en SVG |
| `js/table.js` | Affichage et animations des tuiles (canevas 2D) |
| `js/etang.js` | L'étang : galets, carpes, ondes, nénuphars (WebGL, sans bibliothèque) |
| `js/jardin.js` | Ce qui surgit de l'eau à chaque paire : dessins, quatre saisons, choix de la place |
| `js/carpes.js` | Les 16 carpes : dessin, nom, niveau d'arrivée |
| `js/main.js` | Partie, toucher, aides, réglages |
| `js/save.js`, `js/audio.js` | Progression locale, sons et musique |
| `tools/verifier.mjs` | Contrôle les figures et la solubilité, estime la difficulté |
| `tools/sons.py` | Refait les sons et la musique |

Après le niveau 20, les grandes figures reviennent, retournées une fois sur deux. À partir du niveau 8, certains niveaux cachent des tuiles, qui se retournent en se libérant.

Polices : Kaisei Decol et Zen Maru Gothic (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
