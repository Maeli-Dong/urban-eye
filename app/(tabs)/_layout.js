import { Tabs } from 'expo-router/tabs';
import Nav from '../../src/components/Nav';

// Les quatre vues du prototype : Galerie (l'accueil), Concept, Spots, Profil.
// La barre du bas est celle de SLAP (Nav), avec le bouton Shoot au milieu.
export default function LayoutOnglets() {
  return (
    <Tabs tabBar={(props) => <Nav {...props} />} screenOptions={{ headerShown: false, animation: 'none' }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="concept" />
      <Tabs.Screen name="spots" />
      <Tabs.Screen name="profil" />
    </Tabs>
  );
}
