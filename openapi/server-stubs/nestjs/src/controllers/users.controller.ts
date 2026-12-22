import { Controller, Get, Req } from '@nestjs/common';
import { AuthUser } from '../auth/token.service';

@Controller('users')
export class UsersController {
  @Get('me')
  me(@Req() request: { user: AuthUser }) {
    return request.user;
  }
}
