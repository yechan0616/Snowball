'use client'

import { useState } from 'react'

import { SCALE, currencyOf, type Market } from '@snowball/calc'

import type { HoldingFieldErrors } from 'features/holding/lib/form-errors'
import { holdingMessages as m } from 'features/holding/lib/messages'
import { Button } from 'shared/ui/Button/button.index'
import { DecimalInput } from 'shared/ui/DecimalInput/decimal-input.index'
import { Dialog } from 'shared/ui/Dialog/dialog.index'
import { Field } from 'shared/ui/Field/field.index'
import { TextInput } from 'shared/ui/TextInput/text-input.index'

import * as S from './holding-dialog.styled'

export type HoldingDraft = { avgPrice: string; quantity: string; memo: string }

type HoldingDialogProps = {
  isOpen: boolean
  mode: 'add' | 'edit'
  market: Market
  instrumentField: React.ReactNode
  initial: HoldingDraft
  errors: HoldingFieldErrors
  formError: string | null
  isSaving: boolean
  extraAction?: React.ReactNode
  onSubmit: (draft: HoldingDraft) => void
  onDelete?: () => void
  onClose: () => void
}

export function HoldingDialog({
  isOpen,
  mode,
  market,
  instrumentField,
  initial,
  errors,
  formError,
  isSaving,
  extraAction,
  onSubmit,
  onDelete,
  onClose,
}: HoldingDialogProps) {
  const [draft, setDraft] = useState(initial)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const currency = currencyOf(market)
  const money = currency === 'USD' ? { prefix: m.unit.USD } : { unit: m.unit.KRW }
  const update = (patch: Partial<HoldingDraft>) => setDraft((current) => ({ ...current, ...patch }))

  if (isConfirmingDelete && onDelete) {
    return (
      <Dialog
        isOpen={isOpen}
        title={m.dialog.confirmDelete}
        onClose={onClose}
        actions={
          <>
            <Button variant='ghost' onClick={() => setIsConfirmingDelete(false)}>
              {m.dialog.cancel}
            </Button>
            <Button variant='danger' onClick={onDelete} disabled={isSaving}>
              {m.dialog.delete}
            </Button>
          </>
        }
      >
        {m.dialog.confirmDeleteBody}
      </Dialog>
    )
  }

  return (
    <Dialog
      isOpen={isOpen}
      title={mode === 'add' ? m.dialog.addTitle : m.dialog.editTitle}
      onClose={onClose}
      actions={
        <>
          {onDelete && (
            <Button variant='ghost' onClick={() => setIsConfirmingDelete(true)}>
              {m.dialog.delete}
            </Button>
          )}
          {extraAction}
          <S.Spacer />
          <Button variant='ghost' onClick={onClose}>
            {m.dialog.cancel}
          </Button>
          <Button variant='primary' onClick={() => onSubmit(draft)} disabled={isSaving}>
            {m.dialog.save}
          </Button>
        </>
      }
    >
      <S.Fields>
        {instrumentField}
        <Field id='holding-avgPrice' label={m.dialog.avgPrice} error={errors.avgPrice}>
          <DecimalInput
            id='holding-avgPrice'
            value={draft.avgPrice}
            scale={SCALE[currency].avgPrice}
            isInvalid={Boolean(errors.avgPrice)}
            hasMessage={Boolean(errors.avgPrice)}
            onChange={(avgPrice) => update({ avgPrice })}
            {...money}
          />
        </Field>
        <Field id='holding-quantity' label={m.dialog.quantity} error={errors.quantity}>
          <DecimalInput
            id='holding-quantity'
            value={draft.quantity}
            scale={SCALE.quantity}
            unit={m.unit.quantity}
            isInvalid={Boolean(errors.quantity)}
            hasMessage={Boolean(errors.quantity)}
            onChange={(quantity) => update({ quantity })}
          />
        </Field>
        <Field id='holding-memo' label={m.dialog.memo} error={errors.memo} hint={m.dialog.memoHint}>
          <TextInput
            id='holding-memo'
            value={draft.memo}
            maxLength={60}
            isInvalid={Boolean(errors.memo)}
            aria-describedby='holding-memo-message'
            onChange={(event) => update({ memo: event.target.value })}
          />
        </Field>
        {formError && <S.Error role='alert'>{formError}</S.Error>}
      </S.Fields>
    </Dialog>
  )
}
