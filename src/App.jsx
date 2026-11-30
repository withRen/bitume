import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { socket } from './socket';
import { setSpots, addSpot, updateSpot, removeSpot } from './features/spotsSlice';
import { setPresence } from './features/presenceSlice';
import { CENTRE_DEFAUT, ZOOM_DEFAUT } from './data/constants';
import Navbar from './components/Navbar';
import PseudoModal from './components/PseudoModal';
import Toast from './components/Toast';
import Carte from './pages/Carte';
import Spot from './pages/Spot';
import Garage from './pages/Garage';
import './App.css';

export default function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const pseudo = useSelector((state) => state.user.pseudo);

  // Vue de la carte remontée ici pour la garder quand on change de page
  const [center, setCenter] = useState(CENTRE_DEFAUT);
  const [zoom, setZoom] = useState(ZOOM_DEFAUT);
  const [userPosition, setUserPosition] = useState(null);
  const [connecte, setConnecte] = useState(socket.connected);
  const [toast, setToast] = useState(null);

  // Abonnement aux événements du serveur
  useEffect(() => {
    const handleConnect = () => setConnecte(true);
    const handleDisconnect = () => setConnecte(false);
    const handleInit = (liste) => dispatch(setSpots(liste));
    const handleCreated = (spot) => dispatch(addSpot(spot));
    const handleUpdated = (spot) => dispatch(updateSpot(spot));
    const handleDeleted = (id) => dispatch(removeSpot(id));
    const handlePresence = (presence) => dispatch(setPresence(presence));

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('spots:init', handleInit);
    socket.on('spot:created', handleCreated);
    socket.on('spot:updated', handleUpdated);
    socket.on('spot:deleted', handleDeleted);
    socket.on('update_room_users', handlePresence);
    socket.connect();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('spots:init', handleInit);
      socket.off('spot:created', handleCreated);
      socket.off('spot:updated', handleUpdated);
      socket.off('spot:deleted', handleDeleted);
      socket.off('update_room_users', handlePresence);
    };
  }, [dispatch]);

  // Petit message en bas de l'écran, effacé après 3,5 s
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleNotify = (message) => {
    setToast({ id: Date.now(), message });
  };

  const handleCenter = (coords, nouveauZoom) => {
    setCenter(coords);
    if (nouveauZoom) setZoom(nouveauZoom);
  };

  return (
    <div className="app">
      <Navbar pseudo={pseudo} connecte={connecte} />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/carte" replace />} />
          <Route
            path="/carte"
            element={
              <Carte
                key={location.key}
                center={center}
                zoom={zoom}
                userPosition={userPosition}
                onCenter={handleCenter}
                onUserPosition={setUserPosition}
                onNotify={handleNotify}
              />
            }
          />
          <Route path="/spot/:id" element={<Spot onNotify={handleNotify} connecte={connecte} />} />
          <Route path="/garage" element={<Garage />} />
          <Route path="*" element={<Navigate to="/carte" replace />} />
        </Routes>
      </main>

      {!pseudo && <PseudoModal />}
      {toast && <Toast key={toast.id} message={toast.message} />}
    </div>
  );
}
