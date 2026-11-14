# Serveur Socket.io

`server/index.js` est un serveur Node minimal : un `http.createServer` (qui répond un texte de statut sur `/`) auquel est attaché un `Server` Socket.io, avec CORS ouvert.

```bash
npm run server          # port 3001
PORT=4000 npm run server
```

## Evénements

### Client vers serveur

| Evénement | Payload | Effet |
| --- | --- | --- |
| `spot:create` | spot complet | valide, ajoute, sauvegarde, diffuse `spot:created` |
| `spot:update` | spot + `pseudo` | si `pseudo` = auteur : fusionne, sauvegarde, diffuse `spot:updated` |
| `spot:delete` | `{ id, pseudo }` | si `pseudo` = auteur : supprime spot et messages, diffuse `spot:deleted` |
| `chat:join` | `{ spotId, pseudo }` | quitte l'ancienne room, rejoint `spot:<id>`, renvoie l'historique |
| `chat:leave` | `{ spotId }` | quitte la room |
| `chat:message` | `{ spotId, pseudo, text }` | enregistre et diffuse dans la room |

### Serveur vers client

| Evénement | Destinataires | Payload |
| --- | --- | --- |
| `spots:init` | le client qui se connecte | tous les spots |
| `spot:created` / `spot:updated` | tout le monde | le spot |
| `spot:deleted` | tout le monde | l'id |
| `chat:history` | le client qui rejoint | les 100 derniers messages du spot |
| `chat:message` | la room du spot | message utilisateur ou système |
| `presence:all` | tout le monde | `{ [spotId]: nombre de sockets dans la room }` |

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
- **Anti-doublon d'arrivée** : `doitAnnoncer()` n'annonce « X a rejoint le spot » qu'une fois par 10 secondes et par pseudo, car le `StrictMode` de React monte les composants deux fois en développement.
- **Présence** recalculée à chaque `join`, `leave`, suppression et déconnexion, à partir de `io.sockets.adapter.rooms`.
- **Historique** limité à 100 messages par spot (`MAX_MESSAGES`).
- **Persistance** : `sauvegarder()` réécrit `db.json` en entier à chaque changement, ce qui suffit pour une démo.

## Limites connues

Pas d'authentification : le pseudo est déclaratif, n'importe qui peut prendre le pseudo d'un autre. Pas de limitation de débit. Ces choix sont assumés pour un projet de cours ; voir `SECURITY.md`.
