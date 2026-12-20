import { BadRequestException, Body, Controller, HttpCode, Post } from '@nestjs/common';

@Controller('auth')
export class AuthController {
  @Post('login')
  @HttpCode(200)
  login(@Body() body: any) {
    if (!body || typeof body.username !== 'string' || typeof body.password !== 'string' || !body.username || !body.password) {
      throw new BadRequestException('username et password sont obligatoires');
    }
    // TODO: vérifier les identifiants avec Auth0. Ce stub n'émet aucun jeton.
    return { mfa_required: false };
  }
}
