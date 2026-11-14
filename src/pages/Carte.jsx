import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addSpot, updateSpot, removeSpot } from '../features/spotsSlice';
import { toggleGarage } from '../features/garageSlice';
import { envoyer } from '../socket';
import Map from '../components/Map';
import SearchBar from '../components/SearchBar';
import TypeFilters from '../components/TypeFilters';
import SpotPreview from '../components/SpotPreview';
import SpotForm from '../components/SpotForm';
import Icon from '../components/Icon';

export default function Carte({ center, zoom, userPosition, onCenter, onUserPosition, onNotify }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const spots = useSelector((state) => state.spots);
  const garage = useSelector((state) => state.garage);
  const presence = useSelector((state) => state.presence);
  const pseudo = useSelector((state) => state.user.pseudo);

  // La page est remontée à chaque navigation (key dans App) :
  // on lit donc l'intention d'arrivée une seule fois, à l'initialisation.
  const intention = location.state ?? {};
  const spotAModifier = spots.find((s) => s.id === intention.editId);

  const [filtre, setFiltre] = useState('');
  const [selectedId, setSelectedId] = useState(intention.focusId ?? null);
  const [mode, setMode] = useState(intention.ajout ? 'ajout' : spotAModifier ? 'edition' : null);
  const [editingId, setEditingId] = useState(spotAModifier?.id ?? null);
  const [draft, setDraft] = useState(spotAModifier ? { lat: spotAModifier.lat, lng: spotAModifier.lng } : null);
  const [locating, setLocating] = useState(false);
  const [vue, setVue] = useState(center); // centre réel affiché dans le HUD

  const spotsVisibles = filtre ? spots.filter((spot) => spot.type === filtre) : spots;
  const spotSelectionne = spots.find((spot) => spot.id === selectedId);
  const spotEdite = spots.find((spot) => spot.id === editingId);

  // Clic sur la carte : place le spot en mode ajout/édition, sinon ferme l'aperçu
  const handleMapClick = (coords) => {
    if (mode) {
      setDraft(coords);
    } else {
      setSelectedId(null);
    }
  };

  const handleSelectSpot = (id) => {
    if (!mode) setSelectedId(id);
  };

  const handleGeolocate = () => {
    if (!('geolocation' in navigator)) {
      onNotify("La géolocalisation n'est pas disponible sur ce navigateur.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = [position.coords.latitude, position.coords.longitude];
        onUserPosition(coords);
        onCenter(coords, 15);
        setLocating(false);
      },
      (error) => {
        console.error('Erreur de géolocalisation :', error);
        onNotify('Position indisponible. Cherche une ville pour centrer la carte.');
        setLocating(false);
      }
    );
  };

  const handleStartAjout = () => {
    setSelectedId(null);
    setEditingId(null);
    setDraft(null);
    setMode('ajout');
  };

  const handleStartEdition = (spot) => {
    setSelectedId(null);
    setEditingId(spot.id);
    setDraft({ lat: spot.lat, lng: spot.lng });
    setMode('edition');
  };

  const handleCancel = () => {
    setMode(null);
    setDraft(null);
    setEditingId(null);
  };

  // Adresse choisie dans le formulaire : on place le spot et on recentre la carte dessus
  const handlePickAddress = (coords) => {
    setDraft(coords);
    onCenter([coords.lat, coords.lng], 17);
  };

  const handleSubmit = (valeurs) => {
    if (mode === 'ajout') {
      const nouveau = {
        id: Date.now(),
        ...valeurs,
        lat: draft.lat,
        lng: draft.lng,
        author: pseudo,
        createdAt: new Date().toISOString(),
      };
      envoyer('spot:create', nouveau, dispatch, addSpot);
      setSelectedId(nouveau.id);
      onNotify('Spot posé sur la carte.');
    } else {
      const modifie = { ...spotEdite, ...valeurs, lat: draft.lat, lng: draft.lng, pseudo };
      envoyer('spot:update', modifie, dispatch, updateSpot);
      setSelectedId(modifie.id);
      onNotify('Spot modifié.');
    }
    handleCancel();
  };

  const handleDelete = (id) => {
    envoyer('spot:delete', { id, pseudo }, dispatch, () => removeSpot(id));
    setSelectedId(null);
    onNotify('Spot supprimé.');
  };

  const handleToggleGarage = (id) => {
    dispatch(toggleGarage(id));
    onNotify(garage.includes(id) ? 'Spot retiré du garage.' : 'Spot garé dans ton garage.');
  };

  return (
    <div className={mode ? 'carte carte-edition' : 'carte'}>
      <Map
        center={center}
        zoom={zoom}
        spots={spotsVisibles}
        selectedId={selectedId}
        pseudo={pseudo}
        userPosition={userPosition}
        draft={draft}
        modeEdition={Boolean(mode)}
        onMapClick={handleMapClick}
        onMove={setVue}
        onSelectSpot={handleSelectSpot}
      />

      {mode ? (
        <div className="bandeau-mode">
          <strong>{mode === 'ajout' ? 'Mode ajout' : 'Mode édition'}</strong>
          <span>
            {mode === 'ajout' ? 'Cherche une adresse ou clique sur la carte pour placer le spot.' : 'Cherche une adresse ou clique sur la carte pour déplacer le spot.'}
          </span>
        </div>
      ) : (
        <div className="carte-outils">
          <SearchBar onResult={(coords) => onCenter(coords, 14)} onGeolocate={handleGeolocate} locating={locating} />
          <TypeFilters value={filtre} onChange={setFiltre} />
        </div>
      )}

      {!mode && spotSelectionne && (
        <SpotPreview
          key={spotSelectionne.id}
          spot={spotSelectionne}
          enLigne={presence[spotSelectionne.id] ?? 0}
          estMien={spotSelectionne.author === pseudo}
          estGare={garage.includes(spotSelectionne.id)}
          onClose={() => setSelectedId(null)}
          onToggleGarage={() => handleToggleGarage(spotSelectionne.id)}
          onEdit={() => handleStartEdition(spotSelectionne)}
          onDelete={() => handleDelete(spotSelectionne.id)}
        />
      )}

      {mode && (
        <SpotForm
          key={editingId ?? 'nouveau'}
          initial={mode === 'edition' ? spotEdite : null}
          position={draft}
          center={vue}
          onPickAddress={handlePickAddress}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {!mode && (
        <div className="hud">
          {vue[0].toFixed(4)} N · {vue[1].toFixed(4)} E · {spotsVisibles.length} spot{spotsVisibles.length > 1 ? 's' : ''}
        </div>
      )}

      {!mode && (
        <button type="button" className="btn btn-primary btn-cut btn-fab" onClick={handleStartAjout}>
          <Icon name="plus" />
          Poser un spot
        </button>
      )}
    </div>
  );
}
