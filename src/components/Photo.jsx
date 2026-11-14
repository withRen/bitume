import { useState } from 'react';
import { TYPES, libelle } from '../data/constants';

// Photo du spot, ou zone hachurée si pas de photo (ou URL cassée)
export default function Photo({ src, type, className = '' }) {
  const [erreur, setErreur] = useState(false);

  if (!src || erreur) {
    return (
      <div className={`photo photo-vide ${className}`}>
        <span>{type ? `Pas encore de photo · ${libelle(TYPES, type)}` : 'Pas encore de photo'}</span>
      </div>
    );
  }

  return <img className={`photo ${className}`} src={src} alt="" onError={() => setErreur(true)} />;
}
