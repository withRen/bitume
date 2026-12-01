import { STATUTS, libelle } from '../data/constants';

// Pastille de statut : accessible / à vérifier / grillé
export default function Statut({ status, court = false }) {
  return <span className={`statut statut-${status}`}>{court && status === 'ok' ? 'OK' : libelle(STATUTS, status)}</span>;
}
