'use client'

import { useState } from 'react'

import { accountMessages as m } from 'features/account/lib/messages'
import { Button } from 'shared/ui/Button/button.index'
import { Field } from 'shared/ui/Field/field.index'
import { PasswordInput } from 'shared/ui/PasswordInput/password-input.index'

import * as S from './change-password-section.styled'

type Errors = { currentPassword?: string; newPassword?: string }

type ChangePasswordSectionProps = {
  isSaving: boolean
  errors: Errors
  status: string | null
  showLabel: string
  hideLabel: string
  onSubmit: (currentPassword: string, newPassword: string, reset: () => void) => void
}

export function ChangePasswordSection({
  isSaving,
  errors,
  status,
  showLabel,
  hideLabel,
  onSubmit,
}: ChangePasswordSectionProps) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')

  const reset = () => {
    setCurrent('')
    setNext('')
  }

  return (
    <S.Form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(current, next, reset)
      }}
    >
      <S.Title>{m.password.section}</S.Title>
      <S.Description>{m.password.description}</S.Description>
      <Field id='currentPassword' label={m.password.current} error={errors.currentPassword}>
        <PasswordInput
          id='currentPassword'
          autoComplete='current-password'
          value={current}
          isInvalid={Boolean(errors.currentPassword)}
          aria-describedby={errors.currentPassword ? 'currentPassword-message' : undefined}
          showLabel={showLabel}
          hideLabel={hideLabel}
          onChange={(event) => setCurrent(event.target.value)}
        />
      </Field>
      <Field
        id='newPassword'
        label={m.password.next}
        error={errors.newPassword}
        hint={m.password.nextHint}
      >
        <PasswordInput
          id='newPassword'
          autoComplete='new-password'
          value={next}
          isInvalid={Boolean(errors.newPassword)}
          aria-describedby='newPassword-message'
          showLabel={showLabel}
          hideLabel={hideLabel}
          onChange={(event) => setNext(event.target.value)}
        />
      </Field>
      {status && <S.Status role='status'>{status}</S.Status>}
      <Button type='submit' disabled={isSaving}>
        {m.password.submit}
      </Button>
    </S.Form>
  )
}
