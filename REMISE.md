# Remise — SLAP (Urban Eye)

Prénom : Maeli

Dépôt : https://github.com/Maeli-Dong/urban-eye

## Backend

Choisi : PHP et MySQL

Adresse de la liste des captures : https://maeli.techniques-graphiques.be/urban-eye-serveur/api/api.php

Adresse d'une capture : https://maeli.techniques-graphiques.be/urban-eye-serveur/api/api.php?id=14

## Carte web

Adresse : https://maeli.techniques-graphiques.be/carte/

## Build

Android (test interne Google Play) ou iPhone (TestFlight) : Android, test interne Google Play

Lien : (à compléter : le lien « Rejoindre sur le Web » de l'onglet Testeurs du test interne)

- Build de production (.aab) n° 2 (versionCode), du 13 décembre 2026 : https://expo.dev/accounts/heff-3ti/projects/urban-eye-prof/builds/ccbd09e8-f1fc-4496-8afb-8ef2e6a6e27f
- Ce qui marche dans le build : la demande de localisation (acceptée), la galerie s'affiche, la carte fonctionne, toutes les pages s'affichent correctement, le logo, les couleurs et la direction artistique SLAP sont bien affichés.
- Ce qui ne marche pas encore : l'appareil photo (l'autorisation n'est pas demandée et la caméra est refusée d'office ; cause trouvée et corrigée dans app.json, à vérifier au prochain build) ; l'envoi d'une capture (la clé du build n'est pas la mienne, voir PILOTAGE.md) ; le défilement de la galerie est lent et en retard ; le changement de page est lent.
- Depuis ce build (dans le dépôt, pas encore dans un build) : la page /capture/<id>, ma fiche personnelle (hauteur, tri de Z à A, catégorie neons), l'autorisation caméra.

## Ma fiche personnelle

- Champ `hauteur` : nombre entier de 0 à 400 (cm), facultatif. Colonne de la table (serveur/base/fiche-maeli.sql), servi par l'API, affiché sur la page d'une capture et dans la fiche, demandé à l'envoi ; le serveur refuse toute autre valeur (422).
- Tri : la liste rendue par le serveur arrive par titre, de Z à A (`ORDER BY titre DESC`).
- Cinquième catégorie : `neons`, couleur cyan #19E3D2 et forme en éclair dans src/theme.js, son filtre « NEO » dans la galerie, deux captures dans la base. Le serveur l'accepte et refuse les autres (par exemple `pochoirs` : 422).

## Preuves

Photo et position : (facultatif, vidéo d'une minute au plus si le build ne peut pas le montrer)

Envoi d'une capture : (facultatif, vidéo d'une minute au plus si le build ne peut pas le montrer)

## Bonus réalisés

- Barre d'onglets en bas : Galerie (la grille), Concept, Spots, Profil, et le bouton Shoot au milieu.
- Écran carte des captures dans l'application (Spots) : les spots de Bruxelles et les captures de chacun.
- Nom de la rue proposé à partir de la position (le champ « Lieu » se remplit seul).
- Photo déjà dans le téléphone acceptée sur l'écran de prise de vue (bouton « Importer »).
- Le serveur peut supprimer une capture (avec la clé) et sa photo : `DELETE api.php?id=…` répond 204 ; dans l'application, bouton Supprimer dans la fiche.
- Carte web : un bouton par catégorie pour masquer ou afficher ses repères, et les repères proches regroupés (Leaflet.markercluster).
