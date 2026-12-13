// Les réglages gardés dans le téléphone (langue, mode, vibrations, moodboards) :
// une petite base clé → valeur (expo-sqlite/kv-store). Dans le navigateur : stockage.web.js.
import Storage from 'expo-sqlite/kv-store';

export const lire = (cle, defaut) => {
  try {
    const v = Storage.getItemSync(cle);
    return v === null ? defaut : JSON.parse(v);
  } catch (e) {
    return defaut;
  }
};

export const ecrire = (cle, valeur) => {
  try {
    Storage.setItemSync(cle, JSON.stringify(valeur));
  } catch (e) {
    // stockage indisponible : le réglage vaut pour cette session seulement
  }
};
