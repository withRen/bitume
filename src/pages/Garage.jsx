import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { retirerDuGarage } from '../features/garageSlice';
import { TYPES, HEURES, libelle, formatDate } from '../data/constants';
import { TypeTag } from '../components/TypeTag';
import Photo from '../components/Photo';

// Type ou heure la plus fréquente dans une liste de spots
const plusFrequent = (liste, cle) => {
  const compte = {};
  liste.forEach((spot) => {
    compte[spot[cle]] = (compte[spot[cle]] ?? 0) + 1;
  });
  const tri = Object.entries(compte).sort((a, b) => b[1] - a[1]);
  return tri.length > 0 ? tri[0][0] : null;
};

export default function Garage() {
  const dispatch = useDispatch();
  const spots = useSelector((state) => state.spots);
  const garage = useSelector((state) => state.garage);
  const user = useSelector((state) => state.user);
  const [onglet, setOnglet] = useState('gares');

  const gares = spots.filter((spot) => garage.includes(spot.id));
  const poses = spots.filter((spot) => spot.author === user.pseudo);
  const tous = [...gares, ...poses.filter((spot) => !garage.includes(spot.id))];
  const heurePreferee = plusFrequent(tous, 'bestTime');

  // Répartition par type pour les barres
  const parType = TYPES.map((type) => ({
    ...type,
    nombre: tous.filter((spot) => spot.type === type.id).length,
  })).filter((type) => type.nombre > 0);
  const max = Math.max(1, ...parType.map((type) => type.nombre));

  const liste = onglet === 'gares' ? gares : poses;

  return (
    <div className="page garage">
      <div className="garage-head">
        <h1 className="titre titre-xl">Garage de {user.pseudo || 'toi'}</h1>
        <span className="data muted">Membre depuis {formatDate(user.depuis)}</span>
      </div>

      <div className="stats">
        <div className="stat">
          <span className="stat-n">{gares.length}</span>
          <span className="label">Spots garés</span>
        </div>
        <div className="stat">
          <span className="stat-n">{poses.length}</span>
          <span className="label">Spots posés</span>
        </div>
        <div className="stat">
          <span className="stat-n">{user.messages}</span>
          <span className="label">Messages</span>
        </div>
        <div className="stat">
          <span className="stat-n stat-mot">{heurePreferee ? libelle(HEURES, heurePreferee) : '-'}</span>
          <span className="label">Heure préférée</span>
        </div>
        <div className="stat stat-large">
          <span className="label">Par type</span>
          {parType.length === 0 ? (
            <span className="muted">Pas encore de spot.</span>
          ) : (
            <div className="barres">
              {parType.map((type) => (
                <div key={type.id} className="barre">
                  <span>{type.label}</span>
                  <i>
                    <b style={{ width: `${(type.nombre / max) * 100}%` }}></b>
                  </i>
                  <em>{type.nombre}</em>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="onglets onglets-gauche" role="tablist">
        <button type="button" className={onglet === 'gares' ? 'on' : ''} onClick={() => setOnglet('gares')}>
          Garés <span className="data">{gares.length}</span>
        </button>
        <button type="button" className={onglet === 'poses' ? 'on' : ''} onClick={() => setOnglet('poses')}>
          Posés par moi <span className="data">{poses.length}</span>
        </button>
      </div>

      {liste.length === 0 ? (
        <div className="garage-vide">
          <p>
            {onglet === 'gares'
              ? 'Ton garage est vide. Gare tes premiers spots depuis la carte.'
              : "Tu n'as pas encore posé de spot."}
          </p>
          <Link to="/carte" state={onglet === 'poses' ? { ajout: true } : undefined} className="btn btn-primary btn-cut">
            {onglet === 'gares' ? 'Aller à la carte' : 'Poser un spot'}
          </Link>
        </div>
      ) : (
        <ul className="cartes-spots">
          {liste.map((spot) => (
            <li key={spot.id} className="carte-spot">
              <Link to={`/spot/${spot.id}`} className="carte-spot-lien">
                <Photo src={spot.photo} type={spot.type} className="carte-spot-photo" />
                <div className="carte-spot-body">
                  <TypeTag type={spot.type} />
                  <h2 className="titre titre-sm">{spot.name}</h2>
                  <span className="data muted">{libelle(HEURES, spot.bestTime)}</span>
                </div>
              </Link>
              {onglet === 'gares' && (
                <button type="button" className="btn-lien carte-spot-retirer" onClick={() => dispatch(retirerDuGarage(spot.id))}>
                  Retirer
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
