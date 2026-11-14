import { TYPES } from '../data/constants';

// Filtres par type de spot ('' = tous)
export default function TypeFilters({ value, onChange }) {
  return (
    <div className="chips chips-scroll" role="group" aria-label="Filtrer par type">
      <button type="button" className={value === '' ? 'chip on' : 'chip'} onClick={() => onChange('')}>
        Tous
      </button>
      {TYPES.map((type) => (
        <button
          key={type.id}
          type="button"
          className={value === type.id ? 'chip on' : 'chip'}
          onClick={() => onChange(type.id)}
        >
          {type.label}
        </button>
      ))}
    </div>
  );
}
