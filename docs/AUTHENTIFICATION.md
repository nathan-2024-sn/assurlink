# Authentification

L'API ne reçoit aucun mot de passe. Supabase Auth, le fournisseur retenu, gère les comptes, la double authentification et le renouvellement des jetons. L'API vérifie chaque jeton avec les clés publiques du fournisseur.

## Règles

- Routes publiques : `/` et `/api/v1/health`. Toutes les autres exigent `Authorization: Bearer <jeton>`.
- `401` : jeton absent, falsifié, expiré, ou émis pour une autre API.
- `403` : l'utilisateur n'appartient pas à l'organisation de l'URL.
- `503` : authentification non configurée, ou fournisseur injoignable. L'API ne reste jamais ouverte par défaut.
- `GET /api/v1/users/me` renvoie l'utilisateur et ses organisations.

L'ancienne route `POST /auth/login` est supprimée : elle acceptait n'importe quel mot de passe.

## Variables

La vérification suit le standard OpenID Connect. Auth0 reste utilisable en changeant ces variables.

| Variable | Supabase Auth (retenu) | Auth0 |
| --- | --- | --- |
| `AUTH_ISSUER` | `https://qgduokwiqipobyuusfgr.supabase.co/auth/v1` | `https://VOTRE-DOMAINE.eu.auth0.com/` (avec la barre finale) |
| `AUTH_AUDIENCE` | `authenticated` | Identifiant de l'API créée dans Auth0 |
| `AUTH_ORG_CLAIM` | `app_metadata.org_id` | `org_id` (Auth0 Organizations) |
| `AUTH_JWKS_URI` | Laisser vide | Laisser vide |

Sur Vercel, ajoutez ces variables dans Settings, Environment Variables, puis redéployez. Sur Render, `render.yaml` les contient déjà.

La valeur du claim doit être identique au `{orgId}` des URL. Le claim contient un texte ou une liste.

- Auth0 : l'API doit signer en RS256.
- Supabase : le projet « assurlink » signe en ES256, une clé asymétrique acceptée par l'API. N'utilisez jamais `user_metadata` pour l'organisation, car l'utilisateur peut le modifier.

## Rattacher un utilisateur à une organisation

Un compte sans organisation reçoit `403` sur toutes les routes d'organisation. Dans l'éditeur SQL de Supabase :

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"org_id": "ID-ORGANISATION"}'
where email = 'personne@exemple.sn';
```

L'utilisateur se reconnecte ensuite pour obtenir un jeton à jour.

## Limites

- Aucun rôle pour l'instant. Tout membre d'une organisation accède à toutes ses routes (backlog B2).
- Un jeton reste valable jusqu'à son expiration, même après le retrait d'un accès. Choisissez une durée courte.
- L'écran de connexion et l'activation de la double authentification restent à faire côté fournisseur et interface.
