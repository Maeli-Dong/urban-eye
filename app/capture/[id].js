// La page d'une capture : /capture/<id> (NT 15, AMM 17).
// Elle lit UNE capture sur le serveur (lireCapture) : photo, titre, lieu, date, catégorie, auteur
// et, pour ma fiche personnelle, la hauteur. Id inconnu : « Capture introuvable » et un retour.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { lireCapture } from '../../src/api';
import { useSlap } from '../../src/slap/contexte';
import { lireDate, reference } from '../../src/slap/donnees';
import { mesures, palette, polices } from '../../src/theme';
import { EtiquetteFamille, Meta } from '../../src/components/Fiche';
import { Bouton, ICONES, Icone, Mono } from '../../src/components/ui';

export default function PageCapture() {
  const { id } = useLocalSearchParams();
  const { c, t, locale } = useSlap();
  const { top, bottom } = useSafeAreaInsets();
  // 'chargement', 'ok', 'introuvable' ou 'erreur'
  const [etat, setEtat] = useState('chargement');
  const [capture, setCapture] = useState(null);

  const charger = useCallback(async () => {
    setEtat('chargement');
    try {
      const trouvee = await lireCapture(id);
      if (trouvee === null) {
        setEtat('introuvable');
        return;
      }
      setCapture(trouvee);
      setEtat('ok');
    } catch (erreur) {
      console.log('Capture :', erreur.message);
      setEtat('erreur');
    }
  }, [id]);

  useEffect(() => {
    charger();
  }, [charger]);

  const retour = () => (router.canGoBack() ? router.back() : router.navigate('/'));
  const fermer = <Icone d={ICONES.fermer} label={t('aria.close')} onPress={retour} />;

  if (etat !== 'ok') {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: top + 14, paddingHorizontal: mesures.pad }}>
        {fermer}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          {etat === 'chargement' && <ActivityIndicator size="large" color={palette.orange} />}
          {etat === 'chargement' && <Mono style={{ color: c.dim }}>{t('g.loading')}</Mono>}
          {etat === 'introuvable' && (
            <>
              <Text accessibilityRole="header" style={{ fontFamily: polices.display, fontSize: 40, color: c.fg, textAlign: 'center' }}>
                {t('cap.notFound')}
              </Text>
              <Text style={{ fontFamily: polices.body, fontSize: 15, color: c.dim, textAlign: 'center' }}>{t('cap.notFoundLead', { id })}</Text>
              <Bouton label={t('cap.back')} onPress={() => router.navigate('/')} />
            </>
          )}
          {etat === 'erreur' && (
            <>
              <Text style={{ fontFamily: polices.body, fontSize: 16, color: c.fg, textAlign: 'center' }}>{t('g.error')}</Text>
              <Bouton label={t('g.retry')} onPress={charger} />
              <Bouton label={t('cap.back')} ghost onPress={retour} />
            </>
          )}
        </View>
      </View>
    );
  }

  const d = lireDate(capture.date);
  const gps = capture.lat === null ? '—' : `${capture.lat.toFixed(4)}, ${capture.lng.toFixed(4)}`;
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: top + 14, paddingBottom: bottom + 30, paddingHorizontal: mesures.pad, gap: 14 }}>
      {fermer}
      <View style={{ height: 380, borderRadius: 22, overflow: 'hidden', backgroundColor: '#000' }}>
        <Image source={capture.image} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel={capture.titre} />
        <View style={{ position: 'absolute', left: 12, top: 12 }}>
          <EtiquetteFamille cat={capture.categorie} t={t} />
        </View>
      </View>
      <View style={{ backgroundColor: '#161616', borderRadius: 22, padding: 16, gap: 10 }}>
      <Mono style={{ color: 'rgba(255,255,255,0.6)' }}>
        {reference(capture)} — {capture.auteur}
      </Mono>
      <Text accessibilityRole="header" style={{ fontFamily: polices.display, fontSize: 36, lineHeight: 38, color: '#fff' }}>
        {capture.titre}
      </Text>
      <Meta
        lignes={[
          [t('m.place'), capture.lieu],
          ['GPS', gps],
          [t('m.date'), d.toLocaleDateString(locale)],
          [t('m.by'), capture.auteur],
          [t('m.height'), capture.hauteur === null || capture.hauteur === undefined ? '—' : capture.hauteur + ' cm'],
        ]}
      />
      </View>
    </ScrollView>
  );
}
