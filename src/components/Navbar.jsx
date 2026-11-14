import { NavLink, useNavigate } from 'react-router-dom';
import Icon from './Icon';

// Barre du haut (desktop) + barre d'onglets avec bouton central (mobile)
export default function Navbar({ pseudo, connecte }) {
  const navigate = useNavigate();

  const handleAjout = () => {
    navigate('/carte', { state: { ajout: true } });
  };

  const classeLien = ({ isActive }) => (isActive ? 'nav-item active' : 'nav-item');

  return (
    <>
      <header className="topbar">
        <NavLink to="/carte" className="topbar-logo" aria-label="Bitume, retour à la carte">
          <img src="/bitume-wordmark-craie.svg" alt="Bitume" />
        </NavLink>
        <nav className="topbar-nav">
          <NavLink to="/carte" className={classeLien}>
            Carte
          </NavLink>
          <NavLink to="/garage" className={classeLien}>
            Garage
          </NavLink>
        </nav>
        <div className="topbar-user">
          <span className={connecte ? 'reseau en-ligne' : 'reseau'}>{connecte ? 'En ligne' : 'Hors ligne'}</span>
          {pseudo && <span className="data">{pseudo}</span>}
        </div>
      </header>

      <nav className="tabbar">
        <NavLink to="/carte" className={classeLien}>
          <Icon name="map" />
          Carte
        </NavLink>
        <button type="button" className="tabbar-fab" onClick={handleAjout} aria-label="Poser un spot">
          <Icon name="plus" size={24} />
        </button>
        <NavLink to="/garage" className={classeLien}>
          <Icon name="garage" />
          Garage
        </NavLink>
      </nav>
    </>
  );
}
