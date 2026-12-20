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
  if (!value || typeof value !== 'object') throw new BadRequestException('profile est obligatoire');
  const p = value as InsuredProfile;
  if (typeof p.age !== 'number' || p.age < 0 || p.age > 120) {
    throw new BadRequestException('profile.age doit être un nombre entre 0 et 120');
  }
  for (const k of ['dependents', 'claims_last_3_years', 'monthly_income_xof'] as const) {
    if (p[k] !== undefined && (typeof p[k] !== 'number' || (p[k] as number) < 0)) {
      throw new BadRequestException(`profile.${k} doit être un nombre positif`);
    }
  }
  return p;
}

export function parseTelemetry(value: unknown): TelemetrySummary {
  if (value === undefined || value === null) return {};
  if (typeof value !== 'object') throw new BadRequestException('telemetry doit être un objet');
  const t = value as TelemetrySummary;
  for (const k of ['speeding_ratio', 'night_driving_ratio'] as const) {
    const v = t[k];
    if (v !== undefined && (typeof v !== 'number' || v < 0 || v > 1)) {
      throw new BadRequestException(`telemetry.${k} doit être compris entre 0 et 1`);
    }
  }
  return t;
}
