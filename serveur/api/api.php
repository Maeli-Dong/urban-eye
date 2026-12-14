<?php
// api.php : l'API de vos captures. Elle répond en JSON.
//   GET    api.php                    toutes les captures
//   GET    api.php?categorie=graff    celles d'une catégorie
//   GET    api.php?id=3               une seule capture
//   POST   api.php                    créer une capture et sa photo (avec la clé), en JSON
//   DELETE api.php?id=3               BONUS : supprimer une capture et sa photo (avec la clé)
//   POST   api.php?convertir=1        une copie WebP et les couleurs de chaque photo déjà là (avec la clé)

// 1. Les en-têtes, avant le moindre affichage
header('Content-Type: application/json; charset=utf-8');
// N'importe quelle page, et votre application dans le navigateur, peuvent la lire
header('Access-Control-Allow-Origin: *');
// Avant un envoi qui porte un en-tête à nous (X-Cle), le navigateur demande la permission :
// voici les méthodes et l'en-tête acceptés.
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: X-Cle, Content-Type');

// 2. La question du navigateur avant un envoi : on répond « oui », sans contenu ni base
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require __DIR__ . '/connexion.php';
// La copie légère en WebP et les couleurs de chaque photo (images.php)
require __DIR__ . '/images.php';

// Envoie un tableau PHP en JSON, avec un code HTTP, puis arrête le script.
function repondre($donnees, $code = 200)
{
    $json = json_encode($donnees, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($json === false) {
        $code = 500;
        $json = json_encode(array('erreur' => json_last_error_msg()));
    }
    http_response_code($code);
    echo $json;
    exit;
}

// Lit un paramètre de l'adresse, toujours sous forme de texte, '' s'il manque.
function parametre($nom)
{
    return isset($_GET[$nom]) && is_string($_GET[$nom]) ? $_GET[$nom] : '';
}

// Lit un texte du corps JSON reçu, sans espaces autour, '' s'il manque.
function champ($corps, $nom)
{
    return isset($corps[$nom]) && is_string($corps[$nom]) ? trim($corps[$nom]) : '';
}

// L'adresse complète du dossier photos/, calculée à partir de celle de ce fichier :
// http://localhost:8888/urban-eye-serveur/photos/ en local,
// https://prenom.techniques-graphiques.be/urban-eye-serveur/photos/ en ligne. Rien à changer.
$protocole = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$dossier   = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME']))), '/');
$photos    = $protocole . '://' . $_SERVER['HTTP_HOST'] . $dossier . '/photos/';

// Le dossier photos/ sur le disque du serveur, pour y enregistrer les photos reçues
$dossier_photos = dirname(__DIR__) . '/photos/';

// Le contrat : la forme d'une capture, celle que votre application attend.
function mettre_en_forme($ligne, $photos)
{
    global $dossier_photos;
    // La copie WebP (1200 px au plus) si elle existe, sinon l'original
    $webp = nom_webp($ligne['image']);
    $image = is_file($dossier_photos . $webp) ? $webp : $ligne['image'];
    // Les couleurs principales de la photo, si elles ont été relevées
    $fichier_couleurs = $dossier_photos . nom_couleurs($ligne['image']);
    $couleurs = is_file($fichier_couleurs) ? json_decode(file_get_contents($fichier_couleurs), true) : array();
    return array(
        'id'        => (int) $ligne['id'],
        'titre'     => $ligne['titre'],
        'lieu'      => $ligne['lieu'],
        // '2026-11-04' dans la base, '04/11/2026' dans l'application
        'date'      => date('d/m/Y', strtotime($ligne['prise_le'])),
        'categorie' => $ligne['categorie'],
        'image'     => $photos . $image,
        'originale' => $photos . $ligne['image'],
        // La miniature (480 px) pour la galerie et les grilles, sinon la même image
        'miniature' => $photos . (is_file($dossier_photos . nom_webp($ligne['image'], TAILLE_MINI)) ? nom_webp($ligne['image'], TAILLE_MINI) : $image),
        'couleurs'  => is_array($couleurs) ? $couleurs : array(),
        'lat'       => $ligne['lat'] === null ? null : (float) $ligne['lat'],
        'lng'       => $ligne['lng'] === null ? null : (float) $ligne['lng'],
        'auteur'    => $ligne['auteur'],
        // Ma fiche personnelle : la hauteur de la trouvaille, en cm (null si elle n'a pas été notée)
        'hauteur'   => $ligne['hauteur'] === null ? null : (int) $ligne['hauteur'],
    );
}

$colonnes = 'id, titre, lieu, prise_le, categorie, image, lat, lng, auteur, hauteur';

// Les catégories acceptées : les quatre d'Urban Eye, et ma cinquième, neons (fiche personnelle).
// Les cinquièmes catégories des autres (affiches, pochoirs...) ne sont pas dans la liste : refusées.
$categories = array('stickers', 'enseignes', 'graff', 'wtf', 'neons');

// Vérifie la clé envoyée dans l'en-tête X-Cle. Sans elle, ou fausse : 401, et rien d'autre ne se passe.
// hash_equals compare en temps constant : la durée de la réponse ne trahit pas les premières lettres justes.
function exiger_la_cle($cle_ecriture)
{
    // Clé du modèle, trop courte ou absente : personne n'écrit, pas même avec elle.
    // Sans ce garde-fou, la phrase de identifiants.exemple.php, publique sur GitHub, ouvrirait votre base.
    if (!is_string($cle_ecriture) || strlen($cle_ecriture) < 16
        || $cle_ecriture === 'remplacez-par-votre-phrase-secrete') {
        repondre(array('erreur' => 'Clé d\'écriture non configurée sur le serveur'), 500);
    }
    $cle = isset($_SERVER['HTTP_X_CLE']) ? $_SERVER['HTTP_X_CLE'] : '';
    if ($cle === '' || !hash_equals($cle_ecriture, $cle)) {
        repondre(array('erreur' => 'Clé absente ou incorrecte'), 401);
    }
}

$methode = $_SERVER['REQUEST_METHOD'];

// 3. Créer une capture : POST api.php
if ($methode === 'POST') {
    // 3a. La clé, avant tout le reste
    exiger_la_cle($cle_ecriture);

    // Une fois, pour les photos déjà sur le serveur : POST api.php?convertir=1 (avec la clé)
    if (parametre('convertir') === '1') {
        set_time_limit(300);
        $faites = 0;
        $ratees = array();
        foreach (scandir($dossier_photos) as $f) {
            if (!preg_match('/\.(jpe?g|png|webp)$/i', $f) || est_une_copie($f)) {
                continue;
            }
            if (preparer_photo($dossier_photos, $f)) {
                $faites++;
            } else {
                $ratees[] = $f;
            }
        }
        repondre(array('converties' => $faites, 'ratees' => $ratees));
    }

    // 3b. Le corps de la requête : du JSON, photo comprise (en base64).
    // Pourquoi pas un fichier joint, comme un formulaire ? Le pare-feu de notre hébergeur
    // refuse les fichiers joints envoyés à nos adresses. Le JSON, que l'API parle déjà, passe.
    $brut = file_get_contents('php://input');
    // Un envoi plus lourd que la limite de PHP (post_max_size) arrive VIDE
    if ($brut === '' && !empty($_SERVER['CONTENT_LENGTH'])) {
        repondre(array('erreur' => 'Envoi trop lourd'), 413);
    }
    $corps = json_decode($brut, true);
    if (!is_array($corps)) {
        repondre(array('erreur' => 'Le corps doit être du JSON'), 400);
    }

    // 3c. Les champs : rien de ce qui arrive n'est cru sur parole
    $titre     = champ($corps, 'titre');
    $categorie = champ($corps, 'categorie');
    $lieu      = champ($corps, 'lieu');
    $lat       = isset($corps['lat']) ? $corps['lat'] : null;
    $lng       = isset($corps['lng']) ? $corps['lng'] : null;
    $hauteur   = isset($corps['hauteur']) ? $corps['hauteur'] : null;

    if ($titre === '' || mb_strlen($titre) > 200) {
        repondre(array('erreur' => 'titre : obligatoire, 200 caractères au plus'), 422);
    }
    // Une liste blanche : seules ces cinq valeurs entrent dans la base
    if (!in_array($categorie, $categories, true)) {
        repondre(array('erreur' => 'categorie : stickers, enseignes, graff, wtf ou neons'), 422);
    }
    // La hauteur est facultative, mais si elle vient : un nombre entier de 0 à 400 (cm)
    if ($hauteur === '' || $hauteur === null) {
        $hauteur = null;
    } elseif (filter_var($hauteur, FILTER_VALIDATE_INT, array('options' => array('min_range' => 0, 'max_range' => 400))) === false) {
        repondre(array('erreur' => 'hauteur : un nombre entier de 0 à 400 (cm)'), 422);
    } else {
        $hauteur = (int) $hauteur;
    }
    if (mb_strlen($lieu) > 200) {
        repondre(array('erreur' => 'lieu : 200 caractères au plus'), 422);
    }
    if ($lieu === '') {
        $lieu = 'Lieu non précisé';
    }
    // La position est facultative (un refus sur le téléphone), mais si elle vient, elle doit tenir debout
    if ($lat === null || $lng === null || $lat === '' || $lng === '') {
        $lat = null;
        $lng = null;
    } elseif (!is_numeric($lat) || !is_numeric($lng)
        || (float) $lat < -90 || (float) $lat > 90
        || (float) $lng < -180 || (float) $lng > 180) {
        repondre(array('erreur' => 'lat et lng : deux nombres, -90 à 90 et -180 à 180'), 422);
    }

    // 3d. La photo : du texte en base64, avec ou sans « data:image/jpeg;base64, » devant
    $photo = champ($corps, 'photo');
    if ($photo === '') {
        repondre(array('erreur' => 'photo : obligatoire'), 422);
    }
    $virgule = strpos($photo, ',');
    if ($virgule !== false) {
        $photo = substr($photo, $virgule + 1);
    }
    // 8 Mo de photo font environ 11 Mo en base64 : on refuse avant même de décoder
    if (strlen($photo) > 8 * 1024 * 1024 * 4 / 3 + 4) {
        repondre(array('erreur' => 'photo : 8 Mo au plus'), 413);
    }
    $octets = base64_decode($photo, true);
    if ($octets === false || $octets === '') {
        repondre(array('erreur' => 'photo : du base64 attendu'), 422);
    }
    // Le type RÉEL, lu dans le contenu. Jamais ce que l'envoyeur annonce : « data:image/jpeg »
    // s'écrit à la main devant n'importe quoi, un programme PHP compris.
    $types = array('image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp');
    $infos = new finfo(FILEINFO_MIME_TYPE);
    $type  = $infos->buffer($octets);
    if (!isset($types[$type])) {
        repondre(array('erreur' => 'photo : JPEG, PNG ou WebP seulement'), 415);
    }
    // Le nom, c'est le serveur qui le choisit
    $image = bin2hex(random_bytes(8)) . '.' . $types[$type];
    if (file_put_contents($dossier_photos . $image, $octets) === false) {
        repondre(array('erreur' => 'La photo n\'a pas pu être enregistrée'), 500);
    }
    // La copie légère en WebP et les couleurs : l'application n'affiche que la copie
    preparer_photo($dossier_photos, $image);

    // 3e. La ligne, par une requête préparée. La date est celle du jour, l'auteur celui de identifiants.php.
    try {
        $requete = $pdo->prepare(
            'INSERT INTO captures (titre, lieu, prise_le, categorie, image, lat, lng, auteur, hauteur)
             VALUES (:titre, :lieu, CURDATE(), :categorie, :image, :lat, :lng, :auteur, :hauteur)'
        );
        $requete->execute(array(
            'titre'     => $titre,
            'lieu'      => $lieu,
            'categorie' => $categorie,
            'image'     => $image,
            'lat'       => $lat,
            'lng'       => $lng,
            'auteur'    => $auteur,
            'hauteur'   => $hauteur,
        ));
    } catch (PDOException $e) {
        // La ligne n'est pas créée : la photo ne doit pas rester seule sur le disque
        unlink($dossier_photos . $image);
        effacer_copies($dossier_photos, $image);
        repondre(array('erreur' => 'La capture n\'a pas pu être enregistrée'), 500);
    }

    // 3f. 201 Created : la capture créée, dans la forme de la lecture
    $requete = $pdo->prepare("SELECT $colonnes FROM captures WHERE id = :id");
    $requete->execute(array('id' => $pdo->lastInsertId()));
    repondre(array('data' => mettre_en_forme($requete->fetch(), $photos)), 201);
}

// 4. BONUS : supprimer une capture, DELETE api.php?id=3
if ($methode === 'DELETE') {
    exiger_la_cle($cle_ecriture);
    $id = parametre('id');
    if (!ctype_digit($id)) {
        repondre(array('erreur' => 'id doit être un nombre entier'), 400);
    }
    $requete = $pdo->prepare('SELECT image FROM captures WHERE id = :id');
    $requete->execute(array('id' => $id));
    $ligne = $requete->fetch();
    if ($ligne === false) {
        repondre(array('erreur' => 'Aucune capture avec cet id'), 404);
    }
    $requete = $pdo->prepare('DELETE FROM captures WHERE id = :id');
    $requete->execute(array('id' => $id));
    // basename : seul un nom de fichier, jamais un chemin, peut être effacé
    $fichier = $dossier_photos . basename($ligne['image']);
    if (is_file($fichier)) {
        unlink($fichier);
    }
    effacer_copies($dossier_photos, basename($ligne['image']));
    // 204 No Content : c'est fait, rien à renvoyer
    http_response_code(204);
    exit;
}

// 5. Toute autre méthode (PUT...) : refusée
if ($methode !== 'GET') {
    repondre(array('erreur' => 'Méthode non acceptée'), 405);
}

// 6. Une seule capture : api.php?id=3
$id = parametre('id');
if ($id !== '') {
    // Que des chiffres. Sinon MySQL lirait "3abc" comme 3, sans broncher.
    if (!ctype_digit($id)) {
        repondre(array('erreur' => 'id doit être un nombre entier'), 400);
    }
    $requete = $pdo->prepare("SELECT $colonnes FROM captures WHERE id = :id");
    $requete->execute(array('id' => $id));
    $capture = $requete->fetch();
    // fetch() renvoie false quand aucune ligne ne correspond
    if ($capture === false) {
        repondre(array('erreur' => 'Aucune capture avec cet id'), 404);
    }
    repondre(array('data' => mettre_en_forme($capture, $photos)));
}

// 7. La liste : api.php, api.php?categorie=graff
// Le filtre est facultatif : la condition n'est ajoutée que s'il est donné
$categorie = parametre('categorie');
$condition = '';
$valeurs   = array();
if ($categorie !== '') {
    $condition = 'WHERE categorie = :categorie';
    $valeurs['categorie'] = $categorie;
}

// Ma fiche personnelle : la liste arrive triée par titre, de Z à A
$requete = $pdo->prepare("SELECT $colonnes FROM captures $condition ORDER BY titre DESC, id DESC");
$requete->execute($valeurs);

$captures = array();
foreach ($requete->fetchAll() as $ligne) {
    $captures[] = mettre_en_forme($ligne, $photos);
}

repondre(array('data' => $captures));
