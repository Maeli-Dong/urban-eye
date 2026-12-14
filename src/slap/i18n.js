// SLAP : l'interface en 3 langues, EN (par défaut), FR, NL (reprise de Design Slap/js/i18n.js).
// t('clé', { n: 3 }) rend le texte avec {n} remplacé. <b>, <em> et <br> sont lus par TexteRiche.
// Les titres des captures viennent de la base : ils ne sont pas traduits.

export const LANGS = ['en', 'fr', 'nl'];
export const LOCALES = { en: 'en-GB', fr: 'fr-BE', nl: 'nl-BE' };

// [en, fr, nl]
const D = {
  'lang.label': ['Language', 'Langue', 'Taal'],

  // navigation
  'nav.gallery': ['Gallery', 'Galerie', 'Galerij'],
  'nav.conceptShort': ['Concept', 'Concept', 'Concept'],
  'nav.spots': ['Spots', 'Spots', 'Spots'],
  'nav.me': ['Profile', 'Profil', 'Profiel'],
  'aria.home': ['SLAP — home', 'SLAP — accueil', 'SLAP — home'],
  'aria.theme': ['Day / night mode', 'Mode jour / nuit', 'Dag- / nachtmodus'],
  'aria.close': ['Close', 'Fermer', 'Sluiten'],
  'splash.tag': ['Street archive', 'Archive de rue', 'Straatarchief'],

  // transitions
  'wipe.concept': ['The concept', 'Le concept', 'Het concept'],
  'wipe.concept2': ['Slap the street', 'Claque la rue', 'Slap de straat'],
  'wipe.index': ['Gallery', 'Galerie', 'Galerij'],
  'wipe.index2': ['Every capture', 'Toutes les captures', 'Alle vangsten'],
  'wipe.spots': ['Spots', 'Spots', 'Spots'],
  'wipe.spots2': ['Where it sticks', 'Où ça colle', 'Waar het plakt'],
  'wipe.profil': ['Profile', 'Profil', 'Profiel'],
  'wipe.profil2': ['Your haul', 'Ta récolte', 'Jouw buit'],

  // concept : haut de page
  'hero.intro': [
    'Discover the hidden sticker culture of the streets. Snap, collect and share the slaps you find along the way.',
    'Découvre la culture sticker cachée de la rue. Shoote, collectionne et partage les slaps que tu croises en chemin.',
    'Ontdek de verborgen stickercultuur van de straat. Fotografeer, verzamel en deel de slaps die je onderweg tegenkomt.',
  ],
  'hero.hint': [
    'Tap anywhere to slap a sticker. Grab it to move it.',
    'Tape n’importe où pour coller un sticker. Attrape-le pour le déplacer.',
    'Tik ergens om een sticker te plakken. Pak hem vast om hem te verplaatsen.',
  ],
  'hero.side': [
    'Capture in 1 tap. Sorted without reading. Find every trace, geotagged.',
    'Capture en 1 tap. Classe sans lire. Retrouve chaque trace, géolocalisée.',
    'Vastleggen in 1 tik. Sorteren zonder te lezen. Vind elk spoor terug, met locatie.',
  ],
  'tape.hero1': ['SLAP IT ✺ SHOOT ✺ SORT ✺ ARCHIVE ✺ ', 'SLAP IT ✺ SHOOT ✺ CLASSE ✺ ARCHIVE ✺ ', 'SLAP IT ✺ SHOOT ✺ SORTEER ✺ ARCHIVEER ✺ '],
  'tape.hero2': ['BRUSSELS — 2026 — DO NOT PEEL — ', 'BRUXELLES — 2026 — NE PAS DÉCOLLER — ', 'BRUSSEL — 2026 — NIET AFTREKKEN — '],
  'tape.band1a': ['STICK ✺ SHOOT ✺ SORT ✺ REPEAT ✺ ', 'COLLE ✺ SHOOTE ✺ RANGE ✺ RECOMMENCE ✺ ', 'PLAK ✺ SHOOT ✺ SORTEER ✺ HERHAAL ✺ '],
  'tape.band1b': ['EVERY POLE TELLS A STORY — ', 'CHAQUE POTEAU RACONTE UNE HISTOIRE — ', 'ELKE PAAL VERTELT EEN VERHAAL — '],
  'tape.band2a': ['DO NOT PEEL ✺ DO NOT PEEL ✺ ', 'NE PAS DÉCOLLER ✺ NE PAS DÉCOLLER ✺ ', 'NIET AFTREKKEN ✺ NIET AFTREKKEN ✺ '],
  'tape.band2b': ['BRUSSELS — 2026 — STREET ARCHIVE — ', 'BRUXELLES — 2026 — ARCHIVE DE RUE — ', 'BRUSSEL — 2026 — STRAATARCHIEF — '],

  // concept : sections
  'how.kicker': ['How it works', 'Comment ça marche', 'Hoe het werkt'],
  'how.title': ['What is a slap?', 'Un slap, c’est quoi ?', 'Wat is een slap?'],
  'how.lead': [
    'A slap is a sticker that someone stuck on a pole, a sign or a wall. Brussels is covered in them, but nobody really looks. SLAP is an app that turns your walk into a treasure hunt: you take a photo of what you find, and the app keeps it for you.',
    'Un slap, c’est un autocollant que quelqu’un a collé sur un poteau, un panneau ou un mur. Bruxelles en est couverte, mais personne ne les regarde vraiment. SLAP est une appli qui transforme ta balade en chasse au trésor : tu prends en photo ce que tu trouves, et l’appli le garde pour toi.',
    'Een slap is een sticker die iemand op een paal, een bord of een muur heeft geplakt. Brussel hangt er vol mee, maar niemand kijkt echt. SLAP is een app die je wandeling in een schattenjacht verandert: je fotografeert wat je vindt, en de app bewaart het voor je.',
  ],
  'how.s1': [
    'Walk around and keep your eyes open: stickers, old shop signs, graffiti, strange things on the walls.',
    'Promène-toi et ouvre l’œil : autocollants, vieilles enseignes, graffitis, trucs bizarres sur les murs.',
    'Wandel rond en hou je ogen open: stickers, oude uithangborden, graffiti, rare dingen op de muren.',
  ],
  'how.s2': [
    'Take a photo with the app. It notes the place and the date by itself, you just choose the family.',
    'Prends-le en photo avec l’appli. Elle note toute seule le lieu et la date, tu choisis juste la famille.',
    'Neem een foto met de app. Ze noteert zelf de plek en de datum, jij kiest alleen de familie.',
  ],
  'how.s3': [
    'Your photos make up your own street gallery and appear on the map. The more you find, the more badges you win.',
    'Tes photos forment ta propre galerie de rue et apparaissent sur la carte. Plus tu en trouves, plus tu gagnes de badges.',
    'Je foto’s vormen je eigen straatgalerij en verschijnen op de kaart. Hoe meer je vindt, hoe meer badges je wint.',
  ],
  'cats.lead': [
    'Every photo goes into one of four families. Tap one to see its photos.',
    'Chaque photo est rangée dans une des quatre familles. Touche-en une pour voir ses photos.',
    'Elke foto komt in een van de vier families. Tik erop om de foto’s te zien.',
  ],
  'cats.title': ['The streets are<br>your gallery.', 'La rue est<br>ta galerie.', 'De straat is<br>jouw galerij.'],
  'legend.1': ['Every wall', 'Chaque mur', 'Elke muur'],
  'legend.2': ['has a', 'a son', 'heeft een'],
  'legend.3': ['story.', 'histoire.', 'verhaal.'],
  'st.cases': [
    'The streets are full of stories.<br>Capture yours.',
    'La rue est pleine d’histoires.<br>Capture la tienne.',
    'De straat zit vol verhalen.<br>Leg het jouwe vast.',
  ],
  'st.streak': ['COLLECT THE STREETS', 'COLLECTIONNE LA RUE', 'VERZAMEL DE STRAAT'],
  'cases.kicker': ['Latest slaps', 'Derniers slaps', 'Laatste slaps'],
  'cases.title': ['We don’t collect photos. We collect traces.', 'On ne collectionne pas des photos. On collectionne des traces.', 'We verzamelen geen foto’s. We verzamelen sporen.'],
  'cases.prev': ['Prev.', 'Préc.', 'Vorige'],
  'cases.next': ['Next', 'Suiv.', 'Volgende'],
  'ticket.case': ['Case', 'Case', 'Case'],
  'ticket.place': ['Place:', 'Lieu :', 'Plaats:'],
  'ticket.by': ['By:', 'Par :', 'Door:'],
  'streak.kicker': ['Your streak', 'Ta série', 'Jouw reeks'],
  'streak.lbl': ['days in a row', 'jours d’affilée', 'dagen op rij'],
  'streak.p': [
    '<b>{n} more slaps</b> to unlock <em>{badge}</em>.',
    'Encore <b>{n} slaps</b> pour débloquer <em>{badge}</em>.',
    'Nog <b>{n} slaps</b> om <em>{badge}</em> te ontgrendelen.',
  ],
  'streak.all': ['Every badge unlocked. <em>Respect.</em>', 'Tous les badges débloqués. <em>Respect.</em>', 'Alle badges ontgrendeld. <em>Respect.</em>'],
  'streak.week': ['MTWTFSS', 'LMMJVSD', 'MDWDVZZ'],
  'foot.rights': ['© 2026 Dong Maeli — All rights reserved', '© 2026 Dong Maeli — Tous droits réservés', '© 2026 Dong Maeli — Alle rechten voorbehouden'],

  // familles
  'cat.stickers': ['Stickers', 'Stickers', 'Stickers'],
  'cat.enseignes': ['Signs & Type', 'Enseignes & Typo', 'Borden & Typo'],
  'cat.graff': ['Graff & Illus', 'Graff & Illus', 'Graff & Illus'],
  'cat.wtf': ['WTF', 'WTF', 'WTF'],
  'cat.neons': ['Neons', 'Néons', 'Neons'],
  'mood.stickers': ['Slap tags, stickers, mini posters', 'Slap tags, autocollants, mini-affiches', 'Slap tags, stickers, mini-affiches'],
  'mood.enseignes': ['Painted lettering, neon, signage', 'Lettrages peints, néons, signalétique', 'Geschilderde letters, neon, signalisatie'],
  'mood.graff': ['Murals, stencils, throw-ups, tags', 'Fresques, pochoirs, throw-ups, tags', 'Muurschilderingen, stencils, throw-ups, tags'],
  'mood.wtf': ['The absurd, the hijacked, the unexplainable', 'L’absurde, le détourné, l’inexplicable', 'Het absurde, het verdraaide, het onverklaarbare'],
  'mood.neons': ['Lit signs, glowing tubes, night colours', 'Enseignes lumineuses, tubes qui brillent, couleurs de nuit', 'Lichtreclames, gloeiende buizen, nachtkleuren'],

  // badges + moodboards
  'badge.b1': ['First slap', 'Premier slap', 'Eerste slap'],
  'badge.b2': ['7-day streak', '7 jours de série', '7 dagen op rij'],
  'badge.b3': ['Neon hunter', 'Chasseur de néons', 'Neonjager'],
  'badge.b4': ['Pole raider', 'Pilleur de poteaux', 'Palenplunderaar'],
  'badge.b5': ['Marolles rat', 'Rat des Marolles', 'Marollenrat'],
  'badge.b6': ['100 WTF', '100 WTF', '100 WTF'],
  'badge.got': ['Unlocked', 'Débloqué', 'Ontgrendeld'],
  'badge.locked': ['Still to win', 'À gagner', 'Nog te winnen'],
  'badge.b1.d': ['Shoot your very first slap.', 'Prends ton tout premier slap.', 'Schiet je allereerste slap.'],
  'badge.b2.d': ['At least one slap a day, 7 days in a row.', 'Au moins un slap par jour, 7 jours d’affilée.', 'Minstens één slap per dag, 7 dagen op rij.'],
  'badge.b3.d': ['5 slaps in the Neons family.', '5 slaps dans la famille Néons.', '5 slaps in de familie Neons.'],
  'badge.b4.d': ['15 stickers caught on poles and signs.', '15 stickers attrapés sur les poteaux et les panneaux.', '15 stickers gevangen op palen en borden.'],
  'badge.b5.d': ['3 slaps in the Marolles (write « Marolles » in the place).', '3 slaps dans les Marolles (écris « Marolles » dans le lieu).', '3 slaps in de Marollen (schrijf « Marolles » in de plaats).'],
  'badge.b6.d': ['100 WTF slaps. Good luck.', '100 slaps WTF. Bon courage.', '100 WTF-slaps. Succes.'],
  'board.m1': ['Vernacular type', 'Typos vernaculaires', 'Volkse typografie'],
  'board.m2': ['Pitch — skate brand', 'Pitch — marque de skate', 'Pitch — skatemerk'],
  'board.m3': ['Brussels absurd', 'Absurde bruxellois', 'Brussels absurdisme'],
  'board.refs': ['{n} refs', '{n} réfs', '{n} refs'],
  'board.choose': ['Add to which moodboard?', 'Dans quel moodboard ?', 'In welk moodboard?'],
  'board.new': ['New moodboard', 'Nouveau moodboard', 'Nieuw moodboard'],
  'board.namePh': ['Name of a new moodboard', 'Nom d’un nouveau moodboard', 'Naam van een nieuw moodboard'],
  'board.create': ['Create', 'Créer', 'Maken'],
  'board.empty': ['Empty for now: add slaps from their sheet (+ Moodboard).', 'Vide pour l’instant : ajoute des slaps depuis leur fiche (+ Moodboard).', 'Nog leeg: voeg slaps toe vanuit hun fiche (+ Moodboard).'],
  'board.remove': ['Remove from this moodboard', 'Retirer de ce moodboard', 'Uit dit moodboard halen'],

  // galerie
  'g.all': ['All', 'Tout', 'Alles'],
  'g.empty': ['Nothing found.', 'Rien trouvé.', 'Niets gevonden.'],
  'g.reset': ['Show all', 'Tout afficher', 'Alles tonen'],
  'g.search': ['Search a title…', 'Chercher un titre…', 'Zoek een titel…'],
  'g.searchAria': ['Search a slap by title', 'Chercher un slap par titre', 'Zoek een slap op titel'],
  'g.clear': ['Clear', 'Effacer', 'Wissen'],
  'g.noTitle': ['No title contains “{q}”', 'Aucun titre ne contient « {q} »', 'Geen titel bevat “{q}”'],
  'g.inCat': [' in {cat}', ' dans {cat}', ' in {cat}'],
  'g.noCat': ['No slaps in this family.', 'Aucun slap dans cette famille.', 'Geen slaps in deze familie.'],
  'g.loading': ['Loading the archive…', 'Chargement de l’archive…', 'Archief laden…'],
  'g.error': ['The server does not answer.', 'Le serveur ne répond pas.', 'De server antwoordt niet.'],
  'g.retry': ['Try again', 'Réessayer', 'Opnieuw'],
  'g.drum': ['Drum {n}', 'Tambour {n}', 'Trommel {n}'],

  // fiche
  'm.place': ['Place', 'Lieu', 'Plaats'],
  'm.date': ['Date', 'Date', 'Datum'],
  'm.by': ['By', 'Par', 'Door'],
  'cap.notFound': ['Capture not found', 'Capture introuvable', 'Vangst niet gevonden'],
  'cap.notFoundLead': ['No capture has the number {id}.', 'Aucune capture ne porte le numéro {id}.', 'Geen vangst met nummer {id}.'],
  'cap.open': ['Open the capture page', 'Ouvrir la page de la capture', 'Open de vangstpagina'],
  'cap.back': ['Back to the gallery', 'Retour à la galerie', 'Terug naar de galerij'],
  'm.height': ['Height', 'Hauteur', 'Hoogte'],
  'm.time': ['Time', 'Heure', 'Tijd'],
  'm.sort': ['Sorting', 'Classement', 'Sortering'],
  'm.auto': ['Auto — 1 tap', 'Auto — 1 tap', 'Auto — 1 tik'],
  'm.pick': ['Pick one ↓', 'À choisir ↓', 'Kies er één ↓'],
  'm.noGps': ['No position', 'Sans position', 'Geen positie'],
  'sheet.go': ['Go there', 'Y aller', 'Ga erheen'],
  'sheet.delete': ['Delete this slap', 'Supprimer ce slap', 'Deze slap wissen'],
  'sheet.confirm': ['Delete “{t}”? It cannot be undone.', 'Supprimer « {t} » ? Impossible de revenir en arrière.', '“{t}” wissen? Dit kan niet ongedaan worden.'],
  'sheet.cancel': ['Cancel', 'Annuler', 'Annuleren'],
  'sheet.colors': ['Colours of the photo', 'Couleurs de la photo', 'Kleuren van de foto'],
  'sheet.avatar': ['Use as profile picture', 'Mettre en photo de profil', 'Als profielfoto gebruiken'],
  'sheet.isAvatar': ['Profile picture', 'Photo de profil', 'Profielfoto'],
  'toast.avatar': ['<b>New profile picture</b>', '<b>Nouvelle photo de profil</b>', '<b>Nieuwe profielfoto</b>'],
  'toast.board': ['Added to <b>{b}</b>', 'Ajouté à <b>{b}</b>', 'Toegevoegd aan <b>{b}</b>'],
  'toast.boardAlready': ['Already in <b>{b}</b>', 'Déjà dans <b>{b}</b>', 'Al in <b>{b}</b>'],
  'toast.slap': ['<b>+1 slap</b> — {cat} — streak {n} d', '<b>+1 slap</b> — {cat} — série {n} j', '<b>+1 slap</b> — {cat} — reeks {n} d'],
  'toast.deleted': ['<b>Deleted</b>', '<b>Supprimé</b>', '<b>Gewist</b>'],
  'toast.noGps': ['No position for this slap', 'Pas de position pour ce slap', 'Geen positie voor deze slap'],

  // spots
  'spots.kicker': ['06 — Map', '06 — Carte', '06 — Kaart'],
  'spots.last': ['Last slap', 'Dernier slap', 'Laatste slap'],
  'spots.where': ['Address', 'Adresse', 'Adres'],
  'spots.prev': ['Previous spot', 'Spot précédent', 'Vorige spot'],
  'spots.next': ['Next spot', 'Spot suivant', 'Volgende spot'],
  'spots.n': ['{n} slaps', '{n} slaps', '{n} slaps'],
  'spots.none': ['No geotagged slap yet.', 'Encore aucun slap géolocalisé.', 'Nog geen slap met locatie.'],

  // profil
  'me.kicker': ['07 — Profile', '07 — Profil', '07 — Profiel'],
  'me.bio': ['@maeli.slp — street archive, Brussels', '@maeli.slp — archive de rue, Bruxelles', '@maeli.slp — straatarchief, Brussel'],
  'me.hunt': ['Searching the files', 'Recherche dans le fichier', 'Zoeken in het archief'],
  'me.found': ['Profile found', 'Profil trouvé', 'Profiel gevonden'],
  'me.skip': ['Tap to skip', 'Touche pour passer', 'Tik om over te slaan'],
  'me.slaps': ['slaps', 'slaps', 'slaps'],
  'me.days': ['streak days', 'jours de série', 'dagen reeks'],
  'me.spots': ['spots', 'spots', 'spots'],
  'me.badges': ['badges', 'badges', 'badges'],
  'me.haul': ['Your haul', 'Ta récolte', 'Jouw buit'],
  'me.mine': ['Your Slaps', 'Tes Slaps', 'Jouw Slaps'],
  'me.mineEmpty': ['No slap yet: tap the orange button and shoot your first one.', 'Pas encore de slap : touche le bouton orange et prends ton premier.', 'Nog geen slap: tik op de oranje knop en schiet je eerste.'],
  'me.pick': ['Choose your profile picture', 'Choisis ta photo de profil', 'Kies je profielfoto'],
  'me.pickHint': ['Tap your photo to change it', 'Touche ta photo pour la changer', 'Tik op je foto om ze te wijzigen'],
  'me.settings': ['Settings', 'Réglages', 'Instellingen'],
  'me.mode': ['Mode', 'Mode', 'Modus'],
  'me.night': ['Night', 'Nuit', 'Nacht'],
  'me.day': ['Day', 'Jour', 'Dag'],
  'me.haptics': ['Vibrations', 'Vibrations', 'Trillingen'],
  'me.credits': ['Photo credits', 'Crédits photos', 'Fotocredits'],

  // capture
  'cam.hint': ['Tap a family = shoot + sorted', 'Tape une famille = shoot + classé', 'Tik een familie = shoot + gesorteerd'],
  'cam.import': ['Import', 'Importer', 'Importeren'],
  'cam.shutter': ['Shoot', 'Shooter', 'Schieten'],
  'cam.flip': ['Flip camera', 'Retourner', 'Camera omdraaien'],
  'cam.as': ['Shoot as {cat}', 'Shooter en {cat}', 'Schiet als {cat}'],
  'cam.new': ['New slap', 'Nouveau slap', 'Nieuwe slap'],
  'cam.reshoot': ['Reshoot', 'Reshooter', 'Opnieuw'],
  'cam.slapIt': ['Slap it', 'Slap it', 'Slap it'],
  'cam.sending': ['Sending…', 'Envoi…', 'Verzenden…'],
  'cam.title': ['Title', 'Titre', 'Titel'],
  'cam.place': ['Place', 'Lieu', 'Plaats'],
  'cam.height': ['Height (cm)', 'Hauteur (cm)', 'Hoogte (cm)'],
  'cam.heightBad': ['Height: 0 to 400 cm', 'Hauteur : de 0 à 400 cm', 'Hoogte: 0 tot 400 cm'],
  'cam.placeHint': ['Street, neighbourhood…', 'Rue, quartier…', 'Straat, wijk…'],
  'cam.gpsWait': ['Locating…', 'Position…', 'Locatie…'],
  'cam.gpsOff': ['No position', 'Sans position', 'Geen positie'],
  'cam.needTitle': ['Give it a title', 'Donne-lui un titre', 'Geef het een titel'],
  'cam.perm': ['SLAP needs the camera to shoot what you spot in the street.', 'SLAP a besoin de l’appareil photo pour shooter ce que tu repères dans la rue.', 'SLAP heeft de camera nodig om te fotograferen wat je op straat ziet.'],
  'cam.permBtn': ['Allow the camera', 'Autoriser l’appareil photo', 'Camera toestaan'],
  'cam.permSettings': ['Open settings', 'Ouvrir les réglages', 'Instellingen openen'],
  'cam.permDenied': ['Camera refused. You can allow it in the phone settings, or import a photo.', 'Appareil photo refusé. Autorise-le dans les réglages du téléphone, ou importe une photo.', 'Camera geweigerd. Sta het toe in de instellingen, of importeer een foto.'],

  // crédits
  'credits.title': ['Credits', 'Crédits', 'Credits'],
  'credits.lead': ['Demo photos: Wikimedia Commons. Thank you to the photographers.', 'Photos de démo : Wikimedia Commons. Merci aux photographes.', 'Demofoto’s: Wikimedia Commons. Dank aan de fotografen.'],
};

// Le texte d'une clé, dans une langue, avec ses {variables}
export const traduire = (lang, cle, vars) => {
  const ligne = D[cle];
  let s = ligne ? ligne[LANGS.indexOf(lang)] ?? ligne[0] : cle;
  if (vars) {
    for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  }
  return s;
};
