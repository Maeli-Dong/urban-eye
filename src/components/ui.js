// SLAP : les petites pièces de l'interface (style.css du prototype).
// Appui (le rebond au toucher), Bouton (.btn), Puce (.chip), Icone (.icon),
// TexteRiche (<b>, <em>, <br>), Scotch (.tape), StickerTexte (.txt-st), Mono (.mono).
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSlap } from '../slap/contexte';
import { mono, palette, polices } from '../theme';

// Le bouton s'écrase un peu sous le doigt et revient en rebondissant (.squish)
export function Appui({ style, styleExterieur, children, onPress, scale = 0.9, ...props }) {
  const s = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      style={styleExterieur}
      onPress={onPress}
      onPressIn={() => Animated.spring(s, { toValue: scale, speed: 40, bounciness: 0, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(s, { toValue: 1, speed: 14, bounciness: 14, useNativeDriver: true }).start()}
      {...props}
    >
      <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

// Le texte « mono » (JetBrains Mono, capitales espacées)
export function Mono({ style, gras, children, ...props }) {
  const { c } = useSlap();
  return (
    <Text style={[mono, { color: c.fg }, gras && { fontFamily: polices.monoBold }, style]} {...props}>
      {children}
    </Text>
  );
}

// <b>…</b>, <em>…</em> et <br> dans un texte traduit
export function TexteRiche({ texte, style, styleB, styleEm, ...props }) {
  const morceaux = String(texte).split(/(<b>.*?<\/b>|<em>.*?<\/em>|<br>)/g).filter(Boolean);
  return (
    <Text style={style} {...props}>
      {morceaux.map((m, i) => {
        if (m === '<br>') return '\n';
        if (m.startsWith('<b>')) return <Text key={i} style={[{ fontFamily: polices.body800 }, styleB]}>{m.slice(3, -4)}</Text>;
        if (m.startsWith('<em>')) return <Text key={i} style={[{ fontFamily: polices.body700, color: palette.coral }, styleEm]}>{m.slice(4, -5)}</Text>;
        return m;
      })}
    </Text>
  );
}

// .btn : pilule orange, texte blanc en capitales larges. ghost : contour seulement.
export function Bouton({ label, onPress, ghost, sombre, clair, style, styleTexte, petit, accessibilityLabel, disabled }) {
  const { c } = useSlap();
  // dans une carte de couleur (.card .btn) : blanc sur noir, ou contour blanc
  const fond = ghost ? 'transparent' : clair ? '#FFFFFF' : palette.orange;
  const encre = ghost ? (clair ? '#FFFFFF' : c.fg) : clair ? '#000000' : '#FFFFFF';
  const bord = ghost ? (clair ? 'rgba(255,255,255,0.7)' : c.line) : 'transparent';
  return (
    <Appui
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      styleExterieur={style}
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 999,
          paddingVertical: petit ? 12 : 15,
          paddingHorizontal: petit ? 20 : 24,
          backgroundColor: fond,
          borderWidth: 1.5,
          borderColor: bord,
          opacity: disabled ? 0.55 : 1,
        },
      ]}
    >
      <Text style={[{ fontFamily: polices.body800, fontSize: petit ? 13 : 14, letterSpacing: 0.3, textTransform: 'uppercase', color: encre }, sombre && { color: '#fff' }, styleTexte]}>
        {label}
      </Text>
    </Appui>
  );
}

// .chip : petite pilule mono ; « on » = plein (fg sur bg)
export function Puce({ on, cur, curColor, onPress, children, style, accessibilityLabel, fond }) {
  const { c } = useSlap();
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      accessibilityLabel={accessibilityLabel}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 7,
          paddingVertical: 8,
          paddingHorizontal: 14,
          borderRadius: 999,
          borderWidth: cur && !on ? 2 : 1,
          borderColor: on ? c.fg : cur ? curColor : c.line,
          backgroundColor: on ? c.fg : fond ?? 'transparent',
        },
        style,
      ]}
    >
      {typeof children === 'string' ? <Mono gras style={{ color: on ? c.bg : c.fg }}>{children}</Mono> : children}
    </Appui>
  );
}

// .icon : bouton rond 42 px, contour fin, une icône au trait
export function Icone({ d, onPress, label, taille = 42, style, couleur, fond, bord, children }) {
  const { c } = useSlap();
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={[
        {
          width: taille,
          height: taille,
          borderRadius: taille / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: fond ?? c.bg,
          borderWidth: 1,
          borderColor: bord ?? c.line,
        },
        style,
      ]}
    >
      {children ?? (
        <Svg width={18} height={18} viewBox="0 0 24 24">
          <Path d={d} fill="none" stroke={couleur ?? c.fg} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      )}
    </Appui>
  );
}

// Un mouvement « au repos » : saute de temps en temps (@keyframes idle)
export function useRepos(duree = 3000) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.delay(duree * 0.7),
        Animated.timing(v, { toValue: 1, duration: duree * 0.08, useNativeDriver: true }),
        Animated.timing(v, { toValue: 2, duration: duree * 0.08, useNativeDriver: true }),
        Animated.timing(v, { toValue: 3, duration: duree * 0.06, useNativeDriver: true }),
        Animated.timing(v, { toValue: 4, duration: duree * 0.08, useNativeDriver: true }),
      ])
    );
    a.start();
    return () => a.stop();
  }, [v, duree]);
  return {
    translateY: v.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: [0, -14, 0, -3, 0] }),
    scaleX: v.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: [1, 0.95, 1.08, 1, 1] }),
    scaleY: v.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: [1, 1.05, 0.92, 1, 1] }),
  };
}

// .txt-st : un sticker de texte, pilule de couleur avec un contour blanc, penché
export function StickerTexte({ texte, couleur, rotation = 0, style, large }) {
  const r = useRepos(3200);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          alignSelf: 'flex-start',
          backgroundColor: couleur,
          borderRadius: large ? 26 : 999,
          borderWidth: 4,
          borderColor: '#FFFFFF',
          paddingVertical: 11,
          paddingHorizontal: 18,
          maxWidth: large ? 260 : undefined,
          transform: [{ rotate: `${rotation}deg` }, { translateY: r.translateY }, { scaleX: r.scaleX }, { scaleY: r.scaleY }],
          shadowColor: '#000',
          shadowOpacity: 0.35,
          shadowRadius: 15,
          shadowOffset: { width: 0, height: 14 },
          elevation: 8,
          zIndex: 9,
        },
        style,
      ]}
    >
      <TexteRiche texte={texte} style={{ color: '#fff', fontFamily: polices.display, fontSize: 16, lineHeight: large ? 18 : 17, textAlign: large ? 'center' : 'left' }} />
    </Animated.View>
  );
}

// .tape : une bande de scotch qui traverse l'écran, son texte défile sans fin
export function Scotch({ texte, fond = '#FFFFFF', encre = '#000000', rotation = 0, top, duree = 46000, inverse = false }) {
  const [largeur, setLargeur] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!largeur) return;
    x.setValue(inverse ? 1 : 0);
    const a = Animated.loop(Animated.timing(x, { toValue: inverse ? 0 : 1, duration: duree, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [largeur, x, duree, inverse]);
  const morceau = texte.repeat(5);
  const style = { fontFamily: polices.monoBold, fontSize: 14, letterSpacing: 0.84, color: encre };
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: '-10%',
        width: '120%',
        top,
        transform: [{ rotate: `${rotation}deg` }],
        backgroundColor: fond,
        overflow: 'hidden',
        paddingVertical: 8,
        shadowColor: '#000',
        shadowOpacity: 0.5,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 10 },
        elevation: 10,
      }}
    >
      <Animated.View style={{ flexDirection: 'row', width: 10000, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, -largeur || 0] }) }] }}>
        <Text style={style} numberOfLines={1} onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}>
          {morceau}
        </Text>
        <Text style={style} numberOfLines={1}>
          {morceau}
        </Text>
      </Animated.View>
    </View>
  );
}

// Les icônes au trait du prototype (viewBox 24)
export const ICONES = {
  fermer: 'M6 6l12 12M18 6L6 18',
  soleil: 'M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  loupe: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-4-4',
  importer: 'M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3 16l5-5 4 4 3-3 6 6',
  retourner: 'M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2M20 4v4h-4M4 20v-4h4',
  galerie: 'M7 3h10a3 3 0 0 1 3 3v1a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM5 13h14a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-2a3 3 0 0 1 3-3z',
  concept: 'M12 3l2.5 5.5 6 .6-4.5 4 1.3 6L12 16l-5.3 3.1 1.3-6-4.5-4 6-.6z',
  spots: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 6.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z',
  crayon: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  poubelle: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  profil: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
};
