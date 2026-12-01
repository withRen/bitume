# Chat en direct

Le chat est la brique collaborative du projet. Chaque spot a sa propre conversation.

## Côté client

`src/components/Chat.jsx` est monté par la page `/spot/:id`. Les messages sont gardés dans un `useState` local : ils ne concernent que le spot affiché.

```mermaid
sequenceDiagram
  participant C as Chat.jsx
  participant S as Serveur
  C->>S: join_room { spotId, pseudo }
  S-->>C: message_history [...]
  S-->>Autres: user_joined "X"
  S-->>Tous: update_room_users
  C->>S: typing { spotId, username }
  S-->>Autres: user_typing
  C->>S: send_message { spotId, pseudo, text }
  S-->>Room: receive_message
  C->>S: stop_typing
  Note over C: au démontage
  C->>S: leave_room { spotId }
  S-->>Autres: user_left "X"
```

Le `useEffect` dépend de `[spotId, pseudo, connecte]` : en changeant de spot, ou à la reconnexion au serveur, le composant quitte proprement l'ancienne room et rejoint la nouvelle. Les écouteurs sont retirés dans la fonction de nettoyage pour éviter les doublons.

Comme dans le TP5, la saisie émet `typing`, et un minuteur `typingTimeoutRef` (`useRef` + `setTimeout`) émet `stop_typing` après 1,5 s sans frappe ou à l'envoi. Les autres voient « X est en train d'écrire... » au-dessus du champ. Les arrivées et départs (`user_joined`, `user_left`) s'affichent en message neutre au centre du fil.

A l'envoi, le message n'est pas ajouté localement : il apparaît quand le serveur le renvoie à la room, comme chez les autres participants. Le compteur `user.messages` est incrémenté pour le garage.

## Hors ligne

Sans serveur, le champ est désactivé et le chat affiche « Serveur de chat injoignable. Lance npm run server puis recharge la page. »

## Présence

Le nombre de personnes connectées vient du slice `presence`. Il est affiché dans l'en-tête du chat, l'onglet mobile « Chat · N » et l'aperçu du spot sur la carte.

## Tester

Ouvrir le même spot dans deux onglets (ou un onglet et un téléphone sur le même Wi-Fi via `npm run dev -- --host` puis `http://<ip-du-mac>:5173`) avec deux pseudos différents. Le second pseudo se choisit dans une fenêtre de navigation privée, puisque le pseudo est gardé en localStorage.
