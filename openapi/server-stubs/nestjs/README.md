# Server stubs (NestJS)

Squelette de serveur issu de la spec OpenAPI, enrichi d'un module IA et objets connectés.

Fichiers :
- src/auth/ : vérification des jetons et accès par organisation (voir `docs/AUTHENTIFICATION.md`)
- src/controllers/users.controller.ts : utilisateur connecté (`GET users/me`)
- src/controllers/quotes.controller.ts : création de devis et devis instantané (`POST quotes/instant`)
- src/controllers/ia.controller.ts : score de risque, offre personnalisée, ingestion télémétrie IoT
- src/ia/ : services de scoring, de personnalisation et de télémétrie

Détail fonctionnel : `docs/IA-ASSURANCE.md` à la racine du dépôt.

Lancer en local :

```bash
npm install && npm run build && npm start
```

Lancer les tests : `npm test`
