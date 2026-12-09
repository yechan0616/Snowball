import { Module } from '@nestjs/common'

import { FxModule } from 'domain/fx/fx.module'
import { MarketModule } from 'domain/market/market.module'

import { HoldingController } from './holding.controller'
import { HoldingRepository } from './holding.repository'
import { HoldingService } from './holding.service'

@Module({
  imports: [MarketModule, FxModule],
  controllers: [HoldingController],
  providers: [HoldingRepository, HoldingService],
})
export class HoldingModule {}
