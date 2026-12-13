// CRÉDITS : les photos de démo viennent de Wikimedia Commons (licences CC0, CC BY, CC BY-SA).
// Le prototype ouvrait CREDITS.json ; ici, la même liste, lisible, avec un lien vers chaque source.
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSlap } from '../src/slap/contexte';
import CREDITS from '../src/slap/credits.json';
import { mesures, palette, polices } from '../src/theme';
import { ICONES, Icone, Mono } from '../src/components/ui';

export default function Credits() {
  const { c, t } = useSlap();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: top + 14, paddingBottom: bottom + 30, paddingHorizontal: mesures.pad, gap: 10 }}>
      <Icone d={ICONES.fermer} label={t('aria.close')} onPress={() => router.back()} />
      <Text accessibilityRole="header" style={{ fontFamily: polices.display, fontSize: 70, lineHeight: 66, color: c.fg, marginTop: 20 }}>
        {t('credits.title')}
      </Text>
      <Text style={{ fontFamily: polices.body, fontSize: 15, lineHeight: 22, color: c.dim, marginBottom: 10 }}>{t('credits.lead')}</Text>
      {CREDITS.map((x) => (
        <Pressable
          key={x.file}
          onPress={() => Linking.openURL(x.source)}
          accessibilityRole="link"
          style={{ padding: 14, borderRadius: 22, borderWidth: 1, borderColor: c.line, backgroundColor: c.cell, gap: 4 }}
        >
          <Mono style={{ color: palette.orange }}>
            {x.file} · {x.license}
          </Mono>
          <Text style={{ fontFamily: polices.body700, fontSize: 14, color: c.fg }}>{x.title}</Text>
          <Text numberOfLines={2} style={{ fontFamily: polices.body, fontSize: 13, color: c.dim }}>
            {x.author} ↗
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
