# Nain Porte Quoi

Cinq campeurs descendent la route des vacances pendant que les nains de jardin envahissent le pays. L'équipe avance et tire toute seule ; on glisse le doigt pour choisir ses portails, vider les tonneaux, défoncer les barrages et esquiver. Un portail rouge lâche une nuée, avec un gros lot à la clé. Au bout, un chef attend sur un rond-point, où l'on se déplace librement pour quitter les zones qui rougissent. Chaque campeur a sa santé et son coup spécial. Entre deux étapes, les pièces agrandissent le camping et les grillades font progresser les campeurs. Les étapes sont sans fin, les cinq régions changent toutes les dix étapes.

Plus l'équipe enchaîne les réussites, plus le bord de la route se remplit (`LIFE` dans `js/sim.js`) : fanions, fleurs géantes, spectateurs, ballons, arche. Un coup reçu en replie une partie.

| Fichier | Rôle |
| --- | --- |
| `js/data.js` | Campeurs, armes, nains, chefs, camping, prix : tout l'équilibrage |
| `js/sim.js` | Règles et construction de la route, sans affichage |
| `js/campeurs.js`, `js/nains.js`, `js/decor.js` | Les dessins en 3D |
| `js/monde.js`, `js/vue.js`, `js/texte.js` | Régions et ciel ; affichage, caméra et effets ; chiffres en relief |
| `js/main.js`, `css/`, `index.html` | Menus, gestes, boucle de jeu |
| `js/save.js`, `js/audio.js` | Progression locale (`nain-porte-quoi.v1`), lecture des sons |
| `tools/robot.mjs` | Robot qui joue et améliore son camping, pour régler la difficulté : `node nain-porte-quoi/tools/robot.mjs 60` |
| `tools/sons.py`, `tools/synthe.mjs` | Mixent les bruitages, écrivent et jouent la musique |

Il se sert de three.js (MIT), rangé dans `dernier-pont/vendor/`, et des outils 3D de Cours, Filou ! (`cours-filou/js/forme.js` et `decor.js`) : un changement là-bas se voit ici aussi. Avec `?debug` dans l'adresse, `window.jeu` donne la main sur la partie.

Le camping produit au plus huit heures de récolte en l'absence du joueur. Aucun achat, aucune attente imposée.

Polices : Overpass (SIL OFL, `fonts/OFL.txt`). Sons et musique : `sounds/CREDITS.md`.
