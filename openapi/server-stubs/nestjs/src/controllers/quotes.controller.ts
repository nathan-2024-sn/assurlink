import { Controller, Post, Param, Body, Headers } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PersonalizationService } from '../ia/personalization.service';
import { RiskScoringService } from '../ia/risk-scoring.service';
import { parseProductLine, parseProfile, parseTelemetry } from '../ia/validation';

const QUOTE_VALIDITY_DAYS = 30;

@Controller('organizations/:orgId/quotes')
export class QuotesController {
  // Devis instantanés déjà émis, indexés par clé d'idempotence (mémoire, MVP).
  private readonly instantByKey = new Map<string, unknown>();

  constructor(
    private readonly scoring: RiskScoringService,
    private readonly personalization: PersonalizationService,
  ) {}

  @Post()
  create(@Param('orgId') orgId: string, @Body() body: any, @Headers('Idempotency-Key') idempotencyKey: string) {
    // TODO: implement quote creation
    return { id: 'quote-uuid', status: 'draft', ...body };
  }

  // INSTANTANÉITÉ : devis calculé en une seule requête à partir du profil
  // et des données connectées, sans intervention manuelle.
  @Post('instant')
  instant(@Param('orgId') orgId: string, @Body() body: any, @Headers('Idempotency-Key') idempotencyKey?: string) {
    const cacheKey = idempotencyKey ? `${orgId}:${idempotencyKey}` : undefined;
    if (cacheKey && this.instantByKey.has(cacheKey)) return this.instantByKey.get(cacheKey);

    const started = process.hrtime.bigint();
    const line = parseProductLine(body?.product_line);
    const profile = parseProfile(body?.profile);
    const risk = this.scoring.assess(line, profile, parseTelemetry(body?.telemetry));
    const offer = this.personalization.buildOffer(line, profile, risk);

    const selected: string[] = Array.isArray(body?.selected_options) ? body.selected_options : [];
    const options = offer.recommended_options.filter((o) => selected.includes(o.code));
    const monthly = offer.base_monthly_premium_xof + options.reduce((s, o) => s + o.monthly_premium_xof, 0);
    const validUntil = new Date(Date.now() + QUOTE_VALIDITY_DAYS * 86400000);

    const quote = {
      id: randomUUID(),
      organization_id: orgId,
      product_id: body?.product_id ?? line,
      customer_id: profile.customer_id ?? null,
      status: 'quoted',
      currency: 'XOF',
      monthly_premium_xof: monthly,
      premium_amount: monthly * 12,
      selected_options: options,
      available_options: offer.recommended_options,
      services: offer.services,
      risk: {
        score: risk.score,
        risk_class: risk.risk_class,
        pricing_coefficient: risk.pricing_coefficient,
        factors: risk.factors,
      },
      prevention_recommendations: risk.prevention_recommendations,
      valid_until: validUntil.toISOString(),
      processing_time_ms: Number(process.hrtime.bigint() - started) / 1e6,
    };
    if (cacheKey) this.instantByKey.set(cacheKey, quote);
    return quote;
  }
}
