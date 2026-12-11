// Urban Eye : votre direction artistique, en un seul endroit.
// Les composants lisent leurs couleurs, leurs polices et leurs espacements ICI,
// jamais en dur. Changer une valeur ici change toute l'application.

// ==========================================
// LES COULEURS
// ==========================================
export const couleurs = {
  // SLAP, mode sombre (charte, page 13) : 60 % noir, ~20 % orange, le reste en secondaires
  fond: '#000000',      // noir : le fond de l'écran
  surface: '#161616',   // cellule sombre de la charte : le fond d'une carte
  texte: '#FFFFFF',     // blanc : le texte principal (21:1 sur le fond)
  texteDoux: '#949494', // le blanc à 58 % de la charte : le lieu, la date (6,9:1 sur le fond)
  accent: '#FF4610',    // orange Slap : le filtre choisi, les détails (6,1:1 sur le fond)
};

// ==========================================
// LES QUATRE CATÉGORIES
// couleur : le fond de la pastille ; encre : son texte ;
// forme : 'rond' ou 'carre'
// ==========================================
export const categories = {
  // Charte, page 14. Encre noire sur l'orange et le corail : le blanc n'y atteint que 3,4:1 et 2,6:1
  stickers: { label: 'Stickers', couleur: '#FF4610', encre: '#000000', forme: 'rond' },       // 6,1:1
  enseignes: { label: 'Enseignes & Typo', couleur: '#FF7655', encre: '#000000', forme: 'carre' }, // 8,0:1
  graff: { label: 'Graff & Illus', couleur: '#3E1255', encre: '#FFFFFF', forme: 'rond' },     // 14,8:1
  wtf: { label: 'WTF', couleur: '#8C0917', encre: '#FFFFFF', forme: 'carre' },              // 9,7:1
};

// ==========================================
// LES POLICES
// Vides pour l'instant : le téléphone utilise sa police système.
// Elles arrivent avec votre direction artistique : le nom exact de
// chaque police, tel que useFonts() la charge.
// ==========================================
export const polices = {
  titre: 'GasoekOne_400Regular',  // charte : titres, jamais sous 18 px
  texte: 'Archivo_400Regular',    // charte : texte courant
  texteGras: 'Archivo_700Bold',   // boutons, étiquettes
};

// ==========================================
// LES TAILLES, LES ESPACEMENTS, LES ARRONDIS
// ==========================================
export const tailles = {
  petit: 12,
  texte: 15,
  titre: 18,
  grand: 32,
};

export const espace = {
  s: 8,
  m: 16,
  l: 24,
};

export const rayon = 12;
