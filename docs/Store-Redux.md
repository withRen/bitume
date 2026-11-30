# Store Redux

Le store est créé dans `src/store.js` avec `configureStore` de Redux Toolkit. Il contient quatre slices.

| Slice | Etat | Persistance | Source |
| --- | --- | --- | --- |
| `spots` | tableau de spots | aucune (le serveur fait foi) | serveur, ou `seedSpots` hors ligne |
| `garage` | tableau d'ids favoris | localStorage `bitume-garage` | utilisateur |
| `user` | `{ pseudo, messages, depuis }` | localStorage `bitume-user` | utilisateur |
| `presence` | `{ [spotId]: nombre }` | aucune | serveur (`update_room_users`) |

## spots

`src/features/spotsSlice.js`

| Action | Effet | Déclenchée par |
| --- | --- | --- |
| `setSpots(liste)` | remplace toute la liste | `spots:init` à la connexion |
| `addSpot(spot)` | ajoute si l'id n'existe pas | `spot:created` ou hors ligne |
| `updateSpot(spot)` | fusionne les champs | `spot:updated` ou hors ligne |
| `removeSpot(id)` | retire le spot | `spot:deleted` ou hors ligne |

L'état initial vaut `seedSpots`, ce qui permet d'afficher la carte avant même la connexion au serveur.

## garage

`toggleGarage(id)` ajoute ou retire un favori, `retirerDuGarage(id)` le retire depuis la page Garage.

## user

`setPseudo(pseudo)` est appelé par la modale de première visite. `incrementMessages()` est appelé à chaque message envoyé dans un chat, pour les statistiques du garage. `depuis` garde la date de première visite.

## presence

`setPresence(objet)` remplace l'objet entier envoyé par le serveur à chaque arrivée ou départ dans un chat.

## Persistance

```js
store.subscribe(() => {
  const { garage, user } = store.getState();
  ecrireStockage('bitume-garage', garage);
  ecrireStockage('bitume-user', user);
});
```

`lireStockage` et `ecrireStockage` (`src/data/stockage.js`) entourent `localStorage` d'un `try/catch` : en navigation privée ou stockage bloqué, l'app continue sans persister.

## Qui écoute le serveur ?

`App.jsx` branche les écouteurs Socket.io une seule fois dans un `useEffect`, puis appelle `socket.connect()` (le client est créé avec `autoConnect: false` pour ne rien rater). Chaque événement reçu est converti en action Redux :

```js
socket.on('spots:init', (liste) => dispatch(setSpots(liste)));
socket.on('spot:created', (spot) => dispatch(addSpot(spot)));
socket.on('spot:updated', (spot) => dispatch(updateSpot(spot)));
socket.on('spot:deleted', (id) => dispatch(removeSpot(id)));
socket.on('update_room_users', (p) => dispatch(setPresence(p)));
```

Les messages de chat, eux, ne passent pas par Redux : ils vivent dans l'état local du composant `Chat` (voir [Chat en direct](Chat-en-direct.md)).
