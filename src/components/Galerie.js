// LA GALERIE EN TAMBOURS : trois « tambours » de photos qui tournent, chacun à sa vitesse et dans son sens.
// Utilisée par l'onglet Galerie (toutes les captures), et par le profil : « Tes Slaps » et chaque moodboard
// (source = leurs photos, titre = leur nom, fermer = la croix pour revenir).
// Au doigt : on fait tourner un tambour ; toucher une photo ouvre sa fiche.
// En haut : les familles et la loupe (recherche par titre, sans accents ni majuscules).
// En bas : le numéro et le titre de la photo de face ; le sélecteur isole un tambour en grand (« solo »).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, PanResponder, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { useSlap } from '../slap/contexte';
import { normaliser } from '../slap/donnees';
import { CAT_ORDER, CATS, mesures, palette, polices } from '../theme';
import Entete from './Entete';
import Forme from './Forme';
import Tambour from './Tambour';
import { Bouton, ICONES, Icone, Mono, Puce } from './ui';

const SPEEDS = [0.16, -0.11, 0.21]; // cartes / seconde (signe = sens)
const MIN_CARDS = 12; // sous ce nombre on duplique, pour boucler sans trou
const NB = 3; // gsm : 3 bandes horizontales
const mod = (a, n) => ((a % n) + n) % n;

// mélange toujours pareil pour un même tambour (graine)
function shuffle(a, seed) {
  let s = seed * 9301 + 49297;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Galerie({ source = null, titre = null, fermer = null, actions = null }) {
  const { c, t, captures: toutes, etat, recharger, ouvrirFiche, buzz, filtreDemande, setFiltreDemande } = useSlap();
  // l'onglet montre toute l'archive ; le profil, seulement ses photos (mes slaps, un moodboard)
  const captures = source ?? toutes;
  // ouverte depuis le profil : pas de barre d'onglets en bas
  const navH = fermer ? 0 : mesures.navH;
  const { top, bottom } = useSafeAreaInsets();
  const [taille, setTaille] = useState(null);
  const [filtre, setFiltre] = useState(null);
  const [saisie, setSaisie] = useState('');
  const [query, setQuery] = useState('');
  const [ouverte, setOuverte] = useState(false);
  const [solo, setSolo] = useState(-1);
  const [shown, setShown] = useState(-1);
  const [reduire, setReduire] = useState(false);
  const numero = useRef(new Animated.Value(1)).current;
  const largeurLoupe = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduire);
  }, []);

  // La page Concept a demandé une famille : on l'applique en arrivant
  useFocusEffect(
    useCallback(() => {
      if (filtreDemande !== null && !source) {
        setFiltre(filtreDemande);
        setFiltreDemande(null);
      }
    }, [filtreDemande, setFiltreDemande, source])
  );

  // la recherche attend que la frappe se calme (160 ms)
  useEffect(() => {
    const id = setTimeout(() => setQuery(saisie), 160);
    return () => clearTimeout(id);
  }, [saisie]);

  const list = useMemo(() => {
    const nq = normaliser(query.trim());
    return captures.filter((x) => (!filtre || x.categorie === filtre) && (!nq || normaliser(x.titre).includes(nq)));
  }, [captures, filtre, query]);

  // ---------- Les tambours : chacun a toutes les photos, dans son propre ordre ----------
  const drums = useMemo(() => {
    if (!list.length) return [];
    return Array.from({ length: NB }, (_, k) => {
      // Assez de photos : chaque tambour en prend un tiers (46 photos = 3 × ~15 cartes au lieu de 3 × 46).
      // Moins de cartes à l'écran, c'est moins de photos à décoder et à animer : la galerie ne rame plus.
      const toutes = list.map((_, i) => i);
      const part = list.length >= NB * MIN_CARDS ? toutes.filter((i) => i % NB === k) : toutes;
      let items = shuffle(part, k + 1);
      const base = items.slice();
      while (items.length < MIN_CARDS) items = items.concat(base);
      const f = k * 1.7;
      const D = { k, items, n: items.length, f, target: f, v: 0, speed: SPEEDS[k], hold: 0, drag: false, t0: 0, front: -1 };
      D.anim = new Animated.Value(f);
      D.focus = new Animated.Value(k === 0 ? 1 : 0);
      // pilote natif : la galerie envoie f, le téléphone place les cartes
      Animated.timing(D.anim, { toValue: f, duration: 0, useNativeDriver: true }).start();
      Animated.timing(D.focus, { toValue: k === 0 ? 1 : 0, duration: 0, useNativeDriver: true }).start();
      return D;
    });
  }, [list]);

  const focus = useRef(0);
  const soloRef = useRef(-1);
  soloRef.current = solo;

  useEffect(() => {
    focus.current = 0;
    setShown(-1);
    setSolo(-1);
  }, [drums]);

  const setFocus = useCallback(
    (k) => {
      if (k === focus.current) return;
      drums[focus.current]?.focus.setValue(0);
      focus.current = k;
      drums[k]?.focus.setValue(1);
      drums[k].front = -1;
    },
    [drums]
  );

  // ---------- La boucle : à chaque image, chaque tambour avance ou se cale sur une photo ----------
  useEffect(() => {
    if (!drums.length) return;
    let last = 0;
    let raf;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      for (const D of drums) {
        const pause = D.drag || now < D.hold || D.k === soloRef.current;
        if (pause) {
          D.v += (0 - D.v) * Math.min(1, dt * 6);
          if (!D.drag) D.target += (Math.round(D.target) - D.target) * Math.min(1, dt * 8); // se cale sur une photo
          D.f += (D.target - D.f) * Math.min(1, dt * 9);
        } else {
          D.v += ((reduire ? 0 : D.speed) - D.v) * Math.min(1, dt * 1.2); // reprise en douceur
          D.f += D.v * dt;
          D.target = D.f;
        }
        // on garde f entre 0 et n (la boucle est la même)
        if (D.f >= D.n || D.f < 0) {
          const k = Math.floor(D.f / D.n) * D.n;
          D.f -= k;
          D.target -= k;
          D.t0 -= k;
        }
        D.anim.setValue(D.f);
        if (D.k === focus.current) {
          const front = mod(Math.round(D.f), D.n);
          if (front !== D.front) {
            D.front = front;
            setShown(D.items[front]);
          }
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [drums, reduire]);

  // le numéro saute quand la photo de face change
  useEffect(() => {
    numero.setValue(0);
    Animated.spring(numero, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start();
  }, [shown, numero]);

  // ---------- Le doigt : glisser fait tourner le tambour ----------
  const pans = useMemo(
    () =>
      drums.map((D) => {
        const axe = () => (D.k === soloRef.current ? 'y' : 'x');
        // « Capture » : le tambour prend le doigt dès qu'il bouge, même s'il a commencé sur une photo
        // (sinon la photo gardait le doigt et il fallait un grand geste)
        // 10 px : un doigt qui touche une photo bouge toujours un peu ; en dessous, c'est un toucher (la fiche s'ouvre)
        const bouge = (_, g) => (axe() === 'x' ? Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) : Math.abs(g.dy) > 10);
        return PanResponder.create({
          onMoveShouldSetPanResponder: bouge,
          onMoveShouldSetPanResponderCapture: bouge,
          onPanResponderTerminationRequest: () => false,
          onPanResponderGrant: () => {
            D.drag = true;
            D.t0 = D.target;
            setFocus(D.k);
          },
          onPanResponderMove: (_, g) => {
            const s = D.taille || 100;
            D.target = D.t0 - (axe() === 'x' ? g.dx : g.dy) / (s * 0.9);
          },
          onPanResponderRelease: (_, g) => {
            D.drag = false;
            // Au moindre geste : la carte suivante (ou la précédente). Un geste rapide en passe plusieurs.
            const d = D.target - D.t0;
            const vitesse = Math.abs(axe() === 'x' ? g.vx : g.vy);
            const pas = Math.max(1, Math.round(Math.abs(d)) + Math.floor(vitesse * 1.5));
            D.target = Math.round(D.t0) + (d === 0 ? 0 : Math.sign(d) * pas);
            D.hold = performance.now() + 2500;
          },
          onPanResponderTerminate: () => {
            D.drag = false;
            D.hold = performance.now() + 2500;
          },
        });
      }),
    [drums, setFocus]
  );

  // ---------- Mise en page : la zone libre entre les familles (en haut) et le panneau (en bas) ----------
  const W = taille?.w ?? 0;
  const H = taille?.h ?? 0;
  const yFiltres = top + 76;
  const y0 = yFiltres + 36 + 6;
  const infoBas = bottom + navH + 22;
  const y1 = H - infoBas - 86 - 6;
  const zoneH = Math.max(200, y1 - y0);
  const placer = (k) => {
    if (k === solo) {
      // solo : un seul tambour vertical, en grand (la bande a pivoté)
      const cw = Math.min(W * 0.78, zoneH * 0.6 * 0.8);
      return { axe: 'y', cw, ch: cw / 0.8, zone: { x: 0, y: y0, w: W, h: zoneH } };
    }
    const h = zoneH / NB;
    const ch = h - 22;
    return { axe: 'x', cw: Math.min(ch * 1.25, W * 0.6), ch, zone: { x: 0, y: y0 + h * k, w: W, h } };
  };

  const entrerSolo = (k) => {
    buzz();
    if (k < 0 || k === solo) {
      if (solo >= 0) drums[solo].hold = performance.now() + 1200;
      setSolo(-1);
      return;
    }
    setFocus(k);
    drums[k].target = Math.round(drums[k].f);
    setSolo(k);
  };

  const ouvrirCarte = (D, i) => {
    setFocus(D.k);
    D.hold = performance.now() + 2500;
    ouvrirFiche(list[i]);
  };
  // une fonction stable pour les cartes (sinon elles se redessinent toutes à chaque photo de face)
  const ouvrirRef = useRef(ouvrirCarte);
  ouvrirRef.current = ouvrirCarte;
  const onCarte = useCallback((D, i) => ouvrirRef.current(D, i), []);

  const choisirFamille = (f) => {
    buzz();
    setFiltre(f);
  };

  const ouvrirLoupe = (oui) => {
    setOuverte(oui);
    Animated.spring(largeurLoupe, { toValue: oui ? 1 : 0, friction: 8, tension: 60, useNativeDriver: false }).start();
  };

  const toutAfficher = () => {
    setSaisie('');
    setQuery('');
    setFiltre(null);
    ouvrirLoupe(false);
  };

  const it = shown >= 0 ? list[shown] : list[0];
  const gc = it ? CATS[it.categorie]?.color ?? palette.orange : palette.orange;
  const mots = it ? it.titre.toUpperCase().split(' ') : [];
  const moitie = Math.ceil(mots.length / 2);
  const vide = etat === 'ok' && !list.length;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }} onLayout={(e) => setTaille({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {/* le halo de la couleur de la famille affichée (.g-stage::before) */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="halo" cx="50%" cy="50%" rx="60%" ry="50%">
            <Stop offset="0" stopColor={gc} stopOpacity={0.3} />
            <Stop offset="0.7" stopColor={gc} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#halo)" />
      </Svg>

      {taille &&
        drums.map((D, k) => {
          const p = placer(k);
          D.taille = p.axe === 'x' ? p.cw : p.ch;
          return (
            <Tambour
              key={`${k}-${list.length}-${filtre}-${query}`}
              D={D}
              list={list}
              axe={p.axe}
              cw={p.cw}
              ch={p.ch}
              zone={p.zone}
              visible={solo < 0 || solo === k}
              panHandlers={pans[k]?.panHandlers}
              onCarte={onCarte}
            />
          );
        })}

      {/* le haut se fond dans le noir derrière l'en-tête et les familles */}
      <Svg pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: top + 136 }}>
        <Defs>
          <LinearGradient id="haut" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.7" stopColor={c.bg} stopOpacity={1} />
            <Stop offset="1" stopColor={c.bg} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#haut)" />
      </Svg>

      {/* les familles (.g-filters) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ position: 'absolute', top: yFiltres, left: 0, right: 64 }}
        contentContainerStyle={{ gap: 8, paddingLeft: mesures.pad, paddingRight: 12 }}
      >
        <Puce on={!filtre} onPress={() => choisirFamille(null)} fond={c.bg}>
          {t('g.all')}
        </Puce>
        {CAT_ORDER.map((id) => (
          <Puce key={id} on={filtre === id} cur={it?.categorie === id} curColor={gc} onPress={() => choisirFamille(id)} fond={c.bg} accessibilityLabel={t('cat.' + id)}>
            <Forme cat={id} size={14} />
            <Mono gras style={{ color: filtre === id ? c.bg : c.fg }}>
              {CATS[id].short}
            </Mono>
          </Puce>
        ))}
      </ScrollView>

      {/* la loupe : un rond qui s'ouvre en champ (.g-search) */}
      <Animated.View
        style={{
          position: 'absolute',
          zIndex: 3,
          top: top + 74,
          right: mesures.pad,
          height: 36,
          width: largeurLoupe.interpolate({ inputRange: [0, 1], outputRange: [36, Math.max(36, W - 2 * mesures.pad)] }),
          borderRadius: 999,
          backgroundColor: c.cell,
          borderWidth: ouverte ? 2 : 1,
          borderColor: ouverte ? palette.orange : c.line,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: 9,
          paddingRight: 3,
          gap: 8,
          overflow: 'hidden',
        }}
      >
        <Pressable onPress={() => ouvrirLoupe(true)} accessibilityRole="search" accessibilityLabel={t('g.searchAria')} hitSlop={8}>
          <Svg width={15} height={15} viewBox="0 0 24 24">
            <Path d={ICONES.loupe} fill="none" stroke={c.fg} strokeWidth={2} strokeLinecap="round" opacity={0.75} />
          </Svg>
        </Pressable>
        {ouverte && (
          <TextInput
            autoFocus
            value={saisie}
            onChangeText={setSaisie}
            onBlur={() => !saisie && ouvrirLoupe(false)}
            placeholder={t('g.search')}
            placeholderTextColor={c.dim}
            returnKeyType="search"
            accessibilityLabel={t('g.searchAria')}
            style={{ flex: 1, height: '100%', color: c.fg, fontFamily: polices.body500, fontSize: 14, padding: 0 }}
          />
        )}
        {!!saisie && (
          <Pressable
            onPress={() => setSaisie('')}
            accessibilityRole="button"
            accessibilityLabel={t('g.clear')}
            style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.fg, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: c.bg, fontSize: 18, lineHeight: 20 }}>×</Text>
          </Pressable>
        )}
      </Animated.View>

      {/* le sélecteur de tambour (.g-pick) */}
      {!!drums.length && (
        <View
          style={{
            position: 'absolute',
            alignSelf: 'center',
            bottom: bottom + navH + 118,
            flexDirection: 'row',
            gap: 4,
            padding: 5,
            borderRadius: 999,
            backgroundColor: c.bg === '#000000' ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.55)',
            borderWidth: 1,
            borderColor: c.line,
          }}
        >
          {[-1, ...drums.map((D) => D.k)].map((k) => {
            const on = k >= 0 && k === solo;
            return (
              <Pressable
                key={k}
                onPress={() => entrerSolo(k)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={k < 0 ? t('g.all') : t('g.drum', { n: k + 1 })}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: on ? gc : 'transparent' }}
              >
                {k >= 0 && <View style={{ width: 12, height: 7, borderRadius: 2, borderWidth: 1.5, borderColor: on ? '#fff' : c.fg, opacity: 0.7 }} />}
                <Text style={{ fontFamily: polices.monoBold, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase', color: on ? '#fff' : c.fg }}>
                  {k < 0 ? t('g.all') : String(k + 1).padStart(2, '0')}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* le panneau du bas : numéro + titre de la photo de face (.g-info) */}
      {it && (
        <View
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel={`${String(shown + 1).padStart(2, '0')}, ${it.titre}`}
          style={{
            position: 'absolute',
            left: mesures.pad,
            right: mesures.pad,
            bottom: infoBas,
            minHeight: 86,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
            paddingVertical: 12,
            paddingLeft: 16,
            paddingRight: 88,
            borderRadius: 26,
            backgroundColor: c.cell,
            borderWidth: 1,
            borderColor: c.line,
          }}
        >
          <Animated.View style={{ transform: [{ scaleY: numero.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) }, { translateY: numero.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -10, 0] }) }] }}>
            <Svg width={String(Math.max(shown, 0) + 1).padStart(2, '0').length * 44} height={58}>
              <SvgText x={0} y={50} fontFamily={polices.display} fontSize={56} fill={gc} stroke="#fff" strokeWidth={1.5}>
                {String(Math.max(shown, 0) + 1).padStart(2, '0')}
              </SvgText>
            </Svg>
          </Animated.View>
          <Text style={{ flex: 1, fontFamily: polices.display, fontSize: 18, lineHeight: 19, color: c.fg }} numberOfLines={3}>
            {mots.slice(0, moitie).join(' ')}
            {'\n'}
            {mots.slice(moitie).join(' ')}
          </Text>
          <Mono style={{ position: 'absolute', right: 18, top: 14, fontSize: 10, color: c.dim }}>
            {String(Math.max(shown, 0) + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
          </Mono>
        </View>
      )}

      {/* rien trouvé (.g-empty) */}
      {source && !source.length && (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 30 }]} pointerEvents="box-none">
          <Text style={{ fontFamily: polices.display, fontSize: 40, lineHeight: 44, color: c.fg, textAlign: 'center' }}>{t('g.empty')}</Text>
          <Mono style={{ color: c.dim, textAlign: 'center', lineHeight: 18 }}>{t('board.empty')}</Mono>
        </View>
      )}

      {vide && !!captures.length && (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 30 }]} pointerEvents="box-none">
          <Text style={{ fontFamily: polices.display, fontSize: 54, lineHeight: 56, color: c.fg, textAlign: 'center' }}>{t('g.empty')}</Text>
          <Mono style={{ color: c.dim, textAlign: 'center', lineHeight: 18 }}>
            {query ? t('g.noTitle', { q: query }) + (filtre ? t('g.inCat', { cat: t('cat.' + filtre) }) : '') + '.' : t('g.noCat')}
          </Mono>
          <Bouton label={t('g.reset')} ghost onPress={toutAfficher} style={{ marginTop: 10 }} />
        </View>
      )}

      {/* le serveur ne répond pas */}
      {etat === 'erreur' && !captures.length && (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 30 }]}>
          <Text style={{ fontFamily: polices.display, fontSize: 40, lineHeight: 44, color: c.fg, textAlign: 'center' }}>{t('g.error')}</Text>
          <Bouton label={t('g.retry')} onPress={recharger} />
        </View>
      )}

      {fermer ? (
        <View style={{ position: 'absolute', top: top + 14, left: mesures.pad, right: mesures.pad, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Icone d={ICONES.fermer} label={t('aria.close')} onPress={fermer} />
          <Text accessibilityRole="header" numberOfLines={1} style={{ flex: 1, fontFamily: polices.display, fontSize: 30, lineHeight: 34, color: c.fg }}>
            {titre}
          </Text>
          <Mono style={{ color: c.dim }}>{captures.length}</Mono>
          {actions}
        </View>
      ) : (
        <Entete />
      )}
    </View>
  );
}
