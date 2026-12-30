# De Bric et de Broc

Un stand de brocante : on sort des objets d'une réserve, on glisse un objet sur son jumeau pour en créer un plus beau, et on sert les clients. Chaque client servi redonne vie au lieu où le stand est installé.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | La table, les fusions, les six familles, les réserves, les commandes, les prix |
| `js/objets.js` | Les outils de dessin et les 42 objets |
| `js/decor.js` | Les six lieux, les clients, Bric la pie et Broc le blaireau |
| `js/main.js` | Partie, mise en page, doigt, clavier, animations |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/robot.mjs` | Joue 40 niveaux tout seul et vérifie qu'on n'est jamais bloqué |
| `tools/sons.py` | Refait les sons |

Un niveau, c'est huit clients dans un lieu. La table se garde d'un niveau à l'autre. Il n'y a ni énergie ni attente. Après le sixième lieu, on repasse par les mêmes, le soir, avec des commandes plus dures. Les commandes d'un niveau sont toujours les mêmes ; seul le contenu des réserves est tiré au hasard, avec une préférence pour ce que les clients demandent.

Polices : Caprasimo et Rethink Sans (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
