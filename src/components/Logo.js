// Le logo SLAP, tracé lettre par lettre (comme U.logo du prototype).
// kind 'v' = vertical (SL / AP), 'h' = horizontal.
// Avec « anime », chaque lettre est un calque à part : elle peut tomber et rebondir seule.
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { LOGO } from '../slap/logo-paths';

const Lettres = ({ L, lettres, color }) => (
  <G transform={`translate(${L.ox} ${L.oy})`} fill={color}>
    {lettres.map((l, i) => (
      <Path key={i} transform={l.t} d={l.d} />
    ))}
  </G>
);

export default function Logo({ kind = 'v', color = '#FFFFFF', width = 100 }) {
  const L = LOGO[kind];
  const height = (width * L.h) / L.w;
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${L.w} ${L.h}`} accessible={false}>
      <Lettres L={L} lettres={L.letters} color={color} />
    </Svg>
  );
}

// Le logo dont les lettres bougent : ref.current.tomber() (arrivée) et ref.current.sauter() (rebond)
export const LogoAnime = forwardRef(function LogoAnime({ kind = 'v', color = '#FFFFFF', width = 100, depart = 'haut' }, ref) {
  const L = LOGO[kind];
  const height = (width * L.h) / L.w;
  const y = useRef(L.letters.map(() => new Animated.Value(depart === 'haut' ? -1 : 0))).current;
  const sx = useRef(L.letters.map(() => new Animated.Value(1))).current;

  useImperativeHandle(ref, () => ({
    // les lettres tombent du haut de l'écran et rebondissent (ltDrop)
    tomber: (retard = 150) => {
      y.forEach((v) => v.setValue(-1));
      Animated.stagger(
        120,
        y.map((v) => Animated.spring(v, { toValue: 0, friction: 5, tension: 60, useNativeDriver: true }))
      ).start();
      return new Promise((r) => setTimeout(r, retard + 900));
    },
    // chaque lettre saute, l'une après l'autre (jump)
    sauter: () => {
      Animated.stagger(
        60,
        L.letters.map((_, i) =>
          Animated.sequence([
            Animated.timing(sx[i], { toValue: 1.12, duration: 110, useNativeDriver: true }),
            Animated.parallel([
              Animated.timing(y[i], { toValue: -0.2, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
              Animated.timing(sx[i], { toValue: 0.92, duration: 200, useNativeDriver: true }),
            ]),
            Animated.parallel([
              Animated.spring(y[i], { toValue: 0, friction: 4, useNativeDriver: true }),
              Animated.spring(sx[i], { toValue: 1, friction: 4, useNativeDriver: true }),
            ]),
          ])
        )
      ).start();
    },
  }));

  return (
    <View style={{ width, height }} accessible={false}>
      {L.letters.map((l, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transform: [
              { translateY: y[i].interpolate({ inputRange: [-1, 0], outputRange: [-height * 4, 0] }) },
              { scaleX: sx[i] },
              { scaleY: sx[i].interpolate({ inputRange: [0.9, 1, 1.2], outputRange: [1.08, 1, 0.86] }) },
            ],
          }}
        >
          <Svg width={width} height={height} viewBox={`0 0 ${L.w} ${L.h}`}>
            <Lettres L={L} lettres={[l]} color={color} />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
});
