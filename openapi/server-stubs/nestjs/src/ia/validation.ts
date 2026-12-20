import { BadRequestException } from '@nestjs/common';
import { InsuredProfile, ProductLine, TelemetrySummary } from './ia.types';

const PRODUCT_LINES: ProductLine[] = ['auto', 'sante', 'habitation'];

export function parseProductLine(value: unknown): ProductLine {
  if (typeof value !== 'string' || !PRODUCT_LINES.includes(value as ProductLine)) {
    throw new BadRequestException(`product_line doit valoir : ${PRODUCT_LINES.join(', ')}`);
  }
  return value as ProductLine;
}

export function parseProfile(value: unknown): InsuredProfile {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new BadRequestException('profile est obligatoire');
  }
  const p = value as InsuredProfile;
  if (!isFiniteNumber(p.age) || p.age < 0 || p.age > 120) {
    throw new BadRequestException('profile.age doit être un nombre entre 0 et 120');
  }
  for (const k of ['dependents', 'claims_last_3_years', 'monthly_income_xof'] as const) {
    if (p[k] !== undefined && (!isFiniteNumber(p[k]) || (p[k] as number) < 0)) {
      throw new BadRequestException(`profile.${k} doit être un nombre positif`);
    }
  }
  return p;
}

export function parseTelemetry(value: unknown): TelemetrySummary {
  if (value === undefined || value === null) return {};
  if (typeof value !== 'object' || Array.isArray(value)) {
    throw new BadRequestException('telemetry doit être un objet');
  }
  const t = value as TelemetrySummary;
  for (const k of ['km_per_month', 'harsh_braking_per_100km', 'avg_daily_steps', 'avg_sleep_hours'] as const) {
    const v = t[k];
    if (v !== undefined && (!isFiniteNumber(v) || v < 0)) {
      throw new BadRequestException(`telemetry.${k} doit être un nombre positif`);
    }
  }
  for (const k of ['speeding_ratio', 'night_driving_ratio'] as const) {
    const v = t[k];
    if (v !== undefined && (!isFiniteNumber(v) || v < 0 || v > 1)) {
      throw new BadRequestException(`telemetry.${k} doit être compris entre 0 et 1`);
    }
  }
  for (const k of ['smoke_detector', 'water_leak_sensor', 'alarm_system'] as const) {
    if (t[k] !== undefined && typeof t[k] !== 'boolean') {
      throw new BadRequestException(`telemetry.${k} doit être true ou false`);
    }
  }
  return t;
}

export function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function parseObjectBody(body: unknown): Record<string, any> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Le corps de la requête doit être un objet JSON');
  }
  return body as Record<string, any>;
}
