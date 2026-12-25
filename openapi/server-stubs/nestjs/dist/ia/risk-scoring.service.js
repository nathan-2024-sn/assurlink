"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RiskScoringService = void 0;
const common_1 = require("@nestjs/common");
// Opportunité « PRÉVENTIF » : collecte et analyse de données plus exhaustives
// sur les assurés, pour une meilleure sélection et une tarification plus juste.
//
// Les règles ci-dessous forment un barème de démonstration, explicable facteur
// par facteur. Elles doivent être remplacées par un modèle calibré sur les
// données réelles du portefeuille avant toute mise en production.
let RiskScoringService = class RiskScoringService {
    assess(productLine, profile, telemetry = {}) {
        const factors = [];
        const recommendations = [];
        const sources = ['profil_declaratif'];
        const add = (code, label, impact) => {
            if (impact !== 0)
                factors.push({ code, label, impact });
        };
        // Facteurs communs
        const claims = profile.claims_last_3_years ?? 0;
        add('historique_sinistres', `${claims} sinistre(s) sur 3 ans`, Math.min(claims * 8, 24));
        if (productLine === 'auto') {
            if (profile.age < 25)
                add('age_jeune_conducteur', 'Conducteur de moins de 25 ans', 12);
            if (profile.age > 70)
                add('age_senior', 'Conducteur de plus de 70 ans', 6);
            if (this.hasAny(telemetry, ['km_per_month', 'harsh_braking_per_100km', 'speeding_ratio', 'night_driving_ratio'])) {
                sources.push('telematique_auto');
            }
            const km = telemetry.km_per_month;
            if (km !== undefined)
                add('kilometrage', `${km} km par mois`, km > 2000 ? 8 : km < 500 ? -5 : 0);
            const braking = telemetry.harsh_braking_per_100km;
            if (braking !== undefined) {
                add('freinages_brusques', `${braking} freinages brusques / 100 km`, braking > 3 ? 10 : braking < 1 ? -6 : 0);
                if (braking > 3)
                    recommendations.push('Anticiper les freinages : garder une distance de sécurité plus grande.');
            }
            const speeding = telemetry.speeding_ratio;
            if (speeding !== undefined) {
                add('exces_vitesse', `${Math.round(speeding * 100)} % du temps au-dessus de la limite`, speeding > 0.1 ? 12 : speeding < 0.02 ? -6 : 0);
                if (speeding > 0.1)
                    recommendations.push('Réduire les excès de vitesse : activer les alertes de vitesse du boîtier.');
            }
            const night = telemetry.night_driving_ratio;
            if (night !== undefined && night > 0.3) {
                add('conduite_nocturne', `${Math.round(night * 100)} % de conduite de nuit`, 6);
                recommendations.push('Limiter les trajets de nuit, en particulier sur les routes nationales.');
            }
        }
        if (productLine === 'sante') {
            if (profile.age >= 50)
                add('age', 'Assuré de 50 ans ou plus', profile.age >= 65 ? 15 : 8);
            if (this.hasAny(telemetry, ['avg_daily_steps', 'avg_sleep_hours']))
                sources.push('objet_connecte_sante');
            const steps = telemetry.avg_daily_steps;
            if (steps !== undefined) {
                add('activite_physique', `${steps} pas par jour en moyenne`, steps >= 8000 ? -8 : steps < 3000 ? 8 : 0);
                if (steps < 3000)
                    recommendations.push('Viser au moins 6 000 pas par jour : marche de 30 minutes quotidienne.');
            }
            const sleep = telemetry.avg_sleep_hours;
            if (sleep !== undefined && sleep < 6) {
                add('sommeil', `${sleep} h de sommeil par nuit`, 5);
                recommendations.push('Allonger le temps de sommeil vers 7 heures par nuit.');
            }
            recommendations.push('Programmer un bilan de santé annuel pris en charge par le contrat.');
        }
        if (productLine === 'habitation') {
            if (this.hasAny(telemetry, ['smoke_detector', 'water_leak_sensor', 'alarm_system']))
                sources.push('capteurs_habitation');
            if (telemetry.smoke_detector)
                add('detecteur_fumee', 'Détecteur de fumée connecté', -6);
            else
                recommendations.push('Installer un détecteur de fumée connecté.');
            if (telemetry.water_leak_sensor)
                add('capteur_fuite', "Capteur de fuite d'eau", -4);
            else
                recommendations.push("Installer un capteur de fuite d'eau près du chauffe-eau.");
            if (telemetry.alarm_system)
                add('alarme', 'Système d’alarme', -8);
        }
        if (claims > 0)
            recommendations.push('Échanger avec un conseiller prévention pour analyser les sinistres passés.');
        const raw = 40 + factors.reduce((sum, f) => sum + f.impact, 0);
        const score = Math.max(0, Math.min(100, raw));
        const risk_class = score < 30 ? 'A' : score < 50 ? 'B' : score < 70 ? 'C' : 'D';
        // Coefficient borné entre 0,80 et 1,40 autour d'un score neutre de 40.
        const pricing_coefficient = Math.round(Math.max(0.8, Math.min(1.4, 1 + (score - 40) / 100)) * 100) / 100;
        return {
            product_line: productLine,
            score,
            risk_class,
            pricing_coefficient,
            factors,
            prevention_recommendations: recommendations,
            data_sources: sources,
        };
    }
    hasAny(t, keys) {
        return keys.some((k) => t[k] !== undefined);
    }
};
exports.RiskScoringService = RiskScoringService;
exports.RiskScoringService = RiskScoringService = __decorate([
    (0, common_1.Injectable)()
], RiskScoringService);
//# sourceMappingURL=risk-scoring.service.js.map