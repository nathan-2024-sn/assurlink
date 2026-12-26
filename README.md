feature/pilot-mvp

Branche de travail pour le MVP du pilote.

# Déploiement

Le service NestJS est situé dans `openapi/server-stubs/nestjs`.

## Déploiement Render

- Le fichier `render.yaml` configure un service `assurlink-server` en mode Docker.
- Render utilisera `openapi/server-stubs/nestjs/Dockerfile` pour construire l'image.
- Render fournit le port via la variable `PORT`. Le serveur l'utilise (3000 par défaut en local).
- Le déploiement automatique est activé pour la branche `main`.

## Workflow GitHub Actions

- `.github/workflows/deploy-nestjs.yml` construit l'application et pousse une image Docker vers GitHub Container Registry (`ghcr.io`).
- Le service Docker est prêt à être déployé sur Render ou tout autre runtime Docker.

## Déploiement gratuit

API en ligne : https://assurlink-api.vercel.app (projet Vercel `assurlink-api`, équipe nathan-2024-sns-projects). Santé : https://assurlink-api.vercel.app/api/v1/health

Le projet Vercel est relié à ce dépôt GitHub (dossier racine `openapi/server-stubs/nestjs`). Chaque push crée un déploiement de prévisualisation. Un push sur `main` met à jour la production. Pour déployer à la main, lancez `vercel deploy --prod` depuis la racine du dépôt.

### Option 1 : Vercel (offre Hobby gratuite, usage non commercial)

1. Ouvrez vercel.com, puis Add New, Project.
2. Importez le dépôt `nathan-2024-sn/assurlink`.
3. Root Directory : `openapi/server-stubs/nestjs`. Framework : NestJS. Install Command : `npm ci`.
4. Cliquez sur Deploy. L'API répond sur `https://<projet>.vercel.app/api/v1/health`.

Limite : sur Vercel, chaque requête peut tourner sur une instance différente. La télémétrie et le cache d'idempotence, gardés en mémoire, ne sont donc pas partagés entre requêtes.

### Option 2 : Render (offre Free)

1. Ouvrez dashboard.render.com, puis New, Blueprint.
2. Choisissez le dépôt `nathan-2024-sn/assurlink`. Render lit `render.yaml`.
3. Validez. Le service s'endort après 15 minutes sans trafic et met environ une minute à se réveiller.

## Authentification

L'API exige un jeton sur toutes les routes métier. Sans `AUTH_ISSUER` ni `AUTH_AUDIENCE`, ces routes répondent 503. Configuration : `docs/AUTHENTIFICATION.md`.
