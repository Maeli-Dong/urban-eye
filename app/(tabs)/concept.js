// LE CONCEPT : la longue page du prototype (view-home).
// Hero (logo, scotchs, stickers à coller), « Un slap, c'est quoi ? », les 4 familles,
// « Chaque mur a son histoire », les derniers slaps en tickets, la série + les badges, et « Slap It ».
// Tout ce qui est compté (familles, série, badges, derniers slaps) vient des captures de la base.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, ImageBackground, LayoutAnimation, PanResponder, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useEcranPret, useSlap } from '../../src/slap/contexte';
import { NIVEAUX, lireDate, rang, statistiques } from '../../src/slap/donnees';
import { CAT_ORDER, CATS, mesures, mono, palette, polices } from '../../src/theme';
import Entete from '../../src/components/Entete';
import Forme, { STAR } from '../../src/components/Forme';
import { LogoAnime } from '../../src/components/Logo';
import Sticker from '../../src/components/Sticker';
import { EtiquetteFamille } from '../../src/components/Fiche';
import { Appui, Bouton, Mono, Scotch, StickerTexte, TexteRiche } from '../../src/components/ui';

const HERO = require('../../src/assets/slap/hero.jpg');
const MUR_GRAFFITI = require('../../src/assets/slap/mur-graffiti.webp');
const MUR_NOIR = require('../../src/assets/slap/mur-noir.webp');
const P = palette;

// ================= STICKERS À COLLER SUR LE HERO =================
// tape = un sticker claqué, glisser = le décoller / recoller
const SKINS = [
  [P.orange, P.white],
  [P.violet, P.white],
  [P.coral, P.white],
  [P.ink, P.orange],
  [P.bordeaux, P.white],
  [P.brun, P.white],
  [P.ink, P.coral],
  [P.ink, P.white],
];

function StickerColle({ s, largeur, onLift }) {
  const pos = useRef(new Animated.ValueXY({ x: s.x, y: s.y })).current;
  const scale = useRef(new Animated.Value(1.7)).current;
  const tilt = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.86, duration: 270, easing: Easing.in(Easing.quad), useNativeDriver: false }),
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 90, useNativeDriver: false }),
    ]).start();
  }, [scale]);
  const pan = useMemo(() => {
    let x0 = 0;
    let y0 = 0;
    let lx = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (_, g) => {
        x0 = pos.x._value;
        y0 = pos.y._value;
        lx = g.dx;
        onLift();
        Animated.spring(scale, { toValue: 1.14, friction: 5, useNativeDriver: false }).start();
      },
      onPanResponderMove: (_, g) => {
        pos.setValue({ x: x0 + g.dx, y: y0 + g.dy });
        tilt.setValue(Math.max(-18, Math.min(18, (g.dx - lx) * 1.2)));
        lx = g.dx;
      },
      onPanResponderRelease: () => {
        Animated.parallel([
          Animated.sequence([
            Animated.timing(scale, { toValue: 0.86, duration: 160, useNativeDriver: false }),
            Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: false }),
          ]),
          Animated.spring(tilt, { toValue: 0, useNativeDriver: false }),
        ]).start();
      },
    });
  }, [pos, scale, tilt, onLift]);
  const w = largeur * s.s;
  return (
    <Animated.View
      {...pan.panHandlers}
      style={{
        position: 'absolute',
        left: Animated.subtract(pos.x, w / 2),
        top: Animated.subtract(pos.y, (w * 1.4) / 2),
        zIndex: s.z,
        transform: [{ rotate: Animated.add(tilt, s.rot).interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] }) }, { scale }],
        shadowColor: '#000',
        shadowOpacity: 0.45,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 5 },
      }}
    >
      <Sticker bg={SKINS[s.i % SKINS.length][0]} fg={SKINS[s.i % SKINS.length][1]} width={w} />
    </Animated.View>
  );
}

// ================= L'ÉTOILE « SHOOT » =================
function Etoile({ taille = 116 }) {
  const r = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(r, { toValue: 1, duration: 22000, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [r]);
  return (
    <Appui onPress={() => router.push('/nouvelle')} accessibilityRole="button" accessibilityLabel="Shoot" scale={0.88} style={{ width: taille, height: taille, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', width: taille, height: taille, transform: [{ rotate: r.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg width={taille} height={taille} viewBox="0 0 100 100">
          <Path d={STAR} fill={P.orange} />
        </Svg>
      </Animated.View>
      <Text style={{ fontFamily: polices.display, fontSize: 18, color: '#fff' }}>Shoot</Text>
    </Appui>
  );
}

// ================= UN TICKET (Derniers slaps) =================
function Ticket({ it, i, t, locale }) {
  const c = CATS[it.categorie] ?? CATS.stickers;
  return (
    <View style={{ backgroundColor: c.color, borderRadius: mesures.r, padding: 10, gap: 4 }}>
      <View style={{ borderRadius: 22, overflow: 'hidden', aspectRatio: 4 / 3.4, backgroundColor: '#000' }}>
        <Image source={it.miniature} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <Text style={{ position: 'absolute', left: 16, right: 16, bottom: 14, fontFamily: polices.display, fontSize: 28, lineHeight: 29, color: '#fff', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 20 }}>{it.titre}</Text>
      </View>
      <View style={{ paddingTop: 14, paddingHorizontal: 10, paddingBottom: 8, gap: 6 }}>
        <Mono style={{ color: 'rgba(255,255,255,0.72)' }}>
          {t('ticket.case')} {String(i + 1).padStart(2, '0')}
        </Mono>
        <EtiquetteFamille cat={it.categorie} t={t} />
        <Text style={{ fontFamily: polices.body, fontSize: 14, color: '#fff' }}>
          <Text style={{ fontFamily: polices.body800 }}>{t('ticket.place')}</Text> {it.lieu}
        </Text>
        <Text style={{ fontFamily: polices.body, fontSize: 14, color: '#fff' }}>
          <Text style={{ fontFamily: polices.body800 }}>{t('ticket.by')}</Text> {it.auteur}
        </Text>
        <Mono style={{ color: 'rgba(255,255,255,0.72)' }}>{lireDate(it.date).toLocaleDateString(locale)}</Mono>
        {/* le code-barres */}
        <View style={{ flexDirection: 'row', height: 34, marginTop: 8, opacity: 0.9 }}>
          {Array.from({ length: 13 }, (_, k) => [2, 2, 1, 3, 3, 1][k % 6]).map((w, k) => (
            <View key={k} style={{ width: w, marginRight: [2, 1, 3, 1, 1, 2][k % 6], backgroundColor: '#fff' }} />
          ))}
        </View>
      </View>
    </View>
  );
}

// Le paquet de tickets : flèches + glisser, la carte de face s'ouvre en fiche
function Paquet({ deck, t, locale, ouvrirFiche, buzz, largeur }) {
  const [i, setI] = useState(0);
  const anims = useRef([]).current;
  deck.forEach((_, k) => {
    if (!anims[k]) anims[k] = new Animated.Value(k);
  });
  const bouger = useCallback(
    (d) => {
      setI((v) => (v + d + deck.length) % deck.length);
      buzz();
    },
    [deck.length, buzz]
  );
  useEffect(() => {
    deck.forEach((_, k) => Animated.spring(anims[k], { toValue: (k - i + deck.length) % deck.length, friction: 6, tension: 50, useNativeDriver: true }).start());
  }, [i, deck, anims]);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) > 40) bouger(g.dx < 0 ? 1 : -1);
        },
      }),
    [bouger]
  );
  if (!deck.length) return null;
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 26 }}>
        <Bouton label={t('cases.prev')} petit onPress={() => bouger(-1)} />
        <Bouton label={t('cases.next')} petit onPress={() => bouger(1)} />
        <Mono style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.58)' }}>
          {String(i + 1).padStart(2, '0')} / {String(deck.length).padStart(2, '0')}
        </Mono>
      </View>
      <View {...pan.panHandlers}>
        {deck.map((it, k) => {
          const a = anims[k];
          const devant = (k - i + deck.length) % deck.length === 0;
          return (
            <Animated.View
              key={it.id}
              style={{
                position: devant ? 'relative' : 'absolute',
                top: 0,
                left: 0,
                width: largeur - 50,
                zIndex: 20 - ((k - i + deck.length) % deck.length),
                opacity: a.interpolate({ inputRange: [0, 2, 3, 99], outputRange: [1, 1, 0, 0], extrapolate: 'clamp' }),
                transform: [
                  { translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, 22] }) },
                  { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) },
                  { rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '2deg'] }) },
                  { scale: a.interpolate({ inputRange: [0, 1, 20], outputRange: [1, 0.95, 0], extrapolate: 'clamp' }) },
                ],
              }}
            >
              <Pressable onPress={() => devant && ouvrirFiche(it)} accessibilityRole="button" accessibilityLabel={it.titre} disabled={!devant}>
                <Ticket it={it} i={k} t={t} locale={locale} />
                {/* les tickets de derrière s'assombrissent */}
                <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderRadius: mesures.r, backgroundColor: '#000', opacity: a.interpolate({ inputRange: [0, 1, 4], outputRange: [0, 0.18, 0.72], extrapolate: 'clamp' }) }} />
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

// ================= UN BADGE =================
// Touché : il saute et s'écrase en rebondissant (.jump du prototype), puis reste penché en diagonale,
// et sa carte s'ouvre au-dessus : son nom, sa règle et où j'en suis. Retouché : tout se referme.
function Badge({ b, nom, w, col, rangee, ouvert, onPress, c, t }) {
  const saut = useRef(new Animated.Value(0)).current;
  const ouverture = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(ouverture, { toValue: ouvert ? 1 : 0, friction: 6, tension: 90, useNativeDriver: true }).start();
  }, [ouvert, ouverture]);
  const toucher = () => {
    saut.setValue(0);
    Animated.timing(saut, { toValue: 1, duration: 750, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    onPress();
  };
  const k = [0, 0.15, 0.4, 0.62, 0.78, 1];
  // la carte prend toute la largeur de la rangée de badges (grande, lisible), quelle que soit la colonne
  const carteL = rangee;
  const gauche = -(col * (w + 6) + 3);
  const valeur = b.but - b.reste;
  return (
    <View style={{ width: w, marginHorizontal: 3, alignItems: 'center', zIndex: ouvert ? 20 : 0, elevation: ouvert ? 20 : 0 }}>
      <Pressable
        onPress={toucher}
        accessibilityRole="button"
        accessibilityState={{ expanded: ouvert }}
        accessibilityLabel={`${nom}${b.got ? '' : `, ${Math.round(b.progress * 100)} %`}`}
        style={{ alignItems: 'center', gap: 8 }}
      >
        <Animated.View
          style={{
            opacity: b.got ? 1 : 0.28,
            transform: [
              { translateY: saut.interpolate({ inputRange: k, outputRange: [0, 0, -0.22 * w, 0, -0.05 * w, 0] }) },
              { scaleX: saut.interpolate({ inputRange: k, outputRange: [1, 1.12, 0.92, 1.1, 0.98, 1] }) },
              { scaleY: saut.interpolate({ inputRange: k, outputRange: [1, 0.86, 1.1, 0.9, 1.02, 1] }) },
              { rotate: ouverture.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-14deg'] }) },
              { scale: ouverture.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) },
            ],
          }}
        >
          <Sticker bg={b.got ? P[b.color] : '#4A4A4A'} fg={b.got ? (b.color === 'ink' ? P.coral : P.white) : '#CFCFCF'} text={nom.toUpperCase() + ' —'} width={w} />
        </Animated.View>
        <Mono style={{ fontSize: 9, lineHeight: 12, textAlign: 'center' }}>{nom}</Mono>
        {!b.got && (
          <View style={{ width: '80%', height: 4, borderRadius: 4, backgroundColor: c.line, overflow: 'hidden' }}>
            <View style={{ width: `${b.progress * 100}%`, height: 4, backgroundColor: P.orange }} />
          </View>
        )}
      </Pressable>
      {/* la carte du badge, qui s'ouvre au-dessus */}
      <Animated.View
        pointerEvents={ouvert ? 'auto' : 'none'}
        style={{
          position: 'absolute',
          bottom: '96%',
          left: gauche,
          width: carteL,
          padding: 20,
          gap: 10,
          borderRadius: 24,
          backgroundColor: b.got ? P[b.color] : '#1E1E1E',
          borderWidth: 3,
          borderColor: '#fff',
          shadowColor: '#000',
          shadowOpacity: 0.4,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 8 },
          opacity: ouverture,
          transform: [
            { translateY: ouverture.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) },
            { scale: ouverture.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
            { rotate: ouverture.interpolate({ inputRange: [0, 1], outputRange: ['8deg', '-3deg'] }) },
          ],
        }}
      >
        <Mono style={{ fontSize: 11, color: b.color === 'ink' && b.got ? P.coral : 'rgba(255,255,255,0.75)' }}>
          {b.got ? t('badge.got') : t('badge.locked')}
        </Mono>
        <Text style={{ fontFamily: polices.display, fontSize: 32, lineHeight: 34, color: '#fff' }}>{nom}</Text>
        <Text style={{ fontFamily: polices.body, fontSize: 16, lineHeight: 22, color: '#fff' }}>{t('badge.' + b.id + '.d')}</Text>
        <View style={{ height: 10, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden', marginTop: 6 }}>
          <View style={{ width: `${b.progress * 100}%`, height: 10, backgroundColor: '#fff' }} />
        </View>
        <Mono style={{ fontSize: 12, color: '#fff' }}>
          {Math.min(valeur, b.but)} / {b.but}
        </Mono>
      </Animated.View>
    </View>
  );
}

// ================= LA PAGE =================
export default function Concept() {
  const { extraBadges, c, t, locale, captures, mesSlaps, ouvrirFiche, buzz, setFiltreDemande, wipe } = useSlap();
  // le badge dont la carte est ouverte (un seul à la fois)
  const [badgeOuvert, setBadgeOuvert] = useState(null);
  useEcranPret('concept');
  const { top, bottom } = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const logo = useRef(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [slaps, setSlaps] = useState([]);
  const [z, setZ] = useState(20);
  const [catOn, setCatOn] = useState('stickers');
  const [yLegende, setYLegende] = useState(0);
  const [yEventail, setYEventail] = useState(0);
  const [yCta, setYCta] = useState(0);
  const defile = useRef(0);
  const premiers = useRef(false);
  const heroH = Math.max(640, H);
  const PAD = mesures.pad;
  const largeurSticker = Math.max(74, Math.min(W * 0.21, 132));

  const s = useMemo(() => statistiques(captures), [captures]);
  // la série et les badges : seulement MES slaps (comme le profil)
  const moi = useMemo(() => statistiques(mesSlaps, new Date(), extraBadges), [mesSlaps, extraBadges]);
  const deck = useMemo(() => captures.slice(0, 8), [captures]);
  const couverture = useMemo(() => {
    const o = {};
    CAT_ORDER.forEach((id) => (o[id] = captures.find((x) => x.categorie === id)));
    return o;
  }, [captures]);
  const flottantes = useMemo(() => {
    const pick = [];
    CAT_ORDER.forEach((id, k) => {
      const l = captures.filter((x) => x.categorie === id);
      if (l[1 + k]) pick.push(l[1 + k]);
      else if (l[0]) pick.push(l[0]);
    });
    const reste = captures.filter((x) => !pick.includes(x));
    return [...pick, ...reste].slice(0, 5);
  }, [captures]);

  const coller = (x, y, rot) => {
    setSlaps((l) => [...l.slice(-15), { id: Date.now() + Math.random(), i: l.length ? l[l.length - 1].i + 1 : 0, x, y, rot: rot ?? Math.random() * 36 - 18, s: 0.85 + Math.random() * 0.3, z: z + 1 }]);
    setZ((v) => v + 1);
    buzz(true);
  };

  // en arrivant : le logo tombe, trois stickers se collent tout seuls (une fois)
  useFocusEffect(
    useCallback(() => {
      logo.current?.tomber();
      if (!premiers.current) {
        premiers.current = true;
        [[86, 36, 12], [24, 58, -10], [62, 88, 6]].forEach(([x, y, r], k) =>
          setTimeout(() => coller((x / 100) * W, (y / 100) * heroH, r), 900 + k * 260)
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  const familleTouchee = (id) => {
    // 1er toucher = ouvre la famille, 2e toucher = va vers ses photos
    if (catOn !== id) {
      LayoutAnimation.configureNext(LayoutAnimation.create(500, 'easeInEaseOut', 'scaleXY'));
      setCatOn(id);
      buzz();
      return;
    }
    setFiltreDemande(id);
    wipe('index');
    setTimeout(() => router.navigate('/'), 480);
  };

  const lead = { fontFamily: polices.body, color: c.dim, fontSize: 14, textAlign: 'center' };
  // L'éventail de « Slap It » : il s'ouvre (en rebondissant) dès qu'il arrive à l'écran, et se referme
  // quand on remonte. Avant, il suivait le défilement et n'atteignait jamais l'ouverture complète en bas de page.
  const yFan = yCta + yEventail;
  // la fonction du défilement est créée une seule fois (Animated.event) : elle lit la position par une référence
  const yFanRef = useRef(0);
  yFanRef.current = yCta ? yFan : 0;
  const ouverture = useRef(new Animated.Value(0)).current;
  const fanOuvert = useRef(false);
  const ouvrirEventail = useCallback(
    (oui) => {
      if (fanOuvert.current === oui) return;
      fanOuvert.current = oui;
      if (oui) buzz();
      Animated.spring(ouverture, { toValue: oui ? 1 : 0, friction: 5, tension: 60, useNativeDriver: true }).start();
    },
    [ouverture, buzz]
  );
  const ouvrirEventailRef = useRef(ouvrirEventail);
  ouvrirEventailRef.current = ouvrirEventail;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Animated.ScrollView
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
          listener: (e) => {
            defile.current = e.nativeEvent.contentOffset.y;
            // le haut de l'éventail passe au-dessus des 3/4 de l'écran : il s'ouvre
            if (yFanRef.current) ouvrirEventailRef.current(defile.current + H * 0.75 > yFanRef.current);
          },
        })}
        contentContainerStyle={{ paddingBottom: mesures.navH + 30 + bottom }}
      >
        {/* ================= HERO ================= */}
        <Pressable
          onPress={(e) => coller(e.nativeEvent.pageX, e.nativeEvent.pageY + defile.current)}
          accessible={false}
          style={{ height: heroH, overflow: 'hidden', backgroundColor: '#000' }}
        >
          <Animated.Image
            source={HERO}
            resizeMode="cover"
            style={{ position: 'absolute', left: 0, right: 0, top: -heroH * 0.1, height: heroH * 1.2, width: W, transform: [{ translateY: scrollY.interpolate({ inputRange: [0, heroH], outputRange: [0, heroH * 0.3], extrapolate: 'clamp' }) }] }}
          />
          <Svg pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: W, height: heroH }}>
            <Defs>
              <RadialGradient id="vignette" cx="60%" cy="45%" rx="88%" ry="88%">
                <Stop offset="0.15" stopColor="#000" stopOpacity={0} />
                <Stop offset="1" stopColor="#000" stopOpacity={1} />
              </RadialGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#vignette)" />
          </Svg>
          <Pressable
            onPress={() => {
              logo.current?.sauter();
              buzz();
            }}
            accessibilityRole="image"
            accessibilityLabel="SLAP"
            style={{ position: 'absolute', zIndex: 6, left: PAD, top: top + 92 }}
          >
            <LogoAnime ref={logo} kind="v" color={P.orange} width={Math.min(W * 0.44, 330)} />
          </Pressable>
          <Text style={{ position: 'absolute', zIndex: 4, top: top + 98, right: PAD, width: '40%', fontFamily: polices.body, fontSize: 12, lineHeight: 17, color: 'rgba(255,255,255,0.72)' }}>
            {t('hero.intro')}
            {'\n\n'}
            <Text style={{ fontFamily: polices.body700, color: P.coral }}>{t('hero.hint')}</Text>
          </Text>
          <Scotch texte={t('tape.hero1')} rotation={-6} top={heroH * 0.6} />
          <Scotch texte={t('tape.hero2')} rotation={4} top={heroH * 0.69} fond={P.orange} encre="#fff" duree={58000} inverse />
          <View style={{ position: 'absolute', zIndex: 7, left: PAD, bottom: mesures.navH + 40 + bottom }}>
            <Etoile />
          </View>
          <Text style={{ position: 'absolute', zIndex: 4, right: PAD, bottom: mesures.navH + 50 + bottom, width: '44%', fontFamily: polices.body, fontSize: 12, lineHeight: 17, textAlign: 'right', color: 'rgba(255,255,255,0.72)' }}>
            {t('hero.side')}
          </Text>
          <View style={{ position: 'absolute', zIndex: 4, alignSelf: 'center', bottom: mesures.navH + 14 + bottom, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Mono style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)' }}>Scroll</Mono>
            <View style={{ width: 34, height: 1, backgroundColor: 'rgba(255,255,255,0.6)' }} />
          </View>
          {slaps.map((sl) => (
            <StickerColle key={sl.id} s={sl} largeur={largeurSticker} onLift={() => buzz()} />
          ))}
        </Pressable>

        {/* ================= BANDE DE SCOTCH ================= */}
        <View style={{ height: 150, overflow: 'hidden', marginVertical: 20 }} pointerEvents="none">
          <Scotch texte={t('tape.band1a')} rotation={-3} top={33} />
          <Scotch texte={t('tape.band1b')} rotation={2.5} top={78} fond={P.orange} encre="#fff" duree={58000} inverse />
        </View>

        {/* ================= UN SLAP, C'EST QUOI ? ================= */}
        <View style={{ paddingTop: 60, paddingHorizontal: PAD, paddingBottom: 20, alignItems: 'center', gap: 14 }}>
          <Mono style={{ color: P.orange }}>{t('how.kicker')}</Mono>
          <Text accessibilityRole="header" style={{ fontFamily: polices.display, fontSize: Math.max(40, W * 0.12), lineHeight: Math.max(40, W * 0.12) * 0.98, color: c.fg, textAlign: 'center' }}>
            {t('how.title')}
          </Text>
          <Text style={{ fontFamily: polices.body, fontSize: 16, lineHeight: 25, color: c.fg, textAlign: 'center', maxWidth: 640 }}>{t('how.lead')}</Text>
          <View style={{ alignSelf: 'stretch', gap: mesures.gap, marginTop: 18 }}>
            {[
              ['01', 'Spot It', 'how.s1', P.orange],
              ['02', 'Shoot', 'how.s2', P.coral],
              ['03', 'Collect', 'how.s3', c.bg === '#000000' ? P.violetClair : P.violet],
            ].map(([n, titre, cle, col]) => (
              <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, borderRadius: mesures.r, borderWidth: 2, borderColor: col }}>
                <Text style={{ fontFamily: polices.display, fontSize: 54, lineHeight: 58, color: col }}>{n}</Text>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontFamily: polices.display, fontSize: 24, lineHeight: 26, color: c.fg }}>{titre}</Text>
                  <Text style={{ fontFamily: polices.body, fontSize: 14, lineHeight: 20, color: c.dim }}>{t(cle)}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* ================= LES 4 FAMILLES ================= */}
        <View style={{ paddingTop: 70, paddingHorizontal: PAD, paddingBottom: 30 }}>
          <StickerTexte texte="Spot it. Slap it." couleur={P.violet} rotation={7} style={{ position: 'absolute', right: PAD + 4, top: 12 }} />
          <TexteRiche
            accessibilityRole="header"
            texte={t('cats.title')}
            style={{ fontFamily: polices.display, fontSize: Math.max(38, W * 0.11), lineHeight: Math.max(38, W * 0.11) * 0.95, color: c.fg, textAlign: 'center', marginBottom: 30, marginTop: 20 }}
          />
          <Text style={[lead, { marginTop: -10, marginBottom: 22, alignSelf: 'center', maxWidth: 520 }]}>{t('cats.lead')}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, marginBottom: 26 }}>
            {['Stickers', 'Typo', 'Graff', 'WTF'].map((p, k) => (
              <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                {k > 0 && <Text style={{ fontSize: 8, letterSpacing: -2, color: P.orange }}>▸▸</Text>}
                <View style={{ paddingVertical: 8, paddingHorizontal: 11, borderRadius: 999, borderWidth: 1.5, borderColor: c.line }}>
                  <Text style={{ fontFamily: polices.body800, fontSize: 11, textTransform: 'uppercase', color: c.fg }}>{p}</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 6, height: Math.max(420, H * 0.64) }}>
            {CAT_ORDER.map((id, k) => {
              const cat = CATS[id];
              const on = catOn === id;
              const nom = t('cat.' + id);
              const colH = Math.max(420, H * 0.64);
              const fs = Math.min(38, ((colH * 0.81) / nom.length) * 1.3);
              const lg = colH - 14 - 70;
              const cov = couverture[id];
              return (
                <Pressable
                  key={id}
                  onPress={() => familleTouchee(id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: on }}
                  accessibilityLabel={`${nom}, ${s.split[id]} slaps`}
                  style={{ flex: on ? 3.2 : 1, minWidth: 0, borderRadius: 22, overflow: 'hidden', backgroundColor: cat.color }}
                >
                  <View style={{ position: 'absolute', left: 6, top: 6, right: 6, bottom: 64, borderRadius: 17, overflow: 'hidden', backgroundColor: '#000' }}>
                    {cov && <Image source={cov.miniature} style={{ width: '100%', height: '100%', transform: [{ scale: on ? 1 : 1.12 }] }} resizeMode="cover" />}
                    {/* en N&B dans le prototype tant que la famille est fermée : ici, assombrie */}
                    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: on ? 'transparent' : 'rgba(0,0,0,0.45)' }} />
                  </View>
                  <View style={{ position: 'absolute', zIndex: 2, left: 12, top: 12, backgroundColor: 'rgba(0,0,0,0.45)', paddingVertical: 3, paddingHorizontal: 7, borderRadius: 99 }}>
                    <Mono style={{ fontSize: 9, color: '#fff' }}>0{k + 1}</Mono>
                  </View>
                  {/* le nom, à la verticale, qui se lit de bas en haut */}
                  <View
                    pointerEvents="none"
                    style={{ position: 'absolute', zIndex: 2, width: lg, height: fs * 1.05, right: 10 + fs * 0.525 - lg / 2, top: 14 + lg / 2 - fs * 0.525, transform: [{ rotate: '-90deg' }] }}
                  >
                    <Text numberOfLines={1} style={{ fontFamily: polices.display, fontSize: fs, lineHeight: fs * 1.05, color: '#fff', textAlign: 'right', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 30, textShadowOffset: { width: 0, height: 4 } }}>
                      {nom}
                    </Text>
                  </View>
                  <View style={{ position: 'absolute', left: 10, right: 10, bottom: 14, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Forme cat={id} size={24} />
                    {on && (
                      <Mono numberOfLines={2} style={{ flex: 1, fontSize: 10, lineHeight: 14, color: '#fff' }}>
                        {s.split[id]} slaps — {t('mood.' + id)}
                      </Mono>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ================= CHAQUE MUR A SON HISTOIRE ================= */}
        <View onLayout={(e) => setYLegende(e.nativeEvent.layout.y)} style={{ height: H * 1.15, marginTop: 10, overflow: 'hidden', justifyContent: 'center' }}>
          <ImageBackground source={MUR_GRAFFITI} resizeMode="cover" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: c.bg === '#000000' ? 0.32 : 0.22 }} />
          <Svg pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H * 1.15 }}>
            <Defs>
              <LinearGradient id="fondu" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={c.bg} stopOpacity={1} />
                <Stop offset="0.18" stopColor={c.bg} stopOpacity={0} />
                <Stop offset="0.82" stopColor={c.bg} stopOpacity={0} />
                <Stop offset="1" stopColor={c.bg} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#fondu)" />
          </Svg>
          <View accessible accessibilityRole="header" accessibilityLabel={`${t('legend.1')} ${t('legend.2')} ${t('legend.3')}`}>
            {['legend.1', 'legend.2', 'legend.3'].map((k, n) => (
              <Text
                key={k}
                style={{ fontFamily: polices.display, fontSize: W * 0.115, lineHeight: W * 0.115 * 0.98, textAlign: 'center', color: n === 1 ? P.orange : c.fg, textShadowColor: c.bg === '#000000' ? 'rgba(0,0,0,0.55)' : 'transparent', textShadowRadius: 40, textShadowOffset: { width: 0, height: 6 } }}
              >
                {t(k)}
              </Text>
            ))}
          </View>
          {flottantes.map((it, n) => {
            const pos = [[4, 3, 0.35, -5], [66, 1, 0.15, 5], [67, 66, 0.5, -3], [5, 63, 0.25, 4], [37, 80, 0.6, -6]][n];
            const centre = yLegende + H * 0.575 - H / 2;
            return (
              <Animated.View
                key={it.id}
                style={{
                  position: 'absolute',
                  left: `${pos[0]}%`,
                  top: `${pos[1]}%`,
                  width: W * 0.27,
                  borderWidth: 5,
                  borderColor: '#fff',
                  borderRadius: 18,
                  backgroundColor: '#fff',
                  overflow: 'hidden',
                  transform: [
                    { translateY: scrollY.interpolate({ inputRange: [centre - H, centre + H], outputRange: [H * pos[2], -H * pos[2]] }) },
                    { rotate: `${pos[3]}deg` },
                  ],
                }}
              >
                <Pressable onPress={() => ouvrirFiche(it)} accessibilityRole="button" accessibilityLabel={it.titre}>
                  <Image source={it.miniature} style={{ width: '100%', aspectRatio: 4 / 5, borderRadius: 13 }} resizeMode="cover" />
                </Pressable>
              </Animated.View>
            );
          })}
        </View>

        {/* ================= BANDE FINE ================= */}
        <View style={{ height: 120, overflow: 'hidden', marginVertical: 20 }} pointerEvents="none">
          <Scotch texte={t('tape.band2a')} rotation={-3} top={26} />
          <Scotch texte={t('tape.band2b')} rotation={2.5} top={62} fond={P.orange} encre="#fff" duree={58000} inverse />
        </View>

        {/* ================= DERNIERS SLAPS ================= */}
        <View style={{ paddingTop: 90, paddingHorizontal: PAD, paddingBottom: 60 }}>
          <View style={{ gap: 16, marginBottom: 26 }}>
            <StickerTexte texte={t('st.cases')} couleur={P.coral} rotation={-6} large style={{ marginLeft: 6, marginBottom: 10 }} />
            <Mono style={{ color: P.orange }}>{t('cases.kicker')}</Mono>
            <Text accessibilityRole="header" style={{ fontFamily: polices.display, fontSize: Math.max(34, Math.min(W * 0.096, 64)), lineHeight: Math.max(34, Math.min(W * 0.096, 64)) * 0.95, color: c.fg }}>
              {t('cases.title')}
            </Text>
          </View>
          <Paquet deck={deck} t={t} locale={locale} ouvrirFiche={ouvrirFiche} buzz={buzz} largeur={W - 2 * PAD} />
        </View>

        {/* ================= SÉRIE + BADGES ================= */}
        <View style={{ marginTop: 20, paddingHorizontal: PAD, gap: mesures.gap }}>
          <View style={{ backgroundColor: P.brun, borderRadius: mesures.r, padding: 22, gap: 10 }}>
            <Mono style={{ color: P.coral }}>{t('streak.kicker')}</Mono>
            <Text style={{ fontFamily: polices.display, fontSize: 150, lineHeight: 130, color: '#fff', paddingTop: 10 }}>{String(moi.serie).padStart(2, '0')}</Text>
            <Text style={{ fontFamily: polices.display, fontSize: 26, color: '#fff' }}>{t('streak.lbl')}</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, marginBottom: 4 }}>
              {[...t('streak.week')].map((j, k) => {
                const d = moi.semaine[k];
                return (
                  <View
                    key={k}
                    style={{
                      flex: 1,
                      maxWidth: 46,
                      aspectRatio: 1,
                      borderRadius: 99,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: d.today ? P.orange : d.got ? '#fff' : 'transparent',
                      borderWidth: d.got || d.today ? 0 : 1.5,
                      borderColor: 'rgba(255,255,255,0.4)',
                    }}
                  >
                    <Text style={{ fontFamily: polices.monoBold, fontSize: 12, color: d.today ? '#fff' : d.got ? P.brun : '#fff' }}>{j}</Text>
                  </View>
                );
              })}
            </View>
            <TexteRiche
              texte={moi.prochain ? t('streak.p', { n: moi.prochain.reste, badge: t('badge.' + moi.prochain.id) }) : t('streak.all')}
              style={{ fontFamily: polices.body, fontSize: 15, lineHeight: 21, color: 'rgba(255,255,255,0.75)' }}
              styleB={{ color: '#fff' }}
            />
          </View>
          <StickerTexte texte={t('st.streak')} couleur={P.bordeaux} rotation={5} style={{ position: 'absolute', left: PAD + 10, top: -14 }} />
          <View style={{ borderRadius: mesures.r, borderWidth: 1, borderColor: c.line, backgroundColor: c.cell, padding: 18, gap: 16 }}>
            <Mono style={{ color: P.orange }}>Badges</Mono>
            {/* mon rang : il monte avec le nombre de badges gagnés */}
            {(() => {
              const n = moi.badges.filter((b) => b.got).length;
              const r = rang(n);
              const seuil = [0, 4, 8, 13][r] ?? null;
              return (
                <View style={{ gap: 4 }}>
                  <Mono style={{ fontSize: 9.5, color: c.dim }}>{t('niveau.rank')}</Mono>
                  <Text style={{ fontFamily: polices.display, fontSize: 30, lineHeight: 32, color: c.fg }}>{t('niveau.' + r)}</Text>
                  <Mono style={{ fontSize: 9.5, color: c.dim }}>
                    {n} / {moi.badges.length}
                    {r < 4 ? ' — ' + t('niveau.next', { n: seuil - n, r: t('niveau.' + (r + 1)) }) : ''}
                  </Mono>
                </View>
              );
            })()}
            {NIVEAUX.map((niv) => {
              const groupe = moi.badges.filter((b) => b.niveau === niv);
              const gagnes = groupe.filter((b) => b.got).length;
              return (
                <View key={niv} style={{ gap: 12, marginTop: 6 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', borderTopWidth: 1, borderTopColor: c.line, paddingTop: 12 }}>
                    <Text style={{ fontFamily: polices.display, fontSize: 20, color: c.fg }}>{t('niveau.' + niv)}</Text>
                    <Mono style={{ fontSize: 9.5, color: gagnes === groupe.length ? P.orange : c.dim }}>
                      {gagnes} / {groupe.length}
                    </Mono>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
                    {groupe.map((b, k) => {
                      const nom = t('badge.' + b.id);
                      const w = (W - 2 * PAD - 36 - 20) / 3;
                      return (
                        <Badge
                          key={b.id}
                          b={b}
                          nom={nom}
                          w={w}
                          col={k % 3}
                          rangee={W - 2 * PAD - 36}
                          ouvert={badgeOuvert === b.id}
                          onPress={() => {
                            buzz(true);
                            setBadgeOuvert((o) => (o === b.id ? null : b.id));
                          }}
                          c={c}
                          t={t}
                        />
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* ================= SLAP IT ================= */}
        {/* la View mesure la position : ImageBackground donne onLayout à son image (toujours à 0), pas à son cadre */}
        <View onLayout={(e) => setYCta(e.nativeEvent.layout.y)}>
        <ImageBackground source={MUR_NOIR} resizeMode="cover" style={{ paddingTop: 100, paddingHorizontal: PAD, paddingBottom: 30, alignItems: 'center', gap: 26, marginTop: 30, backgroundColor: '#0a0a0a', overflow: 'hidden' }}>
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)' }} />
          <Pressable onPress={() => ouvrirEventail(!fanOuvert.current)} accessibilityRole="button" accessibilityLabel="Slap It" onLayout={(e) => setYEventail(e.nativeEvent.layout.y)} style={{ width: '100%', height: 250 }}>
            {[[P.coral, P.white], [P.bordeaux, P.white], [P.ink, P.orange], [P.violet, P.white], [P.brun, P.white]].map(([bg, fg], k) => {
              const i = k - 2;
              return (
                <Animated.View
                  key={k}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: 0,
                    marginLeft: -59,
                    zIndex: 5 - i * i,
                    transform: [
                      { translateX: Animated.multiply(ouverture, i * W * 0.1) },
                      { translateY: Animated.multiply(ouverture, i * i * 6) },
                      { rotate: ouverture.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${i * 8}deg`] }) },
                    ],
                  }}
                >
                  <Sticker bg={bg} fg={fg} line={fg} width={118} />
                </Animated.View>
              );
            })}
          </Pressable>
          <StickerTexte texte="Spot It" couleur={P.violet} rotation={-7} style={{ alignSelf: 'center', marginBottom: -40 }} />
          <Text style={{ fontFamily: polices.display, fontSize: Math.max(54, W * 0.17), color: '#fff' }} numberOfLines={1}>
            Slap It
          </Text>
          <View style={{ width: '100%', marginTop: 60, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 16, alignItems: 'center' }}>
            <Text style={[mono, { fontSize: 9.5, color: 'rgba(255,255,255,0.62)' }]}>{t('foot.rights')}</Text>
          </View>
        </ImageBackground>
        </View>
      </Animated.ScrollView>
      <Entete />
    </View>
  );
}
