# Architecture

## Deux programmes

| | Client | Serveur |
| --- | --- | --- |
| Code | `src/` | `server/index.js` |
| Lancement | `npm run dev` (Vite, port 5173) | `npm run server` (Node, port 3001) |
| Rôle | Interface, carte, état local | Source de vérité des spots et des messages |
| Stockage | Redux + localStorage | `server/data/db.json` |

Le client fonctionne aussi sans le serveur : il part des spots de départ (`src/data/seedSpots.js`) et applique les actions localement. Seuls le chat et la synchronisation entre navigateurs sont alors coupés.

## Arborescence du client

```
src/
├── main.jsx          monte <App> dans <Provider store> et <BrowserRouter>
├── App.jsx           routes, abonnement aux événements du serveur, toast
├── socket.js         instance Socket.io + fonction envoyer()
├── store.js          configureStore + sauvegarde localStorage
├── features/         slices Redux : spots, garage, user, presence
├── pages/
│   ├── Carte.jsx     carte plein écran, filtres, aperçu, formulaire
│   ├── Spot.jsx      fiche détaillée + chat
│   └── Garage.jsx    favoris et statistiques
├── components/       briques d'interface (voir plus bas)
└── data/             constantes, spots de départ, helpers localStorage
```

## Routes

| Chemin | Page | Notes |
| --- | --- | --- |
| `/` | redirige vers `/carte` | |
| `/carte` | `Carte` | reçoit un `state` de navigation : `focusId`, `editId` ou `ajout` |
| `/spot/:id` | `Spot` | 404 interne si l'id n'existe pas |
| `/garage` | `Garage` | |
| `*` | redirige vers `/carte` | |

La vue de la carte (centre, zoom, position de l'utilisateur) est stockée dans `App.jsx` et non dans `Carte.jsx`, pour la retrouver intacte en revenant d'une fiche. `Carte` reçoit `key={location.key}` : elle est remontée à chaque navigation et relit son intention d'arrivée (`location.state`) une seule fois.

## Composants

| Composant | Rôle |
| --- | --- |
| `Navbar` | logo, liens Carte / Garage, état de connexion, pseudo |
| `PseudoModal` | choix du pseudo à la première visite (3 à 16 caractères) |
| `Map` | `MapContainer`, tuiles OSM, marqueurs en losange (`divIcon`), popup |
| `ChangeView` | recentre la carte avec `useMap()` quand le centre change |
| `ClickHandler` | `useMapEvents()` : clic (placer un spot) et `moveend` (HUD) |
| `SearchBar` | recherche Nominatim + bouton de géolocalisation |
| `AddressSearch` | autocomplétion Photon dans le formulaire, triée par distance |
| `TypeFilters` | filtres par type de spot |
| `SpotPreview` | panneau d'aperçu d'un spot sélectionné |
| `SpotForm` | formulaire contrôlé d'ajout et de modification |
| `MiniMap` | carte figée de la fiche spot |
| `Chat` | chat en direct d'un spot |
| `Photo` | image du spot ou zone hachurée si absente ou cassée |
| `TypeTag`, `Statut`, `Icon`, `Toast` | petits éléments d'interface |

## Flux d'une action

Toute action qui modifie un spot passe par `envoyer()` dans `src/socket.js` :

```js
export const envoyer = (evenement, payload, dispatch, actionLocale) => {
  if (socket.connected) {
    socket.emit(evenement, payload);   // le serveur rediffusera à tous
  } else {
    dispatch(actionLocale(payload));   // repli hors ligne
  }
};
```

En ligne, le client n'applique **pas** directement sa propre action : il attend que le serveur la valide et la renvoie (`spot:created`, `spot:updated`, `spot:deleted`). Tous les navigateurs, y compris l'émetteur, mettent ainsi à jour leur store de la même façon.

```mermaid
sequenceDiagram
  participant A as Navigateur A
  participant S as Serveur
  participant B as Navigateur B
  A->>S: spot:create { ... }
  S->>S: nettoyerSpot, push, sauvegarder()
  S-->>A: spot:created
  S-->>B: spot:created
  A->>A: dispatch(addSpot)
  B->>B: dispatch(addSpot)
```

Voir aussi : [Store Redux](Store-Redux.md), [Serveur Socket.io](Serveur-Socket-io.md).
