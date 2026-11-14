# Contribuer à Bitume

Merci de prendre le temps de contribuer. Ce guide explique comment proposer une modification proprement.

## Avant de commencer

- Pour un bug ou une idée, ouvrez d'abord une [issue](https://github.com/withRen/bitume/issues/new/choose) avec le bon modèle.
- Pour une modification importante, attendez un retour sur l'issue avant de coder.
- Lisez la [documentation technique](docs/) pour comprendre l'architecture.

## Installation

```bash
git clone https://github.com/<votre-compte>/bitume.git
cd bitume
npm install
npm run server   # terminal 1
npm run dev      # terminal 2
```

## Branches

`main` est toujours stable et déployable. Travaillez sur une branche nommée selon le type de changement :

| Préfixe | Usage | Exemple |
| --- | --- | --- |
| `feat/` | nouvelle fonctionnalité | `feat/filtre-heure` |
| `fix/` | correction de bug | `fix/chat-double-message` |
| `docs/` | documentation | `docs/wiki-serveur` |
| `refactor/` | réécriture sans changement de comportement | `refactor/spot-form` |
| `style/` | CSS, mise en forme | `style/garage-mobile` |
| `chore/` | outillage, dépendances, CI | `chore/maj-vite` |

## Messages de commit

Le projet suit [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/) :

```
<type>(<portée optionnelle>): <description à l'impératif, en minuscules>

[corps optionnel : le pourquoi du changement]

[pied optionnel : BREAKING CHANGE: ..., Closes #12]
```

Types acceptés : `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
Portées courantes : `carte`, `spot`, `garage`, `chat`, `server`, `store`, `ui`, `branding`.

Exemples :

```
feat(carte): ajouter le filtre par heure de shooting
fix(chat): éviter l'annonce d'arrivée en double en mode StrictMode
docs(wiki): décrire les événements Socket.io
chore(deps): mettre à jour react-leaflet en 5.0.1
```

Un commit = un changement logique. Pas de « wip » ni de « fix » seul sur `main`.

## Style de code

Le code suit les conventions des TD du cours R505 :

- React 19 en **JavaScript** (pas de TypeScript), composants fonctionnels et hooks.
- Un composant par fichier dans `src/components/` ou `src/pages/`, nom en PascalCase.
- Etat partagé dans Redux Toolkit (`src/features/`), état local avec `useState`.
- Gestionnaires d'événements préfixés `handle` (`handleSubmit`, `handleGeolocate`).
- CSS pur dans `src/App.css` et `src/index.css`, en utilisant les variables de la charte. Pas de framework CSS.
- Noms et commentaires en français, courts, qui expliquent le pourquoi.
- **Aucun emoji** dans le code, l'interface ou les messages de commit.
- Respecter la charte : un seul accent (`--sodium`), pas d'effet néon ni de glow.

Avant de pousser :

```bash
npm run lint
npm run build
```

## Pull requests

1. Forkez le dépôt et créez votre branche depuis `main`.
2. Faites des commits atomiques au format Conventional Commits.
3. Vérifiez que `npm run lint` et `npm run build` passent (la CI les relance).
4. Ouvrez la PR en remplissant le modèle, avec une capture si l'interface change.
5. Liez l'issue concernée (`Closes #12`).

Les PR sont fusionnées en **squash merge** : le titre de la PR devient le message du commit, il doit donc lui aussi suivre Conventional Commits.

## Assets de marque

Le logo, la charte et les photos ne sont pas sous licence MIT (voir [ASSETS-LICENSE.md](ASSETS-LICENSE.md)). Ne les modifiez pas dans une PR sans en avoir parlé dans une issue.
