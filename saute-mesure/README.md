# Saute-Mesure

Course en rythme. Un tambour court sur un clavier de piano et saute au toucher. Chaque obstacle est posé pour que le saut tombe pile sur la musique : la touche de couleur montre où appuyer, et l'orchestre souligne l'instant. Six morceaux d'une minute, à jouer en concert (d'une traite) ou en répétition (on repart du dernier repère, avec le trajet idéal en pointillés). Chaque réussite fait se dresser un élément du décor, grandir le public et monter le grand disque ; une chute replie tout. Trois notes d'or par morceau ouvrent des tenues.

| Fichier | Rôle |
| --- | --- |
| `js/morceaux.js` | Les partitions : tempo et parcours, un caractère par demi-temps |
| `js/regles.js` | Physique et construction du parcours, sans affichage, comptées en temps de musique |
| `js/dessins.js` | Dessins SVG et couleurs de chaque morceau |
| `js/vue.js` | Affichage sur canvas, décor qui se lève, effets |
| `js/main.js`, `css/`, `index.html` | Menus, gestes, boucle de jeu |
| `js/save.js`, `js/audio.js` | Progression locale, lecture des sons ; la musique donne l'heure au jeu |
| `tools/essai.mjs` | Joueur parfait : vérifie que chaque morceau se finit et mesure la marge de chaque saut |
| `tools/sons.py` | Compose et mixe la musique d'après les partitions, et les bruitages |

Après un changement dans `js/morceaux.js` ou `js/regles.js` : `node saute-mesure/tools/essai.mjs`, puis `tools/sons.py` pour que la musique suive.

`?essai` à la fin de l'adresse expose l'objet `jeu`, pour les tests.

Polices : Dela Gothic One et Familjen Grotesk (SIL OFL, `fonts/OFL.txt`). Sons et musique : `sounds/CREDITS.md`.
