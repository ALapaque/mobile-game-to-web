# Froid de Canard

Survie dans la neige en 3D, jouée d'un seul doigt. Un colvert oublié par la migration rallume la chaudière d'une gare perdue : il casse ce qui traîne pour récolter, rebâtit la gare, délivre cinq oiseaux pris dans la glace, repousse des créatures de neige et fait repartir le train vers le sud. Coups et tirs partent tout seuls ; on se tient sur une dalle pour y verser ses ressources. Le froid oblige à revenir près d'un feu, où la neige fond et où les fleurs poussent. La partie principale compte 33 étapes, puis la draisine mène à des haltes tirées au sort, sans fin.

| Fichier | Rôle |
| --- | --- |
| `js/data.js` | Ressources, objets, outils, chantiers, créatures, étapes : tout l'équilibrage |
| `js/carte.js` | Terrain (distance au bord), objets semés, haltes des expéditions |
| `js/sim.js` | Règles, sans affichage |
| `js/modeles.js`, `js/vue.js` | Dessins 3D ; affichage, sol qui fond, caméra et effets |
| `js/main.js`, `css/`, `index.html` | Manche, interface, menus, boucle de jeu |
| `js/save.js`, `js/audio.js` | Progression locale, lecture des sons |
| `tools/robot.mjs` | Robot qui joue toute l'histoire et chronomètre chaque étape : `node froid-de-canard/tools/robot.mjs` |
| `tools/sons.py`, `tools/affiche.mjs` | Bruitages et musique ; image de l'affiche |

Il se sert de three.js (MIT), rangé dans `dernier-pont/vendor/`, et des outils 3D de `cours-filou/js/forme.js`. Avec `?debug`, `window.jeu` donne accès à la partie.

Polices : Galindo et Cabin Condensed (SIL OFL, `fonts/OFL.txt`). Sons et musique : `sounds/CREDITS.md`.
