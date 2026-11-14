import { MapContainer, TileLayer, CircleMarker, Marker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import ChangeView from './ChangeView';
import ClickHandler from './ClickHandler';

// Marqueurs en losange (divIcon : pas d'image à corriger pour Vite)
const creerIcone = (classe, taille) =>
  L.divIcon({
    className: 'pin-wrap',
    html: `<span class="pin ${classe}"></span>`,
    iconSize: [taille, taille],
    iconAnchor: [taille / 2, taille / 2],
    popupAnchor: [0, -taille / 2 - 4],
  });

const ICONES = {
  base: creerIcone('', 20),
  selection: creerIcone('pin-selection', 30),
  mien: creerIcone('pin-mien', 20),
  grise: creerIcone('pin-grise', 16),
  brouillon: creerIcone('pin-selection pin-brouillon', 30),
};

export default function Map({ center, zoom, spots, selectedId, pseudo, userPosition, draft, modeEdition, onMapClick, onMove, onSelectSpot }) {
  // Choix de l'icône selon l'état du spot
  const iconePour = (spot) => {
    if (modeEdition) return ICONES.grise;
    if (spot.id === selectedId) return ICONES.selection;
    if (spot.author === pseudo) return ICONES.mien;
    return ICONES.base;
  };

  return (
    <MapContainer center={center} zoom={zoom} zoomControl={false} className="map">
      <ChangeView center={center} zoom={zoom} />
      <ClickHandler onMapClick={onMapClick} onMove={onMove} />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        maxZoom={19}
      />

      {/* en mode édition, les marqueurs sont remontés non cliquables pour laisser passer le clic à la carte */}
      {spots.map((spot) => (
        <Marker
          key={`${spot.id}-${modeEdition}`}
          position={[spot.lat, spot.lng]}
          icon={iconePour(spot)}
          interactive={!modeEdition}
          eventHandlers={{ click: () => onSelectSpot(spot.id) }}
        >
          {!modeEdition && (
            <Popup>
              <div className="marker-popup">
                <strong>{spot.name}</strong>
                <Link to={`/spot/${spot.id}`}>Voir le spot</Link>
              </div>
            </Popup>
          )}
        </Marker>
      ))}

      {draft && <Marker position={[draft.lat, draft.lng]} icon={ICONES.brouillon} interactive={false} />}

      {userPosition && (
        <CircleMarker
          center={userPosition}
          radius={7}
          pathOptions={{ color: '#1c3341', weight: 3, fillColor: '#f5f5f0', fillOpacity: 1 }}
        />
      )}
    </MapContainer>
  );
}
