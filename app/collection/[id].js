// Une collection du profil, en tambours comme la galerie : « Tes Slaps » (/collection/mes-slaps)
// ou un moodboard (/collection/<id du moodboard>). Toucher une photo ouvre sa fiche.
import { useMemo } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useSlap } from '../../src/slap/contexte';
import Galerie from '../../src/components/Galerie';

export default function Collection() {
  const { id } = useLocalSearchParams();
  const { t, captures, mesSlaps, boards, nomBoard } = useSlap();
  const board = boards.find((b) => b.id === id);
  const source = useMemo(() => {
    if (id === 'mes-slaps') return mesSlaps;
    if (!board) return [];
    return board.ids.map((x) => captures.find((c) => c.id === x)).filter(Boolean);
  }, [id, mesSlaps, board, captures]);
  const titre = id === 'mes-slaps' ? t('me.mine') : board ? nomBoard(board) : 'Moodboard';
  const fermer = () => (router.canGoBack() ? router.back() : router.navigate('/profil'));
  return <Galerie source={source} titre={titre} fermer={fermer} />;
}
