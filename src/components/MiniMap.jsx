import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';

const icone = L.divIcon({
  className: 'pin-wrap',
  html: '<span class="pin"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

// Petite carte figée de la page spot
export default function MiniMap({ lat, lng }) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={15}
      className="minimap"
      zoomControl={false}
      dragging={false}
      scrollWheelZoom={false}
      doubleClickZoom={false}
      touchZoom={false}
      keyboard={false}
      attributionControl={false}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Marker position={[lat, lng]} icon={icone} interactive={false} />
    </MapContainer>
  );
}
