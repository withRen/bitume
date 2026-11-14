# Données

## Un spot

```json
{
  "id": 1731600000000,
  "name": "Pont Vieux, face à la cathédrale",
  "type": "vue",
  "bestTime": "golden",
  "status": "ok",
  "access": "Se garer côté faubourg et shooter depuis les berges.",
  "photo": "/spots/pont-vieux.jpg",
  "photoCredit": "",
  "lat": 43.3394,
  "lng": 3.2083,
  "author": "RAHIM",
  "createdAt": "2026-11-03T15:00:00.000Z"
}
```

| Champ | Valeurs |
| --- | --- |
| `id` | nombre, `Date.now()` à la création (1 à 9 pour les spots de départ) |
| `type` | `rooftop`, `tunnel`, `col`, `indus`, `lac` (Lac & mer), `vue` |
| `bestTime` | `aube`, `golden` (Golden hour), `blue` (Blue hour), `nuit` |
| `status` | `ok` (Accessible), `alerte` (A vérifier), `grille` (Grillé) |
| `photo` | URL absolue ou chemin dans `public/`, ex. `/spots/malpas.jpg` |
| `author` | pseudo en majuscules |

Les listes et leurs libellés sont dans `src/data/constants.js`, avec les helpers `libelle()`, `formatCoords()`, `formatDate()` et `formatHeure()`.

## Un message

```json
{
  "id": "1731600000000-k3j9a",
  "spotId": 1,
  "pseudo": "RAHIM",
  "text": "Golden hour ce soir, qui vient ?",
  "at": "2026-11-14T16:37:00.000Z"
}
```

Un message système a en plus `"system": true` et pas de `pseudo`.

## db.json

Créé au premier changement dans `server/data/db.json` (ignoré par git) :

```json
{
  "spots": [ ... ],
  "messages": {
    "1": [ ... ],
    "4": [ ... ]
  }
}
```

S'il n'existe pas, le serveur part de `seedSpots` et d'aucun message. Pour tout remettre à zéro : arrêter le serveur et supprimer ce fichier.

## Spots de départ

`src/data/seedSpots.js` contient 9 spots autour de Béziers, partagés par le serveur (premier lancement) et par le client (état initial et mode hors ligne). Les photos sont soit dans `public/spots/`, soit sur Wikimedia Commons avec leur crédit.

## Ce qui reste dans le navigateur

| Clé localStorage | Contenu |
| --- | --- |
| `bitume-user` | pseudo, nombre de messages envoyés, date de première visite |
| `bitume-garage` | ids des spots garés |
