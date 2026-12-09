import { Controller, Get, Header, HttpCode, Post } from '@nestjs/common'

import type { UsdKrw } from '@snowball/contracts'

import { Public } from 'global/security/public.decorator'

import { FxService } from './fx.service'

@Public()
@Controller('fx/usd-krw')
export class FxController {
  constructor(private readonly fx: FxService) {}

  @Get()
  @Header('Cache-Control', 'no-cache')
  usdKrw(): Promise<UsdKrw> {
    return this.fx.getUsdKrw()
  }

  @Post('refresh')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  refresh(): Promise<UsdKrw> {
    return this.fx.refresh()
  }
}
