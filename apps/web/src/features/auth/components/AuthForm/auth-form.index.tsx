'use client'

import { useState } from 'react'

import { signInSchema, signUpSchema } from '@snowball/contracts'

import { useSignIn, useSignUp } from 'features/auth/api/use-sign-in'
import { describeAuthError, type AuthFormError } from 'features/auth/lib/describe-error'
import { toFieldErrors, zodIssuesToFieldIssues } from 'features/auth/lib/form-errors'
import { authMessages as m } from 'features/auth/lib/messages'
import { Button } from 'shared/ui/Button/button.index'
import { Field } from 'shared/ui/Field/field.index'
import { PasswordInput } from 'shared/ui/PasswordInput/password-input.index'
import { TextInput } from 'shared/ui/TextInput/text-input.index'

import * as S from './auth-form.styled'

type AuthFormProps = {
  mode: 'signIn' | 'signUp'
  switchHref: string
  onSignedIn: () => void
}

const NO_ERROR: AuthFormError = { fields: {}, form: null }

export function AuthForm({ mode, switchHref, onSignedIn }: AuthFormProps) {
  const isSignUp = mode === 'signUp'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<AuthFormError>(NO_ERROR)
  const signIn = useSignIn()
  const signUp = useSignUp()
  const isPending = signIn.isPending || signUp.isPending

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const options = {
      onSuccess: onSignedIn,
      onError: (cause: unknown) => setError(describeAuthError(cause)),
    }

    if (isSignUp) {
      const parsed = signUpSchema.safeParse({ email, password, name: name || null })
      if (!parsed.success)
        return setError({
          fields: toFieldErrors(zodIssuesToFieldIssues(parsed.error.issues)),
          form: null,
        })
      setError(NO_ERROR)
      return signUp.mutate(parsed.data, options)
    }
    const parsed = signInSchema.safeParse({ email, password })
    if (!parsed.success)
      return setError({
        fields: toFieldErrors(zodIssuesToFieldIssues(parsed.error.issues)),
        form: null,
      })
    setError(NO_ERROR)
    signIn.mutate(parsed.data, options)
  }

  const texts = isSignUp ? m.signUp : m.signIn

  return (
    <S.Form onSubmit={handleSubmit} noValidate>
      <Field id='email' label={m.field.email} error={error.fields.email}>
        <TextInput
          id='email'
          type='email'
          inputMode='email'
          autoComplete='email'
          autoCapitalize='none'
          value={email}
          isInvalid={Boolean(error.fields.email)}
          aria-describedby={error.fields.email ? 'email-message' : undefined}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Field
        id='password'
        label={m.field.password}
        error={error.fields.password}
        hint={isSignUp ? m.field.passwordHint : undefined}
      >
        <PasswordInput
          id='password'
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          value={password}
          isInvalid={Boolean(error.fields.password)}
          aria-describedby={error.fields.password || isSignUp ? 'password-message' : undefined}
          showLabel={m.showPassword}
          hideLabel={m.hidePassword}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>
      {isSignUp && (
        <Field id='name' label={m.field.name} error={error.fields.name} hint={m.field.nameHint}>
          <TextInput
            id='name'
            autoComplete='nickname'
            value={name}
            isInvalid={Boolean(error.fields.name)}
            aria-describedby='name-message'
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
      )}
      {error.form && <S.Error role='alert'>{error.form}</S.Error>}
      <Button type='submit' variant='primary' disabled={isPending}>
        {isPending ? m.submitting : texts.submit}
      </Button>
      <S.Switch>
        <span>{isSignUp ? m.signUp.toSignIn : m.signIn.toSignUp}</span>
        <S.SwitchLink href={switchHref}>
          {isSignUp ? m.signUp.toSignInLink : m.signIn.toSignUpLink}
        </S.SwitchLink>
      </S.Switch>
    </S.Form>
  )
}
