# API du Port de plaisance de Russell

Application web de la capitainerie du port de plaisance de Russell : une **API REST privée** et une **interface simple** pour gérer les catways (petits appontements pour amarrer un bateau), les réservations et les comptes utilisateurs.

## Liens

| | |
|---|---|
| Application en ligne | https://port-russell-wnoo.onrender.com |
| Documentation de l'API | https://port-russell-wnoo.onrender.com/api-docs |
| Dépôt GitHub | https://github.com/Light1937/API-Russel |

Les identifiants du compte de test permettant d'accéder au tableau de bord sont fournis avec le livrable.

> L'application est hébergée sur l'offre gratuite de Render : après une période d'inactivité, le premier chargement peut prendre jusqu'à une minute.

## Technologies

- **Node.js** et **Express 5** (squelette généré avec express-generator)
- **MongoDB Atlas** et **Mongoose**
- **EJS** pour les pages
- **JWT** (jsonwebtoken) stocké dans un cookie `httpOnly` pour l'authentification
- **bcryptjs** pour le chiffrement des mots de passe
- **Swagger UI** pour la documentation de l'API

## Fonctionnalités

### Pages

| Page | Contenu |
|---|---|
| `/` | Présentation, formulaire de connexion, lien vers la documentation |
| `/dashboard` | Menu, nom et email de l'utilisateur connecté, date du jour, réservations en cours |
| `/dashboard/catways` | Liste, création, modification de l'état et suppression des catways |
| `/dashboard/reservations` | Liste (avec statut terminée / en cours / à venir), création, modification et suppression des réservations |
| `/dashboard/users` | Liste, création, modification et suppression des utilisateurs |
| `/api-docs` | Documentation interactive de l'API |

Les pages du tableau de bord sont réservées aux utilisateurs connectés : sans connexion, on est renvoyé vers l'accueil.

### Routes de l'API

Toutes les routes, sauf `/login` et `/logout`, nécessitent d'être connecté (cookie `token` ou en-tête `Authorization: Bearer <token>`).

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/login` | Connexion |
| GET | `/logout` | Déconnexion |
| GET | `/catways` | Lister les catways |
| GET | `/catways/:id` | Détails d'un catway (`id` = numéro du catway) |
| POST | `/catways` | Créer un catway |
| PUT | `/catways/:id` | Modifier l'état d'un catway |
| DELETE | `/catways/:id` | Supprimer un catway et ses réservations |
| GET | `/catways/:id/reservations` | Lister les réservations d'un catway |
| GET | `/catways/:id/reservations/:idReservation` | Détails d'une réservation |
| POST | `/catways/:id/reservations` | Créer une réservation |
| PUT | `/catways/:id/reservations` | Modifier une réservation (`idReservation` dans le body) |
| PUT | `/catways/:id/reservations/:idReservation` | Modifier une réservation (identifiant dans l'URL) |
| DELETE | `/catways/:id/reservations/:idReservation` | Supprimer une réservation |
| GET | `/users` | Lister les utilisateurs |
| GET | `/users/:email` | Détails d'un utilisateur |
| POST | `/users` | Créer un utilisateur |
| PUT | `/users/:email` | Modifier un utilisateur |
| DELETE | `/users/:email` | Supprimer un utilisateur |

Le détail de chaque route (paramètres, corps de requête, réponses) est disponible sur `/api-docs`.

**Écarts de l'énoncé pris en compte :**
- l'énoncé écrit certaines routes avec `/catway` au singulier : les deux formes `/catway` et `/catways` fonctionnent ;
- la route `PUT /catways/:id/reservations` de l'énoncé ne contient pas l'identifiant de la réservation : il est accepté dans le body (`idReservation`), et la forme `PUT /catways/:id/reservations/:idReservation` est aussi disponible.

### Règles de contrôle des données

**Catways**
- numéro obligatoire, entier, supérieur à 0 et **unique** ;
- type obligatoire : uniquement `long` ou `short` ;
- état obligatoire ;
- après création, seul l'état est modifiable (le numéro et le type ne le sont pas) ;
- supprimer un catway supprime aussi ses réservations.

**Réservations**
- client, bateau, date de début et date de fin obligatoires ;
- le catway doit exister ;
- les dates doivent être valides et la date de fin doit être **après** la date de début ;
- **pas de chevauchement** : un catway ne peut pas être réservé deux fois sur la même période ;
- une réservation n'est accessible que par son propre catway.

**Utilisateurs**
- nom d'utilisateur d'au moins 3 caractères ;
- email au bon format et **unique** ;
- mot de passe d'au moins 8 caractères, **chiffré** avec bcrypt et jamais renvoyé par l'API ;
- un utilisateur ne peut pas supprimer son propre compte.

## Installation en local

Prérequis : Node.js 20 ou plus récent, et une base MongoDB (par exemple un cluster gratuit MongoDB Atlas).

1. Cloner le dépôt et installer les dépendances :
   ```bash
   git clone https://github.com/Light1937/API-Russel.git
   cd API-Russel
   npm install
   ```
2. Créer un fichier `.env` à la racine, sur le modèle de `.env.example` :
   ```
   MONGO_URI=mongodb+srv://utilisateur:motdepasse@cluster0.xxxxx.mongodb.net/port-russell?retryWrites=true&w=majority
   JWT_SECRET=une_longue_phrase_secrete
   ```
3. Importer les données fournies (`catways.json` et `reservations.json`) dans la base `port-russell`, par exemple avec MongoDB Compass (**Add data → Import JSON or CSV file**), dans les collections `catways` et `reservations`.
   Les dates des réservations sont importées sous forme de texte : les convertir en dates depuis le shell intégré de Compass :
   ```js
   use port-russell
   db.reservations.updateMany({}, [{ $set: { startDate: { $toDate: "$startDate" }, endDate: { $toDate: "$endDate" } } }])
   ```
4. Créer un premier utilisateur dans la collection `users`, avec un mot de passe chiffré :
   ```bash
   node -e "console.log(require('bcryptjs').hashSync('VotreMotDePasse', 10))"
   ```
   puis insérer dans Compass le document `{ "username": "admin", "email": "admin@exemple.fr", "password": "<résultat de la commande>" }`.
5. Lancer l'application :
   ```bash
   npm run dev
   ```
   L'application est disponible sur http://localhost:3000.

## Scripts

| Commande | Rôle |
|---|---|
| `npm start` | Lance le serveur (production) |
| `npm run dev` | Lance le serveur avec nodemon (redémarrage automatique) |

## Structure du projet

```
├── app.js                 Configuration d'Express, routes, documentation, erreurs
├── bin/www                Démarrage du serveur HTTP
├── docs/openapi.json      Documentation de l'API (OpenAPI 3)
├── middlewares/auth.js    Vérification du jeton de connexion
├── models/                Modèles Mongoose : Catway, Reservation, User
├── routes/
│   ├── auth.js            POST /login, GET /logout
│   ├── catways.js         Routes des catways
│   ├── reservations.js    Routes des réservations (sous-ressource des catways)
│   ├── users.js           Routes des utilisateurs
│   └── index.js           Pages : accueil, tableau de bord, pages CRUD
├── views/                 Pages EJS
└── public/                CSS et JavaScript du navigateur
```

## Déploiement

L'application est déployée sur **Render** (Web Service) :
- commande de build : `npm install`
- commande de démarrage : `npm start`
- variables d'environnement : `MONGO_URI`, `JWT_SECRET` et `NODE_ENV=production`

La base de données est hébergée sur **MongoDB Atlas**, avec l'accès réseau ouvert (`0.0.0.0/0`) pour autoriser le serveur Render.
