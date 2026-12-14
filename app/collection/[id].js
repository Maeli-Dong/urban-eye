// Une collection du profil, en tambours comme la galerie : « Tes Slaps » (/collection/mes-slaps)
// ou un moodboard (/collection/<id du moodboard>). Toucher une photo ouvre sa fiche.
// Un moodboard se renomme (crayon) ou se supprime (poubelle) depuis son en-tête.
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSlap } from '../../src/slap/contexte';
import Galerie from '../../src/components/Galerie';
import { Bouton, ICONES, Icone, Mono } from '../../src/components/ui';
import { mesures, palette, polices } from '../../src/theme';

export default function Collection() {
  const { id } = useLocalSearchParams();
  const { c, t, captures, mesSlaps, boards, nomBoard, renommerBoard, supprimerBoard, buzz, toast } = useSlap();
  const board = boards.find((b) => b.id === id);
  // null, 'renommer' ou 'supprimer' : la petite fenêtre ouverte
  const [fenetre, setFenetre] = useState(null);
  const [nom, setNom] = useState('');
  const source = useMemo(() => {
    if (id === 'mes-slaps') return mesSlaps;
    if (!board) return [];
    return board.ids.map((x) => captures.find((c) => c.id === x)).filter(Boolean);
  }, [id, mesSlaps, board, captures]);
  const titre = id === 'mes-slaps' ? t('me.mine') : board ? nomBoard(board) : 'Moodboard';
  const fermer = () => (router.canGoBack() ? router.back() : router.navigate('/profil'));

  const ouvrirRenommer = () => {
    setNom(titre);
    setFenetre('renommer');
  };
  const enregistrer = () => {
    if (!nom.trim()) return;
    renommerBoard(board.id, nom);
    buzz();
    toast(t('toast.boardRenamed'));
    setFenetre(null);
  };
  const supprimer = () => {
    setFenetre(null);
    supprimerBoard(board.id);
    buzz(true);
    toast(t('toast.boardDeleted'));
    fermer();
  };

  const actions = board ? (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Icone d={ICONES.crayon} label={t('board.rename')} onPress={ouvrirRenommer} />
      <Icone d={ICONES.poubelle} label={t('board.delete')} onPress={() => setFenetre('supprimer')} couleur={palette.coral} />
    </View>
  ) : null;

  return (
    <View style={{ flex: 1 }}>
      <Galerie source={source} titre={titre} fermer={fermer} actions={actions} />
      <Modal visible={!!fenetre} transparent animationType="fade" onRequestClose={() => setFenetre(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <Pressable onPress={() => setFenetre(null)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: mesures.pad }}>
            {/* le carton : un toucher dedans ne ferme pas la fenêtre */}
            <Pressable onPress={() => {}} style={{ backgroundColor: c.cell, borderRadius: mesures.r, borderWidth: 1, borderColor: c.line, padding: 20, gap: 14 }}>
              {fenetre === 'renommer' ? (
                <>
                  <Text accessibilityRole="header" style={{ fontFamily: polices.display, fontSize: 26, lineHeight: 28, color: c.fg }}>
                    {t('board.renameTitle')}
                  </Text>
                  <TextInput
                    autoFocus
                    value={nom}
                    onChangeText={setNom}
                    maxLength={40}
                    onSubmitEditing={enregistrer}
                    returnKeyType="done"
                    selectTextOnFocus
                    accessibilityLabel={t('board.renameTitle')}
                    placeholder={t('board.namePh')}
                    placeholderTextColor={c.dim}
                    style={{ borderWidth: 2, borderColor: palette.orange, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, color: c.fg, fontFamily: polices.body500, fontSize: 16 }}
                  />
                  <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'flex-end' }}>
                    <Bouton label={t('board.cancel')} ghost petit onPress={() => setFenetre(null)} />
                    <Bouton label={t('board.save')} petit onPress={enregistrer} disabled={!nom.trim()} />
                  </View>
                </>
              ) : (
                <>
                  <Text accessibilityRole="header" style={{ fontFamily: polices.display, fontSize: 26, lineHeight: 28, color: c.fg }}>
                    {t('board.deleteTitle', { nom: titre })}
                  </Text>
                  <Mono style={{ color: c.dim, lineHeight: 18 }}>{t('board.deleteHint')}</Mono>
                  <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'flex-end' }}>
                    <Bouton label={t('board.cancel')} ghost petit onPress={() => setFenetre(null)} />
                    <Bouton label={t('board.delete')} petit onPress={supprimer} />
                  </View>
                </>
              )}
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
