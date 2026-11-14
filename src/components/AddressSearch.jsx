import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

// Distance en km entre deux points (formule de haversine)
const distanceKm = (lat1, lng1, lat2, lng2) => {
  const rad = (deg) => (deg * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
};

const formatDistance = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`);

// Transforme un résultat Photon en ligne lisible : titre + détail
const versLigne = (feature, center) => {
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

// Recherche d'adresse avec suggestions classées par proximité de la zone affichée sur la carte.
// Photon (komoot) est un moteur OpenStreetMap fait pour l'autocomplétion : Nominatim l'interdit
// sur son serveur public, qui sert à la recherche "à l'envoi" (voir SearchBar.jsx).
export default function AddressSearch({ center, onPick }) {
  const [texte, setTexte] = useState('');
  const [resultats, setResultats] = useState([]);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');
  const [actif, setActif] = useState(-1);
  const [ouvert, setOuvert] = useState(false);
  const centreRef = useRef(center);

  // Garde le centre à jour sans relancer la recherche à chaque déplacement de carte
  useEffect(() => {
    centreRef.current = center;
  }, [center]);

  // Recherche différée : 300 ms après la dernière frappe, 3 caractères minimum
  useEffect(() => {
    const requete = texte.trim();
    if (requete.length < 3 || !ouvert) {
      setResultats([]);
      setErreur('');
      setChargement(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setChargement(true);
      setErreur('');
      try {
        const [lat, lng] = centreRef.current;
        const response = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(requete)}&lat=${lat}&lon=${lng}&limit=8&lang=fr`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error(`Erreur réseau (${response.status})`);
        const data = await response.json();
        const lignes = data.features
          .map((feature) => versLigne(feature, centreRef.current))
          .sort((a, b) => a.distance - b.distance);
        setResultats(lignes);
        setActif(-1);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Erreur recherche adresse :', error);
          setErreur("Recherche d'adresse indisponible. Clique sur la carte à la place.");
          setResultats([]);
        }
      } finally {
        if (!controller.signal.aborted) setChargement(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [texte, ouvert]);

  const handlePick = (ligne) => {
    setTexte([ligne.titre, ligne.detail].filter(Boolean).join(', '));
    setOuvert(false);
    setResultats([]);
    onPick(ligne);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActif((prev) => Math.min(prev + 1, resultats.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActif((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && actif >= 0 && resultats[actif]) {
      e.preventDefault();
      handlePick(resultats[actif]);
    } else if (e.key === 'Escape') {
      setOuvert(false);
    }
  };

  const afficherListe = ouvert && resultats.length > 0;
  const aucunResultat = ouvert && !chargement && !erreur && texte.trim().length >= 3 && resultats.length === 0;

  return (
    <div className="champ adresse">
      <label className="label" htmlFor="spot-adresse">
        Adresse
      </label>
      <div className="field field-icon">
        <Icon name="search" />
        <input
          id="spot-adresse"
          type="text"
          role="combobox"
          aria-expanded={afficherListe}
          aria-controls="adresse-liste"
          autoComplete="off"
          value={texte}
          placeholder="Tape une adresse, un lieu, une ville"
          onChange={(e) => {
            setTexte(e.target.value);
            setOuvert(true);
          }}
          onFocus={() => setOuvert(true)}
          onKeyDown={handleKeyDown}
        />
        {chargement && <span className="data muted">...</span>}
      </div>

      {afficherListe && (
        <ul id="adresse-liste" className="adresse-liste" role="listbox">
          {resultats.map((ligne, index) => (
            <li key={ligne.id} role="option" aria-selected={index === actif}>
              <button
                type="button"
                className={index === actif ? 'adresse-item actif' : 'adresse-item'}
                onClick={() => handlePick(ligne)}
                onMouseEnter={() => setActif(index)}
              >
                <span className="adresse-texte">
                  <strong>{ligne.titre}</strong>
                  {ligne.detail && <span className="muted">{ligne.detail}</span>}
                </span>
                <span className="data adresse-dist">{formatDistance(ligne.distance)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {aucunResultat && <p className="muted adresse-info">Aucune adresse trouvée. Essaie avec la ville.</p>}
      {erreur && <p className="erreur">{erreur}</p>}
    </div>
  );
}
