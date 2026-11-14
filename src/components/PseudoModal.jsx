import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setPseudo } from '../features/userSlice';

// Choix du pseudo à la première visite (gardé dans le navigateur)
export default function PseudoModal() {
  const dispatch = useDispatch();
  const [valeur, setValeur] = useState('');
  const [erreur, setErreur] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const pseudo = valeur.trim().toUpperCase();

    if (!/^[A-Z0-9_.-]{3,16}$/.test(pseudo)) {
      setErreur('Entre 3 et 16 caractères : lettres, chiffres, point, tiret ou underscore.');
      return;
    }
    dispatch(setPseudo(pseudo));
  };

  return (
    <div className="modal-fond">
      <form className="modal" onSubmit={handleSubmit}>
        <img src="/bitume-wordmark-craie.svg" alt="Bitume" className="modal-logo" />
        <h2 className="titre">Choisis ton pseudo</h2>
        <p className="muted">Il signe tes messages dans le chat et tes spots sur la carte.</p>
        <label className="champ">
          <span className="label">Pseudo</span>
          <input
            id="pseudo"
            type="text"
            value={valeur}
            onChange={(e) => setValeur(e.target.value)}
            placeholder="KENJI_R34"
            autoFocus
            maxLength={16}
          />
        </label>
        {erreur && <p className="erreur">{erreur}</p>}
        <button type="submit" className="btn btn-primary btn-cut">
          Entrer
        </button>
      </form>
    </div>
  );
}
