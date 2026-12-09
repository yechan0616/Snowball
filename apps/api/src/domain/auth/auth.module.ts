import { Global, Module } from '@nestjs/common'
import { ThrottlerModule } from '@nestjs/throttler'

import { UserModule } from 'domain/user/user.module'
import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { SESSION_AUTHENTICATOR } from 'global/security/session-authenticator'

import { AuthController } from './auth.controller'
import { AuthRepository } from './auth.repository'
import { PasswordController } from './password.controller'
import { SessionCleanup } from './session-cleanup'
import { SessionResponder } from './session-responder'
import { SessionService } from './session.service'
import { SignInService } from './sign-in.service'

const MINUTE_MS = 60_000

@Global()
@Module({
  imports: [
    UserModule,
    ThrottlerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => [
        { ttl: MINUTE_MS, limit: config.auth.rateLimitPerMinute },
      ],
    }),
  ],
  controllers: [AuthController, PasswordController],
  providers: [
    AuthRepository,
    SessionResponder,
    SessionService,
    SignInService,
    SessionCleanup,
    { provide: SESSION_AUTHENTICATOR, useExisting: SessionService },
  ],
  exports: [SESSION_AUTHENTICATOR],
})
export class AuthModule {}
