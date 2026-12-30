# Cours, Filou !

Course sans fin en 3D sur trois voies. Filou le renard file dans quatre quartiers (village, port, lavandes, fête de nuit), poursuivi par l'oie du garde champêtre. On glisse le doigt pour changer de voie, sauter ou rouler. Chaque rangée passée fait surgir un peu plus de décor (`LIFE` dans `js/data.js`, `rise` dans `js/monde.js`) : guirlandes, fleurs, spectateurs, terrasses, ballons, puis arches. Trébucher en replie une partie. Rien ne bouge sur la chaussée. Les pièces paient des bonus plus longs et des tenues ; trois défis à la fois font monter le multiplicateur de points.

| Fichier | Rôle |
| --- | --- |
| `js/data.js` | Vitesse, bonus, prix, tenues, défis : tout l'équilibrage |
| `js/sim.js` | Règles et construction de la route, sans affichage |
| `js/forme.js` | Outils 3D : formes fusionnées, lots d'objets, matière, horizon courbé |
| `js/filou.js`, `js/decor.js` | Le renard et l'oie ; maisons, véhicules, obstacles, bonus |
| `js/monde.js`, `js/vue.js` | Quartiers, sols et ciel ; affichage, caméra et effets |
| `js/main.js`, `css/`, `index.html` | Menus, gestes, boucle de jeu |
| `js/save.js`, `js/audio.js` | Progression locale, lecture des sons |
| `tools/robot.mjs` | Robot qui court pour vérifier qu'il reste toujours un passage : `node cours-filou/tools/robot.mjs` |
| `tools/sons.py` | Mixe les bruitages et compose la musique |

Il se sert de three.js (MIT), rangé dans `dernier-pont/vendor/`. Rien n'est créé en pleine course : tout est dessiné une fois avant le menu (`warm` dans `js/vue.js`).

Polices : Shrikhand et Sansita (SIL OFL, `fonts/OFL.txt`). Sons et musique : `sounds/CREDITS.md`.
