import { Controller, Delete, Get, Header, HttpCode, Patch, Post, Res } from '@nestjs/common'
import type { Response } from 'express'

import {
  createHoldingSchema,
  holdingIdSchema,
  routes,
  updateHoldingSchema,
  type CreateHolding,
  type Holding,
  type HoldingSummary,
  type UpdateHolding,
} from '@snowball/contracts'

import { ZodBody, ZodParams } from 'global/http/zod.pipe'
import { CurrentUser } from 'global/security/current-user.decorator'
import type { AuthenticatedUser } from 'global/security/session-authenticator'

import { HoldingService } from './holding.service'

@Controller('holdings')
export class HoldingController {
  constructor(private readonly holdings: HoldingService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  list(@CurrentUser() user: AuthenticatedUser): Promise<Holding[]> {
    return this.holdings.list(user.userId)
  }

  @Get('summary')
  @Header('Cache-Control', 'no-store')
  summary(@CurrentUser() user: AuthenticatedUser): Promise<HoldingSummary> {
    return this.holdings.summary(user.userId)
  }

  @Post()
  @HttpCode(201)
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @ZodBody(createHoldingSchema) body: CreateHolding,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Holding> {
    const created = await this.holdings.create(user.userId, body)
    response.setHeader('Location', routes.holdings.byId(created.id))
    return created
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @ZodParams(holdingIdSchema) params: { id: string },
    @ZodBody(updateHoldingSchema) body: UpdateHolding,
  ): Promise<Holding> {
    return this.holdings.update(user.userId, params.id, body)
  }

  @Delete(':id')
  @HttpCode(204)
  async delete(
    @CurrentUser() user: AuthenticatedUser,
    @ZodParams(holdingIdSchema) params: { id: string },
  ) {
    await this.holdings.delete(user.userId, params.id)
  }
}
