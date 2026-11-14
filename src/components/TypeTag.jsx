import { TYPES, STATUTS, libelle } from '../data/constants';

// Badge incliné à -12° pour le type de spot
export function TypeTag({ type }) {
  return (
    <span className="tag">
      <span>{libelle(TYPES, type)}</span>
    </span>
  );
}

// Pastille de statut : accessible / à vérifier / grillé
export function Statut({ status, court = false }) {
  return <span className={`statut statut-${status}`}>{court && status === 'ok' ? 'OK' : libelle(STATUTS, status)}</span>;
}
