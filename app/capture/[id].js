import { useEffect, useState } from 'react';
import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { lireCapture, supprimerCapture } from '../../src/api';
import { couleurs, espace, polices, tailles } from '../../src/theme';
import Fiche from '../../src/components/Fiche';

// L'écran d'une capture. Son adresse : /capture/<id>
// On ne reçoit que l'id ; api.js retrouve la capture.
export default function EcranCapture() {
  const { id } = useLocalSearchParams();

  // undefined : pas encore de réponse ; null : aucune capture avec cet id
  const [capture, setCapture] = useState(undefined);

  // À l'ouverture de l'écran, et si l'id change
  useEffect(() => {
    lireCapture(id)
      .then(setCapture)
      .catch(() => setCapture(null));
  }, [id]);

  // BONUS : supprimer la capture, après confirmation. Réussi : retour à la grille.
  const supprimer = () => {
    Alert.alert('Supprimer cette capture ?', 'La photo est effacée du serveur.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await supprimerCapture(id);
            router.back();
          } catch (erreur) {
            Alert.alert('Suppression impossible', erreur.message);
          }
        },
      },
    ]);
  };

  // 1. En attendant la réponse
  if (capture === undefined) {
    return (
      <View style={styles.ecran}>
        <Stack.Screen options={{ title: '' }} />
        <ActivityIndicator size="large" color={couleurs.accent} />
      </View>
    );
  }

  // 2. Aucune capture avec cet id : /capture/999
  if (capture === null) {
    return (
      <View style={styles.ecran}>
        <Stack.Screen options={{ title: 'Introuvable' }} />
        <Text style={styles.titre}>Capture introuvable</Text>
        <Text style={styles.texte}>Aucune capture ne porte le numéro {id}.</Text>
        <Link href="/" style={styles.lien}>Retour à la grille</Link>
      </View>
    );
  }

  // 3. La capture est là
  return (
    <>
      <Stack.Screen
        options={{
          title: capture.titre,
          // BONUS : le bouton « Supprimer », à droite dans la barre
          headerRight: () => (
            <Pressable onPress={supprimer} accessibilityLabel="Supprimer cette capture">
              <Text style={styles.supprimer}>Supprimer</Text>
            </Pressable>
          ),
        }}
      />
      <Fiche capture={capture} />
    </>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    gap: espace.m,
    padding: espace.m,
    backgroundColor: couleurs.fond,
  },
  titre: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: tailles.grand,
  },
  texte: {
    color: couleurs.texteDoux,
    fontFamily: polices.texte,
    fontSize: tailles.texte,
  },
  lien: {
    color: couleurs.accent,
    fontFamily: polices.texteGras,
    fontSize: tailles.texte,
  },
  // BONUS : le bouton « Supprimer » de la barre
  supprimer: {
    color: couleurs.accent,
    fontFamily: polices.texteGras,
    fontSize: tailles.texte,
  },
});
