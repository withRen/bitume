import { useMapEvents } from 'react-leaflet';

// Remonte la position cliquée (et le centre après un déplacement) au parent
export default function ClickHandler({ onMapClick, onMove }) {
  useMapEvents({
    click(e) {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
    moveend(e) {
      if (onMove) {
        const centre = e.target.getCenter();
        onMove([centre.lat, centre.lng]);
      }
    },
  });

  return null;
}
