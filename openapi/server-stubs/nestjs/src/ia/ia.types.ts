// Types partagés du module IA.
// Source fonctionnelle : présentation « Les assurances et l'intelligence artificielle »
// (Business Digital, devoir noté 1). Quatre opportunités : personnalisation,
// préventif, haut débit, instantanéité.

export type ProductLine = 'auto' | 'sante' | 'habitation';

export interface InsuredProfile {
  customer_id?: string;
  age: number;
  region?: string;
  occupation?: string;
  dependents?: number;
  claims_last_3_years?: number;
  monthly_income_xof?: number;
}

// Données issues d'objets connectés (IoT). Toutes optionnelles.
export interface TelemetrySummary {
  // Auto : boîtier télématique
  km_per_month?: number;
  harsh_braking_per_100km?: number;
  speeding_ratio?: number; // part du temps au-dessus de la limite, entre 0 et 1
  night_driving_ratio?: number; // entre 0 et 1
  // Santé : montre ou bracelet connecté
  avg_daily_steps?: number;
  avg_sleep_hours?: number;
  // Habitation : capteurs
  smoke_detector?: boolean;
  water_leak_sensor?: boolean;
  alarm_system?: boolean;
}

export interface RiskFactor {
  code: string;
  label: string;
  impact: number; // points ajoutés (+) ou retirés (-) au score
}

export interface RiskAssessment {
  product_line: ProductLine;
  score: number; // 0 (risque faible) à 100 (risque élevé)
  risk_class: 'A' | 'B' | 'C' | 'D';
  pricing_coefficient: number; // multiplicateur appliqué à la prime de base
  factors: RiskFactor[];
  prevention_recommendations: string[];
  data_sources: string[];
}

export interface CoverageOption {
  code: string;
  label: string;
  monthly_premium_xof: number;
  reason: string;
}

export interface PersonalizedOffer {
  product_line: ProductLine;
  base_monthly_premium_xof: number;
  recommended_options: CoverageOption[];
  services: string[];
}

export interface TelemetryEvent {
  device_id: string;
  customer_id: string;
  type: string; // ex. "harsh_braking", "speed", "steps", "water_leak"
  value?: number;
  timestamp: string; // ISO 8601
}
