import { Injectable } from '@nestjs/common'

import type { Me } from '@snowball/contracts'

import type { Executor } from 'global/db/db.module'
import { BusinessException } from 'global/error/business-exception'

import { UserError } from './user.errors'
import { UserRepository } from './user.repository'
import type { UserRow } from './user.schema'

export const toMeResponse = (row: UserRow): Me => ({
  id: row.id,
  name: row.name,
  email: row.email,
  createdAt: row.createdAt.toISOString(),
})

type GoogleProfile = {
  sub: string
  email: string | null
  name: string | null
}

@Injectable()
export class UserService {
  constructor(private readonly repository: UserRepository) {}

  async getMe(userId: string) {
    return toMeResponse(await this.findOrThrow(userId))
  }

  async updateName(userId: string, name: string) {
    const row = await this.repository.updateName(userId, name)
    if (!row) throw new BusinessException(UserError.USER_NOT_FOUND)
    return toMeResponse(row)
  }

  async delete(userId: string) {
    const deleted = await this.repository.delete(userId)
    if (!deleted) throw new BusinessException(UserError.USER_NOT_FOUND)
  }

  async findOrCreateByGoogle(profile: GoogleProfile, tx: Executor) {
    const existing = await this.repository.findByGoogleSub(profile.sub, tx)
    if (existing) return { user: existing, isNew: false }

    const created = await this.repository.create(
      { googleSub: profile.sub, email: profile.email, name: profile.name },
      tx,
    )
    if (created) return { user: created, isNew: true }

    const raced = await this.repository.findByGoogleSub(profile.sub, tx)
    if (!raced) throw new Error('User insert conflicted but no user was found')
    return { user: raced, isNew: false }
  }

  private async findOrThrow(userId: string) {
    const row = await this.repository.findById(userId)
    if (!row) throw new BusinessException(UserError.USER_NOT_FOUND)
    return row
  }
}
