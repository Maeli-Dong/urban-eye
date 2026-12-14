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

// Les badges : une règle chacun, calculée sur l'archive
const BADGES = [
  { id: 'b1', color: 'orange', valeur: (s) => s.total, but: 1 },
  { id: 'b2', color: 'coral', valeur: (s) => s.meilleure, but: 7, jours: true },
  { id: 'b3', color: 'violet', valeur: (s) => s.split.neons, but: 5 },
  { id: 'b4', color: 'brun', valeur: (s) => s.split.stickers, but: 15 },
  { id: 'b5', color: 'bordeaux', valeur: (s) => s.marolles, but: 3 },
  { id: 'b6', color: 'ink', valeur: (s) => s.split.wtf, but: 100 },
];

export const statistiques = (captures, aujourdhui = new Date()) => {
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
  };
  s.badges = BADGES.map((b) => {
    const v = b.valeur(s);
    return { ...b, got: v >= b.but, progress: Math.min(1, v / b.but), reste: Math.max(0, b.but - v) };
  });
  // Le prochain badge à portée (en slaps, pas en jours)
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
