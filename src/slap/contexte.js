// SLAP : ce que tous les écrans partagent.
// La langue, le mode jour/nuit, les vibrations, les captures de la base,
// la fiche ouverte, le petit message (toast) et la transition entre onglets.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { lireCaptures } from '../api';
import { modes } from '../theme';
import { LOCALES, traduire } from './i18n';
// Les réglages restent d'une ouverture à l'autre
import { ecrire, lire } from './stockage';

const Contexte = createContext(null);

export function SlapProvider({ children }) {
  const [lang, setLangEtat] = useState(() => lire('slap-lang', 'fr'));
  const [mode, setModeEtat] = useState(() => lire('slap-mode', 'dark'));
  const [vibrations, setVibrationsEtat] = useState(() => lire('slap-haptics', true));
  const [boards, setBoards] = useState(() => lire('slap-boards', { m1: [], m2: [], m3: [] }));

  // Les captures de la base : 'chargement', 'ok' ou 'erreur'
  const [captures, setCaptures] = useState([]);
  const [etat, setEtat] = useState('chargement');

  const [fiche, setFiche] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [wipeDe, setWipeDe] = useState(null);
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
      filtreDemande,
      setFiltreDemande,
      gps,
      setGps,
      boards,
      ajouterBoard: (board, id) => {
        if (boards[board].includes(id)) return false;
        const b = { ...boards, [board]: [id, ...boards[board]] };
        setBoards(b);
        ecrire('slap-boards', b);
        return true;
      },
    }),
    [lang, t, mode, vibrations, buzz, captures, etat, recharger, fiche, toastMsg, wipeDe, filtreDemande, gps, boards]
  );

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export const useSlap = () => useContext(Contexte);
