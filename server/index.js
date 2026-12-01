// Serveur temps réel de Bitume : synchro des spots + chat par spot (Socket.io)
// Lancer avec : npm run server  (port 3001 par défaut)

import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Server } from 'socket.io';
import { seedSpots } from '../src/data/seedSpots.js';

const PORT = process.env.PORT || 3001;
const DOSSIER = new URL('./data/', import.meta.url);
const FICHIER = new URL('./data/db.json', import.meta.url);
const MAX_MESSAGES = 100;

// Base de données dans un simple fichier JSON
const charger = () => {
  if (existsSync(FICHIER)) {
    return JSON.parse(readFileSync(FICHIER, 'utf8'));
  }
  return { spots: seedSpots, messages: {} };
};

const db = charger();

const sauvegarder = () => {
  if (!existsSync(DOSSIER)) mkdirSync(DOSSIER, { recursive: true });
  writeFileSync(FICHIER, JSON.stringify(db, null, 2));
};

// Champs qu'un client a le droit d'envoyer pour un spot
const nettoyerSpot = (spot) => ({
  id: Number(spot.id),
  name: String(spot.name ?? '').slice(0, 60),
  type: String(spot.type ?? 'rooftop'),
  bestTime: String(spot.bestTime ?? 'golden'),
  status: String(spot.status ?? 'ok'),
  access: String(spot.access ?? '').slice(0, 600),
  photo: String(spot.photo ?? '').slice(0, 500),
  photoCredit: String(spot.photoCredit ?? '').slice(0, 120),
  lat: Number(spot.lat),
  lng: Number(spot.lng),
  author: String(spot.author ?? ''),
  createdAt: spot.createdAt ?? new Date().toISOString(),
});

const httpServer = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(`Serveur Bitume en ligne · ${db.spots.length} spots`);
});

const io = new Server(httpServer, { cors: { origin: '*' } });

const room = (spotId) => `spot:${spotId}`;

// Evite d'annoncer deux fois la même arrivée (StrictMode monte les composants deux fois en dev)
const dernieresArrivees = new Map();
const doitAnnoncer = (spotId, pseudo) => {
  const cle = `${spotId}:${pseudo}`;
  const maintenant = Date.now();
  const avant = dernieresArrivees.get(cle) ?? 0;
  dernieresArrivees.set(cle, maintenant);
  return maintenant - avant > 10000;
};

// Nombre de personnes dans le chat de chaque spot, envoyé à tout le monde (comme update_room_users du TP5)
const diffuserPresence = () => {
  const roomUsers = {};
  db.spots.forEach((spot) => {
    const taille = io.sockets.adapter.rooms.get(room(spot.id))?.size ?? 0;
    if (taille > 0) roomUsers[spot.id] = taille;
  });
  io.emit('update_room_users', roomUsers);
};

// Annonce le départ seulement si la personne est restée plus de 2 s
// (le double montage du StrictMode fait un join / leave / join immédiat en dev)
const annoncerDepart = (socket, spotId) => {
  if (socket.data.pseudo && Date.now() - (socket.data.arrivee ?? 0) > 2000) {
    socket.to(room(spotId)).emit('user_left', socket.data.pseudo);
  }
};

io.on('connection', (socket) => {
  socket.emit('spots:init', db.spots);
  diffuserPresence();

  // ----- Spots -----
  socket.on('spot:create', (spot) => {
    const propre = nettoyerSpot(spot);
    if (!propre.name || Number.isNaN(propre.lat) || Number.isNaN(propre.lng)) return;
    if (db.spots.some((s) => s.id === propre.id)) return;
    db.spots.push(propre);
    sauvegarder();
    io.emit('spot:created', propre);
  });

  socket.on('spot:update', (spot) => {
    const index = db.spots.findIndex((s) => s.id === Number(spot.id));
    if (index === -1 || db.spots[index].author !== spot.pseudo) return;
    const propre = { ...nettoyerSpot({ ...db.spots[index], ...spot }), author: db.spots[index].author };
    db.spots[index] = propre;
    sauvegarder();
    io.emit('spot:updated', propre);
  });

  socket.on('spot:delete', ({ id, pseudo }) => {
    const spot = db.spots.find((s) => s.id === Number(id));
    if (!spot || spot.author !== pseudo) return;
    db.spots = db.spots.filter((s) => s.id !== spot.id);
    delete db.messages[spot.id];
    sauvegarder();
    io.emit('spot:deleted', spot.id);
    diffuserPresence();
  });

  // ----- Chat (mêmes événements que le TP5 : join_room, send_message, typing...) -----
  socket.on('join_room', ({ spotId, pseudo }) => {
    // un seul chat à la fois par onglet
    if (socket.data.spotId && socket.data.spotId !== spotId) {
      annoncerDepart(socket, socket.data.spotId);
      socket.leave(room(socket.data.spotId));
    }
    socket.data.spotId = spotId;
    socket.data.pseudo = String(pseudo ?? 'ANONYME').slice(0, 16);
    socket.data.arrivee = Date.now();
    socket.join(room(spotId));
    socket.emit('message_history', db.messages[spotId] ?? []);
    if (doitAnnoncer(spotId, socket.data.pseudo)) {
      socket.to(room(spotId)).emit('user_joined', socket.data.pseudo);
    }
    diffuserPresence();
  });

  socket.on('leave_room', ({ spotId }) => {
    annoncerDepart(socket, spotId);
    socket.to(room(spotId)).emit('user_stop_typing', { username: socket.data.pseudo });
    socket.leave(room(spotId));
    if (socket.data.spotId === spotId) socket.data.spotId = null;
    diffuserPresence();
  });

  socket.on('send_message', ({ spotId, pseudo, text }) => {
    const contenu = String(text ?? '').trim().slice(0, 500);
    if (!contenu || !db.spots.some((s) => s.id === spotId)) return;
    const message = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      spotId,
      pseudo: String(pseudo ?? 'ANONYME').slice(0, 16),
      text: contenu,
      at: new Date().toISOString(),
    };
    db.messages[spotId] = [...(db.messages[spotId] ?? []), message].slice(-MAX_MESSAGES);
    sauvegarder();
    io.to(room(spotId)).emit('receive_message', message);
  });

  // Indicateur de saisie : envoyé aux autres membres de la room, pas à l'émetteur
  socket.on('typing', ({ spotId, username }) => {
    socket.to(room(spotId)).emit('user_typing', { username });
  });

  socket.on('stop_typing', ({ spotId, username }) => {
    socket.to(room(spotId)).emit('user_stop_typing', { username });
  });

  socket.on('disconnect', () => {
    if (socket.data.spotId) {
      annoncerDepart(socket, socket.data.spotId);
      socket.to(room(socket.data.spotId)).emit('user_stop_typing', { username: socket.data.pseudo });
    }
    diffuserPresence();
  });
});

httpServer.listen(PORT, () => {
  console.log(`Serveur Bitume sur http://localhost:${PORT}`);
});
