# Croque-Notes

Jeu de piano en rythme : des chocolats tombent sur quatre voies, on les touche quand ils arrivent sur les pointillés pour jouer la mélodie. Les longues barres au caramel se tiennent. Un chocolat oublié ou une touche dans le vide arrête la musique ; on peut reprendre deux fois par partie.

24 morceaux, dans six lieux : pop au dancing, metal à la fonderie, puis les classiques. Trois vitesses, trois étoiles, puis des bis de plus en plus rapides. À chaque huitième du morceau, un élément du décor se lève ; les musiciens ajoutent leur instrument en arrivant.

| Fichier | Rôle |
| --- | --- |
| `js/morceaux.js` | Les classiques, écrits en toutes lettres : mélodie, accords, tempo |
| `js/actuels.js` | Les morceaux pop et metal : en plus, les rythmes du groupe, section par section |
| `js/partition.js` | Transforme un morceau en touches et en accompagnement |
| `js/piste.js` | Les voies, les chocolats et les dents, sur un canvas |
| `js/scene.js` | Le crocodile, l'orchestre et les lieux (aussi utilisé par l'affiche de l'accueil) |
| `js/audio.js` | L'orchestre : une note enregistrée toutes les quatre, jouée à la bonne hauteur et au bon instant |
| `js/main.js`, `js/save.js` | Partie, toucher, écrans ; progression locale |
| `tools/verifier.mjs` | Vérifie les mesures, les accords et les voies des morceaux |
| `tools/robot.mjs` | Un robot joue les morceaux dans un vrai navigateur |
| `tools/sons.py` | Refait `sounds/orchestre.mp3` et `js/sons.js` |
| `tools/electrique.py` | Refait `sounds/electrique.mp3` et `js/sons-electrique.js` : guitares saturées, batterie, synthés |

Musiques : airs traditionnels et œuvres du domaine public (Beethoven, Grieg, Joplin, Mozart, Offenbach, Pachelbel, Tchaïkovski, Vivaldi) arrangés pour le jeu, et onze morceaux originaux, dont tous les morceaux pop et metal. Ne jamais reprendre une chanson protégée : le site est public. Au clavier : D, F, J, K.

Polices : Caprasimo et Albert Sans (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
