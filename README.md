<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="branding/logo/bitume-horizontal-craie.svg">
  <img src="branding/logo/bitume-horizontal-color.svg" alt="Bitume" width="360">
</picture>

<h3>La carte collaborative des spots pour shooter voitures et motos.</h3>

<p>
  <a href="#demarrage-rapide">Démarrage</a> ·
  <a href="#fonctionnalites">Fonctionnalités</a> ·
  <a href="https://github.com/withRen/bitume/wiki">Wiki</a> ·
  <a href="docs/">Documentation</a> ·
  <a href="CONTRIBUTING.md">Contribuer</a>
</p>

<p>
  <a href="https://github.com/withRen/bitume/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/withRen/bitume/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-1A1A1A?logo=react&logoColor=FF6B35">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-1A1A1A?logo=vite&logoColor=FF6B35">
  <img alt="Socket.io" src="https://img.shields.io/badge/Socket.io-4-1A1A1A?logo=socketdotio&logoColor=FF6B35">
  <img alt="Licence MIT" src="https://img.shields.io/badge/code-MIT-1A1A1A">
</p>

</div>

<br>

<img src="docs/assets/spot.png" alt="Page d'un spot avec sa photo, sa fiche et le chat en direct">

## A propos

**Bitume** répertorie les meilleurs endroits pour photographier des voitures et des motos : rooftops, tunnels, cols, zones industrielles, bords de lac. Chaque spot a sa fiche (meilleure heure de lumière, accès, statut) et son propre **chat en direct**, pour savoir qui y est ce soir et si le lieu est toujours praticable.

Projet réalisé pour le mini-projet **Hack'Atlas** (ressource R505, BUT MMI 3e année). Démo le 1er décembre 2026.

## Fonctionnalités

- **Carte interactive** (React-Leaflet) avec marqueurs filtrables par type de spot.
- **Recherche d'adresse** via Nominatim, et **autocomplétion** via Photon dans le formulaire.
- **Géolocalisation** du navigateur pour centrer la carte sur soi.
- **CRUD des spots** : poser un spot d'un clic sur la carte, le modifier, le supprimer (seulement par son auteur).
- **Chat temps réel par spot** avec Socket.io : historique, annonces d'arrivée, compteur de présence.
- **Synchronisation live** des spots entre tous les navigateurs connectés.
- **Garage** : favoris et statistiques personnelles (spots garés, posés, heure préférée, répartition par type).
- **Mode hors ligne** : sans serveur, l'app reste utilisable localement (seuls le chat et la synchro sont coupés).
- **Responsive** : desktop d'abord, panneaux en bas d'écran et onglets sur mobile.

| Carte | Garage |
| --- | --- |
| <img src="docs/assets/carte.png" alt="Carte des spots avec aperçu"> | <img src="docs/assets/garage.png" alt="Garage avec statistiques et favoris"> |

## Stack

| Couche | Outils |
| --- | --- |
| Front | [React 19](https://react.dev), [Vite 8](https://vite.dev), JavaScript (ESM) |
| Routage | [React Router 7](https://reactrouter.com) |
| Etat global | [Redux Toolkit](https://redux-toolkit.js.org) + React Redux |
| Carte | [Leaflet](https://leafletjs.com) + [React-Leaflet 5](https://react-leaflet.js.org), tuiles OpenStreetMap |
| Temps réel | [Socket.io 4](https://socket.io) (serveur Node + client) |
| Géocodage | [Nominatim](https://nominatim.org) et [Photon](https://photon.komoot.io) |
| Qualité | [oxlint](https://oxc.rs), GitHub Actions |
| Style | CSS pur, tokens de la charte dans `src/index.css` |

## Démarrage rapide

**Prérequis** : Node.js 20.19+ ou 22.12+ (voir `.nvmrc`) et npm.

```bash
git clone https://github.com/withRen/bitume.git
cd bitume
npm install
```

Puis dans deux terminaux :

```bash
npm run server   # serveur Socket.io sur http://localhost:3001
npm run dev      # application sur http://localhost:5173
```

Ouvrir [http://localhost:5173](http://localhost:5173), choisir un pseudo, et c'est parti.

> Pour voir le temps réel : ouvrir le même spot dans deux onglets (ou un onglet et un téléphone sur le même réseau) avec deux pseudos différents.

### Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Lance Vite en développement (port 5173) |
| `npm run server` | Lance le serveur Socket.io (port 3001, variable `PORT`) |
| `npm run dev:all` | Lance les deux d'un coup (macOS / Linux) |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Sert le build localement |
| `npm run lint` | Analyse le code avec oxlint |

### Configuration

| Variable | Où | Par défaut | Rôle |
| --- | --- | --- | --- |
| `VITE_SERVER_URL` | client (`.env`) | `http://<hôte>:3001` | Adresse du serveur Socket.io |
| `PORT` | serveur | `3001` | Port d'écoute du serveur |

Pour remettre les spots à zéro : arrêter le serveur et supprimer `server/data/db.json`.

## Structure

```
bitume/
├── branding/            charte, tokens, logos, wireframes (voir Licence)
├── docs/                documentation technique (miroir du wiki)
├── public/              favicon, logos et photos des spots servis par Vite
├── server/
│   ├── index.js         serveur Socket.io : spots + chat par spot
│   └── data/            base JSON créée au premier lancement (ignorée par git)
└── src/
    ├── main.jsx         providers Redux + BrowserRouter
    ├── App.jsx          routes et abonnement aux événements du serveur
    ├── socket.js        client Socket.io + envoi avec repli hors ligne
    ├── store.js         store Redux (garage et pseudo en localStorage)
    ├── features/        slices spots, garage, user, presence
    ├── pages/           Carte, Spot, Garage
    ├── components/      Map, SearchBar, SpotForm, SpotPreview, Chat...
    └── data/            constantes et spots de départ
```

L'architecture détaillée, le flux des données et le protocole Socket.io sont expliqués dans le [wiki](https://github.com/withRen/bitume/wiki) (copie dans [`docs/`](docs/)).

## Couverture du sujet Hack'Atlas

| Exigence | Où |
| --- | --- |
| React Router, 3 pages | `src/App.jsx` : `/carte`, `/spot/:id`, `/garage` |
| React-Leaflet, `useMap` / `useMapEvents` | `src/components/Map.jsx`, `ChangeView.jsx`, `ClickHandler.jsx` |
| Géolocalisation | `src/pages/Carte.jsx` (`handleGeolocate`) |
| Recherche Nominatim | `src/components/SearchBar.jsx` |
| CRUD de points, popup, formulaire | `SpotForm.jsx`, `SpotPreview.jsx`, popup dans `Map.jsx` |
| Brique collaborative | `server/index.js` + `src/components/Chat.jsx` |
| Etat global | `src/store.js`, `src/features/` |

## Charte graphique

Ambiance street racing de nuit, mais sobre : fond asphalte, une seule couleur d'accent (orange sodium `#FF6B35`), typographies Saira Condensed, Saira et Share Tech Mono, coupes à -12°. Pas de néons, pas d'emoji.
Ouvrir `branding/bitume-charte.html` dans un navigateur pour la charte complète.

## Contribuer

Les contributions sont bienvenues. Lire [CONTRIBUTING.md](CONTRIBUTING.md) : branches, [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/), style de code et processus de pull request.

## Licence

- Le **code source** est sous licence [MIT](LICENSE).
- Le **logo, la marque Bitume, la charte graphique** (`branding/`, logos de `public/`) et les **photos des spots** (`public/spots/`) ne sont **pas** couverts par la licence MIT. Tous droits réservés, voir [ASSETS-LICENSE.md](ASSETS-LICENSE.md).
- Les photos chargées depuis Wikimedia Commons restent sous la licence indiquée dans leur crédit.
- Données cartographiques © les contributeurs d'[OpenStreetMap](https://www.openstreetmap.org/copyright).

<div align="center">
<br>
<sub>Conçu et développé par <a href="https://github.com/withRen">Rahim</a>.</sub>
</div>
