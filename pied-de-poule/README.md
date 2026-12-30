# Pied de Poule

Du foot de basse-cour en 3D. On trace sa frappe au doigt depuis le ballon : il suit exactement le trait vu à l'écran, donc on contourne le mur, on lobe, on enroule. Un trait rapide donne une frappe rapide.

Un match compte 5 actions, il faut en réussir 3. Les actions : gardien seul, mur (fixe, qui glisse ou qui saute), passe à une coéquipière puis tir, nappe trouée. Huit équipes d'animaux, quatre stades, et un mode « Tirs au but » sans fin. Les grains de maïs paient des maillots et des ballons. Chaque but lève un peu plus de décor derrière le but (`raise` dans `js/vue.js`).

| Fichier | Rôle |
| --- | --- |
| `js/matchs.js` | Équipes, prix, fabrication des actions : tout l'équilibrage |
| `js/regles.js` | Caméra, passage du trait à la trajectoire, collisions, gardien. Sans affichage |
| `js/poules.js`, `js/lieux.js` | Personnages et ballons ; stades, décor et ciel |
| `js/vue.js`, `js/forme.js` | Affichage et effets ; outils 3D |
| `js/main.js`, `css/`, `index.html` | Menus, doigt, boucle de jeu |
| `js/save.js`, `js/audio.js` | Progression locale, lecture des sons |
| `tools/robot.mjs` | Cherche une solution à chaque action puis la rejoue d'une main qui tremble. À relancer après un changement de `matchs.js` ou `regles.js` |
| `tools/sons.py` | Mixe les bruitages et compose la fanfare |

La caméra vient de `regles.js` et non de l'affichage : c'est ce qui fait coïncider le trait et le ballon. Une action est toujours la même pour un numéro de match donné.

Il se sert de three.js (MIT), rangé dans `dernier-pont/vendor/`.

Polices : Bowlby One et Asap Condensed (SIL OFL, `fonts/OFL.txt`). Sons et musique : `sounds/CREDITS.md`.
