# Dernier Pont

Jeu mobile en 3D, jouable dans le navigateur et installable en PWA. On fait glisser une escouade sur un pont à deux voies, on choisit les panneaux de bonus, on abat les zombies puis le boss du niveau. Il y a 20 boss, un par niveau, chacun avec ses attaques ; ils reviennent ensuite, plus résistants. L'argent gagné paie les améliorations : soldats et arme de départ, dégâts, gilets, frappes aériennes et butin.

## Déployer sur Vercel

Importer le dépôt, laisser « Other » comme framework, ne mettre aucune commande de build, puis déployer. Le site est servi tel quel depuis la racine.

## Lancer en local

```
npx http-server . -p 8080 -c-1
```

Ouvrir ensuite http://localhost:8080. Un simple double-clic sur `index.html` ne suffit pas, car les modules JavaScript ont besoin d'un serveur.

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
| `sw.js`, `manifest.webmanifest` | Installation et jeu hors ligne |
| `tools/balance.mjs` | Robot qui joue 20 niveaux pour vérifier la difficulté : `node tools/balance.mjs` |

Tout nouveau fichier du jeu doit être ajouté à la liste `FILES` de `sw.js`. Si un fichier de `vendor/`, `fonts/` ou `icons/` change, augmenter aussi le numéro de `CACHE`.

Bibliothèque : [three.js](https://threejs.org) (MIT). Polices : Bungee et Barlow Condensed (SIL OFL). Sons : enregistrements CC0, détaillés dans `sounds/CREDITS.md`.
