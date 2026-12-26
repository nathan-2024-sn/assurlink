import { Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { createRemoteJWKSet, errors, JWTPayload, jwtVerify } from 'jose';

export interface AuthUser {
  id: string;
  email: string | null;
  organizations: string[];
}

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
@Injectable()
export class TokenService {
  private readonly issuer = process.env.AUTH_ISSUER?.trim();
  private readonly audience = process.env.AUTH_AUDIENCE?.trim();
  private readonly orgClaim = process.env.AUTH_ORG_CLAIM?.trim() || 'org_id';
  private readonly keys = this.issuer
    ? createRemoteJWKSet(
        new URL(process.env.AUTH_JWKS_URI?.trim() || `${this.issuer.replace(/\/+$/, '')}/.well-known/jwks.json`),
      )
    : undefined;

  async verify(token: string): Promise<AuthUser> {
    // Sans configuration, l'API refuse l'accès au lieu de rester ouverte.
    if (!this.keys || !this.issuer || !this.audience) {
      throw new ServiceUnavailableException('Authentification non configurée (AUTH_ISSUER, AUTH_AUDIENCE)');
    }
    let payload: JWTPayload;
    try {
      ({ payload } = await jwtVerify(token, this.keys, {
        issuer: this.issuer,
        audience: this.audience,
        algorithms: ALGORITHMS,
        requiredClaims: ['sub', 'exp'],
      }));
    } catch (err) {
      if (err instanceof errors.JOSEError && TOKEN_ERROR_CODES.has(err.code)) {
        throw new UnauthorizedException('Jeton invalide ou expiré');
      }
      throw new ServiceUnavailableException("Service d'authentification injoignable");
    }
    return {
      id: payload.sub as string,
      email: typeof payload.email === 'string' ? payload.email : null,
      organizations: readOrganizations(payload, this.orgClaim),
    };
  }
}

// Le claim est lu par son nom exact (« https://assurlink.sn/orgs »),
// sinon comme un chemin (« app_metadata.org_id »).
export function readOrganizations(payload: Record<string, unknown>, claim: string): string[] {
  const value = Object.prototype.hasOwnProperty.call(payload, claim)
    ? payload[claim]
    : claim.split('.').reduce<unknown>(
        (o, k) =>
          o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k)
            ? (o as Record<string, unknown>)[k]
            : undefined,
        payload,
      );
  return (Array.isArray(value) ? value : [value]).filter((v): v is string => typeof v === 'string' && v !== '');
}
