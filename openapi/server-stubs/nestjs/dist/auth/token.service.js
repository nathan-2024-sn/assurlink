"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
exports.readOrganizations = readOrganizations;
const common_1 = require("@nestjs/common");
const jose_1 = require("jose");
// Signatures asymétriques seulement : l'API ne détient aucun secret.
const ALGORITHMS = ['RS256', 'PS256', 'ES256', 'EdDSA'];
// Erreurs dues au jeton lui-même. Toute autre erreur vient du fournisseur (clés injoignables).
const TOKEN_ERROR_CODES = new Set([
    'ERR_JWT_CLAIM_VALIDATION_FAILED',
    'ERR_JWT_EXPIRED',
    'ERR_JWT_INVALID',
    'ERR_JWS_INVALID',
    'ERR_JWS_SIGNATURE_VERIFICATION_FAILED',
    'ERR_JWKS_NO_MATCHING_KEY',
    'ERR_JWKS_MULTIPLE_MATCHING_KEYS',
    'ERR_JOSE_ALG_NOT_ALLOWED',
    'ERR_JOSE_NOT_SUPPORTED',
]);
// Vérifie les jetons émis par un fournisseur OpenID Connect (Auth0, Supabase Auth, etc.).
let TokenService = class TokenService {
    constructor() {
        this.issuer = process.env.AUTH_ISSUER?.trim();
        this.audience = process.env.AUTH_AUDIENCE?.trim();
        this.orgClaim = process.env.AUTH_ORG_CLAIM?.trim() || 'org_id';
        this.keys = this.issuer
            ? (0, jose_1.createRemoteJWKSet)(new URL(process.env.AUTH_JWKS_URI?.trim() || `${this.issuer.replace(/\/+$/, '')}/.well-known/jwks.json`))
            : undefined;
    }
    async verify(token) {
        // Sans configuration, l'API refuse l'accès au lieu de rester ouverte.
        if (!this.keys || !this.issuer || !this.audience) {
            throw new common_1.ServiceUnavailableException('Authentification non configurée (AUTH_ISSUER, AUTH_AUDIENCE)');
        }
        let payload;
        try {
            ({ payload } = await (0, jose_1.jwtVerify)(token, this.keys, {
                issuer: this.issuer,
                audience: this.audience,
                algorithms: ALGORITHMS,
                requiredClaims: ['sub', 'exp'],
            }));
        }
        catch (err) {
            if (err instanceof jose_1.errors.JOSEError && TOKEN_ERROR_CODES.has(err.code)) {
                throw new common_1.UnauthorizedException('Jeton invalide ou expiré');
            }
            throw new common_1.ServiceUnavailableException("Service d'authentification injoignable");
        }
        return {
            id: payload.sub,
            email: typeof payload.email === 'string' ? payload.email : null,
            organizations: readOrganizations(payload, this.orgClaim),
        };
    }
};
exports.TokenService = TokenService;
exports.TokenService = TokenService = __decorate([
    (0, common_1.Injectable)()
], TokenService);
// Le claim est lu par son nom exact (« https://assurlink.sn/orgs »),
// sinon comme un chemin (« app_metadata.org_id »).
function readOrganizations(payload, claim) {
    const value = Object.prototype.hasOwnProperty.call(payload, claim)
        ? payload[claim]
        : claim.split('.').reduce((o, k) => o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k)
            ? o[k]
            : undefined, payload);
    return (Array.isArray(value) ? value : [value]).filter((v) => typeof v === 'string' && v !== '');
}
//# sourceMappingURL=token.service.js.map