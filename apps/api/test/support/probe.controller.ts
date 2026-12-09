import { Controller, Get, Post } from '@nestjs/common'
import { z } from 'zod'

import { decimalString } from '@snowball/contracts'

import { ZodBody } from 'global/http/zod.pipe'
import { Public } from 'global/security/public.decorator'

const probeSchema = z.object({
  price: decimalString({ scale: 2 }),
  memo: z.string().max(5),
})

@Controller('probe')
export class ProbeController {
  @Public()
  @Post()
  echo(@ZodBody(probeSchema) body: z.infer<typeof probeSchema>) {
    return body
  }

  @Get('private')
  secret() {
    return { ok: true }
  }

  @Public()
  @Get('crash')
  crash() {
    throw new Error('database password leaked here')
  }
}
