# Conjugaisons oniriques (nom provisoire)

Jeu de conjugaison pour téléphone et ordinateur, dans un jardin enchanté. On lit un début de phrase et un verbe à l'infinitif entre crochets, on écrit la forme conjuguée en entier, puis on valide.

- 16 temps (un temps = un mode = une fleur) et un medley. Une fleur n'est qu'une graine tant qu'elle n'a pas été gagnée avec 10 points.
- 225 verbes ; chaque partie mélange faciles, courants et difficiles (4, 3 et 3 sur dix questions) ; 3 durées (10 points, 1 min, 2 min). Une erreur ne retire pas de point.
- Aucun outil à installer : ouvrir `index.html`.

| Fichier | Rôle |
|---|---|
| `verbes.js` | moteur de conjugaison, listes de verbes, débuts de phrase |
| `decor.js` | dessins SVG : fleurs, fée, paysage |
| `magie.js` | effets visuels et sons |
| `cartes.js` | les 1200 cartes et les 12 figurines (toute nouvelle carte s'ajoute à la fin) |
| `collection.js` | jetons, boutique, ouverture des sachets, carnet, vitrine |
| `regles.js` | fiches de règles des 16 temps et tableaux de conjugaison |
| `fins.js` | fins de phrase, deux par verbe |
| `en-ligne.js` | scores partagés (Firebase, projet conjugaison-fleurs) et familles de Calculs, en lecture seule |
| `defi.js` | défi du jour : douze sortes, questions tirées avec la date |
| `progres.js` | courbe et tableau des progrès |
| `profils.js` | joueurs, résultats et collections enregistrés |
| `jeu.js` | menu, partie, fin |
| `tests/verbes.test.js` | contrôle des conjugaisons (`node tests/verbes.test.js`) |

## Profils communs avec Calculs Arc-en-ciel

Les profils sont lus et ajoutés dans `cae.profiles`, la clé de Calculs Arc-en-ciel. Les deux jeux doivent donc être servis par le même site (`<compte>.github.io`). Les résultats restent séparés (clés `cj.*`). La liste des avatars doit rester identique, dans le même ordre, dans les deux jeux.

## Changer le nom

`NOM` dans `jeu.js`, `<title>` dans `index.html`, `name` et `short_name` dans `manifest.webmanifest`.

## Mettre une nouvelle version en ligne

Augmenter le même numéro dans `version.json` et dans tous les `?v=` de `index.html` (contrôlé par `tests/verbes.test.js`). Les joueurs qui ont déjà la page ouverte la reçoivent tout seuls, entre deux parties.
