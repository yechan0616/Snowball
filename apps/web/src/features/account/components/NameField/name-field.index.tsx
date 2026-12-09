'use client'

import { useState } from 'react'

import { updateMeSchema } from '@snowball/contracts'

import { accountMessages as m } from 'features/account/lib/messages'
import { Button } from 'shared/ui/Button/button.index'
import { Field } from 'shared/ui/Field/field.index'
import { TextInput } from 'shared/ui/TextInput/text-input.index'

import * as S from './name-field.styled'

type NameFieldProps = {
  name: string | null
  isSaving: boolean
  status: string | null
  onSave: (name: string) => void
}

export function NameField({ name, isSaving, status, onSave }: NameFieldProps) {
  const [value, setValue] = useState(name ?? '')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const parsed = updateMeSchema.safeParse({ name: value })
    if (!parsed.success) {
      setError(m.nameInvalid)
      return
    }
    setError(null)
    onSave(parsed.data.name)
  }

  return (
    <Field id='name' label={m.name} error={error} hint={status}>
      <S.Form onSubmit={handleSubmit}>
        <TextInput
          id='name'
          value={value}
          maxLength={40}
          placeholder={m.namePlaceholder}
          isInvalid={Boolean(error)}
          aria-describedby={error || status ? 'name-message' : undefined}
          onChange={(event) => setValue(event.target.value)}
        />
        <Button type='submit' disabled={isSaving}>
          {m.save}
        </Button>
      </S.Form>
    </Field>
  )
}
