// Une tuile photo, comme une carte de la galerie : la photo arrondie et la pastille de sa famille.
// Utilisée par « Tes Slaps » et les moodboards du profil. Les boutons (children) se posent en haut à droite.
import { memo } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { CATS, polices } from '../theme';
import Forme from './Forme';

function Tuile({ item, largeur, onPress, children }) {
  const cat = CATS[item.categorie] ?? CATS.stickers;
  return (
    <View style={{ width: largeur, height: largeur * 1.25 }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${item.titre}, ${item.lieu}`}
        style={{ flex: 1, borderRadius: 18, overflow: 'hidden', backgroundColor: '#000' }}
      >
        <Image source={item.miniature} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <View style={{ position: 'absolute', left: 6, bottom: 6, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.68)', paddingVertical: 4, paddingLeft: 5, paddingRight: 8, borderRadius: 99 }}>
          <Forme cat={item.categorie} size={11} />
          <Text style={{ fontFamily: polices.mono, fontSize: 8.5, letterSpacing: 0.5, color: '#fff' }}>{cat.short}</Text>
        </View>
      </Pressable>
      {children ? <View style={{ position: 'absolute', top: 6, right: 6, gap: 6 }}>{children}</View> : null}
    </View>
  );
}

export default memo(Tuile);

// Un petit bouton rond posé sur une tuile (photo de profil, supprimer)
export function PetitBouton({ label, onPress, actif = false, children }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: actif ? '#FF4610' : 'rgba(0,0,0,0.7)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' }}
    >
      {children}
    </Pressable>
  );
}
