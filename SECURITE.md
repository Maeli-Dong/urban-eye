# Liste de contrôle de sécurité - Urban Eye

Prénom : Maeli
Backend : PHP et MySQL
Adresse du serveur en ligne : https://maeli.techniques-graphiques.be/urban-eye-serveur/api/api.php

Cochez un point (`[x]`) seulement quand sa preuve est écrite à côté : un fichier et un numéro de ligne,
ou une commande et la réponse obtenue. Un point coché sans preuve ne compte pas.

| # | Point | Coché | Preuve |
|---|---|---|---|
| 1 | Le mot de passe de la base n'est pas dans le dépôt, ni dans son historique | [x] | `serveur/api/.gitignore`, ligne 2 : `identifiants.php` ; `git check-ignore -v serveur/api/identifiants.php` : `serveur/api/.gitignore:2:identifiants.php` ; `git log --all -p \| grep -c "mot_de_passe = '"` : `1` (le modèle `identifiants.exemple.php`, avec `''`) |
| 2 | La clé d'écriture n'est pas dans le dépôt | [x] | La clé n'est que dans `identifiants.php` (ignoré, point 1) ; `identifiants.exemple.php` garde `'remplacez-par-votre-phrase-secrete'` ; `git log --all -p \| grep -cF "<ma clé>"` : `0`. Côté application, la clé est dans `.env` : `.gitignore`, ligne 34 : `.env` ; `git check-ignore -v .env` : `.gitignore:34:.env` ; `src/api.js`, ligne 11 : `process.env.EXPO_PUBLIC_CLE_MAELI` ; le dépôt ne contient que `.env.exemple`, avec la phrase du modèle |
| 3 | Toute requête qui contient une donnée reçue est préparée | [x] | `serveur/api/api.php`, lignes 179 (`INSERT`), 211 et 217 (`DELETE`), 241 (`?id=`), 262 (`?categorie=`) : `$pdo->prepare(...)` puis `execute(array(...))` ; aucune donnée reçue n'est collée dans le SQL |
| 4 | Ce qui entre est contrôlé : titre, catégorie (liste blanche), position | [x] | `serveur/api/api.php`, lignes 123 (titre), 127 (`in_array` sur la liste blanche), 140 (`is_numeric` et bornes de lat/lng) ; en local, tests 3 (`sans-titre.json`), 4 (`categorie-inconnue.json`, `tags`) et 6 (`position-impossible.json`, lat 99) de `tests.txt` : `HTTP/1.1 422` trois fois, trois messages différents |
| 5 | L'écriture exige la clé | [x] | `serveur/api/api.php`, lignes 87 (clé du modèle refusée) et 91 (`hash_equals`) ; en local, test 1 de `tests.txt` (sans `X-Cle`) : `HTTP/1.1 401`, test 2 (`X-Cle: mauvaise`) : `HTTP/1.1 401` ; `DELETE` sans clé : `401` |
| 6 | Le type réel d'un fichier reçu est vérifié, et sa taille limitée | [x] | `serveur/api/api.php`, lignes 156 (8 Mo au plus, avant de décoder) et 166 (`finfo` lit le type réel) ; en local, test 5 de `tests.txt` (`pas-une-image.json`, du texte annoncé `data:image/jpeg`) : `HTTP/1.1 415` |
| 7 | Le nom d'un fichier reçu est choisi par le serveur | [x] | `serveur/api/api.php`, ligne 172 : `bin2hex(random_bytes(8))` et l'extension du type réel ; en local, test 7 de `tests.txt` : `HTTP/1.1 201`, la photo devient `photos/0c648b23dd329743.jpg` |
| 8 | Le dossier des photos n'exécute rien | [x] | `serveur/photos/.htaccess`, lignes 4 (`Require all denied` pour `.php` et autres) et 7 (`Options -Indexes`) ; en local, un `photos/piege-test.php` : `403`, la liste de `photos/` : `403` |
| 9 | Une erreur en ligne ne montre ni message de la base, ni chemin de fichier | [x] | `serveur/api/connexion.php`, lignes 31-32 : le `detail` n'est ajouté que pour `localhost` ; en ligne, avec de mauvais identifiants : `{"erreur":"Base de données injoignable"}`, sans détail ; en local, la même erreur donne `detail` avec `[1045]` |
| 10 | Tout passe en https | [x] | `src/api.js`, ligne 9 : `BASE = 'https://...'` ; les adresses `image` renvoyées en ligne commencent par `https://` (`api.php`, ligne 54, `$protocole`). Limite : `http://maeli.techniques-graphiques.be/...` répond aussi (200), sans redirection vers https |

## Limites connues

- La clé est dans l'application (`EXPO_PUBLIC_CLE_MAELI`) : quelqu'un qui démonte l'application peut la lire, et donc créer ou supprimer n'importe quelle capture, pas seulement les siennes. Bonus de l'AMM 19 (supprimer depuis la fiche) : acceptable pour un prototype, pas pour une vraie application, où supprimer serait réservé à l'auteur, reconnu par son compte, et vérifié par le serveur.
- Depuis le build EAS (AMM 20), cette limite est réelle : `.easignore` (copie de `.gitignore` sans la ligne `.env`) envoie `.env` à la machine d'Expo, et la clé est écrite dans l'application installée. `.env` ne part toujours pas sur GitHub (`git status -u` ne le montre pas). C'est le serveur qui garde le contrôle : il vérifie tout ce qu'il reçoit, même avec la bonne clé (champs, catégorie, coordonnées, type et taille de l'image).

## Exemples de preuves

- `api.php`, ligne 112 : `$requete = $pdo->prepare('INSERT INTO captures ...`
- `curl -i -A UrbanEye-test -X POST <adresse> -H "Content-Type: application/json" -d @capture-valide.json` (sans clé) : `HTTP/2 401`
- `git log --all -p | grep -c "mot_de_passe = '"` : `1` (le modèle `identifiants.exemple.php` seulement)
- La clé du build (14/12) : le projet EAS de la classe définissait `EXPO_PUBLIC_CLE_API` en production, et cette variable commune remplaçait celle de mon `.env` pendant `eas build` : l'app installée envoyait une autre clé que celle de mon serveur (401 à l'envoi). Sur le conseil du prof, ma variable s'appelle maintenant `EXPO_PUBLIC_CLE_MAELI` (`.env`, `.env.exemple`, `src/api.js`) ; le projet de la classe n'a pas de variable à ce nom. La variable commune n'a pas été modifiée, et la clé n'est toujours ni dans `eas.json` ni dans Git.
