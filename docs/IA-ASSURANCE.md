# Module IA et objets connectés

Source : présentation « Business Digital, Les assurances et l'intelligence artificielle » (devoir noté 1, PSEJ 2021, IoT).
La diapositive 2 liste quatre opportunités de l'IA pour les assureurs. Chacune devient une fonction de l'API.

| Opportunité (diapositive 2) | Ce que dit la présentation | Endpoint AssurLink |
|---|---|---|
| Personnalisation | Contrats personnalisés pour tout type d'assuré, offres de services sur mesure | `POST /organizations/{orgId}/ia/personalized-offers` |
| Préventif | Collecte et analyse de données plus exhaustives sur les assurés, meilleure sélection, tarification et souscription plus justes | `POST /organizations/{orgId}/ia/risk-assessments` |
| Haut débit | Titre seul, sans détail | `POST /organizations/{orgId}/ia/telemetry/events` et `GET .../telemetry/customers/{customerId}/summary` |
| Instantanéité | Titre seul, sans détail | `POST /organizations/{orgId}/quotes/instant` |

La diapositive 3 est vide. Les choix pour « haut débit » et « instantanéité » sont donc des interprétations techniques :
ingestion de flux IoT volumineux et devis calculé en une seule requête.

## Branches couvertes

- auto : boîtier télématique (kilométrage, freinages brusques, excès de vitesse, conduite de nuit)
- santé : objet connecté (pas par jour, heures de sommeil)
- habitation : capteurs (détecteur de fumée, fuite d'eau, alarme)

## Fonctionnement du score

- Score de départ : 40 sur 100.
- Chaque facteur ajoute ou retire des points. La réponse liste chaque facteur et son impact.
- Classes : A (moins de 30), B (30 à 49), C (50 à 69), D (70 et plus).
- Coefficient tarifaire : 1 + (score - 40) / 100, borné entre 0,80 et 1,40.
- Prime mensuelle = prime de base de la branche x coefficient, plus les options choisies.

## Limites à connaître

- Les primes de base (auto 25 000 XOF, santé 15 000 XOF, habitation 8 000 XOF) et les points de chaque facteur sont des valeurs de démonstration. Remplacez-les par le barème validé et un modèle calibré sur les données du portefeuille (backlog K5).
- La télémétrie et les devis instantanés sont stockés en mémoire. Un redémarrage les efface.
- La collecte de données IoT exige le consentement de l'assuré et le respect de la loi n° 2008-12 sur les données personnelles (CDP).

## Exemple

```bash
curl -X POST http://localhost:3000/api/v1/organizations/org1/quotes/instant \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -H 'Idempotency-Key: 123' \
  -d '{"product_line":"auto","profile":{"age":23},"telemetry":{"speeding_ratio":0.15},"selected_options":["assistance_0km"]}'
```
