import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'

import { CsrfGuard } from './csrf.guard'
import { SessionGuard } from './session.guard'

@Module({
  providers: [
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: CsrfGuard },
  ],
})
export class SecurityModule {}
