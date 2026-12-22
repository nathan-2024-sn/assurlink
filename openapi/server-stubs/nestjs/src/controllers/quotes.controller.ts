import { Controller, Post, Param, Body, Headers } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PersonalizationService } from '../ia/personalization.service';
import { RiskScoringService } from '../ia/risk-scoring.service';
import { parseObjectBody, parseProductLine, parseProfile, parseTelemetry } from '../ia/validation';

const QUOTE_VALIDITY_DAYS = 30;
// Borne la mémoire du cache d'idempotence (MVP sans base de données).
const MAX_IDEMPOTENCY_ENTRIES = 1000;

@Controller('organizations/:orgId/quotes')
export class QuotesController {
  // Devis instantanés déjà émis, indexés par clé d'idempotence (mémoire, MVP).
  private readonly instantByKey = new Map<string, unknown>();

  constructor(
    private readonly scoring: RiskScoringService,
    private readonly personalization: PersonalizationService,
  ) {}

  @Post()
  create(@Param('orgId') orgId: string, @Body() body: unknown) {
    // TODO: persister le devis. Les champs système passent après le corps
    // pour qu'un client ne puisse pas imposer id, statut ou organisation.
    return { ...parseObjectBody(body), id: randomUUID(), organization_id: orgId, status: 'draft' };
  }

  // INSTANTANÉITÉ : devis calculé en une seule requête à partir du profil
  // et des données connectées, sans intervention manuelle.
  @Post('instant')
  instant(@Param('orgId') orgId: string, @Body() rawBody: unknown, @Headers('idempotency-key') idempotencyKey?: string) {
    const cacheKey = idempotencyKey ? JSON.stringify([orgId, idempotencyKey]) : undefined;
    if (cacheKey && this.instantByKey.has(cacheKey)) return this.instantByKey.get(cacheKey);

    const started = process.hrtime.bigint();
    const body = parseObjectBody(rawBody);
    const line = parseProductLine(body.product_line);
    const profile = parseProfile(body.profile);
    const risk = this.scoring.assess(line, profile, parseTelemetry(body.telemetry));
    const offer = this.personalization.buildOffer(line, profile, risk);

    const selected: string[] = Array.isArray(body.selected_options)
      ? body.selected_options.filter((c: unknown): c is string => typeof c === 'string')
      : [];
    const options = offer.recommended_options.filter((o) => selected.includes(o.code));
    const unknownOptions = selected.filter((c) => !offer.recommended_options.some((o) => o.code === c));
    const monthly = offer.base_monthly_premium_xof + options.reduce((s, o) => s + o.monthly_premium_xof, 0);
    const validUntil = new Date(Date.now() + QUOTE_VALIDITY_DAYS * 86400000);

    const quote = {
      id: randomUUID(),
      organization_id: orgId,
      product_id: typeof body.product_id === 'string' ? body.product_id : line,
      customer_id: profile.customer_id ?? null,
      status: 'quoted',
      currency: 'XOF',
      monthly_premium_xof: monthly,
      premium_amount: monthly * 12,
      selected_options: options,
      unavailable_options: unknownOptions,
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
    if (cacheKey) {
      if (this.instantByKey.size >= MAX_IDEMPOTENCY_ENTRIES) {
        const oldest = this.instantByKey.keys().next().value;
        if (oldest !== undefined) this.instantByKey.delete(oldest);
      }
      this.instantByKey.set(cacheKey, quote);
    }
    return quote;
  }
}
