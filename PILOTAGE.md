# Journal de pilotage - Urban Eye

Une entrée par séance. Quelques lignes par rubrique : des faits, pas des phrases toutes faites.

## Mercredi 18 novembre 2026 - Jalon 1 : la grille filtrable

### Ce que mon application fait de plus qu'au début de la séance

- L'apparence est dans un seul fichier, theme.js ; captures.js ne contient plus que des données.
- Les huit captures s'affichent en grille de deux colonnes (FlatList), sous un en-tête avec leur nombre.
- Chaque carte a une pastille dont la couleur et la forme viennent du thème.
- Une barre de filtres (Tout, Stickers, Enseignes, Graff, WTF) : la grille et le compte suivent le choix.

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Vérifier ma copie du kit (exercice 1).
- Faire les exercices 2, 3 et 4 à partir des consignes : il a recopié le code du cours et testé le résultat.
- Faire l'exercice 5 : il a rédigé une partie de ce journal et fait le commit.

### Ce que j'ai corrigé ou refusé, et pourquoi

- Rien de corrigé ni de refusé dans le code des exercices 2 à 4 : c'est celui du cours, tel quel.
- L'assistant ne trouvait pas le kit : je l'ai copié moi-même et j'ai renommé src en src-avant.
- Après ce renommage, App.js cherchait encore les anciens composants et l'application ne démarrait plus. Réglé à l'exercice 2, où App.js est remplacé.

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Mardi 24 novembre 2026 - Jalon 2 : la fiche d'une capture

### Ce que mon application fait de plus qu'au début de la séance

- Elle a deux écrans (Expo Router, dossier app/) : la grille et la fiche d'une capture.
- Toucher une carte ouvre sa fiche : grande image, catégorie, titre, lieu et date. La flèche ramène à la grille.
- L'écran ne reçoit que l'id (/capture/3) et retrouve la capture dans les données.
- Une adresse inconnue (/capture/999) affiche « Capture introuvable » et un lien de retour.

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Faire les exercices 1, 2 et 3 à partir des consignes : il a recopié le code du cours et testé le résultat dans un navigateur.
- Faire l'exercice 4 : il a rédigé une partie de cette entrée, fait le commit et le push.

### Ce que j'ai corrigé ou refusé, et pourquoi

- Rien de corrigé ni de refusé dans le code : c'est celui du cours, tel quel.
- L'effet au toucher de la carte (bonus de la séance 14) a disparu avec le Carte.js de l'exercice 2. Pas remis pour l'instant.

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Mardi 24 novembre 2026 - Applications multimédia, séance 17 : l'API de la classe

- Adresse : https://api-amorce.techniques-graphiques.be/public/contributions?page=1 (JSON : items, total, pages ; 24 captures par page).
- Champs utiles : id, thumb_url (la grille), photo_url (la fiche), category (la pastille), author_pseudo, taken_at (la date), note, lat et lng.
- Ce qui manque : le titre (note est souvent null) et le nom du lieu (seulement lat et lng) ; taken_at est à remettre au format jour/mois/année, et l'id est un texte, pas un nombre.

## Lundi 7 décembre 2026 - NT 16 : mon backend en lecture

### Mon choix de backend

- PHP et MySQL, la voie conseillée : la même que pour mes œuvres à la séance 10.
- Pourquoi : (à compléter)

### Ce que mon application fait de plus qu'au début de la séance

- Elle lit mes propres captures, sur mon serveur, et plus celles d'Amorce.
- api.php renvoie la liste ({"data": [...]}, les plus récentes d'abord), filtre par catégorie (?categorie=graff) et renvoie une seule capture (?id=3).
- Un id inconnu répond 404, un id qui n'est pas un nombre répond 400, toujours en JSON.
- La fiche appelle une vraie route (?id=) : plus besoin de la mémoire de la liste.
- Seul src/api.js a changé dans l'application. Le serveur est rangé dans le dossier serveur/ ; identifiants.php reste hors de Git.

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- M'expliquer la séance et la création de la base dans phpMyAdmin.
- Créer identifiants.php (local et en ligne), recopier le code du cours pour les exercices 2, 3 et 5, et tester avec curl.
- Ranger le serveur dans le dépôt, rédiger une partie de cette entrée, faire le commit et le push.

### Ce que j'ai corrigé ou refusé, et pourquoi

- Mes deux captures avaient une catégorie vide et une image sans extension (sticker au lieu de sticker.jpg) : corrigé dans phpMyAdmin.
- La grille appelle encore lirePage (bonus de l'AMM 17), absent du api.js du cours : l'assistant a gardé un lirePage qui répond « pas de page suivante », pour ne toucher à aucun écran.

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Lundi 30 novembre 2026 - Jalon 4 : la photo et la position

### Ce que mon application fait de plus qu'au début de la séance

- Un bouton « + » flotte en bas à droite de la grille et ouvre l'écran « Nouvelle capture » (/nouvelle).
- L'écran explique pourquoi il veut l'appareil photo avant que le téléphone pose la question ; après un refus définitif, il propose d'ouvrir les réglages.
- Le déclencheur prend une photo (qualité 0,6) et l'affiche en aperçu ; « Reprendre » revient à l'appareil.
- Après la photo, la position est relevée (src/position.js) : recherche, coordonnées, refus ou erreur, jamais d'écran blanc.
- app.json contient mes phrases d'autorisation et retire ce que l'application ne demande jamais (micro, position permanente).
- Bonus : le nom de la rue au-dessus des coordonnées, une photo de la photothèque, retourner l'appareil.

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Faire les exercices 1 à 6 et les trois bonus : il a recopié le code du cours, l'a adapté à mes onglets et a vérifié que l'application compile.
- Rédiger une partie de cette entrée, faire le commit et le push.

### Ce que j'ai corrigé ou refusé, et pourquoi

- Ma grille est dans app/(tabs)/index.js (bonus des onglets) : le bouton « + » y est ajouté, et nouvelle.js reste dans app/ pour s'ouvrir par-dessus les onglets, avec la flèche de retour.
- Bonus photothèque : expo-image-picker ajoutait la permission du micro sur Android. Il a maintenant sa ligne dans les plugins d'app.json, avec le micro et l'appareil photo à false.
- Bonus photothèque : la position relevée est celle du moment où je choisis la photo, pas celle où elle a été prise. Mieux : (à compléter)

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Mardi 1er décembre 2026 (matin) - Jalon 6, côté serveur : recevoir une capture

### Ce que mon serveur fait de plus qu'au début de la séance

- Il reçoit une capture : POST api.php, en JSON, photo comprise (base64), avec la clé dans l'en-tête X-Cle.
- Sans clé ou avec une mauvaise : 401. Avec la clé du modèle : 500, personne n'écrit.
- Il contrôle tout ce qui entre : titre (obligatoire, 200 caractères), catégorie (liste blanche), lieu, position (bornes), et répond 422 avec un message précis.
- La photo : type réel lu par finfo (415 sinon), 8 Mo au plus, nom tiré au hasard par le serveur ; photos/.htaccess n'exécute rien et ne liste rien.
- Une capture valide reçoit 201 et apparaît en tête de la liste. PUT : 405. OPTIONS : 204.
- Bonus : DELETE api.php?id=..., avec la clé, efface la ligne et sa photo (204, puis 404).
- SECURITE.md : les dix points, chacun avec sa preuve.
- Les tests officiels du kit (tests.txt, en local) : 401, 401, 422, 422, 415, 422, 201, puis 201 sans position et 204 pour le bonus DELETE (sur la capture de test, pas sur la 9).

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Faire les exercices 2 à 7 et le bonus : il a recopié le code du cours, choisi la clé, lancé les tests en local avec curl et rempli SECURITE.md avec les preuves.
- Rédiger une partie de cette entrée, faire le commit et le push.

### Ce que j'ai corrigé ou refusé, et pourquoi

- Mon identifiants.php local contenait les valeurs du serveur en ligne (l'API locale répondait 500, [1045]) : remis aux valeurs de XAMPP. Les valeurs en ligne sont dans un dossier à part, hors du dépôt, pour le FTP.
- Le bonus DELETE a été testé sur la capture de test, pas sur id=9 (l'exemple du cours) : c'est une de mes vraies captures.
- Point 10 : l'API répond aussi en http, sans redirection vers https. Noté dans SECURITE.md.

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Mardi 1er décembre 2026 - Jalon 6 : envoyer une capture

### Ce que mon application fait de plus qu'au début de la séance

- L'adresse du serveur et la clé d'écriture sont dans .env (EXPO_PUBLIC_API_URL, EXPO_PUBLIC_CLE_API), que Git ignore ; le dépôt n'a que .env.exemple.
- Sous la photo : un formulaire contrôlé (titre, catégorie parmi les quatre de theme.js, lieu). « Envoyer » reste grisé sans titre ni catégorie, ou pendant la recherche de la position.
- envoyerCapture (src/api.js) envoie la capture en JSON, photo en base64 (qualité 0,5), clé dans X-Cle. Pendant l'envoi : une roue, le bouton désactivé. Raté : le message du serveur, et le formulaire reste rempli. Réussi : retour à la grille.
- La grille se recharge à chaque retour (useFocusEffect et useCallback) : la nouvelle capture apparaît en tête.
- Bonus : le lieu prérempli avec le nom de la rue ; « Supprimer » dans la barre de la fiche, après confirmation ; la photothèque envoie aussi sa photo en base64.

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Faire les exercices 1 à 6 et les bonus : il a recopié le code du cours, l'a fusionné avec mes bonus de l'AMM 18 et adapté à mes onglets, et vérifié que l'application compile avec les valeurs de .env.
- Rédiger une partie de cette entrée, faire le commit et le push.

### Ce que j'ai corrigé ou refusé, et pourquoi

- Ma grille est dans app/(tabs)/index.js : les changements de l'exercice 4 y sont faits.
- Le bonus d'hier (le nom de la rue affiché au-dessus des coordonnées) est remplacé par celui du jour : la rue remplit le champ « lieu », s'il est vide.
- Mes boutons Photothèque et Retourner (bonus de l'AMM 18) sont gardés sur l'appareil photo.
- La limite du bouton « Supprimer » (n'importe qui avec la clé peut tout supprimer) est notée dans SECURITE.md.

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Vendredi 11 décembre 2026 - AMM 20 : la direction artistique SLAP

### Ce que mon application fait de plus qu'au début de la séance

- Elle porte ma direction artistique SLAP (charte, pages 13 à 15) : fond noir, orange Slap #FF4610 pour l'accent, cartes #161616, texte blanc, texte doux à 58 % de blanc.
- Les quatre catégories ont leurs couleurs de la charte : Stickers orange, Enseignes & Typo corail, Graff & Illus violet, WTF bordeaux. Les pastilles ont le contour blanc « sticker ».
- Les polices de la charte sont chargées avant le premier écran (useFonts, écran de démarrage gardé) : Gasoek One pour les titres, Archivo pour le texte.
- Le logo SLAP est dans l'en-tête de la grille. Il contient déjà le nom : la ligne « Urban Eye » est retirée.
- icon.png, android-icon-foreground.png, android-icon-monochrome.png et splash-icon.png sont les miens, en 1024 × 1024, tirés des SVG de la charte. app.json : nom « SLAP », fond orange pour l'icône Android et l'écran de démarrage.
- npx expo config et npx expo-doctor passent sans erreur (20/20).

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Appliquer mon design (dossier Design Slap et charte PDF) et faire les exercices 1 à 4 et les bonus de la séance 20 : il a relevé les couleurs et les polices, mesuré les contrastes, généré les images depuis mes SVG, vérifié la configuration et fait le commit.

### Ce que j'ai corrigé ou refusé, et pourquoi

- Contrastes : sur l'orange et le corail, l'encre des pastilles est noire, pas blanche comme dans la charte. Le blanc n'y atteint que 3,4:1 et 2,6:1 ; le noir, 6,1:1 et 8,0:1. Sur le violet et le bordeaux, l'encre reste blanche (14,8:1 et 9,7:1).
- Le texte des boutons orange est foncé (#161616, 5,3:1) au lieu du blanc de la charte (3,4:1), pour la même raison.
- Le violet et le bordeaux se voyaient mal sur le fond noir (1,4:1 et 2,2:1) : le contour blanc des stickers de la charte règle aussi ce problème.
- Les formes « éclat » (Graff) et « explosion » (WTF) de la charte ne sont pas reprises dans les pastilles, qui ne savent faire que rond et carré : Graff reste rond, WTF carré. Le nom écrit dans la pastille distingue toujours les familles.
- La police mono de la charte (Cascadia Mono, ou JetBrains Mono sur le site) n'est pas chargée : theme.js n'a que trois polices (titre, texte, texteGras).
- Le dossier app/ avait été déplacé dans Design Slap pendant l'ajout du design (l'application n'avait plus d'écran) : remis depuis Git, à l'identique.
- npx expo-doctor signalait 5 paquets en retard sur le SDK : mis à jour par npx expo install --fix.

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Mardi 8 décembre 2026 (matin) - La carte web

### Ce que ma carte fait à la fin de la séance

- carte/ : une page web (Leaflet 1.9.4, version épinglée avec integrity) qui lit mon api.php en ligne et pose un repère par capture qui a une position. La carte se cadre seule sur tous les repères (fitBounds).
- Les captures sans position (lat à null) ne sont pas placées : le message les compte (« 2 capture(s) sans position, absente(s) de la carte. »). Serveur injoignable : une phrase d'erreur à la place d'une carte vide.
- Chaque bulle montre la photo, le titre, la pastille de la catégorie, le lieu et la date. Tout texte reçu passe par echapper() avant d'entrer dans le HTML.
- Les repères ont la forme et la couleur de leur famille SLAP : rond orange (Stickers), carré corail (Enseignes), éclat violet (Graff), explosion bordeaux (WTF). Fond de carte sombre et gris, polices de la charte.
- Bonus : un bouton par catégorie au-dessus de la carte (pastille, nom, nombre) masque ou affiche ses repères ; aria-pressed donne l'état, un bouton masqué est barré et pâli, le nombre affiché est annoncé (role="status").
- Bonus : les repères proches se regroupent (Leaflet.markercluster 1.5.3) en une pastille orange numérotée qui s'ouvre au zoom.

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Faire les exercices 1 à 5 et les bonus de la séance 19 de NT.

### Ce que j'ai corrigé ou refusé, et pourquoi

- Le premier kit téléchargé était celui d'AMM (sans carte/) : la page a d'abord été écrite d'après l'énoncé, puis alignée sur le vrai kit NT 19 (ses 9 captures d'exemple et leurs photos, ses noms de classes), avec les couleurs de SLAP au lieu de celles du kit.
- Les empreintes integrity de markercluster ont été calculées sur les fichiers d'unpkg (même méthode que celle qui redonne l'empreinte de Leaflet donnée dans l'énoncé).
- Pastilles Stickers et Enseignes : encre noire (contraste, voir la séance 20 d'AMM).
- Les tests ont été faits sur mon serveur local : le serveur en ligne avait répondu 429 (trop de requêtes) pendant un test précédent.
- MapLibre (bonus « carte recolorée ») n'est pas fait.

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Dimanche 13 décembre 2026 - AMM 20 : le build

### Ce que mon application fait de plus qu'au début de la séance

- app.json porte la carte d'identité de la classe (slug urban-eye-prof, owner heff-3ti, projectId) ; mon package Android est be.heff.urbaneye.maeli. eas.json existe.
- .easignore (copie de .gitignore sans la ligne .env) : .env part vers la machine d'Expo, jamais vers GitHub.
- Premier build Android de production (.aab), versionCode 2, terminé sur expo.dev ; la clé de signature a été créée dans le nuage et reste dans l'organisation heff-3ti.
- Installée, l'application demande la localisation, affiche la galerie, la carte et toutes les pages, avec le logo, les couleurs et la direction artistique SLAP.

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Faire les exercices de la séance 20 d'AMM : vérifier app.json et eas.json, créer .easignore, lancer le build de production, suivre le build et noter le résultat.

### Problèmes trouvés dans le build

- L'appareil photo est refusé sans que la question soit posée. Cause : dans app.json, le plugin expo-image-picker avait "cameraPermission": false. Sur Android, ce false retire l'autorisation CAMERA de l'application. Dans Expo Go, ça marchait, parce qu'Expo Go a sa propre autorisation caméra. Corrigé : le plugin reçoit maintenant la même phrase que expo-camera, et npx expo config --type introspect montre android.permission.CAMERA. À vérifier dans un nouveau build.
- La clé de l'envoi : le projet de la classe sur expo.dev définit déjà EXPO_PUBLIC_CLE_API (environnement production), et elle passe devant celle de mon .env. Ce n'est pas ma clé : l'envoi d'une capture depuis le build sera refusé (401) tant que ce n'est pas réglé. Je ne l'ai pas mise dans eas.json, qui va sur GitHub : question posée au professeur.
- Le défilement de la galerie est lent et en retard sur le doigt (les trois tambours 3D sont recalculés à chaque image).
- Le changement de page est lent (temps de chargement).

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Dimanche 13 décembre 2026 (soir) - La remise : fiche personnelle, page d'une capture, CLAUDE.md

### Ce que mon application fait de plus qu'au début de la séance

- Ma fiche personnelle :
  - le champ `hauteur` (nombre entier de 0 à 400 cm, facultatif) est une colonne de la table (serveur/base/fiche-maeli.sql), servi par l'API, demandé à l'envoi (pavé numérique, bouton bloqué hors de 0 à 400) et affiché dans la fiche et la page d'une capture ;
  - la liste rendue par le serveur arrive par titre, de Z à A ;
  - la cinquième catégorie `neons` a sa couleur (cyan #19E3D2) et sa forme (éclair) dans theme.js, son filtre « NEO », son bouton à la prise de vue, ses repères sur la carte web, et deux captures dans la base (photos Wikimedia Commons, dans les crédits).
- Le serveur accepte `neons` et refuse toute autre catégorie (`pochoirs` : 422) et toute hauteur hors de 0 à 400 (401, « abc » : 422). Testé en local : envoi avec hauteur 120 → 201, puis suppression → 204.
- La page /capture/<id> existe de nouveau (elle avait disparu dans la refonte Slap) : chargement, photo, titre, lieu, GPS, date, catégorie, auteur, hauteur ; id inconnu → « Capture introuvable » et « Retour à la galerie » ; serveur muet → message et « Réessayer ». La fiche a un lien « Ouvrir la page de la capture ».
- L'application démarre en français (on peut toujours changer la langue dans l'en-tête).
- CLAUDE.md (lancement, les trois fichiers, backend, règles) et REMISE.md sur le modèle de la page de remise.

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Faire ce qu'il faut pour rendre le devoir d'après la page de remise : il a comparé le projet à la liste « ce qui est attendu », a trouvé ce qui manquait (fiche personnelle, page /capture/<id>, CLAUDE.md, REMISE.md au bon format) et l'a ajouté.

### Ce que j'ai corrigé ou refusé, et pourquoi

- `hauteur` est facultative : une capture sans hauteur reste acceptée (null), comme la position ; mais une valeur envoyée doit être un entier de 0 à 400.
- Le tri est fait par le serveur (ORDER BY titre DESC), comme le demande la fiche, pas par l'application.
- Le build installé ne contient pas encore ces changements : il faudra un nouveau build (après la réponse du prof sur la clé).

### Ce que je ne sais pas encore expliquer

- (à compléter)

## Lundi 14 décembre 2026 - Après la remise : WebP, Tes Slaps, moodboards, badges

### Ce que mon application fait de plus qu'au début de la séance

- Le serveur fait une copie légère de chaque photo (serveur/api/images.php) : une WebP de 1200 px au plus pour la fiche, une miniature WebP de 480 px pour la galerie et les grilles, et les 5 couleurs principales de la photo. L'API donne `image` (la copie), `miniature`, `originale` et `couleurs`. Les photos déjà là se convertissent une fois avec POST api.php?convertir=1 (avec la clé) : 42 photos, 11 Mo d'originaux → 1,1 Mo de miniatures.
- La galerie rame moins : miniatures, les cartes ne se redessinent plus toutes à chaque photo de face (onCarte stable, Carte en memo), et chaque tambour prend un tiers des photos (3 × ~15 cartes au lieu de 3 × 46).
- La caméra pose la question d'autorisation dès la première ouverture.
- Profil : « Tes Slaps » (mes captures, auteur « may » ou « Maeli ») avec, sur chaque photo, « photo de profil » (★) et « supprimer » (✕) ; la photo de profil se choisit en touchant l'avatar ; slaps, spots, jours de série, récolte et badges sont calculés sur mes slaps ; « FIND » à la place de « MATCH ».
- Moodboards : des listes nommées. Les trois de départ, plus ceux que je crée depuis la fiche (« + Moodboard » → choisir ou créer). Affichés en grille de photos avec leur famille, une photo se retire avec ✕.
- La fiche montre les couleurs de la photo et propose « Mettre en photo de profil » pour mes slaps.
- Concept : un badge touché saute et rebondit, se penche, et sa carte s'ouvre au-dessus (nom, règle, progression). Le badge « Chasseur de néons » compte maintenant mes néons.

### Ce que j'ai demandé à l'assistant

(Le but que je lui ai donné, pas le texte mot pour mot.)

- Réparer la caméra, faire une copie WebP automatique des photos pour que l'app rame moins, ajouter « Tes Slaps », les moodboards nommés, les couleurs de la photo, une photo de profil, des chiffres vrais dans le profil, l'animation des badges, et me donner des idées de badges.

### Ce que j'ai corrigé ou refusé, et pourquoi

- La caméra du build : la cause (cameraPermission: false dans app.json) était déjà corrigée hier ; il faut un nouveau build pour que ça change sur le téléphone.
- Deux tailles de WebP au lieu d'une : 44 photos de 1200 px demandent environ 190 Mo de mémoire au téléphone ; les miniatures de 480 px, six fois moins.
- Les originaux restent sur le serveur (l'API les donne dans `originale`).

### Ce que je ne sais pas encore expliquer

- (à compléter)
- (suite, même jour) Neuf nouveaux badges, de b7 à b15 : Collectionneur (les 5 familles), Oiseau de nuit (un slap envoyé après 22 h depuis ce téléphone, qui garde l'heure parce que le serveur ne garde que la date), Grimpeur (plus de 300 cm de hauteur), Explorateur (5 communes de Bruxelles d'après le GPS), Fidèle (3 slaps au même spot), Arc-en-ciel (5 teintes dominantes différentes), Chasse du week-end (10 slaps en un week-end), Moodboarder (3 moodboards créés), Premier de Bruxelles (le premier slap d'un spot). La phrase « Encore n slaps pour… » ne propose que les badges qui se gagnent en prenant des slaps.
- Photos en ligne converties (POST api.php?convertir=1) : 45 photos.
- (suite, même jour) Concept : l'éventail de « Slap It » ne s'ouvrait jamais. Cause : ImageBackground donne onLayout à son image (toujours en y = 0), pas à son cadre, et la fonction du défilement (Animated.event) gardait la première valeur. La section est mesurée par une View, la position passe par une référence, et l'éventail s'ouvre en rebondissant dès qu'il arrive à l'écran (un toucher l'ouvre ou le ferme aussi).
- La galerie est devenue un composant (src/components/Galerie.js) : l'onglet Galerie, « Tes Slaps » et chaque moodboard (app/collection/[id].js) ouvrent les mêmes tambours avec leurs propres photos. Dans le profil, ce sont maintenant des liens.
- Glisser dans un tambour : le tambour prend le doigt dès 4 px (même sur une photo, avec onMoveShouldSetPanResponderCapture), et au lâcher, le moindre geste passe à la carte suivante ; un geste rapide en passe plusieurs.
- La carte de couleur entre les onglets attend que la nouvelle page soit affichée (useEcranPret) avant de repartir, 4 s au plus : on ne revoit plus l'ancienne page pendant que Concept se construit.
- Les badges sont rangés par niveau : Chasseur débutant, Chasseur confirmé, Chasseur pro, Légende de Bruxelles. Mon rang (affiché dans Concept et sous mon nom dans le profil) monte avec le nombre de badges gagnés : 4, 8, puis 13.
- Dans la fiche, toucher un moodboard qui contient déjà la photo l'en retire.
- (suite, même jour) On ne pouvait plus toucher une photo de la galerie : avec un seuil de 4 px, le tambour prenait le doigt au moindre tremblement d'un toucher, et la photo ne recevait jamais le « toucher ». Seuil remonté à 10 px (le lâcher passe toujours à la carte suivante au moindre geste), et le tambour s'arrête dès que le doigt se pose, pour que la photo visée ne file pas.
- La carte d'un badge, dans Concept, prend toute la largeur de la rangée, avec un texte et une barre plus grands.
- Un moodboard se renomme (crayon) ou se supprime (poubelle, avec confirmation) depuis l'en-tête de sa galerie. Les captures restent dans l'archive.
- Retour d'une collection (ou des crédits) vers le profil : la recherche « FIND » ne se rejoue plus, la page reste comme on l'a laissée. Les compteurs partent du chiffre affiché, pas de 0.

## Lundi 14 décembre 2026 (soir) - La clé du build

- Réponse du prof au résumé du problème de clé : renommer ma variable. `EXPO_PUBLIC_CLE_API` devient `EXPO_PUBLIC_CLE_MAELI` dans `.env`, `.env.exemple` et `src/api.js` (et dans CLAUDE.md et SECURITE.md). Le projet EAS de la classe n'a pas de variable à ce nom : mon `.env` ne sera plus écrasé. Pas de variable EAS ni de profil à part, et la variable commune n'est pas touchée.
- À faire : relancer `eas build --platform android --profile production`, vérifier dans le journal d'EAS que `EXPO_PUBLIC_CLE_MAELI` est chargée depuis `.env`, puis tester l'envoi d'une capture depuis l'app installée par Google Play.

## Vendredi 18 décembre 2026 - Le prototype « Design Slap » rattrape l'app

- Dans le prototype web (dossier `Design Slap/`, hors Git) : les 15 badges de l'app, rangés par niveau (Chasseur débutant, confirmé, pro, Légende de Bruxelles) avec mon rang et le nombre de badges qui manquent pour le suivant. Toucher un badge : il saute, reste penché, et sa carte s'ouvre au-dessus (nom, règle, progression), sur toute la largeur de la rangée.
- Profil du prototype : le tampon « MATCH » devient « FIND », mon rang s'affiche sous mon nom, le chiffre des badges vient des badges gagnés, et « Tes Slaps » (mes photos) est un lien qui ouvre la galerie en tambours avec seulement mes photos. Les moodboards ouvrent aussi leur galerie ; une puce « Tes Slaps ×» en tête des familles ramène à toute l'archive.
- Adapté au prototype, qui n'a que 4 familles et pas de néons : « Chasseur de néons » compte les enseignes au néon, « Collectionneur » demande les 4 familles.
