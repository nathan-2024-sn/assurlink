"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const auth_guard_1 = require("./auth/auth.guard");
const token_service_1 = require("./auth/token.service");
const users_controller_1 = require("./controllers/users.controller");
const quotes_controller_1 = require("./controllers/quotes.controller");
const health_controller_1 = require("./controllers/health.controller");
const ia_controller_1 = require("./controllers/ia.controller");
const root_controller_1 = require("./controllers/root.controller");
const risk_scoring_service_1 = require("./ia/risk-scoring.service");
const personalization_service_1 = require("./ia/personalization.service");
const telemetry_service_1 = require("./ia/telemetry.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [],
        controllers: [root_controller_1.RootController, users_controller_1.UsersController, quotes_controller_1.QuotesController, health_controller_1.HealthController, ia_controller_1.IaController],
        providers: [token_service_1.TokenService, { provide: core_1.APP_GUARD, useClass: auth_guard_1.AuthGuard }, risk_scoring_service_1.RiskScoringService, personalization_service_1.PersonalizationService, telemetry_service_1.TelemetryService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map