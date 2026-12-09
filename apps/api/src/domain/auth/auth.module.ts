import { Global, Module } from '@nestjs/common'
import { createRemoteJWKSet } from 'jose'

import { UserModule } from 'domain/user/user.module'
import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { SESSION_AUTHENTICATOR } from 'global/security/session-authenticator'
import { Clock } from 'global/time/clock'

import { AuthController } from './auth.controller'
import { AuthRepository } from './auth.repository'
import { GOOGLE_ID_TOKEN_VERIFIER, GOOGLE_JWKS_URI } from './client/google-id-token-verifier'
import { GoogleJwksVerifier } from './client/google-jwks-verifier'
import { DevSignInController } from './dev-sign-in.controller'
import { NonceService } from './nonce.service'
import { SessionCleanup } from './session-cleanup'
import { SessionResponder } from './session-responder'
import { SessionService } from './session.service'
import { SignInService } from './sign-in.service'

const JWKS_TIMEOUT_MS = 5000

@Global()
@Module({
  imports: [UserModule],
  controllers: [AuthController, DevSignInController],
  providers: [
    AuthRepository,
    SessionResponder,
    NonceService,
    SessionService,
    SignInService,
    SessionCleanup,
    { provide: SESSION_AUTHENTICATOR, useExisting: SessionService },
    {
      provide: GOOGLE_ID_TOKEN_VERIFIER,
      inject: [APP_CONFIG, Clock],
      useFactory: (config: AppConfig, clock: Clock) =>
        new GoogleJwksVerifier(
          createRemoteJWKSet(new URL(GOOGLE_JWKS_URI), { timeoutDuration: JWKS_TIMEOUT_MS }),
          config.google.clientIds,
          clock,
        ),
    },
  ],
  exports: [SESSION_AUTHENTICATOR],
})
export class AuthModule {}
