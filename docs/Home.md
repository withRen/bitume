# Wiki Bitume

Bitume est une carte collaborative des spots pour photographier voitures et motos, avec un chat en direct par spot. Ce wiki explique comment l'application fonctionne de l'intérieur.

## Sommaire

| Page | Contenu |
| --- | --- |
| [Architecture](Architecture.md) | Vue d'ensemble, client et serveur, arborescence |
| [Carte et spots](Carte-et-spots.md) | Leaflet, recherche, géolocalisation, cycle de vie d'un spot |
| [Store Redux](Store-Redux.md) | Les quatre slices, la persistance localStorage |
| [Serveur Socket.io](Serveur-Socket-io.md) | Protocole temps réel, événements, règles de sécurité |
| [Chat en direct](Chat-en-direct.md) | Rooms, historique, présence |
| [Données](Donnees.md) | Modèle d'un spot, d'un message, fichier db.json |
| [Lancer et déboguer](Lancer-et-deboguer.md) | Installation, scripts, problèmes courants |

## En une phrase

Le navigateur affiche une carte React-Leaflet alimentée par un store Redux. Au démarrage, il se connecte à un petit serveur Node Socket.io qui lui envoie la liste des spots, puis rediffuse à tout le monde chaque création, modification, suppression et chaque message de chat.

```mermaid
flowchart LR
  subgraph Navigateur
    UI[Pages React] -- dispatch --> Store[(Store Redux)]
    Store -- useSelector --> UI
    UI -- emit --> Client[socket.js]
    Client -- on / dispatch --> Store
  end
  Client <-- WebSocket --> Serveur[server/index.js]
  Serveur <--> DB[(server/data/db.json)]
  UI -- tuiles --> OSM[OpenStreetMap]
  UI -- géocodage --> Geo[Nominatim / Photon]
```
