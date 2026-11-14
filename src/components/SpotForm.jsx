import { useState } from 'react';
import { TYPES, HEURES, STATUTS, formatCoords } from '../data/constants';
import Photo from './Photo';
import AddressSearch from './AddressSearch';
import Icon from './Icon';

const VIDE = { name: '', type: 'rooftop', bestTime: 'golden', status: 'ok', access: '', photo: '', photoCredit: '' };

// Formulaire contrôlé d'ajout / modification. La position vient du clic sur la carte.
export default function SpotForm({ initial, position, center, onPickAddress, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial ? { ...VIDE, ...initial } : VIDE);
  const [erreur, setErreur] = useState('');

  const handleChange = (champ, valeur) => {
    setForm((prev) => ({ ...prev, [champ]: valeur }));
    setErreur('');
  };

  // Une adresse choisie place le spot et propose son nom si le champ est encore vide
  const handlePickAddress = (ligne) => {
    onPickAddress({ lat: ligne.lat, lng: ligne.lng });
    setForm((prev) => (prev.name.trim() ? prev : { ...prev, name: ligne.titre }));
    setErreur('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!position) {
      setErreur('Choisis une adresse ou clique sur la carte pour placer le spot.');
      return;
    }
    if (!form.name.trim()) {
      setErreur('Donne un nom au spot.');
      return;
    }
    const photo = form.photo.trim();
    // le crédit ne suit que la photo d'origine
    const photoCredit = initial && photo === initial.photo ? form.photoCredit : '';
    onSubmit({ ...form, name: form.name.trim(), access: form.access.trim(), photo, photoCredit });
  };

  return (
    <form className="panel spot-form" onSubmit={handleSubmit}>
      <span className="sheet-grab" aria-hidden="true"></span>
      <div className="spot-form-head">
        <h2 className="titre titre-md">{initial ? 'Modifier le spot' : 'Nouveau spot'}</h2>
        <button type="button" className="panel-close" onClick={onCancel} aria-label="Annuler">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="spot-form-body">
        <AddressSearch center={center} onPick={handlePickAddress} />

        <label className="champ">
          <span className="label">Nom du spot</span>
          <input
            id="spot-nom"
            type="text"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Quai Perrache, sous le pont"
            maxLength={60}
          />
        </label>

        <fieldset className="champ">
          <legend className="label">Type</legend>
          <div className="chips">
            {TYPES.map((type) => (
              <button
                key={type.id}
                type="button"
                className={form.type === type.id ? 'chip on' : 'chip'}
                onClick={() => handleChange('type', type.id)}
              >
                {type.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="champ">
          <legend className="label">Meilleure heure</legend>
          <div className="chips">
            {HEURES.map((heure) => (
              <button
                key={heure.id}
                type="button"
                className={form.bestTime === heure.id ? 'chip on' : 'chip'}
                onClick={() => handleChange('bestTime', heure.id)}
              >
                {heure.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="champ">
          <legend className="label">Statut</legend>
          <div className="chips">
            {STATUTS.map((statut) => (
              <button
                key={statut.id}
                type="button"
                className={form.status === statut.id ? `chip on chip-${statut.id}` : `chip chip-${statut.id}`}
                onClick={() => handleChange('status', statut.id)}
              >
                {statut.label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="champ">
          <span className="label">Accès</span>
          <textarea
            id="spot-acces"
            rows={3}
            value={form.access}
            onChange={(e) => handleChange('access', e.target.value)}
            placeholder="Par où entrer, quand venir, ce qu'il faut éviter"
          />
        </label>

        <label className="champ">
          <span className="label">Photo (URL d'image)</span>
          <input
            id="spot-photo"
            type="url"
            value={form.photo}
            onChange={(e) => handleChange('photo', e.target.value)}
            placeholder="https://..."
          />
        </label>
        {form.photo.trim() && <Photo key={form.photo} src={form.photo.trim()} type={form.type} className="form-photo" />}

        <div className="position">
          <span className="label">Position</span>
          <span className="data">{position ? formatCoords(position.lat, position.lng) : 'Adresse ou clic sur la carte'}</span>
        </div>
      </div>

      {erreur && <p className="erreur">{erreur}</p>}
      <div className="actions spot-form-foot">
        <button type="submit" className="btn btn-primary btn-cut btn-grow">
          {initial ? 'Enregistrer' : 'Poser le spot'}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}
