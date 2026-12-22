"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuotesController = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const personalization_service_1 = require("../ia/personalization.service");
const risk_scoring_service_1 = require("../ia/risk-scoring.service");
const validation_1 = require("../ia/validation");
const QUOTE_VALIDITY_DAYS = 30;
// Borne la mémoire du cache d'idempotence (MVP sans base de données).
const MAX_IDEMPOTENCY_ENTRIES = 1000;
let QuotesController = class QuotesController {
    constructor(scoring, personalization) {
        this.scoring = scoring;
        this.personalization = personalization;
        // Devis instantanés déjà émis, indexés par clé d'idempotence (mémoire, MVP).
        this.instantByKey = new Map();
    }
    create(orgId, body) {
        // TODO: persister le devis. Les champs système passent après le corps
        // pour qu'un client ne puisse pas imposer id, statut ou organisation.
        return { ...(0, validation_1.parseObjectBody)(body), id: (0, crypto_1.randomUUID)(), organization_id: orgId, status: 'draft' };
    }
    // INSTANTANÉITÉ : devis calculé en une seule requête à partir du profil
    // et des données connectées, sans intervention manuelle.
    instant(orgId, rawBody, idempotencyKey) {
        const cacheKey = idempotencyKey ? JSON.stringify([orgId, idempotencyKey]) : undefined;
        if (cacheKey && this.instantByKey.has(cacheKey))
            return this.instantByKey.get(cacheKey);
        const started = process.hrtime.bigint();
        const body = (0, validation_1.parseObjectBody)(rawBody);
        const line = (0, validation_1.parseProductLine)(body.product_line);
        const profile = (0, validation_1.parseProfile)(body.profile);
        const risk = this.scoring.assess(line, profile, (0, validation_1.parseTelemetry)(body.telemetry));
        const offer = this.personalization.buildOffer(line, profile, risk);
        const selected = Array.isArray(body.selected_options)
            ? body.selected_options.filter((c) => typeof c === 'string')
            : [];
        const options = offer.recommended_options.filter((o) => selected.includes(o.code));
        const unknownOptions = selected.filter((c) => !offer.recommended_options.some((o) => o.code === c));
        const monthly = offer.base_monthly_premium_xof + options.reduce((s, o) => s + o.monthly_premium_xof, 0);
        const validUntil = new Date(Date.now() + QUOTE_VALIDITY_DAYS * 86400000);
        const quote = {
            id: (0, crypto_1.randomUUID)(),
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
                if (oldest !== undefined)
                    this.instantByKey.delete(oldest);
            }
            this.instantByKey.set(cacheKey, quote);
        }
        return quote;
    }
};
exports.QuotesController = QuotesController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Param)('orgId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], QuotesController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('instant'),
    __param(0, (0, common_1.Param)('orgId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('idempotency-key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], QuotesController.prototype, "instant", null);
exports.QuotesController = QuotesController = __decorate([
    (0, common_1.Controller)('organizations/:orgId/quotes'),
    __metadata("design:paramtypes", [risk_scoring_service_1.RiskScoringService,
        personalization_service_1.PersonalizationService])
], QuotesController);
//# sourceMappingURL=quotes.controller.js.map