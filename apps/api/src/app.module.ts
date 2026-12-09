import { Module } from '@nestjs/common'
import { APP_FILTER } from '@nestjs/core'
import { ScheduleModule } from '@nestjs/schedule'

import { AuthModule } from 'domain/auth/auth.module'
import { FxModule } from 'domain/fx/fx.module'
import { HoldingModule } from 'domain/holding/holding.module'
import { MarketModule } from 'domain/market/market.module'
import { UserModule } from 'domain/user/user.module'
import { ConfigModule } from 'global/config/config.module'
import { DbModule } from 'global/db/db.module'
import { ProblemDetailsFilter } from 'global/error/problem-details.filter'
import { HealthController } from 'global/health/health.controller'
import { SecurityModule } from 'global/security/security.module'
import { TimeModule } from 'global/time/time.module'

@Module({
  imports: [
    ConfigModule,
    TimeModule,
    DbModule,
    SecurityModule,
    ScheduleModule.forRoot(),
    MarketModule,
    FxModule,
    UserModule,
    AuthModule,
    HoldingModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: APP_FILTER, useClass: ProblemDetailsFilter }],
})
export class AppModule {}
