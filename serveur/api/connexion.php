<?php
// La connexion à la base, à un seul endroit.
// Les identifiants sont dans identifiants.php, à côté.
require __DIR__ . '/identifiants.php';

try {
    $pdo = new PDO(
        "mysql:host=$hote;port=$port;dbname=$base;charset=utf8mb4",
        $utilisateur,
        $mot_de_passe,
        array(
            // Une erreur SQL lève une exception au lieu de passer inaperçue
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            // Chaque ligne arrive en tableau à étiquettes : $capture['titre']
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            // Requêtes préparées par MySQL lui-même : les entiers arrivent en
            // entiers, et non en chaînes, même en PHP 7.4
            PDO::ATTR_EMULATE_PREPARES   => false,
        )
    );
} catch (PDOException $e) {
    // Sans ce try, PHP afficherait une page d'erreur HTML au milieu du JSON,
    // et en PHP 7.4 elle contiendrait le mot de passe en clair.
    $reponse = array('erreur' => 'Base de données injoignable');

    // Le détail de l'erreur (utilisateur refusé, base inconnue...) n'est montré
    // que sur votre ordinateur. En ligne, il resterait invisible : il dirait à
    // tout le monde comment s'appelle votre utilisateur MySQL.
    // Le nom demandé par le navigateur, sans le port : localhost:8888 donne localhost.
    $nom = isset($_SERVER['HTTP_HOST']) ? preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST']) : '';
    if ($nom === 'localhost' || $nom === '127.0.0.1') {
        $reponse['detail'] = $e->getMessage();
    }

    http_response_code(500);
    echo json_encode($reponse, JSON_UNESCAPED_UNICODE);
    exit;
}
