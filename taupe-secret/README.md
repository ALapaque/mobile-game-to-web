# Taupe Secret

Jeu d'espion sur un seul téléphone, de 3 à 12 joueurs. Chacun ouvre son enveloppe en secret : tous y lisent le même lieu, sauf la taupe. On se pose des questions, puis on accuse, ou la taupe se dévoile et montre le lieu.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Tirage, accusation, réponse de la taupe, points |
| `js/lieux.js` | Les 36 lieux (six personnages et un dessin chacun) et les questions d'aide |
| `js/dessins.js` | Agents, taupe, taupinières |
| `js/main.js` | Écrans, enveloppe, minuteur, lampe, réglages |
| `js/save.js`, `js/audio.js` | Équipe, scores et partie en cours ; sons |
| `tools/verifier.mjs` | Vérifie les lieux, l'équilibre des tirages et les règles : à lancer après un ajout |

**Rien ne doit trahir la taupe.** L'enveloppe, son bruit et ses mouvements sont les mêmes pour tous, la carte n'est dans la page que pendant l'appui, celui qui commence est tiré sans regarder les rôles, et le décor n'avance qu'avec le tour de table puis le temps.

Points : 1 par agent si la taupe est démasquée ou se trompe de lieu, 3 pour la taupe sinon. Les prénoms de Drôle de Mouton sont repris à la première ouverture.

Polices : Saira Stencil One et Sofia Sans Semi Condensed (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
