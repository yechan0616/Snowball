'use client'

import { sanitizeDecimal } from 'shared/lib/decimal-input'

import * as S from './decimal-input.styled'

type DecimalInputProps = {
  id: string
  value: string
  scale: number
  onChange: (value: string) => void
  placeholder?: string
  prefix?: string
  unit?: string
  isInvalid?: boolean
  hasMessage?: boolean
}

export function DecimalInput({
  id,
  value,
  scale,
  onChange,
  placeholder,
  prefix,
  unit,
  isInvalid = false,
  hasMessage = false,
}: DecimalInputProps) {
  return (
    <S.Box $isInvalid={isInvalid}>
      {prefix && <S.Unit aria-hidden>{prefix}</S.Unit>}
      <S.Input
        id={id}
        type='text'
        inputMode='decimal'
        autoComplete='off'
        value={value}
        placeholder={placeholder}
        aria-invalid={isInvalid || undefined}
        aria-describedby={hasMessage ? `${id}-message` : undefined}
        onChange={(event) => onChange(sanitizeDecimal(event.target.value, scale))}
      />
      {unit && <S.Unit aria-hidden>{unit}</S.Unit>}
    </S.Box>
  )
}
