import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth/auth.guard';
import { TokenService } from './auth/token.service';
import { UsersController } from './controllers/users.controller';
import { QuotesController } from './controllers/quotes.controller';
import { HealthController } from './controllers/health.controller';
import { IaController } from './controllers/ia.controller';
import { RootController } from './controllers/root.controller';
import { RiskScoringService } from './ia/risk-scoring.service';
import { PersonalizationService } from './ia/personalization.service';
import { TelemetryService } from './ia/telemetry.service';

@Module({
  imports: [],
  controllers: [RootController, UsersController, QuotesController, HealthController, IaController],
  providers: [TokenService, { provide: APP_GUARD, useClass: AuthGuard }, RiskScoringService, PersonalizationService, TelemetryService],
})
export class AppModule {}
