# Bonne École

Cours et exercices de la 6ème à la terminale : maths, géométrie, français, anglais, espagnol, histoire-géo, physique-chimie. Plusieurs enfants par téléphone, et un parent peut suivre depuis le sien.

- `programme/<matière>.js` : le plan de l'année, classe par classe, d'après les textes officiels (chaque classe donne sa source ; `revoir` dit à quelle rentrée le programme change), et `LECONS`, la liste des leçons écrites.
- `lecons/<matière>/<classe>/<chapitre>/<leçon>.js` : une leçon.
- `voix/` : les enregistrements, au même chemin, en `.bin`. Facultatifs : sans eux, la voix du téléphone lit.
- `js/` : `main.js` écrans, `chapitres.js` la liste des chapitres d'une matière, `progres.js` étapes, coquillages, séries et coffres, `pince.js` le crabe et ses tenues, `fete.js` sons et confettis, `exos.js` exercices, `texte.js` mise en forme et formules, `schemas.js` schémas, `voix.js` lecture, `suivi.js` partage avec le parent, `save.js` sauvegarde (clé `bonne-ecole.v1`, à ne jamais changer).

## Le jeu

Une matière est la liste des chapitres de la classe, rangés par partie du programme, tous ouverts, avec une recherche : l'enfant va droit au chapitre qu'il voit en cours. Un chapitre se déplie sur ses leçons, et chaque leçon montre ses trois étapes d'environ trois minutes, dans l'ordre que l'on veut : le cours, l'entraînement (première moitié des exercices), le défi (seconde moitié). « Reprendre » repart toujours de la dernière leçon travaillée, jamais du début de l'année. Un chapitre fini rapporte des coquillages en plus. Trois étapes gagnent la journée, et le jeu le dit : l'enfant peut s'arrêter. Deux jours de repos ne cassent pas la série, une erreur n'enlève rien. Un chapitre sans leçon reste visible.

## Ajouter une leçon

1. Dans `programme/<matière>.js`, sous `LECONS`, à la clé `classe/chapitre` : `['id', 'Titre', minutes]`. L'ordre est celui de l'affichage. Ne jamais changer un id publié, la progression y est rangée.
2. Écrire le fichier de la leçon (modèles : les six premières).
3. `node bonne-ecole/tools/verifier.mjs <matière>` doit finir à 0 défaut. Il ne juge pas le fond : relire chaque réponse et chaque fait.

Rien à ajouter dans `sw.js` : `tools/version.mjs` prend toutes les leçons, et les range en un paquet par matière et par classe pour l’installation hors ligne.

```js
import { droite, frise, tableau, exemples, dessin } from '../../../../js/schemas.js';
export default {
  but: 'Ce que l’élève saura faire.',
  tuto: [{ t: 'Titre de page', texte: 'Écrit, court.', schema: tableau([...]), dit: 'Le même contenu, raconté à l’oral.' }],   // 4 à 6 pages, une idée par page
  retenir: ['Deux à quatre encadrés.'],
  exos: [ /* 8 à 10, de types variés : la première moitié fait l'entraînement, la seconde le défi, plus corsé */ ],
};
```

**Écriture** : `**gras**`, `*italique*`, `==surligné==`, `[[mot étranger]]` (se touche pour l'entendre), `$formule$` en LaTeX courant (`\frac`, `\sqrt`, `\vec`, `\times`, `\ch{H2O}`, `^`, `_`, `\text{N}`), ligne vide pour un paragraphe. Pas de tiret long.

**`dit`** : des phrases qu'un professeur dirait, sans aucun signe ni chiffre ambigu (« moins deux », « mille sept cent quatre-vingt-neuf »). Les morceaux étrangers entre `[[ ]]` sont dits par une voix anglaise ou espagnole. Entre deux morceaux étrangers, laisser une vraie phrase française : un « , et » tout seul se dit mal.

**Exercices** : tous ont `explique` (pourquoi, pas seulement la réponse) et si possible `aide`. `q` est l'énoncé.

| type | champs |
| --- | --- |
| `choix` | `choix: [...]`, `bon: 0` ; mélangés, sauf `fixe: 1` |
| `saisie` | `bon: 12` ou `['a', 'b']`, `unite`, `clavier: 'texte'` pour un mot |
| `trous` | `texte: 'Elle {a\|à} faim'`, la bonne réponse en premier |
| `ordre` | `bon: ['She', 'plays']`, `pieges: [...]` |
| `paires` | `paires: [['gauche', 'droite']]`, six au plus |
| `place` | `droite: { de, a, pas }`, `bon` : toucher une droite graduée |
| `construire` | une construction à la règle, au compas, à l'équerre ou au rapporteur : voir Géométrie |
| `touche` | `figure`, `cibles: ['[AB]', '.C', 'poly(A,B,C)']`, `bon: 0` ou `[0, 2]` : toucher un élément de la figure |

`ecoute: 'phrase'` ajoute un bouton pour entendre une phrase étrangère. Un exercice peut être une fonction `h => ({...})` qui tire ses nombres (`js/hasard.js`) : il change à chaque essai.

## Géométrie

La géométrie est un cahier à part (`plus: 1` dans `programme/index.js` : proposé, jamais imposé par « Continuer »). Ses chapitres citent des leçons de maths à leur place, par une chaîne (`'maths/5e/angles/paralleles'`) : la leçon, sa voix et sa progression restent celles des maths, elle n'existe qu'une fois.

`js/geo.js` dessine et juge, sans rien afficher : c'est du calcul pur. `js/construire.js` est l'écran (instruments, loupe, annuler). Le repère est en centimètres, l'axe vertical monte, le cadre fait 10 sur 7,5 par défaut (`L`, `H`).

Un trait s'écrit comme en classe : `[AB]` `(AB)` `[AB)`, `c(A,B)` cercle par B, `c(A,3)` de rayon 3, `c(O,AB)` de rayon AB, `perp(AB,C)`, `para(AB,C)`, `ang(O,A,50)` (sens direct), `.C` un point. Habillage : `fl(AB)` vecteur, `poly(A,B,C,teinte)`, `droit(A,B,C)`, `arc(A,B,C,50°,rayon)`, `egal(AB,2)`, `cote(AB,5 cm)`, `txt(M,mot)`. Devant : `rouge:` `bleu:` `vert:` `pale:` `tirets:`. Un point `Z1`, `Z2`… reste invisible.

- `figure({ L, H, points, traits, grille }, alt)` : un schéma.
- `film(figure, [['Consigne.', 'bleu:c(A,3)'], ...], alt)` : une construction étape par étape.
- `vivante({ points, bouge: { M: p => p }, traits: P => [...], dit: P => '...' }, alt)` : un point à bouger du doigt. `bouge` rend la place permise, ou `null`.
- Exercice `construire` : `points`, `donne` (tracés de départ), `cache` (les points de la solution), `etapes` (une solution complète), `but` (ce qui est attendu, la dernière étape sinon), `ou` (autres solutions), `avec` (instruments en plus), `grille`. Les instruments proposés se déduisent des étapes. Le vérificateur refait chaque construction avec les seuls instruments de l'élève : une construction impossible ne passe pas. Calculer les points avec `coupe`, `cercles`, `pied`, `tourne`, `homo`, jamais à la main.

## Voix

`tools/voix.py` enregistre les leçons nouvelles ou changées (modes d'emploi en haut du fichier). Trois voix inventées, une par langue.

## Suivi par le parent

Le parent crée un code de douze signes ; l'enfant l'accepte en scannant le QR code, en ouvrant le lien ou en le tapant dans « Ma fiche ». Le téléphone de l'enfant chiffre alors un résumé (prénom, image, classe, leçons, résultats, temps) avec une clé tirée du code, et `api/suivi.js` garde ce paquet illisible, sans compte ni adresse.

- **Stockage durable** : un espace Vercel Blob **privé** relié au projet (Vercel, projet, Storage, Create Storage, Blob, Private). Rien d'autre à régler. L'offre gratuite bloque tout pendant 30 jours au-delà de 2 000 écritures ou 10 000 lectures par mois, d'où une écriture toutes les dix minutes au plus, et une à la fin d'une séance.
- **En direct** : le cache de Vercel, qui suffit aussi si le stockage manque ou déborde. La réponse porte `x-garde: durable` ou `cache`.
- **Nouveau téléphone** : le même code, tapé sur le nouvel appareil, rend toute la progression.
- **Rappel** (`js/rappel.js`, `api/rappel.js`, `push` dans `sw.js`) : le parent envoie une notification. Le téléphone de l'enfant fabrique les clés et les met dans le carnet chiffré ; le serveur porte un message qu'il ne peut pas lire, sans clé à régler sur Vercel. Sur iPhone, seulement depuis l'app installée (iOS 16.4). Quand un parent arrête, les clés changent.
- Chacun peut arrêter : le paquet est effacé, remplacé par le mot « fin ».

En local : `node tapis-volant/tools/serveur.mjs 8090`, puis `http://localhost:8090/bonne-ecole/`.
