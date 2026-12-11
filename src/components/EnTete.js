import { Image, StyleSheet, Text, View } from 'react-native';
import { couleurs, espace, polices, tailles } from '../theme';
import logo from '../assets/logo.png';

// L'en-tête : le logo et le nombre de captures affichées.
// Le logo SLAP contient déjà le nom : pas de ligne de nom à côté.
const EnTete = ({ nombre }) => {
  return (
    <View style={styles.entete}>
      {/* Le lecteur d'écran lit le nom écrit dans le logo */}
      <Image source={logo} style={styles.logo} accessibilityRole="header" accessibilityLabel="SLAP" />
      <Text style={styles.compte}>{nombre} captures</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espace.m,
    paddingVertical: espace.l,
  },
  logo: {
    width: 56,
    height: 56,
  },
  compte: {
    color: couleurs.texteDoux,
    fontFamily: polices.texte,
    fontSize: tailles.texte,
  },
});

export default EnTete;
