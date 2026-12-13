-- Ma fiche personnelle (Maeli) : le champ hauteur et la cinquième catégorie, neons.
--
-- À importer UNE fois dans phpMyAdmin (onglet Importer), dans la base qui contient la table captures,
-- en local puis en ligne. Avant : copiez neon-01.jpg et neon-02.jpg dans le dossier photos/ du serveur.
-- Le tri (titre de Z à A) et le contrôle des valeurs sont dans api.php.

SET NAMES utf8mb4;

-- La hauteur de la trouvaille, en cm : un nombre entier de 0 à 400, facultatif (null si non noté).
-- api.php refuse toute autre valeur (422).
ALTER TABLE captures ADD COLUMN hauteur SMALLINT UNSIGNED NULL AFTER auteur;

-- Deux captures de ma cinquième catégorie, neons (photos Wikimedia Commons, voir src/slap/credits.json)
INSERT INTO captures (titre, lieu, prise_le, categorie, image, lat, lng, auteur, hauteur) VALUES
('Escalier aux néons de l''Atomium', 'Atomium, Laeken',  '2026-12-12', 'neons', 'neon-01.jpg', 50.894565, 4.341340, 'Basile Morin',  250),
('Enseigne néon bleue et rouge',     'Liège',            '2026-12-13', 'neons', 'neon-02.jpg', 50.632557, 5.579666, 'Seb sebasqien', 320);
