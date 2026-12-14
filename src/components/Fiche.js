// #sheet : la fiche détail d'une capture (le « ticket » du prototype).
// Elle monte du bas en se redressant, sur un fond assombri.
// En plus du prototype : « Y aller » ouvre vraiment la carte du téléphone,
// et on peut supprimer la capture (DELETE vers api.php, avec confirmation).
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, Image, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { supprimerCapture } from '../api';
import { useSlap } from '../slap/contexte';
import { estAMoi, lireDate, reference } from '../slap/donnees';
import { CATS, mesures, polices } from '../theme';
import Forme from './Forme';
import { Bouton, ICONES, Icone, Mono } from './ui';

// La famille → le moodboard où « + Moodboard » range la capture

export function Meta({ lignes }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
      {lignes.map(([dt, dd]) => (
        <View key={dt} style={{ width: '48.5%', flexGrow: 1, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.22)' }}>
          <Mono style={{ fontSize: 9, color: 'rgba(255,255,255,0.7)' }}>{dt}</Mono>
          <Text style={{ fontFamily: polices.mono, fontSize: 11, letterSpacing: 0.2, color: '#fff' }}>{dd}</Text>
        </View>
      ))}
    </View>
  );
}

export function EtiquetteFamille({ cat, t }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Forme cat={cat} size={18} />
      <Text style={{ fontFamily: polices.body800, fontSize: 13, textTransform: 'uppercase', color: '#fff' }}>{t('cat.' + cat)}</Text>
    </View>
  );
}

export default function Fiche() {
  const { fiche, fermerFiche, t, locale, toast, buzz, retirer, boards, nomBoard, ajouterBoard, retirerDuBoard, creerBoard, avatarId, choisirAvatar } = useSlap();
  const { bottom } = useSafeAreaInsets();
  const H = Dimensions.get('window').height;
  const p = useRef(new Animated.Value(0)).current;
  // la capture reste affichée pendant que la fiche redescend
  const [item, setItem] = useState(null);
  const [suppression, setSuppression] = useState(false);
  // Le choix du moodboard : la liste s'ouvre sous les boutons
  const [choixBoard, setChoixBoard] = useState(false);
  const [nouveauNom, setNouveauNom] = useState('');

  useEffect(() => {
    if (fiche) {
      setItem(fiche);
      setChoixBoard(false);
      setNouveauNom('');
      p.setValue(0);
      Animated.spring(p, { toValue: 1, friction: 7, tension: 45, useNativeDriver: true }).start();
    } else if (item) {
      Animated.timing(p, { toValue: 0, duration: 260, useNativeDriver: true }).start(() => setItem(null));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fiche]);

  if (!item) return null;
  const cat = CATS[item.categorie] ?? CATS.stickers;
  const d = lireDate(item.date);
  const gps = item.lat !== null && item.lng !== null ? `${item.lat.toFixed(4)}, ${item.lng.toFixed(4)}` : t('m.noGps');

  const allerLa = () => {
    if (item.lat === null || item.lng === null) {
      toast(t('toast.noGps'));
      return;
    }
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`);
  };

  // + Moodboard : dans un de mes moodboards, ou dans un nouveau que je nomme
  const ajouterA = (b) => {
    // déjà dedans : le toucher l'en retire
    if (b.ids.includes(item.id)) {
      retirerDuBoard(b.id, item.id);
      buzz();
      toast(t('toast.boardOut', { b: nomBoard(b) }));
      return;
    }
    const ok = ajouterBoard(b.id, item.id);
    buzz();
    toast(t(ok ? 'toast.board' : 'toast.boardAlready', { b: nomBoard(b) }));
    if (ok) setChoixBoard(false);
  };
  const creer = () => {
    const nom = nouveauNom.trim();
    if (nom === '') return;
    creerBoard(nom, item.id);
    buzz(true);
    toast(t('toast.board', { b: nom }));
    setNouveauNom('');
    setChoixBoard(false);
  };
  const mettreEnProfil = () => {
    choisirAvatar(item.id);
    buzz();
    toast(t('toast.avatar'));
  };

  const supprimer = () => {
    Alert.alert(t('sheet.delete'), t('sheet.confirm', { t: item.titre }), [
      { text: t('sheet.cancel'), style: 'cancel' },
      {
        text: t('sheet.delete'),
        style: 'destructive',
        onPress: async () => {
          setSuppression(true);
          try {
            await supprimerCapture(item.id);
            retirer(item.id);
            fermerFiche();
            toast(t('toast.deleted'));
          } catch (erreur) {
            Alert.alert(t('sheet.delete'), erreur.message);
          } finally {
            setSuppression(false);
          }
        },
      },
    ]);
  };

  return (
    <Modal transparent visible animationType="none" onRequestClose={fermerFiche} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.65)', opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={fermerFiche} accessibilityLabel={t('aria.close')} />
      </Animated.View>
      <View style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
        <Animated.View
          accessibilityViewIsModal
          style={{
            marginHorizontal: 8,
            marginBottom: bottom + 8,
            maxHeight: H * 0.92,
            borderRadius: mesures.r,
            backgroundColor: cat.color,
            overflow: 'hidden',
            transform: [
              { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [H, 0] }) },
              { rotate: p.interpolate({ inputRange: [0, 1], outputRange: ['4deg', '0deg'] }) },
            ],
          }}
        >
          <ScrollView contentContainerStyle={{ padding: 10, gap: 4 }} bounces={false}>
            <View style={{ height: H * 0.44, borderRadius: 22, overflow: 'hidden', backgroundColor: '#000' }}>
              <Image source={item.image} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel={item.titre} />
            </View>
            <View style={{ paddingTop: 14, paddingHorizontal: 10, paddingBottom: 8, gap: 6 }}>
              <Mono style={{ color: 'rgba(255,255,255,0.7)' }}>
                {reference(item)} — {item.auteur}
              </Mono>
              <EtiquetteFamille cat={item.categorie} t={t} />
              <Text accessibilityRole="header" style={{ fontFamily: polices.display, fontSize: 38, lineHeight: 38, color: '#fff', marginTop: 4, marginBottom: 8 }}>
                {item.titre}
              </Text>
              <Meta
                lignes={[
                  [t('m.place'), item.lieu],
                  ['GPS', gps],
                  [t('m.date'), d.toLocaleDateString(locale)],
                  [t('m.by'), item.auteur],
                  [t('m.height'), item.hauteur === null || item.hauteur === undefined ? '—' : item.hauteur + ' cm'],
                ]}
              />
              {/* les couleurs de la photo, relevées par le serveur (images.php) */}
              {item.couleurs?.length > 0 && (
                <View style={{ gap: 6, marginBottom: 10 }}>
                  <Mono style={{ fontSize: 9, color: 'rgba(255,255,255,0.7)' }}>{t('sheet.colors')}</Mono>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {item.couleurs.map((hex) => (
                      <View key={hex} style={{ flex: 1, gap: 4 }} accessible accessibilityLabel={hex}>
                        <View style={{ height: 46, borderRadius: 12, backgroundColor: hex, borderWidth: 2, borderColor: 'rgba(255,255,255,0.85)' }} />
                        <Mono style={{ fontSize: 8, color: 'rgba(255,255,255,0.8)', textAlign: 'center' }}>{hex}</Mono>
                      </View>
                    ))}
                  </View>
                </View>
              )}
              <Pressable
                accessibilityRole="link"
                onPress={() => {
                  fermerFiche();
                  router.push(`/capture/${item.id}`);
                }}
              >
                <Mono style={{ color: '#fff', textDecorationLine: 'underline' }}>{t('cap.open')}</Mono>
              </Pressable>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                <Bouton label="+ Moodboard" clair onPress={() => setChoixBoard((v) => !v)} style={{ flex: 1.3 }} />
                <Bouton label={t('sheet.go')} ghost clair onPress={allerLa} style={{ flex: 1 }} />
              </View>
              {choixBoard && (
                <View style={{ marginTop: 10, padding: 12, borderRadius: 20, backgroundColor: '#fff', gap: 4 }}>
                  <Mono style={{ fontSize: 9, color: '#000', marginBottom: 4 }}>{t('board.choose')}</Mono>
                  {boards.map((b) => {
                    const deja = b.ids.includes(item.id);
                    return (
                      <Pressable
                        key={b.id}
                        onPress={() => ajouterA(b)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: deja }}
                        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.1)' }}
                      >
                        <Text style={{ fontFamily: polices.body700, fontSize: 15, color: '#000', flex: 1 }} numberOfLines={1}>
                          {nomBoard(b)}
                        </Text>
                        <Mono style={{ fontSize: 10, color: deja ? '#000' : '#FF4610' }}>{deja ? '✓ ' + t('board.refs', { n: b.ids.length }) + ' — ' + t('board.tapOut') : '+ ' + t('board.refs', { n: b.ids.length })}</Mono>
                      </Pressable>
                    );
                  })}
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, alignItems: 'center' }}>
                    <TextInput
                      value={nouveauNom}
                      onChangeText={setNouveauNom}
                      placeholder={t('board.namePh')}
                      placeholderTextColor="rgba(0,0,0,0.45)"
                      maxLength={40}
                      onSubmitEditing={creer}
                      returnKeyType="done"
                      accessibilityLabel={t('board.new')}
                      style={{ flex: 1, fontFamily: polices.body, fontSize: 14, color: '#000', paddingVertical: 9, paddingHorizontal: 12, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.07)' }}
                    />
                    <Bouton label={t('board.create')} petit onPress={creer} disabled={nouveauNom.trim() === ''} />
                  </View>
                </View>
              )}
              {estAMoi(item) && (
                <Bouton
                  label={avatarId === item.id ? '★ ' + t('sheet.isAvatar') : t('sheet.avatar')}
                  ghost
                  clair
                  onPress={mettreEnProfil}
                  style={{ marginTop: 8 }}
                />
              )}
              <Pressable accessibilityRole="button" onPress={supprimer} disabled={suppression} style={{ alignSelf: 'center', paddingVertical: 14, opacity: suppression ? 0.5 : 1 }}>
                <Mono gras style={{ color: 'rgba(255,255,255,0.8)', textDecorationLine: 'underline' }}>
                  {t('sheet.delete')}
                </Mono>
              </Pressable>
            </View>
          </ScrollView>
          <View style={{ position: 'absolute', top: 18, right: 18 }}>
            <Icone d={ICONES.fermer} label={t('aria.close')} onPress={fermerFiche} fond="#fff" bord="#fff" couleur="#000" />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
