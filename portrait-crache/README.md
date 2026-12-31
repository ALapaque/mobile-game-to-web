# Portrait Craché

Jeu d'ambiance sur un seul téléphone, de 3 à 12 joueurs. Une question sur le groupe (« Qui arriverait en retard à son propre mariage ? »), un vote secret chacun, puis un lama peintre recrache les votes un par un sur les portraits.

- Le lecteur de la question vote en premier, puis le téléphone fait le tour. Le lecteur change à chaque question.
- L'ordre des crachats est mélangé : personne ne sait qui a voté quoi. Le dernier tombe toujours sur un élu.
- Il faut au moins deux voix pour être élu. Les ex æquo le sont tous.
- 1 point par vote avec la majorité, 2 si l'on a voté pour soi à raison. Les points n'apparaissent qu'à la fin, car ils trahiraient les votes.

| Fichier | Rôle |
| --- | --- |
| `js/questions.js` | Les 320 questions, en huit sujets, et les règles pour en écrire |
| `js/regles.js` | Tirage, votes, ordre des crachats, points (sans affichage) |
| `js/dessins.js` | Lama, douze natures mortes, taches, pièces du musée ; sert aussi à la page d'accueil |
| `js/musee.js` | La salle qui se remplit, sans rien révéler des votes |
| `js/main.js` | Écrans et gestes |
| `js/save.js`, `js/audio.js` | Joueurs et partie en cours ; sons |

Après un ajout de questions : `node portrait-crache/tools/verifier.mjs`. Les sons sont refaits par `tools/sons.sh`.

Polices : Oi, Young Serif et Onest (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
