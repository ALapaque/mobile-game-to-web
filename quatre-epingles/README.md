# Quatre Épingles

Puzzle de couture en 3D : un vêtement rembourré, couvert d'épingles sur toutes ses faces, tourne sur une boîte à musique. On fait glisser le doigt pour le tourner, on touche une épingle et elle part tout droit du côté de sa tête, à condition que rien ne lui barre la route. Quatre épingles de secours par vêtement. Garder le doigt appuyé montre la trajectoire. Boutons cousus, boutons dorés qui sautent après un certain nombre d'épingles et épingles reliées par un fil arrivent au fil des niveaux.

À mesure que les épingles partent, des pièces de feutrine se lèvent sur le plateau et le hérisson les plante sur son dos. Le décor change tous les dix niveaux.

| Fichier | Rôle |
| --- | --- |
| `jeu/regles.js` | Trajectoires, obstacles, indice |
| `jeu/niveaux.js` | Fabrique les niveaux à la volée, sans fin : les mêmes pour tous, toujours faisables |
| `jeu/patrons.js` | Les 13 vêtements et leur grille |
| `jeu/dessin.js` | Tissus, boutons, mètre ruban et cintres, dessinés sur canvas |
| `jeu/monde.js` | La scène 3D (three.js, partagé avec Dernier Pont) : vêtement, épingles, plateau, hérisson, toucher |
| `jeu/decor.js` | Les six décors de feutrine |
| `jeu/main.js` | Partie, animations, toucher, penderie, réglages |
| `jeu/save.js`, `jeu/audio.js` | Progression locale, sons |
| `tools/verifier.mjs` | Joue chaque niveau par l'ordre prévu puis au hasard, et signale toute impasse |
| `tools/sons.py` | Refait les sons |

Changer `niveaux.js`, `patrons.js` ou `regles.js` change les niveaux déjà joués : relancer `node tools/verifier.mjs`.

Le dossier s'appelle `jeu/` et non `js/` : après le passage à la 3D, une ancienne page encore en cache ne doit pas se mélanger aux nouveaux fichiers.

Polices : Sansita et Sansita Swashed (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
