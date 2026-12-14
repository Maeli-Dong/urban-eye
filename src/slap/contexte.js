// SLAP : ce que tous les écrans partagent.
// La langue, le mode jour/nuit, les vibrations, les captures de la base,
// la fiche ouverte, le petit message (toast) et la transition entre onglets.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { lireCaptures } from '../api';
import { modes } from '../theme';
import { LOCALES, traduire } from './i18n';
import { estAMoi } from './donnees';
// Les réglages restent d'une ouverture à l'autre
import { ecrire, lire } from './stockage';

const Contexte = createContext(null);

export function SlapProvider({ children }) {
  const [lang, setLangEtat] = useState(() => lire('slap-lang', 'fr'));
  const [mode, setModeEtat] = useState(() => lire('slap-mode', 'dark'));
  const [vibrations, setVibrationsEtat] = useState(() => lire('slap-haptics', true));
  // Les moodboards : une liste de { id, nom (ou cle de traduction), ids des captures }.
  // Les trois de départ ont un nom traduit ; ceux que je crée gardent le nom que je leur donne.
  const [boards, setBoards] = useState(() => {
    const v2 = lire('slap-boards-v2', null);
    if (v2) return v2;
    const ancien = lire('slap-boards', { m1: [], m2: [], m3: [] });
    return ['m1', 'm2', 'm3'].map((id) => ({ id, cle: 'board.' + id, ids: ancien[id] ?? [] }));
  });
  // Ma photo de profil : l'id d'un de mes slaps (null = mon premier slap)
  const [avatarId, setAvatarId] = useState(() => lire('slap-avatar', null));
  // L'heure de chaque slap envoyé depuis ce téléphone (le serveur ne garde que la date) : badge Oiseau de nuit
  const [heures, setHeures] = useState(() => lire('slap-heures', {}));

  // Les captures de la base : 'chargement', 'ok' ou 'erreur'
  const [captures, setCaptures] = useState([]);
  const [etat, setEtat] = useState('chargement');

  const [fiche, setFiche] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [wipeDe, setWipeDe] = useState(null);
  // Le dernier écran qui s'est affiché : la transition attend lui avant de repartir
  const [ecranPret, setEcranPret] = useState(null);
  // La famille demandée par la page Concept, que la galerie applique en arrivant
  const [filtreDemande, setFiltreDemande] = useState(null);
  // La dernière position connue, pour la pastille GPS de l'en-tête
  const [gps, setGps] = useState(null);

  const recharger = useCallback(async () => {
    try {
      const liste = await lireCaptures();
      setCaptures(liste);
      setEtat('ok');
      return liste;
    } catch (erreur) {
      console.log('Captures :', erreur.message);
      setEtat('erreur');
      return null;
    }
  }, []);

  useEffect(() => {
    recharger();
  }, [recharger]);

  const t = useCallback((cle, vars) => traduire(lang, cle, vars), [lang]);

  const buzz = useCallback(
    (fort = false) => {
      if (!vibrations) return;
      Haptics.impactAsync(fort ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    },
    [vibrations]
  );

  const valeur = useMemo(
    () => ({
      lang,
      locale: LOCALES[lang],
      setLang: (l) => {
        setLangEtat(l);
        ecrire('slap-lang', l);
      },
      t,
      mode,
      c: modes[mode],
      basculerMode: () => {
        const m = mode === 'dark' ? 'light' : 'dark';
        setModeEtat(m);
        ecrire('slap-mode', m);
      },
      vibrations,
      basculerVibrations: () => {
        setVibrationsEtat(!vibrations);
        ecrire('slap-haptics', !vibrations);
      },
      buzz,
      captures,
      etat,
      recharger,
      // une capture supprimée disparaît tout de suite de l'écran
      retirer: (id) => setCaptures((l) => l.filter((x) => x.id !== id)),
      fiche,
      ouvrirFiche: (capture) => {
        setFiche(capture);
        buzz();
      },
      fermerFiche: () => setFiche(null),
      toastMsg,
      toast: (html) => setToastMsg({ html, cle: Date.now() }),
      wipeDe,
      wipe: (route) => setWipeDe({ route, cle: Date.now() }),
      ecranPret,
      signalerPret: (route) => setEcranPret({ route, a: Date.now() }),
      filtreDemande,
      setFiltreDemande,
      gps,
      setGps,
      // mes slaps (pour le profil) : seulement ceux dont je suis l'auteur
      mesSlaps: captures.filter(estAMoi),
      avatarId,
      choisirAvatar: (id) => {
        setAvatarId(id);
        ecrire('slap-avatar', id);
      },
      // ce qu'il faut à statistiques() pour les badges, en plus de mes slaps
      extraBadges: { toutes: captures, boardsCrees: boards.filter((b) => !b.cle).length, heures },
      noterHeure: (id, date = new Date()) => {
        const h = { ...heures, [id]: String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0') };
        setHeures(h);
        ecrire('slap-heures', h);
      },
      boards,
      nomBoard: (b) => (b.cle ? t(b.cle) : b.nom),
      // ajoute une capture à un moodboard ; false si elle y est déjà
      ajouterBoard: (boardId, id) => {
        const b = boards.find((x) => x.id === boardId);
        if (!b || b.ids.includes(id)) return false;
        const liste = boards.map((x) => (x.id === boardId ? { ...x, ids: [id, ...x.ids] } : x));
        setBoards(liste);
        ecrire('slap-boards-v2', liste);
        return true;
      },
      // crée un moodboard (avec une première capture, si elle est donnée) ; rend son id
      creerBoard: (nom, id = null) => {
        const nouveau = { id: 'b' + Date.now(), nom: nom.trim().slice(0, 40), ids: id === null ? [] : [id] };
        const liste = [...boards, nouveau];
        setBoards(liste);
        ecrire('slap-boards-v2', liste);
        return nouveau.id;
      },
      // renomme un moodboard (même ceux de départ : le nom choisi remplace la traduction)
      renommerBoard: (boardId, nom) => {
        const propre = nom.trim().slice(0, 40);
        if (!propre) return;
        const liste = boards.map((x) => (x.id === boardId ? { id: x.id, nom: propre, ids: x.ids } : x));
        setBoards(liste);
        ecrire('slap-boards-v2', liste);
      },
      // supprime un moodboard (les captures, elles, restent dans l'archive)
      supprimerBoard: (boardId) => {
        const liste = boards.filter((x) => x.id !== boardId);
        setBoards(liste);
        ecrire('slap-boards-v2', liste);
      },
      retirerDuBoard: (boardId, id) => {
        const liste = boards.map((x) => (x.id === boardId ? { ...x, ids: x.ids.filter((y) => y !== id) } : x));
        setBoards(liste);
        ecrire('slap-boards-v2', liste);
      },
    }),
    [lang, t, mode, vibrations, buzz, captures, etat, recharger, fiche, toastMsg, wipeDe, ecranPret, filtreDemande, gps, boards, avatarId, heures]
  );

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export const useSlap = () => useContext(Contexte);

// Chaque onglet l'appelle : « je suis affiché ». La carte de couleur (Wipe) reste devant jusque-là :
// on ne voit plus l'ancienne page pendant que la nouvelle se prépare (Concept est longue à construire).
export function useEcranPret(route) {
  const { signalerPret } = useContext(Contexte);
  useFocusEffect(
    useCallback(() => {
      // une image plus tard : la page est vraiment dessinée
      const id = requestAnimationFrame(() => signalerPret(route));
      return () => cancelAnimationFrame(id);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [route])
  );
}
