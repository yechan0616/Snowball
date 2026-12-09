import { Controller, Delete, Get, Header, HttpCode, Inject, Patch, Res } from '@nestjs/common'
import type { Response } from 'express'

import { updateMeSchema, type Me, type UpdateMe } from '@snowball/contracts'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { ZodBody } from 'global/http/zod.pipe'
import { clearSessionCookie } from 'global/security/cookies'
import { CurrentUser } from 'global/security/current-user.decorator'
import type { AuthenticatedUser } from 'global/security/session-authenticator'

import { UserService } from './user.service'

@Controller('me')
export class UserController {
  constructor(
    private readonly users: UserService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  me(@CurrentUser() user: AuthenticatedUser): Promise<Me> {
    return this.users.getMe(user.userId)
  }

  @Patch()
  @Header('Cache-Control', 'no-store')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @ZodBody(updateMeSchema) body: UpdateMe,
  ): Promise<Me> {
    return this.users.updateName(user.userId, body.name)
  }

  @Delete()
  @HttpCode(204)
  async delete(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.users.delete(user.userId)
    clearSessionCookie(response, { secure: this.config.session.cookieSecure })
  }
}
