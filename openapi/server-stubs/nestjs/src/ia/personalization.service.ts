import { Injectable } from '@nestjs/common';
import { CoverageOption, InsuredProfile, PersonalizedOffer, ProductLine, RiskAssessment } from './ia.types';

// Primes de base mensuelles indicatives (XOF). Valeurs de démonstration à
// remplacer par le barème produit validé par l'assureur.
export const BASE_MONTHLY_PREMIUM_XOF: Record<ProductLine, number> = {
  auto: 25000,
  sante: 15000,
  habitation: 8000,
};

// Opportunité « PERSONNALISATION » : contrats personnalisés pour tout type
// d'assuré et offres de services sur mesure.
@Injectable()
export class PersonalizationService {
  buildOffer(productLine: ProductLine, profile: InsuredProfile, risk: RiskAssessment): PersonalizedOffer {
    const base = Math.round(BASE_MONTHLY_PREMIUM_XOF[productLine] * risk.pricing_coefficient);
    const options: CoverageOption[] = [];
    const services: string[] = [];
    const opt = (code: string, label: string, rate: number, reason: string) =>
      options.push({ code, label, monthly_premium_xof: Math.round(base * rate), reason });

    if (productLine === 'auto') {
      opt('assistance_0km', 'Assistance dépannage 0 km', 0.08, 'Incluse pour tout conducteur');
      if ((risk.factors.find((f) => f.code === 'kilometrage')?.impact ?? 0) > 0) {
        opt('vehicule_remplacement', 'Véhicule de remplacement', 0.12, 'Kilométrage élevé : dépendance forte au véhicule');
      }
      if (profile.age < 25) opt('protection_conducteur', 'Protection corporelle du conducteur', 0.1, 'Jeune conducteur');
      services.push('Tableau de bord de conduite dans l’application');
      if (risk.risk_class === 'A') services.push('Bonus éco-conduite reversé chaque trimestre');
    }

    if (productLine === 'sante') {
      if ((profile.dependents ?? 0) > 0) {
        opt('extension_famille', `Extension famille (${profile.dependents} ayant(s) droit)`, 0.35 * Math.min(profile.dependents ?? 0, 4), 'Ayants droit déclarés');
      }
      if (profile.age >= 50) opt('bilan_annuel', 'Bilan de santé annuel complet', 0.1, 'Assuré de 50 ans ou plus');
      opt('teleconsultation', 'Téléconsultation illimitée', 0.05, 'Accès rapide à un médecin');
      services.push('Rappels de prévention personnalisés');
    }

    if (productLine === 'habitation') {
      opt('responsabilite_civile', 'Responsabilité civile vie privée', 0.15, 'Couverture recommandée pour tout foyer');
      if ((profile.dependents ?? 0) > 2) opt('mobilier_etendu', 'Garantie mobilier étendue', 0.2, 'Foyer de plus de 3 personnes');
      services.push('Alerte en temps réel des capteurs connectés');
    }

    if (profile.monthly_income_xof !== undefined && profile.monthly_income_xof < 150000) {
      services.push('Paiement fractionné par mobile money sans frais');
    }

    return { product_line: productLine, base_monthly_premium_xof: base, recommended_options: options, services };
  }
}
