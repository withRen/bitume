# Changelog

Toutes les évolutions notables du projet sont listées ici.
Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet respecte le [versionnage sémantique](https://semver.org/lang/fr/).

## [Non publié]

### Modifié

- Chat aligné sur le TP5 de RD505 : événements `join_room`, `leave_room`, `send_message`, `receive_message`, `user_joined`, `user_left`, `update_room_users`.
- CSS de Leaflet chargé par un `<link>` dans `index.html`, comme dans le TD carte.
- Minuteur du toast déplacé dans un `useEffect` d'`App.jsx` (plus de `useCallback`).
- `Statut` sorti de `TypeTag.jsx` dans son propre fichier, configuration oxlint du TD.

### Ajouté

- Suggestions de lieux sous la barre de recherche de la carte pendant la frappe (Photon), un clic recentre la carte. L'envoi du formulaire garde la recherche Nominatim.
- Indicateur « X est en train d'écrire... » (`typing` / `stop_typing`) et annonce des départs dans le chat, comme demandé dans le TP5.

## [0.1.0] - 2026-11-14

### Ajouté

- Carte des spots avec React-Leaflet, filtres par type, recherche Nominatim et géolocalisation.
- Création, modification et suppression de spots, réservées à leur auteur.
- Page spot avec fiche, mini-carte, itinéraire et chat en direct.
- Serveur Socket.io : synchronisation des spots, chat par spot, présence, stockage JSON.
- Garage : favoris et statistiques personnelles.
- Mode hors ligne quand le serveur est injoignable.
- Charte graphique Bitume, logos et wireframes.

[0.1.0]: https://github.com/withRen/bitume/releases/tag/v0.1.0
