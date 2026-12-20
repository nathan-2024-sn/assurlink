import { BadRequestException, Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { PersonalizationService } from '../ia/personalization.service';
import { RiskScoringService } from '../ia/risk-scoring.service';
import { MAX_EVENTS_PER_BATCH, TelemetryService } from '../ia/telemetry.service';
import { parseObjectBody, parseProductLine, parseProfile, parseTelemetry } from '../ia/validation';

@Controller('organizations/:orgId/ia')
export class IaController {
  constructor(
    private readonly scoring: RiskScoringService,
    private readonly personalization: PersonalizationService,
    private readonly telemetry: TelemetryService,
  ) {}

  // PRÉVENTIF : score de risque explicable et recommandations de prévention.
  @Post('risk-assessments')
  @HttpCode(200)
  assessRisk(@Body() rawBody: unknown) {
    const body = parseObjectBody(rawBody);
    return this.scoring.assess(
      parseProductLine(body.product_line),
      parseProfile(body.profile),
      parseTelemetry(body.telemetry),
    );
  }

  // PERSONNALISATION : offre et options adaptées au profil de l'assuré.
  @Post('personalized-offers')
  @HttpCode(200)
  personalize(@Body() rawBody: unknown) {
    const body = parseObjectBody(rawBody);
    const line = parseProductLine(body.product_line);
    const profile = parseProfile(body.profile);
    const risk = this.scoring.assess(line, profile, parseTelemetry(body.telemetry));
    return { ...this.personalization.buildOffer(line, profile, risk), risk_class: risk.risk_class };
  }

  // HAUT DÉBIT : ingestion par lots des événements des objets connectés.
  @Post('telemetry/events')
  @HttpCode(202)
  ingest(@Param('orgId') orgId: string, @Body() rawBody: unknown) {
    const events = parseObjectBody(rawBody).events;
    if (!Array.isArray(events) || events.length === 0) {
      throw new BadRequestException('events doit être un tableau non vide');
    }
    if (events.length > MAX_EVENTS_PER_BATCH) {
      throw new BadRequestException(`${MAX_EVENTS_PER_BATCH} événements maximum par lot`);
    }
    return this.telemetry.ingest(orgId, events);
  }

  @Get('telemetry/customers/:customerId/summary')
  telemetrySummary(@Param('orgId') orgId: string, @Param('customerId') customerId: string) {
    return this.telemetry.summary(orgId, customerId);
  }
}
