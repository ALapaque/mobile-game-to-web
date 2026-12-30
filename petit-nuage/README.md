# Petit Nuage

Un petit nuage à nourrir, laver, endormir, habiller et faire jouer. Son humeur est la météo : il pleut quand il s'ennuie, il tourne à l'orage quand tout va mal, et un arc-en-ciel se lève quand ses quatre besoins sont hauts.

| Fichier | Rôle |
| --- | --- |
| `js/nuage.js` | Le personnage : boules reliées par des ressorts, visage, humeurs, teintes, vêtements |
| `js/dessins.js` | Tous les dessins SVG : meubles, repas, vêtements, objets des mini-jeux |
| `js/maison.js` | Les quatre pièces et leur décor, le ciel de la fenêtre, les prix des repas et du vestiaire |
| `js/main.js` | Soins, doigt, météo, niveaux, vestiaire, réglages |
| `js/jeux.js` | Cueillette, Haut perché et Météo mémo |
| `js/save.js`, `js/audio.js` | État gardé dans le navigateur et temps qui passe, sons et musique |
| `tools/sons.py`, `tools/affiche.html` | Refont les sons et l'image de l'accueil |

Chaque besoin a sa pièce, et la pièce se remplit de meubles à mesure que le besoin est comblé. Les besoins baissent de 6 à 9 points par heure, même app fermée, mais ne descendent pas sous 12 pendant une absence : le nuage ne tombe pas malade. S'il dort quand on ferme, il dort jusqu'au retour. La fenêtre suit l'heure du téléphone.

La clé de sauvegarde `petit-nuage.v1` ne doit jamais changer.

Polices : Modak et Baloo 2 (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
