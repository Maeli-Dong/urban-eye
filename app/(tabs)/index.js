// GALERIE (l'accueil) : toute l'archive, en trois tambours qui tournent (src/components/Galerie.js).
import { useEcranPret } from '../../src/slap/contexte';
import Galerie from '../../src/components/Galerie';

export default function Accueil() {
  useEcranPret('index');
  return <Galerie />;
}
