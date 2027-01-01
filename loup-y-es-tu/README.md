# Loup y es-tu ?

Les loups-garous de 5 à 16 joueurs, **chacun sur son téléphone**. On crée un village, les autres entrent avec un code, un lien ou un QR code. Un seul téléphone fait parler le conteur, les autres affichent son texte au même moment. Neuf histoires : quatre écrites pour ce jeu, et les cinq d'[Entre Chien et Loup](../entre-chien-et-loup/README.md), qui reste le jeu sur un seul téléphone.

## Le principe

Personne ne ferme les yeux. La nuit, tous les téléphones posent une question au même moment : les loups choisissent leur proie, la voyante regarde une carte, le berger garde une maison, et les autres notent un soupçon dans leur carnet. Quand l'herboriste peut encore être en jeu, une deuxième question suit, pour tout le monde aussi. Ni le son, ni la durée, ni le nombre de réponses ne désignent quelqu'un. Le vote est secret, puis les bulletins sont ouverts un par un. À la fin, celui dont le carnet visait le plus souvent un loup a le « meilleur flair ».

| Fichier | Rôle |
| --- | --- |
| `js/table.js` | La partie, côté serveur : étapes, gestes, ce que chacun a le droit de voir (`vue`) |
| `js/temps.js` | Temps de réponse, partagés par le serveur et l'écran |
| `js/durees.js` | Durée de chaque réplique, pour que le serveur sache quand avancer. Fait par `tools/durees.mjs` |
| `js/main.js` | Écrans. Ils montrent ce que dit le serveur et envoient les gestes |
| `js/liaison.js` | Connexion WebSocket, qui se renoue seule |
| `js/voix.js` | Voix, bruits et musiques, ou seulement le texte au même rythme quand le téléphone est muet |
| `js/recits.js` | Les nouvelles histoires et phrases ; ajoute celles d'Entre Chien et Loup |
| `js/lieux.js`, `js/papiers.js` | Les lieux des nouvelles histoires, en 3D et en papier |
| `vendor/qrcode.js` | [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4, Kazuhiko Arase, licence MIT |

Les règles, les dessins, le village en 3D, la feuille de style, les polices, les bruits et la voix des anciennes histoires sont pris directement dans `entre-chien-et-loup/` : ne pas y renommer de fichier sans vérifier ce jeu.

Le lien d'invitation (`?code=ABCD`) fait entrer tout de suite ; un nouveau venu écrit seulement son prénom. `images/invitation.jpg` est l'aperçu du lien dans les messageries : il n'est pas dans `sw.js`, car le jeu ne l'affiche jamais.

## Le serveur

`api/loup.js` ouvre `/api/loup/`. Les connexions, les coupures et la sauvegarde des parties sont gérées par `api/_salon.js`, partagé avec Tapis Volant. Le serveur envoie pour chaque étape des repères `[ms, geste, …]` et le temps déjà écoulé : un téléphone qui revient retrouve la scène en cours. La carte des autres et leurs réponses ne sont jamais envoyées. En revanche, l'étape du matin contient d'avance les noms des disparus : quelqu'un qui fouillerait les messages du réseau gagnerait quelques secondes.

Un prénom enregistré au micro (`entre-chien-et-loup/js/prenoms.js`) part vers le serveur, qui le range dans son cache sous son empreinte, le temps de la partie. Seul le téléphone du conteur va le chercher.

## Vérifier

- `npm install`, puis `node tapis-volant/tools/serveur.mjs 8080` sert le site et les parties en local.
- `node loup-y-es-tu/tools/essai.mjs` joue des parties entières, contrôle les secrets et coupe un serveur en pleine nuit.
- `node loup-y-es-tu/tools/verifier.mjs` contrôle les textes, la voix et les durées.

**Après tout changement de texte dans `js/recits.js`** : `JEU=loup-y-es-tu python entre-chien-et-loup/tools/voix.py …` (mode d'emploi en tête du fichier), puis `tools/durees.mjs`, puis `tools/verifier.mjs`.
