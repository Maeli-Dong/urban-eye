-- Urban Eye : la table de vos captures, et huit captures de démonstration.
--
-- En local : dans phpMyAdmin, créez d'abord une base « urbaneye »
-- (interclassement utf8mb4_unicode_ci), ouvrez-la, puis onglet Importer.
-- En ligne : ouvrez la base de votre compte o2switch, puis onglet Importer.
-- Ce fichier ne crée pas de base : il ajoute une table à celle qui est ouverte.
--
-- Rejouable : la table repart de zéro à chaque import.

SET NAMES utf8mb4;

DROP TABLE IF EXISTS captures;

CREATE TABLE captures (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    titre      VARCHAR(200) NOT NULL,
    lieu       VARCHAR(200) NOT NULL,
    prise_le   DATE         NOT NULL,              -- le jour de la photo
    categorie  VARCHAR(20)  NOT NULL,              -- stickers, enseignes, graff ou wtf
    image      VARCHAR(200) NOT NULL,              -- le nom du fichier, dans le dossier photos/
    lat        DECIMAL(9,6) NULL,                  -- la position : arrive au jalon 4
    lng        DECIMAL(9,6) NULL,
    auteur     VARCHAR(50)  NOT NULL DEFAULT 'demo'
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO captures (titre, lieu, prise_le, categorie, image, lat, lng) VALUES
('Chat masqué',                   'Rue Haute',               '2026-11-04', 'stickers',  'capture-sticker.png',  50.836700, 4.347900),
('Friterie, lettres peintes',     'Place Jourdan',           '2026-11-05', 'enseignes', 'capture-enseigne.png', 50.834100, 4.381200),
('Baleine sur un pignon',         'Quai des Charbonnages',   '2026-11-05', 'graff',     'capture-graff.png',    50.856700, 4.340300),
('Un fauteuil sur un abribus',    'Avenue Louise',           '2026-11-06', 'wtf',       'capture-wtf.png',      50.827900, 4.368200),
('Oeil fluo sur un poteau',       'Gare du Midi',            '2026-11-07', 'stickers',  'capture-sticker.png',  50.835700, 4.336100),
('Néon d''une ancienne pharmacie', 'Chaussée d''Ixelles',     '2026-11-08', 'enseignes', 'capture-enseigne.png', 50.833500, 4.366100),
('Renard sous le pont',           'Rue Gray',                '2026-11-09', 'graff',     'capture-graff.png',    50.832600, 4.380700),
('Une baignoire sur un balcon',   'Parvis de Saint-Gilles',  '2026-11-10', 'wtf',       'capture-wtf.png',      50.828600, 4.345300);
