# Lancer et déboguer

## Installation

```bash
npm install
npm run server   # terminal 1, http://localhost:3001
npm run dev      # terminal 2, http://localhost:5173
```

Node.js 20.19+ ou 22.12+ est requis par Vite 8.

## Problèmes courants

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Pastille « Hors ligne » dans la barre | serveur non lancé | `npm run server` |
| `EADDRINUSE :3001` | un ancien serveur tourne encore | fermer l'autre terminal, ou `PORT=3002 npm run server` et `VITE_SERVER_URL=http://localhost:3002` |
| Le téléphone n'ouvre pas l'app | Vite n'écoute que sur `localhost` | `npm run dev -- --host`, puis ouvrir `http://<ip-du-mac>:5173` ; `socket.js` vise alors la même IP sur le port 3001 |
| Carte grise sans fond | tuiles OSM bloquées par le réseau | tester sur un autre réseau |
| Photo hachurée | fichier absent de `public/spots/` ou URL cassée | vérifier le nom exact du fichier |
| Les spots supprimés reviennent | ancien `db.json` | arrêter le serveur, supprimer `server/data/db.json` |
| Annonce d'arrivée en double | `StrictMode` en dev | déjà filtré par `doitAnnoncer()` côté serveur |

## Outils

- `npm run lint` : oxlint avec la règle `react/rules-of-hooks`.
- Extension Redux DevTools : le store est créé avec `configureStore`, les DevTools sont actifs en dev.
- `http://localhost:3001` dans le navigateur affiche « Serveur Bitume en ligne · N spots ».
