'use client'

import { useState } from 'react'

import {
  createHoldingSchema,
  updateHoldingSchema,
  type Holding,
  type Market,
} from '@snowball/contracts'

import {
  useCreateHolding,
  useDeleteHolding,
  useUpdateHolding,
} from 'features/holding/api/use-holding-mutations'
import { toHoldingFieldErrors, type HoldingFieldErrors } from 'features/holding/lib/form-errors'
import { holdingMessages as m } from 'features/holding/lib/messages'
import { ApiError } from 'shared/api/client'
import { problemMessage } from 'shared/lib/messages'
import { zodIssuesToFieldIssues } from 'shared/lib/zod-issues'

import type { HoldingDraft } from '../components/HoldingDialog/holding-dialog.index'

type Done = () => void

const DUPLICATE = 'HOLDING_DUPLICATE'

export function useHoldingForm() {
  const create = useCreateHolding()
  const update = useUpdateHolding()
  const remove = useDeleteHolding()
  const [errors, setErrors] = useState<HoldingFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isDuplicate, setIsDuplicate] = useState(false)

  const reset = () => {
    setErrors({})
    setFormError(null)
    setIsDuplicate(false)
  }

  const fail = (error: unknown) => {
    if (error instanceof ApiError && error.code === 'INVALID_INPUT') {
      setErrors(toHoldingFieldErrors(error.problem?.errors ?? []))
      return
    }
    const code = error instanceof ApiError ? error.code : ''
    setIsDuplicate(code === DUPLICATE)
    setFormError(m.problem[code] ?? problemMessage(code))
  }

  const add = (market: Market, symbol: string | null, draft: HoldingDraft, onDone: Done) => {
    reset()
    if (!symbol) return setFormError(m.dialog.selectInstrument)
    const parsed = createHoldingSchema.safeParse({
      market,
      symbol,
      avgPrice: draft.avgPrice,
      quantity: draft.quantity,
      memo: draft.memo || null,
    })
    if (!parsed.success)
      return setErrors(toHoldingFieldErrors(zodIssuesToFieldIssues(parsed.error.issues)))
    create.mutate(parsed.data, { onSuccess: onDone, onError: fail })
  }

  const edit = (holding: Holding, draft: HoldingDraft, onDone: Done) => {
    reset()
    const patch = {
      ...(draft.avgPrice !== holding.avgPrice && { avgPrice: draft.avgPrice }),
      ...(draft.quantity !== holding.quantity && { quantity: draft.quantity }),
      ...(draft.memo !== (holding.memo ?? '') && { memo: draft.memo || null }),
    }
    if (Object.keys(patch).length === 0) return onDone()
    const parsed = updateHoldingSchema.safeParse(patch)
    if (!parsed.success)
      return setErrors(toHoldingFieldErrors(zodIssuesToFieldIssues(parsed.error.issues)))
    update.mutate({ id: holding.id, patch: parsed.data }, { onSuccess: onDone, onError: fail })
  }

  const destroy = (id: string, onDone: Done) => {
    reset()
    remove.mutate(id, { onSuccess: onDone, onError: fail })
  }

  return {
    errors,
    formError,
    isDuplicate,
    isSaving: create.isPending || update.isPending || remove.isPending,
    add,
    edit,
    destroy,
    reset,
  }
}
