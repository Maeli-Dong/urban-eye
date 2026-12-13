-- SLAP : les 33 photos de la galerie du prototype « Design Slap »
-- À importer dans phpMyAdmin : base urbaneye > onglet Importer > ce fichier > Importer.
-- Les photos elles-mêmes (stk-01.jpg ... wtf-07.jpg) vont dans urban-eye-serveur/photos/ (FileZilla).
-- Titres, lieux, positions et dates : ceux du prototype (js/store.js).
-- Auteur : le ou la photographe (Wikimedia Commons, voir CREDITS.json) : les licences CC BY demandent de les citer.
-- N'efface rien : ajoute 33 lignes. Ré-importer le fichier les ajouterait une deuxième fois.

SET NAMES utf8mb4;

INSERT INTO captures (titre, lieu, prise_le, categorie, image, lat, lng, auteur) VALUES
('Warning, couche sur couche', 'Parvis de Saint-Gilles', '2026-12-04', 'stickers', 'stk-02.jpg', 50.827700, 4.345200, 'Xyxyzyz'),
('Silhouette au rouleau', 'Matonge', '2026-12-03', 'graff', 'graff-02.jpg', 50.835100, 4.365000, 'William Murphy from Dublin, Ireland'),
('MEAT en néon rouge', 'Gare du Midi', '2026-12-02', 'enseignes', 'typo-02.jpg', 50.836000, 4.336400, 'peanutian'),
('Lampadaire qui sourit', 'Flagey', '2026-12-01', 'wtf', 'wtf-02.jpg', 50.827900, 4.371600, 'Donald Trung Quoc Don'),
('LAND, poteau saturé', 'Rue Dansaert', '2026-11-29', 'stickers', 'stk-04.jpg', 50.851800, 4.346000, 'Xyxyzyz'),
('Throw-up argent', 'Canal — Molenbeek', '2026-11-28', 'graff', 'graff-05.jpg', 50.853200, 4.337400, 'Ekatirina andrevna'),
('Fonderie, capitales gravées', 'Bourse', '2026-11-27', 'enseignes', 'typo-05.jpg', 50.847600, 4.349600, 'Blythwood'),
('Hey Yo, they call me', 'Marolles', '2026-11-25', 'stickers', 'stk-07.jpg', 50.838000, 4.346000, 'Xyxyzyz'),
('Manneken en blouse', 'Bourse', '2026-11-24', 'wtf', 'wtf-05.jpg', 50.848400, 4.350400, 'Romainbehar'),
('Le 7 chromé', 'Abattoirs', '2026-11-23', 'graff', 'graff-01.jpg', 50.842800, 4.328600, 'William Murphy from Dublin, Ireland'),
('Honey sur lampadaire', 'Porte de Hal', '2026-11-21', 'stickers', 'stk-05.jpg', 50.832400, 4.344600, 'Xyxyzyz'),
('Save-On, cochon néon', 'Gare du Midi', '2026-11-20', 'enseignes', 'typo-08.jpg', 50.835600, 4.336400, 'Mike W.'),
('Trojan, papier collé', 'Canal — Molenbeek', '2026-11-19', 'stickers', 'stk-03.jpg', 50.854000, 4.336600, 'Xyxyzyz'),
('Caddie et sapin', 'Abattoirs', '2026-11-18', 'wtf', 'wtf-04.jpg', 50.842400, 4.329000, 'Donald Trung Quoc Don'),
('Duo au pochoir', 'Parvis de Saint-Gilles', '2026-11-16', 'graff', 'graff-03.jpg', 50.829300, 4.346000, 'William Murphy from Dublin, Ireland'),
('Potence en fer forgé', 'Marolles', '2026-11-15', 'enseignes', 'typo-04.jpg', 50.837200, 4.345600, 'Martin Thurnherr'),
('Viva la Villa', 'Botanique', '2026-11-14', 'stickers', 'stk-09.jpg', 50.854600, 4.366000, 'Reclus'),
('Clown liquor store', 'Flagey', '2026-11-12', 'wtf', 'wtf-01.jpg', 50.827500, 4.372400, 'Junkyardsparkle'),
('Fresque violette', 'Matonge', '2026-11-11', 'graff', 'graff-07.jpg', 50.835900, 4.364600, 'William Murphy from Dublin, Ireland'),
('Don''t buy — vitrine peinte', 'Rue Dansaert', '2026-11-10', 'enseignes', 'typo-06.jpg', 50.851800, 4.346000, 'Ben Shahn'),
('Lampadaire chargé', 'Parvis de Saint-Gilles', '2026-11-08', 'stickers', 'stk-06.jpg', 50.827700, 4.346000, 'Xyxyzyz'),
('Arbre à chaussures', 'Canal — Molenbeek', '2026-11-07', 'wtf', 'wtf-06.jpg', 50.853600, 4.336600, 'Oliver Dixon'),
('Throw-up rouge', 'Porte de Hal', '2026-11-06', 'graff', 'graff-06.jpg', 50.833200, 4.344600, 'Patriot z hor 1337'),
('Diablotin sur vitre', 'Gare du Midi', '2026-11-05', 'stickers', 'stk-01.jpg', 50.836400, 4.336400, 'Xyxyzyz'),
('Galerie Osaka', 'Bourse', '2026-11-03', 'enseignes', 'typo-03.jpg', 50.848800, 4.349600, 'lumoplank'),
('Mur avec des yeux', 'Marolles', '2026-11-02', 'wtf', 'wtf-03.jpg', 50.837200, 4.346000, 'Stephen Craven'),
('Tag sur sticker', 'Abattoirs', '2026-11-01', 'stickers', 'stk-08.jpg', 50.841600, 4.329400, 'Xyxyzyz'),
('Ruelle peinte', 'Rue Dansaert', '2026-10-30', 'graff', 'graff-04.jpg', 50.851000, 4.345600, 'William Murphy from Dublin, Ireland'),
('Éléphant néon', 'Flagey', '2026-10-29', 'enseignes', 'typo-01.jpg', 50.827900, 4.372000, 'Steve Collis from Melbourne, Australia'),
('Slap vert', 'Matonge', '2026-10-28', 'stickers', 'stk-10.jpg', 50.836300, 4.365400, 'Xyxyzyz'),
('Bidons qui font la gueule', 'Canal — Molenbeek', '2026-10-26', 'wtf', 'wtf-07.jpg', 50.853200, 4.336600, 'TeWeBs'),
('Will return', 'Parvis de Saint-Gilles', '2026-10-25', 'enseignes', 'typo-07.jpg', 50.828100, 4.345600, 'Subhashish Panigrahi'),
('Kerni, Kempa, Terne', 'Botanique', '2026-10-24', 'stickers', 'stk-11.jpg', 50.855000, 4.366400, 'Xyxyzyz');
