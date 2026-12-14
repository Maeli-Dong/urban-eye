// CAPTURE : le viseur plein écran du prototype. La famille EST le déclencheur :
// toucher le rond orange = photo + classée « Stickers ». Un seul geste.
// Le gros bouton blanc prend la photo sans famille (on la choisit ensuite).
// Puis la carte de relecture : famille, position, heure, titre et lieu (en plus du prototype :
// le serveur demande un titre), et « Slap it » envoie la capture à api.php.
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Path } from 'react-native-svg';
import { envoyerCapture } from '../src/api';
import { lireLieu, lirePosition } from '../src/position';
import { useSlap } from '../src/slap/contexte';
import { statistiques } from '../src/slap/donnees';
import { CAT_ORDER, CATS, mesures, palette, polices } from '../src/theme';
import { PastilleGps } from '../src/components/Entete';
import { EtiquetteFamille, Meta } from '../src/components/Fiche';
import Forme from '../src/components/Forme';
import Logo from '../src/components/Logo';
import { Appui, Bouton, ICONES, Icone, Mono } from '../src/components/ui';

export default function Capture() {
  const { t, locale, setGps, toast, buzz, recharger, noterHeure } = useSlap();
  const { top, bottom } = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const [permission, demander] = useCameraPermissions();
  const appareil = useRef(null);
  const [pret, setPret] = useState(false);
  const [objectif, setObjectif] = useState('back');

  // La photo prise : null, puis { uri, base64 } ; la famille ; classée d'un geste ou à choisir
  const [photo, setPhoto] = useState(null);
  const [categorie, setCategorie] = useState('stickers');
  const [auto, setAuto] = useState(false);
  const [heure, setHeure] = useState(new Date());

  // La position : 'recherche', 'ok', 'refusee' ou 'erreur'
  const [position, setPosition] = useState(null);
  const [etatPosition, setEtatPosition] = useState('recherche');

  const [titre, setTitre] = useState('');
  const [lieu, setLieu] = useState('');
  // Ma fiche personnelle : la hauteur de la trouvaille, en cm (0 à 400, facultative)
  const [hauteur, setHauteur] = useState('');
  const hauteurValide = hauteur === '' || (Number(hauteur) >= 0 && Number(hauteur) <= 400);
  const [etatEnvoi, setEtatEnvoi] = useState('attente');
  const [message, setMessage] = useState('');

  const flash = useRef(new Animated.Value(0)).current;
  const carte = useRef(new Animated.Value(0)).current;

  // Première ouverture : la question n'a jamais été posée → on la pose tout de suite.
  // (Si le téléphone a déjà répondu non, on ne redemande pas : l'écran explique et mène aux réglages.)
  useEffect(() => {
    if (permission && !permission.granted && permission.status === 'undetermined' && permission.canAskAgain) {
      demander();
    }
  }, [permission, demander]);

  // La position est relevée dès l'ouverture du viseur (comme le prototype)
  useEffect(() => {
    (async () => {
      try {
        const trouvee = await lirePosition();
        if (trouvee === null) {
          setEtatPosition('refusee');
          return;
        }
        setPosition(trouvee);
        setGps(trouvee);
        setEtatPosition('ok');
        // le nom de la rue remplit le champ « lieu », s'il est encore vide
        const rue = await lireLieu(trouvee);
        if (rue !== null) setLieu((v) => (v === '' ? rue : v));
      } catch (erreur) {
        console.log('Position :', erreur.message);
        setEtatPosition('erreur');
      }
    })();
  }, [setGps]);

  const montrer = (p, cat) => {
    setPhoto(p);
    if (cat) setCategorie(cat);
    setAuto(!!cat);
    setHeure(new Date());
    setEtatEnvoi('attente');
    carte.setValue(0);
    Animated.spring(carte, { toValue: 1, friction: 6, tension: 45, useNativeDriver: true }).start();
  };

  // Un tap = la photo (et la famille, si c'est un bouton de famille)
  const shooter = async (cat) => {
    if (!pret || !appareil.current) return;
    buzz(true);
    flash.setValue(0.9);
    Animated.timing(flash, { toValue: 0, duration: 500, useNativeDriver: true }).start();
    try {
      const r = await appareil.current.takePictureAsync({ quality: 0.5, base64: true });
      montrer({ uri: r.uri, base64: r.base64 }, cat);
    } catch (erreur) {
      console.log('Photo :', erreur.message);
    }
  };

  // Importer une photo déjà dans le téléphone
  const importer = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5, base64: true });
    if (r.canceled) return;
    montrer({ uri: r.assets[0].uri, base64: r.assets[0].base64 }, null);
  };

  const choisirFamille = (cat) => {
    setCategorie(cat);
    buzz();
    carte.setValue(0.85);
    Animated.spring(carte, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };

  // Slap it : la capture part vers api.php ; réussi → +1 slap, retour à la galerie
  const slapIt = async () => {
    setEtatEnvoi('envoi');
    try {
      const creee = await envoyerCapture({ titre: titre.trim() || t('cam.new'), categorie, lieu: lieu.trim(), hauteur, photo, position });
      // l'heure du slap, pour le badge Oiseau de nuit
      noterHeure(creee.id);
      const liste = await recharger();
      const serie = liste ? statistiques(liste).serie : 1;
      toast(t('toast.slap', { cat: t('cat.' + categorie), n: serie }));
      router.navigate('/');
    } catch (erreur) {
      console.log('Envoi :', erreur.message);
      setMessage(erreur.message);
      setEtatEnvoi('erreur');
    }
  };

  const fermer = () => (router.canGoBack() ? router.back() : router.navigate('/'));

  const haut = (
    <View style={{ position: 'absolute', top: top + 14, left: mesures.pad, right: mesures.pad, flexDirection: 'row', justifyContent: 'space-between' }}>
      <Icone d={ICONES.fermer} label={t('aria.close')} onPress={fermer} fond="rgba(0,0,0,0.45)" bord="rgba(255,255,255,0.25)" couleur="#fff" />
      <PastilleGps sombre />
    </View>
  );

  // 1. Le téléphone n'a pas encore répondu
  if (permission === null) {
    return <View style={{ flex: 1, backgroundColor: '#000' }} />;
  }

  // 2. Pas d'autorisation : on explique AVANT de demander (en plus du prototype)
  if (!permission.granted && photo === null) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 30, gap: 22 }}>
        <Logo kind="v" color={palette.orange} width={110} />
        <Text style={{ fontFamily: polices.body, fontSize: 16, lineHeight: 23, color: '#fff', textAlign: 'center' }}>
          {permission.canAskAgain ? t('cam.perm') : t('cam.permDenied')}
        </Text>
        {permission.canAskAgain ? (
          <Bouton label={t('cam.permBtn')} onPress={demander} />
        ) : (
          <Bouton label={t('cam.permSettings')} onPress={() => Linking.openSettings()} />
        )}
        <Bouton label={t('cam.import')} ghost clair onPress={importer} />
        {haut}
      </View>
    );
  }

  // La découpe du viseur : tout est assombri sauf un grand cadre arrondi
  const fx = W * 0.09;
  const fy = H * 0.17;
  const fw = W - 2 * fx;
  const fh = H - fy - H * 0.36;
  const rr = 34;
  const cadre = `M${fx + rr} ${fy}H${fx + fw - rr}A${rr} ${rr} 0 0 1 ${fx + fw} ${fy + rr}V${fy + fh - rr}A${rr} ${rr} 0 0 1 ${fx + fw - rr} ${fy + fh}H${fx + rr}A${rr} ${rr} 0 0 1 ${fx} ${fy + fh - rr}V${fy + rr}A${rr} ${rr} 0 0 1 ${fx + rr} ${fy}Z`;

  const cat = CATS[categorie];
  const gpsTexte =
    etatPosition === 'ok' ? `${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}` : etatPosition === 'recherche' ? t('cam.gpsWait') : t('cam.gpsOff');
  const champ = { backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: 14, paddingVertical: 9, paddingHorizontal: 12 };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {/* ---------- LE VISEUR ---------- */}
      {permission.granted && <CameraView ref={appareil} style={StyleSheet.absoluteFill} facing={objectif} onCameraReady={() => setPret(true)} />}
      <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width={W} height={H}>
        <Path d={`M0 0H${W}V${H}H0Z${cadre}`} fill="rgba(0,0,0,0.35)" fillRule="evenodd" />
        <Path d={cadre} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={1.5} />
      </Svg>
      {haut}
      <Mono pointerEvents="none" style={{ position: 'absolute', top: top + 70, left: 0, right: 0, textAlign: 'center', fontSize: 10, color: '#fff' }}>
        {t('cam.hint')}
      </Mono>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 20, paddingHorizontal: mesures.pad, paddingBottom: bottom + 20 }}>
        <View style={{ flexDirection: 'row', gap: 8, maxWidth: 440, width: '100%', alignSelf: 'center', marginBottom: 18 }}>
          {CAT_ORDER.map((id) => (
            <Appui
              key={id}
              onPress={() => shooter(id)}
              accessibilityRole="button"
              accessibilityLabel={t('cam.as', { cat: t('cat.' + id) })}
              styleExterieur={{ flex: 1 }}
              style={{ alignItems: 'center', gap: 3, paddingTop: 10, paddingBottom: 8, borderRadius: 22, backgroundColor: CATS[id].color }}
            >
              <Forme cat={id} size={44} />
              <Mono style={{ fontSize: 10, color: '#fff' }}>{CATS[id].short}</Mono>
            </Appui>
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', maxWidth: 320, width: '100%', alignSelf: 'center' }}>
          <Icone d={ICONES.importer} label={t('cam.import')} onPress={importer} fond="rgba(0,0,0,0.45)" bord="rgba(255,255,255,0.3)" couleur="#fff" />
          <Appui
            onPress={() => shooter(null)}
            accessibilityRole="button"
            accessibilityLabel={t('cam.shutter')}
            scale={0.85}
            style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', opacity: pret ? 1 : 0.5 }}
          >
            <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: palette.orange }} />
          </Appui>
          <Icone
            d={ICONES.retourner}
            label={t('cam.flip')}
            onPress={() => {
              setPret(false);
              setObjectif((o) => (o === 'back' ? 'front' : 'back'));
            }}
            fond="rgba(0,0,0,0.45)"
            bord="rgba(255,255,255,0.3)"
            couleur="#fff"
          />
        </View>
      </View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#fff', opacity: flash }]} />

      {/* ---------- LA RELECTURE ---------- */}
      {photo && (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }]}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', gap: 16, paddingTop: top + 16, paddingBottom: bottom + 16, paddingHorizontal: mesures.pad }}>
            <Animated.View
              style={{
                maxWidth: 420,
                width: '100%',
                alignSelf: 'center',
                backgroundColor: cat.color,
                borderRadius: mesures.r,
                padding: 10,
                gap: 4,
                opacity: carte.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
                transform: [
                  { translateY: carte.interpolate({ inputRange: [0, 1], outputRange: [200, 0] }) },
                  { rotate: carte.interpolate({ inputRange: [0, 1], outputRange: ['10deg', '0deg'] }) },
                  { scale: carte.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
                ],
              }}
            >
              <View style={{ borderRadius: 22, overflow: 'hidden', aspectRatio: 4 / 3.6, backgroundColor: '#000' }}>
                <Image source={{ uri: photo.uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel={t('cam.new')} />
              </View>
              <View style={{ paddingTop: 14, paddingHorizontal: 10, paddingBottom: 8, gap: 6 }}>
                <Mono style={{ color: 'rgba(255,255,255,0.7)' }}>{t('cam.new')}</Mono>
                <EtiquetteFamille cat={categorie} t={t} />
                <Meta
                  lignes={[
                    ['GPS', gpsTexte],
                    [t('m.time'), heure.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })],
                    [t('m.sort'), auto ? t('m.auto') : t('m.pick')],
                  ]}
                />
                {/* en plus du prototype : le titre (obligatoire pour le serveur) et le lieu */}
                <View style={champ}>
                  <Mono style={{ fontSize: 9, color: 'rgba(255,255,255,0.7)' }}>{t('cam.title')}</Mono>
                  <TextInput
                    value={titre}
                    onChangeText={setTitre}
                    placeholder={t('cam.new')}
                    placeholderTextColor="rgba(255,255,255,0.55)"
                    maxLength={200}
                    accessibilityLabel={t('cam.title')}
                    style={{ fontFamily: polices.body700, fontSize: 16, color: '#fff', padding: 0, marginTop: 2 }}
                  />
                </View>
                <View style={champ}>
                  <Mono style={{ fontSize: 9, color: 'rgba(255,255,255,0.7)' }}>{t('cam.place')}</Mono>
                  <TextInput
                    value={lieu}
                    onChangeText={setLieu}
                    placeholder={t('cam.placeHint')}
                    placeholderTextColor="rgba(255,255,255,0.55)"
                    maxLength={200}
                    accessibilityLabel={t('cam.place')}
                    style={{ fontFamily: polices.body, fontSize: 14, color: '#fff', padding: 0, marginTop: 2 }}
                  />
                </View>
                {/* ma fiche personnelle : la hauteur, un nombre entier de 0 à 400 cm */}
                <View style={champ}>
                  <Mono style={{ fontSize: 9, color: hauteurValide ? 'rgba(255,255,255,0.7)' : '#fff' }}>
                    {hauteurValide ? t('cam.height') : t('cam.heightBad')}
                  </Mono>
                  <TextInput
                    value={hauteur}
                    onChangeText={(v) => setHauteur(v.replace(/[^0-9]/g, '').slice(0, 3))}
                    placeholder="0 – 400"
                    placeholderTextColor="rgba(255,255,255,0.55)"
                    keyboardType="number-pad"
                    maxLength={3}
                    accessibilityLabel={t('cam.height')}
                    style={{ fontFamily: polices.body, fontSize: 14, color: '#fff', padding: 0, marginTop: 2 }}
                  />
                </View>
              </View>
            </Animated.View>

            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              {CAT_ORDER.map((id) => {
                const on = id === categorie;
                return (
                  <Pressable
                    key={id}
                    onPress={() => choisirFamille(id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={t('cat.' + id)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, opacity: on ? 1 : 0.55, backgroundColor: on ? '#fff' : 'transparent', borderWidth: 1, borderColor: on ? '#fff' : 'rgba(255,255,255,0.3)' }}
                  >
                    <Forme cat={id} size={18} />
                    <Mono gras style={{ color: on ? '#000' : '#fff' }}>
                      {CATS[id].short}
                    </Mono>
                  </Pressable>
                );
              })}
            </View>

            {etatEnvoi === 'erreur' && (
              <Text accessibilityLiveRegion="assertive" style={{ fontFamily: polices.body700, fontSize: 14, color: palette.coral, textAlign: 'center' }}>
                {message}
              </Text>
            )}

            <View style={{ flexDirection: 'row', gap: 10, maxWidth: 420, width: '100%', alignSelf: 'center' }}>
              <Bouton label={t('cam.reshoot')} ghost clair onPress={() => setPhoto(null)} style={{ flex: 1 }} disabled={etatEnvoi === 'envoi'} />
              <Bouton
                label={etatEnvoi === 'envoi' ? t('cam.sending') : t('cam.slapIt')}
                onPress={slapIt}
                disabled={etatEnvoi === 'envoi' || etatPosition === 'recherche' || !hauteurValide}
                style={{ flex: 1.6 }}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}
