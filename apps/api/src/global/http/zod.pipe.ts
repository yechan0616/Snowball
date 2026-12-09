import { Body, Param, Query, type PipeTransform } from '@nestjs/common'
import type { ZodType } from 'zod'

import { InvalidInputException } from 'global/error/business-exception'

class ZodPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value)
    if (result.success) return result.data

    throw new InvalidInputException(
      result.error.issues.map((issue) => ({
        field: issue.path.map(String).join('.'),
        reason: issue.code === 'custom' ? issue.message : issue.code,
      })),
    )
  }
}

export const ZodBody = <T>(schema: ZodType<T>) => Body(new ZodPipe(schema))

export const ZodQuery = <T>(schema: ZodType<T>) => Query(new ZodPipe(schema))

export const ZodParams = <T>(schema: ZodType<T>) => Param(new ZodPipe(schema))
