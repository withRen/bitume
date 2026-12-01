import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleGarage } from '../features/garageSlice';
import { removeSpot } from '../features/spotsSlice';
import { envoyer } from '../socket';
import { HEURES, libelle, formatCoords, formatDate } from '../data/constants';
import TypeTag from '../components/TypeTag';
import Statut from '../components/Statut';
import Photo from '../components/Photo';
import MiniMap from '../components/MiniMap';
import Chat from '../components/Chat';
import Icon from '../components/Icon';

export default function Spot({ onNotify, connecte }) {
  const { id } = useParams();
  const spotId = parseInt(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const spot = useSelector((state) => state.spots.find((s) => s.id === spotId));
  const estGare = useSelector((state) => state.garage.includes(spotId));
  const enLigne = useSelector((state) => state.presence[spotId] ?? 0);
  const pseudo = useSelector((state) => state.user.pseudo);
  const [onglet, setOnglet] = useState('infos');
  const [confirmation, setConfirmation] = useState(false);

  // Spot introuvable (id inconnu ou supprimé)
  if (!spot) {
    return (
      <div className="page page-vide">
        <span className="label">Erreur 404</span>
        <h1 className="titre titre-xl">Spot introuvable</h1>
        <p className="muted">Ce spot a peut-être été supprimé par son auteur.</p>
        <Link to="/carte" className="btn btn-primary btn-cut">
          Retour à la carte
        </Link>
      </div>
    );
  }

  const estMien = spot.author === pseudo;

  const handleGarage = () => {
    dispatch(toggleGarage(spot.id));
    onNotify(estGare ? 'Spot retiré du garage.' : 'Spot garé dans ton garage.');
  };

  const handleDelete = () => {
    envoyer('spot:delete', { id: spot.id, pseudo }, dispatch, () => removeSpot(spot.id));
    onNotify('Spot supprimé.');
    navigate('/carte');
  };

  return (
    <div className={`page-spot onglet-${onglet}`}>
      <article className="spot-infos">
        <Link to="/carte" state={{ focusId: spot.id }} className="retour data">
          <Icon name="back" size={16} />
          Carte
        </Link>

        <div className="spot-hero">
          <Photo src={spot.photo} type={spot.type} className="spot-photo" />
          <div className="spot-hero-tag">
            <TypeTag type={spot.type} />
          </div>
          {spot.photoCredit && <span className="photo-credit">Photo : {spot.photoCredit}</span>}
        </div>

        <div className="spot-titre">
          <h1 className="titre titre-xl">{spot.name}</h1>
          <div className="actions">
            <button type="button" className={estGare ? 'btn is-on' : 'btn btn-primary btn-cut'} onClick={handleGarage}>
              {estGare ? 'Garé' : 'Garer'}
            </button>
            {estMien && (
              <>
                <button type="button" className="btn" onClick={() => navigate('/carte', { state: { editId: spot.id } })}>
                  Modifier
                </button>
                <button type="button" className="btn btn-danger" onClick={() => setConfirmation(true)}>
                  Supprimer
                </button>
              </>
            )}
          </div>
        </div>

        {confirmation && (
          <div className="confirm">
            <p>Supprimer ce spot ? Le chat sera perdu.</p>
            <div className="actions">
              <button type="button" className="btn btn-danger" onClick={handleDelete}>
                Supprimer
              </button>
              <button type="button" className="btn" onClick={() => setConfirmation(false)}>
                Annuler
              </button>
            </div>
          </div>
        )}

        <div className="onglets" role="tablist">
          <button type="button" className={onglet === 'infos' ? 'on' : ''} onClick={() => setOnglet('infos')}>
            Infos
          </button>
          <button type="button" className={onglet === 'chat' ? 'on' : ''} onClick={() => setOnglet('chat')}>
            Chat · {enLigne}
          </button>
        </div>

        <div className="spot-details">
          <dl className="fiche">
            <div>
              <dt>Coordonnées</dt>
              <dd className="data">{formatCoords(spot.lat, spot.lng)}</dd>
            </div>
            <div>
              <dt>Meilleure heure</dt>
              <dd>{libelle(HEURES, spot.bestTime)}</dd>
            </div>
            <div>
              <dt>Statut</dt>
              <dd>
                <Statut status={spot.status} />
              </dd>
            </div>
            <div>
              <dt>Posé par</dt>
              <dd className="data">
                {spot.author}
                <span className="muted"> · {formatDate(spot.createdAt)}</span>
              </dd>
            </div>
          </dl>

          <div className="spot-acces">
            <div className="spot-acces-texte">
              <span className="label">Accès</span>
              <p>{spot.access || "L'auteur n'a pas encore donné d'infos d'accès."}</p>
              <a
                className="btn-lien"
                href={`https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                <Icon name="route" size={16} />
                Itinéraire
              </a>
            </div>
            <MiniMap lat={spot.lat} lng={spot.lng} />
          </div>
        </div>
      </article>

      <Chat spotId={spot.id} pseudo={pseudo} connecte={connecte} enLigne={enLigne} />
    </div>
  );
}
