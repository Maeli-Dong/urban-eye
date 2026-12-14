import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { GasoekOne_400Regular } from '@expo-google-fonts/gasoek-one';
import {
  Archivo_200ExtraLight,
  Archivo_300Light,
  Archivo_400Regular,
  Archivo_500Medium,
  Archivo_600SemiBold,
  Archivo_700Bold,
  Archivo_800ExtraBold,
} from '@expo-google-fonts/archivo';
import { JetBrainsMono_400Regular, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { SlapProvider, useSlap } from '../src/slap/contexte';
import Fiche from '../src/components/Fiche';
import { Demarrage, Toast, Wipe } from '../src/components/Calques';

// L'écran de démarrage du téléphone (orange) reste affiché tant que les polices chargent
SplashScreen.preventAutoHideAsync();

// Le cadre de l'app : une pile (Stack) sans barre de titre, comme le prototype.
// Les onglets (tabs), l'appareil photo (nouvelle) et les crédits.
// Par-dessus tout : la fiche, le toast, la transition et le démarrage animé.
function Cadre() {
  const { c, mode, etat } = useSlap();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="nouvelle" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="credits" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="capture/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="collection/[id]" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
      <Fiche />
      <Wipe />
      <Toast />
      <Demarrage pret={etat !== 'chargement'} />
    </View>
  );
}

export default function Layout() {
  // Les polices de la charte : Gasoek One (titres), Archivo (texte), JetBrains Mono (données)
  const [policesChargees, erreurPolices] = useFonts({
    GasoekOne_400Regular,
    Archivo_200ExtraLight,
    Archivo_300Light,
    Archivo_400Regular,
    Archivo_500Medium,
    Archivo_600SemiBold,
    Archivo_700Bold,
    Archivo_800ExtraBold,
    JetBrainsMono_400Regular,
    JetBrainsMono_700Bold,
  });

  useEffect(() => {
    if (policesChargees || erreurPolices) {
      SplashScreen.hideAsync();
    }
  }, [policesChargees, erreurPolices]);

  if (!policesChargees && !erreurPolices) {
    return null;
  }

  return (
    <SlapProvider>
      <Cadre />
    </SlapProvider>
  );
}
