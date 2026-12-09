'use client'

import { SCALE } from '@snowball/calc'
import type { UsdKrw } from '@snowball/contracts'

import { fxMessages } from 'features/fx/lib/messages'
import { ApiError } from 'shared/api/client'
import { Button } from 'shared/ui/Button/button.index'
import { DecimalInput } from 'shared/ui/DecimalInput/decimal-input.index'
import { Field } from 'shared/ui/Field/field.index'

import * as S from './fx-field.styled'

type FxFieldProps = {
  id: string
  auto: UsdKrw | undefined
  isLoading: boolean
  isError: boolean
  manual: string | null
  error: string | null
  onManualChange: (value: string | null) => void
  onRefresh: () => void
  isRefreshing: boolean
  refreshError: unknown
}

function hintOf({ auto, isLoading, isError, manual, refreshError }: FxFieldProps) {
  if (refreshError instanceof ApiError && refreshError.code === 'FX_REFRESH_TOO_SOON') {
    return fxMessages.tooSoon(refreshError.problem?.retryAfterSeconds ?? 0)
  }
  if (manual !== null) return fxMessages.manual
  if (auto?.stale) return fxMessages.stale
  if (auto) return fxMessages.notice(auto)
  if (isLoading) return fxMessages.loading
  if (isError) return fxMessages.failed
  return null
}

export function FxField(props: FxFieldProps) {
  const { id, auto, manual, error, onManualChange, onRefresh, isRefreshing } = props
  const value = manual ?? auto?.rate ?? ''
  const hint = hintOf(props)

  return (
    <Field
      id={id}
      label={fxMessages.label}
      error={error}
      hint={hint}
      aside={
        <S.Actions>
          {manual !== null && auto && (
            <Button variant='ghost' size='sm' onClick={() => onManualChange(null)}>
              {fxMessages.useAuto}
            </Button>
          )}
        </S.Actions>
      }
    >
      <S.Row>
        <DecimalInput
          id={id}
          value={value}
          scale={SCALE.fxRate}
          unit={fxMessages.unit}
          placeholder={fxMessages.placeholder}
          isInvalid={Boolean(error)}
          hasMessage={Boolean(error || hint)}
          onChange={(next) => onManualChange(next)}
        />
        <Button onClick={onRefresh} disabled={isRefreshing}>
          {isRefreshing ? fxMessages.refreshing : fxMessages.refresh}
        </Button>
      </S.Row>
    </Field>
  )
}
