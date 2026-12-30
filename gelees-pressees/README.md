# Gelées Pressées

Puzzle à glisser : chaque gelée sort par la porte de son fruit, si la porte est assez large et le passage libre. Le chrono part au premier geste (il se coupe dans les réglages). Trois indices et une gelée à manger par niveau.

Nouveautés au fil des niveaux : gelées à flèches (un seul axe, niveau 9), carrés de chocolat (murs, niveau 19), caramel qui casse après un nombre de sorties (niveau 26), gelées fourrées qui sortent en deux fois (niveau 39).

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Règles et solveur, utilisé aussi par les indices |
| `js/niveaux.js` | Les 120 niveaux, écrits par `tools/niveaux.mjs` |
| `js/main.js` | Partie, toucher, animations, réglages |
| `js/decor.js`, `css/decor.css` | Le pays des gelées : six paysages, un tous les dix niveaux, qui poussent à chaque sortie |
| `js/dessin.js` | Gelées, caramel, chocolat, plateau et portes, calculés sur l'appareil |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/niveaux.mjs` | Refait les niveaux (environ deux minutes) et vérifie que chacun a une solution |
| `tools/sons.py` | Refait les sons |

Une sortie ne bloque jamais rien : un niveau reste toujours faisable, seul le chrono fait perdre. Après le niveau 120, les niveaux 53 à 120 reviennent en miroir.

Polices : Shrikhand et Bricolage Grotesque (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
