# Bonne École

Cours et exercices de la 6ème à la terminale : maths, français, anglais, espagnol, histoire-géo, physique-chimie. Plusieurs enfants par téléphone, et un parent peut suivre depuis le sien.

- `programme/<matière>.js` : le plan de l'année, classe par classe, d'après les textes officiels (chaque classe donne sa source ; `revoir` dit à quelle rentrée le programme change), et `LECONS`, la liste des leçons écrites.
- `lecons/<matière>/<classe>/<chapitre>/<leçon>.js` : une leçon.
- `voix/` : les enregistrements, au même chemin, en `.bin`. Facultatifs : sans eux, la voix du téléphone lit.
- `js/` : `main.js` écrans, `exos.js` exercices, `texte.js` mise en forme et formules, `schemas.js` schémas, `voix.js` lecture, `suivi.js` partage avec le parent, `save.js` sauvegarde (clé `bonne-ecole.v1`, à ne jamais changer).

## Ajouter une leçon

1. Dans `programme/<matière>.js`, sous `LECONS`, à la clé `classe/chapitre` : `['id', 'Titre', minutes]`. L'ordre est celui de l'affichage. Ne jamais changer un id publié, la progression y est rangée.
2. Écrire le fichier de la leçon (modèles : les six premières).
3. `node bonne-ecole/tools/verifier.mjs <matière>` doit finir à 0 défaut. Il ne juge pas le fond : relire chaque réponse et chaque fait.

Rien à ajouter dans `sw.js` : `tools/version.mjs` prend toutes les leçons.

```js
import { droite, frise, tableau, exemples, dessin } from '../../../../js/schemas.js';
export default {
  but: 'Ce que l’élève saura faire.',
  tuto: [{ t: 'Titre de page', texte: 'Écrit, court.', schema: tableau([...]), dit: 'Le même contenu, raconté à l’oral.' }],   // 4 à 6 pages, une idée par page
  retenir: ['Deux à quatre encadrés.'],
  exos: [ /* 8 environ, du plus simple au plus difficile, de types variés */ ],
};
```

**Écriture** : `**gras**`, `*italique*`, `==surligné==`, `[[mot étranger]]` (se touche pour l'entendre), `$formule$` en LaTeX courant (`\frac`, `\sqrt`, `\vec`, `\times`, `\ch{H2O}`, `^`, `_`, `\text{N}`), ligne vide pour un paragraphe. Pas de tiret long.

**`dit`** : des phrases qu'un professeur dirait, sans aucun signe ni chiffre ambigu (« moins deux », « mille sept cent quatre-vingt-neuf »). Les morceaux étrangers entre `[[ ]]` sont dits par une voix anglaise ou espagnole.

**Exercices** : tous ont `explique` (pourquoi, pas seulement la réponse) et si possible `aide`. `q` est l'énoncé.

| type | champs |
| --- | --- |
| `choix` | `choix: [...]`, `bon: 0` ; mélangés, sauf `fixe: 1` |
| `saisie` | `bon: 12` ou `['a', 'b']`, `unite`, `clavier: 'texte'` pour un mot |
| `trous` | `texte: 'Elle {a\|à} faim'`, la bonne réponse en premier |
| `ordre` | `bon: ['She', 'plays']`, `pieges: [...]` |
| `paires` | `paires: [['gauche', 'droite']]`, six au plus |
| `place` | `droite: { de, a, pas }`, `bon` : toucher une droite graduée |

`ecoute: 'phrase'` ajoute un bouton pour entendre une phrase étrangère. Un exercice peut être une fonction `h => ({...})` qui tire ses nombres (`js/hasard.js`) : il change à chaque essai.

## Voix

`tools/voix.py` enregistre les leçons nouvelles ou changées (modes d'emploi en haut du fichier). Trois voix inventées, une par langue.

## Suivi par le parent

Le parent crée un code de douze signes ; l'enfant l'accepte en scannant le QR code, en ouvrant le lien ou en le tapant dans « Ma fiche ». Le téléphone de l'enfant chiffre alors un résumé (prénom, classe, leçons, résultats, temps) avec une clé tirée du code, et `api/suivi.js` garde ce paquet illisible, sans compte ni adresse, 60 jours au plus dans le cache de Vercel. S'il l'oublie, le téléphone de l'enfant le renvoie à la prochaine ouverture. Chacun peut arrêter : le paquet est effacé.

En local : `node tapis-volant/tools/serveur.mjs 8090`, puis `http://localhost:8090/bonne-ecole/`.
