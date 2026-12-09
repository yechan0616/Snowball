'use client'

import { useState } from 'react'

import { messages } from 'shared/lib/messages'

import * as S from './password-input.styled'

type PasswordInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'className' | 'style'
> & {
  isInvalid?: boolean
  showLabel: string
  hideLabel: string
}

export function PasswordInput({
  isInvalid = false,
  showLabel,
  hideLabel,
  ...props
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <S.Box $isInvalid={isInvalid}>
      <S.Input
        type={isVisible ? 'text' : 'password'}
        aria-invalid={isInvalid || undefined}
        autoCapitalize='none'
        spellCheck={false}
        {...props}
      />
      <S.Toggle
        type='button'
        aria-label={isVisible ? hideLabel : showLabel}
        aria-pressed={isVisible}
        onClick={() => setIsVisible((visible) => !visible)}
      >
        {isVisible ? messages.passwordToggle.hide : messages.passwordToggle.show}
      </S.Toggle>
    </S.Box>
  )
}
