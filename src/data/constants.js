// Listes fixes de l'app : types de spots, heures de shooting, statuts

export const TYPES = [
  { id: 'rooftop', label: 'Rooftop' },
  { id: 'tunnel', label: 'Tunnel' },
  { id: 'col', label: 'Col' },
  { id: 'indus', label: 'Indus' },
  { id: 'lac', label: 'Lac & mer' },
  { id: 'vue', label: 'Vue' },
];

export const HEURES = [
  { id: 'aube', label: 'Aube' },
  { id: 'golden', label: 'Golden hour' },
  { id: 'blue', label: 'Blue hour' },
  { id: 'nuit', label: 'Nuit' },
];

export const STATUTS = [
  { id: 'ok', label: 'Accessible' },
  { id: 'alerte', label: 'A vérifier' },
  { id: 'grille', label: 'Grillé' },
];

// Béziers par défaut
export const CENTRE_DEFAUT = [43.3242, 3.2158];
export const ZOOM_DEFAUT = 12;

// Renvoie le libellé d'un id dans une des listes ci-dessus
export const libelle = (liste, id) => liste.find((item) => item.id === id)?.label ?? id;

// Coordonnées au format HUD : 45.7629 N · 4.8337 E
export const formatCoords = (lat, lng) =>
  `${Math.abs(lat).toFixed(4)} ${lat >= 0 ? 'N' : 'S'} · ${Math.abs(lng).toFixed(4)} ${lng >= 0 ? 'E' : 'O'}`;

// Date courte : 12.10.2026
export const formatDate = (iso) => new Date(iso).toLocaleDateString('fr-FR').replaceAll('/', '.');

// Heure courte : 17:46
export const formatHeure = (iso) =>
  new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
