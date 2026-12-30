# Croque-Notes

Jeu de piano en rythme : des chocolats tombent sur quatre voies, on les touche quand ils arrivent sur les pointillés pour jouer la mélodie. Les longues barres au caramel se tiennent. Un chocolat oublié ou une touche dans le vide arrête la musique ; on peut reprendre deux fois par partie.

16 morceaux, dans quatre lieux. Trois vitesses, trois étoiles, puis des bis de plus en plus rapides. À chaque huitième du morceau, un élément du décor se lève ; les musiciens (tuba, batterie, accordéon, clarinette) ajoutent leur instrument en arrivant.

| Fichier | Rôle |
| --- | --- |
| `js/morceaux.js` | Les morceaux, écrits en toutes lettres : mélodie, accords, tempo |
| `js/partition.js` | Transforme un morceau en touches et en accompagnement |
| `js/piste.js` | Les voies, les chocolats et les dents, sur un canvas |
| `js/scene.js` | Le crocodile, l'orchestre et les lieux (aussi utilisé par l'affiche de l'accueil) |
| `js/audio.js` | L'orchestre : une note enregistrée toutes les quatre, jouée à la bonne hauteur et au bon instant |
| `js/main.js`, `js/save.js` | Partie, toucher, écrans ; progression locale |
| `tools/verifier.mjs` | Vérifie les mesures, les accords et les voies des 16 morceaux |
| `tools/robot.mjs` | Un robot joue les morceaux dans un vrai navigateur |
| `tools/sons.py` | Refait `sounds/orchestre.mp3` et `js/sons.js` |

Musiques : airs traditionnels et œuvres du domaine public (Beethoven, Grieg, Joplin, Mozart, Offenbach, Pachelbel, Tchaïkovski, Vivaldi) arrangés pour le jeu, et trois morceaux originaux. Au clavier : D, F, J, K.

Polices : Caprasimo et Albert Sans (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
