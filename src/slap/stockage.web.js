// Dans le navigateur, les réglages vont dans localStorage (comme le prototype).
export const lire = (cle, defaut) => {
  try {
    const v = localStorage.getItem(cle);
    return v === null ? defaut : JSON.parse(v);
  } catch (e) {
    return defaut;
  }
};

export const ecrire = (cle, valeur) => {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch (e) {
    // stockage bloqué : le réglage vaut pour cette session seulement
  }
};
