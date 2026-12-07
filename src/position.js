// Urban Eye : la position du téléphone.
// Même idée qu'api.js : l'écran ne sait pas COMMENT on obtient la position,
// il appelle lirePosition() et reçoit { lat, lng }.
import * as Location from 'expo-location';

// Rend { lat, lng }, ou null si l'utilisateur refuse l'accès à la position.
// Une panne (localisation coupée, pas de signal) lève une erreur : l'écran la rattrape.
export const lirePosition = async () => {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) {
    return null;
  }
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return {
    lat: position.coords.latitude,
    lng: position.coords.longitude,
  };
};

// BONUS : le nom de la rue, à partir de la position.
// Rend « Rue Haute 12, Bruxelles », ou null si le téléphone ne trouve pas d'adresse.
// reverseGeocodeAsync n'existe que sur iPhone et Android : dans le navigateur, null.
export const lireLieu = async ({ lat, lng }) => {
  try {
    const adresses = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    const a = adresses[0];
    if (!a || !a.street) {
      return null;
    }
    const rue = a.streetNumber ? `${a.street} ${a.streetNumber}` : a.street;
    return a.city ? `${rue}, ${a.city}` : rue;
  } catch (erreur) {
    console.log('Adresse :', erreur.message);
    return null;
  }
};
