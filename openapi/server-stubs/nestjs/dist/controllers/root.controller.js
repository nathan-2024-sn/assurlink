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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RootController = void 0;
const common_1 = require("@nestjs/common");
const public_decorator_1 = require("../auth/public.decorator");
// Page d'accueil de l'API : évite une 404 sur l'URL de base et liste les routes.
let RootController = class RootController {
    index() {
        return {
            name: 'AssurLink Sénégal API',
            version: '1.1.0',
            health: '/api/v1/health',
            routes: [
                'GET /api/v1/users/me',
                'POST /api/v1/organizations/{orgId}/quotes',
                'POST /api/v1/organizations/{orgId}/quotes/instant',
                'POST /api/v1/organizations/{orgId}/ia/risk-assessments',
                'POST /api/v1/organizations/{orgId}/ia/personalized-offers',
                'POST /api/v1/organizations/{orgId}/ia/telemetry/events',
                'GET /api/v1/organizations/{orgId}/ia/telemetry/customers/{customerId}/summary',
            ],
        };
    }
};
exports.RootController = RootController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RootController.prototype, "index", null);
exports.RootController = RootController = __decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Controller)()
], RootController);
//# sourceMappingURL=root.controller.js.map