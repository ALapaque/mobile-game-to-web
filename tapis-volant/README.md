# Tapis Volant

Poker (Texas Hold'em) et blackjack sur un tapis volant. Contre des bots, même sans réseau, ou à plusieurs : on crée une table, on donne son code de 4 lettres, et des bots prennent les places libres. Les jetons sont fictifs : ni achat, ni argent réel. À sec, on repart avec 1 000 jetons.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Cartes, force d'une main, partage du pot |
| `js/poker.js`, `js/blackjack.js` | Déroulé d'un coup |
| `js/bots.js` | Décisions et caractères des bots |
| `js/table.js` | Places, tours, absents, et ce que chaque joueur a le droit de voir |
| `js/liaison.js` | `Solo` fait tourner la table dans le téléphone, `Ligne` parle au serveur |
| `js/dessins.js` | Voyageurs, cinq escales, tapis, cartes |
| `js/main.js` | Écran, gestes, animations |
| `../api/table.js`, `../api/_salon.js` | Le serveur des parties à code |
| `tools/essai.mjs` | Vérifie les règles et fait jouer des milliers de coups |
| `tools/salon.mjs` | Fait jouer des parties sur deux instances du serveur, puis en coupe une |
| `tools/serveur.mjs` | Sert le site et les parties à code en local |
| `tools/sons.py` | Refait les sons |

## Parties à code

Le serveur est une fonction Vercel qui garde une connexion WebSocket par joueur. Il distribue les cartes et n'envoie à chacun que les siennes. Aucun compte ni base de données : la partie vit dans la mémoire de l'instance, et une copie va dans le Runtime Cache de Vercel. Cette copie sert quand deux joueurs tombent sur deux instances, ou quand une instance s'arrête.

- Vercel coupe chaque connexion au bout de 5 minutes ; le jeu se reconnecte tout seul et le joueur retrouve sa place.
- Un joueur a 30 secondes pour jouer. Après deux oublis, la table joue pour lui jusqu'à son retour. Absent plus de 90 secondes, un bot prend sa place au coup suivant.
- Une table abandonnée se met en pause et s'efface au bout de deux heures.
- `js/table.js`, `js/poker.js`, `js/blackjack.js`, `js/bots.js` et `js/regles.js` tournent aussi sur le serveur : ne pas y toucher à la page.

Polices : Rakkas et Readex Pro (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
