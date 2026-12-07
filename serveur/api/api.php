<?php
// api.php : l'API de vos captures. Elle lit la table captures et répond en JSON.
//   api.php                    toutes les captures
//   api.php?categorie=graff    celles d'une catégorie

// 1. Les en-têtes, avant le moindre affichage
header('Content-Type: application/json; charset=utf-8');
// N'importe quelle page, et votre application dans le navigateur, peuvent la lire
header('Access-Control-Allow-Origin: *');

require __DIR__ . '/connexion.php';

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

// L'adresse complète du dossier photos/, calculée à partir de celle de ce fichier :
// http://localhost:8888/urban-eye-serveur/photos/ en local,
// https://prenom.techniques-graphiques.be/urban-eye-serveur/photos/ en ligne. Rien à changer.
$protocole = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$dossier   = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME']))), '/');
$photos    = $protocole . '://' . $_SERVER['HTTP_HOST'] . $dossier . '/photos/';

// Le contrat : la forme d'une capture, celle que votre application attend.
function mettre_en_forme($ligne, $photos)
{
    return array(
        'id'        => (int) $ligne['id'],
        'titre'     => $ligne['titre'],
        'lieu'      => $ligne['lieu'],
        // '2026-11-04' dans la base, '04/11/2026' dans l'application
        'date'      => date('d/m/Y', strtotime($ligne['prise_le'])),
        'categorie' => $ligne['categorie'],
        'image'     => $photos . $ligne['image'],
        'lat'       => $ligne['lat'] === null ? null : (float) $ligne['lat'],
        'lng'       => $ligne['lng'] === null ? null : (float) $ligne['lng'],
        'auteur'    => $ligne['auteur'],
    );
}

$colonnes = 'id, titre, lieu, prise_le, categorie, image, lat, lng, auteur';

// 2. Une seule capture : api.php?id=3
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

// 3. La liste : api.php, api.php?categorie=graff
// Le filtre est facultatif : la condition n'est ajoutée que s'il est donné
$categorie = parametre('categorie');
$condition = '';
$valeurs   = array();
if ($categorie !== '') {
    $condition = 'WHERE categorie = :categorie';
    $valeurs['categorie'] = $categorie;
}

// Les plus récentes d'abord
$requete = $pdo->prepare("SELECT $colonnes FROM captures $condition ORDER BY prise_le DESC, id DESC");
$requete->execute($valeurs);

$captures = array();
foreach ($requete->fetchAll() as $ligne) {
    $captures[] = mettre_en_forme($ligne, $photos);
}

repondre(array('data' => $captures));
