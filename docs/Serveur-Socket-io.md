# Serveur Socket.io

`server/index.js` est un serveur Node minimal : un `http.createServer` (qui répond un texte de statut sur `/`) auquel est attaché un `Server` Socket.io, avec CORS ouvert.

```bash
npm run server          # port 3001
PORT=4000 npm run server
```

## Evénements

Les événements du chat reprennent les noms du TP5 de RD505 (`join_room`, `send_message`, `receive_message`, `typing`, `user_joined`...).

### Client vers serveur

| Evénement | Payload | Effet |
| --- | --- | --- |
| `spot:create` | spot complet | valide, ajoute, sauvegarde, diffuse `spot:created` |
| `spot:update` | spot + `pseudo` | si `pseudo` = auteur : fusionne, sauvegarde, diffuse `spot:updated` |
| `spot:delete` | `{ id, pseudo }` | si `pseudo` = auteur : supprime spot et messages, diffuse `spot:deleted` |
| `join_room` | `{ spotId, pseudo }` | quitte l'ancienne room, rejoint `spot:<id>`, renvoie l'historique, annonce `user_joined` |
| `leave_room` | `{ spotId }` | quitte la room, annonce `user_left` |
| `send_message` | `{ spotId, pseudo, text }` | enregistre et diffuse `receive_message` dans la room |
| `typing` / `stop_typing` | `{ spotId, username }` | relaie `user_typing` / `user_stop_typing` aux autres membres de la room |

### Serveur vers client

| Evénement | Destinataires | Payload |
| --- | --- | --- |
| `spots:init` | le client qui se connecte | tous les spots |
| `spot:created` / `spot:updated` | tout le monde | le spot |
| `spot:deleted` | tout le monde | l'id |
| `message_history` | le client qui rejoint | les 100 derniers messages du spot |
| `receive_message` | la room du spot | le message |
| `user_joined` / `user_left` | les autres membres de la room | le pseudo |
| `user_typing` / `user_stop_typing` | les autres membres de la room | `{ username }` |
| `update_room_users` | tout le monde | `{ [spotId]: nombre de sockets dans la room }` |

## Validation

Le serveur ne fait pas confiance au client. `nettoyerSpot()` ne garde que les champs connus, les convertit et coupe les textes :

| Champ | Règle |
| --- | --- |
| `name` | 60 caractères max, obligatoire |
| `access` | 600 caractères max |
| `photo` | 500 caractères max |
| `photoCredit` | 120 caractères max |
| `lat`, `lng` | nombres, refus si `NaN` |
| `author` | conservé côté serveur à la modification |

Les messages sont coupés à 500 caractères, les pseudos à 16, et un message pour un spot inexistant est ignoré.

## Détails utiles

- **Une room par spot** (`spot:<id>`), et un seul chat à la fois par onglet : rejoindre un spot fait quitter le précédent.
- **Anti-doublon d'arrivée** : `doitAnnoncer()` n'émet `user_joined` qu'une fois par 10 secondes et par pseudo, et `annoncerDepart()` n'émet `user_left` que si la personne est restée plus de 2 secondes, car le `StrictMode` de React monte les composants deux fois en développement.
- **Présence** (`update_room_users`) recalculée à chaque `join`, `leave`, suppression et déconnexion, à partir de `io.sockets.adapter.rooms`.
- **Historique** limité à 100 messages par spot (`MAX_MESSAGES`).
- **Persistance** : `sauvegarder()` réécrit `db.json` en entier à chaque changement, ce qui suffit pour une démo.

## Limites connues

Pas d'authentification : le pseudo est déclaratif, n'importe qui peut prendre le pseudo d'un autre. Pas de limitation de débit. Ces choix sont assumés pour un projet de cours ; voir `SECURITY.md`.
