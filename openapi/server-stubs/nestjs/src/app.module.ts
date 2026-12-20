import { Module } from '@nestjs/common';
import { AuthController } from './controllers/auth.controller';
import { QuotesController } from './controllers/quotes.controller';
import { HealthController } from './controllers/health.controller';
import { IaController } from './controllers/ia.controller';
import { RootController } from './controllers/root.controller';
import { RiskScoringService } from './ia/risk-scoring.service';
import { PersonalizationService } from './ia/personalization.service';
import { TelemetryService } from './ia/telemetry.service';

@Module({
  imports: [],
  controllers: [RootController, AuthController, QuotesController, HealthController, IaController],
  providers: [RiskScoringService, PersonalizationService, TelemetryService],
})
export class AppModule {}
