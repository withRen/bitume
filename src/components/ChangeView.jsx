import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

// Recentre la carte quand le centre ou le zoom change dans l'état
export default function ChangeView({ center, zoom }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);

  return null;
}
