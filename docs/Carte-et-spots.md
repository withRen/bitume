# Carte et spots

## La carte

`src/components/Map.jsx` affiche un `MapContainer` React-Leaflet avec les tuiles standard d'OpenStreetMap (sans clé). Elles sont assombries en CSS par un filtre sur `.leaflet-tile-pane` pour coller à la charte.

Les marqueurs sont des `L.divIcon` (un `<span class="pin">` en losange) : pas d'image PNG, donc pas le bug classique des icônes Leaflet avec Vite. Quatre variantes :

| Icône | Quand |
| --- | --- |
| `base` | spot normal |
| `mien` | spot posé par l'utilisateur courant |
| `selection` | spot sélectionné (plus grand) |
| `grise` | tous les spots pendant l'ajout ou l'édition (non cliquables) |
| `brouillon` | position en cours de choix dans le formulaire |

Deux composants utilisent les hooks de React-Leaflet :

- `ChangeView` : `useMap()` puis `map.setView(center, zoom)` quand l'état change (recherche, géolocalisation, adresse choisie).
- `ClickHandler` : `useMapEvents({ click, moveend })` remonte le point cliqué et le centre affiché (HUD en bas à gauche).

## Recherche et géolocalisation

- **Barre de recherche** (`SearchBar`) : un appel à `nominatim.openstreetmap.org/search` à la validation, puis recentrage au zoom 14.
- **Autocomplétion** (`AddressSearch`, dans le formulaire) : Photon (komoot), avec 300 ms de délai après la frappe, 3 caractères minimum, `AbortController` pour annuler la requête précédente, et résultats triés par distance au centre de la carte. Nominatim interdit l'autocomplétion sur son serveur public, d'où ce choix.
- **Géolocalisation** (`handleGeolocate` dans `Carte.jsx`) : `navigator.geolocation.getCurrentPosition`, recentrage au zoom 15 et point blanc sur la carte. En cas de refus, un toast invite à chercher une ville.

## Cycle de vie d'un spot

`Carte.jsx` gère un `mode` : `null` (consultation), `'ajout'` ou `'edition'`.

```mermaid
stateDiagram-v2
  [*] --> Consultation
  Consultation --> Apercu: clic sur un marqueur
  Apercu --> Consultation: clic sur la carte / fermer
  Apercu --> Fiche: Voir le spot
  Consultation --> Ajout: Poser un spot
  Apercu --> Edition: Modifier (auteur)
  Fiche --> Edition: Modifier (auteur)
  Ajout --> Consultation: Enregistrer / Annuler
  Edition --> Consultation: Enregistrer / Annuler
```

1. **Créer** : en mode ajout, un clic sur la carte ou une adresse choisie remplit `draft`. A l'envoi, `handleSubmit` construit le spot (`id: Date.now()`, auteur = pseudo, date) et appelle `envoyer('spot:create', ...)`.
2. **Lire** : l'aperçu (`SpotPreview`) puis la fiche `/spot/:id` lisent le spot dans `state.spots`.
3. **Modifier** : le formulaire est pré-rempli ; la position peut être déplacée. `envoyer('spot:update', { ...spot, pseudo })`.
4. **Supprimer** : confirmation sur la fiche, puis `envoyer('spot:delete', { id, pseudo })`. Le chat du spot est supprimé avec lui.

Seul l'auteur voit les boutons Modifier et Supprimer, et le serveur vérifie de son côté que le pseudo correspond (voir [Serveur Socket.io](Serveur-Socket-io.md)).

## Filtres et garage

- `TypeFilters` filtre la liste affichée (`spotsVisibles`) sans toucher au store.
- « Garer » un spot ajoute son id au slice `garage` (favoris propres au navigateur). La page `/garage` en tire les statistiques : nombre de spots garés et posés, messages envoyés, heure préférée, répartition par type.
