# Quatre Épingles

Puzzle de couture : chaque vêtement est couvert d'épingles. On touche une épingle, elle part tout droit du côté de sa tête, à condition que rien ne lui barre la route. Quatre erreurs par vêtement au plus. Boutons cousus, boutons dorés qui sautent après un certain nombre d'épingles et épingles reliées par un fil arrivent au fil des niveaux.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Trajectoires, obstacles, indice |
| `js/niveaux.js` | Fabrique les niveaux à la volée, sans fin : les mêmes pour tous, toujours faisables |
| `js/patrons.js` | Les 13 vêtements et leur grille |
| `js/dessin.js` | Tissus, épingles, boutons, cintres sur canvas |
| `js/main.js` | Partie, animations, toucher, penderie, réglages |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/verifier.mjs` | Joue chaque niveau par l'ordre prévu puis au hasard, et signale toute impasse |
| `tools/sons.py` | Refait les sons |

Changer `niveaux.js`, `patrons.js` ou `regles.js` change les niveaux déjà joués : relancer `node tools/verifier.mjs`.

Polices : Sansita et Sansita Swashed (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
