// SLAP : ce que l'app CALCULE à partir des captures de la base.
// Dans le prototype, la série, les badges et les spots étaient inventés (store.js) ;
// ici ils viennent des vraies captures, renvoyées par api.php.

// '04/12/2026' (forme de l'API) → Date
export const lireDate = (texte) => {
  const [j, m, a] = String(texte).split('/').map(Number);
  return new Date(a, m - 1, j);
};

const cleJour = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// Recherche par titre : sans accents ni majuscules
export const normaliser = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Mes slaps : les captures dont l'auteur est le mien (le serveur écrit l'auteur de identifiants.php).
// Les photos de démonstration ont pour auteur leur photographe Wikimedia, ou « demo ».
// Mes premières captures portent « may » (mon ancien nom d'auteur dans identifiants.php), les suivantes « Maeli ».
export const MOI = 'Maeli';
const MES_NOMS = ['maeli', 'may'];
export const estAMoi = (c) => MES_NOMS.includes(normaliser(c.auteur ?? '').trim());

// Le numéro affiché d'une capture : SLP-014
export const reference = (c) => 'SLP-' + String(c.id).padStart(3, '0');

// GPS → coordonnées de la carte (Design Slap/assets/map, 9 m par unité, centrée sur 50.8413 N / 4.3505 E)
export const mapXY = (lat, lng) => [
  200 + ((lng - 4.3505) * 111320 * Math.cos((50.8413 * Math.PI) / 180)) / 9,
  240 - ((lat - 50.8413) * 111132) / 9,
];

// La série : nombre de jours d'affilée avec au moins une capture,
// en partant d'aujourd'hui (ou d'hier, si rien encore aujourd'hui)
const serie = (jours, aujourdhui) => {
  const d = new Date(aujourdhui);
  if (!jours.has(cleJour(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (jours.has(cleJour(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
};

// La meilleure série de toute l'archive
const meilleureSerie = (dates) => {
  const tri = [...new Set(dates.map((d) => d.getTime()))].sort((a, b) => a - b);
  let best = 0;
  let cur = 0;
  let prec = null;
  for (const t of tri) {
    cur = prec !== null && Math.round((t - prec) / 86400000) === 1 ? cur + 1 : 1;
    best = Math.max(best, cur);
    prec = t;
  }
  return best;
};

// ---------- Ce dont les nouveaux badges ont besoin ----------

// Les 19 communes de Bruxelles (leur centre) : une position GPS appartient à la plus proche
const COMMUNES = [
  ['Anderlecht', 50.8366, 4.3086], ['Auderghem', 50.8156, 4.4331], ['Berchem-Sainte-Agathe', 50.8653, 4.2917],
  ['Bruxelles', 50.8467, 4.3525], ['Etterbeek', 50.8333, 4.3891], ['Evere', 50.871, 4.4017], ['Forest', 50.81, 4.324],
  ['Ganshoren', 50.871, 4.308], ['Ixelles', 50.8275, 4.372], ['Jette', 50.878, 4.326], ['Koekelberg', 50.8622, 4.3283],
  ['Molenbeek-Saint-Jean', 50.855, 4.322], ['Saint-Gilles', 50.827, 4.345], ['Saint-Josse-ten-Noode', 50.854, 4.372],
  ['Schaerbeek', 50.867, 4.38], ['Uccle', 50.8, 4.337], ['Watermael-Boitsfort', 50.799, 4.416],
  ['Woluwe-Saint-Lambert', 50.844, 4.429], ['Woluwe-Saint-Pierre', 50.835, 4.444],
];
export const commune = (lat, lng) => {
  if (lat === null || lng === null || lat < 50.76 || lat > 50.92 || lng < 4.24 || lng > 4.49) return null;
  let best = null;
  let dmin = Infinity;
  for (const [nom, a, b] of COMMUNES) {
    const d = (lat - a) ** 2 + ((lng - b) * 0.63) ** 2; // 0,63 : un degré de longitude est plus court ici
    if (d < dmin) {
      dmin = d;
      best = nom;
    }
  }
  return best;
};

// La teinte dominante d'une photo (sa 1re couleur) : rouge, jaune, vert, cyan, bleu ou magenta ;
// null pour les gris, les noirs et les blancs
export const teinte = (hex) => {
  if (!hex) return null;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  if (s < 0.2 || l < 0.12 || l > 0.9) return null;
  let h;
  if (max === r) h = ((g - b) / (max - min)) % 6;
  else if (max === g) h = (b - r) / (max - min) + 2;
  else h = (r - g) / (max - min) + 4;
  h = (h * 60 + 360) % 360;
  return ['rouge', 'jaune', 'vert', 'cyan', 'bleu', 'magenta'][Math.floor(((h + 30) % 360) / 60)];
};

// Le week-end d'une date (la date de son samedi), null en semaine
const weekEnd = (d) => {
  const j = d.getDay();
  if (j !== 6 && j !== 0) return null;
  const samedi = new Date(d);
  samedi.setDate(d.getDate() - (j === 0 ? 1 : 0));
  return cleJour(samedi);
};

// Le plus grand nombre de captures dans un même groupe
const maxGroupe = (cles) => {
  const n = {};
  cles.filter(Boolean).forEach((k) => (n[k] = (n[k] || 0) + 1));
  return Math.max(0, ...Object.values(n));
};

// Les badges : une règle chacun, calculée sur mes slaps (et, pour certains, toute l'archive)
const BADGES = [
  { id: 'b1', color: 'orange', valeur: (s) => s.total, but: 1, niveau: 1 },
  { id: 'b2', color: 'coral', valeur: (s) => s.meilleure, but: 7, jours: true, niveau: 3 },
  { id: 'b3', color: 'violet', valeur: (s) => s.split.neons, but: 5, niveau: 2 },
  { id: 'b4', color: 'brun', valeur: (s) => s.split.stickers, but: 15, niveau: 3 },
  { id: 'b5', color: 'bordeaux', valeur: (s) => s.marolles, but: 3, niveau: 2 },
  { id: 'b6', color: 'ink', valeur: (s) => s.split.wtf, but: 100, niveau: 4 },
  // Collectionneur : au moins un slap dans chacune des 5 familles
  { id: 'b7', color: 'orange', valeur: (s) => Object.values(s.split).filter((n) => n > 0).length, but: 5, niveau: 2 },
  // Oiseau de nuit : un slap pris après 22 h (ou avant 5 h) — l'heure est gardée par le téléphone à l'envoi
  { id: 'b8', color: 'violet', valeur: (s) => s.nuit, but: 1, jours: true, niveau: 1 },
  // Grimpeur : un slap à plus de 300 cm de hauteur (ma fiche personnelle)
  { id: 'b9', color: 'coral', valeur: (s) => s.hauts, but: 1, jours: true, niveau: 1 },
  // Explorateur : des slaps dans 5 communes de Bruxelles (d'après le GPS)
  { id: 'b10', color: 'brun', valeur: (s) => s.communes, but: 5, niveau: 3 },
  // Fidèle : 3 slaps au même spot
  { id: 'b11', color: 'bordeaux', valeur: (s) => s.fidele, but: 3, niveau: 1 },
  // Arc-en-ciel : 5 teintes dominantes différentes (les couleurs relevées par le serveur)
  { id: 'b12', color: 'ink', valeur: (s) => s.teintes, but: 5, jours: true, niveau: 3 },
  // Chasse du week-end : 10 slaps en un même week-end
  { id: 'b13', color: 'orange', valeur: (s) => s.weekend, but: 10, niveau: 4 },
  // Moodboarder : 3 moodboards créés
  { id: 'b14', color: 'violet', valeur: (s) => s.boardsCrees, but: 3, jours: true, niveau: 2 },
  // Premier de Bruxelles : le tout premier slap d'un spot (personne n'y avait slappé avant)
  { id: 'b15', color: 'coral', valeur: (s) => s.premiers, but: 1, jours: true, niveau: 1 },
];

// Les niveaux des badges, du plus facile au plus dur (Concept les range ainsi)
export const NIVEAUX = [1, 2, 3, 4];

// Mon rang de chasseur : il monte avec le nombre de badges gagnés (sur 15)
export const rang = (nbBadges) => (nbBadges >= 13 ? 4 : nbBadges >= 8 ? 3 : nbBadges >= 4 ? 2 : 1);

// extra (facultatif) : toutes = toute l'archive, boardsCrees = moodboards que j'ai créés,
// heures = { id: 'HH:MM' } gardées par le téléphone à l'envoi
export const statistiques = (captures, aujourdhui = new Date(), extra = {}) => {
  const { toutes = captures, boardsCrees = 0, heures = {} } = extra;
  const dates = captures.map((c) => lireDate(c.date));
  const jours = new Set(dates.map(cleJour));
  const split = { stickers: 0, enseignes: 0, graff: 0, wtf: 0, neons: 0 };
  captures.forEach((c) => {
    if (split[c.categorie] !== undefined) split[c.categorie]++;
  });

  // La semaine en cours, du lundi au dimanche
  const lundi = new Date(aujourdhui);
  lundi.setHours(0, 0, 0, 0);
  lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7));
  const semaine = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(lundi);
    d.setDate(lundi.getDate() + i);
    return { got: jours.has(cleJour(d)), today: cleJour(d) === cleJour(aujourdhui) };
  });

  const s = {
    total: captures.length,
    serie: serie(jours, aujourdhui),
    meilleure: meilleureSerie(dates),
    spots: new Set(captures.map((c) => c.lieu)).size,
    marolles: captures.filter((c) => normaliser(c.lieu).includes('marolles')).length,
    split,
    semaine,
    nuit: captures.filter((c) => {
      const h = heures[c.id];
      if (!h) return false;
      const n = Number(h.slice(0, 2));
      return n >= 22 || n < 5;
    }).length,
    hauts: captures.filter((c) => c.hauteur !== null && c.hauteur !== undefined && c.hauteur > 300).length,
    communes: new Set(captures.map((c) => commune(c.lat, c.lng)).filter(Boolean)).size,
    fidele: maxGroupe(captures.map((c) => normaliser(c.lieu).trim())),
    teintes: new Set(captures.map((c) => teinte(c.couleurs?.[0])).filter(Boolean)).size,
    weekend: maxGroupe(captures.map((c) => weekEnd(lireDate(c.date)))),
    boardsCrees,
    // un de mes slaps est le plus ancien de son lieu, dans toute l'archive
    premiers: captures.filter((m) => {
      const lieu = normaliser(m.lieu).trim();
      const avant = toutes.filter((x) => normaliser(x.lieu).trim() === lieu && x.id !== m.id);
      const tm = lireDate(m.date).getTime();
      return avant.every((x) => lireDate(x.date).getTime() > tm || (lireDate(x.date).getTime() === tm && x.id > m.id));
    }).length,
  };
  s.badges = BADGES.map((b) => {
    const v = b.valeur(s);
    return { ...b, got: v >= b.but, progress: Math.min(1, v / b.but), reste: Math.max(0, b.but - v) };
  });
  // Le prochain badge à portée : ceux qui se gagnent en prenant simplement des slaps
  // (« jours: true » = une autre condition : jours d'affilée, heure, hauteur, couleurs, moodboards...)
  s.prochain = s.badges.filter((b) => !b.got && !b.jours).sort((a, b) => a.reste - b.reste)[0] ?? null;
  return s;
};

// Les spots : les captures regroupées par lieu, avec position, triées par nombre
export const grouperSpots = (captures) => {
  const groupes = {};
  captures.forEach((c) => {
    if (c.lat === null || c.lng === null) return;
    const g = (groupes[c.lieu] = groupes[c.lieu] || { place: c.lieu, lat: c.lat, lng: c.lng, items: [] });
    g.items.push(c);
  });
  const liste = Object.values(groupes).sort((a, b) => b.items.length - a.items.length);
  liste.forEach((p) => {
    [p.x, p.y] = mapXY(p.lat, p.lng);
    const cnt = {};
    p.items.forEach((c) => (cnt[c.categorie] = (cnt[c.categorie] || 0) + 1));
    p.top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    // l'API renvoie les plus récentes d'abord
    p.last = p.items[0];
  });
  return liste;
};
