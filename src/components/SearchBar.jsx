import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { formatDistance, versLigne } from '../data/geo';

// Recherche d'adresse sur la carte : suggestions pendant la frappe (Photon, comme AddressSearch),
// recherche Nominatim à l'envoi du formulaire, et bouton de géolocalisation
export default function SearchBar({ center, onResult, onGeolocate, locating }) {
  const [recherche, setRecherche] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [actif, setActif] = useState(-1);
  const [ouvert, setOuvert] = useState(false);
  const centreRef = useRef(center);

  // Garde le centre à jour sans relancer la recherche à chaque déplacement de carte
  useEffect(() => {
    centreRef.current = center;
  }, [center]);

  // Suggestions : 300 ms après la dernière frappe, 3 caractères minimum
  useEffect(() => {
    const requete = recherche.trim();
    if (requete.length < 3 || !ouvert) {
      setSuggestions([]);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const [lat, lng] = centreRef.current;
        const response = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(requete)}&lat=${lat}&lon=${lng}&limit=6&lang=fr`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error(`Erreur réseau (${response.status})`);
        const data = await response.json();
        setSuggestions(data.features.map((feature) => versLigne(feature, centreRef.current)));
        setActif(-1);
      } catch (error) {
        // une requête annulée par la frappe suivante n'est pas une erreur
        if (error.name !== 'AbortError') {
          console.error('Erreur suggestions :', error);
          setSuggestions([]);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [recherche, ouvert]);

  // Clic sur une suggestion : on recentre la carte dessus
  const handlePick = (ligne) => {
    setRecherche([ligne.titre, ligne.detail].filter(Boolean).join(', '));
    setOuvert(false);
    setSuggestions([]);
    onResult([ligne.lat, ligne.lng], 16);
  };

  // Envoi du formulaire : recherche Nominatim, comme dans le TD
  const handleSearch = async (e) => {
    e.preventDefault();
    if (actif >= 0 && suggestions[actif]) {
      handlePick(suggestions[actif]);
      return;
    }
    if (!recherche.trim()) return;

    setOuvert(false);
    setChargement(true);
    setErreur('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(recherche)}`
      );
      if (!response.ok) throw new Error(`Erreur réseau (${response.status})`);
      const data = await response.json();

      if (data.length > 0) {
        onResult([parseFloat(data[0].lat), parseFloat(data[0].lon)], 14);
      } else {
        setErreur(`Aucune adresse trouvée pour « ${recherche} ».`);
      }
    } catch (error) {
      console.error('Erreur Nominatim :', error);
      setErreur('Recherche impossible pour le moment. Vérifie ta connexion.');
    } finally {
      setChargement(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActif((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActif((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Escape') {
      setOuvert(false);
    }
  };

  const afficherListe = ouvert && suggestions.length > 0;

  return (
    <div className="searchbar">
      <div className="searchbar-row">
        <form onSubmit={handleSearch} className="field field-icon">
          <Icon name="search" />
          <input
            id="recherche"
            type="search"
            role="combobox"
            aria-expanded={afficherListe}
            aria-controls="recherche-liste"
            autoComplete="off"
            placeholder="Rechercher une adresse, une ville"
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              setOuvert(true);
              setErreur('');
            }}
            onFocus={() => setOuvert(true)}
            onKeyDown={handleKeyDown}
            aria-label="Rechercher une adresse"
          />
          {chargement && <span className="data muted">...</span>}
        </form>
        <button
          type="button"
          className={locating ? 'field-btn is-busy' : 'field-btn'}
          onClick={onGeolocate}
          title="Me localiser"
          aria-label="Me localiser"
        >
          <Icon name="locate" />
        </button>
      </div>

      {afficherListe && (
        <ul id="recherche-liste" className="adresse-liste searchbar-liste" role="listbox">
          {suggestions.map((ligne, index) => (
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
      {erreur && <p className="searchbar-erreur">{erreur}</p>}
    </div>
  );
}
