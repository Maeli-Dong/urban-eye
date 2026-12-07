import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { lireLieu, lirePosition } from '../src/position';
import { couleurs, espace, polices, rayon, tailles } from '../src/theme';

// L'écran « Nouvelle capture » : son adresse est /nouvelle.
// Aujourd'hui : la photo et la position. Rien ne part vers le serveur.
export default function NouvelleCapture() {
  // L'autorisation de l'appareil photo : null tant que le téléphone n'a pas répondu
  const [permission, demander] = useCameraPermissions();

  // Une référence vers l'appareil photo, pour lui demander une photo
  const appareil = useRef(null);

  // L'appareil est-il prêt à prendre une photo ?
  const [pret, setPret] = useState(false);

  // BONUS : l'objectif utilisé, 'back' (derrière) ou 'front' (devant)
  const [objectif, setObjectif] = useState('back');

  // La photo prise : null tant qu'il n'y en a pas, puis { uri }
  const [photo, setPhoto] = useState(null);

  // La position : null, puis { lat, lng }
  const [position, setPosition] = useState(null);

  // BONUS : le nom de la rue, null tant qu'il n'est pas trouvé
  const [lieu, setLieu] = useState(null);

  // Où en est la position : 'attente', 'recherche', 'ok', 'refusee' ou 'erreur'
  const [etatPosition, setEtatPosition] = useState('attente');

  // Relever la position, par position.js
  const relever = async () => {
    setEtatPosition('recherche');
    setLieu(null);
    try {
      const trouvee = await lirePosition();
      if (trouvee === null) {
        setEtatPosition('refusee');
        return;
      }
      setPosition(trouvee);
      setEtatPosition('ok');
      // BONUS : l'adresse, une fois les coordonnées affichées
      setLieu(await lireLieu(trouvee));
    } catch (erreur) {
      // Le détail, dans le terminal d'Expo : pour vous, pas pour l'utilisateur
      console.log('Position :', erreur.message);
      setEtatPosition('erreur');
    }
  };

  // Prendre la photo, puis relever la position pendant que l'aperçu s'affiche
  const prendre = async () => {
    const resultat = await appareil.current.takePictureAsync({ quality: 0.6 });
    setPhoto({ uri: resultat.uri });
    relever();
  };

  // BONUS : choisir une photo déjà dans le téléphone (pas d'autorisation à demander :
  // le téléphone ne montre à l'application que la photo choisie)
  const choisir = async () => {
    const resultat = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (resultat.canceled) {
      return;
    }
    setPhoto({ uri: resultat.assets[0].uri });
    relever();
  };

  // BONUS : passer de l'objectif de derrière à celui de devant, et inversement
  const retourner = () => {
    setPret(false);
    setObjectif(avant => (avant === 'back' ? 'front' : 'back'));
  };

  // Tout effacer et revenir à l'appareil photo
  const reprendre = () => {
    setPhoto(null);
    setPosition(null);
    setLieu(null);
    setEtatPosition('attente');
    setPret(false);
  };

  // 1. Le téléphone n'a pas encore répondu : un écran vide, sans clignotement
  if (permission === null) {
    return <View style={styles.ecran} />;
  }

  // 2. Pas (encore) d'autorisation : on explique AVANT de demander
  if (!permission.granted) {
    return (
      <View style={[styles.ecran, styles.centre]}>
        <Text style={styles.titre}>L'appareil photo</Text>
        <Text style={styles.message}>
          Urban Eye a besoin de l'appareil photo pour photographier ce que vous repérez en ville.
        </Text>
        {permission.canAskAgain ? (
          // 2a. Le téléphone peut encore poser la question
          <Pressable onPress={demander} style={styles.bouton}>
            <Text style={styles.texteBouton}>Autoriser l'appareil photo</Text>
          </Pressable>
        ) : (
          // 2b. Refusé pour de bon : seul l'utilisateur peut revenir en arrière, dans les réglages
          <>
            <Text style={styles.message}>Vous l'avez refusé : autorisez-le dans les réglages du téléphone.</Text>
            <Pressable onPress={() => Linking.openSettings()} style={styles.bouton}>
              <Text style={styles.texteBouton}>Ouvrir les réglages</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  // 3. Autorisé, pas encore de photo : l'appareil photo, et les boutons par-dessus
  if (photo === null) {
    return (
      <View style={styles.appareil}>
        <CameraView
          ref={appareil}
          style={StyleSheet.absoluteFill}
          facing={objectif}
          onCameraReady={() => setPret(true)}
        />
        {/* CameraView n'accepte pas d'enfants : les boutons sont posés par-dessus */}
        <View style={styles.commandes}>
          {/* BONUS : une photo de la photothèque */}
          <Pressable onPress={choisir} style={styles.boutonAppareil} accessibilityLabel="Choisir dans la photothèque">
            <Text style={styles.texteAppareil}>Photothèque</Text>
          </Pressable>
          <Pressable
            onPress={prendre}
            disabled={!pret}
            style={[styles.declencheur, !pret && styles.inactif]}
            accessibilityLabel="Prendre la photo"
          />
          {/* BONUS : retourner l'appareil */}
          <Pressable onPress={retourner} style={styles.boutonAppareil} accessibilityLabel="Retourner l'appareil photo">
            <Text style={styles.texteAppareil}>Retourner</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // 4. La photo est prise : l'aperçu et la position
  return (
    <ScrollView style={styles.ecran} contentContainerStyle={styles.contenu}>
      <Image source={photo} style={styles.apercu} />

      <View style={styles.position}>
        {etatPosition === 'recherche' && (
          <View style={styles.ligne}>
            <ActivityIndicator color={couleurs.accent} />
            <Text style={styles.message}>Recherche de la position...</Text>
          </View>
        )}
        {etatPosition === 'ok' && (
          <>
            {/* BONUS : le nom de la rue, s'il est trouvé */}
            {lieu !== null && <Text style={styles.lieu}>{lieu}</Text>}
            <Text style={styles.coordonnees}>
              Latitude {position.lat.toFixed(5)}{'\n'}Longitude {position.lng.toFixed(5)}
            </Text>
          </>
        )}
        {etatPosition === 'refusee' && (
          <>
            <Text style={styles.message}>Position non relevée : vous avez refusé l'accès à la position.</Text>
            <Pressable onPress={() => Linking.openSettings()} style={styles.boutonDiscret}>
              <Text style={styles.texteDiscret}>Ouvrir les réglages</Text>
            </Pressable>
          </>
        )}
        {etatPosition === 'erreur' && (
          <>
            <Text style={styles.message}>Position introuvable : la localisation est-elle activée ?</Text>
            <Pressable onPress={relever} style={styles.boutonDiscret}>
              <Text style={styles.texteDiscret}>Réessayer</Text>
            </Pressable>
          </>
        )}
      </View>

      <Pressable onPress={reprendre} style={styles.bouton}>
        <Text style={styles.texteBouton}>Reprendre</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  centre: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: espace.m,
    padding: espace.l,
  },
  contenu: {
    gap: espace.m,
    padding: espace.m,
  },
  titre: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: tailles.titre,
  },
  message: {
    color: couleurs.texteDoux,
    fontFamily: polices.texte,
    fontSize: tailles.texte,
    textAlign: 'center',
  },
  bouton: {
    alignSelf: 'center',
    paddingVertical: espace.s,
    paddingHorizontal: espace.m,
    borderRadius: 999,
    backgroundColor: couleurs.accent,
  },
  texteBouton: {
    color: couleurs.surface,
    fontFamily: polices.texteGras,
    fontSize: tailles.texte,
  },
  boutonDiscret: {
    alignSelf: 'center',
    padding: espace.s,
  },
  texteDiscret: {
    color: couleurs.accent,
    fontFamily: polices.texteGras,
    fontSize: tailles.texte,
  },
  appareil: {
    flex: 1,
    backgroundColor: couleurs.texte,
  },
  // BONUS : la rangée du bas, Photothèque, déclencheur, Retourner
  commandes: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: espace.l * 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  declencheur: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 6,
    borderColor: couleurs.surface,
    backgroundColor: couleurs.accent,
  },
  inactif: {
    opacity: 0.4,
  },
  boutonAppareil: {
    paddingVertical: espace.s,
    paddingHorizontal: espace.m,
    borderRadius: 999,
    backgroundColor: couleurs.surface,
  },
  texteAppareil: {
    color: couleurs.texte,
    fontFamily: polices.texteGras,
    fontSize: tailles.texte,
  },
  apercu: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: rayon,
  },
  position: {
    gap: espace.s,
    padding: espace.m,
    borderRadius: rayon,
    backgroundColor: couleurs.surface,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espace.s,
  },
  lieu: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: tailles.titre,
    textAlign: 'center',
  },
  coordonnees: {
    color: couleurs.texte,
    fontFamily: polices.texteGras,
    fontSize: tailles.texte,
    textAlign: 'center',
  },
});
