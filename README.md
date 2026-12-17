# Mini Paris

Mini Paris est un jeu de rencontres multijoueur qui se passe dans un vrai quartier de Paris, dessiné comme une affiche de voyage. On crée son avatar et on choisit ses centres d'intérêt, sans photo. On est ensuite associée à un autre joueur et le rendez-vous a lieu dans un lieu de la carte : un restaurant, un court de tennis ou une librairie-café.

Projet Angular + TypeScript réalisé en équipe, en Scrum, sur 3 sprints de 2 semaines.

## Sommaire

1. [Manuel d'utilisation](#manuel-dutilisation)
2. [Gestion de projet](#gestion-de-projet)
3. [Équipe et rôles Scrum](#équipe-et-rôles-scrum)
4. [Technologies](#technologies)
5. [Direction artistique](#direction-artistique)
6. [Licences des graphismes](#licences-des-graphismes)
7. [Organisation Git : branches et Pull Requests](#organisation-git--branches-et-pull-requests)
8. [Comptes-rendus et rétrospectives](#comptes-rendus-et-rétrospectives)

## Manuel d'utilisation

### Installation

Prérequis : [Node.js](https://nodejs.org) 22.22.3+ ou 24.15+ (exigé par Angular 22), et Git. Avec nvm : `nvm use` (version fixée dans `.nvmrc`).

```bash
git clone https://github.com/koki-pickles/mini_paris.git
cd mini_paris
npm install
```

### Lancer le jeu

```bash
npm start        # lance ng serve, puis ouvrir http://localhost:4200
```

Pour jouer à deux sur le même ordinateur, ouvrez deux onglets sur http://localhost:4200 et choisissez un pseudo différent dans chacun.

### Jouer entre deux ordinateurs (facultatif)

Sans configuration, le jeu tourne en mode local, entre onglets du même navigateur. Pour jouer à plusieurs ordinateurs, il faut un projet Supabase gratuit :

1. Créer un projet sur [supabase.com](https://supabase.com).
2. Dans *Project Settings → API*, copier l'URL du projet et la clé *anon* (publique).
3. À la racine du dépôt, copier `.env.example` en `.env` et y coller ces deux valeurs.
4. Relancer `npm start`.

Le fichier `.env` n'est jamais envoyé sur GitHub. À chaque `npm start`, `npm run build` ou `npm test`, le script `scripts/set-env.mjs` écrit `src/environments/environment.ts` à partir de `.env` (ce fichier est lui aussi ignoré par Git). Aucune table n'est nécessaire : le jeu utilise seulement les canaux *Broadcast* de Supabase Realtime.

### Lancer les tests

```bash
npx playwright install chromium   # une seule fois : navigateur pour les tests (Phaser a besoin d'un vrai canvas)
npm test           # tests unitaires en continu
npm run test:ci    # tests unitaires, une seule exécution
```

### Comment jouer

1. **Accueil** : entrez un pseudo de 3 à 15 caractères et choisissez une tenue.
2. **Centres d'intérêt** : choisissez exactement 3 intérêts.
3. **Carte** : promenez-vous dans la rue et croisez les autres joueurs.
4. **Match** : le jeu vous associe au joueur avec qui vous avez le plus d'intérêts en commun. Un cœur apparaît à côté de son pseudo.
5. **Rendez-vous** : retrouvez-vous tous les deux à la porte du restaurant pour commencer le rendez-vous.

| Touche | Action |
| --- | --- |
| Flèches ou Z Q S D | Se déplacer |
| E | Interagir, s'asseoir (sprint 2) |
| Clic sur la carte | Marcher jusqu'à cet endroit (sprint 2) |

## Gestion de projet

- **Tableau de suivi des sprints (GitHub Projects)** : https://github.com/users/koki-pickles/projects/3
- **Sprints (jalons)** : https://github.com/koki-pickles/mini_paris/milestones
- **Product Backlog (tickets)** : https://github.com/koki-pickles/mini_paris/issues

Chaque ticket est une user story `USxx` avec ses critères d'acceptation, ses tests unitaires, sa Product Owner, sa taille et sa priorité (MoSCoW).

| Sprint | Dates | Objectif |
| --- | --- | --- |
| Sprint 1 : MVP | 10 → 23 décembre | Deux joueuses se voient bouger dans une rue de Paris, sont associées et entrent ensemble au restaurant. Pseudo seulement, en local. |
| Sprint 2 : toutes les fonctionnalités | 24 décembre → 6 janvier | Quartier complet, 3 lieux, garde-robe, discussion et rendez-vous jouable du début à la fin. |
| Sprint 3 : qualité et démo | 7 → 20 janvier | Tests, corrections, finitions, README et démonstration finale le 21 janvier. |

Colonnes du tableau : Backlog, To do, In progress, In review, Done.

**Définition de terminé** : critères d'acceptation vérifiés par la Product Owner de la story, tests unitaires qui passent, Pull Request relue et fusionnée, aucune erreur dans la console, ticket dans Done.

## Équipe et rôles Scrum

| Membre | Rôle Scrum | Partie (Product Owner des stories) |
| --- | --- | --- |
| TAJINA Kenza | Développeuse | Avatar et tenues |
| BENDEBBA Cyrine | Développeuse | Centres d'intérêt, matching, rendez-vous |
| NJOKI Yvonne | Product Owner du produit, développeuse | Accueil et pseudo, carte, déplacement, multijoueur |


## Technologies

- **Angular 22** et **TypeScript** : application, écrans et services
- **Phaser 4** : moteur 2D du jeu (carte, déplacements, animations), dans un composant Angular
- **Tiled** : zones de collision, portes et points de départ de la carte
- **Supabase Realtime** : positions des joueurs en temps réel
- **Vitest** : tests unitaires

## Direction artistique

- **Décor** : illustration plate, style affiche de voyage. Façades haussmanniennes, toits bleu marine, Tour Eiffel, Seine et bouquinistes.
- **Personnages** : pixel art doux, couleurs pastel avec un contour foncé, environ 1,5 fois plus grands que la taille de base. Les sprites restent nets quand ils sont agrandis.
- **Repères** : le pseudo de chaque joueur est affiché dans une étiquette bleu marine, et un cœur rouge apparaît à côté du match.
- **Interface** : même style plat que le décor, avec des aplats crème et bleu marine, des accents rouges et des capitales espacées comme sur les enseignes.
- **Palette commune** : crème `#F3E9D2`, bleu marine `#1F3A5F`, rouge `#C8423B`, bleu-vert `#3E8E8A`, jaune `#E9B949`, vert `#5B8C4A`. Elle est définie une seule fois dans `src/app/theme/palette.ts` (nuances claires et foncées calculées à partir de ces couleurs) et utilisée partout : en CSS via les variables `--color-*`, et dans Phaser. Pour changer de palette, il suffit de modifier ce fichier.

## Licences des graphismes

| Élément | Dossier | Source | Licence |
| --- | --- | --- | --- |
| Décor de la rue Cler | `src/app/game/rue-cler.scene.ts` | Dessiné par l'équipe (illustration générée par le code à partir de la palette) | CC0 1.0 |
| Plan de la rue Cler (rues, collisions, porte du restaurant) | `public/maps/rue-cler.json` | Tracé simplifié par l'équipe d'après [OpenStreetMap](https://www.openstreetmap.org/copyright) | ODbL 1.0 — © OpenStreetMap contributors |
| Avatars et tenues (pixel art doux) | `public/assets/sprites` | Dessinés par l'équipe avec `tools/generate_avatars.py` | CC0 1.0 |

Toute image ajoutée qui vient d'ailleurs doit être libre de droits et inscrite dans ce tableau.

### Crédits

- Données cartographiques : © OpenStreetMap contributors, sous licence [ODbL](https://www.openstreetmap.org/copyright). Le tracé de la rue Cler (forme de la rue, rues transversales, emplacement des commerces) s'appuie sur OpenStreetMap.

## Organisation Git : branches et Pull Requests

- `main` : version stable, mise à jour **uniquement à la fin de chaque sprint**. Protégée.
- `develop` : branche d'intégration du sprint en cours (branche par défaut du dépôt). Protégée.
- Une branche par user story, créée depuis `develop` : `feature/us01`, `feature/us02`, etc.
- On ne pousse jamais directement sur `main` ni sur `develop` : tout passe par une **Pull Request** relue et approuvée par une autre membre.
- Chaque Pull Request de user story vise `develop` et cite son ticket (par exemple `Closes #3`).
- Les tests doivent passer avant la fusion (`npm run test:ci`).

```bash
git checkout develop && git pull
git checkout -b feature/us13
# ... travail, commits ...
git push -u origin feature/us13
# puis ouvrir la Pull Request feature/us13 → develop sur GitHub
```

### Fin de sprint

1. Vérifier que `develop` est stable (tests au vert, démo OK).
2. Ouvrir une Pull Request `develop` → `main`, relue et approuvée.
3. Après la fusion, taguer la version :

```bash
git checkout main && git pull
git tag sprint-1 && git push origin sprint-1
```

### Rétrospectives de sprint

#### Rétrospective du sprint 1 (à remplir le 23/12)
- Ce qui a bien marché :
- Ce qui n'a pas marché :
- Ce qu'on change au sprint 2 :
- Stories terminées / prévues :

#### Rétrospective du sprint 2 (à remplir le 06/01)
- Ce qui a bien marché :
- Ce qui n'a pas marché :
- Ce qu'on change au sprint 3 :
- Stories terminées / prévues :

#### Rétrospective du sprint 3 (à remplir le 20/01)
- Ce qui a bien marché :
- Ce qui n'a pas marché :
- Bilan du projet :
- Stories terminées / prévues :
