// SLAP : la direction artistique, en un seul endroit (reprise de Design Slap/css/style.css).
// Les composants lisent leurs couleurs, leurs polices et leurs mesures ICI, jamais en dur.

// ==========================================
// LA PALETTE DE LA CHARTE (Logo et couleurs)
// ==========================================
export const palette = {
  coral: '#FF7655',
  orange: '#FF4610',
  bordeaux: '#8C0917',
  violet: '#3E1255',
  brun: '#552300',
  ink: '#000000',
  white: '#FFFFFF',
  // sur fond noir, le violet et le bordeaux sont éclaircis pour rester lisibles (style.css, v9)
  violetClair: '#8A4FB0',
  bordeauxClair: '#D0283A',
};

// ==========================================
// NUIT (par défaut) ET JOUR : les variables --bg, --fg, --cell... du prototype
// ==========================================
export const modes = {
  dark: {
    bg: '#000000',
    fg: '#FFFFFF',
    cell: '#0C0C0C',
    cell2: '#161616',
    line: 'rgba(255,255,255,0.18)',
    dim: 'rgba(255,255,255,0.58)',
    barre: 'light',
  },
  light: {
    bg: '#FFFFFF',
    fg: '#000000',
    cell: '#FFFFFF',
    cell2: '#F4F1EE',
    line: 'rgba(0,0,0,0.85)',
    dim: 'rgba(0,0,0,0.58)',
    barre: 'dark',
  },
};

// ==========================================
// LES QUATRE FAMILLES : couleur + forme = reconnaissable sans lire.
// La clé est celle de la base (categorie) ; « slap » est le nom court du prototype.
// ==========================================
export const CATS = {
  stickers: { id: 'stickers', short: 'STK', color: '#FF4610', shape: 'circle' },
  enseignes: { id: 'enseignes', short: 'TYP', color: '#FF7655', shape: 'square' },
  graff: { id: 'graff', short: 'GRF', color: '#3E1255', shape: 'splat' },
  wtf: { id: 'wtf', short: 'WTF', color: '#8C0917', shape: 'burst' },
  // Ma cinquième catégorie (fiche personnelle) : les néons, cyan électrique, en éclair
  neons: { id: 'neons', short: 'NEO', color: '#19E3D2', shape: 'eclair' },
};
export const CAT_ORDER = ['stickers', 'enseignes', 'graff', 'wtf', 'neons'];

// ==========================================
// LES POLICES (noms tels que useFonts les charge, dans app/_layout.js)
// Gasoek One : titres. Archivo : texte. JetBrains Mono : données (≈ Cascadia Mono).
// ==========================================
export const polices = {
  display: 'GasoekOne_400Regular',
  body: 'Archivo_400Regular',
  body200: 'Archivo_200ExtraLight',
  body300: 'Archivo_300Light',
  body500: 'Archivo_500Medium',
  body600: 'Archivo_600SemiBold',
  body700: 'Archivo_700Bold',
  body800: 'Archivo_800ExtraBold',
  mono: 'JetBrainsMono_400Regular',
  monoBold: 'JetBrainsMono_700Bold',
};

// ==========================================
// LES MESURES : --r, --r-s, --gap, --pad, --nav-h
// ==========================================
export const mesures = {
  r: 30,
  rs: 18,
  gap: 10,
  pad: 14,
  navH: 74,
};

// Le texte « mono » du prototype : petites capitales espacées
export const mono = {
  fontFamily: polices.mono,
  fontSize: 11,
  letterSpacing: 0.66,
  textTransform: 'uppercase',
};
