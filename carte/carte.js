// SLAP (Urban Eye) : la carte web de vos captures.
// Leaflet affiche les tuiles d'OpenStreetMap, puis un repère par capture de votre backend.

// 1. L'adresse de la liste de vos captures : votre api.php en ligne
//    (exercice 2 : 'exemple/captures-exemple.json')
const API = 'https://maeli.techniques-graphiques.be/urban-eye-serveur/api/api.php';

// Le nom affiché de chaque catégorie, comme dans l'application (i18n.js, en français)
const libelles = {
    stickers: 'Stickers',
    enseignes: 'Enseignes & Typo',
    graff: 'Graff & Illus',
    wtf: 'WTF',
    // ma cinquième catégorie (fiche personnelle)
    neons: 'Néons',
};

// 2. La carte, dans <div id="carte">, centrée sur Bruxelles : [latitude, longitude], zoom 13
const carte = L.map('carte').setView([50.8467, 4.3525], 13);

// 3. Le fond : les tuiles d'OpenStreetMap. L'attribution est obligatoire (licence ODbL)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">les contributeurs d\'OpenStreetMap</a>',
}).addTo(carte);

const message = document.getElementById('message');
const filtres = document.getElementById('filtres');

// Un texte reçu ne va jamais tel quel dans du HTML : < > & " ' deviennent du texte, jamais du code
const echapper = (texte) => String(texte).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

// 4. Le contenu de la bulle : la vignette, le titre, la catégorie, le lieu et la date.
// L'image a alt="" : le titre, juste en dessous, dit déjà ce qu'elle montre.
// width et height réservent sa place : la bulle s'ouvre à la bonne taille, avant que l'image arrive.
const bulle = (capture) => `
    <figure class="bulle">
        <img class="bulle__image" src="${echapper(capture.image)}" alt="" width="160" height="200">
        <figcaption class="bulle__legende">
            <strong class="bulle__titre">${echapper(capture.titre)}</strong>
            <span class="pastille pastille--${echapper(capture.categorie)}">${echapper(libelles[capture.categorie] ?? capture.categorie)}</span>
            <span class="bulle__lieu">${echapper(capture.lieu)}, ${echapper(capture.date)}</span>
        </figcaption>
    </figure>`;

// Exercice 4 : le repère d'une catégorie, un div que carte.css dessine (couleur, forme)
const icone = (categorie) => L.divIcon({
    className: `repere repere--${categorie}`,
    iconSize: [24, 24],
});

// BONUS : les repères proches se regroupent en une pastille numérotée, qui s'ouvre au zoom.
// Les repères de chaque catégorie sont gardés à part, pour les masquer ou les afficher.
const groupe = L.markerClusterGroup({ showCoverageOnHover: false });
const parCategorie = {};

// BONUS : le nombre de captures visibles, annoncé par le message (role="status")
const annoncer = (sans) => {
    const visibles = Object.entries(parCategorie)
        .filter(([, c]) => c.visible)
        .reduce((total, [, c]) => total + c.reperes.length, 0);
    const phrase = `${visibles} capture(s) sur la carte.`;
    message.textContent = sans === 0 ? phrase : `${phrase} ${sans} capture(s) sans position, absente(s) de la carte.`;
};

// BONUS : un bouton par catégorie, sa pastille, son nom et son nombre. Un appui masque ou affiche ses repères.
// aria-pressed dit son état au lecteur d'écran ; masqué, il est barré et pâli (pas seulement une couleur).
const construireFiltres = (sans) => {
    // dans l'ordre de l'application : stickers, enseignes, graff, wtf, neons
    Object.keys(libelles).filter((categorie) => parCategorie[categorie]).forEach((categorie) => {
        const c = parCategorie[categorie];
        const li = document.createElement('li');
        const bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.className = 'filtre';
        bouton.setAttribute('aria-pressed', 'true');
        bouton.innerHTML = `<span class="repere repere--${echapper(categorie)}" style="width:18px;height:18px" aria-hidden="true"></span>
            <span>${echapper(libelles[categorie] ?? categorie)}</span>
            <span class="filtre__nombre">${c.reperes.length}</span>`;
        bouton.addEventListener('click', () => {
            c.visible = !c.visible;
            if (c.visible) {
                groupe.addLayers(c.reperes);
            } else {
                groupe.removeLayers(c.reperes);
            }
            bouton.setAttribute('aria-pressed', String(c.visible));
            annoncer(sans);
        });
        li.append(bouton);
        filtres.append(li);
    });
};

// 5. Lire les captures, puis placer un repère pour chacune
const afficher = async () => {
    message.textContent = 'Chargement des captures...';
    try {
        const reponse = await fetch(API);
        if (!reponse.ok) {
            throw new Error(`le serveur a répondu ${reponse.status}`);
        }
        const { data } = await reponse.json();

        // Sans position (refus sur le téléphone), lat vaut null : pas de place sur la carte.
        // Leaflet lirait null comme 0 : le repère tomberait dans l'océan, au large de l'Afrique.
        const placees = data.filter((capture) => capture.lat !== null && capture.lng !== null);

        if (placees.length === 0) {
            message.textContent = 'Aucune capture n\'a de position.';
            return;
        }

        // title : le nom du repère, lu au survol et par un lecteur d'écran
        placees.forEach((capture) => {
            const repere = L.marker([capture.lat, capture.lng], { icon: icone(capture.categorie), title: capture.titre })
                .bindPopup(bulle(capture));
            parCategorie[capture.categorie] ??= { reperes: [], visible: true };
            parCategorie[capture.categorie].reperes.push(repere);
        });

        // Le groupe : on l'ajoute à la carte, puis la carte se cadre pour les montrer tous
        Object.values(parCategorie).forEach((c) => groupe.addLayers(c.reperes));
        groupe.addTo(carte);
        carte.fitBounds(groupe.getBounds(), { padding: [40, 40] });

        const sans = data.length - placees.length;
        construireFiltres(sans);
        annoncer(sans);
    } catch (erreur) {
        message.textContent = `Les captures n'ont pas pu être chargées : ${erreur.message}.`;
    }
};

afficher();
