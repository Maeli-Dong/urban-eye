// #top : l'en-tête en pilule du prototype, posé par-dessus chaque écran.
// Logo horizontal, pastille GPS qui clignote, langue (EN / FR / NL), jour / nuit.
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSlap } from '../slap/contexte';
import { LANGS } from '../slap/i18n';
import { mesures, palette, polices } from '../theme';
import Logo from './Logo';
import { Appui, ICONES, Icone, Mono } from './ui';

// La pastille GPS : un point orange qui clignote (@keyframes blink)
export function PastilleGps({ sombre }) {
  const { c, gps } = useSlap();
  const o = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(o, { toValue: 0.25, duration: 700, useNativeDriver: true }),
        Animated.timing(o, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    a.start();
    return () => a.stop();
  }, [o]);
  const texte = gps ? `${gps.lat.toFixed(4)}N ${gps.lng.toFixed(4)}E` : 'BXL · 50.85N 4.35E';
  return (
    <View
      accessible
      accessibilityLabel={`GPS ${texte}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        paddingHorizontal: 12,
        height: 34,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: sombre ? 'rgba(255,255,255,0.25)' : c.line,
        backgroundColor: sombre ? 'rgba(0,0,0,0.45)' : 'transparent',
      }}
    >
      <Animated.View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: palette.orange, opacity: o }} />
      <Mono style={{ fontSize: 9.5, color: sombre ? '#fff' : c.fg }} numberOfLines={1}>
        {texte}
      </Mono>
    </View>
  );
}

export default function Entete() {
  const { c, t, lang, setLang, basculerMode, buzz } = useSlap();
  const haut = useSafeAreaInsets().top;
  const [menu, setMenu] = useState(false);
  const fond = c.bg === '#000000' ? 'rgba(0,0,0,0.78)' : 'rgba(255,255,255,0.78)';

  return (
    <View
      style={{
        position: 'absolute',
        zIndex: 80,
        top: haut + 8,
        left: mesures.pad,
        right: mesures.pad,
        height: 54,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingLeft: 16,
        paddingRight: 6,
        borderRadius: 999,
        backgroundColor: fond,
        borderWidth: 1,
        borderColor: c.line,
      }}
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t('aria.home')}
        onPress={() => router.navigate('/')}
        style={{ marginRight: 'auto' }}
      >
        <Logo kind="h" color={c.fg} width={74} />
      </Pressable>
      <PastilleGps />
      <View>
        <Icone
          taille={40}
          label={t('lang.label')}
          onPress={() => {
            setMenu(!menu);
            buzz();
          }}
        >
          <Mono gras style={{ fontSize: 10.5 }}>
            {lang.toUpperCase()}
          </Mono>
        </Icone>
        {menu && (
          <View
            style={{
              position: 'absolute',
              right: 0,
              top: 48,
              gap: 4,
              padding: 6,
              borderRadius: 22,
              backgroundColor: c.bg,
              borderWidth: 1,
              borderColor: c.line,
              shadowColor: '#000',
              shadowOpacity: 0.4,
              shadowRadius: 20,
              elevation: 12,
            }}
          >
            {LANGS.map((l) => (
              <Appui
                key={l}
                accessibilityRole="button"
                accessibilityState={{ selected: l === lang }}
                onPress={() => {
                  setLang(l);
                  setMenu(false);
                }}
                style={{ width: 52, height: 34, borderRadius: 99, alignItems: 'center', justifyContent: 'center', backgroundColor: l === lang ? palette.orange : 'transparent' }}
              >
                <Text style={{ fontFamily: polices.monoBold, fontSize: 11, color: l === lang ? '#fff' : c.fg }}>{l.toUpperCase()}</Text>
              </Appui>
            ))}
          </View>
        )}
      </View>
      <Icone taille={40} d={ICONES.soleil} label={t('aria.theme')} onPress={basculerMode} />
    </View>
  );
}
