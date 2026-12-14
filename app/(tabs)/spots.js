// SPOTS : la carte « HUD » noir et blanc du prototype.
// Les captures sont regroupées par lieu et placées par leur latitude / longitude (mapXY).
// Glisser = déplacer la carte ; toucher un point = le choisir ; ‹ › = spot précédent / suivant.
// En bas : le classement des lieux, cliquable.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, PanResponder, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, G, Image as SvgImage, Path, Pattern, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { useEcranPret, useSlap } from '../../src/slap/contexte';
import { grouperSpots, lireDate } from '../../src/slap/donnees';
import { CATS, mesures, palette, polices } from '../../src/theme';
import Entete from '../../src/components/Entete';
import { Mono } from '../../src/components/ui';

const CARTE = require('../../src/assets/slap/carte.jpg');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pad2 = (n) => String(n).padStart(2, '0');

// grille irrégulière : quelques cases éclairées ou pointillées
const GX = [-140, -40, 60, 150, 235, 330, 430, 540];
const GY = [-140, -20, 90, 185, 270, 350, 440, 520, 620];
const SOFT = ['4-3', '2-5', '5-1'];
const DOTS = ['1-4', '5-5', '3-1'];
const PLUS = [[150, 270], [330, 185], [60, 350], [235, 440], [430, 90]];
const QUARTIERS = [['CENTRE', 182, 196], ['MAROLLES', 120, 262], ['SAINT-GILLES', 92, 432], ['IXELLES', 300, 382], ['MOLENBEEK', 20, 110], ['SAINT-JOSSE', 300, 128]];

// 50.8285 → 50° 49′ 42.6″ N
const dms = (v, pos, neg) => {
  const a = Math.abs(v);
  const d = Math.floor(a);
  const m = Math.floor((a - d) * 60);
  const s = ((a - d) * 60 - m) * 60;
  return `${d}° ${pad2(m)}′ ${s.toFixed(1).padStart(4, '0')}″ ${v >= 0 ? pos : neg}`;
};

// les chiffres « défilent » avant de se poser
function useBrouille(texte) {
  const [affiche, setAffiche] = useState(texte);
  useEffect(() => {
    let f = 0;
    const id = setInterval(() => {
      f++;
      setAffiche([...texte].map((ch, i) => (/\d/.test(ch) && i >= (f * texte.length) / 12 ? Math.floor(Math.random() * 10) : ch)).join(''));
      if (f >= 12) {
        clearInterval(id);
        setAffiche(texte);
      }
    }, 32);
    return () => clearInterval(id);
  }, [texte]);
  return affiche;
}

function Grille() {
  const cells = [];
  for (let i = 0; i < GX.length - 1; i++) {
    for (let j = 0; j < GY.length - 1; j++) {
      const k = `${i}-${j}`;
      const r = { x: GX[i], y: GY[j], width: GX[i + 1] - GX[i], height: GY[j + 1] - GY[j] };
      if (SOFT.includes(k)) cells.push(<Rect key={k} {...r} fill="#fff" fillOpacity={0.05} />);
      if (DOTS.includes(k)) cells.push(<Rect key={'d' + k} {...r} fill="url(#mDots)" opacity={0.28} />);
    }
  }
  return cells;
}

export default function Spots() {
  const { c, t, locale, captures, ouvrirFiche, buzz } = useSlap();
  useEcranPret('spots');
  const { top, bottom } = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const g = useMemo(() => grouperSpots(captures), [captures]);
  const [cur, setCur] = useState(0);
  const [o, setO] = useState({ x: 0, y: 0 });
  const [boite, setBoite] = useState({ w: W - 28, h: H * 0.64 });
  const oRef = useRef(o);
  oRef.current = o;
  const glisse = useRef(null);

  const p = g[cur];
  const cat = p ? CATS[p.top] : CATS.stickers;
  const num = useBrouille(pad2(cur + 1));

  // la carte glisse jusqu'au spot choisi
  const centrer = (q) => {
    const to = { x: clamp(200 - q.x, -150, 150), y: clamp(240 - q.y, -150, 150) };
    const from = { ...oRef.current };
    const t0 = performance.now();
    cancelAnimationFrame(glisse.current);
    const pas = (now) => {
      const k = Math.min(1, (now - t0) / 1100);
      const e = 1 - Math.pow(1 - k, 3);
      setO({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e });
      if (k < 1) glisse.current = requestAnimationFrame(pas);
    };
    glisse.current = requestAnimationFrame(pas);
  };

  const choisir = (i) => {
    if (!g.length) return;
    const n = (i + g.length) % g.length;
    setCur(n);
    centrer(g[n]);
    buzz();
  };

  useEffect(() => {
    if (g.length) {
      setCur(0);
      centrer(g[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g]);

  // glisser = déplacer la carte ; toucher = choisir le point le plus proche
  const pan = useMemo(() => {
    let x0 = 0;
    let y0 = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        cancelAnimationFrame(glisse.current);
        x0 = oRef.current.x;
        y0 = oRef.current.y;
      },
      onPanResponderMove: (_, gs) => {
        const k = Math.max(boite.w / 400, boite.h / 480);
        setO({ x: clamp(x0 + gs.dx / k, -170, 170), y: clamp(y0 + gs.dy / k, -170, 170) });
      },
      onPanResponderRelease: (e, gs) => {
        if (Math.abs(gs.dx) + Math.abs(gs.dy) > 5) return;
        const k = Math.max(boite.w / 400, boite.h / 480);
        const sx = (e.nativeEvent.locationX - (boite.w - 400 * k) / 2) / k - oRef.current.x;
        const sy = (e.nativeEvent.locationY - (boite.h - 480 * k) / 2) / k - oRef.current.y;
        let best = -1;
        let dist = 16;
        g.forEach((q, i) => {
          const d = Math.hypot(q.x - sx, q.y - sy);
          if (d < dist) {
            dist = d;
            best = i;
          }
        });
        if (best >= 0) {
          setCur(best);
          buzz();
        }
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, boite]);

  const max = g[0] ? g[0].items.length : 1;
  const d = p ? lireDate(p.last.date) : null;
  const L = -118;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: top + 72, paddingBottom: mesures.navH + 30 + bottom }}>
        <View style={{ paddingTop: 24, paddingHorizontal: mesures.pad, paddingBottom: 22, gap: 6 }}>
          <Mono style={{ color: palette.orange }}>{t('spots.kicker')}</Mono>
          <Text accessibilityRole="header" style={{ fontFamily: polices.display, fontSize: clamp(W * 0.22, 70, 170), lineHeight: clamp(W * 0.22, 70, 170) * 0.9, color: c.fg }}>
            Spots
          </Text>
        </View>

        <View style={{ paddingHorizontal: mesures.pad, gap: mesures.gap }}>
          {/* ---------- LA CARTE ---------- */}
          <View
            onLayout={(e) => setBoite({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
            style={{ height: H * 0.64, borderRadius: mesures.r, overflow: 'hidden', backgroundColor: '#050505' }}
          >
            <View {...pan.panHandlers} style={{ flex: 1 }} accessibilityLabel="Carte des spots, Bruxelles">
              <Svg width="100%" height="100%" viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice">
                <Defs>
                  <Pattern id="mDots" width={5} height={5} patternUnits="userSpaceOnUse">
                    <Circle cx={1} cy={1} r={0.55} fill="#fff" />
                  </Pattern>
                  <RadialGradient id="mGlow">
                    <Stop offset="0" stopColor="#fff" stopOpacity={0.2} />
                    <Stop offset="1" stopColor="#fff" stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <G transform={`translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})`}>
                  <Rect x={-400} y={-400} width={1200} height={1300} fill="#050505" />
                  <SvgImage href={CARTE} x={-140} y={-140} width={680} height={760} preserveAspectRatio="none" opacity={0.85} />
                  <Grille />
                  {p && <Circle cx={p.x} cy={p.y} r={140} fill="url(#mGlow)" />}
                  {GX.map((x) => (
                    <Path key={'x' + x} d={`M${x} -140V620`} stroke="rgba(255,255,255,0.42)" strokeWidth={0.9} />
                  ))}
                  {GY.map((y) => (
                    <Path key={'y' + y} d={`M-140 ${y}H540`} stroke="rgba(255,255,255,0.42)" strokeWidth={0.9} />
                  ))}
                  {PLUS.map(([x, y]) => (
                    <Path key={`${x}${y}`} d={`M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}`} stroke="#fff" strokeWidth={1.1} opacity={0.75} />
                  ))}
                  {QUARTIERS.map(([q, x, y]) => (
                    <SvgText key={q} x={x} y={y} fontFamily={polices.body300} fontSize={6.5} letterSpacing={0.8} fill="#fff" opacity={0.65}>
                      {q}
                    </SvgText>
                  ))}
                  {g.map((q, i) => (
                    <G key={q.place} transform={`translate(${q.x} ${q.y})`}>
                      <Circle r={3 + q.items.length * 0.6} fill="none" stroke={i === cur ? '#fff' : 'rgba(255,255,255,0.5)'} strokeWidth={0.9} />
                      <Circle r={1.7} fill="#fff" />
                    </G>
                  ))}
                  {/* croix de visée + ligne de repère vers le nom */}
                  {p && (
                    <G transform={`translate(${p.x} ${p.y})`}>
                      <Circle r={11} fill="none" stroke="#fff" strokeWidth={1.1} />
                      <Path d="M-18 0H-7M7 0H18M0 -18V-7M0 7V18" stroke="#fff" strokeWidth={1.1} />
                      <Path d={`M0 0H${L}`} stroke="#fff" strokeWidth={0.7} />
                      <Circle cx={L} r={2.2} fill="#fff" />
                      <SvgText x={L} y={-9} fontFamily={polices.body300} fontSize={13} fill="#fff">
                        {p.place.toUpperCase()}
                      </SvgText>
                      <SvgText x={L} y={13} fontFamily={polices.mono} fontSize={5.5} letterSpacing={0.55} fill="rgba(255,255,255,0.7)">
                        {`${p.x.toFixed(1)}, ${p.y.toFixed(1)}`}
                      </SvgText>
                    </G>
                  )}
                </G>
              </Svg>
              {/* le bord de la carte s'assombrit */}
              <Svg pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} width="100%" height="100%">
                <Defs>
                  <RadialGradient id="vig" cx="50%" cy="45%" rx="80%" ry="75%">
                    <Stop offset="0.35" stopColor="#000" stopOpacity={0} />
                    <Stop offset="1" stopColor="#000" stopOpacity={0.82} />
                  </RadialGradient>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#vig)" />
              </Svg>
            </View>

            {/* ---------- LE HUD ---------- */}
            {p ? (
              <>
                <View pointerEvents="none" style={{ position: 'absolute', left: 14, top: 12 }}>
                  <Text style={{ fontFamily: polices.body, fontSize: 11, color: '#fff', opacity: 0.8 }}>Spot</Text>
                  <Text style={{ fontFamily: polices.body200, fontSize: 52, lineHeight: 48, letterSpacing: -2, color: '#fff' }}>{num}</Text>
                  <Text style={{ fontFamily: polices.body, fontSize: 11, color: '#fff', marginTop: 6 }}>▲ {t('spots.n', { n: p.items.length })}</Text>
                </View>
                <View pointerEvents="none" style={{ position: 'absolute', left: 92, top: 24, flexDirection: 'row', gap: 5 }}>
                  {['Live', 'BXL'].map((tag) => (
                    <View key={tag} style={{ width: 16, height: 46, alignItems: 'center', justifyContent: 'center' }}>
                      <View style={{ transform: [{ rotate: '-90deg' }], borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 2, width: 46, alignItems: 'center' }}>
                        <Text style={{ fontFamily: polices.body500, fontSize: 7.5, letterSpacing: 1, textTransform: 'uppercase', color: '#fff' }}>{tag}</Text>
                      </View>
                    </View>
                  ))}
                </View>
                <View style={{ position: 'absolute', top: 14, right: 12, flexDirection: 'row', gap: 8 }}>
                  {[['‹', -1, 'spots.prev'], ['›', 1, 'spots.next']].map(([s, dir, lab]) => (
                    <Pressable
                      key={s}
                      onPress={() => choisir(cur + dir)}
                      accessibilityRole="button"
                      accessibilityLabel={t(lab)}
                      style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Text style={{ fontFamily: polices.body300, fontSize: 17, lineHeight: 19, color: '#fff' }}>{s}</Text>
                    </Pressable>
                  ))}
                </View>
                <Mono pointerEvents="none" style={{ position: 'absolute', top: 54, right: 14, fontSize: 8.5, color: 'rgba(255,255,255,0.45)' }}>
                  © OpenStreetMap
                </Mono>
                <View style={{ position: 'absolute', left: 10, right: 10, bottom: 10, padding: 12, paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)', borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.55)', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    <Text style={{ fontFamily: polices.body200, fontSize: 36, lineHeight: 36, letterSpacing: -1, color: '#fff' }}>
                      {pad2(d.getDate())}.{pad2(d.getMonth() + 1)}
                    </Text>
                    <View style={{ flex: 1, flexDirection: 'row', gap: 12 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: polices.body, fontSize: 9.5, color: '#fff', opacity: 0.55, marginBottom: 2 }}>{t('spots.last')}</Text>
                        <Text style={{ fontFamily: polices.body, fontSize: 9.5, lineHeight: 13, color: '#fff' }} numberOfLines={3}>
                          {p.last.titre}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: polices.body, fontSize: 9.5, color: '#fff', opacity: 0.55, marginBottom: 2 }}>{t('spots.where')}</Text>
                        <Text style={{ fontFamily: polices.body, fontSize: 9.5, lineHeight: 13, color: '#fff' }} numberOfLines={3}>
                          {p.place}
                          {'\n'}
                          {t('cat.' + p.top)}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {p.items.slice(0, 4).map((it) => (
                      <Pressable key={it.id} onPress={() => ouvrirFiche(it)} accessibilityRole="button" accessibilityLabel={it.titre}>
                        <Image source={it.miniature} style={{ width: 38, height: 38, borderRadius: 8 }} />
                      </Pressable>
                    ))}
                  </View>
                </View>
              </>
            ) : (
              <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }} pointerEvents="none">
                <Mono style={{ color: '#fff' }}>{t('spots.none')}</Mono>
              </View>
            )}
          </View>

          {/* ---------- LE CLASSEMENT ---------- */}
          <View style={{ gap: 8 }}>
            {g.slice(0, 7).map((q, i) => (
              <Pressable
                key={q.place}
                onPress={() => choisir(i)}
                accessibilityRole="button"
                accessibilityState={{ selected: i === cur }}
                accessibilityLabel={`${pad2(i + 1)}, ${q.place}, ${t('spots.n', { n: q.items.length })}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  paddingVertical: 10,
                  paddingLeft: 12,
                  paddingRight: 16,
                  borderRadius: 22,
                  borderWidth: i === cur ? 1.5 : 1,
                  borderColor: i === cur ? c.fg : c.line,
                  backgroundColor: c.cell,
                  overflow: 'hidden',
                }}
              >
                <Text style={{ width: 40, fontFamily: polices.display, fontSize: 24, color: palette.orange }}>{pad2(i + 1)}</Text>
                <Image source={q.items[0].miniature} style={{ width: 52, height: 52, borderRadius: 14 }} />
                <Text style={{ flex: 1, fontFamily: polices.display, fontSize: 19, lineHeight: 20, color: c.fg }}>{q.place}</Text>
                <Mono>{q.items.length}</Mono>
                <View style={{ position: 'absolute', left: 0, bottom: 0, height: 4, width: `${(q.items.length / max) * 100}%`, backgroundColor: palette.orange, borderTopRightRadius: 4, borderBottomRightRadius: 4 }} />
              </Pressable>
            ))}
          </View>
          {p && (
            <Mono style={{ color: c.dim, textAlign: 'center', marginTop: 8, lineHeight: 18 }}>
              {dms(p.lat, 'N', 'S')} / {dms(p.lng, 'E', 'W')}
              {'\n'}BXL · {p.items.length} SLAPS · {cat.short} · {d.toLocaleDateString(locale)}
            </Mono>
          )}
        </View>
      </ScrollView>
      <Entete />
    </View>
  );
}
