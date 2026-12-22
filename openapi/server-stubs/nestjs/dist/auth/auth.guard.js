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
exports.AuthGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const public_decorator_1 = require("./public.decorator");
const token_service_1 = require("./token.service");
// Garde globale : jeton obligatoire, et accès limité aux organisations de l'utilisateur.
let AuthGuard = class AuthGuard {
    constructor(reflector, tokens) {
        this.reflector = reflector;
        this.tokens = tokens;
    }
    async canActivate(context) {
        if (this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC, [context.getHandler(), context.getClass()]))
            return true;
        const request = context.switchToHttp().getRequest();
        const token = /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? '')?.[1];
        if (!token)
            throw new common_1.UnauthorizedException('Jeton manquant (en-tête Authorization: Bearer)');
        const user = await this.tokens.verify(token);
        const orgId = request.params.orgId;
        if (orgId !== undefined && !user.organizations.includes(orgId)) {
            throw new common_1.ForbiddenException("Vous n'avez pas accès à cette organisation");
        }
        request.user = user;
        return true;
    }
};
exports.AuthGuard = AuthGuard;
exports.AuthGuard = AuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        token_service_1.TokenService])
], AuthGuard);
//# sourceMappingURL=auth.guard.js.map