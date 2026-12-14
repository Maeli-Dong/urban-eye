<?php
// images.php : pour chaque photo reçue, une copie légère en WebP et ses couleurs.
//
// Pourquoi ? Une photo de téléphone fait souvent 3000 à 4000 pixels de large et plusieurs Mo :
// la galerie en affiche des dizaines, et l'application rame. La copie WebP fait 1200 pixels
// au plus et pèse 5 à 10 fois moins. L'original reste dans photos/, intact.
//
//   abc123.jpg               l'original
//   abc123-1200.webp         la copie pour la fiche et la page d'une capture
//   abc123-480.webp          la miniature pour la galerie et les grilles (bien plus légère à afficher)
//   abc123-couleurs.json     les 5 couleurs principales de la photo (pour la fiche)

const TAILLE_MAX = 1200;     // le plus grand côté de la copie, en pixels
const TAILLE_MINI = 480;     // le plus grand côté de la miniature
const QUALITE_WEBP = 78;     // de 0 à 100
const NB_COULEURS = 5;

// Le nom de la copie WebP et celui du fichier des couleurs, à partir du nom de l'original
function nom_webp($image, $taille = TAILLE_MAX)
{
    return pathinfo($image, PATHINFO_FILENAME) . '-' . $taille . '.webp';
}

// Une copie WebP de $img, dont le plus grand côté fait $taille pixels au plus
function ecrire_webp($img, $chemin, $taille)
{
    $l = imagesx($img);
    $h = imagesy($img);
    $k = min(1, $taille / max($l, $h));
    $nl = max(1, (int) round($l * $k));
    $nh = max(1, (int) round($h * $k));
    $copie = imagecreatetruecolor($nl, $nh);
    imagecopyresampled($copie, $img, 0, 0, 0, 0, $nl, $nh, $l, $h);
    $ok = imagewebp($copie, $chemin, QUALITE_WEBP);
    imagedestroy($copie);
    return $ok;
}

function nom_couleurs($image)
{
    return pathinfo($image, PATHINFO_FILENAME) . '-couleurs.json';
}

// Une copie dérivée (WebP ou couleurs) ne se convertit pas elle-même
function est_une_copie($fichier)
{
    return (bool) preg_match('/-(\d+\.webp|couleurs\.json)$/', $fichier);
}

// Ouvre une image avec GD selon son type RÉEL (lu dans le contenu), et la remet à l'endroit
function ouvrir_image($chemin)
{
    $infos = @getimagesize($chemin);
    if ($infos === false) {
        return false;
    }
    switch ($infos[2]) {
        case IMAGETYPE_JPEG:
            $img = @imagecreatefromjpeg($chemin);
            break;
        case IMAGETYPE_PNG:
            $img = @imagecreatefrompng($chemin);
            break;
        case IMAGETYPE_WEBP:
            $img = @imagecreatefromwebp($chemin);
            break;
        default:
            return false;
    }
    if ($img === false) {
        return false;
    }
    // Une photo de téléphone est souvent enregistrée couchée, avec une étiquette EXIF « tourne-moi ».
    // GD ne lit pas cette étiquette : on tourne nous-mêmes, sinon la copie serait de travers.
    if ($infos[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
        $exif = @exif_read_data($chemin);
        $sens = isset($exif['Orientation']) ? (int) $exif['Orientation'] : 1;
        if ($sens === 3) {
            $img = imagerotate($img, 180, 0);
        } elseif ($sens === 6) {
            $img = imagerotate($img, -90, 0);
        } elseif ($sens === 8) {
            $img = imagerotate($img, 90, 0);
        }
    }
    return $img;
}

// Les couleurs principales : la photo réduite à 48 × 48, chaque pixel rangé dans une « case »
// de couleur proche (16 niveaux par canal), puis les cases les plus remplies, assez différentes.
function couleurs_principales($img)
{
    $petite = imagecreatetruecolor(48, 48);
    imagecopyresampled($petite, $img, 0, 0, 0, 0, 48, 48, imagesx($img), imagesy($img));
    $cases = array();
    for ($x = 0; $x < 48; $x++) {
        for ($y = 0; $y < 48; $y++) {
            $rgb = imagecolorat($petite, $x, $y);
            $r = ($rgb >> 16) & 0xFF;
            $g = ($rgb >> 8) & 0xFF;
            $b = $rgb & 0xFF;
            $cle = (($r >> 4) << 8) | (($g >> 4) << 4) | ($b >> 4);
            if (!isset($cases[$cle])) {
                $cases[$cle] = array(0, 0, 0, 0);
            }
            $cases[$cle][0] += $r;
            $cases[$cle][1] += $g;
            $cases[$cle][2] += $b;
            $cases[$cle][3]++;
        }
    }
    imagedestroy($petite);
    uasort($cases, function ($a, $b) {
        return $b[3] - $a[3];
    });
    $choisies = array();
    foreach ($cases as $c) {
        $moy = array($c[0] / $c[3], $c[1] / $c[3], $c[2] / $c[3]);
        // trop proche d'une couleur déjà choisie : on passe
        $proche = false;
        foreach ($choisies as $d) {
            if (abs($moy[0] - $d[0]) + abs($moy[1] - $d[1]) + abs($moy[2] - $d[2]) < 70) {
                $proche = true;
                break;
            }
        }
        if (!$proche) {
            $choisies[] = $moy;
        }
        if (count($choisies) === NB_COULEURS) {
            break;
        }
    }
    return array_map(function ($c) {
        return sprintf('#%02X%02X%02X', round($c[0]), round($c[1]), round($c[2]));
    }, $choisies);
}

// Fabrique la copie WebP et le fichier des couleurs d'une photo de photos/.
// Rend true si tout est prêt, false si l'image n'a pas pu être lue (l'original sert alors tel quel).
function preparer_photo($dossier, $image)
{
    $image = basename($image);
    $webp = $dossier . nom_webp($image);
    $mini = $dossier . nom_webp($image, TAILLE_MINI);
    $json = $dossier . nom_couleurs($image);
    if (is_file($webp) && is_file($mini) && is_file($json)) {
        return true;
    }
    $img = ouvrir_image($dossier . $image);
    if ($img === false) {
        return false;
    }
    $ok = ecrire_webp($img, $webp, TAILLE_MAX) && ecrire_webp($img, $mini, TAILLE_MINI);
    file_put_contents($json, json_encode(couleurs_principales($img)));
    imagedestroy($img);
    return $ok;
}

// Efface la copie et les couleurs d'une photo (quand la capture est supprimée)
function effacer_copies($dossier, $image)
{
    foreach (array(nom_webp($image), nom_webp($image, TAILLE_MINI), nom_couleurs($image)) as $f) {
        if (is_file($dossier . $f)) {
            unlink($dossier . $f);
        }
    }
}
