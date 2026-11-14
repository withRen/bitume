# Chat en direct

Le chat est la brique collaborative du projet. Chaque spot a sa propre conversation.

## Côté client

`src/components/Chat.jsx` est monté par la page `/spot/:id`. Les messages sont gardés dans un `useState` local : ils ne concernent que le spot affiché.

```mermaid
sequenceDiagram
  participant C as Chat.jsx
  participant S as Serveur
  C->>S: chat:join { spotId, pseudo }
  S-->>C: chat:history [...]
  S-->>Autres: chat:message (système) "X a rejoint le spot"
  S-->>Tous: presence:all
  C->>S: chat:message { spotId, pseudo, text }
  S-->>Room: chat:message
  Note over C: au démontage
  C->>S: chat:leave { spotId }
```

Le `useEffect` dépend de `[spotId, pseudo, connecte]` : en changeant de spot, ou à la reconnexion au serveur, le composant quitte proprement l'ancienne room et rejoint la nouvelle. Les écouteurs sont retirés dans la fonction de nettoyage pour éviter les doublons.

A l'envoi, le message n'est pas ajouté localement : il apparaît quand le serveur le renvoie à la room, comme chez les autres participants. Le compteur `user.messages` est incrémenté pour le garage.

## Hors ligne

Sans serveur, le champ est désactivé et le chat affiche « Serveur de chat injoignable. Lance npm run server puis recharge la page. »

## Présence

Le nombre de personnes connectées vient du slice `presence`. Il est affiché dans l'en-tête du chat, l'onglet mobile « Chat · N » et l'aperçu du spot sur la carte.

## Tester

Ouvrir le même spot dans deux onglets (ou un onglet et un téléphone sur le même Wi-Fi via `npm run dev -- --host` puis `http://<ip-du-mac>:5173`) avec deux pseudos différents. Le second pseudo se choisit dans une fenêtre de navigation privée, puisque le pseudo est gardé en localStorage.
