import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HEURES, libelle, formatCoords } from '../data/constants';
import TypeTag from './TypeTag';
import Statut from './Statut';
import Photo from './Photo';
import Icon from './Icon';

// Aperçu d'un spot : panneau à droite (desktop) ou bottom sheet (mobile)
export default function SpotPreview({ spot, enLigne, estMien, estGare, onClose, onToggleGarage, onEdit, onDelete }) {
  const [confirmation, setConfirmation] = useState(false);

  return (
    <aside className="panel preview" aria-label={`Aperçu : ${spot.name}`}>
      <span className="sheet-grab" aria-hidden="true"></span>
      <button type="button" className="panel-close" onClick={onClose} aria-label="Fermer l'aperçu">
        <Icon name="close" size={18} />
      </button>

      <Photo src={spot.photo} type={spot.type} className="preview-photo" />

      <div className="preview-body">
        <div className="ligne-badges">
          <TypeTag type={spot.type} />
          <Statut status={spot.status} />
        </div>
        <h2 className="titre titre-md">{spot.name}</h2>
        <dl className="kv">
          <dt>Coord.</dt>
          <dd className="data">{formatCoords(spot.lat, spot.lng)}</dd>
          <dt>Heure</dt>
          <dd>{libelle(HEURES, spot.bestTime)}</dd>
          <dt>Par</dt>
          <dd className="data">{spot.author}</dd>
        </dl>
        <p className="presence data">
          {enLigne > 0 ? `${enLigne} en ligne dans le chat` : 'Personne dans le chat'}
        </p>

        {confirmation ? (
          <div className="confirm">
            <p>Supprimer ce spot ? Le chat sera perdu.</p>
            <div className="actions">
              <button type="button" className="btn btn-danger" onClick={onDelete}>
                Supprimer
              </button>
              <button type="button" className="btn" onClick={() => setConfirmation(false)}>
                Annuler
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="actions">
              <Link to={`/spot/${spot.id}`} className="btn btn-primary btn-cut btn-grow">
                Voir le spot
              </Link>
              <button type="button" className={estGare ? 'btn is-on' : 'btn'} onClick={onToggleGarage}>
                {estGare ? 'Garé' : 'Garer'}
              </button>
            </div>
            {estMien && (
              <div className="actions actions-discretes">
                <button type="button" className="btn-lien" onClick={onEdit}>
                  Modifier
                </button>
                <button type="button" className="btn-lien danger" onClick={() => setConfirmation(true)}>
                  Supprimer
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
