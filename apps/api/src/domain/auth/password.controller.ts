import { Controller, HttpCode, Patch, UseGuards } from '@nestjs/common'
import { ThrottlerGuard } from '@nestjs/throttler'

import { changePasswordSchema, type ChangePassword } from '@snowball/contracts'

import { ZodBody } from 'global/http/zod.pipe'
import { CurrentUser } from 'global/security/current-user.decorator'
import type { AuthenticatedUser } from 'global/security/session-authenticator'

import { SignInService } from './sign-in.service'

@Controller('me/password')
export class PasswordController {
  constructor(private readonly signIn: SignInService) {}

  @UseGuards(ThrottlerGuard)
  @Patch()
  @HttpCode(204)
  async change(
    @CurrentUser() user: AuthenticatedUser,
    @ZodBody(changePasswordSchema) body: ChangePassword,
  ) {
    await this.signIn.changePassword(user.userId, user.sessionId, body)
  }
}
