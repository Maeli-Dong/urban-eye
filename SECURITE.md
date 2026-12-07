# Liste de contrôle de sécurité - Urban Eye

Prénom : Maeli
Backend : PHP et MySQL
Adresse du serveur en ligne : https://maeli.techniques-graphiques.be/urban-eye-serveur/api/api.php

Cochez un point (`[x]`) seulement quand sa preuve est écrite à côté : un fichier et un numéro de ligne,
ou une commande et la réponse obtenue. Un point coché sans preuve ne compte pas.

| # | Point | Coché | Preuve |
|---|---|---|---|
| 1 | Le mot de passe de la base n'est pas dans le dépôt, ni dans son historique | [x] | `serveur/api/.gitignore`, ligne 2 : `identifiants.php` ; `git check-ignore -v serveur/api/identifiants.php` : `serveur/api/.gitignore:2:identifiants.php` ; `git log --all -p \| grep -c "mot_de_passe = '"` : `1` (le modèle `identifiants.exemple.php`, avec `''`) |
| 2 | La clé d'écriture n'est pas dans le dépôt | [x] | La clé n'est que dans `identifiants.php` (ignoré, point 1) ; `identifiants.exemple.php` garde `'remplacez-par-votre-phrase-secrete'` ; `git log --all -p \| grep -cF "<ma clé>"` : `0`. Côté application, la clé ira dans un `.env` hors de Git (cet après-midi) |
| 3 | Toute requête qui contient une donnée reçue est préparée | [x] | `serveur/api/api.php`, lignes 179 (`INSERT`), 211 et 217 (`DELETE`), 241 (`?id=`), 262 (`?categorie=`) : `$pdo->prepare(...)` puis `execute(array(...))` ; aucune donnée reçue n'est collée dans le SQL |
| 4 | Ce qui entre est contrôlé : titre, catégorie (liste blanche), position | [x] | `serveur/api/api.php`, lignes 123 (titre), 127 (`in_array` sur la liste blanche), 140 (`is_numeric` et bornes de lat/lng) ; en local, sans titre, catégorie `pub`, `lat` à 200 : `HTTP/1.1 422` trois fois, trois messages différents |
| 5 | L'écriture exige la clé | [x] | `serveur/api/api.php`, lignes 87 (clé du modèle refusée) et 91 (`hash_equals`) ; en local, `curl -X POST` sans `X-Cle` : `HTTP/1.1 401`, avec une mauvaise clé : `HTTP/1.1 401`, `DELETE` sans clé : `401` |
| 6 | Le type réel d'un fichier reçu est vérifié, et sa taille limitée | [x] | `serveur/api/api.php`, lignes 156 (8 Mo au plus, avant de décoder) et 166 (`finfo` lit le type réel) ; en local, un `<?php ... ?>` annoncé `data:image/jpeg` : `HTTP/1.1 415` |
| 7 | Le nom d'un fichier reçu est choisi par le serveur | [x] | `serveur/api/api.php`, ligne 172 : `bin2hex(random_bytes(8))` et l'extension du type réel ; en local, la photo envoyée devient `photos/4b97173b5a5a7b31.png` |
| 8 | Le dossier des photos n'exécute rien | [x] | `serveur/photos/.htaccess`, lignes 4 (`Require all denied` pour `.php` et autres) et 7 (`Options -Indexes`) ; en local, un `photos/piege-test.php` : `403`, la liste de `photos/` : `403` |
| 9 | Une erreur en ligne ne montre ni message de la base, ni chemin de fichier | [x] | `serveur/api/connexion.php`, lignes 31-32 : le `detail` n'est ajouté que pour `localhost` ; en ligne, avec de mauvais identifiants : `{"erreur":"Base de données injoignable"}`, sans détail ; en local, la même erreur donne `detail` avec `[1045]` |
| 10 | Tout passe en https | [x] | `src/api.js`, ligne 9 : `BASE = 'https://...'` ; les adresses `image` renvoyées en ligne commencent par `https://` (`api.php`, ligne 54, `$protocole`). Limite : `http://maeli.techniques-graphiques.be/...` répond aussi (200), sans redirection vers https |

## Exemples de preuves

- `api.php`, ligne 112 : `$requete = $pdo->prepare('INSERT INTO captures ...`
- `curl -i -A UrbanEye-test -X POST <adresse> -H "Content-Type: application/json" -d @capture-valide.json` (sans clé) : `HTTP/2 401`
- `git log --all -p | grep -c "mot_de_passe = '"` : `1` (le modèle `identifiants.exemple.php` seulement)
