// Les calques posés au-dessus de toute l'app :
// Toast (#toast), Wipe (#wipe, la transition entre onglets), Demarrage (#splash).
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSlap } from '../slap/contexte';
import { palette, polices } from '../theme';
import { LogoAnime } from './Logo';
import { Mono, TexteRiche } from './ui';

// ---------- TOAST : une pilule descend du haut, reste 2 s, remonte ----------
export function Toast() {
  const { c, toastMsg } = useSlap();
  const haut = useSafeAreaInsets().top;
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!toastMsg) return;
    y.setValue(0);
    Animated.sequence([
      Animated.spring(y, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }),
      Animated.delay(1700),
      Animated.timing(y, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start();
  }, [toastMsg, y]);
  if (!toastMsg) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: haut + 14, left: 0, right: 0, alignItems: 'center', zIndex: 160 }}>
      <Animated.View
        accessibilityLiveRegion="polite"
        style={{
          backgroundColor: c.fg,
          paddingVertical: 12,
          paddingHorizontal: 18,
          borderRadius: 99,
          maxWidth: '92%',
          shadowColor: '#000',
          shadowOpacity: 0.35,
          shadowRadius: 15,
          shadowOffset: { width: 0, height: 10 },
          elevation: 14,
          transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [-120, 0] }) }],
        }}
      >
        <TexteRiche texte={toastMsg.html} style={{ color: c.bg, fontFamily: polices.body, fontSize: 13 }} styleB={{ color: palette.orange }} />
      </Animated.View>
    </View>
  );
}

// ---------- WIPE : une carte arrondie de couleur monte, rebondit, et repart ----------
const WIPE_COLORS = [palette.orange, palette.violet, palette.coral, palette.bordeaux, palette.brun];
let wi = 0;

// Deux temps : la carte monte et couvre l'écran ; elle reste (le logo saute) jusqu'à ce que la nouvelle
// page dise qu'elle est affichée (useEcranPret), 4 s au plus ; puis elle repart vers le haut.
export function Wipe() {
  const { t, wipeDe, ecranPret } = useSlap();
  const [couvre, setCouvre] = useState(false);
  const p = useRef(new Animated.Value(0)).current;
  const logo = useRef(null);
  const [couleur, setCouleur] = useState(palette.orange);
  const [actif, setActif] = useState(false);
  const H = Dimensions.get('window').height;

  useEffect(() => {
    if (!wipeDe) return;
    setCouleur(WIPE_COLORS[wi++ % WIPE_COLORS.length]);
    setActif(true);
    p.setValue(0);
    setCouvre(false);
    setTimeout(() => logo.current?.sauter(), 300);
    // 1. elle monte et couvre (jusqu'au milieu de l'animation, où elle est immobile)
    Animated.timing(p, { toValue: 0.52, duration: 600, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start(() => setCouvre(true));
  }, [wipeDe, p]);

  // 2. la nouvelle page est affichée (ou 4 s sont passées) : elle repart
  useEffect(() => {
    if (!couvre || !wipeDe) return;
    const prete = ecranPret && ecranPret.route === wipeDe.route && ecranPret.a >= wipeDe.cle;
    const partir = () => Animated.timing(p, { toValue: 1, duration: 650, easing: Easing.bezier(0.4, 0, 0.6, 1), useNativeDriver: true }).start(() => setActif(false));
    if (prete) {
      partir();
      return;
    }
    // le logo saute pendant l'attente
    const saut = setInterval(() => logo.current?.sauter(), 900);
    const secours = setTimeout(partir, 4000);
    return () => {
      clearInterval(saut);
      clearTimeout(secours);
    };
  }, [couvre, ecranPret, wipeDe, p]);

  if (!actif || !wipeDe) return null;
  const r = wipeDe.route;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 350 }]}>
      <Animated.View
        style={{
          position: 'absolute',
          top: 8,
          left: 8,
          right: 8,
          bottom: 8,
          borderRadius: 40,
          backgroundColor: couleur,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          transform: [
            { translateY: p.interpolate({ inputRange: [0, 0.36, 0.46, 0.58, 1], outputRange: [H * 1.1, -H * 0.02, 0, 0, -H * 1.15] }) },
            { rotate: p.interpolate({ inputRange: [0, 0.36, 0.46, 0.58, 1], outputRange: ['6deg', '-1deg', '0deg', '0deg', '-5deg'] }) },
          ],
        }}
      >
        <LogoAnime ref={logo} kind="v" color="#fff" width={110} depart="bas" />
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text style={{ fontFamily: polices.display, fontSize: 46, lineHeight: 50, color: '#fff' }}>{t('wipe.' + r)}</Text>
          <Mono style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)' }}>{t('wipe.' + r + '2')}</Mono>
        </View>
      </Animated.View>
    </View>
  );
}

// ---------- DÉMARRAGE : les 4 lettres tombent et rebondissent, le compteur monte, puis tout glisse vers le haut ----------
export function Demarrage({ pret }) {
  const { t } = useSlap();
  const bas = useSafeAreaInsets().bottom;
  const logo = useRef(null);
  const sortie = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);
  const [fini, setFini] = useState(false);
  const [tombe, setTombe] = useState(false);
  const W = Dimensions.get('window').width;
  const H = Dimensions.get('window').height;

  useEffect(() => {
    logo.current?.tomber().then(() => setTombe(true));
    const ctr = setInterval(() => setN((v) => Math.min(v + 4 + Math.random() * 7, 94)), 50);
    return () => clearInterval(ctr);
  }, []);

  useEffect(() => {
    if (!pret || !tombe) return;
    setN(100);
    const id = setTimeout(() => {
      Animated.timing(sortie, { toValue: 1, duration: 900, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start(() => setFini(true));
    }, 500);
    return () => clearTimeout(id);
  }, [pret, tombe, sortie]);

  if (fini) return null;
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          zIndex: 400,
          backgroundColor: palette.orange,
          alignItems: 'center',
          justifyContent: 'center',
          borderBottomLeftRadius: 60,
          borderBottomRightRadius: 60,
          transform: [{ translateY: sortie.interpolate({ inputRange: [0, 1], outputRange: [0, -H * 1.04] }) }],
        },
      ]}
    >
      <LogoAnime ref={logo} kind="v" color="#fff" width={Math.min(W * 0.46, 230)} />
      <View style={{ position: 'absolute', left: 18, right: 18, bottom: bas + 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontFamily: polices.body700, fontSize: 14, color: '#fff' }}>{t('splash.tag')}</Text>
        <Mono style={{ color: '#fff' }}>{String(Math.round(n)).padStart(3, '0')}</Mono>
        <Mono style={{ color: '#fff' }}>BXL — 2026</Mono>
      </View>
    </Animated.View>
  );
}

