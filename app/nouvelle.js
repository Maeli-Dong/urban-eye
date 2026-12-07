import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { envoyerCapture } from '../src/api';
import { lireLieu, lirePosition } from '../src/position';
import { categories, couleurs, espace, polices, rayon, tailles } from '../src/theme';

// L'écran « Nouvelle capture » : son adresse est /nouvelle.
// La photo, la position, le formulaire, et l'envoi vers votre serveur.
export default function NouvelleCapture() {
  // L'autorisation de l'appareil photo : null tant que le téléphone n'a pas répondu
  const [permission, demander] = useCameraPermissions();

  // Une référence vers l'appareil photo, pour lui demander une photo
  const appareil = useRef(null);

  // L'appareil est-il prêt à prendre une photo ?
  const [pret, setPret] = useState(false);

  // BONUS (AMM 18) : l'objectif utilisé, 'back' (derrière) ou 'front' (devant)
  const [objectif, setObjectif] = useState('back');

  // La photo prise : null tant qu'il n'y en a pas, puis { uri, base64 }
  const [photo, setPhoto] = useState(null);

  // La position : null, puis { lat, lng }
  const [position, setPosition] = useState(null);

  // Où en est la position : 'attente', 'recherche', 'ok', 'refusee' ou 'erreur'
  const [etatPosition, setEtatPosition] = useState('attente');

  // Le formulaire : chaque champ a son état, et le champ affiche cet état
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState(null);
  const [lieu, setLieu] = useState('');

  // Peut-on envoyer ? Un titre, une catégorie, et la position n'est plus en recherche
  const complet = titre.trim() !== '' && categorie !== null && etatPosition !== 'recherche';

  // Où en est l'envoi : 'attente', 'envoi' ou 'erreur' ; et le message d'erreur
  const [etatEnvoi, setEtatEnvoi] = useState('attente');
  const [message, setMessage] = useState('');

  // Relever la position, par position.js
  const relever = async () => {
    setEtatPosition('recherche');
    try {
      const trouvee = await lirePosition();
      if (trouvee === null) {
        setEtatPosition('refusee');
        return;
      }
      setPosition(trouvee);
      setEtatPosition('ok');
      // BONUS : le nom de la rue remplit le champ « lieu », s'il est encore vide
      const rue = await lireLieu(trouvee);
      if (rue !== null) {
        setLieu(actuel => (actuel === '' ? rue : actuel));
      }
    } catch (erreur) {
      // Le détail, dans le terminal d'Expo : pour vous, pas pour l'utilisateur
      console.log('Position :', erreur.message);
      setEtatPosition('erreur');
    }
  };

  // Prendre la photo, puis relever la position pendant que l'aperçu s'affiche
  const prendre = async () => {
    // base64 : la photo en texte, pour voyager dans le JSON
    const resultat = await appareil.current.takePictureAsync({ quality: 0.5, base64: true });
    setPhoto({ uri: resultat.uri, base64: resultat.base64 });
    relever();
  };

  // BONUS (AMM 18) : choisir une photo déjà dans le téléphone (pas d'autorisation à demander :
  // le téléphone ne montre à l'application que la photo choisie). En base64, comme l'appareil.
  const choisir = async () => {
    const resultat = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5, base64: true });
    if (resultat.canceled) {
      return;
    }
    setPhoto({ uri: resultat.assets[0].uri, base64: resultat.assets[0].base64 });
    relever();
  };

  // BONUS (AMM 18) : passer de l'objectif de derrière à celui de devant, et inversement
  const retourner = () => {
    setPret(false);
    setObjectif(avant => (avant === 'back' ? 'front' : 'back'));
  };

  // Envoyer la capture, par api.js. Réussi : retour à la grille.
  // Raté : un message, et le formulaire reste rempli pour réessayer.
  const envoyer = async () => {
    setEtatEnvoi('envoi');
    try {
      await envoyerCapture({ titre: titre.trim(), categorie, lieu: lieu.trim(), photo, position });
      router.back();
    } catch (erreur) {
      console.log('Envoi :', erreur.message);
      setMessage(erreur.message);
      setEtatEnvoi('erreur');
    }
  };

  // Effacer la photo et la position, et revenir à l'appareil photo.
  // Le formulaire, lui, reste rempli.
  const reprendre = () => {
    setPhoto(null);
    setPosition(null);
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
          {/* BONUS (AMM 18) : une photo de la photothèque */}
          <Pressable onPress={choisir} style={styles.boutonAppareil} accessibilityLabel="Choisir dans la photothèque">
            <Text style={styles.texteAppareil}>Photothèque</Text>
          </Pressable>
          <Pressable
            onPress={prendre}
            disabled={!pret}
            style={[styles.declencheur, !pret && styles.inactif]}
            accessibilityLabel="Prendre la photo"
          />
          {/* BONUS (AMM 18) : retourner l'appareil */}
          <Pressable onPress={retourner} style={styles.boutonAppareil} accessibilityLabel="Retourner l'appareil photo">
            <Text style={styles.texteAppareil}>Retourner</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // 4. La photo est prise : l'aperçu, la position et le formulaire
  return (
    <ScrollView
      style={styles.ecran}
      contentContainerStyle={styles.contenu}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Image source={photo} style={styles.apercu} />

      <View style={styles.position}>
        {etatPosition === 'recherche' && (
          <View style={styles.ligne}>
            <ActivityIndicator color={couleurs.accent} />
            <Text style={styles.message}>Recherche de la position...</Text>
          </View>
        )}
        {etatPosition === 'ok' && (
          <Text style={styles.coordonnees}>
            Latitude {position.lat.toFixed(5)}{'\n'}Longitude {position.lng.toFixed(5)}
          </Text>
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

      <View style={styles.formulaire}>
        <Text style={styles.etiquette}>Titre</Text>
        <TextInput
          value={titre}
          onChangeText={setTitre}
          placeholder="Ce que vous avez repéré"
          placeholderTextColor={couleurs.texteDoux}
          maxLength={200}
          style={styles.champ}
        />

        <Text style={styles.etiquette}>Catégorie</Text>
        <View style={styles.categories}>
          {Object.keys(categories).map(cle => {
            const choisie = cle === categorie;
            const c = categories[cle];
            return (
              <Pressable
                key={cle}
                onPress={() => setCategorie(cle)}
                style={[styles.categorie, choisie && { backgroundColor: c.couleur, borderColor: c.couleur }]}
              >
                <Text style={[styles.texteCategorie, choisie && { color: c.encre }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.etiquette}>Lieu (facultatif)</Text>
        <TextInput
          value={lieu}
          onChangeText={setLieu}
          placeholder="Rue Haute, Bruxelles"
          placeholderTextColor={couleurs.texteDoux}
          maxLength={200}
          style={styles.champ}
        />
      </View>

      {etatEnvoi === 'erreur' && (
        <Text style={styles.erreur}>La capture n'est pas partie : {message}</Text>
      )}

      {/* Désactivé pendant l'envoi : deux touchers ne font pas deux captures */}
      <Pressable
        onPress={envoyer}
        disabled={!complet || etatEnvoi === 'envoi'}
        style={[styles.bouton, (!complet || etatEnvoi === 'envoi') && styles.inactif]}
      >
        {etatEnvoi === 'envoi'
          ? <ActivityIndicator color={couleurs.surface} />
          : <Text style={styles.texteBouton}>Envoyer</Text>}
      </Pressable>

      <Pressable onPress={reprendre} style={styles.boutonDiscret}>
        <Text style={styles.texteDiscret}>Reprendre la photo</Text>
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
  // BONUS (AMM 18) : la rangée du bas, Photothèque, déclencheur, Retourner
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
  formulaire: {
    gap: espace.s,
    padding: espace.m,
    borderRadius: rayon,
    backgroundColor: couleurs.surface,
  },
  etiquette: {
    color: couleurs.texte,
    fontFamily: polices.texteGras,
    fontSize: tailles.petit,
  },
  champ: {
    marginBottom: espace.s,
    paddingVertical: espace.s,
    paddingHorizontal: espace.m,
    borderWidth: 1,
    borderColor: couleurs.texteDoux,
    borderRadius: rayon,
    color: couleurs.texte,
    fontFamily: polices.texte,
    fontSize: tailles.texte,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espace.s,
    marginBottom: espace.s,
  },
  categorie: {
    paddingVertical: espace.s,
    paddingHorizontal: espace.m,
    borderWidth: 1,
    borderColor: couleurs.texte,
    borderRadius: 999,
  },
  texteCategorie: {
    color: couleurs.texte,
    fontFamily: polices.texteGras,
    fontSize: tailles.petit,
  },
  erreur: {
    color: couleurs.texte,
    fontFamily: polices.texteGras,
    fontSize: tailles.texte,
    textAlign: 'center',
  },
  coordonnees: {
    color: couleurs.texte,
    fontFamily: polices.texteGras,
    fontSize: tailles.texte,
    textAlign: 'center',
  },
});
