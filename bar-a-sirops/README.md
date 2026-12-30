# Bar à Sirops

Puzzle de tri : on verse les sirops de verre en verre jusqu'à ce que chacun n'ait plus qu'une couleur. On ne verse que sur le même sirop ou dans un verre vide. Certains niveaux cachent des couches (« ? ») ou couvrent des verres jusqu'à ce qu'assez d'autres soient servis.

Chaque verre servi envoie une goutte vers la vue du haut : un fanion s'accroche et un morceau de décor surgit, de la couleur du sirop.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Règles et solveur (indices, partie bloquée) |
| `js/niveaux.js` | Les 200 niveaux, écrits par `tools/niveaux.mjs` |
| `js/dessin.js` | Verres et sirops dessinés sur canvas, volume conservé quand le verre penche |
| `js/decor.js` | La vue du bar : quatre scènes de huit éléments, une par tranche de dix niveaux |
| `js/main.js` | Partie, animations, toucher, réglages |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/niveaux.mjs` | Refait les niveaux (environ une minute) : tous solubles, de plus en plus risqués |

Après le niveau 200, les niveaux 61 à 200 reviennent, verres et sirops mélangés.

Polices : Shrikhand et Bricolage Grotesque (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
