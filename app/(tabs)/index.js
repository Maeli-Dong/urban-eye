import { useCallback, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Link, useFocusEffect } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { lireCaptures, lirePage } from '../../src/api';
import { couleurs, espace, polices, tailles } from '../../src/theme';
import Carte from '../../src/components/Carte';
import EnTete from '../../src/components/EnTete';
import Filtres from '../../src/components/Filtres';

export default function Grille() {
  // La catégorie choisie dans la barre des filtres : 'tout' au départ
  const [filtre, setFiltre] = useState('tout');

  // Les captures reçues du serveur : aucune au départ
  const [captures, setCaptures] = useState([]);

  // Où en est la demande : 'chargement', 'erreur' ou 'pret'
  const [etat, setEtat] = useState('chargement');

  // Demander les captures au serveur, par api.js.
  // Sans roue : au retour sur la grille, elle reste affichée pendant qu'on demande la liste à jour.
  const charger = async () => {
    try {
      setCaptures(await lireCaptures());
      setEtat('pret');
    } catch (erreur) {
      // Le détail de l'erreur, dans le terminal d'Expo : pour vous, pas pour l'utilisateur
      console.log('Erreur :', erreur.message);
      setEtat('erreur');
    }
  };

  // Réessayer après une erreur : la roue, puis la demande
  const reessayer = () => {
    setEtat('chargement');
    charger();
  };

  // Bonus 1 : tirer la liste vers le bas pour la recharger
  const [rafraichit, setRafraichit] = useState(false);
  const rafraichir = async () => {
    setRafraichit(true);
    try {
      setCaptures(await lireCaptures());
      setPage(1);
      setDerniere(false);
    } catch (erreur) {
      console.log('Erreur :', erreur.message);
    }
    setRafraichit(false);
  };

  // Bonus 2 : en bas de la liste, la page suivante
  const [page, setPage] = useState(1);
  const [derniere, setDerniere] = useState(false);
  const suivante = async () => {
    if (derniere || rafraichit) {
      return;
    }
    try {
      const resultat = await lirePage(page + 1);
      setCaptures(avant => [...avant, ...resultat.captures]);
      setPage(page + 1);
      setDerniere(resultat.derniere);
    } catch (erreur) {
      console.log('Erreur :', erreur.message);
    }
  };

  // Chaque fois que la grille revient à l'écran : à l'ouverture,
  // et au retour de « Nouvelle capture ». useEffect ne le ferait qu'une fois.
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [])
  );

  // Les captures à afficher : toutes, ou celles de la catégorie choisie
  const visibles = filtre === 'tout'
    ? captures
    : captures.filter(capture => capture.categorie === filtre);

  // 1. En attendant la réponse
  if (etat === 'chargement') {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={couleurs.accent} />
        <Text style={styles.message}>Chargement des captures...</Text>
      </View>
    );
  }

  // 2. Le serveur n'a pas répondu : un message et un bouton, jamais un écran blanc
  if (etat === 'erreur') {
    return (
      <View style={styles.centre}>
        <Text style={styles.message}>Impossible de charger les captures.</Text>
        <Pressable onPress={reessayer} style={styles.bouton}>
          <Text style={styles.texteBouton}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  // 3. Les captures sont là
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.ecran}>
        <FlatList
          data={visibles}
          keyExtractor={capture => String(capture.id)}
          numColumns={2}
          columnWrapperStyle={styles.ligne}
          contentContainerStyle={styles.contenu}
          ListHeaderComponent={
            <>
              <EnTete nombre={visibles.length} />
              <Filtres actif={filtre} onChoisir={setFiltre} captures={captures} />
            </>
          }
          ListEmptyComponent={
            <Text style={styles.message}>Aucune capture dans cette catégorie.</Text>
          }
          renderItem={({ item }) => <Carte capture={item} />}
          refreshing={rafraichit}
          onRefresh={rafraichir}
          onEndReached={suivante}
          onEndReachedThreshold={0.5}
        />
        {/* Le bouton « + » : il flotte au-dessus de la grille et mène à /nouvelle */}
        <Link href="/nouvelle" asChild>
          <Pressable style={styles.plus} accessibilityLabel="Nouvelle capture">
            <Text style={styles.textePlus}>+</Text>
          </Pressable>
        </Link>
        <StatusBar style="light" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  contenu: {
    gap: espace.m,
    paddingHorizontal: espace.m,
    paddingBottom: espace.l,
  },
  ligne: {
    justifyContent: 'space-between',
  },
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espace.m,
    padding: espace.l,
    backgroundColor: couleurs.fond,
  },
  message: {
    color: couleurs.texteDoux,
    fontFamily: polices.texte,
    fontSize: tailles.texte,
    textAlign: 'center',
  },
  bouton: {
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
  plus: {
    position: 'absolute',
    right: espace.l,
    bottom: espace.l,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.accent,
  },
  textePlus: {
    color: couleurs.surface,
    fontFamily: polices.texteGras,
    fontSize: tailles.grand,
    lineHeight: tailles.grand + 4,
  },
});
