# RestoFinder

Trouvez les restaurants référencés dans OpenStreetMap, dans n'importe quelle ville du monde.

**Stack** : React 18 · TypeScript · Tailwind CSS · Vite · Leaflet · Nominatim · Overpass API

## Fonctionnalités (v1)

- Recherche de ville avec suggestions
- Liste des restaurants et de la restauration rapide de la zone
- Carte interactive synchronisée avec la liste
- Fiche détaillée : photo, cuisine, adresse, horaires, téléphone, site web, itinéraire
- « Non renseigné » pour toute information absente : aucune donnée n'est inventée
- Gestion des erreurs avec bouton « Réessayer »
- Interface adaptée au téléphone, à la tablette et à l'ordinateur

---

## 1. Prérequis

- **Node.js 20 LTS** ou plus récent (vérifier avec `node -v`)
- **Git** (vérifier avec `git --version`)
- Un **compte GitHub** (gratuit)
- Un **compte Vercel** (gratuit, créé avec son compte GitHub)

## 2. Installation locale

```bash
git clone https://github.com/VOTRE-PSEUDO/restofinder.git
cd restofinder
npm ci
npm run dev
```

Ouvrir ensuite http://localhost:5173

- `npm ci` installe les versions exactes décrites dans `package-lock.json`. Préférer cette commande à `npm install`.
- Pour tester sur téléphone (même Wi-Fi) : `npm run dev -- --host`, puis ouvrir l'adresse « Network » affichée dans le terminal.
- Si le projet vient d'une archive ZIP et non d'un clone Git, remplacer `npm ci` par `npm install`.

## 3. Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérifie les types TypeScript et génère le dossier `dist/` |
| `npm run preview` | Prévisualise le build de production |
| `npm run typecheck` | Vérifie les types seulement |

## 4. Configuration

Aucune clé API n'est nécessaire. Les paramètres optionnels se définissent dans un fichier `.env.local` (copié depuis `.env.example`), ou dans Vercel (Settings → Environment Variables) :

| Variable | Rôle | Valeur par défaut |
| --- | --- | --- |
| `VITE_NOMINATIM_URL` | Service de recherche de villes | nominatim.openstreetmap.org |
| `VITE_OVERPASS_URLS` | Serveurs Overpass, séparés par des virgules | overpass-api.de et overpass.kumi.systems |
| `VITE_TILE_URL` | Fond de carte | Tuiles OpenStreetMap |

## 5. Sécurité : ne jamais publier de clé ou de mot de passe

- Les fichiers `.env`, `.env.local` et tout fichier contenant un secret sont exclus de Git par le `.gitignore`. Le fichier `.env.example` ne contient que des exemples publics.
- Aucun secret ne doit figurer dans le code, dans `src/config.ts` ni dans ce README.
- **Attention** : toute variable commençant par `VITE_` est intégrée au JavaScript envoyé aux visiteurs. Elle est donc publique. Ne jamais y placer une clé API privée ni un mot de passe.
- Avant chaque envoi sur GitHub, vérifier que `git status` ne liste aucun fichier `.env*`.
- Si un secret a été publié par erreur : le **révoquer immédiatement** auprès du service concerné, puis en créer un nouveau. Supprimer le fichier ne suffit pas, car le secret reste dans l'historique Git.
- Sur les dépôts publics, GitHub analyse les fichiers à la recherche de clés connues (secret scanning).

## 6. Mettre le projet sur GitHub

**Étape 1 : créer le dépôt**

1. Se connecter sur github.com, puis cliquer sur **+ → New repository**.
2. Nom : `restofinder`. Visibilité : **Private** (recommandé pendant le développement).
3. **Ne rien cocher** (ni README, ni .gitignore, ni licence) : le projet contient déjà ces fichiers.
4. Cliquer sur **Create repository**. La page affiche ensuite l'adresse du dépôt.

**Étape 2 : configurer Git (une seule fois sur l'ordinateur)**

```bash
git config --global user.name "Votre Nom"
git config --global user.email "votre-email@exemple.com"
```

Utiliser l'adresse e-mail rattachée à votre compte GitHub.

**Étape 3 : envoyer le projet**

```bash
cd restofinder
git init -b main
git add .
git status
git commit -m "Version 1 de RestoFinder"
git remote add origin https://github.com/VOTRE-PSEUDO/restofinder.git
git push -u origin main
```

Vérifier la sortie de `git status` avant le commit : aucun `.env*`, `node_modules/` ni `dist/` ne doit apparaître. Si `git init -b main` échoue sur une ancienne version de Git, utiliser `git init` puis `git branch -M main`.

**Étape 4 : s'authentifier auprès de GitHub**

GitHub n'accepte plus le mot de passe du compte pour Git. Choisir une méthode :

- **GitHub CLI** (le plus simple) : installer `gh`, puis lancer `gh auth login` et suivre les instructions.
- **GitHub Desktop** : application graphique qui gère la connexion et les envois.
- **Jeton d'accès personnel** : GitHub → Settings → Developer settings → Personal access tokens. Le jeton remplace le mot de passe. Ne jamais le copier dans le projet.

## 7. Déployer sur Vercel

**Étape 1 : créer le compte**

Aller sur vercel.com, cliquer sur **Sign Up**, puis sur **Continue with GitHub**.

**Étape 2 : importer le projet**

Cliquer sur **Add New… → Project**, repérer `restofinder` dans la liste, puis cliquer sur **Import**.

Si le dépôt n'apparaît pas, cliquer sur **Adjust GitHub App Permissions** et autoriser Vercel à accéder à ce dépôt.

**Étape 3 : vérifier la configuration**

Vercel la détecte automatiquement grâce au fichier `vercel.json` :

- Framework Preset : **Vite**
- Root Directory : `./`
- Install Command : `npm ci`
- Build Command : `npm run build`
- Output Directory : `dist`
- Environment Variables : aucune n'est obligatoire

**Étape 4 : déployer**

Cliquer sur **Deploy**. En une à deux minutes, le site est en ligne à une adresse du type `restofinder-xxxx.vercel.app`.

**Étape 5 : adresse personnalisée (facultatif)**

Dans le projet Vercel : Settings → General pour renommer le projet, ou Settings → Domains pour ajouter votre propre domaine.

**Étape 6 : tester**

Ouvrir l'adresse sur téléphone et sur ordinateur : recherche de ville, liste, carte, fiche restaurant.

## 8. Déploiement automatique

Une fois le dépôt relié, Vercel surveille GitHub :

| Action sur GitHub | Résultat sur Vercel |
| --- | --- |
| Envoi (push) sur `main` | Mise à jour du site en production |
| Envoi sur une autre branche, ou Pull Request | Adresse de prévisualisation distincte, sans modifier le site en ligne |
| Échec du build | Le site précédent reste en ligne ; l'erreur est visible dans l'onglet **Deployments** |

Pour publier une modification :

```bash
git add .
git commit -m "Description de la modification"
git push
```

## 9. Forfait gratuit Vercel (Hobby)

- Le plan **Hobby est gratuit**, mais réservé à un **usage personnel et non commercial**. Une application qui génère des revenus, affiche de la publicité ou sert une activité professionnelle doit passer au plan **Pro** (payant, avec un crédit d'usage mensuel inclus).
- Les quotas (bande passante, temps de build, fonctions, etc.) sont détaillés sur vercel.com/docs/limits et peuvent évoluer.
- Si un quota est dépassé, la fonctionnalité concernée peut être suspendue jusqu'à 30 jours. Surveiller l'usage dans le tableau de bord Vercel.

## 10. Usage des services externes

- **Nominatim** (recherche de villes) : 1 requête par seconde au maximum. L'application attend 400 ms après la saisie et met les résultats en cache.
- **Overpass** (restaurants) : service public partagé. Les résultats sont mis en cache 30 minutes et la zone analysée est limitée.
- **Tuiles OpenStreetMap** : non prévues pour un trafic intensif. Pour une vraie audience, utiliser un fournisseur (MapTiler, Stadia Maps) via `VITE_TILE_URL`.
- **Attribution** : « © OpenStreetMap contributeurs » est affiché sur la carte et doit le rester.

## 11. Dépannage

| Problème | Solution |
| --- | --- |
| Le build échoue sur Vercel | Lancer `npm run build` en local. Vérifier que `package-lock.json` est bien présent dans le dépôt. |
| Page blanche | Ouvrir la console du navigateur (F12) pour lire l'erreur. |
| « Impossible de joindre les serveurs OpenStreetMap » | Vérifier la connexion. Le service public est peut-être temporairement indisponible : réessayer. |
| « Trop de requêtes » | Patienter quelques secondes avant de relancer la recherche. |
| Une ville n'affiche aucun restaurant | Les données viennent d'OpenStreetMap. Une ville peu renseignée peut n'avoir aucun restaurant référencé. |

## 12. Architecture

```
restofinder/
├── public/              Icône et manifeste (installation sur l'écran d'accueil)
├── src/
│   ├── components/      Recherche, liste, carte, fiche
│   ├── hooks/           Chargement des villes et des restaurants
│   ├── services/        Nominatim, Overpass, transformation des données OSM
│   ├── types/           Types TypeScript
│   ├── utils/           Cache mémoire, formatage
│   ├── config.ts        Paramètres : URLs, délais, cache, taille de page
│   ├── App.tsx          Assemblage de l'interface
│   └── main.tsx         Point d'entrée
├── .gitignore           Fichiers exclus de Git (dépendances, build, secrets)
├── .gitattributes       Fins de ligne uniformes
├── .env.example         Modèle de configuration (sans secret)
├── vercel.json          Commandes de build et en-têtes de sécurité pour Vercel
└── package-lock.json    Versions exactes des dépendances
```

Les composants ne contactent jamais les API directement : ils passent par les hooks, qui utilisent les services. Ajouter une fonctionnalité (géolocalisation, favoris, filtres) ne touche donc qu'une couche à la fois.

## 13. Feuille de route

- **v2** : filtres par spécialité (tacos, kebab, pizza, burger, sushi…), filtre « ouvert maintenant », favoris, géolocalisation, itinéraire intégré
