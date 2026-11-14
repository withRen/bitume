import { io } from 'socket.io-client';

// Serveur de chat et de synchro des spots (voir server/index.js)
const URL_SERVEUR = import.meta.env.VITE_SERVER_URL || `http://${window.location.hostname}:3001`;

// autoConnect à false : App.jsx se connecte après avoir branché ses écouteurs
export const socket = io(URL_SERVEUR, {
  autoConnect: false,
  reconnectionDelayMax: 5000,
});

// Envoie une action au serveur, qui la renverra à tout le monde.
// Hors ligne, on applique l'action localement pour que la démo continue.
export const envoyer = (evenement, payload, dispatch, actionLocale) => {
  if (socket.connected) {
    socket.emit(evenement, payload);
  } else {
    dispatch(actionLocale(payload));
  }
};

socket.on('connect_error', (erreur) => {
  console.warn('Serveur Bitume injoignable :', erreur.message);
});
