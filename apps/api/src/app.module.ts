import { Module } from '@nestjs/common'
import { APP_FILTER } from '@nestjs/core'

import { ConfigModule } from 'global/config/config.module'
import { DbModule } from 'global/db/db.module'
import { ProblemDetailsFilter } from 'global/error/problem-details.filter'
import { HealthController } from 'global/health/health.controller'
import { SecurityModule } from 'global/security/security.module'
import { TimeModule } from 'global/time/time.module'

@Module({
  imports: [ConfigModule, TimeModule, DbModule, SecurityModule],
  controllers: [HealthController],
  providers: [{ provide: APP_FILTER, useClass: ProblemDetailsFilter }],
})
export class AppModule {}
