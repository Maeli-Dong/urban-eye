import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, GasoekOne_400Regular } from '@expo-google-fonts/gasoek-one';
import { Archivo_400Regular, Archivo_700Bold } from '@expo-google-fonts/archivo';
import { couleurs, polices } from '../src/theme';

// L'écran de démarrage reste affiché tant que les polices chargent
SplashScreen.preventAutoHideAsync();

// Le cadre de tous les écrans : une pile (Stack).
// screenOptions règle la barre de navigation de TOUS les écrans,
// avec les valeurs de theme.js : aucune couleur en dur ici non plus.
export default function Layout() {
  // Les polices de la charte SLAP (page 15) : leurs noms ici sont ceux que theme.js utilise
  const [policesChargees, erreurPolices] = useFonts({
    GasoekOne_400Regular,
    Archivo_400Regular,
    Archivo_700Bold,
  });

  // Polices prêtes (ou impossibles à charger) : on retire l'écran de démarrage
  useEffect(() => {
    if (policesChargees || erreurPolices) {
      SplashScreen.hideAsync();
    }
  }, [policesChargees, erreurPolices]);

  // Rien à l'écran tant que les polices ne sont pas là
  if (!policesChargees && !erreurPolices) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: couleurs.fond },
        headerTintColor: couleurs.texte,
        headerTitleStyle: { fontFamily: polices.titre },
        headerShadowVisible: false,
        headerBackTitle: 'Captures',
        contentStyle: { backgroundColor: couleurs.fond },
      }}
    >
      {/* La grille est dans le groupe d'onglets et a déjà son en-tête (EnTete) : pas de barre au-dessus */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      {/* L'écran de la nouvelle capture : son titre dans la barre */}
      <Stack.Screen name="nouvelle" options={{ title: 'Nouvelle capture' }} />
    </Stack>
  );
}
