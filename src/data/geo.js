// Outils partagés par les recherches d'adresse (SearchBar et AddressSearch)

// Distance en km entre deux points (formule de haversine)
export const distanceKm = (lat1, lng1, lat2, lng2) => {
  const rad = (deg) => (deg * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
};

export const formatDistance = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`);

// Transforme un résultat Photon en ligne lisible : titre + détail
export const versLigne = (feature, center) => {
  const p = feature.properties;
  const [lng, lat] = feature.geometry.coordinates;
  const rue = p.street ? `${p.housenumber ? `${p.housenumber} ` : ''}${p.street}` : '';
  const titre = p.name && p.name !== p.street ? p.name : rue || p.city || 'Adresse';
  const detail = [p.name && rue && p.name !== p.street ? rue : '', [p.postcode, p.city].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');
  return {
    id: `${p.osm_type}${p.osm_id}`,
    titre,
    detail,
    lat,
    lng,
    distance: distanceKm(center[0], center[1], lat, lng),
  };
};
