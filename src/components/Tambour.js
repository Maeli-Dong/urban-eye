// Un « tambour » de la galerie (gallery.js du prototype) : un cylindre de photos
// qui tourne lentement. Sur téléphone, une bande horizontale ; en solo, une colonne verticale.
// La position (f) est calculée par la galerie à chaque image et envoyée au téléphone :
// toutes les cartes se placent d'elles-mêmes (Animated, pilote natif), sans re-rendu React.
import { memo, useCallback, useMemo } from 'react';
import { Animated, Image, Pressable, Text, View } from 'react-native';
import { CATS, polices } from '../theme';
import Forme from './Forme';
import { reference } from '../slap/donnees';

const PERSPECTIVE = 1100;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// La géométrie d'un tambour : rayon, pas entre deux cartes, angle maximum
export const geometrie = (axe, cw, ch) => {
  const s = axe === 'x' ? cw : ch;
  const R = s * 1.35;
  const da = (s + (axe === 'x' ? 12 : 16)) / R;
  return { s, R, da, amax: 1.4, lim: 2.4 };
};

// d (distance à la carte de face, en cartes) → transformations
const echantillons = (n, g, axe) => {
  const pas = [];
  for (let d = -g.lim - 0.6; d <= g.lim + 0.6001; d += 0.1) pas.push(+d.toFixed(2));
  const d = [-n / 2, ...pas.filter((x) => x > -n / 2 && x < n / 2), n / 2];
  const a = d.map((x) => clamp(x * g.da, -g.amax, g.amax));
  return {
    // dRaw = d + n/2, toujours entre 0 et n (voir Animated.modulo plus bas)
    input: d.map((x) => x + n / 2),
    off: a.map((x) => Math.sin(x) * g.R),
    scale: a.map((x) => PERSPECTIVE / (PERSPECTIVE - (Math.cos(x) - 1) * g.R)),
    rot: a.map((x) => `${((axe === 'x' ? x : -x) * 57.3).toFixed(2)}deg`),
    // au-delà de lim, la carte est cachée ; sinon elle pâlit avec l'angle (gsm : pas de flou)
    opacity: d.map((x, i) => (Math.abs(x) > g.lim ? 0 : 1 - Math.abs(a[i]) * 0.4)),
    // la légende et le contour blanc : seulement sur la carte de face
    front: d.map((x) => (Math.abs(x) < 0.2 ? 1 : Math.abs(x) < 0.5 ? 1 - (Math.abs(x) - 0.2) / 0.3 : 0)),
  };
};

// memo : une carte ne se redessine que si SES données changent (pas à chaque photo de face).
// onCarte est stable (useCallback dans la galerie) : la fonction du toucher est créée ici, une fois.
const Carte = memo(function Carte({ item, j, n, f, focus, e, axe, cw, ch, W, H, D, i, onCarte }) {
  const onPress = useCallback(() => onCarte(D, i), [onCarte, D, i]);
  const dRaw = useMemo(() => Animated.modulo(Animated.add(Animated.multiply(f, -1), j + n / 2 + 2 * n), n), [f, j, n]);
  const it = (out) => dRaw.interpolate({ inputRange: e.input, outputRange: out, extrapolate: 'clamp' });
  const front = it(e.front);
  const cat = CATS[item.categorie] ?? CATS.stickers;
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: W / 2 - cw / 2,
        top: H / 2 - ch / 2,
        width: cw,
        height: ch,
        opacity: it(e.opacity),
        transform: [
          { perspective: PERSPECTIVE },
          axe === 'x' ? { translateX: it(e.off) } : { translateY: it(e.off) },
          { scale: it(e.scale) },
          axe === 'x' ? { rotateY: it(e.rot) } : { rotateX: it(e.rot) },
        ],
      }}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${item.titre}, ${item.lieu}`}
        style={{ flex: 1, borderRadius: 22, overflow: 'hidden', backgroundColor: '#000' }}
      >
        <Image source={item.miniature} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <Animated.View style={{ position: 'absolute', left: 10, right: 10, bottom: 10, flexDirection: 'row', justifyContent: 'space-between', opacity: front }}>
          <View style={pastille}>
            <Forme cat={item.categorie} size={14} />
            <Text style={legende}>{cat.short}</Text>
          </View>
          <View style={pastille}>
            <Text style={legende}>{reference(item)}</Text>
          </View>
        </Animated.View>
      </Pressable>
      {/* .g-col.focus .g-card.front : un contour blanc autour de la carte de face du tambour actif */}
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', left: -5, top: -5, right: -5, bottom: -5, borderRadius: 27, borderWidth: 5, borderColor: '#fff', opacity: Animated.multiply(front, focus) }}
      />
    </Animated.View>
  );
});

const pastille = { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.68)', paddingVertical: 5, paddingLeft: 6, paddingRight: 10, borderRadius: 99 };
const legende = { fontFamily: polices.mono, fontSize: 9.5, letterSpacing: 0.6, textTransform: 'uppercase', color: '#fff' };

// Un tambour : sa zone (x, y, w, h), ses cartes, et le doigt qui le fait tourner
export default function Tambour({ D, list, axe, cw, ch, zone, visible, panHandlers, onCarte }) {
  const g = geometrie(axe, cw, ch);
  const e = useMemo(() => echantillons(D.n, g, axe), [D.n, g.R, g.da, axe]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Animated.View
      {...panHandlers}
      // le doigt se pose : le tambour s'arrête sous lui, pour que la photo touchée ne file pas
      onTouchStart={() => {
        D.hold = performance.now() + 2500;
      }}
      pointerEvents={visible ? 'auto' : 'none'}
      style={{ position: 'absolute', left: zone.x, top: zone.y, width: zone.w, height: zone.h, opacity: visible ? 1 : 0 }}
    >
      {D.items.map((i, j) => (
        <Carte
          key={j}
          item={list[i]}
          j={j}
          n={D.n}
          f={D.anim}
          focus={D.focus}
          e={e}
          axe={axe}
          cw={cw}
          ch={ch}
          W={zone.w}
          H={zone.h}
          D={D}
          i={i}
          onCarte={onCarte}
        />
      ))}
    </Animated.View>
  );
}
