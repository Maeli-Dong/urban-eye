// Urban Eye : le SEUL fichier qui parle au serveur.
// Les écrans ne connaissent ni son adresse ni la forme de ses réponses :
// ils appellent lireCaptures() et lireCapture(id), et reçoivent des captures
// dans la forme de l'application (id, titre, lieu, date, categorie, image).
// Depuis la NT 16 : votre propre serveur. Seul ce fichier a changé.

// L'adresse de VOTRE api.php, en ligne (https). Sur le téléphone, localhost
// désignerait le téléphone lui-même, pas votre ordinateur.
const BASE = 'https://maeli.techniques-graphiques.be/urban-eye-serveur/api/api.php';

// Votre serveur parle déjà la forme de l'application : il ne reste qu'à
// présenter l'adresse de la photo comme le composant Image l'attend.
const traduire = (c) => ({
  ...c,
  image: { uri: c.image },
  photo: { uri: c.image },
});

// Toutes les captures : api.php
export const lireCaptures = async () => {
  const reponse = await fetch(BASE);
  if (!reponse.ok) {
    throw new Error(`Le serveur a répondu ${reponse.status}`);
  }
  const donnees = await reponse.json();
  return donnees.data.map(traduire);
};

// Une capture : api.php?id=3. Votre serveur a cette route, Amorce ne l'avait pas.
// 404 : aucune capture avec cet id ; l'écran affiche « Capture introuvable ».
export const lireCapture = async (id) => {
  const reponse = await fetch(`${BASE}?id=${encodeURIComponent(id)}`);
  if (reponse.status === 404 || reponse.status === 400) {
    return null;
  }
  if (!reponse.ok) {
    throw new Error(`Le serveur a répondu ${reponse.status}`);
  }
  const donnees = await reponse.json();
  return traduire(donnees.data);
};

// La grille (bonus de l'AMM 17) demande encore la page suivante.
// Mon serveur envoie toutes les captures d'un coup : il n'y a pas de page 2.
export const lirePage = async () => ({ captures: [], derniere: true });
