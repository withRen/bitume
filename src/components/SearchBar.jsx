import { useState } from 'react';
import Icon from './Icon';

// Recherche d'adresse (Nominatim) + bouton de géolocalisation
export default function SearchBar({ onResult, onGeolocate, locating }) {
  const [recherche, setRecherche] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!recherche.trim()) return;

    setChargement(true);
    setErreur('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(recherche)}`
      );
      if (!response.ok) throw new Error(`Erreur réseau (${response.status})`);
      const data = await response.json();

      if (data.length > 0) {
        onResult([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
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

  return (
    <div className="searchbar">
      <div className="searchbar-row">
        <form onSubmit={handleSearch} className="field field-icon">
          <Icon name="search" />
          <input
            id="recherche"
            type="search"
            placeholder="Rechercher une adresse, une ville"
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              setErreur('');
            }}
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
      {erreur && <p className="searchbar-erreur">{erreur}</p>}
    </div>
  );
}
