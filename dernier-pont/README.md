# Dernier Pont

Jeu mobile en 3D, jouable dans le navigateur et installable en PWA. On fait glisser une escouade sur un pont, on choisit les panneaux de bonus, on abat les zombies puis le boss du niveau. Il y a 20 boss, un par niveau, chacun avec ses attaques ; ils reviennent ensuite, plus résistants. L'argent gagné paie les améliorations : soldats et arme de départ, dégâts, gilets, frappes aériennes et butin.

Le jeu se complique par étapes, décrites dans `STEPS` (`js/data.js`) : trois voies au niveau 6, barrages au 8, panneaux mobiles au 11, panneaux mystère au 14, doubles portiques au 17. Chaque nouveauté est annoncée une fois, au menu et au départ.

Le pont reprend vie quand on joue bien : chaque bon panneau fait surgir un élément de plus sur les trottoirs et autour (fleurs, foule, marchés, montgolfières, baleines…), un mauvais en retire, et la victoire les lève tous. Le compte se fait dans `cheerOn` (`js/view.js`), le décor dans `feast` (`js/scenery.js`).

## Se repérer

| Fichier | Rôle |
| --- | --- |
| `js/data.js` | Armes, zombies, boss, prix et difficulté : tout l'équilibrage |
| `js/sim.js` | Règles du jeu, sans affichage |
| `js/view.js` | Affichage, animations et effets |
| `js/models.js` | Soldats, zombies, boss, armes et objets en 3D |
| `js/scenery.js`, `js/particles.js` | Pont, mer, ciel ; feu, fumée et lueurs |
| `js/feedback.js` | Animations des bonus, des armes et des achats |
| `js/main.js` | Menus, commandes, boucle de jeu |
| `js/save.js`, `js/audio.js` | Progression locale, lecture des sons |
| `sounds/`, `tools/sons.py` | Bruitages et musique, et le script qui les mixe |
| `tools/balance.mjs` | Robot qui joue 20 niveaux pour vérifier la difficulté : `node dernier-pont/tools/balance.mjs` |

Tout nouveau fichier du jeu doit être ajouté à la liste `FILES` de `sw.js`, à la racine du dépôt.

Bibliothèque : [three.js](https://threejs.org) (MIT). Polices : Bungee et Barlow Condensed (SIL OFL). Sons : enregistrements CC0, détaillés dans `sounds/CREDITS.md`.
