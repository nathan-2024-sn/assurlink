import { Controller, Get } from '@nestjs/common';

// Page d'accueil de l'API : évite une 404 sur l'URL de base et liste les routes.
@Controller()
export class RootController {
  @Get()
  index() {
    return {
      name: 'AssurLink Sénégal API',
      version: '1.1.0',
      health: '/api/v1/health',
      routes: [
        'POST /api/v1/auth/login',
        'POST /api/v1/organizations/{orgId}/quotes',
        'POST /api/v1/organizations/{orgId}/quotes/instant',
        'POST /api/v1/organizations/{orgId}/ia/risk-assessments',
        'POST /api/v1/organizations/{orgId}/ia/personalized-offers',
        'POST /api/v1/organizations/{orgId}/ia/telemetry/events',
        'GET /api/v1/organizations/{orgId}/ia/telemetry/customers/{customerId}/summary',
      ],
    };
  }
}
