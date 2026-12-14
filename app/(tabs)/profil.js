// PROFIL : on feuillette le fichier des profils avant de tomber sur le sien (« FIND »),
// puis les chiffres montent : slaps, jours de série, spots, badges — calculés sur MES slaps
// (les captures dont je suis l'auteur). Ta récolte, tes slaps (photo de profil, supprimer),
// tes moodboards, et les réglages :
// langue, mode jour / nuit, vibrations, crédits des photos.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Easing, Image, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { supprimerCapture } from '../../src/api';
import { useSlap } from '../../src/slap/contexte';
import { statistiques } from '../../src/slap/donnees';
import { LANGS } from '../../src/slap/i18n';
import { CAT_ORDER, CATS, mesures, palette, polices } from '../../src/theme';
import Entete from '../../src/components/Entete';
import Forme from '../../src/components/Forme';
import { Mono } from '../../src/components/ui';
import Tuile, { PetitBouton } from '../../src/components/Tuile';

const MOI = { nom: 'Maeli', no: 142 };
const FAKE = [
  ['Lou', '@lou.tags', 'Ixelles'], ['Inès', '@ines.rso', 'Schaerbeek'], ['Milan', '@milan.bxl', 'Anderlecht'],
  ['Nour', '@nour.zine', 'Molenbeek'], ['Théo', '@theo.typo', 'Forest'], ['Yara', '@yara.slp', 'Etterbeek'],
  ['Jules', '@jules.krak', 'Uccle'], ['Lina', '@lina.neon', 'Jette'], ['Adam', '@adam.ptx', 'Laeken'],
  ['Zoé', '@zoe.zine', 'Saint-Josse'], ['Rayan', '@rayan.wtf', 'Evere'], ['Maya', '@maya.paste', 'Koekelberg'],
];

// Un chiffre qui monte de 0 à sa valeur (U.count)
function Compteur({ valeur, depart, style }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!depart) return;
    const t0 = performance.now();
    let raf;
    const pas = (t) => {
      const k = Math.min(1, (t - t0) / 1000);
      setN(Math.round(valeur * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [valeur, depart]);
  return <Text style={style}>{n}</Text>;
}

// Une fiche du fichier (copie de l'en-tête du profil)
function FicheProfil({ p, c, t, me, match }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: mesures.r, borderWidth: 1, borderColor: c.line, backgroundColor: c.cell, overflow: 'hidden' }}>
      <View style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: '#fff', overflow: 'hidden', backgroundColor: p.color }}>
        {p.pic && <Image source={p.pic} style={{ width: '100%', height: '100%' }} />}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Mono style={{ color: palette.orange }}>N° {String(p.no).padStart(4, '0')}</Mono>
        <Text numberOfLines={1} style={{ fontFamily: polices.display, fontSize: 46, lineHeight: 50, color: c.fg }}>
          {p.name}
        </Text>
        <Mono numberOfLines={1} style={{ color: c.dim }}>
          {p.bio}
        </Mono>
      </View>
      {me && match && (
        <View style={{ position: 'absolute', right: 18, top: '50%', marginTop: -20, paddingHorizontal: 12, paddingVertical: 3, borderWidth: 3, borderColor: palette.orange, borderRadius: 10, transform: [{ rotate: '-12deg' }] }}>
          <Text style={{ fontFamily: polices.display, fontSize: 24, color: palette.orange }}>FIND</Text>
        </View>
      )}
    </View>
  );
}

export default function Profil() {
  const { extraBadges, c, t, captures, mesSlaps, lang, setLang, mode, basculerMode, vibrations, basculerVibrations, boards, nomBoard, retirerDuBoard, buzz, ouvrirFiche, retirer, toast, avatarId, choisirAvatar } = useSlap();
  const { top, bottom } = useSafeAreaInsets();
  const { width: W } = useWindowDimensions();
  // Tous les chiffres viennent de MES slaps : leur nombre, la série, les spots, la récolte, les badges
  const s = useMemo(() => statistiques(mesSlaps, new Date(), extraBadges), [mesSlaps, extraBadges]);
  // Ma photo de profil : le slap choisi, sinon mon premier
  const avatar = useMemo(() => mesSlaps.find((x) => x.id === avatarId) ?? mesSlaps[0] ?? null, [mesSlaps, avatarId]);
  const [choixAvatar, setChoixAvatar] = useState(false);
  // 3 tuiles par ligne dans une cellule (marges : la page et la cellule)
  const largeurTuile = (W - 2 * mesures.pad - 36 - 16) / 3;

  const mettreEnProfil = (it) => {
    choisirAvatar(it.id);
    buzz();
    toast(t('toast.avatar'));
  };
  const supprimer = (it) => {
    Alert.alert(t('sheet.delete'), t('sheet.confirm', { t: it.titre }), [
      { text: t('sheet.cancel'), style: 'cancel' },
      {
        text: t('sheet.delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await supprimerCapture(it.id);
            retirer(it.id);
            if (avatarId === it.id) choisirAvatar(null);
            toast(t('toast.deleted'));
          } catch (erreur) {
            Alert.alert(t('sheet.delete'), erreur.message);
          }
        },
      },
    ]);
  };

  // ---------- LA RECHERCHE DANS LE FICHIER ----------
  const [chasse, setChasse] = useState(false);
  const [i, setI] = useState(0);
  const [match, setMatch] = useState(false);
  const [compte, setCompte] = useState(false);
  const voile = useRef(new Animated.Value(1)).current;
  const feuille = useRef(new Animated.Value(0)).current;
  const minuteurs = useRef([]);

  const fakes = useMemo(
    () =>
      FAKE.map(([name, handle, city], k) => ({
        name,
        bio: `${handle} — ${city}`,
        no: 1000 + ((k * 397) % 8000),
        color: CATS[CAT_ORDER[k % 4]].color,
        pic: captures.length ? captures[(k * 5 + 3) % captures.length].miniature : null,
      })),
    [captures]
  );
  const moi = { name: MOI.nom, bio: t('me.bio'), no: MOI.no, color: palette.orange, pic: avatar?.miniature };
  const fichier = [...fakes, moi];

  const finir = useCallback(() => {
    minuteurs.current.forEach(clearTimeout);
    minuteurs.current = [];
    Animated.timing(voile, { toValue: 0, duration: 450, useNativeDriver: true }).start(() => setChasse(false));
    setCompte(true);
  }, [voile]);

  useFocusEffect(
    useCallback(() => {
      setCompte(false);
      setMatch(false);
      setI(0);
      AccessibilityInfo.isReduceMotionEnabled().then((r) => {
        if (r) return finir();
        voile.setValue(1);
        setChasse(true);
        // rythme : démarre doucement, s'emballe, puis ralentit sur la fin (suspense)
        const N = FAKE.length;
        let tps = 450;
        for (let k = 0; k < N; k++) {
          const x = k / (N - 1);
          const d = Math.round(60 + 260 * (x < 0.3 ? (0.3 - x) / 0.3 : Math.pow((x - 0.3) / 0.7, 2.2)));
          minuteurs.current.push(
            setTimeout(() => {
              feuille.setValue(0);
              Animated.timing(feuille, { toValue: 1, duration: Math.max(160, d * 1.4), easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
              setI(k + 1);
              buzz();
            }, tps)
          );
          tps += d;
        }
        minuteurs.current.push(
          setTimeout(() => {
            setMatch(true);
            buzz(true);
          }, tps + 200)
        );
        minuteurs.current.push(setTimeout(finir, tps + 1100));
      });
      return () => {
        minuteurs.current.forEach(clearTimeout);
        minuteurs.current = [];
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [finir])
  );

  const tot = Math.max(1, Object.values(s.split).reduce((a, b) => a + b, 0));
  const stats = [
    [s.total, 'me.slaps', palette.orange],
    [s.serie, 'me.days', mode === 'dark' ? palette.violetClair : palette.violet],
    [s.spots, 'me.spots', palette.coral],
    [s.badges.filter((b) => b.got).length, 'me.badges', mode === 'dark' ? palette.bordeauxClair : palette.bordeaux],
  ];
  const cellule = { borderRadius: mesures.r, borderWidth: 1, borderColor: c.line, backgroundColor: c.cell, padding: 18, overflow: 'hidden' };
  const h3 = { fontFamily: polices.display, fontSize: 28, lineHeight: 30, color: c.fg, marginBottom: 18 };
  const ligne = { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: c.line };
  const etiquette = { fontFamily: polices.body700, fontSize: 15, color: c.fg };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: top + 72 + 10, paddingBottom: mesures.navH + 30 + bottom, paddingHorizontal: mesures.pad }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: mesures.gap }}>
          {/* ---------- QUI ---------- */}
          <View style={[cellule, { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 16 }]}>
            <Pressable
              onPress={() => mesSlaps.length && setChoixAvatar(true)}
              accessibilityRole="button"
              accessibilityLabel={t('me.pickHint')}
              style={{ padding: 3, borderRadius: 50, backgroundColor: palette.orange }}
            >
              <View style={{ width: 92, height: 92, borderRadius: 46, borderWidth: 4, borderColor: '#fff', overflow: 'hidden', backgroundColor: '#000' }}>
                {avatar && <Image source={avatar.miniature} style={{ width: '100%', height: '100%' }} accessibilityIgnoresInvertColors />}
              </View>
            </Pressable>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Mono style={{ color: palette.orange }}>{t('me.kicker')}</Mono>
              <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: polices.display, fontSize: Math.max(62, Math.min(W * 0.18, 140)) * 0.85, color: c.fg }}>
                {MOI.nom}
              </Text>
              <Mono style={{ color: c.dim }}>{t('me.bio')}</Mono>
            </View>
          </View>

          {/* ---------- LES CHIFFRES ---------- */}
          {stats.map(([v, cle, col]) => (
            <View key={cle} style={{ width: (W - 2 * mesures.pad - mesures.gap) / 2, minHeight: 140, justifyContent: 'flex-end', gap: 4, padding: 18, borderRadius: mesures.r, borderWidth: 2.5, borderColor: col }}>
              <Compteur valeur={v} depart={compte} style={{ fontFamily: polices.display, fontSize: 64, lineHeight: 60, color: col }} />
              <Mono>{t(cle)}</Mono>
            </View>
          ))}

          {/* ---------- TA RÉCOLTE ---------- */}
          <View style={[cellule, { width: '100%' }]}>
            <Text accessibilityRole="header" style={h3}>
              {t('me.haul')}
            </Text>
            <View style={{ flexDirection: 'row', height: 22, borderRadius: 99, overflow: 'hidden', gap: 3, marginBottom: 14 }}>
              {CAT_ORDER.map((id) => (
                <View key={id} style={{ flex: s.split[id] || 0.0001, minWidth: 6, backgroundColor: CATS[id].color }} />
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 8 }}>
              {CAT_ORDER.map((id) => (
                <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Forme cat={id} size={12} />
                  <Mono style={{ fontSize: 10 }}>
                    {t('cat.' + id)} {Math.round((s.split[id] / tot) * 100)}%
                  </Mono>
                </View>
              ))}
            </View>
          </View>

          {/* ---------- TES SLAPS ---------- */}
          <View style={[cellule, { width: '100%' }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text accessibilityRole="header" style={h3}>
                {t('me.mine')}
              </Text>
              <Mono style={{ color: c.dim }}>{mesSlaps.length}</Mono>
            </View>
            {mesSlaps.length === 0 ? (
              <Text style={{ fontFamily: polices.body, fontSize: 14, color: c.dim }}>{t('me.mineEmpty')}</Text>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {mesSlaps.map((it) => (
                  <Tuile key={it.id} item={it} largeur={largeurTuile} onPress={() => ouvrirFiche(it)}>
                    <PetitBouton label={t('sheet.avatar')} actif={avatar?.id === it.id} onPress={() => mettreEnProfil(it)}>
                      <Text style={{ color: '#fff', fontSize: 13 }}>★</Text>
                    </PetitBouton>
                    <PetitBouton label={t('sheet.delete')} onPress={() => supprimer(it)}>
                      <Text style={{ color: '#fff', fontSize: 13 }}>✕</Text>
                    </PetitBouton>
                  </Tuile>
                ))}
              </View>
            )}
          </View>

          {/* ---------- MOODBOARDS ---------- */}
          <View style={[cellule, { width: '100%' }]}>
            <Text accessibilityRole="header" style={h3}>
              Moodboards
            </Text>
            <View style={{ gap: 22 }}>
              {boards.map((b) => {
                const items = b.ids.map((id) => captures.find((x) => x.id === id)).filter(Boolean);
                return (
                  <View key={b.id} style={{ gap: 10 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                      <Text style={{ flex: 1, fontFamily: polices.display, fontSize: 19, lineHeight: 22, color: c.fg }}>{nomBoard(b)}</Text>
                      <Mono style={{ fontSize: 9.5, color: c.dim }}>{t('board.refs', { n: items.length })}</Mono>
                    </View>
                    {items.length === 0 ? (
                      <Text style={{ fontFamily: polices.body, fontSize: 13, color: c.dim }}>{t('board.empty')}</Text>
                    ) : (
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                        {items.map((it) => (
                          <Tuile key={it.id} item={it} largeur={largeurTuile} onPress={() => ouvrirFiche(it)}>
                            <PetitBouton label={t('board.remove')} onPress={() => retirerDuBoard(b.id, it.id)}>
                              <Text style={{ color: '#fff', fontSize: 13 }}>✕</Text>
                            </PetitBouton>
                          </Tuile>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>

          {/* ---------- RÉGLAGES ---------- */}
          <View style={[cellule, { width: '100%' }]}>
            <Text accessibilityRole="header" style={h3}>
              {t('me.settings')}
            </Text>
            <View style={ligne}>
              <Text style={etiquette}>{t('lang.label')}</Text>
              <View style={{ flexDirection: 'row', gap: 4, padding: 3, borderRadius: 99, borderWidth: 1, borderColor: c.line }}>
                {LANGS.map((l) => (
                  <Pressable
                    key={l}
                    onPress={() => setLang(l)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: l === lang }}
                    style={{ paddingVertical: 6, paddingHorizontal: 11, borderRadius: 99, backgroundColor: l === lang ? palette.orange : 'transparent' }}
                  >
                    <Text style={{ fontFamily: polices.monoBold, fontSize: 10.5, color: l === lang ? '#fff' : c.fg }}>{l.toUpperCase()}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <Pressable style={ligne} onPress={basculerMode} accessibilityRole="button">
              <Text style={etiquette}>{t('me.mode')}</Text>
              <Mono gras style={{ color: palette.orange }}>
                {t(mode === 'dark' ? 'me.night' : 'me.day')}
              </Mono>
            </Pressable>
            <Pressable style={ligne} onPress={basculerVibrations} accessibilityRole="switch" accessibilityState={{ checked: vibrations }}>
              <Text style={etiquette}>{t('me.haptics')}</Text>
              <Mono gras style={{ color: palette.orange }}>
                {vibrations ? 'On' : 'Off'}
              </Mono>
            </Pressable>
            <Pressable style={ligne} onPress={() => router.push('/credits')} accessibilityRole="link">
              <Text style={etiquette}>{t('me.credits')}</Text>
              <Mono gras style={{ color: palette.orange }}>
                ↗
              </Mono>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* ---------- LE FICHIER QUI DÉFILE ---------- */}
      {chasse && (
        <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 60, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', opacity: voile }}>
          <Pressable style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} onPress={finir} accessibilityLabel={t('me.skip')} />
          <View pointerEvents="none" style={{ position: 'absolute', top: top + 92, flexDirection: 'row', gap: 16 }}>
            <Mono style={{ color: c.dim }}>{t(match ? 'me.found' : 'me.hunt')}</Mono>
            <Mono>{String(fichier[Math.min(i, fichier.length - 1)].no).padStart(4, '0')} / 1208</Mono>
          </View>
          <View pointerEvents="none" style={{ width: Math.min(W * 0.88, 520), height: 150 }}>
            {fichier
              .map((p, k) => ({ p, k }))
              .filter(({ k }) => k >= i - 1 && k < i + 4)
              .reverse()
              .map(({ p, k }) => {
                const pos = k - i;
                const part = pos < 0;
                return (
                  <Animated.View
                    key={k}
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: 0,
                      bottom: 0,
                      opacity: part ? feuille.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : Math.max(0, 1 - pos * 0.2),
                      transform: part
                        ? [{ perspective: 1400 }, { translateY: feuille.interpolate({ inputRange: [0, 1], outputRange: [0, -45] }) }, { rotateX: feuille.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '100deg'] }) }]
                        : [{ translateY: -14 * pos }, { scale: 1 - pos * 0.04 }],
                    }}
                  >
                    <FicheProfil p={p} c={c} t={t} me={k === fichier.length - 1} match={match} />
                  </Animated.View>
                );
              })}
          </View>
          <Mono pointerEvents="none" style={{ position: 'absolute', bottom: mesures.navH + 30 + bottom, fontSize: 9.5, color: c.dim }}>
            {t('me.skip')}
          </Mono>
        </Animated.View>
      )}
      <Modal visible={choixAvatar} transparent animationType="fade" onRequestClose={() => setChoixAvatar(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)' }} onPress={() => setChoixAvatar(false)} accessibilityLabel={t('aria.close')} />
        <View style={{ position: 'absolute', left: 8, right: 8, bottom: bottom + 8, maxHeight: '80%', borderRadius: mesures.r, backgroundColor: c.cell, padding: 18 }}>
          <Text accessibilityRole="header" style={h3}>
            {t('me.pick')}
          </Text>
          <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {mesSlaps.map((it) => (
              <Tuile
                key={it.id}
                item={it}
                largeur={largeurTuile}
                onPress={() => {
                  mettreEnProfil(it);
                  setChoixAvatar(false);
                }}
              >
                {avatar?.id === it.id ? (
                  <PetitBouton label={t('sheet.isAvatar')} actif onPress={() => setChoixAvatar(false)}>
                    <Text style={{ color: '#fff', fontSize: 13 }}>★</Text>
                  </PetitBouton>
                ) : null}
              </Tuile>
            ))}
          </ScrollView>
        </View>
      </Modal>
      <Entete />
    </View>
  );
}
