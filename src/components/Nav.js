// #nav : la barre du bas du prototype (version téléphone), en pilule.
// Galerie, Concept, le gros bouton orange « Shoot » au milieu, Spots, Profil.
// Changer d'onglet lance la transition (Wipe) : la carte de couleur monte, puis l'écran change.
import { Animated, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useSlap } from '../slap/contexte';
import { mesures, palette, polices } from '../theme';
import { ICONES, useRepos } from './ui';

const ONGLETS = [
  { name: 'index', icone: ICONES.galerie, label: 'nav.gallery' },
  { name: 'concept', icone: ICONES.concept, label: 'nav.conceptShort' },
  { name: 'shoot' },
  { name: 'spots', icone: ICONES.spots, label: 'nav.spots' },
  { name: 'profil', icone: ICONES.profil, label: 'nav.me' },
];

function BoutonShoot({ c, t }) {
  const r = useRepos(3000);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('cam.shutter')}
      onPress={() => router.push('/nouvelle')}
      style={{ alignItems: 'center' }}
    >
      <Animated.View
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: palette.orange,
          borderWidth: 5,
          borderColor: c.bg,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ translateY: -16 }, { translateY: r.translateY }, { scaleX: r.scaleX }, { scaleY: r.scaleY }],
        }}
      >
        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' }} />
      </Animated.View>
    </Pressable>
  );
}

// expo-router 58 : la barre d'onglets ne reçoit plus d'objet « navigation » :
// on passe par router.navigate, l'API publique d'expo-router.
export default function Nav({ state }) {
  const { c, t, wipe, buzz } = useSlap();
  const bas = useSafeAreaInsets().bottom;
  const actif = state.routes[state.index].name;
  const fond = c.bg === '#000000' ? 'rgba(0,0,0,0.82)' : 'rgba(255,255,255,0.82)';

  const aller = (name) => {
    buzz();
    if (name === actif) return;
    wipe(name);
    // l'écran change quand la carte couvre tout (480 ms, comme U.wipe)
    setTimeout(() => router.navigate(name === 'index' ? '/' : `/${name}`), 480);
  };

  return (
    <View
      accessibilityRole="tablist"
      style={{
        position: 'absolute',
        left: mesures.pad,
        right: mesures.pad,
        bottom: bas + 10,
        height: 64,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 999,
        backgroundColor: fond,
        borderWidth: 1,
        borderColor: c.line,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 10 },
        elevation: 10,
      }}
    >
      {ONGLETS.map((o) => {
        if (o.name === 'shoot') {
          return (
            <View key="shoot" style={{ flex: 1, alignItems: 'center' }}>
              <BoutonShoot c={c} t={t} />
            </View>
          );
        }
        const on = o.name === actif;
        return (
          <Pressable
            key={o.name}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t(o.label)}
            onPress={() => aller(o.name)}
            style={{ flex: 1, alignItems: 'center', gap: 2, transform: [{ translateY: on ? -2 : 0 }] }}
          >
            <Svg width={22} height={22} viewBox="0 0 24 24">
              <Path d={o.icone} fill="none" stroke={on ? palette.orange : c.dim} strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round" />
            </Svg>
            <Text style={{ fontFamily: polices.monoBold, fontSize: 8.5, letterSpacing: 0.5, textTransform: 'uppercase', color: on ? c.fg : c.dim }} numberOfLines={1}>
              {t(o.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
