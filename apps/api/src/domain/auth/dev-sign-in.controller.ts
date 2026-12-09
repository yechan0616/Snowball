import {
  Controller,
  Header,
  HttpCode,
  Inject,
  NotFoundException,
  Post,
  Req,
  Res,
} from '@nestjs/common'
import type { Response } from 'express'

import { devSignInSchema, type DevSignIn, type Session } from '@snowball/contracts'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { ZodBody } from 'global/http/zod.pipe'
import { Public } from 'global/security/public.decorator'
import type { AppRequest } from 'global/security/request'

import { SessionResponder } from './session-responder'
import { SignInService } from './sign-in.service'

@Controller('auth')
export class DevSignInController {
  constructor(
    private readonly signIn: SignInService,
    private readonly responder: SessionResponder,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  @Public()
  @Post('dev')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async dev(
    @ZodBody(devSignInSchema) body: DevSignIn,
    @Req() request: AppRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Session> {
    if (!this.config.devSignIn.enabled) throw new NotFoundException()
    return this.responder.respond(await this.signIn.withDevKey(body.key), request, response)
  }
}
