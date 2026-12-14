# SLAP (Urban Eye) — Maeli

Application Expo (SDK 58, Expo Router) : une archive des trouvailles de rue à Bruxelles (stickers, enseignes, graff, WTF et néons). On photographie, on classe, et la capture part vers mon serveur PHP/MySQL.

## Lancer le projet

```bash
npm install
npx expo start --clear      # puis scanner le QR code avec Expo Go
```

Avant le premier lancement : copier `.env.exemple` en `.env` et y mettre l'adresse de l'API et la clé d'écriture (`.env` n'entre jamais dans Git).

Build du téléphone (Android, test interne Google Play) :

```bash
eas build --platform android --profile production
```

## Les trois fichiers et leur rôle

- `src/api.js` : le SEUL fichier qui parle au serveur (`lireCaptures`, `lireCapture`, `envoyerCapture`, `supprimerCapture`). Les écrans ne connaissent ni l'adresse ni la forme des réponses.
- `src/theme.js` : toutes les couleurs, polices et mesures. Une couleur et une forme par catégorie (`CATS`, `CAT_ORDER`). Aucun écran n'écrit une couleur en dur.
- `.env` (modèle : `.env.exemple`) : `EXPO_PUBLIC_API_URL` (l'adresse de l'API) et `EXPO_PUBLIC_CLE_MAELI` (la clé d'écriture ; un nom à moi, pour que la variable commune du projet EAS de la classe ne l'écrase pas). Ignoré par Git, envoyé au build par `.easignore`.

Autour : les écrans sont dans `app/` (un fichier = un écran : `(tabs)/index.js` la galerie, `concept.js`, `spots.js`, `profil.js`, `nouvelle.js` la prise de vue et l'envoi, `capture/[id].js` la page d'une capture, `credits.js`), les composants dans `src/components/`, l'état partagé, la langue et les statistiques dans `src/slap/`.

## Backend

- PHP et MySQL, code dans `serveur/api/api.php` (copie en ligne sur o2switch).
- Liste des captures : https://maeli.techniques-graphiques.be/urban-eye-serveur/api/api.php
- Une capture : https://maeli.techniques-graphiques.be/urban-eye-serveur/api/api.php?id=14
- Carte web : https://maeli.techniques-graphiques.be/carte/ (dossier `carte/`)
- Table : `serveur/base/captures.sql`, puis `serveur/slap-captures.sql` (photos Slap) et `serveur/base/fiche-maeli.sql` (ma fiche personnelle).

## Règles du projet

- Aucun secret dans Git : ni `.env`, ni `serveur/api/identifiants.php`, ni la clé dans un message ou un commit. La clé n'est envoyée au prof que dans `cle.txt` (devoir Teams).
- Ne jamais changer `slug`, `owner`, `projectId` ni `bundleIdentifier` dans `app.json` (projet de la classe). Mon package Android : `be.heff.urbaneye.maeli`.
- Seul `src/api.js` appelle le serveur ; seules les couleurs de `src/theme.js` sont utilisées.
- Le serveur ne croit rien de ce qu'il reçoit : clé (401), liste blanche des catégories, titre, position, type et taille de la photo, hauteur (422), requêtes préparées, aucune erreur SQL ni chemin de fichier dans les réponses. Détail et preuves : `SECURITE.md`.
- Ma fiche personnelle : champ `hauteur` (nombre entier de 0 à 400, en cm), liste triée par titre de Z à A (par le serveur), cinquième catégorie `neons`. Valeurs en minuscules, sans accents.
- Installer un paquet avec `npx expo install` (versions compatibles avec le SDK) ; ne pas créer `ios/` ni `android/` à la main.
- Chaque séance de travail : une entrée datée dans `PILOTAGE.md`, et des commits réguliers.
