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
exports.IaController = void 0;
const common_1 = require("@nestjs/common");
const personalization_service_1 = require("../ia/personalization.service");
const risk_scoring_service_1 = require("../ia/risk-scoring.service");
const telemetry_service_1 = require("../ia/telemetry.service");
const validation_1 = require("../ia/validation");
let IaController = class IaController {
    constructor(scoring, personalization, telemetry) {
        this.scoring = scoring;
        this.personalization = personalization;
        this.telemetry = telemetry;
    }
    // PRÉVENTIF : score de risque explicable et recommandations de prévention.
    assessRisk(rawBody) {
        const body = (0, validation_1.parseObjectBody)(rawBody);
        return this.scoring.assess((0, validation_1.parseProductLine)(body.product_line), (0, validation_1.parseProfile)(body.profile), (0, validation_1.parseTelemetry)(body.telemetry));
    }
    // PERSONNALISATION : offre et options adaptées au profil de l'assuré.
    personalize(rawBody) {
        const body = (0, validation_1.parseObjectBody)(rawBody);
        const line = (0, validation_1.parseProductLine)(body.product_line);
        const profile = (0, validation_1.parseProfile)(body.profile);
        const risk = this.scoring.assess(line, profile, (0, validation_1.parseTelemetry)(body.telemetry));
        return { ...this.personalization.buildOffer(line, profile, risk), risk_class: risk.risk_class };
    }
    // HAUT DÉBIT : ingestion par lots des événements des objets connectés.
    ingest(orgId, rawBody) {
        const events = (0, validation_1.parseObjectBody)(rawBody).events;
        if (!Array.isArray(events) || events.length === 0) {
            throw new common_1.BadRequestException('events doit être un tableau non vide');
        }
        if (events.length > telemetry_service_1.MAX_EVENTS_PER_BATCH) {
            throw new common_1.BadRequestException(`${telemetry_service_1.MAX_EVENTS_PER_BATCH} événements maximum par lot`);
        }
        return this.telemetry.ingest(orgId, events);
    }
    telemetrySummary(orgId, customerId) {
        return this.telemetry.summary(orgId, customerId);
    }
};
exports.IaController = IaController;
__decorate([
    (0, common_1.Post)('risk-assessments'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], IaController.prototype, "assessRisk", null);
__decorate([
    (0, common_1.Post)('personalized-offers'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], IaController.prototype, "personalize", null);
__decorate([
    (0, common_1.Post)('telemetry/events'),
    (0, common_1.HttpCode)(202),
    __param(0, (0, common_1.Param)('orgId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], IaController.prototype, "ingest", null);
__decorate([
    (0, common_1.Get)('telemetry/customers/:customerId/summary'),
    __param(0, (0, common_1.Param)('orgId')),
    __param(1, (0, common_1.Param)('customerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], IaController.prototype, "telemetrySummary", null);
exports.IaController = IaController = __decorate([
    (0, common_1.Controller)('organizations/:orgId/ia'),
    __metadata("design:paramtypes", [risk_scoring_service_1.RiskScoringService,
        personalization_service_1.PersonalizationService,
        telemetry_service_1.TelemetryService])
], IaController);
//# sourceMappingURL=ia.controller.js.map