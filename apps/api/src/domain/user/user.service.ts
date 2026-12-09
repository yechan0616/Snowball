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

  findByEmail(email: string) {
    return this.repository.findByEmail(email)
  }

  findById(userId: string) {
    return this.repository.findById(userId)
  }

  create(values: { email: string; passwordHash: string; name: string | null }, tx: Executor) {
    return this.repository.create(values, tx)
  }

  async updatePasswordHash(userId: string, passwordHash: string, tx?: Executor) {
    await this.repository.updatePasswordHash(userId, passwordHash, tx)
  }

  private async findOrThrow(userId: string) {
    const row = await this.repository.findById(userId)
    if (!row) throw new BusinessException(UserError.USER_NOT_FOUND)
    return row
  }
}
