import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC } from './public.decorator';
import { TokenService } from './token.service';

// Garde globale : jeton obligatoire, et accès limité aux organisations de l'utilisateur.
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()])) return true;

    const request = context.switchToHttp().getRequest();
    const token = /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? '')?.[1];
    if (!token) throw new UnauthorizedException('Jeton manquant (en-tête Authorization: Bearer)');

    const user = await this.tokens.verify(token);
    const orgId = request.params.orgId;
    if (orgId !== undefined && !user.organizations.includes(orgId)) {
      throw new ForbiddenException("Vous n'avez pas accès à cette organisation");
    }
    request.user = user;
    return true;
  }
}
