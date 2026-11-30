import { TYPES, libelle } from '../data/constants';

// Badge incliné à -12° pour le type de spot
export default function TypeTag({ type }) {
  return (
    <span className="tag">
      <span>{libelle(TYPES, type)}</span>
    </span>
  );
}
